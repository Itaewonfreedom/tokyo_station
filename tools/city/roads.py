"""Streets: the real network (one line per carriageway) → one line per street, with its width, as nodes and straight edges."""
import numpy as np, shapely, pyarrow.parquet as pq
from scipy import ndimage as nd
from skimage.morphology import skeletonize
from frame import scene, edge, SOTO
HALF = {'trunk': 6.2, 'primary': 5.8, 'secondary': 5.0, 'tertiary': 4.2, 'unclassified': 3.0, 'residential': 2.6, 'living_street': 2.4}
RANK = {'trunk': 5, 'primary': 5, 'secondary': 4, 'tertiary': 3, 'unclassified': 2, 'residential': 1, 'living_street': 1}
PX = 1.0
# the streets in front of the station stay as they were drawn: [x, z] → [x, z], width
TS = lambda z, d: edge(z)[0] - d
CORE = [((-137, -263), (-137, 98), 10), ((-137, 213), (-137, 347), 12), ((-213, -121), (-137, -121), 14), ((-213, 98), (-137, 98), 12), ((-213, 213), (-137, 213), 12)]
def level(r):
    L = r['level_rules'] or []; return sum(l['value'] * ((l['between'] or [0, 1])[1] - (l['between'] or [0, 1])[0]) for l in L)
def tunnel(r): return any('is_tunnel' in (f['values'] or []) and (not f['between'] or f['between'][1] - f['between'][0] > .5) for f in r['road_flags'] or [])
def core_poly():
    z = np.arange(-255, 340, 5.); return shapely.polygons(np.vstack([np.column_stack([np.full(len(z), -205.), z]), np.column_stack([SOTO(z) - 9, z])[::-1]]))

def lines(path, box):
    out = []; far = shapely.box(box[0] - 60, box[2] - 60, box[1] + 60, box[3] + 60); core = core_poly()
    for r in pq.read_table(path).select(['subtype', 'class', 'geometry', 'level_rules', 'road_flags', 'names']).to_pylist():
        if r['subtype'] != 'road' or r['class'] not in HALF or level(r) < -.4 or tunnel(r): continue
        for g in shapely.get_parts(shapely.from_wkb(r['geometry'])):
            l = shapely.linestrings(scene(shapely.get_coordinates(shapely.segmentize(g, 2e-4))))
            if not l.intersects(far): continue
            l = l.intersection(far).difference(core)
            if not l.is_empty: out.append((l, HALF[r['class']], RANK[r['class']]))
    return out

def network(path, box, log=print): return skeleton(lines(path, box), box, CORE, log)
def skeleton(L, box, core=(), log=print, closing=4):
    x0, x1, z0, z1 = box; W, H = int((x1 - x0) / PX), int((z1 - z0) / PX)
    from PIL import Image, ImageDraw
    polys = [(l.buffer(h, cap_style='round'), k) for l, h, k in L] + [(shapely.linestrings([a, b]).buffer(w / 2), 3) for a, b, w in core]
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); rk = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(rk)
    for p, k in sorted(polys, key=lambda q: q[1]):
        for q in shapely.get_parts(p):
            if q.geom_type != 'Polygon' or q.is_empty: continue
            c = [((x - x0) / PX, (z - z0) / PX) for x, z in shapely.get_coordinates(q.exterior)]; d.polygon(c, fill=1); dr.polygon(c, fill=k)
            for h in q.interiors: 
                c = [((x - x0) / PX, (z - z0) / PX) for x, z in shapely.get_coordinates(h)]; d.polygon(c, fill=0) if shapely.Polygon(h).area > 420 else None
    A = np.array(im, bool); A = nd.binary_closing(A, nd.generate_binary_structure(2, 1), iterations=closing) | A
    lab, n = nd.label(~A); size = nd.sum(~A, lab, range(n + 1)); A |= (size < 330)[lab]          # medians and traffic islands belong to the street
    A = nd.gaussian_filter(A.astype(np.float32), 1.6) > .5; DT = nd.distance_transform_edt(A); K = skeletonize(A); RK = nd.maximum_filter(np.array(rk), 9)
    log('mask', A.mean(), 'skeleton', K.sum())
    # skeleton → graph
    nb = nd.convolve(K.astype(int), np.ones((3, 3), int), mode='constant') - 1; joint = K & (nb != 2); jl, nj = nd.label(joint, np.ones((3, 3)))
    cen = nd.center_of_mass(joint, jl, range(1, nj + 1)); N = [np.array([c[1], c[0]]) for c in cen]; E = []; seen = np.zeros_like(K); ys, xs = np.nonzero(joint); off = [(a, b) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]
    for y, x in zip(ys, xs):
        for a, b in off:
            Y, X = y + a, x + b
            if not (0 <= Y < H and 0 <= X < W) or not K[Y, X] or joint[Y, X] or seen[Y, X]: continue
            path_ = [(X, Y)]; seen[Y, X] = True; prev = (y, x); cur = (Y, X); end = None
            while end is None:
                nxt = None
                for p, q in off:
                    u, v = cur[0] + p, cur[1] + q
                    if (u, v) == prev or not (0 <= u < H and 0 <= v < W) or not K[u, v]: continue
                    if joint[u, v]:
                        if len(path_) > 1 or jl[u, v] != jl[y, x]: end = jl[u, v] - 1; break
                    elif not seen[u, v] and nxt is None: nxt = (u, v)
                if end is None:
                    if nxt is None: break
                    prev, cur = cur, nxt; seen[cur] = True; path_.append((cur[1], cur[0]))
            if end is not None: E.append([jl[y, x] - 1, end, np.array(path_, float)])
    # widths along each edge
    G = []
    for a, b, p in E:
        w = DT[p[:, 1].astype(int), p[:, 0].astype(int)]; k = RK[p[:, 1].astype(int), p[:, 0].astype(int)]; G.append([a, b, np.vstack([N[a], p, N[b]]), float(np.median(w)) * 2 * PX, int(np.median(k))])
    alive = [True] * len(G)
    def deg():
        D = {}
        for i, e in enumerate(G):
            if alive[i]:
                for q in e[:2]: D.setdefault(q, []).append(i)
        return D
    ln = lambda e: float(np.hypot(*np.diff(e[2], axis=0).T).sum())
    for _ in range(4):          # hairs of the skeleton
        D = deg()
        for i, e in enumerate(G):
            if alive[i] and e[0] != e[1] and (len(D[e[0]]) == 1 or len(D[e[1]]) == 1):
                tip = N[e[0]] if len(D[e[0]]) == 1 else N[e[1]]
                if ln(e) < max(16, e[3] * .9) and 25 < tip[0] < W - 25 and 25 < tip[1] < H - 25: alive[i] = False
            elif alive[i] and e[0] == e[1] and ln(e) < 60: alive[i] = False
    # crossings of wide streets come out as two or three joints close together: pull them into one
    ch = True
    while ch:
        ch = False
        for i, e in enumerate(G):
            if not alive[i] or e[0] == e[1]: continue
            broad = max([G[j][3] for j in range(len(G)) if alive[j] and j != i and (e[0] in G[j][:2] or e[1] in G[j][:2])] + [e[3]]) if ln(e) < 26 else 0
            if ln(e) < max(12, min(25, broad * .5 + 9)) if ln(e) < 26 else False:
                a, b = e[0], e[1]; m = (N[a] + N[b]) / 2; N[a] = m; alive[i] = False; ch = True
                for j, f in enumerate(G):
                    if alive[j]:
                        if f[0] == b: f[0] = a
                        if f[1] == b: f[1] = a
                        if f[0] == a: f[2][0] = m
                        if f[1] == a: f[2][-1] = m
                        if f[0] == f[1] and ln(f) < 60: alive[j] = False
    # inside a wide street the skeleton of a narrow one bends towards the joint: straight on instead
    for i, e in enumerate(G):
        if not alive[i]: continue
        for q, first in ((e[0], True), (e[1], False)):
            r = DT[min(H - 1, int(N[q][1])), min(W - 1, int(N[q][0]))] + 3; p = e[2]; far = np.hypot(*(p - N[q]).T) > r
            if far.any() and far.sum() > 3: k = np.argmax(far) if first else len(p) - 1 - np.argmax(far[::-1]); e[2] = p = np.vstack([p[:1], p[k:]]) if first else np.vstack([p[:k + 1], p[-1:]])
    # run through joints with two arms, then straighten
    D = deg()
    for q, I in list(D.items()):
        I = [i for i in I if alive[i]]
        if len(I) != 2 or I[0] == I[1]: continue
        i, j = I; e, f = G[i], G[j]; A_ = e[2] if e[1] == q else e[2][::-1]; a = e[0] if e[1] == q else e[1]; B_ = f[2] if f[0] == q else f[2][::-1]; b = f[1] if f[0] == q else f[0]
        if a == b: continue
        la, lb = ln(e), ln(f); G[i] = [a, b, np.vstack([A_, B_[1:]]), (e[3] * la + f[3] * lb) / (la + lb), max(e[4], f[4])]; alive[j] = False
        for t in (a, b): D[t] = [k if k != j else i for k in D[t]]
        D[q] = []
    toS = lambda p: np.array(p) * PX + [x0 + .5, z0 + .5]
    nodes, edges, idx = [], [], {}
    def node(p):
        k = (round(p[0], 1), round(p[1], 1))
        if k not in idx: idx[k] = len(nodes); nodes.append(k)
        return idx[k]
    for i, e in enumerate(G):
        if not alive[i]: continue
        p = shapely.get_coordinates(shapely.simplify(shapely.linestrings(toS(e[2])), 2.2)); ids = [node(q) for q in p]
        for a, b in zip(ids, ids[1:]):
            if a != b: edges.append((a, b, round(e[3], 1), e[4]))
    log('nodes', len(nodes), 'edges', len(edges)); return nodes, edges
if __name__ == '__main__':
    import sys, json, time
    t = time.time(); box = [float(v) for v in sys.argv[2:6]]; n, e = network(sys.argv[1], box); json.dump([n, e], open(sys.argv[6], 'w')); print(round(time.time() - t, 1), 's')
