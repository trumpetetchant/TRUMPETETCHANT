#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""mscz_lib.py — lecture d'un .mscz / .mscx MuseScore 3 (mélodie d'une portée), plan de lecture
(reprises, voltas, D.C./D.S./coda) et harmonisation automatique proposée.
Utilisé par mscz_vers_partition.py. Aucune dépendance externe (bibliothèque standard)."""
import zipfile, re
import xml.etree.ElementTree as ET
from fractions import Fraction

DIV = 480
BASE = {'whole': 1920, 'half': 960, 'quarter': 480, 'eighth': 240, '16th': 120, '32nd': 60, '64th': 30, '128th': 15}
CODE = {1920: 'w', 960: 'h', 480: 'q', 240: '8', 120: '16', 60: '32', 30: '64'}
BASECODE = {'whole': 'w', 'half': 'h', 'quarter': 'q', 'eighth': '8', '16th': '16', '32nd': '32', '64th': '64'}
TPC = ['Fbb','Cbb','Gbb','Dbb','Abb','Ebb','Bbb','Fb','Cb','Gb','Db','Ab','Eb','Bb','F','C','G','D','A','E','B',
       'F#','C#','G#','D#','A#','E#','B#','F##','C##','G##','D##','A##','E##','B##']

def charger_mscx(chemin):
    if chemin.endswith('.mscz'):
        z = zipfile.ZipFile(chemin)
        nom = [n for n in z.namelist() if n.endswith('.mscx')][0]
        return z.read(nom).decode('utf-8'), nom
    return open(chemin, encoding='utf-8').read(), chemin

def nom_tpc(tpc):
    return TPC[tpc + 1]

def octave_de(midi, nom):
    alter = nom.count('#') - nom.count('b') if len(nom) > 1 else 0
    return (midi - alter) // 12 - 1

def code_duree(ticks, dots=0, base=None):
    if base: return BASECODE[base] + 'd' * dots
    for t, c in sorted(CODE.items(), reverse=True):
        if ticks == t: return c
        if ticks == t * 3 // 2: return c + 'd'
    return 'w'

def lire(chemin):
    xml, nom = charger_mscx(chemin)
    root = ET.fromstring(xml)
    score = root.find('Score')
    meta = {m.get('name'): (m.text or '') for m in score.findall('metaTag')}
    staff = [s for s in score.findall('Staff')][0]
    mesures = []
    sig = (4, 4); quintes = 0; tempo = None; tempo_txt = None
    tuplet_stack = []
    for mi, me in enumerate(staff.findall('Measure')):
        m = {'n': mi + 1, 'evenements': [], 'startRepeat': me.find('startRepeat') is not None,
             'endRepeat': int(me.find('endRepeat').text) if me.find('endRepeat') is not None else 0,
             'voltas': [], 'jump': None, 'markers': [], 'avertissements': []}
        for mk in me.findall('Marker'):
            m['markers'].append(mk.findtext('label', ''))
        j = me.find('Jump')
        if j is not None:
            m['jump'] = {'jumpTo': j.findtext('jumpTo', ''), 'playUntil': j.findtext('playUntil', ''),
                         'continueAt': j.findtext('continueAt', ''), 'texte': j.findtext('text', '')}
        voices = me.findall('voice')
        if len(voices) > 1:
            m['avertissements'].append('%d voix : seule la première est lue' % len(voices))
        longueur = None
        if me.get('len'):
            a, b = me.get('len').split('/'); longueur = int(a) * 1920 // int(b)
        v = voices[0] if voices else None
        tick = 0
        evs = []
        if v is not None:
            for el in v:
                tag = el.tag
                if tag == 'KeySig':
                    a = el.find('accidental')
                    if a is not None: quintes = int(a.text)
                elif tag == 'TimeSig':
                    sig = (int(el.findtext('sigN')), int(el.findtext('sigD')))
                elif tag == 'Tempo':
                    tempo = float(el.findtext('tempo')) * 60
                    tempo_txt = re.sub(r'<[^>]+>', '', el.findtext('text', ''))
                    m['tempoTexte'] = tempo_txt
                elif tag == 'Spanner' and el.get('type') == 'Volta' and el.find('Volta') is not None:
                    m['voltas'].append({'endings': [int(x) for x in el.find('Volta').findtext('endings', '1').replace(',', ' ').split()],
                                        'span': None})
                    nx = el.find('next')
                    if nx is not None:
                        loc = nx.find('location')
                        ms = loc.findtext('measures') if loc is not None else None
                        m['voltas'][-1]['span'] = int(ms) if ms else 1
                elif tag == 'Tuplet':
                    tuplet_stack.append({'normal': int(el.findtext('normalNotes')), 'actual': int(el.findtext('actualNotes')),
                                         'id': len(tuplet_stack) + 1})
                elif tag == 'endTuplet':
                    if tuplet_stack: tuplet_stack.pop()
                elif tag in ('Chord', 'Rest'):
                    dt = el.findtext('durationType')
                    dots = int(el.findtext('dots', '0'))
                    if dt == 'measure':
                        d = el.findtext('duration', '4/4'); a, b = d.split('/')
                        ticks = int(a) * 1920 // int(b)
                        evs.append({'type': 'rest', 'dur': code_duree(ticks), 'ticks': ticks, 'tick': tick})
                        tick += ticks
                        continue
                    ticks = Fraction(BASE[dt])
                    ticks_nom = ticks * (Fraction(3, 2) if dots == 1 else Fraction(7, 4) if dots == 2 else 1)
                    tup = None
                    for t in tuplet_stack:
                        ticks_nom = ticks_nom * t['normal'] / t['actual']
                    ticks_i = int(ticks_nom)
                    code = BASECODE[dt] + 'd' * dots
                    if tag == 'Rest':
                        ev = {'type': 'rest', 'dur': code, 'ticks': ticks_i, 'tick': tick}
                    else:
                        notes = el.findall('Note')
                        n = max(notes, key=lambda x: int(x.findtext('pitch')))
                        if len(notes) > 1: m['avertissements'].append('accord de %d notes : note haute gardée' % len(notes))
                        midi = int(n.findtext('pitch')); tpc = int(n.findtext('tpc'))
                        nm = nom_tpc(tpc)
                        ev = {'type': 'note', 'dur': code, 'ticks': ticks_i, 'tick': tick, 'nom': nm,
                              'octave': octave_de(midi, nm), 'midi': midi, 'tpc': tpc}
                        if dots: ev['dots'] = dots
                        nxt = prv = False
                        for sp in n.findall('Spanner'):
                            if sp.get('type') == 'Tie':
                                if sp.find('next') is not None: nxt = True
                                if sp.find('prev') is not None: prv = True
                        if nxt and prv: ev['liaison'] = 'tenue'
                        elif nxt: ev['liaison'] = 'debut'
                        elif prv: ev['liaison'] = 'fin'
                    if tuplet_stack:
                        t = tuplet_stack[-1]
                        ev['tuplet'] = {'id': 0, 'normal': t['normal'], 'actual': t['actual']}
                    evs.append(ev)
                    tick += ticks_i
        m['evenements'] = evs
        m['ticks'] = longueur or (sig[0] * 1920 // sig[1])
        m['ticksEcrits'] = tick
        m['metrique'] = sig
        mesures.append(m)
    # numérotation des tuplets (id unique par mesure comme dans les fichiers existants : séquentiel global)
    tid = 0; prec = None
    for m in mesures:
        for ev in m['evenements']:
            if 'tuplet' in ev:
                cle = (m['n'], ev['tuplet']['normal'], ev['tuplet']['actual'])
                if prec is None or prec[0] != m['n'] or ev['tick'] != prec[1]:
                    pass
        # regroupement : nouveau groupe quand la somme des ticks du groupe atteint normal*base
    info = {'titre': meta.get('workTitle', ''), 'compositeur': meta.get('composer', ''), 'quintes': quintes,
            'metrique': mesures[0]['metrique'] if mesures else (4, 4), 'tempoNoire': tempo, 'tempoTexte': tempo_txt,
            'programme': root.findtext('programVersion', ''), 'revision': root.findtext('programRevision', ''),
            'creation': meta.get('creationDate', ''), 'fichierMscx': nom}
    numeroter_tuplets(mesures)
    return info, mesures

def numeroter_tuplets(mesures):
    """Attribue des id de groupe croissants : un groupe = notes consécutives d'un même tuplet dont la durée totale
    atteint (normal × base) — approximé par : on ouvre un groupe, on le ferme quand actual notes ont été vues."""
    gid = 0
    for m in mesures:
        courant = None
        for ev in m['evenements']:
            t = ev.get('tuplet')
            if not t:
                courant = None
                continue
            if courant is None or courant['reste'] == 0 or (courant['normal'], courant['actual']) != (t['normal'], t['actual']):
                gid += 1
                courant = {'id': gid, 'reste': t['actual'], 'normal': t['normal'], 'actual': t['actual']}
            t['id'] = courant['id']
            courant['reste'] -= 1

def plan_lecture(mesures):
    """Ordre de lecture (numéros de mesure) selon reprises, voltas et sauts. Retourne (ordre, avertissements)."""
    n = len(mesures); av = []
    # voltas : mesures couvertes -> endings
    volta_de = {}
    for i, m in enumerate(mesures):
        for v in m['voltas']:
            for k in range(v['span'] or 1):
                if i + k < n: volta_de[i + k] = v['endings']
    labels = {}
    for i, m in enumerate(mesures):
        for lab in m['markers']: labels[lab] = i
    ordre = []; i = 0; rs = 0; passe = 1; compte = {}; sauts_faits = set(); apres_saut = False; jusqua = None
    garde = 0
    while i < n and garde < 5000:
        garde += 1
        m = mesures[i]
        if m['startRepeat'] and not apres_saut:
            if rs != i: passe = 1
            rs = i
        if i in volta_de and not apres_saut and passe not in volta_de[i]:
            # sauter la volta
            while i in volta_de and passe not in volta_de[i]: i += 1
            continue
        ordre.append(m['n'])
        if jusqua is not None and jusqua in m['markers']:
            break
        if m['endRepeat'] and not apres_saut:
            if compte.get(i, 0) < m['endRepeat'] - 1:
                compte[i] = compte.get(i, 0) + 1
                passe += 1
                i = rs
                continue
            compte[i] = 0; passe = 1
        if m['jump'] and i not in sauts_faits:
            j = m['jump']; sauts_faits.add(i)
            cible = j['jumpTo']
            if cible in labels or cible in ('start',):
                i = labels.get(cible, 0)
            else:
                av.append('saut vers « %s » introuvable' % cible); i += 1; continue
            apres_saut = True
            jusqua = j['playUntil'] if j['playUntil'] not in ('', 'end') else None
            continue
        i += 1
    if garde >= 5000: av.append('plan de lecture non terminé (boucle ?)')
    return ordre, av

def tours_du_plan(ordre):
    """Même règle que planLecture (js) : un retour en arrière incrémente le tour."""
    tour = 1; dernier = 0; res = []
    for m in ordre:
        if dernier and m < dernier: tour += 1
        res.append((m, tour)); dernier = m
    return res

# ---------------------------------------------------------------- harmonisation
NOMS_B = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']
NOMS_D = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
MAJ = [0, 2, 4, 5, 7, 9, 11]
MIN_N = [0, 2, 3, 5, 7, 8, 10]
ROM_MAJ = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']
ROM_MIN = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']

def tonalite(info, mesures):
    q = info['quintes']
    maj_pc = (q * 7) % 12
    min_pc = (maj_pc + 9) % 12
    # score : durée des notes sur la tonique, dernière note, première note
    dur = [0] * 12
    notes = [e for m in mesures for e in m['evenements'] if e['type'] == 'note']
    for e in notes: dur[e['midi'] % 12] += e['ticks']
    derniere = notes[-1]['midi'] % 12 if notes else maj_pc
    def sc(t, mineur):
        tr = [(t + 0) % 12, (t + (3 if mineur else 4)) % 12, (t + 7) % 12]
        return sum(dur[x] for x in tr) + (2000 if derniere == t else 0) + (600 if derniere in tr else 0) + (500 if mineur and (t + 11) % 12 and dur[(t + 11) % 12] > 0 else 0)
    smaj, smin = sc(maj_pc, False), sc(min_pc, True)
    return (min_pc, True) if smin > smaj else (maj_pc, False)

def nom_pc(pc, q):
    return (NOMS_B if q < 0 else NOMS_D)[pc % 12]

def harmoniser(info, mesures, ordre):
    q = info['quintes']
    tonique, mineur = tonalite(info, mesures)
    echelle = MIN_N if mineur else MAJ
    cands = []  # (racine pc, qualité, degré romain)
    for d in range(7):
        r = (tonique + echelle[d]) % 12
        tierce = (tonique + echelle[(d + 2) % 7]) % 12
        qual = 'maj' if (tierce - r) % 12 == 4 else 'min'
        if (tierce - r) % 12 == 3 and ((tonique + echelle[(d + 4) % 7]) % 12 - r) % 12 == 6:
            continue  # diminué : écarté (le backtrack ne joue que maj/min)
        rom = (ROM_MIN if mineur else ROM_MAJ)[d]
        cands.append((r, qual, rom, d))
    if mineur:
        cands.append(((tonique + 7) % 12, 'maj', 'V', 4))  # dominante majeure (mineur harmonique)
    else:
        cands.append(((tonique + 2) % 12, 'maj', 'V/V', 1))
        cands.append(((tonique + 9) % 12, 'maj', 'V/ii', 5))
    pcs = lambda c: [c[0] % 12, (c[0] + (3 if c[1] == 'min' else 4)) % 12, (c[0] + 7) % 12]
    # notes par mesure avec poids
    def poids_mesure(m):
        w = [0.0] * 12
        beat = 1920 // m['metrique'][1] if m['metrique'][1] else 480
        if m['metrique'][1] == 8 and m['metrique'][0] % 3 == 0: beat = 720
        for e in m['evenements']:
            if e['type'] != 'note': continue
            f = 1.0
            if e['tick'] % beat == 0: f += 0.8
            if e['tick'] == 0: f += 0.7
            w[e['midi'] % 12] += e['ticks'] * f
        return w
    def sc_acc(c, w):
        p = pcs(c); tot = sum(w) or 1
        s = 0
        for pc in range(12):
            if w[pc] == 0: continue
            if pc == p[0]: s += w[pc] * 1.0
            elif pc == p[1]: s += w[pc] * 0.95
            elif pc == p[2]: s += w[pc] * 0.75
            else: s -= w[pc] * 0.9
        return s / tot
    PRIOR = {}
    def trans(a, b):
        if a == b: return 0.05
        da, db = a[3], b[3]
        t = 0
        if (da, db) in [(4, 0), (3, 0), (1, 4), (0, 3), (0, 4), (5, 3), (5, 1), (3, 4), (4, 5), (2, 5), (6, 0), (0, 5), (5, 4), (3, 1), (2, 3), (1, 0)]: t += 0.25
        if a[2].startswith('V/') and b[3] in (1, 4, 5): t += 0.35
        if a[2] == 'V/V' and b[3] != 4: t -= 0.4
        if a[2] == 'V/ii' and b[3] != 1: t -= 0.4
        return t
    uniques = []
    seen = set()
    for nmes in ordre:
        if nmes not in seen: seen.add(nmes); uniques.append(nmes)
    mm = {m['n']: m for m in mesures}
    W = {n: poids_mesure(mm[n]) for n in uniques}
    # Viterbi sur l'ordre des mesures uniques (première occurrence)
    best = []
    for k, n in enumerate(uniques):
        w = W[n]
        row = []
        for ci, c in enumerate(cands):
            s = sc_acc(c, w)
            if k == 0 and c[3] == 0 and c[1] == ('min' if mineur else 'maj'): s += 0.15
            if k == len(uniques) - 1 and c[3] == 0 and c[2] in ('I', 'i'): s += 0.5
            if sum(w) == 0: s = 0.1 if c[3] == 0 else (0.05 if c[3] == 4 else -0.1)
            if c[2].startswith('V/'): s -= 0.12
            if k == 0:
                row.append((s, -1))
            else:
                prev = best[-1]
                bs, bp = max(((prev[pi][0] + trans(cands[pi], c), pi) for pi in range(len(cands))), key=lambda x: x[0])
                row.append((s + bs, bp))
        best.append(row)
    k = len(uniques) - 1
    ci = max(range(len(cands)), key=lambda i: best[k][i][0])
    choix = {}
    while k >= 0:
        choix[uniques[k]] = (cands[ci], sc_acc(cands[ci], W[uniques[k]]))
        ci = best[k][ci][1]; k -= 1
    accords = []
    for m in mesures:
        n = m['n']
        if n not in choix:
            accords.append({'mesure': n, 'fondamentale': nom_pc(tonique, q), 'qualite': 'min' if mineur else 'maj', 'degre': 'i' if mineur else 'I', 'confiance': 'basse', 'note': 'Mesure non jouée dans le plan de lecture.'})
            continue
        c, s = choix[n]
        conf = 'haute' if s > 0.85 else 'moyenne-haute' if s > 0.65 else 'moyenne' if s > 0.4 else 'basse'
        notes = [e for e in m['evenements'] if e['type'] == 'note']
        a = {'mesure': n, 'fondamentale': nom_pc(c[0], q), 'qualite': c[1], 'degre': c[2], 'confiance': conf}
        if not notes: a['note'] = 'Mesure sans note : accord conservé de la logique harmonique.'
        accords.append(a)
    return {'tonique': nom_pc(tonique, q), 'mineur': mineur}, accords

def phrases(mesures, ordre, seuil_silence=480):
    """Débuts de phrases : première note après un silence >= seuil_silence ticks (rythmique), sur le plan de lecture."""
    mm = {m['n']: m for m in mesures}
    res = []; silence = 10 ** 6; occ = {}
    for pos, n in enumerate(ordre):
        occ[n] = occ.get(n, 0) + 1
        for e in mm[n]['evenements']:
            if e['type'] == 'rest' or e.get('liaison') in ('fin', 'tenue'):
                if e['type'] == 'rest': silence += e['ticks']
                continue
            if silence >= seuil_silence:
                res.append({'pos': pos, 'mesure': n, 'tick': e['tick'], 'occ': occ[n], 'silence': silence, 'midi': e['midi']})
            silence = 0
            silence += 0
    return res

# ---------------------------------------------------------------- paroles
def syllabes(ligne):
    """Estimation du nombre de syllabes chantées d'un vers français (e muet final non compté, sauf fin de vers pluriel/-ent)."""
    s = ligne.lower()
    s = re.sub(r"[^a-zàâäéèêëîïôöùûüÿœæç'’ -]", ' ', s)
    total = 0
    for mot in re.split(r"[ '’-]+", s):
        if not mot: continue
        m = re.sub(r'qu', 'q', mot); m = re.sub(r'gu(?=[eiéèê])', 'g', m)
        groupes = re.findall(r'[aeiouyàâäéèêëîïôöùûüÿœæ]+', m)
        n = len(groupes)
        if re.search(r'[^aeiouyàâäéèêëîïôöùûüÿ]es?$', m) or re.search(r'[^aeiouy]ent$', m): n -= 1 if n > 1 else 0
        total += max(n, 1)
    return total

def attaques(mesures, ordre):
    """Attaques de notes (hors suite de liaison) le long du plan : pos, mesure, tick, durée liée, gap (ticks depuis l'attaque précédente)."""
    mm = {m['n']: m for m in mesures}
    res = []; t = 0
    cumul = {}
    for pos, n in enumerate(ordre):
        occ = sum(1 for k in ordre[:pos] if k == n) + 1
        for i, e in enumerate(mm[n]['evenements']):
            if e['type'] == 'note' and e.get('liaison') not in ('fin', 'tenue'):
                d = e['ticks']
                # durée liée
                if e.get('liaison') == 'debut':
                    j = i + 1; nn = n
                    # (liaison suivie sur 2 mesures au plus pour la durée indicative)
                    for e2 in mm[n]['evenements'][i + 1:]:
                        if e2['type'] == 'note' and e2.get('liaison') in ('tenue', 'fin'): d += e2['ticks']
                        break
                res.append({'pos': pos, 'mesure': n, 'tick': e['tick'], 'occ': occ, 't': t + e['tick'], 'dur': d})
        t += mm[n]['ticks']
    for i, a in enumerate(res):
        a['ioi'] = (a['t'] - res[i - 1]['t']) if i else 10 ** 6
    return res

def aligner(att, versions, mode='attaques'):
    """Répartit des vers sur les attaques `att` (programmation dynamique). `versions` = liste de listes de vers (même musique,
    même nombre de vers) ; les départs de vers (communs) tombent après un silence ou une note longue et le nombre d'attaques
    par vers suit le nombre de syllabes. Retourne (départs, syllabes de la 1re version)."""
    if versions and isinstance(versions[0], str): versions = [versions]
    N = len(att); Lg = len(versions[0])
    sys_ = [[max(1, syllabes(l)) for l in v] for v in versions]
    if Lg == 1: return [0], sys_[0]
    ratios = [N / float(sum(s)) for s in sys_]
    if mode == 'temps':
        T = att[-1]['t'] + att[-1]['dur'] - att[0]['t']; ratios = [T / float(sum(s)) for s in sys_]
        mes_ = lambda a, b: (att[b]['t'] if b < N else att[-1]['t'] + att[-1]['dur']) - att[a]['t']
        echelle = 480.0
    else:
        mes_ = lambda a, b: b - a
        echelle = 1.0
    seuil = 360
    cands = [i for i in range(1, N) if att[i]['ioi'] >= seuil]
    while len(cands) < Lg - 1 and seuil > 0:
        seuil -= 60; cands = [i for i in range(1, N) if att[i]['ioi'] >= seuil]
    pts = [0] + cands + [N]
    INF = 1e18; K = len(pts)
    best = [[INF] * K for _ in range(Lg + 1)]; prev = [[-1] * K for _ in range(Lg + 1)]
    best[0][0] = 0
    for j in range(1, Lg + 1):
        for b in range(1, K):
            for a in range(0, b):
                if best[j - 1][a] >= INF: continue
                n = mes_(pts[a], pts[b]) / echelle
                c = 0.0
                for s, r in zip(sys_, ratios):
                    exp = s[j - 1] * r / echelle
                    c += 2.5 * (n - exp) ** 2 / max(exp, 2.0)
                c /= len(sys_)
                if a: c -= 1.2 * min(att[pts[a]]['ioi'], 1920) / 1920.0
                if best[j - 1][a] + c < best[j][b]:
                    best[j][b] = best[j - 1][a] + c; prev[j][b] = a
    b = K - 1; deb = []
    for j in range(Lg, 0, -1):
        a = prev[j][b]; deb.append(pts[a]); b = a
    deb.reverse()
    return deb, sys_[0]
