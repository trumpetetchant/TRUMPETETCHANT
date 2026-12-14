#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ajouter_au_catalogue.py — insère dans data/repertoire.js les morceaux générés (tools/morceaux/_catalogue_<id>.json),
la constante de paroles et l'entrée du catalogue, et ajoute le <script> de la partition aux pages. Idempotent.
Usage : python3 ajouter_au_catalogue.py <id> [<id> ...]"""
import json, os, re, sys
ICI = os.path.dirname(os.path.abspath(__file__)); E = os.path.dirname(ICI)
rep = open(os.path.join(E, 'data', 'repertoire.js'), encoding='utf-8').read()
for id_ in sys.argv[1:]:
    c = json.load(open(os.path.join(ICI, 'morceaux', '_catalogue_%s.json' % id_), encoding='utf-8'))
    if "id: '%s'" % id_ in rep: print('déjà présent :', id_); continue
    const = '  const %s = %s;\n\n' % (c['constParoles'], json.dumps(c['paroles'], ensure_ascii=False))
    rep = rep.replace('    const morceaux = [', const + '    const morceaux = [', 1) if '    const morceaux = [' in rep else rep
    pts = ',\n'.join('        { id: "%s", nom: "%s", temps: %s }' % (p['id'], p['nom'], p['temps']) for p in c['points'])
    entree = "    {\n      id: '%s',\n      titre: %s,\n      auteur: %s,\n      tonalite: '%s',\n      tempo: %d,\n      fichier: '%s',\n      paroles: %s,\n      points: [\n%s\n      ]\n    }" % (
        id_, json.dumps(c['titre'], ensure_ascii=False).replace('"', "'") if "'" not in c['titre'] else json.dumps(c['titre'], ensure_ascii=False),
        json.dumps(c['auteur'], ensure_ascii=False), c['tonalite'], c['tempo'], c['fichier'], c['constParoles'], pts)
    rep = re.sub(r"\n    \}\n  \];\n\n  global\.TEC = global\.TEC \|\| \{\};\n  global\.TEC\.RepertoireData", "\n    },\n" + entree.replace('\\', '\\\\') + "\n  ];\n\n  global.TEC = global.TEC || {};\n  global.TEC.RepertoireData", rep, count=1)
    print('ajouté :', id_)
open(os.path.join(E, 'data', 'repertoire.js'), 'w', encoding='utf-8').write(rep)
# balises <script>
for page in ('index.html', 'projection.html', 'scene-vue.html'):
    p = os.path.join(E, page); h = open(p, encoding='utf-8').read(); mod = False
    for id_ in sys.argv[1:]:
        c = json.load(open(os.path.join(ICI, 'morceaux', '_catalogue_%s.json' % id_), encoding='utf-8'))
        tag = '  <script src="%s"></script>\n' % c['fichier']
        if tag not in h and '<script src="data/partitions/les_passantes.js"></script>\n' in h:
            h = h.replace('<script src="data/partitions/les_passantes.js"></script>\n', '<script src="data/partitions/les_passantes.js"></script>\n' + tag, 1); mod = True
    if mod: open(p, 'w', encoding='utf-8').write(h)
