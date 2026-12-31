"""From longitude/latitude to the scene.

The scene's z runs along the tracks (south positive), x across them (east positive), and the station with its two
forecourts is drawn a good deal shorter than it is.  So the real map is turned by 16 degrees and then shifted: rows of
fixed points, each at one real z, say where a real x comes to lie; in between it is interpolated, beyond the outermost
points everything keeps its true size.  The points are crossings of named streets and the edges of the railway."""
import json, math, os
import numpy as np
from scipy.interpolate import PchipInterpolator
HERE = os.path.dirname(os.path.abspath(__file__))
LON, LAT = 139.7661, 35.6812
KX, KY = 111320 * math.cos(math.radians(LAT)), 110950
C, S = math.cos(math.radians(16)), math.sin(math.radians(16))
EDGE = np.array(json.load(open(os.path.join(HERE, 'corridor.json'))))          # z, left and right edge of the railway in the scene
edge = lambda z: (np.interp(z, EDGE[:, 0], EDGE[:, 1]), np.interp(z, EDGE[:, 0], EDGE[:, 2]))

def turned(lonlat):
    a = np.asarray(lonlat, float); e, n = (a[:, 0] - LON) * KX, (a[:, 1] - LAT) * KY
    return np.column_stack([e * C - n * S, -(e * S + n * C)])

# along the tracks: Eitai-dori, the station's middle, Kajibashi-dori; true to size beyond
_Z = PchipInterpolator([-3000, -900, -640, -370, -10, 408, 700, 3000], [-2893, -793, -533, -263, 0, 347, 639, 2939])
SOTO = lambda z: 160 - 0.0625 * z
def _row(zr, *pts):
    return zr, [p[0] for p in pts], [p[1] - p[0] for p in pts]
def _rail(zr, w, e, west):          # away from the station: the town moves with the railway, which keeps the scene's width; the far west moves less
    L, R = edge(float(_Z(zr))); return _row(zr, (w - 220, w - 220 + west), (w, L), (e, R))
_ROWS = [_rail(-1300, 74, 135, -31), _rail(-1000, 71, 132, -42), _rail(-800, 60, 122, -36),
    _row(-600, (-190, -190 - 20), (36, float(edge(-493)[0])), (104, float(edge(-493)[1])), (350, 350 - 120)),
    _row(-370, (-255, -213), (-140, -137), (-20, -58), (102, 34), (350, SOTO(-263))),
    _row(-190, (-250, -213), (-138, -137), (-62, -47), (204, 106), (315, SOTO(-135))),
    _row(-10, (-250, -213), (-138, -137), (-98, -53), (200, 90), (279, SOTO(0))),
    _row(200, (-246, -213), (-138, -137), (-60, -52), (165, 60), (240, SOTO(170))),
    _row(408, (-243, -213), (-134, -137), (8, -61), (78, -16), (205, SOTO(347))),
    _row(600, (-236, -222), (-134, -158), (-15, float(edge(539)[0])), (38, float(edge(539)[1])), (150, 150 - 80)),
    _rail(800, -128, -76, 28), _rail(1000, -217, -160, 50), _rail(1300, -274, -214, 60)]
_XS = np.arange(-2600, 2601, 10.)
_TAB = np.array([np.interp(_XS, r[1], r[2]) for r in _ROWS]); _ZR = np.array([r[0] for r in _ROWS], float)
_SH = [PchipInterpolator(_ZR, _TAB[:, i]) for i in range(len(_XS))]
_GZ = np.arange(-1300, 1301, 10.); _GRID = np.column_stack([f(_GZ) for f in _SH])          # shift by z (rows) and x

def scene(lonlat):
    p = turned(lonlat); return bend(p)
def bend(p):
    p = np.asarray(p, float); z = np.clip(p[:, 1], -1300, 1300); fz = (z + 1300) / 10; i = np.minimum(fz.astype(int), len(_GZ) - 2); u = fz - i
    x = np.clip(p[:, 0], -2600, 2590); fx = (x + 2600) / 10; j = np.minimum(fx.astype(int), len(_XS) - 2); v = fx - j
    sh = (_GRID[i, j] * (1 - v) + _GRID[i, j + 1] * v) * (1 - u) + (_GRID[i + 1, j] * (1 - v) + _GRID[i + 1, j + 1] * v) * u
    return np.column_stack([p[:, 0] + sh, _Z(p[:, 1])])
