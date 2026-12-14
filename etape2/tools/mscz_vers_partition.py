#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""mscz_vers_partition.py — génère data/partitions/<fichier>.js (+ bloc catalogue) à partir d'un .mscz et des paroles .odt.

Usage : python3 mscz_vers_partition.py morceaux/<slug>.json [--rapport]
Le JSON de config décrit : mscz, odt, id, titre, compositeur, tempo, passes (mesures jouées + lignes de paroles par tour).
Le script écrit ../data/partitions/<fichier>.js et ../data/partitions/_catalogue/<id>.json (const paroles + entrée du catalogue),
que `ajouter_au_catalogue.py` insère ensuite dans data/repertoire.js. Voir morceaux/README.md."""
import sys, json, os, re, zipfile
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mscz_lib as L

ICI = os.path.dirname(os.path.abspath(__file__))
ETAPE2 = os.path.dirname(ICI)
FR_NOTES = {'C': 'Do', 'D': 'Ré', 'E': 'Mi', 'F': 'Fa', 'G': 'Sol', 'A': 'La', 'B': 'Si'}

def nom_fr(n):
    base = FR_NOTES[n[0]]
    return base + ('♯' if '#' in n else '♭' if 'b' in n[1:] else '')

def texte_odt(chemin):
    z = zipfile.ZipFile(chemin); root = ET.fromstring(z.read('content.xml'))
    def txt(e):
        t = e.text or ''
        for c in e:
            tag = c.tag.split('}')[1]
            if tag == 's': t += ' ' * int(c.attrib.get('{urn:oasis:names:tc:opendocument:xmlns:text:1.0}c', '1'))
            elif tag == 'line-break': t += '\n'
            else: t += txt(c)
            t += c.tail or ''
        return t
    out = []
    for p in root.iter():
        if p.tag.endswith('}p') or p.tag.endswith('}h'):
            out.extend(txt(p).split('\n'))
    return [l.strip() for l in out if l.strip()]

def construire(cfg, rapport=False):
    base = cfg.get('racine', '')
    info, mes = L.lire(os.path.join(base, cfg['mscz']))
    lignes = texte_odt(os.path.join(base, cfg['odt']))
    # titre / crédits
    titre_p = cfg.get('titreParoles') or lignes[0]
    corps = lignes[1:]
    credit = cfg.get('credit')
    if corps and re.match(r'^(Paroliers|Paroles de)', corps[-1]) or (len(corps) > 1 and corps[-2].startswith('Paroles de')):
        while corps and re.match(r'^(Paroliers|Paroles de|Musique de)', corps[-1]): corps.pop()
    for a, b in cfg.get('corrections', {}).items():
        corps = [l.replace(a, b) for l in corps]
    texte = titre_p + '\n' + '\n'.join(corps) + '\n' + (credit + '\n' if credit else '')
    n = len(mes)
    # plan : passes explicites sinon plan du fichier
    ordre_fichier, av = L.plan_lecture(mes)
    passes = cfg.get('passes')
    if passes:
        ordre = []; starts = []
        for p in passes:
            starts.append(len(ordre)); ordre += (p['mesures'] if p.get('mesures') else list(range(p['de'], p['a'] + 1)))
    else:
        ordre = ordre_fichier; starts = [0]
        tt = L.tours_du_plan(ordre)
        for i in range(1, len(ordre)):
            if tt[i][1] != tt[i - 1][1] or (mes[ordre[i] - 1]['startRepeat'] and i > 0 and ordre[i] != ordre[i - 1] + 1): starts.append(i)
        passes = []
        for k, s in enumerate(starts):
            e = starts[k + 1] if k + 1 < len(starts) else len(ordre)
            passes.append({'de': ordre[s], 'a': ordre[e - 1], 'lignes': None})
    att = L.attaques(mes, ordre)
    # alignement
    entrees = []; strophes = []; compte_rendu = []
    # alignement conjoint des tours qui rejouent la même musique avec le même nombre de vers (sans forçage)
    # et alignement de groupe : plusieurs tours consécutifs (clé "groupe") alignés comme une seule suite d'attaques
    def borne(k): return starts[k + 1] if k + 1 < len(starts) else len(ordre)
    debuts_par_tour = {}
    groupes = {}
    for k, p in enumerate(passes):
        if p.get('groupe') or p.get('forcer'): continue
        la, lb = p['lignes']
        groupes.setdefault((tuple(p.get('mesures') or (p['de'], p['a'])), lb - la + 1), []).append(k)
    for cle, ks in groupes.items():
        a_p = [a for a in att if starts[ks[0]] <= a['pos'] < borne(ks[0])]
        vers = [[corps[i - 1] for i in range(passes[k]['lignes'][0], passes[k]['lignes'][1] + 1)] for k in ks]
        deb, _ = L.aligner(a_p, vers, cfg.get('alignement', 'attaques'))
        for k in ks: debuts_par_tour[k] = (deb, a_p)
    grp = {}
    for k, p in enumerate(passes):
        if p.get('groupe'): grp.setdefault(p['groupe'], []).append(k)
    entrees_groupe = {}
    for gname, ks in grp.items():
        a_p = [a for a in att if starts[ks[0]] <= a['pos'] < borne(ks[-1])]
        la, lb = passes[ks[0]]['lignes']; sel = list(range(la, lb + 1))
        deb, sy = L.aligner(a_p, [corps[i - 1] for i in sel], cfg.get('alignement', 'attaques'))
        for j, i in enumerate(sel):
            at = a_p[deb[j]]
            k = [kk for kk in ks if starts[kk] <= at['pos'] < borne(kk)][0]
            entrees_groupe[i] = (k, at, sy[j], (deb[j + 1] if j + 1 < len(deb) else len(a_p)) - deb[j])
    for k, p in enumerate(passes):
        la, lb = p['lignes']
        sel = list(range(la, lb + 1))
        if p.get('groupe'):
            mine = [i for i in sel if entrees_groupe.get(i, (None,))[0] == k] if k == grp[p['groupe']][0] else []
            if k == grp[p['groupe']][0]:
                gk = grp[p['groupe']]
                tous = list(range(la, passes[gk[0]]['lignes'][1] + 1))
            # lignes du groupe : affectées à leur tour réel
            for i in sorted(entrees_groupe):
                kk, at, s_, n_ = entrees_groupe[i]
                if kk != k or k not in grp[p['groupe']]: continue
                entrees.append({'tour': k + 1, 'strophe': k + 1, 'ligne': i, 'mesure': at['mesure'], 'tick': at['tick']})
                compte_rendu.append('T%d L%-2d m%-2d.%-4d (%d syll, %d att.) %s' % (k + 1, i, at['mesure'], at['tick'], s_, n_, corps[i - 1]))
            strophes.append({'n': k + 1, 'lignes': [i for i in sorted(entrees_groupe) if entrees_groupe[i][0] == k], 'tour': k + 1})
            continue
        if k in debuts_par_tour:
            a_p = debuts_par_tour[k][1]; deb = debuts_par_tour[k][0]; sy = [L.syllabes(corps[i - 1]) for i in sel]
        else:
            a_p = [a for a in att if starts[k] <= a['pos'] < borne(k)]
            deb, sy = L.aligner(a_p, [corps[i - 1] for i in sel], cfg.get('alignement', 'attaques'))
        forc = {int(x[0]): x for x in p.get('forcer', [])}
        for j, i in enumerate(sel):
            at = a_p[deb[j]]
            if i in forc:
                at = {'mesure': forc[i][1], 'tick': forc[i][2]}
            entrees.append({'tour': k + 1, 'strophe': k + 1, 'ligne': i, 'mesure': at['mesure'], 'tick': at['tick']})
            compte_rendu.append('T%d L%-2d m%-2d.%-4d (%d syll, %d att.) %s' % (k + 1, i, at['mesure'], at['tick'], sy[j],
                                (deb[j + 1] if j + 1 < len(deb) else len(a_p)) - deb[j], corps[i - 1]))
        strophes.append({'n': k + 1, 'lignes': sel, 'tour': k + 1, **({'role': p['role']} if p.get('role') else {})})
    # harmonie
    tonal, accords = L.harmoniser(info, mes, ordre)
    q = info['quintes']
    tn = tonal['tonique']
    tid = tn + ('m' if tonal['mineur'] else '')
    tonalite = {'id': tid, 'nom': nom_fr(tn) + (' mineur' if tonal['mineur'] else ' majeur'), 'confiance': 'moyenne',
                'commentaire': "Armure de %d %s ; tonique retenue d'après les notes longues et la dernière note." % (abs(q), 'dièse(s)' if q > 0 else 'bémol(s)') if q else "Armure sans altération ; tonique retenue d'après les notes longues et la dernière note."}
    # tempo
    tp = cfg.get('tempo') or {}
    if info['tempoNoire']:
        noire = round(info['tempoNoire']); orig = 'tempo écrit dans le .mscz (noire = %d)' % noire
    else:
        noire = tp['noire']; orig = tp.get('origine', 'aucun tempo dans le .mscz : noire = %d proposée, à valider' % noire)
    if tp.get('noire') and info['tempoNoire'] is None: noire = tp['noire']
    # mesures
    mesures_out = []
    for m in mes:
        mesures_out.append({'n': m['n'], 'ticks': m['ticks'], 'evenements': m['evenements']})
    ordre_json = []
    for i, nmes in enumerate(ordre):
        if i in starts: ordre_json.append({'mesure': nmes, 'tour': starts.index(i) + 1})
        else: ordre_json.append(nmes)
    reprises = any(m['startRepeat'] or m['endRepeat'] or m['voltas'] or m['jump'] for m in mes)
    desc = cfg['description']
    PART = {
        'id': cfg['id'], 'titre': cfg['titre'], 'compositeur': cfg['compositeur'],
        'source': {'fichier': 'data/partitions/%s.mscz' % cfg['fichier'], 'mscx': os.path.basename(info['fichierMscx']), 'programme': 'MuseScore ' + info['programme'],
                   'revision': info['revision'], 'instrumentFichier': 'Piano', 'instrumentId': 'piano', 'nbPortees': 1, 'dateCreationFichier': info['creation'], 'tempoDansFichier': bool(info['tempoNoire'])},
        'clef': 'treble', 'armure': {'quintes': q, 'nom': ('%d dièse%s' % (q, 's' if q > 1 else '')) if q > 0 else ('%d bémol%s' % (-q, 's' if q < -1 else '')) if q < 0 else 'aucune'},
        'metrique': {'n': info['metrique'][0], 'd': info['metrique'][1]},
        'tempo': {'noire': noire, 'origine': orig}, 'division': 480, 'nbMesures': n,
        'parolesDansScore': False, 'accordsDansScore': False, 'reprisesDansScore': reprises,
        'forme': {'origine': 'lecture du .mscz fourni par Mathieu, 2026-12-14', 'description': desc, 'ordreLecture': ordre_json,
                  'ecartsAvecFichier': cfg.get('ecarts', '')},
        'harmonisation': {'aValider': True, 'libelle': 'Accords proposés — à valider', 'tonalite': tonalite, 'accords': accords,
                          'parolesSync': {'commentaire': cfg.get('commentaireSync', "Texte du fichier .odt fourni par Mathieu ; titre et crédit non chantés. Départs de vers proposés par alignement sur les attaques de notes (syllabes), à valider."),
                                          'nbStrophes': len(passes), 'strophesParTour': 1, 'nbTours': len(passes), 'strophes': strophes, 'entrees': entrees}},
        'mesures': mesures_out}
    spt = 60.0 / (noire * 480)
    # points catalogue : début de chaque tour
    pts = []; tick_cumul = 0; mm = {m['n']: m for m in mes}; cum_ticks = [0]
    for nm in ordre: cum_ticks.append(cum_ticks[-1] + mm[nm]['ticks'])
    noms = cfg.get('nomsTours') or ['Tour %d' % (k + 1) for k in range(len(passes))]
    for k, s in enumerate(starts):
        pts.append({'id': 's%d' % (k + 1), 'nom': noms[k], 'temps': round(cum_ticks[s] * spt, 1)})
    pts.append({'id': 'fin', 'nom': 'Fin', 'temps': round(cum_ticks[-1] * spt, 1)})
    cat = {'id': cfg['id'], 'titre': cfg['titre'], 'auteur': cfg.get('auteur', cfg['compositeur']), 'tonalite': tid, 'tempo': noire,
           'fichier': 'data/partitions/%s.js' % cfg['fichier'], 'points': pts, 'paroles': texte, 'constParoles': cfg['constParoles'], 'duree': round(cum_ticks[-1] * spt, 1)}
    return PART, cat, compte_rendu, av, info, accords

def ecrire(PART, cat, cfg):
    entete = "/**\n * %s.js — Partition interne générée depuis le .mscz fourni par Mathieu (outil : tools/mscz_vers_partition.py).\n * Source : %s (MuseScore %s).\n * %s\n * Pas d'accords ni de paroles dans le .mscx : harmonisation et synchro des paroles proposées, à valider.\n */\n" % (
        cfg['fichier'], PART['source']['fichier'], PART['source']['programme'].replace('MuseScore ', ''), cfg['description'].replace('*/', ''))
    const = 'PARTITION_' + re.sub(r'[^A-Z0-9]+', '_', PART['id'].upper())
    # lisibilité : une mesure par ligne
    p2 = dict(PART); mes = p2.pop('mesures')
    corps = json.dumps(p2, ensure_ascii=False, indent=2)
    lignes_m = ',\n'.join('    ' + json.dumps(m, ensure_ascii=False, separators=(',', ':')) for m in mes)
    corps = corps[:-2] + ',\n  "mesures": [\n' + lignes_m + '\n  ]\n}'
    js = entete + "(function (global) {\n  'use strict';\n  const %s =\n%s;\n\n  global.TEC = global.TEC || {};\n  global.TEC.PARTITIONS = global.TEC.PARTITIONS || {};\n  global.TEC.PARTITIONS[%s.id] = %s;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n" % (const, corps, const, const)
    open(os.path.join(ETAPE2, 'data', 'partitions', cfg['fichier'] + '.js'), 'w', encoding='utf-8').write(js)
    pass
    json.dump(cat, open(os.path.join(ETAPE2, 'tools', 'morceaux', '_catalogue_%s.json' % cfg['id']), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    cfg = json.load(open(sys.argv[1], encoding='utf-8'))
    PART, cat, rep, av, info, accords = construire(cfg)
    print('==', cfg['id'], '| tempo', PART['tempo']['noire'], '| tonalité', PART['harmonisation']['tonalite']['id'], '| mesures', PART['nbMesures'], '| plan', len(PART['forme']['ordreLecture']), '| durée', cat['duree'], 's', av)
    print(' accords:', ' '.join('%d:%s%s' % (a['mesure'], a['fondamentale'], 'm' if a['qualite'] == 'min' else '') for a in accords))
    if '--rapport' in sys.argv: print('\n'.join(rep))
    else:
        ecrire(PART, cat, cfg)
