#!/usr/bin/env python3
"""ara3d-data (MakeHuman, CC0 1.0) dan ilova mankenlarini yasaydi: silliq (yuzsiz) bosh, bo'yin va qo'llar, kiyim, poyabzal, ro'mol, skelet va mushaklar xaritasi.
Yuz, ko'z, qosh va soch natijaga umuman yozilmaydi.
Ishlatish: python3 build_human.py <ara3d-data/assets> <default.mhskel va default_weights.mhw papkasi> <chiqish.json> male|female"""
import base64, gzip, io, json, pathlib, struct, sys
import numpy as np
from scipy import sparse
from scipy.spatial import ConvexHull, cKDTree
from PIL import Image, ImageFilter

A, MH, out, sex = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3], sys.argv[4]
FEM = sex == "female"
DT = {"Uint32Array": "<u4", "Float32Array": "<f4", "Uint16Array": "<u2", "Uint8Array": "u1", "Int16Array": "<i2"}
def pack(f):
    b = gzip.decompress(open(A / f"{f}.pack", "rb").read()); n = struct.unpack("<I", b[4:8])[0]; h = json.loads(b[8:8 + n])
    return h["meta"], {a["name"]: np.frombuffer(b, DT[a["type"]], a["length"], 8 + n + a["offset"]) for a in h["arrays"]}
def st(a, b, v): q = np.clip((v - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)

bm, B = pack("base"); V = B["positions"].reshape(-1, 3).astype(float).copy()
tm, TG = pack("targets")
def target(name, k):
    if not k: return
    o, c, q = tm["targets"][name]; s = slice(o, o + c); u = lambda a: np.cumsum(a.astype(np.uint16), dtype=np.uint16)
    ax = [u(TG[a + "lo"][s].astype(np.uint16) | (TG[a + "hi"][s].astype(np.uint16) << 8)).astype(np.int16) for a in "xyz"]
    V[u(TG["idx"][s])] += np.stack(ax, 1) * q * k
MD = "macrodetails/"
target(MD + f"caucasian-{sex}-young", .5); target(MD + f"asian-{sex}-young", .5)
BUILD = {"averagemuscle-averageweight": .75, "averagemuscle-minweight": .25} if FEM else {"maxmuscle-averageweight": .42, "averagemuscle-averageweight": .58}
for n_, k_ in BUILD.items():
    target(MD + f"universal-{sex}-young-{n_}", k_); target(MD + f"proportions/{sex}-young-{n_}-idealproportions", k_)
    if FEM: target(f"breast/female-young-{n_}-mincup-averagefirmness", k_)

skel = json.load(open(MH / "default.mhskel")); W = json.load(open(MH / "default_weights.mhw"))["weights"]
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


# birlik: metr, oyoq osti y=0
FV, FU, UV = B["faceVerts"].reshape(-1, 4).astype(int), B["faceUVs"].reshape(-1, 4).astype(int), B["uvs"].reshape(-1, 2)
fb = (FV < 13380).all(1); FV, FU = FV[fb], FU[fb]
used = np.unique(FV); lo, hi = V[used, 1].min(), V[used, 1].max(); k = 1.76 / (hi - lo)
norm = lambda p: (np.asarray(p) - [0, lo, 0]) * k
VN = norm(V); pos = {b: norm(p) for b, p in pos.items()}; tips = {b: norm(p) for b, p in tips.items()}
sw /= np.maximum(sw.sum(1, keepdims=True), 1e-9)
remap = -np.ones(len(V), int); remap[used] = np.arange(len(used)); P = VN[used].copy(); S = sw[used]
quads = lambda F: np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
def clean(T): return T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
T = clean(quads(remap[FV])); n = len(P)
def lap(T, n):
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); M = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); M = ((M + M.T) > 0).astype(float)
    return sparse.diags(1 / np.maximum(np.asarray(M.sum(1)).ravel(), 1)) @ M
def normals(P, T):
    N = np.zeros_like(P); fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for i in range(3): np.add.at(N, T[:, i], fn)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
L = lap(T, n); N = normals(P, T); Ns = N.copy()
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


# yelka bo'g'imi yumshoq bukilishi uchun shoulder01 vazni o'mrov va qo'l orasida bo'linadi
for s in "LR":
    q_ = np.zeros(len(V))
    for i, w in W.get(f"shoulder01.{s}", []): q_[i] += w
    q_ = np.minimum(q_, sw[:, BONES.index("arm" + s)]) * .5; sw[:, BONES.index("arm" + s)] -= q_; sw[:, BONES.index("clav" + s)] += q_
S = sw[used]; zone = (st(pos["chest"][1] - .02, pos["chest"][1] + .08, P[:, 1]) * st(neckY_ := pos["neck"][1] + .02, neckY_ - .04, P[:, 1]) * st(.40, .30, abs(P[:, 0])))[:, None]
for _ in range(22): S = S * (1 - zone * .6) + (L @ S) * (zone * .6)
sw[used] = S
KD = cKDTree(P)
def near(Q, X, kk=6, soft=.02): # eng yaqin tana nuqtalaridan silliq qiymat
    d, i = KD.query(Q, kk); w = 1 / (d + soft * .2) ** 2; w /= w.sum(1, keepdims=True); return (X[i] * w[..., None]).sum(1)

parts = []
def add(name, P, T, S, M, uv=None, Fu=None, col=None, alt=None):
    """T: uchburchaklar (vertekslar), Fu: xuddi shu uchburchaklarning uv indekslari. Uv choklarida vertekslar ajratiladi."""
    N = normals(P, T); key = np.stack([T.ravel(), (Fu if Fu is not None else T * 0).ravel()], 1); uq, inv = np.unique(key, axis=0, return_inverse=True); vi, ui = uq.T
    parts.append(dict(name=name, P=P[vi], N=N[vi], S=S[vi], M=M[vi], T=inv.reshape(-1, 3), uv=uv[ui] if uv is not None else np.zeros((len(vi), 2)), c=(col[vi] if col is not None else np.zeros(len(vi)))))
def proxy(f, scale=1.):
    m, a = pack("proxies/" + f); R = a["refs"].reshape(-1, 3).astype(int); W3 = a["weights"].reshape(-1, 3); O = a["offsets"].reshape(-1, 3).astype(float)
    sc = np.ones(3)
    for i, s in enumerate(m.get("scale") or []):
        if s: sc[i] = abs(V[int(s[0])][i] - V[int(s[1])][i]) / s[2]
    Q = norm((V[R] * W3[..., None]).sum(1) + O * sc * scale); SQ = (sw[R] * W3[..., None]).sum(1).clip(0); SQ /= np.maximum(SQ.sum(1, keepdims=True), 1e-9)
    F = a["faceVerts"].reshape(-1, 4).astype(int); U = a["faceUVs"].reshape(-1, 4).astype(int); sz = a["faceSizes"]
    assert set(np.unique(sz)) <= {4, 3}, np.unique(sz)
    Tq = quads(F); Uq = quads(U); ok = (Tq[:, 0] != Tq[:, 1]) & (Tq[:, 1] != Tq[:, 2]) & (Tq[:, 0] != Tq[:, 2])
    return Q, Tq[ok], SQ, a["uvs"].reshape(-1, 2), Uq[ok], set(a["deleteVerts"].tolist())
Z0 = lambda q: np.zeros((len(q), len(MUS)))
hidden = np.zeros(len(V), bool)

# ---- kiyim ----
Q, Tq, SQ, uvq, Uq, dele = proxy("outfit_male_casualsuit02" if FEM or "long" in sys.argv else "outfit_male_casualsuit04")
hidden[list(dele)] = True
comp = sparse.csgraph.connected_components(sparse.coo_matrix((np.ones(len(Tq) * 2), (np.r_[Tq[:, 0], Tq[:, 1]], np.r_[Tq[:, 1], Tq[:, 2]])), (len(Q), len(Q))), False)[1]
top = np.zeros(len(Q), bool)
for c in np.unique(comp): top[comp == c] = Q[comp == c, 1].mean() > pos["hips"][1] + .02
LC = lap(Tq, len(Q)); hipY, kneeY, ankY, neckY, headY = pos["thighL"][1], pos["shinL"][1], pos["footL"][1], pos["neck"][1], pos["head"][1]
bi = BONES.index
if FEM: # erkin bichim: beldan torayib turmaydi, etak songa tushadi
    y = Q[:, 1]; armw = SQ[:, [bi(b + s) for b in ("arm", "fore", "twist", "hand") for s in "LR"]].sum(1).clip(0, 1)
    t_ = top * (1 - armw); hem = Q[top & (armw < .3), 1].min(); y1 = pos["spine"][1] + .10
    w = t_ * st(y1, hem, y); Q[:, 1] -= w * .115
    # tanani silliq oval kesimga chiqaramiz: mato yelkadan to'g'ri tushadi
    y = Q[:, 1]; ys = np.array([hem - .115, hipY + .02, pos["spine"][1] + .04, pos["chest"][1] + .06, pos["chest"][1] + .17, neckY - .06])
    ax_ = np.interp(y, ys, [.208, .196, .172, .160, .158, .150]); f_ = np.interp(y, ys, [.142, .134, .128, .128, .128, .100]); b_ = np.interp(y, ys, [.165, .158, .126, .118, .120, .100])
    dz = Q[:, 2] - .008; r = np.hypot(Q[:, 0], dz) + 1e-9; cs, sn = Q[:, 0] / r, dz / r
    R_ = 1 / ((abs(cs) / ax_) ** 2.4 + (abs(sn) / np.where(sn > 0, f_, b_)) ** 2.4) ** (1 / 2.4)
    th = np.arctan2(sn, cs); R_ = R_ + .006 * st(pos["spine"][1] + .05, hem - .1, y) * np.sin(th * 9 + 1.3 * np.sin(th * 2))
    # mato ko'krak va kurakdan pastga erkin osilib tushadi: (balandlik, burchak) to'rida radius
    from scipy.ndimage import gaussian_filter, map_coordinates
    GY, GA = 60, 72; y_hi, y_lo = neckY - .02, hem - .12; gy = np.linspace(y_hi, y_lo, GY); ga = np.arange(GA) / GA * 2 * np.pi - np.pi
    def pts(X, mask, tr): # uchburchak ichidagi nuqtalar bilan zichlaymiz
        tr = tr[mask[tr].all(1)]; bc = np.array([[1, 0, 0], [.5, .5, 0], [0, .5, .5], [.5, 0, .5], [1/3, 1/3, 1/3], [.7, .15, .15], [.15, .7, .15], [.15, .15, .7]]); return np.einsum("bk,tkc->tbc", bc, X[tr]).reshape(-1, 3)
    up_ = pts(Q, top & (armw < .35), Tq); lw_ = pts(Q, ~top, Tq); lw_ = lw_[lw_[:, 1] < hem + .10]
    GR = np.full((GY, GA), 0.); 
    for X, ex in ((up_, .004), (lw_, .020)):
        iy = np.round((y_hi - X[:, 1]) / (y_hi - y_lo) * (GY - 1)).astype(int); th_ = np.arctan2(X[:, 2] - .008, X[:, 0]); ia_ = np.round((th_ + np.pi) / (2 * np.pi) * GA).astype(int) % GA; ok_ = (iy >= 0) & (iy < GY); np.maximum.at(GR, (iy[ok_], ia_[ok_]), np.hypot(X[ok_, 0], X[ok_, 2] - .008) + ex)
    from scipy.ndimage import maximum_filter
    GR = maximum_filter(GR, (3, 5), mode=("nearest", "wrap")); c_, s2 = np.cos(ga), np.sin(ga); axg, fg, bg = (np.interp(gy, ys, v)[:, None] for v in ([.208, .196, .172, .160, .158, .150], [.142, .134, .128, .128, .128, .100], [.165, .158, .126, .118, .120, .100]))
    GR = np.maximum(GR, 1 / ((abs(c_) / axg) ** 2.4 + (abs(s2) / np.where(s2 > 0, fg, bg)) ** 2.4) ** (1 / 2.4)); j0 = int((y_hi - (pos["chest"][1] + .13)) / (y_hi - y_lo) * (GY - 1))
    for j in range(j0, GY): GR[j] = np.maximum(GR[j], GR[j - 1] - (.0012 if True else 0))
    GR = gaussian_filter(GR, (2.6, 2.2), mode=("nearest", "wrap")) + .003
    GR += .0075 * st(j0, GY, np.arange(GY))[:, None] * np.sin(ga * 10 + 1.5 * np.sin(ga * 2 + .6)) * (.6 + .4 * np.cos(ga * 3))
    R_ = map_coordinates(GR, [(y_hi - y) / (y_hi - y_lo) * (GY - 1), (th + np.pi) / (2 * np.pi) * GA], order=1, mode="grid-wrap")
    w = np.clip(t_ * 1.0, 0, 1) * st(neckY - .02, neckY - .13, y) * (1 - st(.0, .45, armw)); R_ = np.where(armw > .02, np.maximum(R_, r), R_); s_ = 1 + (R_ / r - 1) * w
    Q[:, 0] *= s_; Q[:, 2] = .008 + dz * s_
    # etak suyaklari: eng yaqin son bilan harakatlanadi
    e_ = t_ * st(hipY + .10, hipY - .06, Q[:, 1]); SN = near(Q, S, 8); SQ = SQ * (1 - e_[:, None]) + SN * e_[:, None]
# shim erkinroq
NQ = normals(Q, Tq); lg = (~top) * st(ankY + .03, ankY + .10, Q[:, 1]) * st(hipY + .02, hipY - .10, Q[:, 1])
Q = Q + NQ * (lg * (.010 if FEM else .004))[:, None]
MQ = near(Q, M); 
for _ in range(2): MQ = .5 * MQ + .5 * (LC @ MQ)
if FEM: # hayo uchun: ko'ylakda ranglar gavda shaklini chizmaydi, tekis va keng yo'lak bo'lib tushadi, son rangi faqat shimda
    y = Q[:, 1]; tr_ = top * (1 - st(.15, .55, SQ[:, [bi(b + s) for b in ("arm", "fore", "twist", "hand") for s in "LR"]].sum(1))); fz = st(-.25, .05, NQ[:, 2]); bz = st(.25, -.05, NQ[:, 2]); yb = pos["spine"][1] + .13
    band = {0: fz * st(yb - .03, yb + .03, y), 9: fz * st(yb + .05, yb - .01, y), 7: bz * st(hipY + .15, hipY + .09, y), 5: 0 * y, 6: 0 * y}
    for k_, v_ in band.items(): MQ[:, k_] = np.where(top, v_ * tr_, MQ[:, k_])
y = Q[:, 1]; bz = st(.25, -.05, NQ[:, 2]) # shimda ham: dumba tekis yo'lak, son oldi to'g'ri chiziqdan boshlanadi
MQ[:, 7] = np.where(top, MQ[:, 7], bz * st(hipY - .10, hipY - .06, y)); MQ[:, 6] = np.where(top, MQ[:, 6], np.maximum(MQ[:, 6], bz * st(hipY - .05, hipY - .09, y) * st(hipY - .16, hipY - .12, y)))
MQ[:, 5] = np.where(top, MQ[:, 5], MQ[:, 5] * st(hipY - .02, hipY - .08, y))
zq = (top * st(.42, .32, abs(Q[:, 0])) * st(pos['spine'][1] + .02, pos['chest'][1], Q[:, 1]))[:, None]; SQ = SQ * (1 - zq) + near(Q, S, 8) * zq
add("cloth", Q, Tq, SQ, MQ, uvq, Uq, top.astype(float)); CLOTH = (Q, Tq, top); CLOTHS = SQ

# ---- krossovka ----
Q, Tq, SQ, uvq, Uq, dele = proxy("shoes_shoes05"); hidden[list(dele)] = True
add("shoes", Q, Tq, SQ, Z0(Q), uvq, Uq, st(.030, .022, Q[:, 1])); print("shoe", Q.min(0), Q.max(0))

# ---- bosh: yuzsiz, sirti silliq shaklga keltiriladi (ko'z, og'iz, burun izi qolmaydi)
C_ = np.array([0, headY + .035, pos["head"][2] + .025]); NA, NB = 64, 40; TR = P[T]; TR = TR[TR[..., 1].min(1) > neckY - .01]; ph = np.linspace(0, np.pi, NB); az = np.arange(NA) / NA * 2 * np.pi
def far2(d):
    e1, e2 = TR[:, 1] - TR[:, 0], TR[:, 2] - TR[:, 0]; h_ = np.cross(d, e2); a_ = (e1 * h_).sum(1); f_ = 1 / np.where(abs(a_) < 1e-12, 1e-12, a_); s_ = C_ - TR[:, 0]; u_ = f_ * (s_ * h_).sum(1); q_ = np.cross(s_, e1); v_ = f_ * (q_ @ d); t_ = f_ * (e2 * q_).sum(1)
    ok = (abs(a_) > .02 * np.linalg.norm(np.cross(e1, e2), axis=1)) & (u_ >= -1e-4) & (v_ >= -1e-4) & (u_ + v_ <= 1.0001) & (t_ > 0); return t_[ok].max() if ok.any() else np.nan
D_ = np.stack([np.sin(ph)[:, None] * np.sin(az), np.cos(ph)[:, None] * np.ones(NA), np.sin(ph)[:, None] * np.cos(az)], -1); R = np.array([[far2(d) for d in row] for row in D_])
R = np.where(np.isnan(R), np.nanmedian(R), R); lowp = ph > np.pi * .82; R[lowp] = np.minimum(R[lowp], R[~lowp][-1])
ears = (abs(abs(D_[..., 0])) > .80); R[ears] = np.minimum(R[ears], np.percentile(R[(abs(D_[..., 0]) > .55) & (abs(D_[..., 0]) < .8) & (ph[:, None] < 1.9) & (ph[:, None] > 1)], 25))
from scipy.ndimage import gaussian_filter1d
R = gaussian_filter1d(gaussian_filter1d(R, 2.4, axis=0, mode="nearest"), 3.2, axis=1, mode="wrap"); 
fr_ = st(.15, .75, D_[..., 2]) * st(.30, .45, ph / np.pi)[:, None] * st(.86, .74, ph / np.pi)[:, None]; R2_ = gaussian_filter1d(gaussian_filter1d(R, 7, axis=0, mode="nearest"), 7, axis=1, mode="wrap"); R = R + (np.maximum(R2_, R) - R) * fr_; R = gaussian_filter1d(gaussian_filter1d(R, 2, axis=0, mode="nearest"), 2, axis=1, mode="wrap"); R *= .975 if FEM else 1; R[0] = R[0].mean(); R[-1] = R[-1].mean()
Q = (C_ + D_ * R[..., None]).reshape(-1, 3); ia = np.arange(NB)[:, None] * NA + np.arange(NA); a_, b_, c_, d_ = ia[:-1], np.roll(ia[:-1], -1, 1), ia[1:], np.roll(ia[1:], -1, 1)
T_ = np.concatenate([np.stack([a_, c_, b_], -1).reshape(-1, 3), np.stack([b_, c_, d_], -1).reshape(-1, 3)]); SH = np.zeros((len(Q), len(BONES))); SH[:, BONES.index("head")] = 1
HEAD = Q.copy(); HDT = T_
if FEM: HG, FO = np.array([0, headY - .086, .094]), np.array([0, headY + .087, .121]); a0 = np.arctan2(FO[1] - HG[1], FO[2] - HG[2]); rl_ = Q - HG; bk = np.arctan2(rl_[:, 1], rl_[:, 2]) > a0 + .16; T_ = T_[~bk[T_].all(1)]
add("faceless", Q, T_, SH, Z0(Q))

# ---- ro'mol: yuz teshigidan boshlab boshni aylanib, yelka va ko'krakka tushadi ----
if FEM:
    CQ, CT, _t = CLOTH; PH = P.copy(); er = (PH[:, 1] > headY - .075) & (PH[:, 1] < headY + .07) & (PH[:, 2] < .075); PH[er, 0] = np.clip(PH[er, 0], -.071, .071) # quloqlar mato ostida bilinmasin
    OB = [(PH, T), (CQ, CT[_t[CT].all(1)])]; TR = np.concatenate([p_[t2] for p_, t2 in OB]); TR = TR[(TR[..., 1].max(1) > neckY - .30) & (abs(TR[..., 0]).max(1) < .26)]
    def far(o, d): # nurning eng uzoq kesishgan joyi
        e1, e2 = TR[:, 1] - TR[:, 0], TR[:, 2] - TR[:, 0]; h_ = np.cross(d, e2); a_ = (e1 * h_).sum(1); f_ = 1 / np.where(abs(a_) < 1e-12, 1e-12, a_); s_ = o - TR[:, 0]
        u_ = f_ * (s_ * h_).sum(1); q_ = np.cross(s_, e1); v_ = f_ * (q_ @ d); t_ = f_ * (e2 * q_).sum(1); ok = (abs(a_) > .02 * np.linalg.norm(np.cross(e1, e2), axis=1)) & (u_ >= -1e-4) & (v_ >= -1e-4) & (u_ + v_ <= 1.0001) & (t_ > 0)
        return t_[ok].max() if ok.any() else 0
    # 1) bosh: tekislik iyak ostidagi o'q atrofida yuzdan orqaga aylanadi, har kesimda bosh konturi olinadi
    HG = np.array([0, headY - .086, .094]); FO = np.array([0, headY + .087, .121]); a0 = np.arctan2(FO[1] - HG[1], FO[2] - HG[2]); K, R1, R2 = 96, 26, 22
    th = np.arange(K) / K * 2 * np.pi; rings = []
    SK = PH[(P[:, 1] > neckY - .02) & (abs(P[:, 0]) < .12)]
    for j in range(R1):
        f = a0 + (np.pi + .12 - a0) * j / (R1 - 1); d = np.array([0, np.sin(f), np.cos(f)]); X_ = np.array([1., 0, 0])
        rel = SK - HG; al = rel @ d; off = rel @ np.cross(X_, d); sl = al[(abs(off) < .012) & (al > 0)]; ln = sl.max() if len(sl) else .15
        c = HG + d * ln * .5 - [0, .0009 * j, 0]; r = np.array([far(c, X_ * np.cos(q) + d * np.sin(q)) for q in th]);r = np.minimum(r, np.where(np.sin(th) < -.05, (ln * .5 + .004) / np.maximum(-np.sin(th), .05), 9)); sd = max(r[0], r[K // 2]); el = 1 / ((abs(np.cos(th)) / (sd * .96)) ** 2.2 + (abs(np.sin(th)) / (ln * .5 + .004)) ** 2.2) ** (1 / 2.2); r = np.where(np.sin(th) < 0, np.minimum(r, el), r); r = np.clip(r, .02, .16)
        hu = ConvexHull(np.c_[r * np.cos(th), r * np.sin(th)]).equations; dn = np.c_[np.cos(th), np.sin(th)] @ hu[:, :2].T; r = np.where(dn > 1e-6, -hu[:, 2] / np.maximum(dn, 1e-6), 9).min(1) # mato botiq joylardan tortilib o'tadi
        for _ in range(4): r = (np.roll(r, 1) + 2 * r + np.roll(r, -1)) / 4
        u = j / (R1 - 1); m_ = .009 + .007 * st(0, .25, u) + .010 * st(.15, .5, u) * st(1.05, .7, u) * np.clip(np.sin(th), 0, 1)
        rings.append(c + (X_ * np.cos(th)[:, None] + d * np.sin(th)[:, None]) * (r + m_)[:, None])
    # 2) bo'yindan pastga: sirt bo'ylab sirg'alib tushadi
    cn_ = normals(CQ, CT); lcq = lap(CT, len(CQ)); cn_ = lcq @ cn_ + cn_; ct = CT[_t[CT].all(1)]; bc = np.array([[1, 0, 0], [.5, .5, 0], [0, .5, .5], [.5, 0, .5], [1/3, 1/3, 1/3], [.7, .15, .15], [.15, .7, .15], [.15, .15, .7]]); den = lambda X: np.einsum("bk,tkc->tbc", bc, X[ct]).reshape(-1, 3)
    nk = (P[:, 1] > neckY - .03) & (P[:, 1] < headY - .06); CB = np.concatenate([P[nk], den(CQ)]); cn2 = den(cn_); CN = np.concatenate([Ns[nk], cn2 / np.linalg.norm(cn2, axis=1, keepdims=True)]); kd = cKDTree(CB); p = rings[-1].copy(); g_ = np.array([0, -1., 0])
    front = np.clip(-np.sin(th), 0, 1); back = np.clip(np.sin(th), 0, 1); length = .118 + .135 * front ** 1.6 + .085 * back ** 1.3
    for j in range(R2):
        p = p.copy()
        for _ in range(4):
            dd, ii = kd.query(p, 8); w = 1 / (dd + .004) ** 2; w /= w.sum(1, keepdims=True); nn = (CN[ii] * w[..., None]).sum(1); nn /= np.linalg.norm(nn, axis=1, keepdims=True); cp = (CB[ii] * w[..., None]).sum(1); h_ = ((p - cp) * nn).sum(1)
            v = np.where((h_ < .022)[:, None], g_ - (nn @ g_)[:, None] * nn, g_); v /= np.maximum(np.linalg.norm(v, axis=1, keepdims=True), .3); p = p + v * (length / R2 / 4)[:, None]
            dd, ii = kd.query(p, 8); w = 1 / (dd + .004) ** 2; w /= w.sum(1, keepdims=True); nn = (CN[ii] * w[..., None]).sum(1); nn /= np.linalg.norm(nn, axis=1, keepdims=True); cp = (CB[ii] * w[..., None]).sum(1); h_ = ((p - cp) * nn).sum(1); p = p + nn * np.maximum(.016 - h_, 0)[:, None]
        for _ in range(3): p = (np.roll(p, 1, 0) + 2 * p + np.roll(p, -1, 0)) / 4
        rings.append(p)
    G = np.array(rings); NRG = len(G)
    for _ in range(26): D2 = (G[:-2] + G[2:]) / 2 - G[1:-1]; G[1:-1] += D2 * (.5 * st(0, 3, np.arange(1, NRG - 1)) * st(R1 + 2, R1 - 6, np.arange(1, NRG - 1)))[:, None, None]
    hc = np.array([0, headY + .02, pos["head"][2] + .02]); rd = G - hc; rd /= np.linalg.norm(rd, axis=2, keepdims=True); jr = np.arange(NRG)
    G += rd * (.013 * st(0, 4, jr)[:, None] * st(R1 + 3, R1 - 8, jr)[:, None] * st(-.35, .35, rd[..., 1]))[..., None]
    fix = np.zeros((NRG, 1, 1)); fix[0] = 1; 0 and print('sil', [np.round(abs(G[q, :, 0]).max(), 3) for q in range(0, NRG, 3)])
    for _ in range(14):
        H_ = G.copy(); H_[1:-1] = (G[:-2] + G[2:] + np.roll(G, 1, 1)[1:-1] + np.roll(G, -1, 1)[1:-1]) / 4; H_[-1] = (np.roll(G[-1], 1, 0) + np.roll(G[-1], -1, 0) + 2 * G[-1]) / 4; G = G * fix + (1 - fix) * (G * .5 + H_ * .5)
    hk = cKDTree(HEAD); _, hi_ = hk.query(G[0], 6); hp = HEAD[hi_].mean(1); hp = hp + (C_ - hp) / np.linalg.norm(C_ - hp, axis=1, keepdims=True) * .006
    for _ in range(3): hp = (np.roll(hp, 1, 0) + 2 * hp + np.roll(hp, -1, 0)) / 4
    G = np.concatenate([hp[None], (hp * .45 + G[0] * .55)[None], G]); NRG += 2
    ia = np.arange(NRG)[:, None] * K + np.arange(K); T_ = []
    for j in range(NRG - 1):
        a_, b_ = ia[j], np.roll(ia[j], -1); c_, d_ = ia[j + 1], np.roll(ia[j + 1], -1); T_ += [np.stack([a_, c_, b_], 1), np.stack([b_, c_, d_], 1)]
    T_ = np.concatenate(T_); Q = G.reshape(-1, 3); NQ = normals(Q, T_); mid = Q[K * 12 + K // 4]
    if NQ[K * 12 + K // 4] @ (mid - pos["head"]) < 0: T_ = T_[:, ::-1]; NQ = -NQ
    # burmalar: iyak ostida va ko'krakda yig'iladi
    jj = np.repeat(np.arange(NRG), K) / (NRG - 1); tt = np.tile(th, NRG); fr = np.clip(-np.sin(tt), 0, 1)
    Q = Q + NQ * ((.0035 + .003 * fr) * st(.30, .75, jj) * np.sin(tt * 11 + 5 * jj + 1.6 * np.sin(tt * 2 + 1)) + .002 * st(.1, .4, jj) * np.sin(jj * 34 + 2 * np.cos(tt)))[:, None]
    dd, ii = kd.query(Q, 4); h_ = ((Q - CB[ii].mean(1)) * CN[ii].mean(1)).sum(1); Q = Q + CN[ii].mean(1) * (np.maximum(.010 + .006 * st(.6, .95, jj) - h_, 0) * (jj > .56))[:, None]
    kc = cKDTree(CQ[_t]); dd, ii = kc.query(Q, 6); w = 1 / (dd + .004) ** 2; w /= w.sum(1, keepdims=True); SC = (CLOTHS[_t][ii] * w[..., None]).sum(1); q_ = st(.55, .72, jj)[:, None] # etagi ko'ylak bilan birga harakatlanadi
    SF = near(Q, S, 8) * (1 - q_) + SC * q_; hd_ = st(.40, .22, jj)[:, None]; SF = SF * (1 - hd_); SF[:, BONES.index("head")] += hd_[:, 0]
    add("scarf", Q, T_, SF, Z0(Q))
    rel = VN - HG; ang = np.arctan2(rel[:, 1], rel[:, 2]); hidden |= (VN[:, 1] > neckY - .10) & (abs(VN[:, 0]) < .12) & ((ang > a0 + .11) | (VN[:, 1] < HG[1] - .004))

# ---- tana ----
FT, UT = quads(FV), quads(FU); ok = (FT[:, 0] != FT[:, 1]) & (FT[:, 1] != FT[:, 2]) & (FT[:, 0] != FT[:, 2]); FT, UT = FT[ok], UT[ok]
hid = hidden[FT].all(1); up = VN[FT][..., 1].mean(1) > pos["hips"][1] + .02
def skin(name, sel, PP): add(name, PP, remap[FT[sel]], S, M, UV, UT[sel]) if sel.any() else None
keepv = lambda sel: sel
headv = VN[:, 1] > (neckY + .0 if FEM else headY - .005); sel = ~hid & ~headv[FT].any(1); qn = (st(headY - .135, headY - .085, P[:, 1]) * st(.0, .05, P[:, 2] - C_[2] + .02))[:, None]; qn = np.maximum(qn, .75 * st(headY - .062, headY - .025, P[:, 1])[:, None]); PN = C_ * [1, 0, 1] + P * [0, 1, 0] + (P - C_) * [1, 0, 1] * (1 - .55 * qn); leg_ = sum(sw[:, BONES.index(b + s)] for b in ("thigh", "shin", "foot", "toes") for s in "LR") + sw[:, BONES.index("hips")]; sel &= ~((leg_ > .5) & (VN[:, 1] > ankY + .03))[FT].any(1); skin("neck", sel, PN) # kiyim ostidagi oyoq terisi kerak emas

# ---- yozish ----
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def img(f, size, q=82, fmt="JPEG", gray=False):
    im = Image.open(A / "textures" / f)
    if "_solid" in f: im.paste(im.crop((0, 0, im.width, int(im.height * .68))).filter(ImageFilter.GaussianBlur(im.width / 16)), (0, 0)) # ko'krakdagi belgi izini yo'qotadi
    im = im.convert("RGBA" if fmt == "PNG" else "L" if gray else "RGB").resize((size, size), Image.LANCZOS); o = io.BytesIO(); im.save(o, fmt, **({} if fmt == "PNG" else {"quality": q})); return f"data:image/{fmt.lower()};base64," + base64.b64encode(o.getvalue()).decode()
suit = "outfit_" + ("male_casualsuit02" if FEM else "male_casualsuit04")
tex = dict(cloth=img(suit + "_solid.jpg", 512, 80, gray=True), clothN=img(suit + "_normal.jpg", 1024, 78))
O = []
for q in parts:
    if not len(q["T"]): continue
    P_, S_ = q["P"], q["S"]; lo3, hi3 = P_.min(0), P_.max(0); um, uM = q["uv"].min(0), np.maximum(q["uv"].max(0), q["uv"].min(0) + 1e-6)
    tp = np.argsort(-S_, 1)[:, :4]; wt = np.take_along_axis(S_, tp, 1); wt /= wt.sum(1, keepdims=True); wq = np.round(wt * 255).astype(int); wq[:, 0] += 255 - wq.sum(1); assert len(P_) < 65536
    ch = np.zeros((len(P_), 12)); ch[:, :10] = q["M"]; ch[:, 10] = q["c"]
    O.append(dict(name=q["name"], count=len(P_), min=lo3.tolist(), max=hi3.tolist(), uvMin=um.tolist(), uvMax=uM.tolist(), pos=b64(np.round((P_ - lo3) / (hi3 - lo3) * 65535).astype("<u2")), nrm=b64(np.round(np.c_[q["N"], np.zeros(len(P_))] * 127).astype("i1")),
      uv=b64(np.round((q["uv"] - um) / (uM - um) * 65535).astype("<u2")), index=b64(q["T"].astype("<u2")), skinIndex=b64(tp.astype("u1")), skinWeight=b64(wq.astype("u1")), mus=b64(np.round(ch.clip(0, 1) * 255).astype("u1"))))
    print(q["name"], len(P_), len(q["T"]))
res = dict(license="MakeHuman assets, CC0 1.0", muscles=MUS, tex=tex, parts=O, bones=[dict(name=b, parent=PARENT[b], pos=np.round(pos[b], 5).tolist()) for b in BONES], tips={k: np.round(v, 5).tolist() for k, v in tips.items()})
json.dump(res, open(out, "w"), separators=(",", ":")); print(sex, "KB", len(json.dumps(res)) // 1024, {k: len(v) // 1024 for k, v in tex.items()})
