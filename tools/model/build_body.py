#!/usr/bin/env python3
"""MakeHuman (CC0) bazasidan yengil 3D manken yasaydi: skelet, vaznlar va mushaklar xaritasi bilan.
Ishlatish: python3 build_body.py <makehuman fayllari papkasi> <chiqish.json> [male|female]
Kerakli fayllar: base.obj, default.mhskel, default_weights.mhw va *.target (makehumancommunity/makehuman, data/)."""
import base64, json, pathlib, sys
import numpy as np
from scipy import sparse

src, out = pathlib.Path(sys.argv[1]), sys.argv[2]
FEMALE = len(sys.argv) > 3 and sys.argv[3] == "female"
V, F, g = [], [], None
for l in open(src / "base.obj"):
    if l.startswith("v "): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith("g "): g = l.split()[1]
    elif l.startswith("f ") and g == "body": F.append([int(p.split("/")[0]) - 1 for p in l.split()[1:]])
V = np.array(V)
def target(name, k):
    for l in open(src / name):
        if l.startswith("#") or not l.strip(): continue
        i, x, y, z = l.split(); V[int(i)] += k * np.array([float(x), float(y), float(z)])
sex = "female" if FEMALE else "male"
target(f"caucasian-{sex}-young.target", .5); target(f"asian-{sex}-young.target", .5)
target(f"universal-{sex}-young-averagemuscle-averageweight.target" if FEMALE else "universal-male-young-maxmuscle-averageweight.target", .9 if FEMALE else .62)
target(f"{sex}-young-averagemuscle-averageweight-idealproportions.target", .7)

skel = json.load(open(src / "default.mhskel")); W = json.load(open(src / "default_weights.mhw"))["weights"]
J = lambda n: V[skel["joints"][n]].mean(0)
head = lambda b: J(skel["bones"][b]["head"]); tail = lambda b: J(skel["bones"][b]["tail"])

BONES = ["hips", "spine", "chest", "neck", "head"]
PARENT = {"hips": None, "spine": "hips", "chest": "spine", "neck": "chest", "head": "neck"}
for s in "LR":
    for b, p in [("clav", "chest"), ("arm", "clav"), ("fore", "arm"), ("twist", "fore"), ("hand", "twist"), ("fing1", "hand"), ("fing2", "fing1"),
                 ("thigh", "hips"), ("shin", "thigh"), ("foot", "shin"), ("toes", "foot")]:
        BONES.append(b + s); PARENT[b + s] = p + s if p not in ("chest", "hips") else p
def to_bone(n):
    s = n[-1] if n.endswith((".L", ".R")) else ""
    b = n[:-2] if s else n
    if b in ("root", "pelvis"): return "hips"
    if b in ("spine05", "spine04"): return "spine"
    if b in ("spine03", "spine02", "spine01", "breast"): return "chest"
    if b == "clavicle": return "clav" + s
    if b in ("shoulder01", "upperarm01", "upperarm02"): return "arm" + s
    if b == "lowerarm01": return "fore" + s
    if b == "lowerarm02": return "twist" + s
    if b in ("wrist",) or b.startswith("metacarpal") or b.startswith("finger1"): return "hand" + s
    if b.startswith("finger"): return ("fing1" if b.endswith("-1") else "fing2") + s
    if b.startswith("upperleg"): return "thigh" + s
    if b.startswith("lowerleg"): return "shin" + s
    if b == "foot": return "foot" + s
    if b.startswith("toe"): return "toes" + s
    if b in ("neck01", "neck02"): return "neck"
    return "head"
sw = np.zeros((len(V), len(BONES)))
for n, lst in W.items():
    k = BONES.index(to_bone(n))
    for i, w in lst: sw[i, k] += w

pos = {"hips": (head("upperleg01.L") + head("upperleg01.R")) / 2, "spine": head("spine05"), "chest": head("spine03"), "neck": head("neck01"), "head": head("head")}
pos["hips"][1] += .15
for s in "LR":
    m = lambda b: head(f"{b}.{s}")
    pos |= {"clav"+s: m("clavicle"), "arm"+s: m("upperarm01"), "fore"+s: m("lowerarm01"), "twist"+s: m("lowerarm02"), "hand"+s: m("wrist"),
            "fing1"+s: np.mean([m(f"finger{i}-1") for i in (2,3,4,5)], 0), "fing2"+s: np.mean([m(f"finger{i}-2") for i in (2,3,4,5)], 0),
            "thigh"+s: m("upperleg01"), "shin"+s: m("lowerleg01"), "foot"+s: m("foot"), "toes"+s: np.mean([m(f"toe{i}-1") for i in (1,2,3)], 0)}
tips = {"fingtip"+s: np.mean([tail(f"finger{i}-3.{s}") for i in (2,3,4,5)], 0) for s in "LR"}
tips |= {"thumb"+s: tail(f"finger1-3.{s}") for s in "LR"}

used = np.unique(np.concatenate([np.array(f) for f in F])); remap = -np.ones(len(V), int); remap[used] = np.arange(len(used))
P = V[used].copy(); S = sw[used]; T = []
for f in F:
    f = [remap[i] for i in f]; T.append(f[:3])
    if len(f) == 4: T.append([f[0], f[2], f[3]])
T = np.array(T); n = len(P)
e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A = ((A + A.T) > 0).astype(float)
L = sparse.diags(1 / np.asarray(A.sum(1)).ravel()) @ A

# birlik: metr, oyoq osti y=0
lo, hi = P[:, 1].min(), P[:, 1].max(); k = 1.76 / (hi - lo)
cx = pos["hips"].copy()
def norm(p): q = (np.asarray(p) - [0, lo, 0]) * k; return q
P = norm(P); pos = {b: norm(p) for b, p in pos.items()}; tips = {b: norm(p) for b, p in tips.items()}

# yuzni silliqlash: neytral manken (aniq odamga o'xshamasin)
fw = np.clip((P[:, 1] - (pos["head"][1] + .01)) / .05, 0, 1)[:, None]
for _ in range(60): P = P * (1 - fw * .6) + (L @ P) * (fw * .6)

ff = np.clip(((pos['footL'][1] + .01) - P[:, 1]) / .02, 0, 1)[:, None]
for _ in range(14): P = P * (1 - ff * .5) + (L @ P) * (ff * .5)

def st(a, b, v): q = np.clip((v - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)
def normals(P):
    N = np.zeros_like(P); fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for i in range(3): np.add.at(N, T[:, i], fn)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
extra = np.zeros((n, 0))
if FEMALE: # yopiq sport kiyimi: uzun yengli ko'ylak, leggins, sport ro'moli
    bw0 = lambda *b: sum(S[:, BONES.index(i)] for i in b)
    x, y, z = P.T; hy, ny0, ty = pos["head"][1], pos["neck"][1], pos["thighL"][1]
    hand = np.clip(bw0("handL", "handR", "fing1L", "fing1R", "fing2L", "fing2R") * 2, 0, 1); feet = np.clip(bw0("footL", "footR", "toesL", "toesR") * 2, 0, 1)
    hz = pos["head"][2]; top_y = y.max()
    A1 = np.abs(x); armw = np.clip(bw0("armL", "armR", "foreL", "foreR", "twistL", "twistR", "handL", "handR", "fing1L", "fing1R", "fing2L", "fing2R"), 0, 1)
    fc = (hy + .035 + top_y) / 2 - .050; face = st(1.35, .65, np.sqrt((x / .064) ** 2 + ((y - fc) / .074) ** 2)) * st(hz + .0, hz + .05, z)
    scarf = np.maximum(st(ny0 - .055, ny0 - .015, y) * st(.150, .105, A1), st(ny0 + .02, ny0 + .05, y)) * (1 - face) * (1 - armw)
    shirt = np.clip(st(ty - .09, ty - .05, y) * (1 - scarf) * (1 - face) * (1 - np.clip(hand * 1.0, 0, 1)), 0, 1)
    Q = P.copy()
    def oval(Q, w, ys, ax_, bf, bb, cz):
        """Vertekslarni berilgan balandlikdagi silliq oval kesimga chiqaradi (w = kuchi)."""
        yy = Q[:, 1]; a, f, k, c = (np.interp(yy, ys, v) for v in (ax_, bf, bb, cz)); dz = Q[:, 2] - c; r = np.hypot(Q[:, 0], dz) + 1e-9; cs, sn = Q[:, 0] / r, dz / r
        bz = np.where(sn > 0, f, k); R = 1 / ((np.abs(cs) / a) ** 2.3 + (np.abs(sn) / bz) ** 2.3) ** (1 / 2.3); s = (R / r - 1) * w + 1
        Q = Q.copy(); Q[:, 0] *= s; Q[:, 2] = c + dz * s; return Q
    # tunika kesimi: beldan torayib ketmaydigan to'g'ri bichim
    ys = np.array([ty - .02, ty + .06, ty + .17, pos["chest"][1] + .05, pos["chest"][1] + .16, pos["armL"][1] - .04, ny0 - .03]); cz = np.interp(ys, [ty, pos["chest"][1], ny0], [.012, .010, .005])
    TA = np.array([.184, .180, .160, .148, .153, .150, .108]); TF = np.array([.118, .118, .117, .120, .122, .104, .075]); TB = np.array([.142, .138, .112, .110, .118, .108, .080])
    tw = np.clip(1 - armw * 1.6, 0, 1) * st(ty - .05, ty + .02, y) * st(ny0 - .01, ny0 - .09, y); Q = oval(Q, tw, ys, TA, TF, TB, cz); y0 = Q[:, 1:2].copy()
    for _ in range(4): # mato ostidagi mayda shakllar bilinmasin
        for _ in range(40): Q = Q * (1 - tw[:, None] * .6) + (L @ Q) * (tw[:, None] * .6)
        Q[:, 1:2] = y0 + (Q[:, 1:2] - y0) * .35; Q = oval(Q, tw, ys, TA, TF, TB, cz)
    # ro'mol: bosh gumbazi, so'ng yelkaga ochilib tushadi
    hs = np.array([ny0 - .05, ny0 + .0, ny0 + .05, hy + .02, hy + .07, hy + .12, top_y - .03]); hw = (1 - face) * st(ny0 - .06, ny0 - .01, y) * st(top_y - .005, top_y - .05, y) * (1 - armw)
    Q = oval(Q, hw, hs, np.array([.125, .094, .080, .083, .088, .088, .066]), np.array([.080, .076, .076, .086, .094, .098, .075]), np.array([.092, .086, .088, .098, .106, .104, .078]), np.array([.010, .012, .020, hz - .012, hz - .008, hz - .008, hz - .008]))
    soft = np.clip(scarf + tw + shirt * (1 - armw) * .6, 0, 1)[:, None]
    for _ in range(26): Q = Q * (1 - soft * .5) + (L @ Q) * (soft * .5)
    Q = oval(Q, tw, ys, TA, TF, TB, cz); N0 = normals(Q)
    for _ in range(5): N0 = L @ N0
    N0 /= np.linalg.norm(N0, axis=1, keepdims=True)
    P = Q + N0 * (shirt * (.004 + .005 * armw) + scarf * .010)[:, None] * (1 - tw[:, None])
    # tunika etagi: alohida halqa, eng yaqin tana nuqtasidan suyak vaznlari va mushak rangini oladi
    from scipy.spatial import cKDTree
    K, RR = 72, 13; th = np.linspace(0, 2 * np.pi, K, endpoint=False); hemv = []
    near_y = lambda yy: (np.abs(P[:, 1] - yy) < .014) & (armw < .05)
    for r in range(RR):
        v = r / (RR - 1); yy = ty + .085 - v * .265; Bm = P[near_y(yy)]; dz = Bm[:, 2] - .012; ang = np.arctan2(dz, Bm[:, 0]); rad = np.hypot(Bm[:, 0], dz)
        body_r = np.array([max(rad[np.abs((ang - q + np.pi) % (2 * np.pi) - np.pi) < .16], default=0) for q in th])
        prof = 1 / ((np.abs(np.cos(th)) / (.186 + .014 * v)) ** 2.2 + (np.abs(np.sin(th)) / np.where(np.sin(th) > 0, .122 + .034 * v, .142 + .012 * v)) ** 2.2) ** (1 / 2.2)
        want = np.maximum(prof, body_r + .010); e = min(1, v / .3); R = body_r * .985 * (1 - e) + want * e + .0 
        for _ in range(4): R = .5 * R + .25 * (np.roll(R, 1) + np.roll(R, -1))
        R *= 1 + .014 * v * np.cos(th * 9); hemv.append(np.stack([R * np.cos(th), np.full(K, yy), .012 + R * np.sin(th)], 1))
    HV = np.concatenate(hemv); base_n = n; src_i = np.nonzero((armw < .05) & (y < ty + .12) & (y > ty - .3))[0]; dist, near = cKDTree(P[src_i]).query(HV, k=12); wn = 1 / (dist + .01); wn /= wn.sum(1, keepdims=True)
    HS = (S[src_i][near] * wn[..., None]).sum(1); G = HS.reshape(RR, K, -1)
    for _ in range(10): G = .5 * G + .25 * (np.roll(G, 1, 1) + np.roll(G, -1, 1))
    HS = G.reshape(RR * K, -1)
    HT = np.array([[t0, t1, t2] for r in range(RR - 1) for c in range(K) for i, j, k2, l in [(r * K + c, r * K + (c + 1) % K, (r + 1) * K + c, (r + 1) * K + (c + 1) % K)] for t0, t1, t2 in ((i, j, k2), (j, l, k2))])
    extra = np.stack([shirt, scarf, 0 * x, 0 * x], 1)
N = normals(P); Ns = N.copy()
for _ in range(6): Ns = L @ Ns
Ns /= np.linalg.norm(Ns, axis=1, keepdims=True)

# ---- Mushaklar xaritasi ----
MUS = ["chest", "back", "shoulders", "biceps", "triceps", "quads", "hamstrings", "glutes", "calves", "core"]
M = np.zeros((n, len(MUS)))
x, y, z = P.T; ax = np.abs(x); nz = Ns[:, 2]; ny = Ns[:, 1]
st = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
bw = lambda *b: sum(S[:, BONES.index(i)] for i in b)
torso = bw("hips", "spine", "chest", "neck", "clavL", "clavR"); arm = bw("armL", "armR"); fore = bw("foreL", "foreR"); thigh = bw("thighL", "thighR"); shin = bw("shinL", "shinR")
Y = {b: pos[b][1] for b in pos}; shoulderY = Y["armL"]; hipY = Y["thighL"]; kneeY = Y["shinL"]; ankY = Y["footL"]
armax = pos["armL"][0]
along = np.zeros(n)
for s in "LR":
    a, b = pos["arm"+s], pos["fore"+s]; d = b - a; sel = x > 0 if a[0] > 0 else x <= 0
    along[sel] = ((P[sel] - a) @ d) / (d @ d)
nipple = Y["chest"] + (Y["neck"] - Y["chest"]) * .42
M[:, 0] = st(-.05, .25, nz) * st(nipple - .075, nipple - .045, y) * st(shoulderY + .045, shoulderY + .005, y) * st(.004, .02, ax) * (torso + arm * st(.22, .05, along)) * st(armax + .02, armax - .03, ax)
M[:, 1] = st(.05, -.3, nz) * st(Y["spine"] - .02, Y["spine"] + .04, y) * st(Y["neck"] + .07, Y["neck"] + .02, y) * (torso + arm * st(.12, -.02, along))
sh = (arm + bw("clavL", "clavR") * st(armax - .05, armax - .015, ax)) * st(.62, .42, along) * st(armax - .055, armax - .02, ax)
M[:, 2] = sh * st(-.75, -.2, ny)
armN = np.zeros(n); 
for s in "LR":
    a, b = pos["arm"+s], pos["fore"+s]; d = (b - a) / np.linalg.norm(b - a); f = np.array([0, 0, 1.]) - d * d[2]; f /= np.linalg.norm(f)
    sel = (x > 0) == (a[0] > 0); armN[sel] = Ns[sel] @ f
band = st(.38, .55, along) * (arm + fore * st(1.05, .97, along))
M[:, 3] = st(.0, .3, armN) * band * st(1.03, .93, along)
M[:, 4] = st(-.02, -.3, armN) * st(.3, .5, along) * (arm + fore * .3) * st(1.0, .86, along)
tb = st(kneeY + .045, kneeY + .09, y) * st(hipY + .06, hipY - .02, y)
M[:, 5] = st(-.1, .2, nz + .35 * np.sign(x) * Ns[:, 0]) * tb * thigh * st(.03, .06, ax)
M[:, 6] = st(.0, -.3, nz) * st(kneeY + .03, kneeY + .08, y) * st(hipY - .06, hipY - .11, y) * thigh
M[:, 7] = st(.05, -.25, nz) * st(hipY - .11, hipY - .06, y) * st(hipY + .135, hipY + .09, y) * (bw("hips") + thigh) * st(.006, .02, ax)
M[:, 8] = st(.25, -.1, nz) * st(kneeY - .30, kneeY - .22, y) * st(kneeY - .02, kneeY - .06, y) * shin
M[:, 9] = st(-.25, .1, nz) * st(hipY + .035, hipY + .075, y) * st(nipple - .06, nipple - .10, y) * torso
for _ in range(2): M = .5 * M + .5 * (L @ M)
M = np.clip(M, 0, 1)

# kiyim: shorti (qorong'iroq rang)
cloth = st(ankY + .015, ankY + .05, y) * st(hipY + .115, hipY + .075, y) * np.clip(bw("hips") + thigh + shin + bw("footL", "footR"), 0, 1) * (1 - np.clip(bw("handL", "handR", "fing1L", "fing1R", "fing2L", "fing2R", "twistL", "twistR") * 3, 0, 1)) if FEMALE else st(hipY - .215, hipY - .175, y) * st(hipY + .115, hipY + .075, y) * np.clip(bw("hips") + thigh + bw("spine"), 0, 1) * (1 - np.clip(bw("handL","handR","fing1L","fing1R","fing2L","fing2R","twistL","twistR") * 3, 0, 1))
shoes = st(ankY + .03, ankY - .005, y) * np.clip(bw("footL", "footR", "toesL", "toesR", "shinL", "shinR"), 0, 1)
ext = np.concatenate([np.stack([cloth, shoes], 1), extra], 1)

if FEMALE:
    # etakda mushak ranglari yaxlit: oldi yuqorida qorin, pastda son oldi, orqasi dumba
    vv = np.repeat(np.arange(RR) / (RR - 1), K); sn = np.tile(np.sin(th), RR); fr = st(-.35, -.05, sn); g = np.zeros((RR * K, len(MUS)))
    g[:, MUS.index("core")] = fr * st(.36, .28, vv); g[:, MUS.index("quads")] = fr * st(.28, .36, vv); g[:, MUS.index("glutes")] = 1 - fr
    P = np.concatenate([P, HV]); S = np.concatenate([S, HS]); T = np.concatenate([T, HT + n]); M = np.concatenate([M, g.reshape(RR * K, -1)])
    ext = np.concatenate([ext, np.tile([0, 0, 1, 0, 0, 0], (RR * K, 1))]); n = len(P)
# krossovka: oyoq panjasi o'rniga silliq shakl (tovondan uchigacha kesimlar)
bi = BONES.index; add = []
for s in "LR":
    A0, B0 = pos["foot" + s], pos["toes" + s]; d = (B0 - A0) * [1, 0, 1]; d /= np.linalg.norm(d); w_ = np.array([d[2], 0, -d[0]]); fm = (S[:, bi("foot" + s)] + S[:, bi("toes" + s)] > .5)
    q0 = (P[fm] - A0) @ d; heel, toe = q0.min() - .008, q0.max() + .010; NS, NR = 22, 20; ring = []; cx0 = ((P[fm] - A0) @ w_)
    mid_ = lambda q: np.interp(q, [heel, 0, .12, toe], [0, 0, np.median(cx0[q0 > .10]) * .8, np.median(cx0[q0 > .15]) if (q0 > .15).any() else 0])
    for i in range(NS):
        u = i / (NS - 1); q = heel + (toe - heel) * (.5 - .5 * np.cos(np.pi * u)); g = (q - heel) / (toe - heel)
        wd = np.interp(g, [0, .03, .08, .2, .45, .72, .9, .97, 1], [.012, .024, .031, .037, .039, .047, .043, .031, .016]); ht = np.interp(g, [0, .05, .2, .38, .6, .85, .95, 1], [.045, .088, .098, .090, .066, .046, .034, .018])
        for j in range(NR):
            a_ = 2 * np.pi * j / NR; ca, sa = np.cos(a_), np.sin(a_); X_ = np.sign(ca) * abs(ca) ** .75 * wd * (1 - .22 * max(sa, 0)); Y_ = ht * (.5 + .5 * np.sign(sa) * abs(sa) ** (.55 if sa < 0 else .85))
            ring.append(A0 * [1, 0, 1] + d * q + w_ * (mid_(q) + X_) + [0, Y_, 0])
    ring = np.array(ring); ring[:NR] = ring[:NR].mean(0); ring[-NR:] = ring[-NR:].mean(0); sw_ = np.zeros((len(ring), len(BONES))); tq = np.clip((((ring - A0) @ d) - ((B0 - A0) @ d) + .025) / .05, 0, 1); sw_[:, bi("toes" + s)] = tq; sw_[:, bi("foot" + s)] = 1 - tq
    tr = [[i * NR + j, i * NR + (j + 1) % NR, (i + 1) * NR + j, (i + 1) * NR + (j + 1) % NR] for i in range(NS - 1) for j in range(NR)]
    tr = [t3 for a_, b_, c_, d_ in tr for t3 in ((a_, b_, c_), (b_, d_, c_))]; add.append((ring, sw_, np.array(tr)))
inside = (S[:, [bi(b + s) for b in ("foot", "toes") for s in "LR"]].sum(1) > .6) & (P[:, 1] < pos["footL"][1] + .004); T = T[~inside[T].any(1)]
for ring, sw_, tr in add:
    c0 = ring.mean(0); f0 = ring[tr[len(tr) // 2]]; nn = np.cross(f0[1] - f0[0], f0[2] - f0[0]); tr = tr if nn @ (f0.mean(0) - c0) > 0 else tr[:, ::-1]
    k0 = len(P); P = np.concatenate([P, ring]); S = np.concatenate([S, sw_]); T = np.concatenate([T, tr + k0]); M = np.concatenate([M, np.zeros((len(ring), M.shape[1]))]); e0 = np.zeros((len(ring), ext.shape[1])); e0[:, 1] = 1; ext = np.concatenate([ext, e0])
keep = np.unique(T); mp = -np.ones(len(P), int); mp[keep] = np.arange(len(keep)); P, S, M, ext, T = P[keep], S[keep], M[keep], ext[keep], mp[T]; n = len(P)

top = np.argsort(-S, 1)[:, :4]; wt = np.take_along_axis(S, top, 1); wt /= wt.sum(1, keepdims=True)
wq = np.round(wt * 255).astype(int); wq[:, 0] += 255 - wq.sum(1)
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
lo3, hi3 = P.min(0), P.max(0)
res = dict(license="MakeHuman base mesh, CC0 1.0", count=n, min=lo3.tolist(), max=hi3.tolist(),
  pos=b64(np.round((P - lo3) / (hi3 - lo3) * 65535).astype("<u2")), index=b64(T.astype("<u2")),
  skinIndex=b64(top.astype("u1")), skinWeight=b64(wq.astype("u1")),
  mus=b64(np.round(np.concatenate([M, ext], 1) * 255).astype("u1")), muscles=MUS, channels=len(MUS) + ext.shape[1],
  bones=[dict(name=b, parent=PARENT[b], pos=np.round(pos[b], 5).tolist()) for b in BONES], tips={k: np.round(v, 5).tolist() for k, v in tips.items()})
json.dump(res, open(out, "w"), separators=(",", ":"))
print("verts", n, "tris", len(T), "KB", len(json.dumps(res)) // 1024)
for b in BONES: print(b, np.round(pos[b], 3))
print({k: np.round(v, 3).tolist() for k, v in tips.items()}, "coverage", dict(zip(MUS, (M > .5).sum(0))))
