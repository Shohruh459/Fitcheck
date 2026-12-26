// Jihozlar: gantel, skameyka, blok, trenajyor. Hammasi oddiy geometriyadan yasalgan.
import * as THREE from 'three';
const steel = new THREE.MeshStandardMaterial({ color: '#8d9894', roughness: 0.35, metalness: 0.6 });
const dark = new THREE.MeshStandardMaterial({ color: '#24312e', roughness: 0.7 });
const pad = new THREE.MeshStandardMaterial({ color: '#0f6b5a', roughness: 0.8 });
const wood = new THREE.MeshStandardMaterial({ color: '#b98d5c', roughness: 0.85 });
const wallM = new THREE.MeshStandardMaterial({ color: '#dfe5e2', roughness: 0.95 });
const bag = new THREE.MeshStandardMaterial({ color: '#3c5a8a', roughness: 0.9 });
const mats = { steel, dark, pad, wood, wall: wallM, bag };
const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const Yv = new THREE.Vector3(0, 1, 0);

export class Gear {
  constructor(scene) { this.g = new THREE.Group(); scene.add(this.g); this.pool = {}; this.used = new Set(); }
  clear() { this.g.traverse((o) => o.geometry && o.geometry.dispose()); this.g.clear(); this.pool = {}; }
  begin() { this.used.clear(); }
  end() { for (const k in this.pool) this.pool[k].visible = this.used.has(k); }
  get(k, make) { this.used.add(k); if (!this.pool[k]) { this.pool[k] = make(); this.g.add(this.pool[k]); } return this.pool[k]; }
  box(k, size, at, mat = 'pad', rx = 0) {
    const o = this.get(k, () => sh(new THREE.Mesh(roundBox(...size), mats[mat]))); o.position.set(...at); o.rotation.x = (rx * Math.PI) / 180; return o;
  }
  rod(k, a, b, r = 0.018, mat = 'steel') { // ikki nuqta orasidagi silindr
    const o = this.get(k, () => sh(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 14), mats[mat])));
    const d = b.clone().sub(a), L = d.length(); o.position.copy(a).addScaledVector(d, 0.5); o.scale.set(r, L, r); o.quaternion.setFromUnitVectors(Yv, d.normalize()); return o;
  }
  dumbbell(k, at, axis, s = 1) {
    const o = this.get(k, () => { const g = new THREE.Group();
      g.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16 * s, 12), steel)));
      for (const y of [-1, 1]) { const h = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.052 * s, 0.052 * s, 0.075 * s, 6), dark)); h.position.y = y * 0.105 * s; g.add(h); }
      return g; });
    o.position.copy(at); o.quaternion.setFromUnitVectors(Yv, axis.clone().normalize()); return o;
  }
  pack(k, at, q) { // ryukzak
    const o = this.get(k, () => { const g = new THREE.Group(); const b = sh(new THREE.Mesh(roundBox(0.32, 0.40, 0.18, 0.05), bag)); b.position.y = -0.25; g.add(b);
      const p = sh(new THREE.Mesh(roundBox(0.24, 0.17, 0.06, 0.03), dark)); p.position.set(0, -0.32, 0.1); g.add(p);
      const h = sh(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 20, Math.PI), dark)); h.position.y = -0.05; h.scale.set(2.2, 1, 1); g.add(h); return g; });
    o.position.copy(at); if (q) o.quaternion.copy(q); return o;
  }
}
function roundBox(w, h, d, r = Math.min(w, h, d) * 0.22) {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, r, 1.5 * Math.PI, 2 * Math.PI);
  const b = r * 0.45, g = new THREE.ExtrudeGeometry(s, { depth: Math.max(d - 2 * b, 1e-3), bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 5 });
  g.translate(0, 0, -d / 2 + b); return g;
}
