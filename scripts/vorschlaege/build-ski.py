#!/usr/bin/env python3
"""
Builds src/lib/skivorschlaege/data/routen.js from the open data set «Skirouten» (swisstopo with the Swiss Alpine Club SAC,
Open Government Data of swisstopo: free use, the source must be named: © swisstopo, SAC).

  python3 scripts/vorschlaege/build-ski.py [path/to/ski_routes_2056.gpkg]

Without a path the script loads the zip from data.geo.admin.ch (collection ch.swisstopo-karto.skitouren) into a temporary folder.
Only routes of the source «swisstopo_sac» with a peak, a climb in metres and an ascent time are used (the entries of other sources
and the lines without any information are left out). The raw file never goes into the repo.

Per route one row: [id, sacTourId, name, peak, peakM, climbM, ascentMin, grade 1..13, canton, km, line]
  line = [lat0*1e4, lon0*1e4, then the steps (dlat, dlon) in 1e-4 degrees] (about 11 m), simplified to 25 m.
"""
import concurrent.futures as cf
import io
import json
import math
import os
import re
import sqlite3
import struct
import sys
import tempfile
import urllib.parse
import urllib.request
import zipfile

ZIP = 'https://data.geo.admin.ch/ch.swisstopo-karto.skitouren/skitouren/skitouren_2056.gpkg.zip'
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'lib', 'skivorschlaege', 'data', 'routen.js')


def lv95_to_wgs(e, n):
    """Approximate formulas of swisstopo (about 1 m)."""
    y = (e - 2600000) / 1e6
    x = (n - 1200000) / 1e6
    lon = 2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y ** 3
    lat = 16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.0140 * x ** 3
    return lat * 100 / 36, lon * 100 / 36


def lines_of(blob):
    """The lines of a GeoPackage geometry (MultiLineString or LineString, with or without Z)."""
    env = (blob[3] >> 1) & 7
    w = blob[8 + {0: 0, 1: 32, 2: 48, 3: 48, 4: 64}[env]:]
    f = '<' if w[0] == 1 else '>'
    t = struct.unpack(f + 'I', w[1:5])[0]
    dim = 3 if t > 1000 else 2
    off = 5

    def line(off):
        n = struct.unpack(f + 'I', w[off:off + 4])[0]
        off += 4
        pts = []
        for _ in range(n):
            pts.append(struct.unpack(f + 'd' * dim, w[off:off + 8 * dim])[:2])
            off += 8 * dim
        return pts, off

    out = []
    if t % 1000 == 5:
        k = struct.unpack(f + 'I', w[off:off + 4])[0]
        off += 4
        for _ in range(k):
            off += 5
            pts, off = line(off)
            out.append(pts)
    elif t % 1000 == 2:
        pts, off = line(off)
        out.append(pts)
    return out


def simplify(pts, eps):
    """Douglas-Peucker in metres (LV95)."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]
        bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        ln = math.hypot(dx, dy) or 1e-9
        md, mi = 0, -1
        for i in range(a + 1, b):
            d = abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / ln
            if d > md:
                md, mi = d, i
        if md > eps:
            keep[mi] = True
            stack += [(a, mi), (mi, b)]
    return [p for p, k in zip(pts, keep) if k]


def canton(lat, lon):
    q = urllib.parse.urlencode(dict(
        geometry=f'{lon},{lat}', geometryType='esriGeometryPoint', layers='all:ch.swisstopo.swissboundaries3d-kanton-flaeche.fill',
        tolerance=0, sr=4326, mapExtent=f'{lon - .1},{lat - .1},{lon + .1},{lat + .1}', imageDisplay='100,100,96', returnGeometry='false'))
    for _ in range(3):
        try:
            res = json.load(urllib.request.urlopen('https://api3.geo.admin.ch/rest/services/api/MapServer/identify?' + q, timeout=30)).get('results', [])
            return res[0]['attributes'].get('ak') if res else ''
        except Exception:
            pass
    return ''


def clean_peak(p):
    # «Wintertürmli 3002 m (Chli Spannort)» -> «Wintertürmli (Chli Spannort)»
    return re.sub(r'\s+\d{3,4}\s*m\b', '', p).strip()


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else None
    tmp = None
    if not path:
        tmp = tempfile.mkdtemp()
        data = urllib.request.urlopen(ZIP, timeout=300).read()
        zipfile.ZipFile(io.BytesIO(data)).extractall(tmp)
        path = os.path.join(tmp, 'ski_routes_2056.gpkg')
    db = sqlite3.connect(path)
    rows = db.execute(
        "select sacid, sactid, name_de, ascent_altitude, ascent_time, difficulty, target_name, target_altitude, geom from ski_routes_2056 "
        "where source='swisstopo_sac' and difficulty is not null and ascent_time is not null and target_name is not null "
        "and ascent_altitude > 0 and name_de is not null order by sacid").fetchall()
    recs = []
    for sid, tid, name, climb, mins, grade, peak, alt, geom in rows:
        ls = lines_of(geom)
        main_line = max(ls, key=len)
        km = sum(math.hypot(main_line[i + 1][0] - main_line[i][0], main_line[i + 1][1] - main_line[i][1]) for i in range(len(main_line) - 1)) / 1000
        pts = [lv95_to_wgs(*p) for p in simplify(main_line, 25)]
        enc = [round(pts[0][0] * 1e4), round(pts[0][1] * 1e4)]
        pa, po = enc
        for la, lo in pts[1:]:
            a, o = round(la * 1e4), round(lo * 1e4)
            enc += [a - pa, o - po]
            pa, po = a, o
        recs.append([sid, tid, name.strip(), clean_peak(peak), int(alt), int(climb), int(mins), int(grade), '', round(km, 1), enc])
    with cf.ThreadPoolExecutor(10) as ex:
        cs = list(ex.map(lambda r: canton(r[10][0] / 1e4, r[10][1] / 1e4), recs))
    for r, c in zip(recs, cs):
        r[8] = c or ''
    head = ('// Generated by scripts/vorschlaege/build-ski.py from «Skirouten» (© swisstopo, Schweizer Alpen-Club SAC, '
            'Open Government Data). Do not edit by hand.\n')
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(head + 'export default ' + json.dumps(recs, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(len(recs), 'routes,', round(os.path.getsize(OUT) / 1e3), 'KB')


if __name__ == '__main__':
    main()
