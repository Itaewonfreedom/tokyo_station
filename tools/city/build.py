"""The town round the station, from Overture Maps (OpenStreetMap and others) to a few hundred kilobytes in index.html.

    pip install pyarrow shapely numpy scipy scikit-image pillow
    python fetch.py buildings building; python fetch.py buildings building_part; python fetch.py transportation segment
    python fetch.py base water; python fetch.py base land_use; python fetch.py base infrastructure
    python build.py <folder with the .parquet files> [x0 x1 z0 z1]        → city.json, and into ../../index.html

To make the map larger: a larger box here (and B in fetch.py); nothing else depends on it."""
import sys, os, json, math, base64, warnings, collections, hashlib
import numpy as np, shapely, pyarrow.parquet as pq
from shapely.strtree import STRtree
from scipy.ndimage import maximum_filter
from frame import scene, bend, turned, edge, SOTO, EDGE
import roads as RD
from named import NAMED, SKIP, DRESSED
warnings.filterwarnings('ignore')
D = sys.argv[1]; BOX = [float(v) for v in sys.argv[2:6] if v[:2] != '--'] or [-1000, 1000, -1300, 1300]; X0, X1, Z0, Z1 = BOX; W = shapely.box(X0, Z0, X1, Z1)
table = lambda f, c: pq.read_table(os.path.join(D, f + '.parquet')).select(c).to_pylist()
shp = lambda wkb: shapely.make_valid(shapely.transform(shapely.from_wkb(wkb), scene))
parts = lambda g: [p for p in shapely.get_parts(g) if p.geom_type == 'Polygon' and p.area > 1] if not g.is_empty else []
def polys(g):
    out = []
    for p in shapely.get_parts(g):
        if p.geom_type == 'Polygon': out.append(p)
        elif p.geom_type in ('MultiPolygon', 'GeometryCollection'): out += polys(p)
    return out
RAIL = shapely.polygons(np.vstack([np.column_stack([EDGE[:, 1], EDGE[:, 0]]), np.column_stack([EDGE[:, 2], EDGE[:, 0]])[::-1]]))
ext = lambda z: [(edge(Z0)[0] + (0), Z0), (edge(Z0)[1], Z0)]
RAIL = shapely.union_all([RAIL] + [shapely.box(edge(s * 1240)[0], min(s * 1240, s * 4000), edge(s * 1240)[1], max(s * 1240, s * 4000)) for s in (-1, 1)])
# drawn by hand: the forecourts and the buildings round them (x0 x1 z0 z1)
HAND = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hand.json')))
KEEP = shapely.union_all([shapely.box(a, c, b, d) for a, b, c, d in HAND['buildings']]); FORE = shapely.union_all([shapely.box(a, c, b, d) for a, b, c, d in HAND['ground']])

# ---- streets
nodes, edges = RD.network(os.path.join(D, 'segment.parquet'), BOX)
N = [list(p) for p in nodes]; P = lambda i: (N[i][0], N[i][1])
def new(x, z): N.append([round(float(x), 1), round(float(z), 1)]); return len(N) - 1
MID = lambda z: sum(edge(z)) / 2
for i, (x, z) in enumerate(N):          # a street along the viaduct runs beside it, not under it
    L, R = edge(z)
    if L - 6.5 < x < R + 6.5 and min(x - L, R - x) < 16 and abs(z) < 1290: N[i][0] = round(L - 6.5 if x < MID(z) else R + 6.5, 1)
for px, pz in HAND['ports']:          # where hand-made streets join on
    i = min(range(len(nodes)), key=lambda q: math.dist(N[q], (px, pz))); print('port', (px, pz), 'was', N[i]); N[i][:] = [px, pz]
# streets under the line: whatever a piece of network does in there, it comes out as one straight passage
CUT = RAIL.buffer(4); keep, comp, ports = [], {}, collections.defaultdict(list)
def root(q):
    while comp.setdefault(q, q) != q: q = comp[q]
    return q
for a, b, w, k in edges:
    l = shapely.linestrings([P(a), P(b)])
    if l.length < .5: continue
    if not l.intersects(CUT): keep.append((a, b, w, k)); continue
    ia, ib = CUT.contains(shapely.Point(*P(a))), CUT.contains(shapely.Point(*P(b))); out = [q for q in shapely.get_parts(l.difference(CUT)) if q.length > 1]
    if ia and ib: comp[root(a)] = root(b); continue
    ends = []
    for q in out:
        c = q.coords; p0, p1 = c[0], c[-1]; A = a if math.dist(p0, P(a)) < .2 else None; Bn = b if math.dist(p1, P(b)) < .2 else None
        if A is None: A = new(*p0); ends.append((A, w))
        if Bn is None: Bn = new(*p1); ends.append((Bn, w))
        keep.append((A, Bn, w, k))
    if ia or ib:
        r = a if ia else b
        for q, w_ in ends: ports[r].append((q, w_, k))
    elif len(ends) == 2: ports[('x', a, b)] = [(ends[0][0], w, k), (ends[1][0], w, k)]; comp[('x', a, b)] = ('x', a, b)
G_ = collections.defaultdict(list)
for r, L_ in ports.items(): G_[root(r)] += L_
UNDER = []
for L_ in G_.values():
    l = [q for q in L_ if N[q[0]][0] < MID(N[q[0]][1])]; r = [q for q in L_ if N[q[0]][0] > MID(N[q[0]][1])]
    if not l or not r: continue
    a, b = min(((p, q) for p in l for q in r), key=lambda t: abs(N[t[0][0]][1] - N[t[1][0]][1]) - (t[0][1] + t[1][1])); w = max(6, min(22, (a[1] + b[1]) / 2)); UNDER.append([a[0], b[0], w, max(a[2], b[2])])
UNDER.sort(key=lambda u: -u[2]); ok = []
for u in UNDER:          # the arches need some wall between them; nothing under the platforms
    z = (N[u[0]][1] + N[u[1]][1]) / 2
    if abs(z) > 230 and abs(z) < 1235 and all(abs(z - (N[o[0]][1] + N[o[1]][1]) / 2) > (u[2] + o[2]) / 2 + 26 for o in ok): ok.append(u); keep.append((u[0], u[1], u[2], u[3]))
fixed = {q for u in ok for q in u[:2]} | {min(range(len(N)), key=lambda q: math.dist(N[q], p)) for p in HAND['ports']}
while True:          # two crossings a few steps apart are one
    dg = collections.Counter(q for e in keep for q in e[:2]); short = [(math.dist(P(e[0]), P(e[1])), i) for i, e in enumerate(keep) if (e[0], e[1]) not in {(u[0], u[1]) for u in ok} and not (e[0] in fixed and e[1] in fixed)]; short = [(d, i) for d, i in short if d < (6 if min(dg[keep[i][0]], dg[keep[i][1]]) < 3 else 17)]
    if not short: break
    d, i = min(short); a, b, *_ = keep[i]
    if b in fixed: a, b = b, a
    if a not in fixed: N[a] = [round((N[a][0] * dg[a] + N[b][0] * dg[b]) / (dg[a] + dg[b]), 1), round((N[a][1] * dg[a] + N[b][1] * dg[b]) / (dg[a] + dg[b]), 1)]
    seen_, out = set(), []
    for e in keep:
        e = (a if e[0] == b else e[0], a if e[1] == b else e[1], *e[2:])
        if e[0] != e[1] and tuple(sorted(e[:2])) not in seen_: seen_.add(tuple(sorted(e[:2]))); out.append(e)
    keep = out
under_e = {(u[0], u[1]) for u in ok}; UNDER = sorted([round(N[a][1], 1), round(N[b][1], 1), round(w, 1)] for a, b, w, k in ok); edges = keep
houses_raw = []
KK = ['北有楽ビル', '中有楽ビル', '南有楽ビル', '西京橋ビル', '紺屋ビル', '東京橋ビル', '西銀座', '南数寄屋ビル', '山下ビル']
def upright(g):          # a house keeps its right angles: turned and stretched with the map as a whole, not corner by corner
    c = np.array(shapely.get_coordinates(shapely.centroid(g)))[0]; h = 4.0; J = np.column_stack([(bend([c + [h, 0]]) - bend([c - [h, 0]]))[0], (bend([c + [0, h]]) - bend([c - [0, h]]))[0]]) / (2 * h)
    r = shapely.get_coordinates(shapely.minimum_rotated_rectangle(g)); 
    if len(r) < 4: return None
    u = r[1] - r[0]; u = u / (np.hypot(*u) or 1); v = np.array([-u[1], u[0]]); U, _, Vt = np.linalg.svd(J); Q = U @ Vt; su, sv = np.hypot(*(J @ u)), np.hypot(*(J @ v)); M = Q @ (su * np.outer(u, u) + sv * np.outer(v, v)); o = bend([c])[0]
    return shapely.transform(g, lambda a: (a - c) @ M.T + o)
def rand(s): return int(hashlib.md5(str(s).encode()).hexdigest()[:8], 16) / 2**32
B = []
for r in table('building', ['id', 'names', 'height', 'num_floors', 'class', 'geometry', 'has_parts', 'is_underground']):
    if r['is_underground']: continue
    n = (r['names'] or {}).get('primary') or ''; g = shapely.from_wkb(r['geometry'])
    if n in SKIP or r['class'] in ('roof', 'bridge_structure'): continue
    for q in shapely.get_parts(shapely.make_valid(shapely.transform(g, turned))):
        if q.geom_type != 'Polygon' or q.area < 18: continue
        p = upright(shapely.Polygon(q.exterior))
        if p is None or not p.is_valid or not p.intersects(W) or not W.contains(p.centroid): continue
        B.append(dict(id=r['id'], n=n, h=r['height'], f=r['num_floors'], c=r['class'], g=p, parts=bool(r['has_parts'])))
print('houses', len(B))
# ---- how wide a street can be, going by the houses along it
T = STRtree([b['g'] for b in B]); E2 = []
for a, b, w, k in edges:
    l = shapely.linestrings([P(a), P(b)]); 
    if l.length < 1: continue
    pts = [l.interpolate(t, normalized=True) for t in np.linspace(.12, .88, max(3, int(l.length / 8)))]; d = np.sort([T.geometries[T.nearest(p)].distance(p) for p in pts]); lim = 2 * (d[len(d) // 3] - (3.0 if k >= 3 else 1.3))
    if (a, b) in under_e: E2.append((a, b, w, k)); continue
    cap = {5: 28, 4: 22, 3: 14, 2: 9.5, 1: 7}.get(k, 9); lo = {5: 16, 4: 12, 3: 8.5, 2: 6, 1: 5}.get(k, 5.5); w = w if k else 9
    E2.append((a, b, round(max(lo, min(cap, max(w, lim * .92 if k >= 3 else w), max(lim, lo))), 1), k))
edges = E2
street = lambda e, more=0: shapely.linestrings([P(e[0]), P(e[1])]).buffer(e[2] / 2 + more, cap_style='round', quad_segs=3)
ROAD = shapely.union_all([street(e) for e in edges]); print('streets', len(edges), 'km', round(sum(math.dist(P(a), P(b)) for a, b, *_ in edges) / 1000, 1))
# ---- water, green
water = shapely.union_all([shp(r['geometry']) for r in table('water', ['subtype', 'class', 'geometry']) if shapely.from_wkb(r['geometry']).geom_type in ('Polygon', 'MultiPolygon') and r['class'] in ('moat', 'river', 'pond', 'water')]).intersection(W)
water = water.simplify(1.2).buffer(0).difference(RAIL.buffer(1) if False else shapely.Point(0, 0)); water = shapely.union_all([p for p in polys(water) if p.area > 260])
LU = table('land_use', ['names', 'subtype', 'class', 'geometry'])
green = shapely.union_all([shp(r['geometry']) for r in LU if r['class'] in ('park', 'garden', 'grass', 'pitch', 'flowerbed', 'orchard', 'farmland', 'playground') and shapely.from_wkb(r['geometry']).geom_type.endswith('Polygon')]).intersection(W)
palace = shapely.MultiPoint([(-1000, -760), (-560, -560), (-420, -200), (-420, 650), (-1000, 640)]).convex_hull          # behind the moats everything is garden
site = [shp(r['geometry']) for r in LU if r['class'] in ('construction', 'brownfield')]; site = [s for s in site if s.intersects(W) and s.area > 900]
# ---- heights
def height(b, a):
    r = rand(b['id']); x, z = b['g'].centroid.coords[0]; nm = NAMED.get(b['n'])
    if nm: return nm[0]
    if b['h'] and b['h'] > 3 and not (b['h'] < 14 and a > 1500): return b['h']
    if b['f']: return b['f'] * (4.1 if b['f'] > 14 else 3.7) + 1.5
    south = z > 520 and x > 60; kanda = z < -640          # Ginza: shops up to 56 m; Kanda: small and lower; between: offices of eight to ten floors
    if a < 60: f = 3 + r * 4
    elif a < 150: f = (5 if not kanda else 4) + r * 5
    elif a < 400: f = (7 if not kanda else 5) + r * 4
    elif a < 1200: f = 8 + r * 4 + (r > .9) * 6
    else: f = 9 + r * 5 + (r > .85) * 8
    if south: f = max(f, 5 + r * 6)
    if palace.contains(b['g'].centroid) or b['c'] in ('public', 'hospital', 'school', 'museum') and a < 3000: f = 2 + r * 2.5 if palace.contains(b['g'].centroid) else 4 + r * 2
    q = shapely.get_coordinates(shapely.minimum_rotated_rectangle(b['g'])); thin = min(math.dist(q[0], q[1]), math.dist(q[1], q[2]))
    return max(5, min(round(f) * 3.7 + 1.5, thin * 5.2))          # nothing on a plot like that stands taller
def family(b, h, a):          # curtain 0 stone 1 ribbon 2 fins 3 tile 4 frame 5 podium 6
    nm = NAMED.get(b['n']); r = rand(b['id'] + 'f')
    if nm and len(nm) > 1 and nm[1] is not None: return nm[1]
    if h > 95: return [0, 3, 5, 0, 1, 3][int(r * 6)]
    if h > 48: return [0, 5, 2, 3, 1, 4][int(r * 6)]
    if a > 700: return [1, 2, 5, 4, 2][int(r * 5)]
    return [4, 2, 4, 5, 4, 1, 4, 0, 2][int(r * 9)]
clear = shapely.union_all([RAIL.buffer(8.5), KEEP.buffer(1.5), FORE]); shapely.prepare(clear); OUT = []; used = STRtree([shapely.Point(1e6, 1e6)]); taken = []
PART = collections.defaultdict(list); pt = [(upright(shapely.transform(shapely.from_wkb(r['geometry']), turned)), r) for r in table('building_part', ['height', 'min_height', 'num_floors', 'geometry'])]; pt = [(g, r) for g, r in pt if g is not None and g.is_valid]
ROADT = STRtree([street(e) for e in edges]); B.sort(key=lambda b: -b['g'].area); done = []
def ring(g, tol):
    g = shapely.simplify(g, tol); c = shapely.get_coordinates(shapely.Polygon(g.exterior))[:-1]; return c
def put(g, y0, h, fam, seed, kind=0):
    a = g.area; tol = .5 if a < 300 else .9
    for q in polys(g):
        if q.area < 16: continue
        c = ring(q, tol)
        if 3 <= len(c) <= 60: OUT.append((c, y0, h, fam, seed, kind, g.centroid.x, g.centroid.y, who))
grid = {}
for b in B:
    g = b['g']; a0 = g.area
    if g.intersects(clear):
        g = max(polys(g.difference(clear)) or [None], key=lambda q: q.area if q else 0)
        if g is None or g.area < .55 * a0: continue
        g = g.buffer(-.01)
    near = ROADT.query(g, predicate='intersects')
    if len(near):
        d = g.difference(shapely.union_all([ROADT.geometries[i] for i in near])); g2 = max(polys(d) or [None], key=lambda q: q.area if q else 0)
        if g2 is None or g2.area < .45 * a0: continue
        g = g2
    if g.geom_type != 'Polygon' or g.area < 16: continue
    # nobody stands in anybody else
    cell = lambda q: {(i, j) for i in range(int(q.bounds[0] // 60), int(q.bounds[2] // 60) + 1) for j in range(int(q.bounds[1] // 60), int(q.bounds[3] // 60) + 1)}
    hit = {k for c in cell(g) for k in grid.get(c, ())}; bad = False
    for k in hit:
        o = done[k]
        if o.intersects(g):
            s = o.intersection(g).area
            if s > .5 * g.area: bad = True; break
            if s > .4: g = max(polys(g.difference(o)) or [shapely.Polygon()], key=lambda q: q.area)
    if bad or g.is_empty or g.area < 16: continue
    for c in cell(g): grid.setdefault(c, []).append(len(done))
    who = b['n']; done.append(g); a = g.area; h = height(b, a); fam = family(b, h, a); seed = int(rand(b['id'] + 's') * 250); nm = NAMED.get(b['n']) or ()
    if b['n'] in KK: put(g, 0, 11, 4, seed); continue
    if len(nm) > 2:          # a tower on its podium, as known
        ph, inset = nm[2]; put(g, 0, ph, 6 if ph > 20 else fam, seed); t = g.buffer(-inset, join_style='mitre') if inset >= 0 else None
        if len(nm) > 3: t = shapely.intersection(g, shapely.affinity.scale(shapely.minimum_rotated_rectangle(g), nm[3], nm[3]))
        for q in polys(t)[:1]: put(q, ph, h - ph, fam, seed, 1)
        continue
    ps = [(p, r) for p, r in pt if g.buffer(1).contains(p.centroid)] if b['parts'] else []
    if ps and max(r['height'] or 0 for _, r in ps) > 20:
        low = min([r['height'] for _, r in ps if r['height'] and not r['min_height']] + [18])
        ps = sorted(((p.intersection(g.buffer(.5)), r['min_height'] or 0, r['height'] or (r['num_floors'] or 0) * 4 + 1) for p, r in ps), key=lambda q: -q[2]); up = shapely.Polygon()
        for p, y0, y1 in ps:          # the higher part keeps the wall where two meet: never two walls in one place
            if y0 < 1: p = p.difference(up.buffer(.05)); up = up.union(p)
            if y1 - y0 > 2 and p.area > 25:
                for q in polys(p): put(q, y0, y1 - y0, fam, seed, 1 if y1 > 45 else 0)
        g = g.buffer(-.35, join_style='mitre').difference(up.buffer(.05)); g = max(polys(g) or [None], key=lambda q: q.area if q else 0)
        if g is None or g.area < 30: continue
        put(g, 0, low, fam, seed); continue
    if h > 75 and a > 1300: put(g, 0, 31, 6, seed); t = g.buffer(-5.5, join_style='mitre'); [put(q, 31, h - 31, fam, seed, 1) for q in sorted(polys(t), key=lambda q: -q.area)[:1]]
    else: put(g, 0, h, fam, seed, 1 if a > 160 else 0)
print('prisms', len(OUT), 'corners', sum(len(o[0]) for o in OUT))
HOUSE = shapely.union_all(done)
# ---- pavement and lawns: everything that is neither street nor water nor railway
back = RAIL.buffer(7.5); rest = W.difference(shapely.union_all([ROAD, water.buffer(.6), back, FORE]))
lawn = shapely.union_all([green, palace.difference(shp(next(r for r in LU if (r['names'] or {}).get('primary') == '皇居前広場')['geometry']))]).intersection(rest).difference(HOUSE.buffer(.5)); pave = rest.difference(lawn)
sites = shapely.union_all(site).intersection(pave).difference(HOUSE.buffer(1)); pave = pave.difference(sites)
# ---- car parks in the open, and trees where a pavement widens into a square
lots, bays = [], []
for x in table('infrastructure', ['class', 'geometry']):
    if x['class'] != 'parking' or not shapely.from_wkb(x['geometry']).geom_type.endswith('Polygon'): continue
    q = shp(x['geometry']); 
    if not q.intersects(W) or not 90 < q.area < 9000 or q.intersection(HOUSE).area > .3 * q.area: continue
    q = q.intersection(pave).difference(HOUSE.buffer(.8)); q = max(polys(q) or [None], key=lambda v: v.area if v else 0)
    if q is None or q.area < 80: continue
    lots.append(q); c = shapely.get_coordinates(shapely.minimum_rotated_rectangle(q)); u, v = c[1] - c[0], c[2] - c[1]
    if np.hypot(*u) < np.hypot(*v): u, v = v, u
    L, B_ = np.hypot(*u), np.hypot(*v); u, v = u / L, v / B_; o = c.mean(0) if False else np.array(q.centroid.coords[0]) * 0 + (c[0] + c[2]) / 2; rows = [-B_ / 2 + 2.9 + 16.4 * i + d for i in range(9) for d in (0, 10.6)]; rows = [r_ for r_ in rows if r_ < B_ / 2 - 2.4]
    for n, r_ in enumerate(rows):
        for i in range(int((L - 2) // 2.55)):
            p = o + u * (-L / 2 + 1 + 2.55 * (i + .5)) + v * r_; t = shapely.Point(*p).buffer(2.3)
            if q.buffer(.4).contains(t): h = v if n % 2 else -v; bays.append((p[0], p[1], math.atan2(h[0], h[1])))
LOT = shapely.union_all(lots) if lots else shapely.Point(1e6, 1e6); spots = []
gx, gz = np.meshgrid(np.arange(X0 + 5, X1, 8.5), np.arange(Z0 + 5, Z1, 8.5)); gx = gx + (np.sin(gz * 12.9 + gx * 7.7) * 1.9); gz = gz + np.sin(gx * 5.1 + gz * 3.3) * 1.9; pt_ = shapely.points(gx.ravel(), gz.ravel()); shapely.prepare(pave); pt_ = pt_[shapely.contains(pave, pt_)]
HT, RT = STRtree(done), STRtree([street(e) for e in edges]); solid = STRtree([shapely.box(a, c, b, d) for a, b, c, d in HAND['buildings'] + HAND['ground']]); wt = STRtree(polys(water))
for q in pt_:
    if HT.geometries[HT.nearest(q)].distance(q) > 5.2 and RT.geometries[RT.nearest(q)].distance(q) > 3.4 and solid.geometries[solid.nearest(q)].distance(q) > 7 and LOT.distance(q) > 2 and wt.geometries[wt.nearest(q)].distance(q) > 4 and math.hypot(q.x, q.y) < 1000 and rand((round(q.x), round(q.y))) < .52: spots.append((q.x, q.y))
print('car parks', len(lots), 'bays', len(bays), 'trees on squares', len(spots))
def ground(g, tol, least):
    out = []
    for p in polys(g.buffer(-.25).buffer(.25)):
        p = p.simplify(tol)
        for q in polys(p.buffer(0)):
            if q.area > least: out.append((ring(q, tol), [r for h in q.interiors if shapely.Polygon(h).area > 60 for r in [shapely.get_coordinates(h)[:-1]] if len(r) > 2]))
    return out
PAVE, LAWN, SITE = ground(pave, .45, 14), ground(lawn, .8, 30), ground(sites, .8, 200); WATER = ground(water, 1.0, 200)
print('pavements', len(PAVE), sum(len(a) + sum(map(len, h)) for a, h in PAVE), 'lawns', len(LAWN), sum(len(a) + sum(map(len, h)) for a, h in LAWN), 'sites', len(SITE), 'water', len(WATER), sum(len(a) for a, h in WATER))
# ---- lights, bridges
sg = [shp(r['geometry']) for r in table('infrastructure', ['class', 'geometry']) if r['class'] == 'traffic_signals']; ST = STRtree(sg); deg = collections.Counter(q for e in edges for q in e[:2])
lit = [1 if deg[i] > 2 and sg[ST.nearest(shapely.Point(*P(i)))].distance(shapely.Point(*P(i))) < 24 else 0 for i in range(len(N))]
bridges = []
for a, b, w, k in edges:
    for q in shapely.get_parts(shapely.linestrings([P(a), P(b)]).intersection(water.buffer(1.5))):
        if q.geom_type == 'LineString' and q.length > 2: (x0, z0), (x1, z1) = q.coords[0], q.coords[-1]; bridges.append([x0, z0, x1, z1, w])
print('lights', sum(lit), 'bridges', len(bridges), 'under the line', UNDER)
# ---- raised roads: the expressway over the river; the KK line on top of its shops
motor = []
for r in RD.pq.read_table(os.path.join(D, 'segment.parquet')).select(['subtype', 'class', 'geometry', 'level_rules', 'road_flags', 'names']).to_pylist():
    if r['class'] != 'motorway' or RD.level(r) < .2 or RD.tunnel(r) or any('is_link' in (f['values'] or []) for f in r['road_flags'] or []): continue
    motor += [scene(shapely.get_coordinates(shapely.segmentize(g, 3e-4))) for g in shapely.get_parts(shapely.from_wkb(r['geometry']))]
mn, me = RD.skeleton([(shapely.linestrings(m), 5.5, 5) for m in motor if shapely.linestrings(m).intersects(W)], BOX, closing=7)
def chains(nodes, edges):          # the longest way straight on through the joints
    left = {tuple(sorted(e[:2])) for e in edges}; at = collections.defaultdict(set); [(at[a].add(b), at[b].add(a)) for a, b in left]; out = []
    while left:
        a, b = max(left, key=lambda e: math.dist(nodes[e[0]], nodes[e[1]])); ch = [a, b]; left.discard((a, b))
        for _ in range(2):
            while True:
                p, q = np.array(nodes[ch[-2]]), np.array(nodes[ch[-1]]); d = (q - p) / (np.hypot(*(q - p)) or 1); o = [(float(np.dot(d, (np.array(nodes[t]) - q) / (math.dist(nodes[t], q) or 1))), t) for t in at[ch[-1]] if tuple(sorted((ch[-1], t))) in left]
                if not o or max(o)[0] < .55: break
                left.discard(tuple(sorted((ch[-1], max(o)[1])))); ch.append(max(o)[1])
            ch.reverse()
        out.append([nodes[i] for i in ch])
    return [c for c in out if sum(math.dist(*q) for q in zip(c, c[1:])) > 120]
HIGH = []
for c in chains(mn, me):
    l = shapely.linestrings(c)
    if HIGH and l.intersection(shapely.union_all([shapely.linestrings(q).buffer(20) for q in HIGH])).length > .45 * l.length: continue
    HIGH.append([[round(float(x), 1), round(float(z), 1)] for x, z in c])
CK = {b['n']: b['g'].centroid.coords[0] for b in B if b['n'] in KK}; KKL = [CK[n] for n in ('東京橋ビル', '西京橋ビル', '紺屋ビル', '北有楽ビル', '中有楽ビル', '南有楽ビル', '西銀座', '南数寄屋ビル', '山下ビル') if n in CK]
if len(KKL) > 7: KKL = [(KKL[0][0] + 190, KKL[0][1] + 12)] + KKL[:3] + [(74, 520)] + KKL[3:] + [(KKL[-1][0] - 45, Z1 - 5)]
KKL = [(max(x, edge(z)[1] + 15), z) for x, z in KKL]
def span(side):          # where the river's water meets the railway's edge
    q = [z for z in np.arange(-1235, -240, 1.) if water.contains(shapely.Point(edge(z)[side], z))]; return (min(q) + max(q)) / 2, max(q) - min(q)
(zw, w1), (ze, w2) = span(0), span(1); GATES = [[round(zw, 1), round(ze, 1), round(max(w1, w2) + 3, 1)]]
print('raised', [(len(c), c[0], c[-1]) for c in HIGH], 'KK', [(round(x), round(z)) for x, z in KKL], 'gates', GATES)
# ---- packing: whole decimetres, 16 bits each
S = []; i16 = lambda v: S.append(int(round(max(-32768, min(32767, v)))))
used = sorted({q for e in edges for q in e[:2]}); ix = {q: i for i, q in enumerate(used)}; head = {}
def mark(k): head[k] = len(S)
mark('nodes'); i16(len(used)); [(i16(N[q][0] * 10), i16(N[q][1] * 10), i16(lit[q])) for q in used]
mark('edges'); i16(len(edges)); [(i16(ix[a]), i16(ix[b]), i16(w * 10), i16(k)) for a, b, w, k in edges]
mark('houses'); i16(len(OUT))
OUT.sort(key=lambda o: math.hypot(o[6], o[7]))          # the nearest first
for c, y0, h, fam, seed, kind, *_ in OUT: i16(len(c) | fam << 8 | kind << 12); i16(seed); i16(y0 * 10); i16(h * 10); [(i16(x * 10), i16(z * 10)) for x, z in c]
mark('dressed'); D_ = [(i, DRESSED.index(o[8])) for i, o in enumerate(OUT) if o[8] in DRESSED]; i16(len(D_)); [(i16(i), i16(k)) for i, k in D_]; print('dressed', len(D_), [n for k, n in enumerate(DRESSED) if k not in {q for _, q in D_}])
for nm, L in (('pave', PAVE), ('lawn', LAWN), ('site', SITE), ('water', WATER), ('lot', ground(LOT, .5, 60))):
    mark(nm); i16(len(L))
    for a, H in L: i16(len(H)); [(i16(len(r)), [(i16(x * 10), i16(z * 10)) for x, z in r]) for r in [a, *H]]
mark('bays'); i16(len(bays)); [(i16(x * 10), i16(z * 10), i16(a * 1000)) for x, z, a in bays]; mark('spots'); i16(len(spots)); [(i16(x * 10), i16(z * 10)) for x, z in spots]
mark('bridges'); i16(len(bridges)); [[i16(v * 10) for v in b] for b in bridges]
data = base64.b64encode(np.array(S, '<i2').tobytes()).decode(); json.dump({'box': BOX, 'at': head, 'under': UNDER, 'high': HIGH, 'kk': [[round(x, 1), round(z, 1)] for x, z in KKL], 'gates': GATES, 'data': data}, open(os.path.join(D, 'city.json'), 'w'), separators=(',', ':'))
print('bytes', len(data), head)
if '--into' in sys.argv:          # … and into the page
    f = sys.argv[sys.argv.index('--into') + 1]; h = open(f, encoding='utf-8').read(); t = '<script type="application/json" id="city-map">'; i = h.index(t) + len(t); open(f, 'w', encoding='utf-8').write(h[:i] + open(os.path.join(D, 'city.json')).read() + h[h.index('</script>', i):])
from PIL import Image, ImageDraw
sc = 1; im = Image.new('RGB', (int((X1 - X0) * sc), int((Z1 - Z0) * sc)), (120, 120, 122)); d = ImageDraw.Draw(im); px = lambda c: [((x - X0) * sc, (z - Z0) * sc) for x, z in c]
for L, col in ((PAVE, (205, 200, 190)), (LAWN, (130, 160, 100)), (SITE, (200, 170, 120)), (WATER, (90, 140, 170))):
    for a, H in L: d.polygon(px(a), fill=col); [d.polygon(px(h), fill=(120, 120, 122)) for h in H]
for a, b, w, k in edges: d.line(px([P(a), P(b)]), fill=(95, 95, 98), width=max(1, round(w * sc)))
for c, y0, h, *_ in reversed(OUT): v = max(30, 190 - int((y0 + h) * .9)); d.polygon(px(c), fill=(v, v, v + 8), outline=(230, 230, 230))
for b in bridges: d.line(px([b[:2], b[2:4]]), fill=(230, 60, 60), width=4)
for i, q in enumerate(used):
    if lit[q]: x, z = px([P(q)])[0]; d.ellipse([x - 2, z - 2, x + 2, z + 2], fill=(255, 60, 40))
for m in HIGH + [KKL]: d.line(px(m), fill=(200, 60, 160), width=3)
e = EDGE; d.line(px([(a, z) for z, a, b in e]), fill=(255, 0, 0)); d.line(px([(b, z) for z, a, b in e]), fill=(255, 0, 0))
for a, b, c, f in HAND['buildings']: d.rectangle([*px([(a, c)])[0], *px([(b, f)])[0]], outline=(255, 230, 0), width=2)
im.save(os.path.join(D, 'city.png'))
