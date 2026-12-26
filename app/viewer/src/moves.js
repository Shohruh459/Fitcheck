// Har bir mashqning harakati: pose(u, k) — u: 0 (boshlanish) → 1 (yakuniy holat), k: takror raqami (tomon almashtirish uchun).
import * as THREE from 'three';
const D = Math.PI / 180, sin = (a) => Math.sin(a * D), cos = (a) => Math.cos(a * D);
const m = (a, b, u) => (Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * u) : a + (b - a) * u);
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const mid = (p) => p.gripL.clone().add(p.gripR).multiplyScalar(0.5);
const DOWN = { u: [0.14, -1, 0.02], f: [0.06, -1, 0.12], thumb: [0, 0, 1], free: true, curl: 22 };
const FLOOR = [[0, 0, 1], [0, -1, 0]], WALL = [[0, 1, 0], [0, 0, 1]];
const T = { rep: [1.7, 0.35, 1.2, 0.45], slow: [2, 0.5, 1.6, 0.4], up: [1.1, 0.5, 1.8, 0.4] };

const stand = (o = {}) => ({ h: [0, 0.957, 0], arm: DOWN, leg: { a: [0.12, 0.072, 0] }, ...o });
const seat = (y = 0.55, o = {}) => ({ h: [0, y, 0], leg: { a: [0.16, 0.072, 0.42], pole: [0.15, 0.6, 1] }, arm: DOWN, ...o });
const back = (y, o = {}) => ({ h: [0, y, 0], hr: [-90, 0, 0], leg: { a: [0.24, 0.072, 0.5], pole: [0.2, 1, 0.4] }, ...o });
const quad = (o = {}) => ({ h: [0, 0.5, 0], hr: [90, 0, 0], nk: [-12, 0, 0], arm: { w: [0.2, 0.05, 0.47], flat: FLOOR, pole: [0.3, 0, -1] },
  leg: { t: [0.02, -1, 0], s: [0, -0.02, -1], pole: [0, 0, 1], follow: 62 }, ...o });
const KN = { t: [0.02, -1, 0], s: [0, -0.02, -1], pole: [0, 0, 1], follow: 62 }, KNR = { ...KN, t: [-0.02, -1, 0] };
// oyoq uchi z=0 da turgan "taxta" tana: th = gavda ko'tarilish burchagi
const line = (th) => ({ h: [0, 0.178 + 0.885 * sin(th), 0.885 * cos(th)], hr: [90 - th, 0, 0], nk: [-14, 0, 0], leg: { ball: [0.09, 0.03, 0], pitch: 70, toe: 70, pole: [0, -1, 0.1] } });
const lean = (th, z, pole) => ({ h: [0, 0.09 + 0.885 * cos(th), z + 0.885 * sin(th)], hr: [th, 0, 0], leg: { a: [0.12, 0.085, z], pitch: 5 }, arm: { w: [0.27, 1.27, -0.05], flat: WALL, pole } });
const db = (G, p) => { G.dumbbell('dl', p.gripL, p.thumbL); G.dumbbell('dr', p.gripR, p.thumbR); };
const bench = (G, y = 0.42, z = -0.3, L = 1.15) => { G.box('b', [0.3, 0.08, L], [0, y - 0.04, z]); G.box('b1', [0.06, y - 0.08, 0.06], [0, (y - 0.08) / 2, z - L * 0.36], 'dark'); G.box('b2', [0.06, y - 0.08, 0.06], [0, (y - 0.08) / 2, z + L * 0.36], 'dark'); };
const chair = (G, y = 0.46, z = 0, backrest = true, rx = 0) => { G.box('s', [0.42, 0.08, 0.42], [0, y - 0.04, z + 0.05]); G.box('s1', [0.09, y - 0.08, 0.09], [0, (y - 0.08) / 2, z], 'dark'); if (backrest) G.box('s2', [0.38, 0.6, 0.07], [0, y + 0.42, z - 0.19], 'pad', rx); };
const wall = (G, z, w = 1.5) => G.box('w', [w, 1.9, 0.05], [0, 0.95, z], 'wall');
const hang = (o) => ({ ...DOWN, ...o });
const curl = (a, x = 0.05) => ({ u: [0.1, -1, 0.03], f: [x, -cos(a), sin(a)] });
const alt = (k) => k % 2 === 0;
const flipV = (a) => [-a[0], a[1], a[2]];
const flip = (o) => { const r = { ...o }; for (const q of ['u', 'f', 'w', 'g', 'pole', 'thumb', 't', 's', 'a', 'ball']) if (r[q]) r[q] = flipV(r[q]); if (r.flat) r.flat = r.flat.map(flipV); return r; };
/** Bir tomonlama: faol tomon k ga qarab almashadi */
const sides = (k, act, idle) => (alt(k) ? { L: act, R: flip(idle) } : { L: idle, R: flip(act) });

export const MOVES = {
  // ---------- ko'krak ----------
  pushup: { cam: [62, 14], tempo: T.rep, pose: (u) => ({ ...line(m(15.5, 2, u)), arm: { w: [0.3, 0.05, 1.27], flat: FLOOR, pole: [0.7, 0.2, -1] } }) },
  pushup_knee: { cam: [62, 14], tempo: T.rep, pose: (u) => { const t = m(33, 10, u), L = 0.443; return { h: [0, 0.06 + L * sin(t), L * cos(t)], hr: [90 - t, 0, 0], nk: [-14, 0, 0],
    leg: { t: [0.03, -sin(t), -cos(t)], s: [0, 0.3, -1], pole: [0, -1, 0], follow: 55 }, arm: { w: [0.3, 0.05, 0.8], flat: FLOOR, pole: [0.7, 0.2, -1] } }; } },
  wall_pushup: { cam: [75, 10], tempo: T.rep, pose: (u) => lean(m(14, 20.5, u), -0.84, [0.8, -1, -0.3]), gear: (G) => wall(G, 0.01) },
  chest_press_machine: { cam: [52, 14], tempo: T.up, pose: (u) => seat(0.55, { hr: [-6, 0, 0], arm: { g: m([0.31, 0.98, 0.2], [0.23, 0.99, 0.52], u), thumb: [-1, 0, 0], pole: [1, -0.35, -0.2] } }),
    gear: (G, p) => { chair(G, 0.46, 0, true, -6); for (const s of ['L', 'R']) { const g = p['grip' + s], q = s === 'L' ? 1 : -1; G.rod('h' + s, g.clone().add(v(-0.07 * q, 0, 0)), g.clone().add(v(0.1 * q, 0, 0)), 0.018, 'dark'); G.rod('a' + s, g.clone().add(v(0.1 * q, 0, 0)), v(0.42 * q, 1.35, -0.25), 0.022); } G.rod('t', v(-0.42, 1.35, -0.25), v(0.42, 1.35, -0.25), 0.025); G.rod('t2', v(0, 1.35, -0.25), v(0, 0, -0.3), 0.03); } },
  db_bench_press: { cam: [48, 24], tempo: T.up, pose: (u) => back(0.545, { arm: { g: m([0.41, 0.62, -0.36], [0.17, 1.1, -0.43], u), thumb: [-1, 0, 0], pole: [1, -0.5, 0.35] } }), gear: (G, p) => { bench(G); db(G, p); } },
  incline_db_press: { cam: [55, 16], tempo: T.up, pose: (u) => ({ h: [0, 0.55, 0], hr: [-48, 0, 0], leg: { a: [0.24, 0.072, 0.48], pole: [0.2, 1, 0.5] }, arm: { g: m([0.4, 0.86, -0.18], [0.17, 1.36, -0.28], u), thumb: [-1, 0, 0], pole: [1, -0.6, 0.2] } }),
    gear: (G, p) => { G.box('b', [0.32, 0.85, 0.08], [0, 0.71, -0.44], 'pad', -48); G.box('s', [0.32, 0.08, 0.34], [0, 0.4, 0.05]); G.rod('l', v(0, 0.36, 0), v(0, 0, 0), 0.03, 'dark'); G.rod('l2', v(0, 0.75, -0.55), v(0, 0, -0.65), 0.03, 'dark'); db(G, p); } },

  // ---------- orqa ----------
  lat_pulldown: { cam: [38, 8], tempo: T.up, pose: (u) => seat(0.55, { hr: [m(-3, -12, u), 0, 0], arm: { g: m([0.36, 1.54, 0.1], [0.34, 1.1, 0.12], u), thumb: [-1, 0, 0], pole: [0.6, -1, -0.15], clav: [m(18, -3, u), 0] } }),
    gear: (G, p) => { chair(G, 0.46, 0, false); G.rod('bar', p.gripL.clone().add(v(0.12, -0.02, 0)), p.gripR.clone().add(v(-0.12, -0.02, 0)), 0.016); G.rod('c', mid(p), v(0, 2.12, 0.14), 0.006, 'dark'); G.rod('t', v(0, 2.12, 0.14), v(0, 2.12, 0.75), 0.03, 'dark'); G.rod('p', v(0, 2.12, 0.75), v(0, 0, 0.75), 0.035, 'dark'); G.rod('kp', v(-0.26, 0.69, 0.27), v(0.26, 0.69, 0.27), 0.05, 'pad'); G.rod('kq', v(0, 0.69, 0.27), v(0, 0.55, 0.75), 0.02, 'dark'); } },
  seated_row: { cam: [68, 12], tempo: T.up, pose: (u) => ({ h: [0, 0.45, 0], hr: [m(10, -4, u), 0, 0], leg: { a: [0.13, 0.3, 0.78], pitch: -70, pole: [0.1, 1, 0] }, arm: { g: m([0.05, 0.78, 0.53], [0.07, 0.68, 0.16], u), thumb: [0, 1, 0], pole: [0.25, -0.6, -1], clav: [0, m(14, -12, u)] } }),
    gear: (G, p) => { G.box('b', [0.34, 0.08, 0.8], [0, 0.32, 0.05]); G.box('b1', [0.1, 0.28, 0.5], [0, 0.14, 0], 'dark'); G.box('f', [0.5, 0.3, 0.04], [0, 0.3, 0.9], 'dark', -12); const a = mid(p); G.rod('h', p.gripL, p.gripR, 0.016); G.rod('c', a, v(0, 0.62, 1.3), 0.006, 'dark'); G.rod('p', v(0, 0, 1.3), v(0, 1.3, 1.3), 0.035, 'dark'); } },
  db_row: { cam: [58, 14], tempo: T.up, pose: (u) => ({ h: [0, 0.9, 0], hr: [80, 0, 0], nk: [-10, 0, 0], leg: { a: [0.3, 0.072, -0.08], pole: [0.1, 0, 1] }, legR: { t: [-0.02, -1, 0.02], s: [0, -0.02, -1], pole: [0, 0, 1], follow: 60 },
      arm: { g: m([0.23, 0.42, 0.42], [0.26, 0.79, 0.12], u), thumb: [0, 0, 1], pole: [0.2, 0.9, -0.7], clav: [0, m(10, -14, u)] }, armR: { w: [-0.16, 0.475, 0.52], flat: FLOOR, pole: [-1, 0, -0.4] } }),
    gear: (G, p) => { bench(G, 0.425, 0.1, 1.25); G.g.children.forEach(() => 0); G.dumbbell('dl', p.gripL, p.thumbL); } },
  backpack_row: { cam: [68, 12], tempo: T.up, pose: (u) => ({ h: [0, 0.87, -0.2], hr: [58, 0, 0], nk: [-14, 0, 0], leg: { a: [0.14, 0.072, 0] }, arm: { g: m([0.1, 0.62, 0.22], [0.11, 0.86, 0.06], u), thumb: [0, 0, 1], pole: [0.35, 0.7, -0.9], clav: [0, m(10, -14, u)] } }), gear: (G, p) => G.pack('bp', mid(p).add(v(0, 0.05, 0))) },
  superman: { cam: [68, 16], tempo: [1.1, 1.6, 1.4, 0.5], pose: (u) => ({ h: [0, 0.125, 0], hr: [90, 0, 0], sp: [m(0, -12, u), 0, 0], ch: [m(0, -16, u), 0, 0], nk: [-4, 0, 0], arm: { u: [0.22, m(-0.12, 0.34, u), 1], f: [0.05, m(-0.02, 0.36, u), 1], flat: [[0, m(0, 0.3, u), 1], [0, -1, 0]], pole: [1, 0, 0], clav: [22, 0] },
      leg: { t: [0.09, m(-0.02, 0.24, u), -1], s: [0.02, m(-0.05, 0.27, u), -1], pole: [0, -1, 0], follow: 58 } }), gear: (G) => mat(G) },

  // ---------- yelka ----------
  db_shoulder_press: { cam: [32, 8], tempo: T.up, pose: (u) => seat(0.55, { hr: [-3, 0, 0], arm: { g: m([0.37, 1.1, 0.06], [0.16, 1.57, 0.02], u), thumb: [-1, 0, 0], pole: [0.8, -1, 0.15], clav: [m(3, 20, u), 0] } }), gear: (G, p) => { chair(G); db(G, p); } },
  lateral_raise: { cam: [24, 8], tempo: T.up, pose: (u) => { const a = m(9, 86, u); return stand({ arm: { u: [sin(a), -cos(a), 0.14], f: [sin(a - 2), -cos(a - 2), 0.3], thumb: [0, 0, 1], free: true, clav: [m(0, 9, u), 0] } }); }, gear: db3 },
  face_pull: { cam: [58, 12], tempo: T.up, pose: (u) => stand({ h: [0, 0.94, -0.05], hr: [-3, 0, 0], leg: { a: [0.13, 0.072, 0.12] }, legR: { a: [-0.13, 0.072, -0.22] }, arm: { g: m([0.05, 1.42, 0.52], [0.25, 1.52, 0.14], u), thumb: m([0, 1, 0.1], [0.1, 1, -0.5], u), pole: [1, 0.25, -0.5], clav: [5, m(10, -15, u)] } }),
    gear: (G, p) => { const j = mid(p).add(v(0, 0, 0.16)); G.rod('r1', p.gripL, j, 0.014, 'dark'); G.rod('r2', p.gripR, j, 0.014, 'dark'); G.rod('c', j, v(0, 1.5, 1.2), 0.006, 'dark'); G.rod('p', v(0, 0, 1.22), v(0, 2, 1.22), 0.035, 'dark'); } },
  pike_pushup: { cam: [72, 10], tempo: T.rep, pose: (u) => ({ h: m([0, 0.8, 0], [0, 0.72, 0.1], u), hr: [m(134, 143, u), 0, 0], nk: [-6, 0, 0], leg: { ball: [0.12, 0.03, -0.56], pitch: 45, toe: 45, pole: [0, -0.3, 1] }, arm: { w: [0.25, 0.05, 0.62], flat: FLOOR, pole: [0.8, 0.3, -0.8], clav: [18, 0] } }), gear: (G) => mat(G, 0) },
  wall_slide: { cam: [28, 8], tempo: T.up, pose: (u) => stand({ h: [0, 0.945, 0], leg: { a: [0.13, 0.072, 0.13] }, arm: { u: m([1, -0.35, -0.02], [0.55, 0.85, -0.02], u), f: m([0.12, 1, -0.02], [0.2, 1, -0.02], u), thumb: [-1, 0, 0], free: true, curl: 6, clav: [m(2, 20, u), -4] } }), gear: (G) => wall(G, -0.17) },

  // ---------- biceps ----------
  db_curl: { cam: [40, 8], tempo: T.up, pose: (u) => stand({ arm: { ...curl(m(8, 138, u)), thumb: [1, 0, 0] } }), gear: db3 },
  hammer_curl: { cam: [40, 8], tempo: T.up, pose: (u) => { const a = m(8, 132, u); return stand({ arm: { ...curl(a), thumb: [0, sin(a), cos(a)], free: true } }); }, gear: db3 },
  backpack_curl: { cam: [48, 8], tempo: T.up, pose: (u) => stand({ arm: { ...curl(m(14, 112, u), -0.28), thumb: [1, 0, 0] } }), gear: (G, p) => G.pack('bp', mid(p).add(v(0, 0.05, 0.03))) },

  // ---------- triceps ----------
  cable_pushdown: { cam: [55, 8], tempo: T.up, pose: (u) => stand({ hr: [8, 0, 0], h: [0, 0.95, -0.04], arm: { ...curl(m(104, 14, u), -0.12), thumb: [-1, 0, 0] } }), gear: (G, p) => { G.rod('bar', p.gripL.clone().add(v(0.06, 0, 0)), p.gripR.clone().add(v(-0.06, 0, 0)), 0.016); G.rod('c', mid(p), v(0, 2.05, 0.5), 0.006, 'dark'); G.rod('t', v(0, 2.05, 0.5), v(0, 2.05, 0.8), 0.03, 'dark'); G.rod('p', v(0, 2.05, 0.8), v(0, 0, 0.8), 0.035, 'dark'); } },
  bench_dip: { cam: [66, 12], tempo: T.rep, pose: (u) => ({ h: m([0, 0.51, 0.17], [0, 0.27, 0.18], u), hr: [3, 0, 0], leg: { a: [0.13, 0.072, 0.72], pole: [0.1, 1, 0.3] }, arm: { w: [0.2, 0.475, -0.06], flat: FLOOR, pole: [0.1, 0.2, -1] } }), gear: (G) => { G.box('b', [1.05, 0.08, 0.32], [0, 0.385, -0.1]); G.box('b1', [0.08, 0.34, 0.2], [0.4, 0.17, -0.1], 'dark'); G.box('b2', [0.08, 0.34, 0.2], [-0.4, 0.17, -0.1], 'dark'); } },
  db_overhead_ext: { cam: [62, 8], tempo: T.rep, pose: (u) => { const a = m(8, 118, u); return seat(0.55, { arm: { u: [0.1, 1, 0.12], f: [-0.42 * (1 - 0.35 * u), cos(a), -sin(a)], thumb: [0, -sin(a), -cos(a)], free: true, clav: [20, 0], curl: 35 } }); }, gear: (G, p) => { chair(G, 0.46, 0, false); G.dumbbell('d', mid(p), p.gripL.clone().sub(p.wristL).setX(0), 1.15); } },
  wall_triceps: { cam: [78, 10], tempo: T.rep, pose: (u) => { const p = lean(m(14, 20.5, u), -0.84, [0.02, -1, -0.2]); p.arm = { ...p.arm, w: [0.13, 1.24, -0.05] }; return p; }, gear: (G) => wall(G, 0.01) },

  // ---------- son old ----------
  bodyweight_squat: { cam: [50, 10], tempo: T.rep, pose: (u) => stand({ h: m([0, 0.945, 0], [0, 0.5, -0.2], u), hr: [m(0, 34, u), 0, 0], sp: [m(0, -3, u), 0, 0], nk: [m(0, -10, u), 0, 0], leg: { a: [0.18, 0.072, 0], yaw: 16, pole: [0.32, 0, 1] }, arm: { u: [0.05, m(-1, 0.02, u), m(0.05, 1, u)], f: [-0.06, m(-1, 0.08, u), m(0.12, 1, u)], thumb: [0, m(0, 1, u), m(1, 0, u)], free: true, curl: 10 } }) },
  goblet_squat: { cam: [44, 10], tempo: T.rep, pose: (u) => stand({ h: m([0, 0.945, 0], [0, 0.5, -0.15], u), hr: [m(0, 26, u), 0, 0], nk: [m(0, -8, u), 0, 0], leg: { a: [0.19, 0.072, 0], yaw: 18, pole: [0.36, 0, 1] }, arm: { g: [0.045, 1.27, 0.2], local: true, thumb: [0, 1, 0], pole: [0.45, -1, -0.1], curl: 45 } }), gear: (G, p) => G.dumbbell('d', mid(p), v(0, 1, 0).applyQuaternion(p.Rchest), 1.2) },
  chair_squat: { cam: [58, 10], tempo: T.rep, pose: (u) => stand({ h: m([0, 0.945, 0], [0, 0.55, -0.26], u), hr: [m(0, 24, u), 0, 0], leg: { a: [0.16, 0.072, 0.03], yaw: 10, pole: [0.2, 0, 1] }, arm: { u: [0.02, m(-0.7, -0.15, u), 1], f: [-0.22, 0.05, 1], thumb: [0, 1, 0], free: true, curl: 12 } }), gear: (G) => { G.box('s', [0.44, 0.05, 0.42], [0, 0.435, -0.3], 'wood'); G.box('bk', [0.44, 0.42, 0.04], [0, 0.74, -0.5], 'wood'); for (const x of [-0.19, 0.19]) for (const z of [-0.12, -0.48]) G.box('l' + x + z, [0.04, 0.42, 0.04], [x, 0.21, z], 'wood'); } },
  leg_press: { cam: [72, 10], tempo: T.up, pose: (u) => ({ h: [0, 0.42, 0], hr: [-48, 0, 0], nk: [14, 0, 0], arm: { g: [0.27, 0.4, 0.06], thumb: [0, 0.2, 1], pole: [0.8, 0, -0.8] }, leg: { a: m([0.14, 0.72, 0.36], [0.14, 0.95, 0.63], u), pitch: -130, yaw: 0, pole: [0.25, 0.9, -0.5] } }),
    gear: (G, p) => { const c = p.ankleL.clone().setX(0).add(v(0, 0.13, 0.015)); G.box('pl', [0.62, 0.05, 0.42], [c.x, c.y, c.z], 'dark', -130); G.box('b', [0.42, 0.85, 0.08], [0, 0.55, -0.44], 'pad', -48); G.box('s', [0.42, 0.09, 0.3], [0, 0.24, 0.0], 'pad', -10); for (const x of [-0.38, 0.38]) { G.rod('r' + x, v(x, 0.02, -0.3), v(x, 1.25, 1.05), 0.022); G.rod('q' + x, v(x, 0, 1.05), v(x, 1.25, 1.05), 0.022, 'dark'); } } },
  leg_extension: { cam: [68, 10], tempo: T.up, pose: (u) => { const a = m(4, 80, u); return seat(0.62, { hr: [-10, 0, 0], arm: { g: [0.26, 0.55, 0.0], thumb: [0, 0, 1], pole: [0.5, 0, -1] }, leg: { t: [0.05, -0.04, 1], s: [0, -cos(a), sin(a)], pole: [0, 1, 0.2], follow: -8 } }); }, gear: (G, p) => { chair(G, 0.53, 0, true, -10); const q = p.ankleL.clone().add(p.ankleR).multiplyScalar(0.5).addScaledVector(p.shinDirL, -0.08); const n = v(0, p.shinDirL.z, -p.shinDirL.y); q.addScaledVector(n, 0.085); G.rod('r', q.clone().setX(-0.2), q.clone().setX(0.2), 0.045, 'dark'); G.rod('a', q.clone().setX(0.24), v(0.24, 0.56, 0.42), 0.018); } },
  lunge: { cam: [66, 10], tempo: T.rep, pose: (u, k) => { const S = sides(k, { a: [0.11, 0.072, 0.4], pole: [0.05, 0, 1], yaw: 2 }, { ball: [0.11, 0.03, -0.32], pitch: 48, toe: 48, pole: [0.02, -0.3, 1], yaw: 2 }); return { h: m([0, 0.86, 0.04], [0, 0.52, 0.06], u), hr: [4, 0, 0], arm: DOWN, leg: S.L, legR: S.R }; } },
  wall_sit: { cam: [60, 10], hold: true, pose: (u) => ({ h: [0, 0.52, 0], ch: [m(0, -1.5, u), 0, 0], arm: { u: [0.1, -1, 0.35], f: [-0.02, -0.15, 1], thumb: [-1, 0, 0], curl: 8 }, leg: { a: [0.14, 0.072, 0.43], pole: [0.1, 0.4, 1] } }), gear: (G) => wall(G, -0.165) },

  // ---------- son orqa ----------
  lying_leg_curl: { cam: [64, 18], tempo: T.up, pose: (u) => { const a = m(4, 112, u); return { h: [0, 0.65, 0], hr: [90, 0, 0], nk: [-6, 0, 0], arm: { g: [0.24, 0.42, 0.46], thumb: [0, 0, 1], pole: [1, 0, -0.3] }, leg: { t: [0.03, -0.03, -1], s: [0, sin(a), -cos(a)], pole: [0, -1, 0], follow: 22 } }; }, gear: (G, p) => { bench(G, 0.54, 0.05, 1.35); const q = p.ankleL.clone().add(p.ankleR).multiplyScalar(0.5).addScaledVector(p.shinDirL, -0.05); q.addScaledVector(v(0, -p.shinDirL.z, p.shinDirL.y), 0.085); G.rod('r', q.clone().setX(-0.2), q.clone().setX(0.2), 0.045, 'dark'); G.rod('a', q.clone().setX(0.24), v(0.24, 0.6, -0.44), 0.018); } },
  rdl: { cam: [70, 8], tempo: T.rep, pose: (u) => stand({ h: m([0, 0.95, 0], [0, 0.9, -0.24], u), hr: [m(2, 74, u), 0, 0], nk: [m(0, -16, u), 0, 0], leg: { a: [0.12, 0.072, 0], pole: [0.08, 0, 1] }, arm: { u: [0.02, -1, m(0.1, -0.1, u)], f: [-0.04, -1, m(0.12, -0.06, u)], thumb: [-1, 0, 0] } }), gear: db3 },
  heel_bridge: { cam: [68, 12], tempo: T.up, pose: (u) => bridge(m(-91, -111, u), { leg: { a: [0.13, 0.055, 0.58], pitch: -28, pole: [0.05, 1, 0.1] } }), gear: (G) => mat(G) },
  standing_leg_curl: { cam: [72, 8], tempo: T.up, pose: (u, k) => { const a = m(2, 96, u), S = sides(k, { t: [0.03, -1, 0.02], s: [0, -cos(a), -sin(a)], follow: 10 }, { a: [0.1, 0.072, 0] }); return { h: [0, 0.955, 0], hr: [4, 0, 0], arm: { w: [0.2, 1.2, 0.42], flat: WALL, pole: [0.4, -1, 0] }, leg: S.L, legR: S.R }; }, gear: (G) => wall(G, 0.48, 1.1) },

  // ---------- dumba ----------
  glute_bridge: { cam: [68, 12], tempo: T.up, pose: (u) => bridge(m(-91, -115, u), { leg: { a: [0.14, 0.072, 0.36], pole: [0.08, 1, 0.3] } }), gear: (G) => mat(G) },
  single_leg_bridge: { cam: [68, 12], tempo: T.up, pose: (u, k) => { const p = m(-91, -115, u), S = sides(k, { a: [0.12, 0.072, 0.36], pole: [0.05, 1, 0.3] }, { t: [0.02, -cos(p) + 0.12, -sin(p)], s: [0, -cos(p) + 0.12, -sin(p)], pole: [0, 1, 0.2], follow: 5 }); return bridge(p, { leg: S.L, legR: S.R }); }, gear: (G) => mat(G) },
  hip_thrust_machine: { cam: [68, 10], tempo: T.up, pose: (u) => ({ hr: [m(-42, -88, u), 0, 0], anchor: { b: 'neck', at: [0, 0.575, -0.52] }, nk: [m(4, 26, u), 0, 0], arm: { u: [0.5, m(-0.9, -0.5, u), 0.5], f: [-0.35, m(-0.4, 0.3, u), 1], thumb: [-1, 0, 0] }, leg: { a: [0.16, 0.072, 0.42], pole: [0.12, 1, 0.5] } }), gear: (G, p) => { G.box('b', [1.0, 0.1, 0.32], [0, 0.4, -0.52]); G.box('b1', [0.8, 0.35, 0.2], [0, 0.175, -0.54], 'dark'); const c = p.hips.clone().add(v(0, 0.03, 0.16).applyQuaternion(p.Rhips)); G.rod('p', c.clone().setX(-0.24), c.clone().setX(0.24), 0.055, 'dark'); for (const x of [-0.42, 0.42]) { G.rod('a' + x, v(x, c.y, c.z), v(x, 0.3, -0.75), 0.02); G.rod('c' + x, v(x, c.y, c.z), v(Math.sign(x) * 0.22, c.y, c.z), 0.02); } } },
  standing_kickback: { cam: [72, 8], tempo: T.up, pose: (u, k) => { const a = m(-2, 30, u), S = sides(k, { t: [0.04, -cos(a), -sin(a)], s: [0, -cos(a + 6), -sin(a + 6)], follow: 0 }, { a: [0.1, 0.072, 0] }); return { h: [0, 0.955, 0], hr: [m(3, 12, u), 0, 0], arm: { w: [0.2, 1.2, 0.42], flat: WALL, pole: [0.4, -1, 0] }, leg: S.L, legR: S.R }; }, gear: (G) => wall(G, 0.48, 1.1) },

  // ---------- boldir ----------
  calf_raise: { cam: [120, 10], tempo: T.up, pose: (u) => { const a = m(0, 33, u); return { h: [0, 0.952 + 0.142 * sin(a) - 0.042 * (1 - cos(a)), 0.02 * u], arm: { w: [0.2, 1.22 + 0.05 * u, 0.42], flat: WALL, pole: [0.4, -1, 0] }, leg: { ball: [0.11, 0.03, 0.142], pitch: a, toe: a, yaw: 4 } }; }, gear: (G) => wall(G, 0.48, 1.1) },

  // ---------- core ----------
  dead_bug: { cam: [58, 20], tempo: T.slow, pose: (u, k) => { const A = { u: m([0, 1, -0.05], [0.12, 0.18, -1], u), f: m([0, 1, -0.05], [0.02, 0.12, -1], u), thumb: [0, 0.2, -1], free: true, curl: 10, pole: [1, 0, 0] }, A0 = { u: [0, 1, -0.05], f: [0, 1, -0.05], thumb: [0, 0, -1], free: true, curl: 10, pole: [1, 0, 0] };
      const B = { t: m([0.02, 1, 0.08], [0.02, 0.18, 1], u), s: m([0, 0.02, 1], [0, 0.12, 1], u), pole: [0, 1, -0.3], follow: 0 }, B0 = { t: [0.02, 1, 0.08], s: [0, 0.02, 1], pole: [0, 1, -0.3], follow: 0 }; const a = sides(k, A, A0), l = sides(k + 1, B, B0); return { h: [0, 0.125, 0], hr: [-90, 0, 0], arm: a.L, armR: a.R, leg: l.L, legR: l.R }; }, gear: (G) => mat(G) },
  bird_dog: { cam: [62, 12], tempo: T.slow, pose: (u, k) => { const w = [0.2, 0.05, 0.47], A0 = { w, flat: FLOOR, pole: [0.3, 0, -1] }, e = Math.min(1, u * 1.15), A = { w: m(w, [0.2, 0.56, 0.93], e).map((x, i) => x + (i === 1 ? 0.1 * sin(180 * e) : 0)), flat: [[0, m(0, 0.1, e), 1], [0, -1, 0]], pole: [0.5, -0.6, -0.5] };
      const L1 = { t: [0.02, m(-1, 0.06, u), -Math.sin(u * 1.57)], s: [0, m(-0.02, 0.05, u), -1], pole: m([0, 0, 1], [0, -1, 0.05], u), follow: m(62, 12, u) }; const a = sides(k, A, A0), l = sides(k + 1, L1, KN); return { ...quad(), arm: a.L, armR: a.R, leg: l.L, legR: l.R }; }, gear: (G) => mat(G) },
  plank: { cam: [64, 12], hold: true, pose: (u) => ({ ...line(5.5 + 0.35 * u), arm: { u: [0.02, -1, 0.06], f: [-0.3, -0.03, 1], flat: [[-0.2, 0, 1], [0, -1, 0]], pole: [0, 0, -1] } }), gear: (G) => mat(G, 0.65) },
  crunch: { cam: [66, 14], tempo: T.up, pose: (u) => ({ h: [0, 0.12, 0], hr: [-91, 0, 0], sp: [m(0, 7, u), 0, 0], ch: [m(0, 19, u), 0, 0], nk: [m(2, 9, u), 0, 0], hd: [m(0, 5, u), 0, 0], arm: { w: [0.13, 1.6, 0.05], local: true, pole: [1, -0.1, -0.1], flat: [[-0.7, 0.5, -0.3], [-0.7, 0.2, 0.2]], curl: 14, clav: [10, 0] }, leg: { a: [0.13, 0.072, 0.42], pole: [0.08, 1, 0.3] } }), gear: (G) => mat(G) },
  side_plank: { cam: [12, 12], hold: true, pose: (u) => ({ hr: [0, 0, 67], sp: [0, 0, 0.6 * u], anchor: { b: 'chest', at: [-0.38, 0.5, 0] }, arm: { u: [0.1, 1, 0], f: [0.1, 1, 0.02], thumb: [-1, 0, 0], free: true, curl: 8 }, armR: { u: [0, -1, 0], f: [0, -0.02, 1], thumb: [0, 1, 0], free: true, pole: [-1, 0, 0] }, leg: { t: [0.0, -1, 0], s: [0.05, -1, 0], hipFrame: true, pole: [0, 0, 1], follow: 0 }, legR: { t: [0.1, -1, 0], s: [0.05, -1, 0], hipFrame: true, pole: [0, 0, 1], follow: 0 } }), gear: (G) => { const o = mat(G); o.rotation.y = Math.PI / 2; } },

  // ---------- isinish ----------
  march: { cam: [46, 8], tempo: [0.45, 0.05, 0.45, 0.02], pose: (u, k) => { const L1 = { t: [0.02, -cos(82 * u), sin(82 * u)], s: [0, -1, -0.08 * u], follow: 0 }, L0 = { a: [0.1, 0.072, 0] }, l = sides(k, L1, L0); const w = (d) => ({ u: [0.14, -1, d * 0.55 * u], f: [-0.05, m(-1, 0.05, u), m(0.12, 0.9, u) + d * 0.2 * u], thumb: [0, m(0, 1, u), m(1, 0, u)], free: true, curl: 30 }); const a = sides(k, w(-1), w(1)); return { h: [0, 0.957, 0], arm: a.L, armR: a.R, leg: l.L, legR: l.R }; } },
  arm_circles: { cam: [30, 8], loop: 1.6, pose: (u) => { const a = u * 360, r = 0.34; const d = [1, 0.05 + r * sin(a), r * cos(a)]; return stand({ arm: { u: d, f: d, thumb: [0, 0, 1], free: true, curl: 10, clav: [6 + 5 * sin(a), 5 * cos(a)], pole: [0, 0, -1] } }); } },
  cat_cow: { cam: [76, 10], tempo: [1.6, 0.4, 1.6, 0.4], pose: (u) => ({ ...quad(), h: [0, 0.5, 0], hr: [m(106, 60, u), 0, 0], sp: [m(-15, 24, u), 0, 0], ch: [m(-9, 24, u), 0, 0], nk: [m(-22, 22, u), 0, 0] }), gear: (G) => mat(G) },
  hip_hinge: { cam: [72, 8], tempo: T.slow, pose: (u) => stand({ h: m([0, 0.95, 0], [0, 0.9, -0.24], u), hr: [m(0, 66, u), 0, 0], nk: [m(0, -12, u), 0, 0], leg: { a: [0.12, 0.072, 0], pole: [0.08, 0, 1] }, arm: { g: [-0.1, 1.3, 0.16], local: true, thumb: [0, 1, 0], pole: [0.7, -1, 0.1], curl: 6 } }) },
};
function db3(G, p) { db(G, p); }
function mat(G, z = 0) { const o = G.box('mat', [0.75, 0.016, 2.0], [0, 0.004, z], 'pad'); o.castShadow = false; return o; }
function bridge(p, o) { return { hr: [p, 0, 0], anchor: { b: 'neck', at: [0, 0.115, -0.6] }, nk: [(-90 - p) * 0.55, 0, 0], hd: [(-90 - p) * 0.35, 0, 0], arm: { u: [0.35, -0.12, 1], f: [0.1, -0.06, 1], thumb: [0, 1, 0], flat: [[0, 0, 1], [0, -1, 0]] }, ...o }; }
