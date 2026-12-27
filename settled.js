/* Settled worlds. Built from src/planets/settled/*.js, one file after the other. */
// FILE: src/planets/settled/base.js
/* Settled worlds. What they have in common lives here: how a town is laid out, how ground, streets and hamlets are made, how a
 * person is put together, how a ruler sits. What sets one world apart (its houses, its people's heads, its ruler) is its own
 * entry, further down.
 * A building's id comes from its place in the plan, and saves refer to it: once released, a world's plan and seed stay as they are. */
(function (K) {
  'use strict';
  const { mesh, group, M } = K;
  const TAU = Math.PI * 2,
    PI = Math.PI;
  const WORLDS = (K.SettledWorlds = {});
  const hash = str => {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
    return h;
  };

  /* ---------- drawing ----------
   * q.box('wall', x, y, z, sx, sy, sz, { r, em, a, t, d, s, g }) — colour by the world's own name for it, or a hex value.
   * r rotation, em glow, a alpha, t material, d detail, s seed, g a window or lamp of the building it belongs to. */
  const GEO = { box: 'box', cyl: 'cylinder', hex: 'hex', cone: 'cone', sph: 'sphere', dome: 'dome', disc: 'disc', tor: 'torus', tap: 'taper', fru: 'frustum',
    ring: 'ring', lsph: 'lowSphere', lcyl: 'lowCyl', lcone: 'lowCone', ldome: 'lowDome', ltor: 'lowTorus', ldisc: 'lowDisc', tiny: 'tinySphere', fea: 'feather', halo: 'haloRing',
    pri: 'prism', pyr: 'pyramid', star: 'star', moon: 'moon' };
  // heads are given once: people wear the light shapes, a ruler the full ones
  const LIGHT = { box: 'box', cyl: 'lowCyl', hex: 'hex', cone: 'lowCone', sph: 'lowSphere', dome: 'lowDome', disc: 'lowDisc', tor: 'haloRing', tap: 'taper', fru: 'frustum', tiny: 'tinySphere', fea: 'feather',
    pri: 'prism', pyr: 'pyramid', star: 'star', moon: 'moon' };
  class Brush {
    constructor(node, pal, b = null) {
      this.n = node;
      this.pal = pal;
      this.b = b;
    }
    put(geo, c, x, y, z, sx, sy, sz, o) {
      const n = mesh(this.n, GEO[geo] || geo, [x, y, z], [sx, sy, sz], this.pal[c] || c, o ? { em: o.em ?? (o.g ? 0.5 : 0), alpha: o.a, type: o.t, detail: o.d, seed: o.s } : undefined);
      if (o) {
        if (o.r) n.r = o.r;
        if (o.g && this.b) {
          n.restEm = n.em;
          this.b.glows.push(n);
        }
      }
      return n;
    }
    at(x, y, z, yaw = 0, s = 1) {
      const g = group(this.n, [x, y, z]);
      g.r[1] = yaw;
      g.s = [s, s, s];
      return new Brush(g, this.pal, this.b);
    }
    // the same thing n times round a circle: fn(x, z, angle, i)
    around(n, r, fn, a0 = 0) {
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * TAU;
        fn(Math.sin(a) * r, Math.cos(a) * r, a, i);
      }
    }
    // left and right
    two(fn) {
      fn(-1);
      fn(1);
    }
  }
  for (const k in GEO)
    Brush.prototype[k] = function (c, x, y, z, sx, sy, sz, o) {
      return this.put(k, c, x, y, z, sx, sy, sz, o);
    };

  /* ---------- people ----------
   * A frame gives the body; the world gives the head, clothes and colours. Part: [geo, colour, x,y,z, sx,sy,sz, { r, em, l, m }],
   * l: from how near it is drawn (0 always, 1, 2 close up), m: the mouth, which opens this many times when they scream. */
  const arm = (o, up, lo, t = 1, hand = 'skin') =>
    [[4, 5], [6, 7]].flatMap(([a, b]) => [
      [a, 'lowCyl', up, [0, -o.upperLen * 0.48, 0], [0.26 * t, o.upperLen * 1.08, 0.26 * t]],
      [b, 'lowCyl', lo, [0, -o.foreLen * 0.46, 0], [0.2 * t, o.foreLen, 0.2 * t]],
      [b, 'tinySphere', hand, [0, -o.foreLen * 1.02, 0], [0.25 * t, 0.26 * t, 0.25 * t], [0, 0, 0], 0, 1],
    ]);
  const leg = (o, c, t, foot = 'dark') =>
    [8, 9].flatMap(b => [
      [b, 'lowCyl', c, [0, -o.legLen * 0.48, 0], [t, o.legLen * 0.96, t]],
      [b, 'box', foot, [0, -o.legLen + 0.07, 0.07], [t * 1.35, 0.16, t * 1.9], [0, 0, 0], 0, 1],
    ]);
  const FRAMES = {
    // a long skirt over a plain body
    robe(w) {
      const d = { hipY: 0.95, hipX: 0.2, legLen: 0.95, shoulderX: 0.46 * w, shoulderY: 0.9, neckY: 1.06, upperLen: 0.55, foreLen: 0.5, depth: 0.32 };
      return [d, [
        ...leg(d, 'dark', 0.2),
        [1, 'taper', 'cloth', [0, -0.27, 0], [1.2 * w, 1.16, 1.0 * w]],
        [2, 'lowCyl', 'cloth', [0, 0.5, 0], [0.84 * w, 0.95, 0.62 * w]],
        [2, 'lowCyl', 'trim', [0, 0.05, 0], [0.96 * w, 0.15, 0.76 * w], [0, 0, 0], 0, 1],
        ...arm(d, 'cloth', 'skin'),
      ]];
    },
    // short and wide, belted
    stout(w) {
      const d = { hipY: 0.74, hipX: 0.29, legLen: 0.74, shoulderX: 0.72 * w, shoulderY: 0.92, neckY: 1.1, upperLen: 0.54, foreLen: 0.48, depth: 0.55 };
      return [d, [
        ...leg(d, 'pants', 0.38),
        [2, 'lowSphere', 'cloth', [0, 0.48, 0], [1.46 * w, 1.42, 1.18 * w]],
        [1, 'lowCyl', 'trim', [0, 0.12, 0], [1.3 * w, 0.22, 1.1 * w], [0, 0, 0], 0, 1],
        ...arm(d, 'cloth', 'skin', 1.35),
      ]];
    },
    // tall and narrow
    slim(w) {
      const d = { hipY: 1.42, hipX: 0.2, legLen: 1.42, shoulderX: 0.44 * w, shoulderY: 1.05, neckY: 1.2, upperLen: 0.72, foreLen: 0.66, depth: 0.32 };
      return [d, [
        ...leg(d, 'pants', 0.22),
        [2, 'taper', 'cloth', [0, 0.56, 0], [0.66 * w, 1.24, 0.5 * w], [PI, 0, 0]],
        [1, 'lowCyl', 'cloth', [0, 0, 0], [0.6 * w, 0.4, 0.48 * w]],
        [2, 'lowCyl', 'trim', [0, 0.06, 0], [0.66 * w, 0.12, 0.52 * w], [0, 0, 0], 0, 1],
        ...arm(d, 'cloth', 'skin', 0.86),
      ]];
    },
    // a ball on short legs; the head sits in it or on it
    round(w) {
      const d = { hipY: 0.5, hipX: 0.26, legLen: 0.5, shoulderX: 0.76 * w, shoulderY: 0.72, neckY: 1.3, upperLen: 0.42, foreLen: 0.4, depth: 0.7 };
      return [d, [
        ...leg(d, 'pants', 0.26),
        [2, 'lowSphere', 'cloth', [0, 0.66, 0], [1.66 * w, 1.6, 1.5 * w]],
        ...arm(d, 'cloth', 'skin', 0.95),
      ]];
    },
    // a sheet to the ground, no legs to be seen
    ghost(w) {
      const d = { hipY: 0.9, hipX: 0.16, legLen: 0.9, shoulderX: 0.42 * w, shoulderY: 0.82, neckY: 0.98, upperLen: 0.5, foreLen: 0.46, depth: 0.3 };
      return [d, [
        [1, 'taper', 'cloth', [0, -0.3, 0], [1.24 * w, 1.2, 1.12 * w]],
        [2, 'taper', 'cloth', [0, 0.46, 0], [1.0 * w, 0.98, 0.84 * w]],
        [1, 'lowCyl', 'trim', [0, -0.82, 0], [1.3 * w, 0.12, 1.18 * w], [0, 0, 0], 0, 1],
        ...arm(d, 'cloth', 'cloth', 1.0),
      ]];
    },
    // thorax, a big striped abdomen behind, thin limbs, a spare pair of arms
    bug(w) {
      const d = { hipY: 1.0, hipX: 0.2, legLen: 1.0, shoulderX: 0.42 * w, shoulderY: 0.72, neckY: 0.92, upperLen: 0.6, foreLen: 0.58, depth: 0.34 };
      return [d, [
        ...leg(d, 'dark', 0.12),
        [1, 'lowSphere', 'cloth', [0, -0.12, -0.56], [0.84 * w, 0.86 * w, 1.42], [0.45, 0, 0]],
        [1, 'lowCyl', 'trim', [0, -0.05, -0.42], [0.86 * w, 0.17, 0.88 * w], [PI / 2 + 0.45, 0, 0], 0, 1],
        [1, 'lowCyl', 'trim', [0, -0.27, -0.84], [0.7 * w, 0.16, 0.72 * w], [PI / 2 + 0.45, 0, 0], 0, 1],
        [2, 'lowSphere', 'skin', [0, 0.42, 0], [0.78 * w, 0.98, 0.66 * w]],
        [2, 'lowCyl', 'dark', [0.5 * w, 0.2, 0.18], [0.09, 0.62, 0.09], [0.5, 0, 0.7], 0, 2],
        [2, 'lowCyl', 'dark', [-0.5 * w, 0.2, 0.18], [0.09, 0.62, 0.09], [0.5, 0, -0.7], 0, 2],
        ...arm(d, 'dark', 'dark', 0.5, 'dark'),
      ]];
    },
    // an egg of feathers on two sticks, wings for arms
    bird(w) {
      const d = { hipY: 0.86, hipX: 0.2, legLen: 0.86, shoulderX: 0.52 * w, shoulderY: 0.72, neckY: 0.98, upperLen: 0.56, foreLen: 0.5, depth: 0.5 };
      return [d, [
        [8, 'lowCyl', 'leg', [0, -0.42, 0], [0.1, 0.84, 0.1]],
        [9, 'lowCyl', 'leg', [0, -0.42, 0], [0.1, 0.84, 0.1]],
        [8, 'box', 'leg', [0, -0.82, 0.12], [0.3, 0.07, 0.42], [0, 0, 0], 0, 1],
        [9, 'box', 'leg', [0, -0.82, 0.12], [0.3, 0.07, 0.42], [0, 0, 0], 0, 1],
        [2, 'lowSphere', 'cloth', [0, 0.36, -0.04], [1.08 * w, 1.42, 1.2 * w], [0.2, 0, 0]],
        [2, 'lowSphere', 'skin', [0, 0.36, 0.3], [0.74 * w, 1.0, 0.7 * w]],
        [1, 'box', 'trim', [0, -0.02, -0.78], [0.5 * w, 0.1, 0.9], [-0.5, 0, 0], 0, 1],
        [4, 'feather', 'cloth', [0.03, -0.3, 0], [0.2, 0.8, 0.6]],
        [5, 'feather', 'trim', [0.03, -0.26, -0.04], [0.15, 0.74, 0.46]],
        [6, 'feather', 'cloth', [-0.03, -0.3, 0], [0.2, 0.8, 0.6]],
        [7, 'feather', 'trim', [-0.03, -0.26, -0.04], [0.15, 0.74, 0.46]],
      ]];
    },
    // long legs, long neck
    long(w) {
      const d = { hipY: 1.36, hipX: 0.22, legLen: 1.36, shoulderX: 0.46 * w, shoulderY: 0.78, neckY: 1.96, upperLen: 0.62, foreLen: 0.6, depth: 0.42 };
      return [d, [
        ...leg(d, 'pants', 0.19),
        [2, 'lowSphere', 'cloth', [0, 0.42, -0.04], [0.98 * w, 1.12, 0.92 * w]],
        [2, 'taper', 'skin', [0, 1.36, 0.02], [0.32, 1.36, 0.32]],
        [2, 'lowCyl', 'trim', [0, 0.92, 0], [0.56, 0.2, 0.56], [0, 0, 0], 0, 1],
        ...arm(d, 'cloth', 'skin', 0.8),
      ]];
    },
    // a heavy coat, square in the shoulder, boots
    coat(w) {
      const d = { hipY: 0.98, hipX: 0.24, legLen: 0.98, shoulderX: 0.62 * w, shoulderY: 0.98, neckY: 1.14, upperLen: 0.6, foreLen: 0.54, depth: 0.42 };
      return [d, [
        ...leg(d, 'dark', 0.27),
        [1, 'taper', 'cloth', [0, -0.12, 0], [1.14 * w, 0.86, 0.86 * w]],
        [2, 'box', 'cloth', [0, 0.56, 0], [1.08 * w, 1.04, 0.66 * w]],
        [2, 'box', 'trim', [0, 0.5, 0.34 * w], [0.16, 1.1, 0.05], [0, 0, 0], 0, 1],
        [2, 'box', 'trim', [0, 1.05, 0], [1.24 * w, 0.14, 0.78 * w], [0, 0, 0], 0, 1],
        ...arm(d, 'cloth', 'cloth', 1.2),
      ]];
    },
    // bent under what it carries on its back
    shell(w) {
      const d = { hipY: 0.72, hipX: 0.26, legLen: 0.72, shoulderX: 0.62 * w, shoulderY: 0.74, neckY: 0.9, upperLen: 0.52, foreLen: 0.5, depth: 0.6 };
      return [d, [
        ...leg(d, 'skin', 0.28),
        [2, 'lowSphere', 'skin', [0, 0.4, 0.06], [1.0 * w, 1.12, 0.9 * w]],
        [2, 'lowSphere', 'cloth', [0, 0.52, -0.42], [1.5 * w, 1.56, 1.1 * w], [0.2, 0, 0]],
        [2, 'lowCyl', 'trim', [0, 0.5, -0.18], [1.56 * w, 0.14, 1.62], [PI / 2 + 0.2, 0, 0], 0, 1],
        ...arm(d, 'skin', 'skin', 1.05),
      ]];
    },
  };
  function person(id, w) {
    const f = w.folk,
      [dims, parts] = FRAMES[f.frame](f.w || 1);
    const tall = f.h || 1;
    dims.headTop = f.top || 0.95;
    // small things are drawn only from as near as they can be made out
    const own = (bone, list) => (list || []).map(([geo, c, x, y, z, sx, sy, sz, o = {}]) => {
      const size = Math.max(sx, sy, sz);
      return [bone, LIGHT[geo] || geo, c, [x, y, z], [sx, sy, sz], o.r || [0, 0, 0], o.em || 0, Math.max(o.l || 0, size < 0.21 ? 2 : size < 0.36 ? 1 : 0), null, o.m ? 'mouth' : null, o.m || 2.4];
    });
    K.defineSpecies('w' + id.slice(1), {
      name: K.UniverseCatalog.byId[id].trueName + ' 사람',
      dims,
      scale: [0.88 * tall, 1.08 * tall],
      child: 0.58,
      walk: f.walk || 1.35,
      jog: f.jog || 2.7,
      run: f.run || 6.4,
      radius: f.radius || 1.4,
      voice: f.voice || 'subject',
      blood: f.blood || '#4a1a1c',
      scorch: '#1b1918',
      capColor: f.cap || '#3d241b',
      palettes: f.pals.map(p => Object.assign({ skin: '#c9a58a', cloth: '#5d7f8f', trim: '#e0c37a', dark: '#2c2b30', pants: '#3c4048', leg: '#d8973a', mouth: '#4a2026', eye: '#17181c', white: '#f4f1e8' }, f.base, p)),
      parts: [...(f.bare ? parts.filter(p => !f.bare.includes(p[0])) : parts), ...own(3, f.head), ...own(2, f.torso), ...own(1, f.hips), ...own(5, f.hand), ...own(7, f.handL || f.hand)],
    });
  }

  /* ---------- rulers ---------- */
  // the people's own head, in full shapes, with what only the ruler wears
  function kingHead(root, w, scale = 1) {
    const g = group(root),
      k = w.king,
      q = new Brush(g, Object.assign({ mouth: '#4a2026', eye: '#17181c', white: '#f4f1e8', dark: '#2c2b30' }, w.folk.base, w.folk.pals[k.like || 0], w.pal, k.pal));
    g.s = [scale, scale, scale];
    if (!k.bald) for (const [geo, c, x, y, z, sx, sy, sz, o] of w.folk.head) q.put(geo, c, x, y, z, sx, sy, sz, o && { r: o.r, em: o.em });
    k.head(q);
    return g;
  }

  /* ---------- towns ----------
   * A plan calls add(kind, x, z, yaw, size): kind is house, tall or small. What would stand on the road, by the throne or in
   * another building is left out. */
  const face = (x, z, cx, cz) => Math.atan2(cx - x, cz - z);
  const PLANS = {
    rings(add, r) {
      for (let j = 0; j < 4; j++) {
        const R = 74 + j * 47,
          n = Math.floor((TAU * R) / (29 + j * 2));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + j * 0.21,
            x = Math.sin(a) * R,
            z = Math.cos(a) * R - 70;
          add((i + j * 2) % 7 === 3 ? 'tall' : (i + j) % 4 === 1 ? 'small' : 'house', x, z, face(x, z, 0, -70), 0.9 + r() * 0.3);
        }
      }
    },
    grid(add, r) {
      for (let row = 0; row < 8; row++)
        for (let col = -4; col <= 4; col++) {
          if (!col) continue;
          const x = Math.sign(col) * (Math.abs(col) * 46 - 16) + (r() - 0.5) * 5,
            z = 172 - row * 50 + (r() - 0.5) * 5;
          add((row * 3 + col + 9) % 8 === 0 ? 'tall' : (row + col + 8) % 5 === 0 ? 'small' : 'house', x, z, -Math.sign(col) * PI / 2, 0.9 + r() * 0.32);
        }
      for (let i = -3; i <= 3; i++) add(i % 2 ? 'tall' : 'house', i * 48, -232 - Math.abs(i) * 5, 0, 1.12);
    },
    avenue(add, r) {
      for (const s of [-1, 1])
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 13; i++) {
            const z = 198 - i * 27 - j * 9,
              x = s * (31 + j * 40 + (r() - 0.5) * 4);
            add(j === 0 && i % 4 === 1 ? 'tall' : (i + j) % 5 === 3 ? 'small' : 'house', x, z, -s * PI / 2, 0.86 + r() * 0.26);
          }
      for (let i = 0; i < 9; i++) {
        const a = -1.25 + (i / 8) * 2.5;
        add(i % 2 ? 'house' : 'tall', Math.sin(a) * 96, -150 - Math.cos(a) * 96, a + PI, 1.15);
      }
    },
    // as seeds sit in a flower
    spiral(add, r) {
      for (let i = 0; i < 96; i++) {
        const R = 31 + 19.6 * Math.sqrt(i),
          a = i * 2.39996,
          x = Math.sin(a) * R,
          z = Math.cos(a) * R - 66;
        add(i % 9 === 4 ? 'tall' : i % 5 === 2 ? 'small' : 'house', x, z, face(x, z, 0, -66), 0.8 + r() * 0.36);
      }
    },
    // families round their own yard
    clusters(add, r) {
      const at = [[-62, 150], [66, 128], [-150, 96], [150, 62], [-78, 48], [86, 22], [-186, -20], [190, -58], [-96, -78], [104, -108], [-166, -138], [172, -178], [-70, -226], [66, -238], [0, -268]];
      at.forEach(([cx, cz], k) => {
        add('tall', cx, cz, face(cx, cz, 0, cz), 1);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + k,
            R = 29 + r() * 5,
            x = cx + Math.sin(a) * R,
            z = cz + Math.cos(a) * R;
          add(i % 3 === 2 ? 'small' : 'house', x, z, face(x, z, cx, cz), 0.76 + r() * 0.26);
        }
      });
    },
    // tiers of a theatre, all looking at the throne
    crescent(add, r) {
      for (let j = 0; j < 5; j++) {
        const R = 72 + j * 41,
          n = 9 + j * 4;
        for (let i = 0; i <= n; i++) {
          const a = PI + (i / n - 0.5) * 4.1,
            x = Math.sin(a) * R,
            z = Math.cos(a) * R - 112;
          add(j === 4 && i % 3 === 0 ? 'tall' : (i * 2 + j) % 7 === 0 ? 'small' : j === 1 && i % 5 === 2 ? 'tall' : 'house', x, z, face(x, z, 0, -112), 0.82 + j * 0.07 + r() * 0.16);
        }
      }
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) add(i % 2 ? 'small' : 'house', s * (34 + (i % 2) * 34), 196 - i * 27, -s * PI / 2, 0.9 + r() * 0.2);
    },
    // four quarters, two broad ways crossing
    cross(add, r) {
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          for (let i = 0; i < 5; i++)
            for (let j = 0; j < 4; j++) {
              const x = sx * (40 + i * 40 + (r() - 0.5) * 6),
                z = -20 + sz * (38 + j * 40 + (r() - 0.5) * 6);
              add(i === 4 && j === 3 ? 'tall' : i + j === 2 && sx > 0 ? 'tall' : (i * 3 + j) % 5 === 4 ? 'small' : 'house', x, z, j % 2 ? (sz > 0 ? PI : 0) : -sx * PI / 2, 0.86 + r() * 0.3);
            }
      for (let i = -2; i <= 2; i++) add('house', i * 52, -262, 0, 1.1);
    },
    // rows along a shore
    rows(add, r) {
      for (let j = 0; j < 9; j++)
        for (let i = 0; i < 12; i++) {
          const x = -226 + i * 41 + (j % 2) * 20 + (r() - 0.5) * 6,
            z = 188 - j * 52 + Math.sin(i * 0.7 + j) * 9;
          add((i * 5 + j * 3) % 11 === 0 ? 'tall' : (i + j * 2) % 5 === 1 ? 'small' : 'house', x, z, j % 2 ? 0 : PI, 0.84 + r() * 0.3);
        }
    },
    // no plan
    scatter(add, r) {
      for (let i = 0; i < 230; i++) {
        const a = r() * TAU,
          R = Math.sqrt(r()) * 246,
          x = Math.sin(a) * R,
          z = Math.cos(a) * R - 44;
        add(i % 8 === 0 ? 'tall' : i % 4 === 1 ? 'small' : 'house', x, z, r() * TAU, 0.78 + r() * 0.42);
      }
    },
  };
  // road surfaces: one stretch of it at (x, z), the road running along z
  const ROADS = {
    slabs(q, w, len) {
      for (let z = -len / 2; z < len / 2; z += 16) q.box('road', 0, 0.02, z + 7, w, 0.24, 14.4);
      q.two(s => q.box('curb', s * (w / 2 + 0.5), 0.05, 0, 0.7, 0.42, len));
    },
    hexes(q, w, len) {
      for (let z = -len / 2, i = 0; z < len / 2; z += w * 0.8, i++) q.hex(i % 2 ? 'road' : 'curb', 0, 0.02, z + w * 0.4, w, 0.24, w * 0.78);
    },
    planks(q, w, len) {
      for (let z = -len / 2, i = 0; z < len / 2; z += 3.1, i++) q.box(i % 3 ? 'road' : 'curb', (i % 2) * 0.4 - 0.2, 0.04, z + 1.4, w, 0.26, 2.6);
      q.two(s => q.box('curb', s * (w / 2 - 0.4), 0.18, 0, 0.4, 0.2, len));
    },
    stones(q, w, len, r) {
      for (let z = -len / 2; z < len / 2; z += 4.6)
        for (let i = 0; i < 2; i++) q.disc(r() < 0.6 ? 'road' : 'curb', (i - 0.5) * w * 0.5 + (r() - 0.5) * 2, 0.02, z + 2 + (r() - 0.5) * 2, 3.4 + r() * 2, 0.24, 3.4 + r() * 2);
    },
    strip(q, w, len) {
      q.box('road', 0, 0.02, 0, w, 0.24, len);
      q.box('curb', 0, 0.06, 0, w * 0.22, 0.24, len);
    },
    checks(q, w, len) {
      const c = w / 3;
      for (let z = -len / 2, j = 0; z < len / 2; z += c, j++) for (let i = 0; i < 3; i++) q.box((i + j) % 2 ? 'road' : 'curb', (i - 1) * c, 0.02, z + c / 2, c, 0.24, c);
    },
  };

  /* ---------- ground beyond the town ---------- */
  const LANDS = {
    hills: (x, z) => 24 * Math.sin(x * 0.007) * Math.cos(z * 0.009) + 85 * Math.pow(Math.sin(x * 0.004 + 1) * Math.cos(z * 0.006), 2),
    dunes: (x, z) => {
      const a = Math.sin(x * 0.0085 + Math.sin(z * 0.003) * 2.2) * 0.5 + 0.5;
      return 46 * a * a + 9 * Math.sin(z * 0.013 + x * 0.004) + 34 * Math.pow(Math.sin(x * 0.0021 + z * 0.0027), 2);
    },
    // table mountains: flat tops, steep sides
    mesas: (x, z) => {
      const v = Math.sin(x * 0.0052 + 0.7) * Math.cos(z * 0.0047) + 0.45 * Math.sin((x + z) * 0.0079);
      return 118 * M.smooth(0.18, 0.34, v) + 62 * M.smooth(0.62, 0.74, v) + 5 * Math.sin(x * 0.02) * Math.cos(z * 0.018);
    },
    crags: (x, z) => {
      const a = 1 - Math.abs(Math.sin(x * 0.0061 + Math.sin(z * 0.0043) * 1.4)),
        b = 1 - Math.abs(Math.sin(z * 0.0073 + 1.7 + Math.sin(x * 0.005)));
      return 150 * a * a * b + 16 * Math.sin(x * 0.011) * Math.cos(z * 0.012);
    },
    plain: (x, z) => 7 * Math.sin(x * 0.005) * Math.cos(z * 0.0062),
    swell: (x, z) => 21 * Math.sin(x * 0.0061 + 0.4) + 19 * Math.cos(z * 0.0057 - 0.9),
  };

  class Settled extends K.Surface {
    constructor(game, def) {
      const w = WORLDS[def.id],
        named = game.universe.named(def.id);
      super(game, def, Object.assign({
        seed: hash(def.id) % 100000,
        edge: 2600,
        stablePhase: true,
        rulerName: def.trueName + '의 ' + w.t.title,
        areaLabel: (named ? def.roman.toUpperCase() : def.name) + ' / SURFACE',
        regionName: w.t.region,
        afterLabel: '왕이 없는 ' + w.t.region,
        rubble: w.pal.rubble || w.pal.wall,
        accent: w.pal.accent || w.pal.roof,
        spark: w.pal.lamp,
        lifeColor: w.folk.pals[0].cloth,
        scorch: '#1e1b1a',
        environment: w.env,
      }, w.config));
      this.w = w;
      this.pal = w.pal;
      this.turning = []; // [node, axis, speed]
      this.throne = w.throne || [0, -150];
      this.still = []; // what never moves or falls: baked into fixed batches once the world stands
      this.fixed = [];
      this.lay();
      this.initialize();
      this.bake();
    }
    // Streets, trees, rocks, far shores: drawn from arrays that are filled once, instead of being walked every frame.
    bake() {
      const eng = this.game.engine,
        made = new Map(),
        moving = new Set(this.turning.map(t => t[0])),
        FAR = { sphere: 'lowSphere', cylinder: 'lowCyl', cone: 'lowCone', dome: 'lowDome', disc: 'lowDisc', torus: 'haloRing', lowTorus: 'haloRing' };
      const add = (n, far, sector) => {
        if (n.geo) {
          const w = n.world,
            wide = Math.hypot(w[0], w[1], w[2]),
            geo = far ? ((far > 1 || wide < 9) && n.geo === 'lowSphere' ? 'tinySphere' : FAR[n.geo] || n.geo) : n.geo,
            glass = n.alpha < 0.995,
            shade = !far && !glass && n.type < 1.5 && w[13] > 1 && w[13] < 80 && !/disc|ring|torus/i.test(n.geo),
            key = geo + (glass ? '/a' : '') + (shade ? '/s' : '') + '/' + sector;
          let b = made.get(key);
          if (!b) {
            made.set(key, (b = eng.makeBatch(geo, { dynamic: false, transparent: glass, shadow: shade, capacity: 32 })));
            this.fixed.push(b);
          }
          const d = eng.growBatch(b, b.count + 1),
            o = b.count++ * 24;
          d.set(w, o);
          d.set([n.color[0], n.color[1], n.color[2], n.alpha, n.em, n.type, n.detail || 0, n.seed || 0], o + 16);
        }
        for (const c of n.children) add(c, far, sector);
      };
      for (const [n, far] of this.still) {
        if (moving.size && has(n, moving)) continue;
        n.update(null);
        add(n, far, far ? Math.floor((Math.atan2(n.p[0], n.p[2]) / TAU + 0.5) * 5) % 5 : '');
        this.root.remove(n);
      }
      this.still.length = 0;
      this.root.batches = (this.root.batches || []).concat(this.fixed);
      function has(n, set) {
        return set.has(n) || n.children.some(c => has(c, set));
      }
    }
    dispose() {
      if (this.disposed) return;
      const eng = this.game.engine,
        fixed = this.fixed;
      super.dispose();
      for (const b of fixed) eng.freeBatch(b);
    }
    // Where the hamlets stand is known before the ground is made: it is level there.
    lay() {
      const w = this.w,
        r = M.rand(hash(this.id + '/sites')),
        relief = LANDS[w.land.form] || LANDS.hills;
      const k = w.land.k ?? 1,
        near = w.land.near || 262,
        far = w.land.far || 600,
        base = w.land.base || 0;
      const turn = r() * TAU;
      this.sites = [];
      this.relief = (x, z) => {
        const d = Math.hypot(x, z),
          m = M.smooth(near, far, d);
        return m ? m * (relief(x, z) * k + base) : 0;
      };
      for (let i = 0; i < 7; i++) {
        const a = turn + (i / 7) * TAU + (r() - 0.5) * 0.42,
          R = 560 + ((i * 3) % 7) * 126 + r() * 90,
          x = Math.sin(a) * R,
          z = Math.cos(a) * R;
        this.sites.push({ x, z, y: w.land.isles ? w.land.isles : Math.max(w.land.floor ?? -1e9, this.relief(x, z)) });
      }
    }
    height(x, z) {
      let h = this.relief(x, z);
      for (const s of this.sites) {
        const dx = x - s.x,
          dz = z - s.z;
        if (dx > 175 || dx < -175 || dz > 175 || dz < -175) continue;
        h = s.y + (h - s.y) * M.smooth(80, 172, Math.hypot(dx, dz));
      }
      return h;
    }
    brush(node, b) {
      return new Brush(node, this.pal, b);
    }
    makeTerrain() {
      const w = this.w,
        L = w.land;
      this.terrain(this.pal.ground, 6200, 200, L.type ?? 8);
      const g = (this.ground = this.root.children[this.root.children.length - 1]);
      g.detail = L.detail || 0;
      g.em = L.em || 0;
      g.seed = L.seed || 3;
      const q = this.brush(this.root);
      if (L.water != null) {
        const n = q.box('water', 0, L.water - 0.5, 0, 6200, 1, 6200, { t: L.waterType ?? 7, d: L.waterMode || 0, a: L.waterA ?? 0.82, em: 0.05 });
        this.sea = n;
      }
      // a ring of something round the town: a moat, a river of fire
      if (L.moat) {
        const [r0, r1, detail, em] = L.moat;
        const name = this.id + '-moat';
        this.game.engine.addGeometry(name, annulus(r0, r1, 120));
        this.ownedGeometries.add(name);
        const [mx, mz] = L.moatAt || [0, -40];
        this.moat = mesh(this.root, name, [mx, 0.12, mz], [1, 1, 1], this.pal.moat || '#ffffff', { type: 28, detail, em });
      }
      for (const [x, y, z, R, c, ring] of w.sky || []) {
        const n = mesh(this.root, 'sphere', [x, y, z], [R, R, R], this.pal[c] || c, { em: 0.1 });
        if (ring) {
          const o = mesh(this.root, 'ring', [x, y, z], [R * 1.12, R * 1.12, R * 1.12], this.pal[ring] || ring, { type: 3, alpha: 0.5 });
          o.r = [0.62, 0.2, 0.5];
        }
      }
      if (w.air) this.weather(w.air);
    }
    // snow, ash, sparks, petals: [colour, how many, size, fall (below zero it rises), glow]
    weather([c, n, size, fall, em = 0]) {
      const r = M.rand(hash(this.id + '/air')),
        sky = group(this.root);
      this.still.push([sky, 0]);
      for (let i = 0; i < n; i++) {
        const y = fall > 0 ? 6 + r() * 100 : r() * 24 - 4,
          s = size * (0.6 + r() * 0.8);
        mesh(sky, 'tinySphere', [(r() - 0.5) * 560, y, (r() - 0.5) * 560 - 20], [s, s, s], this.pal[c] || c,
          { type: 30, detail: fall > 0 ? y + 4 : fall, seed: 1 + Math.floor(r() * 3) + r() * 0.98, alpha: 0.9, em });
      }
    }
    // one building of a kind, turned to face yaw; its size and details come from its own id
    raise(kind, id, x, z, yaw, f = 1) {
      const def = this.w.kinds[kind],
        r = M.rand(hash(this.id + id));
      const wide = (def.w[0] + r() * (def.w[1] - def.w[0])) * f,
        high = (def.h[0] + r() * (def.h[1] - def.h[0])) * f;
      const b = this.building(id, [x, this.height(x, z), z], wide, high, kind, def.hp || (kind === 'tall' ? 165 : kind === 'small' ? 46 : 92));
      const n = group(b.node);
      n.r[1] = yaw;
      const q = this.brush(n, b);
      def.make(q, wide, high, r, this);
      return this.finishBuilding(b);
    }
    makeCity() {
      const w = this.w,
        r = M.rand(hash(this.id + '/plan')),
        [tx, tz] = this.throne,
        half = (w.road?.[1] || 14) / 2;
      const taken = [],
        keep = w.clear || 46;
      let count = 0;
      const add = (kind, x, z, yaw, f) => {
        if (!w.kinds[kind]) kind = 'house';
        const W = w.kinds[kind].w[1] * f * 0.62;
        if (count >= (w.max || 92) || Math.hypot(x, z) > 292) return;
        if (Math.hypot(x - tx, z - tz) < keep + W) return;
        if (Math.abs(x) < half + 4 + W && z > tz) return;
        if (w.cross && Math.abs(z + 20) < half + 3 + W) return;
        for (const t of taken) if (Math.hypot(t[0] - x, t[1] - z) < t[2] + W + 2.5) return;
        taken.push([x, z, W]);
        this.raise(kind, 'a' + count++, x, z, yaw, f);
      };
      PLANS[w.plan](add, r);
      this.taken = taken;
      this.street(r, half * 2);
      this.hamlets();
      const free = pad => {
        for (let k = 0; k < 40; k++) {
          const x = (r() - 0.5) * 430,
            z = (r() - 0.5) * 420 - 30;
          if (Math.hypot(x - tx, z - tz) < keep || Math.abs(x) < half + pad) continue;
          if (!taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + pad)) return [x, z];
        }
        return null;
      };
      for (let i = 0; i < (w.props?.n || 24) && w.props; i++) {
        const p = free(4);
        if (p) this.prop([p[0], this.height(p[0], p[1]) + (w.props.lift || 0), p[1]], n => w.props.make(this.brush(n), r, i), w.props.radius || 2);
      }
      for (let i = 0; i < (w.deco?.n || 0); i++) {
        const p = free(w.deco.pad || 5);
        if (!p) continue;
        const q = this.brush(group(this.root, [p[0], this.height(p[0], p[1]), p[1]]));
        q.n.r[1] = r() * TAU;
        w.deco.make(q, r, i, this);
        this.still.push([q.n, 0]);
      }
    }
    street(r, wide) {
      const w = this.w,
        [tx, tz] = this.throne,
        q = this.brush(group(this.root));
      this.still.push([q.n, 0]);
      if (w.paint) w.paint(q, r, this);
      if (w.floor) q.disc('floor', w.floor[1] || 0, 0, w.floor[2] ?? -50, w.floor[0] * 2, 0.2, w.floor[0] * 2);
      q.disc('plaza', tx, 0.04, tz, (w.court || 38) * 2, 0.3, (w.court || 38) * 2);
      q.disc('curb', tx, 0, tz, (w.court || 38) * 2 + 3, 0.3, (w.court || 38) * 2 + 3);
      if (!w.road) return;
      const from = tz + (w.court || 38) - 2,
        to = 232,
        at = q.at(0, 0.06, (from + to) / 2);
      ROADS[w.road[0]](at, wide, to - from, r);
      if (w.cross) ROADS[w.road[0]](q.at(0, 0.03, -20, PI / 2), wide, 430, r);
      if (w.lamp) {
        const step = w.lamp.step || 27;
        for (let z = to - 12; z > from + 6; z -= step) for (const s of [-1, 1]) {
          const at = this.brush(group(this.root, [s * (wide / 2 + (w.lamp.out || 2.4)), 0, z]));
          at.n.r[1] = -s * PI / 2;
          w.lamp.make(at, r, this);
          this.still.push([at.n, 0]);
        }
      }
    }
    // the same people out in the country: a landmark, six houses round it, more beyond
    hamlets() {
      const w = this.w;
      this.sites.forEach((s, v) => {
        const r = M.rand(hash(this.id + '/v' + v)),
          total = 9 + Math.floor(r() * 6),
          q = this.brush(group(this.root, [s.x, s.y, s.z]));
        q.disc('plaza', 0, 0, 0, 30, 0.3, 30);
        this.still.push([q.n, 0]);
        for (let i = 0; i < total; i++) {
          const ring = i < 1 ? 0 : i < 7 ? 1 : 2,
            a = ((ring === 1 ? i - 1 : i - 7) / (ring === 1 ? 6 : Math.max(1, total - 7))) * TAU + v + (r() - 0.5) * 0.3,
            R = ring === 0 ? 0 : ring === 1 ? 28 + r() * 5 : 58 + r() * 9,
            x = s.x + Math.sin(a) * R,
            z = s.z + Math.cos(a) * R;
          this.raise(ring === 0 ? 'tall' : i % 4 === 3 ? 'small' : 'house', `v${v}-${i}`, x, z, ring ? face(x, z, s.x, s.z) : v, ring ? 0.8 + r() * 0.22 : 0.86);
        }
        this.villages.push({ x: s.x, z: s.z });
      });
    }
    makeRuler() {
      const [x, z] = this.throne,
        w = this.w,
        k = w.king,
        base = group(this.root, [x, this.height(x, z), z]),
        body = group(base);
      const q = new Brush(base, Object.assign({ mouth: '#4a2026', eye: '#17181c', white: '#f4f1e8', dark: '#2c2b30' }, w.folk.base, w.folk.pals[k.like || 0], this.pal, k.pal)),
        p = new Brush(body, q.pal),
        y = k.y || 24;
      const out = k.seat(q, p, this) || {};
      const head = group(base, [0, y, k.z || 0]);
      if (k.tilt) head.r = k.tilt.slice();
      kingHead(head, w, k.scale || 9);
      const halo = out.halo || group(base, [0, y, -6]);
      this.setupRuler(base, body, head, halo, y, k.hp || 430, k.radius || 9.5);
      // the crown and all are taken off with the head; what is left of the neck shows then
      if (this.ruler.captured && out.stump) out.stump.visible = true;
    }
    makeCreatures() {}
    residentSpec() {
      const w = this.w,
        house = w.kinds;
      return Object.assign({
        species: 'w' + this.id.slice(1),
        count: 500,
        maxR: 1560,
        villages: this.villages,
        seed: hash(this.id + '/folk') % 90000,
        center: [0, -46],
        radius: 226,
        minR: 20,
        road: { x: (w.road?.[1] || 14) / 2 + 2, z0: this.throne[1] + 30, z1: 205 },
        throne: this.throne.slice(),
        throneR: k(w),
        occupancy: b => (house[b.style]?.empty ? 0 : 3 + b.w * b.h * (b.style === 'tall' ? 0.05 : 0.09)),
      }, w.spec);
      function k(x) {
        return x.king.room || 19;
      }
    }
    makeScenery() {
      const far = this.w.far;
      if (!far) return;
      const r = M.rand(hash(this.id + '/far'));
      for (let i = 0; i < (far.n || 150); i++) {
        const a = r() * TAU,
          R = (far.from || 300) + Math.pow(r(), far.pow || 0.72) * ((far.to || 1650) - (far.from || 300)),
          x = Math.sin(a) * R,
          z = Math.cos(a) * R;
        if (this.sites.some(s => Math.hypot(s.x - x, s.z - z) < 96)) continue;
        const y = this.height(x, z);
        if (far.dry && this.w.land.water != null && y < this.w.land.water + 0.5) continue;
        const n = group(this.root, [x, y, z]);
        n.r[1] = r() * TAU;
        far.make(this.brush(n), r, i, this);
        this.still.push([n, R > 620 ? 2 : 1]);
      }
    }
    // what a kind of building does as it comes down: { burst: [radius, force], wave, emit: [n, colour, speed, life], note, noise }
    onCollapse(b) {
      const e = this.w.kinds[b.style]?.falls;
      if (!e) return;
      this.later(e.wait ?? 0.3, () => {
        const p = M.add(b.p, [0, b.h * (e.at ?? 0.5), 0]);
        if (e.wave) this.wave(p, this.pal[e.wave] || e.wave, (e.burst?.[0] || 40) * 1.9, 0.65);
        if (e.emit) this.emit(p, e.emit[0], this.pal[e.emit[1]] || e.emit[1], e.emit[2], e.emit[3] || 1.8, e.emit[4] !== false);
        if (e.burst) this.shock(p, e.burst[0], e.burst[1], { ruler: !!e.ruler });
        const [pan, gain] = this.residents.where(p),
          au = this.game.audio;
        if (gain < 0.03) return;
        for (const [f, d, v, wait = 0, bend = 1] of (typeof e.note === 'function' ? e.note(b, this) : e.note) || []) au.ping(f * (0.97 + this.idRoll(b.id, '/note') * 0.06), d, v * gain, { delay: wait, echo: 0.24, bend });
        if (e.boom) au.impact(e.boom * Math.min(1, gain * 1.6));
        if (e.noise) au.noiseHit(e.noise[0], e.noise[1] * gain, e.noise[2], null, e.noise[3] || 'lowpass', e.noise[4] || 90);
      });
    }
    updateWorld(dt) {
      for (const [n, axis, speed] of this.turning) n.r[axis] += speed * dt;
      this.w.tick?.(this, dt);
    }
  }
  function annulus(r0, r1, seg) {
    const p = [],
      n = [],
      idx = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * TAU;
      for (const r of [r0, r1]) {
        p.push(Math.sin(a) * r, 0, Math.cos(a) * r);
        n.push(0, 1, 0);
      }
      if (i < seg) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    return { p, n, idx };
  }

  /* ---------- a world is entered in the books ---------- */
  const rgb = h => M.hex(h).slice();
  K.settle = function (id, w) {
    const e = w.air0; // [sky top, horizon, cloud, fog, fog density, ambient, sun direction, sun strength, sky style, shadow height]
    const lot = n => ((hash('sky.' + id) >>> (n * 10)) & 1023) / 1023;
    w.env = Object.assign({
      skyTop: rgb(e[0]), skyHorizon: rgb(e[1]), skyCloud: rgb(e[2]), fog: rgb(e[3]), fogD: e[4], ambient: e[5], sun: e[6], sunK: e[7] ?? 1.15, skyStyle: e[8] ?? 1,
      shadowY: w.shadow ?? 0.27,
      look: w.look || [1.9, 1.06, 1.16],
      // its own piece of the clouds, how clear the sky is and how small the clouds are
      skyPuff: [3 + lot(0) * 60, 3 + lot(1) * 60, w.clear ?? 0.5 + lot(2) * 0.09, w.puffs ?? 1.5 + ((hash('puff.' + id) >>> 4) & 255) / 255],
    }, w.env);
    WORLDS[id] = w;
    w.t = K.SettledTools.T[id] || { title: '왕', region: '마을' };
    const def = K.UniverseCatalog.byId[id];
    // what the books say about it; its name and its people stay out of the atlas until somebody has looked
    K.SurfaceMeta[id] = { id, inhabited: true, settled: true, since: w.since || 1, species: 'w' + id.slice(1), rulerName: def.trueName + '의 ' + w.t.title, trophyNote: w.t.note, about: w.t.about };
    person(id, w);
    (K.SurfaceAtmospheres ||= {})[id] = w.env;
    K.TrophyModels[id + '-ruler'] = root => {
      const n = kingHead(root, w, (w.king.trophy || 1) * 1.95);
      n.p[1] = w.king.rest ?? -0.55;
      n.r[1] = PI;
      return n;
    };
    K.Planets[id] = Settled;
  };
  K.SettledTools = { TAU, PI, Brush, FRAMES, LANDS };
})((window.KO ||= {}));

// FILE: src/planets/settled/parts.js
/* Pieces that several worlds build with: roofs, posts, seats, bodies for rulers. */
(function (K) {
  'use strict';
  const { TAU, PI } = K.SettledTools;
  const S = (K.SettledTools.S = {
    // a ridge roof over w (x) by d (z), its eaves at height y, rise h
    gable(q, c, y, w, d, h, over = 1.12, t = 0.6, trim) {
      const run = (w * over) / 2,
        len = Math.hypot(run, h),
        a = Math.atan2(h, run);
      q.two(s => q.box(c, s * run * 0.5, y + h * 0.5, 0, len + 0.3, t, d * over, { r: [0, 0, -s * a] }));
      if (trim) q.box(trim, 0, y + h + 0.1, 0, 0.7, 0.7, d * over + 0.6);
    },
    // the wall that fills the end of a ridge roof
    end(q, c, y, w, d, h) {
      for (let i = 0; i < 3; i++) q.box(c, 0, y + h * (0.16 + i * 0.28), 0, w * (0.82 - i * 0.28), h * 0.3, d * 0.96);
    },
    posts(q, c, w, d, y0, h, t = 0.7) {
      for (const x of [-1, 1]) for (const z of [-1, 1]) q.lcyl(c, x * w * 0.5, y0 + h / 2, z * d * 0.5, t, h, t);
    },
    windows(q, c, y, w, z, n, sw, sh, em = 0.45) {
      for (let i = 0; i < n; i++) q.box(c, (i - (n - 1) / 2) * (w / n), y, z, sw, sh, 0.24, { g: 1, em });
    },
    door(q, c, w, h, z, c2) {
      if (c2) q.box(c2, 0, h * 0.52, z - 0.06, w + 0.8, h * 1.08, 0.3);
      q.box(c, 0, h / 2, z + 0.06, w, h, 0.3);
    },
    flag(q, pole, c, x, y, z, h, len = 3) {
      q.lcyl(pole, x, y + h / 2, z, 0.24, h, 0.24);
      q.box(c, x + len / 2, y + h - 0.9, z, len, 1.6, 0.12);
    },
    // steps under a throne
    dais(q, geo, a, b, R = 17, h = 3.6) {
      q[geo](a, 0, h * 0.33, 0, R * 2, h * 0.66, R * 2);
      q[geo](b, 0, h * 0.83, 0, R * 1.66, h * 0.36, R * 1.66);
    },
    // a body seated with its hands on the rests, facing +z; the neck ends near y = 20.5
    sit(p, robe, trim, skin, w = 1) {
      p.fru(robe, 0, 13, -0.6, 14 * w, 16, 10.6 * w);
      p.box(robe, 0, 7.2, 4, 11.6 * w, 4.6, 9.4);
      p.two(s => {
        p.tap(robe, s * 3.2 * w, 4.7, 8.2, 4.8 * w, 6.2, 4.4);
        p.box(trim, s * 3.2 * w, 1.9, 9.6, 3.8 * w, 1.5, 5);
        p.cyl(robe, s * 6.7 * w, 14.4, 0.2, 3, 9.6, 3, { r: [-0.32, 0, s * 0.3] });
        p.cyl(robe, s * 8 * w, 9.8, 4.6, 2.5, 7.4, 2.5, { r: [PI / 2 - 0.12, 0, 0] });
        p.sph(skin, s * 8 * w, 9.6, 8.8, 2.9, 2.5, 3.2);
      });
      p.cyl(trim, 0, 19.6, -0.4, 7.4 * w, 1.6, 6.4 * w);
      p.box(trim, 0, 13.4, 4.3 * w, 2.2, 10, 0.8, { r: [-0.2, 0, 0] });
    },
    // a body standing in a long robe, arms spread a little
    stand(p, robe, trim, skin, w = 1) {
      p.tap(robe, 0, 9, 0, 15 * w, 15, 13 * w);
      p.fru(robe, 0, 15.6, 0, 11 * w, 10, 9 * w);
      p.cyl(trim, 0, 2.6, 0, 15.4 * w, 1.4, 13.4 * w);
      p.cyl(trim, 0, 20, 0, 7.6 * w, 1.6, 6.8 * w);
      p.two(s => {
        p.cyl(robe, s * 7 * w, 14.4, 1, 3, 9.6, 3, { r: [-0.2, 0, s * 0.5] });
        p.sph(skin, s * 9.4 * w, 10.2, 2, 2.9, 2.9, 2.9);
      });
    },
    // a heap of a body: a belly, folded hands
    sprawl(p, robe, trim, skin, w = 1) {
      p.sph(robe, 0, 9.6, 0, 20 * w, 17, 17 * w);
      p.sph(skin, 0, 9, 3.2, 14.6 * w, 13, 12.6 * w);
      p.cyl(trim, 0, 18.4, -0.4, 9 * w, 2, 8 * w);
      p.two(s => {
        p.cyl(robe, s * 9 * w, 11.6, 3.6, 3.6, 9.6, 3.6, { r: [-0.95, 0, s * 0.42] });
        p.sph(skin, s * 6 * w, 8.8, 9.4, 3.6, 3, 3.6);
        p.sph(trim, s * 5.6 * w, 2.6, 8.4, 5.4, 3.8, 7.4);
      });
    },
    back(q, c, c2, w, h, z = -7) {
      q.box(c, 0, h / 2 + 3, z, w, h, 2.2);
      q.box(c2, 0, h / 2 + 3, z + 1.2, w * 0.72, h * 0.86, 0.5);
      q.two(s => q.box(c, s * w * 0.5, 7.4, 1.4, 2.4, 3, 14));
    },
    // two round eyes with a light in them, for a ruler's head. y, z of the eyeball's middle, x apart
    eyes(q, x, y, z, r, iris = 'eye', o = {}) {
      q.two(s => {
        q.sph('white', s * x, y, z, r, r, r * 0.7);
        q.sph(iris, s * x * (o.in ?? 0.96), y - (o.down || 0), z + r * 0.26, r * 0.52, r * 0.52, r * 0.3);
        q.lsph('#ffffff', s * x * (o.in ?? 0.96) + r * 0.12, y + r * 0.13 - (o.down || 0), z + r * 0.4, r * 0.15, r * 0.15, r * 0.08, { em: 0.6 });
        if (o.lid) q.dome(o.lid, s * x, y + r * 0.02, z, r * 1.12, r * 0.62, r * 0.86, { r: [o.tip ?? 0.25, 0, -s * (o.slant || 0)] });
      });
    },
  });
  // a string of n lamps from (x0,y0,z0) to (x1,y1,z1), hanging
  S.garland = (q, line, lamp, a, b, n, sag = 2, size = 0.8, em = 0.8) => {
    for (let i = 1; i < n; i++) {
      const t = i / n,
        y = a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * sag;
      q.lsph(lamp, a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t, size, size, size, { em });
    }
  };
})((window.KO ||= {}));

// FILE: src/planets/settled/voices.js
(function (K) {
  'use strict';
  Object.assign(K.Voices, {
    croak: { wave: 'square', f0: [92, 150], shift: 0.7, vib: 9, depth: 0.06, noise: 0.16, trem: 27, lp: 1900, gain: 1.05 },
    bright: { wave: 'triangle', f0: [330, 470], shift: 1.22, vib: 7, depth: 0.03, noise: 0.08, lp: 5200, gain: 1.15 },
    rough: { wave: 'sawtooth', f0: [130, 200], shift: 0.92, vib: 5, depth: 0.03, noise: 0.3, drive: 2.4, lp: 3000, gain: 0.85 },
    squeak: { wave: 'sine', f0: [560, 820], shift: 1.6, vib: 11, depth: 0.05, noise: 0.06, lp: 7200, gain: 0.8 },
    honk: { wave: 'sawtooth', f0: [180, 260], shift: 0.8, vib: 4, depth: 0.02, noise: 0.12, drive: 3, q: 10, lp: 2600, gain: 0.8 },
    buzz: { wave: 'sawtooth', f0: [170, 240], shift: 1.15, vib: 34, depth: 0.09, noise: 0.14, trem: 41, lp: 4200, gain: 0.85 },
    caw: { wave: 'sawtooth', f0: [300, 420], shift: 1.05, vib: 6, depth: 0.05, noise: 0.5, drive: 3.4, lp: 4600, gain: 0.72 },
    hollow: { wave: 'sine', f0: [150, 230], shift: 0.62, vib: 3.6, depth: 0.05, noise: 0.24, lp: 1700, gain: 1.35 },
    bell: { wave: 'sine', f0: [420, 600], shift: 1.3, vib: 5, depth: 0.012, noise: 0.02, glass: 2.76, q: 12, lp: 7600, gain: 0.85 },
    reed: { wave: 'square', f0: [240, 350], shift: 1.1, vib: 5.5, depth: 0.02, noise: 0.05, q: 9, lp: 3600, gain: 0.7 },
    grunt: { wave: 'sawtooth', f0: [78, 120], shift: 0.66, vib: 5, depth: 0.04, noise: 0.36, drive: 2, lp: 1700, gain: 1.15 },
    puff: { wave: 'triangle', f0: [210, 300], shift: 0.9, vib: 5, depth: 0.04, noise: 0.6, lp: 2800, gain: 1.05 },
    chirp: { wave: 'triangle', f0: [480, 700], shift: 1.45, vib: 15, depth: 0.09, noise: 0.05, lp: 6800, gain: 0.95 },
    click: { wave: 'square', f0: [200, 300], shift: 1.25, vib: 8, depth: 0.03, noise: 0.22, trem: 15, lp: 3900, gain: 0.8 },
    wail: { wave: 'sine', f0: [270, 390], shift: 0.86, vib: 4.4, depth: 0.09, noise: 0.18, lp: 3000, gain: 1.15 },
    glassy: { wave: 'sine', f0: [440, 640], shift: 1.5, vib: 8, depth: 0.025, noise: 0.04, glass: 3.4, q: 12, lp: 8000, gain: 0.8 },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/text.js
/* title: what the ruler is called. region: the kind of place. note: the plate under the head. about: the atlas, once known. */
(function (K) {
  'use strict';
  const T = (K.SettledTools.T = {});
  const say = (id, title, region, note, about) => (T[id] = { title, region, note, about: region + ' · ' + about });

  // seas
  say('p0037', '물지기 왕', '수상 마을', '메기수염이 전시대 밖까지 늘어져 있다.', '바다에 말뚝을 박고 그 위에 집을 지어 살고 있습니다.');
  say('p0070', '등대 왕', '등대 섬', '머리가 등대의 등실이다. 유리 안쪽이 아직 환하다.', '섬마다 등대를 세워 놓고 배를 기다리는 사람들이 삽니다.');
  say('p0108', '난파선 제독', '배 마을', '수염에 따개비가 붙어 있다. 한쪽 눈에는 안대를 찼다.', '모래밭에 올라앉은 난파선을 집으로 고쳐 쓰고 있습니다.');
  say('p0121', '소라 여왕', '조개 마을', '뒤통수에 소라 껍데기가 여섯 바퀴 감겨 있다.', '소라와 조개껍데기를 파내고 들어가 삽니다.');
  say('p0180', '산호 군주', '산호 도시', '뿔처럼 자란 산호 끝마다 불빛이 맺혀 있다.', '얕은 바다에 산호를 길러 도시를 만들었습니다.');
  say('p0300', '소금 대왕', '염전 마을', '밀짚모자 위에 소금 덩어리가 얹혀 있다. 수염도 소금이다.', '풍차로 바닷물을 퍼 올려 소금을 만듭니다.');
  say('p0343', '연못 대왕', '물레방아 마을', '머리에 쓴 연잎에 연꽃이 그대로 피어 있다.', '연못가에 개구리 얼굴을 한 사람들이 모여 삽니다.');
  say('p0348', '종지기 왕', '종탑 도시', '머리가 금빛 종이고, 옆면에 금이 가 있다.', '집집마다 지붕에 종을 달아 놓았습니다.');
  say('p0492', '고무오리 황제', '욕조 마을', '왕관 위에 비누 거품이 남아 있다.', '온 행성이 목욕물로 덮여 있고, 고무오리가 집입니다.');
  // deserts
  say('p0052', '대상 우두머리', '천막촌', '입술에 금고리를 두 개 꿰었다.', '색색의 천막을 치고 사는 낙타들의 장터입니다.');
  say('p0058', '계단탑 신왕', '계단탑 도시', '머리에 인 계단탑 꼭대기에 불이 켜져 있다.', '큰길 양쪽에 계단탑이 늘어서 있습니다.');
  say('p0133', '항아리 왕', '흙집 마을', '금이 간 항아리에 꽃이 일곱 송이 꽂혀 있다.', '항아리를 닮은 흙집에 항아리 얼굴을 한 사람들이 삽니다.');
  say('p0163', '긴 귀 여왕', '붉은 바위 마을', '긴 귀마다 금고리가 세 개씩 걸려 있다.', '바위를 깎아 만든 집에 귀가 긴 여우들이 삽니다.');
  say('p0290', '해시계 왕', '해시계 도시', '얼굴이 해시계다. 코 그림자가 시각을 가리킨다.', '탑 그림자로 시간을 재며 삽니다.');
  say('p0339', '뼈 군주', '뼈 마을', '눈구멍 안에 불빛이 남아 있다. 이마에는 금이 갔다.', '거대한 짐승의 뼈를 세워 집을 짓고 삽니다.');
  say('p0367', '바람개비 왕', '바람개비 도시', '모자에 단 바람개비의 날개가 여섯 장이다.', '지붕과 탑마다 바람개비가 돌고 있습니다.');
  say('p0414', '가시 여왕', '선인장 마을', '정수리에 꽃이 피어 있다. 가시는 하나도 빠지지 않았다.', '커다란 선인장 속을 파내고 들어가 삽니다.');
  say('p0479', '고인돌 왕', '고인돌 마을', '돌을 깎은 얼굴. 턱에 이끼가 수염처럼 자라 있다.', '큰 돌을 괴어 지붕을 얹고, 그 밑에 불을 피우고 삽니다.');
  // ice
  say('p0047', '난로 왕', '눈집 마을', '머리가 난로다. 문 안쪽에 아직 불이 있다.', '눈으로 지은 둥근 집마다 난로를 때고 있습니다.');
  say('p0072', '서리 여왕', '얼음 첨탑 도시', '얼음으로 된 머리카락이 녹지 않는다.', '얼음을 뾰족하게 깎아 세운 탑이 도시를 채우고 있습니다.');
  say('p0230', '온천 왕', '온천 마을', '접은 수건 위에 찻잔이 그대로 얹혀 있다.', '눈밭 한가운데 더운물이 솟는 곳에 카피바라들이 모여 삽니다.');
  say('p0236', '수염 왕', '통나무 마을', '수염 양옆에 구슬이 네 개씩 달려 있다.', '통나무로 층층이 지은 집에 불을 밝히고 삽니다.');
  say('p0304', '투구 왕', '얼음 성곽', '투구가 벗겨지지 않는다. 틈 안에서 두 눈이 빛난다.', '눈 덮인 성마다 갑옷을 입은 사람들이 살고 있습니다.');
  say('p0329', '등롱 여왕', '등롱 마을', '종이로 된 얼굴 안에 불이 켜져 있다.', '집도 사람도 속에 불을 켠 종이 등롱입니다.');
  say('p0461', '엄니 대장', '털집 마을', '굽은 엄니가 전시대 양옆으로 튀어나와 있다.', '엄니를 세우고 털가죽을 덮은 집에 매머드들이 삽니다.');
  say('p0507', '눈사람 왕', '눈사람 마을', '눈으로 된 머리인데 녹지 않았다. 코는 당근이다.', '눈사람들이 눈사람 모양의 집에 삽니다.');
  // lava
  say('p0075', '굴뚝 대왕', '굴뚝 도시', '모자가 굴뚝이다. 안쪽에 불씨가 남아 있다.', '벽돌 굴뚝이 늘어서 있고, 사람들 얼굴에는 그을음이 묻어 있습니다.');
  say('p0155', '철가면 왕', '쇠다리 도시', '리벳으로 조인 철가면. 틈마다 빛이 샌다.', '불바다 위에 쇠다리를 세우고 그 위에 도시를 올렸습니다.');
  say('p0169', '현무암 왕', '돌기둥 마을', '갈라진 틈에서 용암 빛이 난다.', '현무암 기둥을 집으로 쓰고, 사람들도 같은 돌로 되어 있습니다.');
  say('p0197', '유리 왕', '유리 공방촌', '불다 만 유리 방울을 입에 물고 있다.', '용암으로 유리를 녹여 집을 불어 만듭니다.');
  say('p0269', '불씨 왕', '불의 제단', '머리카락과 수염이 아직 타고 있다.', '집마다 지붕에 불을 피워 두고 꺼뜨리지 않습니다.');
  say('p0358', '북 왕', '북 마을', '머리가 북이다. 정수리에 북채가 일곱 개 꽂혀 있다.', '집이 모두 북이라, 무너지면 북소리가 납니다.');
  say('p0402', '거북 왕', '거북등 마을', '안경을 쓴 거북 머리. 수염이 목까지 내려온다.', '등딱지 지붕을 얹은 집에 등딱지를 진 사람들이 삽니다.');
  say('p0433', '거꾸로 왕', '매달린 마을', '거꾸로 매달려 있던 머리를 바로 세워 두었다.', '집을 땅에 짓지 않고 기둥에 매달아 놓고 삽니다.');
  say('p0440', '시계 왕', '톱니 도시', '얼굴이 시계다. 바늘은 10시 8분에 멈춰 있다.', '땅속의 열로 톱니를 돌립니다. 사람들 얼굴은 모두 시계입니다.');
  // spores
  say('p0078', '호박 왕', '호박집 마을', '속을 파낸 호박. 이빨 사이로 불빛이 보인다.', '속을 파낸 호박과 박에 들어가 삽니다.');
  say('p0093', '여왕벌', '벌집 도시', '왕관에 붉은 구슬이 일곱 개 달려 있다.', '육각형 방마다 꿀이 차 있습니다.');
  say('p0117', '꽃 여왕', '꽃봉오리 도시', '얼굴을 둘러싼 꽃잎이 서른 장이다.', '피지 않은 꽃봉오리 속을 집으로 씁니다.');
  say('p0202', '나방 여왕', '고치 마을', '깃털 같은 더듬이가 전시대 밖까지 뻗어 있다.', '기둥 사이에 매단 고치 안에서 삽니다.');
  say('p0224', '콩 대왕', '콩깍지 마을', '정수리에 돋은 떡잎이 시들지 않았다.', '콩깍지를 집으로 쓰는 콩들이 모여 삽니다.');
  say('p0257', '약장수 왕', '약병 거리', '모자에 꽂힌 약병 세 개가 깨지지 않았다.', '코르크로 막은 커다란 약병 안에서 삽니다.');
  say('p0370', '나무 할머니', '나무 위 마을', '그루터기 머리 위 둥지에 알이 남아 있다.', '나무줄기에 사다리를 놓고 그 위에 집을 올렸습니다.');
  say('p0427', '뿔 장군', '흙탑 도시', '뿔이 전시대 위로 솟아 있다. 끝에는 금을 씌웠다.', '흙을 쌓아 올린 탑 안에 풍뎅이들이 모여 삽니다.');
  // obsidian
  say('p0063', '전광판 왕', '간판 거리', '전원이 끊겼는데도 얼굴이 꺼지지 않는다.', '네온 간판이 온 거리를 덮고 있지만, 읽을 수 있는 글자는 없습니다.');
  say('p0102', '촛농 왕', '촛불 도시', '흘러내린 촛농이 눈을 반쯤 덮고 있다.', '집마다 심지가 타고 있고, 사람들도 조금씩 녹고 있습니다.');
  say('p0145', '묘지기 왕', '묘비 마을', '모자챙 밑에서 두 눈이 빛난다.', '묘비를 집으로 삼은 유령들이 삽니다.');
  say('p0223', '까마귀 여왕', '둥지 마을', '왕관에 박힌 보석은 모두 어디선가 물어 온 것이다.', '죽은 나무에 둥지를 틀고 반짝이는 것을 모으며 삽니다.');
  say('p0282', '체스판 왕', '체스판 도시', '얼굴 반쪽은 희고 반쪽은 검다.', '체스판 위에 서 있는 말들이 모두 집입니다.');
  say('p0391', '재봉사 여왕', '실패 거리', '단추 두 개가 눈이다. 서로 색이 다르다.', '실을 감은 커다란 실패에 헝겊 인형들이 들어가 삽니다.');
  say('p0394', '악장', '오르간 도시', '나팔 속에 얼굴이 있다. 입을 벌린 채로 멎었다.', '파이프가 달린 집들이 무너질 때 저마다 다른 음을 냅니다.');
  say('p0416', '정육면체 왕', '정육면체 도시', '눈이 하나뿐이다. 모서리는 하나도 닳지 않았다.', '집도 사람도 하늘에 뜬 것도 모두 정육면체입니다.');
  // crystal
  say('p0031', '정원사 왕', '온실 마을', '밀짚모자에 심은 꽃이 아직 살아 있다.', '화분 사람들이 유리 온실에서 채소를 기릅니다.');
  say('p0110', '사탕 왕', '사탕 마을', '포장지 양 끝이 비틀려 있다. 벗긴 자국은 없다.', '컵케이크 집과 막대사탕 탑이 늘어서 있습니다.');
  say('p0211', '세모 대왕', '세모 도시', '얼굴도 눈썹도 코도 세모다.', '세모난 집에 세모난 얼굴을 한 사람들이 삽니다.');
  say('p0228', '광부 왕', '수정 광산', '안전모에 달린 전등이 아직 켜져 있다.', '속이 빈 돌을 갈라, 그 안에 돋은 수정 사이에서 삽니다.');
  say('p0243', '별 여왕', '별 마을', '별 두 개가 겹친 얼굴. 스스로 빛을 낸다.', '지붕마다 별을 얹었고, 하늘에는 별이 매달려 있습니다.');
  say('p0275', '찻주전자 왕', '찻잔 마을', '주둥이가 앞으로 나와 있어 얼굴이 잘 보이지 않는다.', '김이 오르는 찻잔과 찻주전자를 집으로 씁니다.');
  say('p0315', '풍선 왕', '풍선 마을', '바람이 조금도 빠지지 않았다.', '집마다 커다란 풍선이 달려 있어, 모래주머니로 땅에 붙들어 두었습니다.');
  say('p0445', '사서 왕', '책더미 도시', '머리에 책을 네 권 얹고 안경을 썼다.', '책을 쌓고 엎어서 집을 지었습니다.');
  say('p0465', '대리석 왕', '흰 신전 도시', '갈라진 자리를 금으로 메웠다.', '대리석 신전 사이로 석상들이 걸어 다닙니다.');
})((window.KO ||= {}));

// FILE: src/planets/settled/ocean.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;

  /* ---------- p0037 · houses on legs over a warm, ankle-deep sea ---------- */
  settle('p0037', {
    pal: { ground: '#e3cc8f', water: '#ffffff', wall: '#c98545', wall2: '#a9662f', roof: '#e2482d', roof2: '#1f9a93', wood: '#7a4a26', road: '#cf9a5c', curb: '#8c5a30', plaza: '#c58f51',
      lamp: '#ffd978', rope: '#f0e4ba', sail: '#fbf4e2', accent: '#ffb52e', rubble: '#a9662f', dark: '#3b2a20' },
    air0: ['#1a78cf', '#bfeaff', '#ffffff', '#b9e2ef', 0.0008, 0.92, [-0.55, 0.78, 0.36], 1.3, 2],
    sky: [[-1500, 1150, -2300, 420, '#f6e3bf', 0], [980, 760, -2500, 190, '#e9b59a', 0]],
    land: { form: 'swell', base: -26, water: 0.42, isles: 1.5, near: 270, far: 520 },
    shadow: 0.48,
    plan: 'clusters',
    road: ['planks', 13],
    court: 34,
    kinds: {
      house: {
        w: [13, 17], h: [15, 19],
        make(q, w, h, r) {
          const up = h * 0.26, body = h * 0.36, c = r() < 0.5 ? 'wall' : 'wall2', roof = r() < 0.62 ? 'roof' : 'roof2';
          S.posts(q, 'wood', w * 0.86, w * 0.76, -1, up + 1.2, 0.9);
          q.box('curb', 0, up, 0, w * 1.02, 0.8, w * 0.98);
          q.box(c, 0, up + body / 2, -w * 0.06, w * 0.78, body, w * 0.68);
          S.end(q, c, up + body, w * 0.78, w * 0.66, h * 0.32);
          S.gable(q, roof, up + body - 0.3, w * 0.86, w * 0.8, h * 0.36, 1.12, 0.7, 'wood');
          S.door(q, 'dark', w * 0.2, body * 0.72, w * 0.29, 'wood');
          q.two(s => q.box('lamp', s * w * 0.25, up + body * 0.56, w * 0.285, w * 0.13, body * 0.34, 0.3, { g: 1 }));
          for (let i = 0; i < 4; i++) q.box('wood', w * 0.36, up * (0.1 + i * 0.26), w * 0.52 + 0.3, 2.4, 0.3, 0.5);
          q.box(r() < 0.5 ? 'sail' : 'accent', -w * 0.36, up + body * 0.55, w * 0.46, w * 0.24, body * 0.5, 0.12);
        },
      },
      tall: {
        w: [11, 13], h: [30, 40], hp: 120,
        make(q, w, h) {
          S.posts(q, 'wood', w * 0.66, w * 0.66, -1, h * 0.76, 0.9);
          for (let i = 0; i < 3; i++) {
            const y = h * (0.24 + i * 0.22), f = 1 - i * 0.13;
            q.box('curb', 0, y, 0, w * f, 0.7, w * f);
            q.two(s => q.box('rope', s * w * f * 0.48, y + 1.7, 0, 0.18, 0.18, w * f));
            for (let k = -1; k <= 1; k++) q.sph(k ? '#e8a08a' : '#9fc4cf', k * w * 0.22, y - 1.5, w * f * 0.4, 0.7, 2.4, 0.5);
          }
          q.cone('roof', 0, h * 0.86, 0, w * 1.16, h * 0.18, w * 1.16);
          q.sph('lamp', 0, h * 0.74, 0, 2.6, 2.6, 2.6, { g: 1, em: 0.9 });
          S.flag(q, 'wood', 'accent', 0, h * 0.94, 0, h * 0.14, 4);
        },
      },
      small: {
        w: [8, 10], h: [11, 13], empty: true,
        make(q, w, h, r) {
          q.sph('wood', 0, 0.9, 0, w * 0.52, 3.2, w * 1.24);
          q.box('wall', 0, 1.9, 0, w * 0.4, 0.5, w * 0.9);
          q.lcyl('wood', 0, h * 0.5, w * 0.08, 0.36, h, 0.36);
          q.box(r() < 0.5 ? 'sail' : 'accent', 0.2, h * 0.58, -w * 0.18, 0.14, h * 0.58, w * 0.56, { r: [0.12, 0, 0] });
          q.box('roof', 0.2, h * 0.36, w * 0.36, 0.14, h * 0.34, w * 0.4, { r: [-0.2, 0, 0] });
        },
      },
    },
    lamp: { step: 24, make(q) { q.lcyl('wood', 0, 3.4, 0, 0.3, 7, 0.3); q.box('wood', 0, 6.7, 0.9, 0.24, 0.24, 2); q.lsph('lamp', 0, 5.8, 1.7, 1.2, 1.5, 1.2, { em: 0.9 }); } },
    props: { n: 26, radius: 1.7, make(q, r, i) { if (i % 3) { q.cyl('wall2', 0, 1.1, 0, 2.2, 2.2, 2.2); q.ltor('dark', 0, 1.5, 0, 1.6, 1.6, 1.6); } else { q.lsph('accent', 0, 0.9, 0, 2, 1.8, 2); q.ltor('sail', 0, 0.9, 0, 1.45, 2, 1.45); } } },
    deco: { n: 26, make(q, r) { for (let i = 0; i < 5; i++) q.lcone('#6fae4a', (r() - 0.5) * 3, 2, (r() - 0.5) * 3, 0.5, 4 + r() * 3, 0.5, { r: [(r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4] }); } },
    far: { n: 120, from: 330, make(q, r, i) {
      if (i % 3) { const h = 14 + r() * 16; q.tap('#8a6f45', 0, h / 2 - 2, 0, 1.8, h + 4, 1.8, { r: [0.12, 0, 0] }); for (let k = 0; k < 6; k++) q.fea('#3f9a4a', Math.sin(k * 1.05) * 4.4, h - 0.6, Math.cos(k * 1.05) * 4.4 + h * 0.06, 2.2, 0.5, 9, { r: [0.42, k * 1.05, 0] }); }
      else { const h = 10 + r() * 26; q.hex('#b99a68', 0, h * 0.3 - 4, 0, 18 + r() * 14, h, 16 + r() * 12); q.lsph('#6cae58', 0, h * 0.8 - 4, 0, 17, 7, 15); }
    } },
    folk: {
      frame: 'stout', w: 0.92, top: 0.9, voice: 'croak', cap: '#26433c',
      base: { pants: '#7a4a26' },
      pals: [
        { skin: '#6fa8bd', cloth: '#e2482d', trim: '#ffd978' }, { skin: '#e79a86', cloth: '#1f9a93', trim: '#fbf4e2' }, { skin: '#8fbf7f', cloth: '#f0a21f', trim: '#7a2f55' },
        { skin: '#d9c06a', cloth: '#3568c4', trim: '#fbf4e2' }, { skin: '#9a8fce', cloth: '#fbf4e2', trim: '#e2482d' },
      ],
      head: [
        ['sph', 'skin', 0, 0.36, 0.06, 1.12, 0.8, 1.1],
        ['fea', 'cloth', 0, 0.82, -0.12, 0.12, 0.66, 0.8, { r: [-0.35, 0, 0] }],
        ['sph', 'white', 0.42, 0.52, 0.34, 0.3, 0.32, 0.26], ['sph', 'white', -0.42, 0.52, 0.34, 0.3, 0.32, 0.26],
        ['tiny', 'eye', 0.48, 0.52, 0.46, 0.15, 0.18, 0.12, { l: 1 }], ['tiny', 'eye', -0.48, 0.52, 0.46, 0.15, 0.18, 0.12, { l: 1 }],
        ['sph', 'mouth', 0, 0.18, 0.5, 0.56, 0.12, 0.2, { m: 3 }],
        ['cyl', 'skin', 0.52, 0.12, 0.5, 0.06, 0.6, 0.06, { r: [0.5, 0, 1], l: 1 }], ['cyl', 'skin', -0.52, 0.12, 0.5, 0.06, 0.6, 0.06, { r: [0.5, 0, -1], l: 1 }],
      ],
    },
    king: {
      y: 21.5, scale: 10, trophy: 0.78, rest: -0.4, pal: { skin: '#4f8fa8', cloth: '#ffb52e' },
      head(q) {
        q.two(s => { q.cyl('skin', s * 0.72, 0.06, 0.52, 0.07, 1.1, 0.07, { r: [0.5, 0, s * 1.1] }); q.cyl('skin', s * 0.4, -0.12, 0.62, 0.06, 0.7, 0.06, { r: [0.4, 0, s * 0.5] }); q.lsph('#ffffff', s * 0.5, 0.57, 0.505, 0.05, 0.05, 0.04, { em: 0.7 }); });
        for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.36; q.cyl(i % 2 ? '#a8c65a' : '#7fa03c', Math.sin(a) * 0.4, 0.98, -0.1 + Math.cos(a) * 0.12, 0.07, 0.72, 0.07, { r: [0, 0, -a * 0.8] }); q.sph('#8a5a30', Math.sin(a) * 0.64, 1.32 - Math.abs(a) * 0.16, -0.1 + Math.cos(a) * 0.12, 0.12, 0.3, 0.12, { r: [0, 0, -a * 0.8] }); }
        q.tor('rope', 0, 0.7, 0.02, 0.6, 0.9, 0.58);
      },
      seat(q, p) {
        q.cyl('wood', 0, 2.6, 0, 33, 5.2, 33); q.cyl('water', 0, 5.0, 0, 30.6, 0.6, 30.6, { t: 7, d: 0 });
        q.tor('rope', 0, 1.4, 0, 23.4, 12, 23.4); q.tor('rope', 0, 4.2, 0, 23.4, 12, 23.4);
        for (const [x, z] of [[-17, -13], [17, -13], [-17, 13], [17, 13]]) q.cyl('wood', x, 17, z, 1.4, 34, 1.4);
        S.gable(q, 'roof', 33, 38, 30, 11, 1.12, 1, 'accent');
        S.garland(q, 'rope', 'lamp', [-17, 32, 13], [17, 32, 13], 9, 5, 1.5);
        S.sprawl(p, 'wall', 'accent', 'skin', 0.92);
      },
    },
  });

  /* ---------- p0070 · an island of lighthouses ---------- */
  settle('p0070', {
    pal: { ground: '#87b36b', water: '#d7e9ff', wall: '#f7f4ec', wall2: '#e9e3d4', roof: '#d6333a', roof2: '#2b4c86', wood: '#8d6b4b', road: '#d8d2c0', curb: '#a9a595', plaza: '#e6e0cf', lamp: '#fff0b0', accent: '#d6333a', dark: '#26364f', rubble: '#cfc9ba', rock: '#7c817c' },
    air0: ['#2f8fd6', '#d5f0f4', '#ffffff', '#cbe6ea', 0.0009, 0.9, [-0.86, 0.5, 0.3], 1.34, 2],
    sky: [[1500, 420, -2200, 260, '#fff2cf', 0]],
    land: { form: 'swell', k: 0.9, base: -34, water: -2.4, isles: 2.4, near: 268, far: 460 },
    plan: 'rows',
    road: ['stones', 13],
    kinds: {
      house: {
        w: [13, 17], h: [11, 14],
        make(q, w, h, r) {
          const c = r() < 0.75 ? 'roof' : 'roof2';
          q.box('wall', 0, h * 0.26, 0, w * 0.96, h * 0.52, w * 0.66);
          q.box('rock', 0, 0.5, 0, w, 1.2, w * 0.7);
          S.end(q, 'wall', h * 0.52, w * 0.9, w * 0.6, h * 0.4);
          S.gable(q, c, h * 0.5, w * 0.98, w * 0.68, h * 0.46, 1.1, 0.7);
          q.box('wall2', w * 0.3, h * 0.94, 0, 1.8, h * 0.34, 1.8); q.box(c, w * 0.3, h * 1.12, 0, 2.3, 0.5, 2.3);
          S.door(q, 'roof2', w * 0.15, h * 0.34, w * 0.33);
          q.two(s => { q.box('lamp', s * w * 0.29, h * 0.28, w * 0.335, w * 0.13, h * 0.18, 0.3, { g: 1 }); q.two(t => q.box('roof2', s * w * 0.29 + t * w * 0.1, h * 0.28, w * 0.345, w * 0.05, h * 0.2, 0.3)); });
        },
      },
      tall: {
        w: [12, 14], h: [44, 58], hp: 180,
        make(q, w, h, r, sf) {
          q.cyl('rock', 0, 1.4, 0, w * 1.1, 3.4, w * 1.1);
          const n = 6;
          for (let i = 0; i < n; i++) { const f = 0.86 - i * 0.062; q.tap(i % 2 ? 'roof' : 'wall', 0, h * (0.1 + i * 0.125), 0, w * f, h * 0.128, w * f); }
          q.cyl('dark', 0, h * 0.8, 0, w * 0.82, 0.9, w * 0.82); q.tor('dark', 0, h * 0.835, 0, w * 0.55, w * 0.4, w * 0.55);
          q.cyl('lamp', 0, h * 0.865, 0, w * 0.4, h * 0.11, w * 0.4, { g: 1, em: 1 });
          q.around(6, w * 0.24, (x, z) => q.lcyl('dark', x, h * 0.865, z, 0.3, h * 0.11, 0.3));
          q.cone('roof', 0, h * 0.95, 0, w * 0.62, h * 0.08, w * 0.62); q.lsph('dark', 0, h, 0, 1.1, 1.1, 1.1);
          // the light turns
          const beam = q.at(0, h * 0.865, 0, r() * TAU);
          q.two(s => beam.fru('lamp', 0, 0, s * w * 1.5, w * 0.85, w * 2.7, w * 0.85, { r: [s * PI / 2, 0, 0], a: 0.13, em: 0.6, t: 1 }));
          sf.turning.push([beam.n, 1, 0.7]);
          S.door(q, 'roof2', w * 0.22, h * 0.09, w * 0.44);
        },
      },
      small: {
        w: [8, 10], h: [7, 9], hp: 40, empty: true,
        make(q, w, h) {
          q.cyl('rock', 0, h * 0.17, 0, w * 0.7, h * 0.34, w * 0.7); q.cyl('dark', 0, h * 0.345, 0, w * 0.52, 0.2, w * 0.52);
          q.two(s => q.lcyl('wood', s * w * 0.32, h * 0.5, 0, 0.5, h * 0.7, 0.5)); q.cyl('wood', 0, h * 0.72, 0, 1.1, w * 0.62, 1.1, { r: [0, 0, PI / 2] });
          S.gable(q, 'roof', h * 0.8, w * 0.66, w * 0.5, h * 0.24, 1.1, 0.4);
        },
      },
    },
    lamp: { step: 26, make(q) { q.lcyl('dark', 0, 3, 0, 0.4, 6, 0.4); q.box('lamp', 0, 6.4, 0, 1.2, 1.6, 1.2, { em: 0.8 }); q.lcone('dark', 0, 7.6, 0, 1.9, 1, 1.9); } },
    props: { n: 26, radius: 1.8, make(q, r, i) { if (i % 2) { q.ltor('accent', 0, 1.2, 0, 2.5, 3.6, 2.5, { r: [PI / 2, 0, 0] }); q.box('wall', 0, 1.2, 0, 0.6, 3.9, 0.7); } else { q.box('wood', 0, 1, 0, 2.6, 2, 2); q.box('wall2', 0, 2.05, 0, 2.7, 0.2, 2.1); } } },
    deco: { n: 34, make(q, r) { q.lsph('#5f9a4c', 0, 0.8, 0, 3 + r() * 2, 2.4, 3 + r() * 2); for (let i = 0; i < 3; i++) q.tiny(r() < 0.5 ? '#ffffff' : '#ffc53d', (r() - 0.5) * 3, 2, (r() - 0.5) * 3, 0.7, 0.7, 0.7); } },
    far: { n: 120, from: 270, pow: 0.9, make(q, r, i, s) {
      const h = 8 + r() * 26; q.hex('rock', 0, h * 0.34, 0, 14 + r() * 14, h, 12 + r() * 14, { r: [(r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.24] }); q.hex('#969b95', 5, h * 0.12, 6, 9, h * 0.6, 8);
      if (i % 5 === 0) for (let k = 0; k < 4; k++) q.box('wall', (r() - 0.5) * 60, h + 16 + r() * 30, (r() - 0.5) * 60, 3.4, 0.24, 0.9, { r: [0, r() * 6, 0.24] });
    } },
    folk: {
      frame: 'coat', w: 0.9, top: 1.15, voice: 'bright',
      base: { dark: '#26364f', skin: '#f3c9a2' },
      pals: [{ cloth: '#ffcb1f', trim: '#26364f', glass: '#fff0b0' }, { cloth: '#ffcb1f', trim: '#26364f', glass: '#ffd1a6' }, { cloth: '#d6333a', trim: '#f7f4ec', glass: '#fff0b0' }, { cloth: '#2b4c86', trim: '#ffcb1f', glass: '#e3f4ff' }],
      head: [
        ['cyl', 'dark', 0, 0.12, 0, 0.66, 0.2, 0.66],
        ['sph', 'glass', 0, 0.56, 0, 0.84, 0.92, 0.84, { em: 0.55 }],
        ['cone', 'cloth', 0, 1.1, 0, 1.06, 0.5, 1.06], ['cyl', 'cloth', 0, 0.9, 0, 1.2, 0.1, 1.2, { l: 1 }],
        ['tiny', 'eye', 0.17, 0.6, 0.4, 0.12, 0.2, 0.08], ['tiny', 'eye', -0.17, 0.6, 0.4, 0.12, 0.2, 0.08],
        ['tiny', 'mouth', 0, 0.34, 0.39, 0.2, 0.09, 0.08, { m: 3.4, l: 1 }],
      ],
    },
    king: {
      // his body is the tower
      y: 34, scale: 11.5, trophy: 0.9, rest: -0.5, radius: 10, bald: false, room: 17,
      pal: { cloth: '#d6333a', glass: '#fff3bd' },
      head(q) {
        q.tor('dark', 0, 0.2, 0, 0.64, 1, 0.64); q.around(8, 0.44, (x, z) => q.cyl('dark', x, 0.56, z, 0.04, 0.76, 0.04));
        q.two(s => { q.sph('white', s * 0.19, 0.62, 0.4, 0.26, 0.3, 0.14); q.sph('eye', s * 0.17, 0.6, 0.47, 0.13, 0.15, 0.08); q.box('dark', s * 0.2, 0.83, 0.42, 0.3, 0.06, 0.1, { r: [0, 0, s * 0.3] }); });
        q.sph('white', 0, 0.36, 0.42, 0.52, 0.16, 0.12); q.two(s => q.cone('white', s * 0.34, 0.3, 0.4, 0.14, 0.36, 0.1, { r: [0, 0, s * 2] }));
        q.sph('dark', 0, 1.4, 0, 0.14, 0.14, 0.14); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; q.cone('lamp', Math.sin(a) * 0.52, 1.1, Math.cos(a) * 0.52, 0.1, 0.36, 0.1); }
      },
      seat(q, p) {
        q.hex('rock', 0, 1.8, 0, 38, 3.8, 36); q.hex('rock', 6, 3, 7, 18, 4, 16);
        for (let i = 0; i < 5; i++) { const f = 17 - i * 1.7; p.tap(i % 2 ? 'roof' : 'wall', 0, 6 + i * 5.6, 0, f, 5.7, f * 0.98); }
        p.cyl('dark', 0, 33, 0, 14.6, 1.2, 14.6);
        p.two(s => { p.cyl('wall', s * 10, 20, 2, 3.2, 12, 3.2, { r: [-0.3, 0, s * 0.72] }); p.sph('roof2', s * 14.6, 15.6, 3.6, 3.8, 3.8, 3.8); });
        S.door(p, 'roof2', 4, 6.4, 8.6);
        p.at(-15.6, 9, 5).box('wood', 0, 5, 0, 0.8, 22, 0.8); p.box('lamp', -15.6, 26.4, 5, 3, 3.8, 3, { em: 0.9 }); p.cone('dark', -15.6, 29.4, 5, 4.4, 2.4, 4.4);
      },
    },
  });

  /* ---------- p0108 · a town of ships that ran aground ---------- */
  settle('p0108', {
    pal: { ground: '#dfcfa2', water: '#d3fff2', wall: '#8a4b2a', wall2: '#2f5f6e', roof: '#5c3320', wood: '#a86d3c', road: '#b98952', curb: '#6f4a2c', plaza: '#a87a48', lamp: '#ffcf6b', sail: '#f3e9cf', sail2: '#c23b34', accent: '#e0b23a', dark: '#2a2422', rubble: '#6f4a2c', rope: '#e4d5a6' },
    air0: ['#2384cf', '#d9f1ee', '#ffffff', '#cfe6df', 0.00085, 0.9, [0.62, 0.62, 0.48], 1.3, 2],
    sky: [[-1300, 900, -2300, 330, '#c9d6de', '#dfe7ea']],
    land: { form: 'swell', base: -30, water: -0.9, isles: 1.8, near: 266, far: 470 },
    plan: 'scatter',
    road: ['planks', 15],
    kinds: {
      house: {
        w: [16, 20], h: [13, 16],
        make(q, w, h, r) {
          // a hull turned over: the keel is the ridge
          const c = r() < 0.6 ? 'wall' : r() < 0.5 ? 'wall2' : 'sail2';
          q.dome(c, 0, 0, 0, w * 0.8, h * 1.55, w * 1.16);
          q.box('roof', 0, h * 0.78, 0, 0.9, 1.4, w * 0.92);
          for (let i = -2; i <= 2; i++) q.halo('wood', 0, 0, i * w * 0.18, w * (0.56 - Math.abs(i) * 0.05), 5, h * (1.09 - Math.abs(i) * 0.1), { r: [PI / 2, 0, 0] });
          q.box('wood', 0, h * 0.26, w * 0.47, w * 0.36, h * 0.56, 2);
          S.door(q, 'dark', w * 0.18, h * 0.36, w * 0.54);
          q.cyl('lamp', 0, h * 0.52, w * 0.54, 2, 0.4, 2, { r: [PI / 2, 0, 0], g: 1 });
          q.two(s => q.cyl('lamp', s * w * 0.375, h * 0.28, 0, 2, 0.5, 2, { r: [0, 0, PI / 2], g: 1 }));
        },
      },
      tall: {
        w: [18, 21], h: [40, 50], hp: 190,
        make(q, w, h, r) {
          // a whole ship, leaning on its props
          const c = r() < 0.5 ? 'wall' : 'wall2';
          q.sph(c, 0, 5.4, 0, w * 0.62, 14, w * 1.5); q.box(c, 0, 10.4, 0, w * 0.6, 4, w * 1.1); q.box('wood', 0, 12.5, 0, w * 0.54, 0.7, w * 1.06);
          q.box('wood', 0, 15.6, -w * 0.4, w * 0.5, 6, w * 0.28); S.windows(q, 'lamp', 15.6, w * 0.46, -w * 0.25, 3, 1.5, 1.8);
          q.two(s => q.box('curb', s * w * 0.42, 3.8, 0, 0.9, 10, 0.9, { r: [0, 0, s * 0.5] }));
          for (const [z, k] of [[-w * 0.12, 1], [w * 0.34, 0.82]]) {
            q.lcyl('curb', 0, 12 + h * 0.36 * k, z, 0.8, h * 0.72 * k, 0.8);
            q.box(r() < 0.6 ? 'sail' : 'sail2', 0, 13 + h * 0.4 * k, z + 1, w * 0.86 * k, h * 0.36 * k, 0.24, { r: [0.1, 0, 0] });
            q.box('curb', 0, 13 + h * 0.59 * k, z + 0.6, w * 0.92 * k, 0.5, 0.5);
          }
          q.lcyl('curb', 0, 14.6, w * 0.86, 0.6, w * 0.6, 0.6, { r: [1.1, 0, 0] });
          S.flag(q, 'curb', 'accent', 0, h * 0.84, -w * 0.12, h * 0.12, 4.4);
        },
      },
      small: {
        w: [8, 10], h: [8, 10], hp: 42,
        make(q, w, h, r) {
          q.cyl('wood', 0, h * 0.3, 0, w * 0.66, h * 0.6, w * 0.66); for (const y of [0.12, 0.48]) q.tor('dark', 0, h * y, 0, w * 0.48, w * 0.4, w * 0.48);
          q.cone(r() < 0.5 ? 'sail' : 'sail2', 0, h * 0.8, 0, w * 1.02, h * 0.42, w * 1.02); S.door(q, 'dark', w * 0.2, h * 0.36, w * 0.32); q.box('lamp', 0, h * 0.48, w * 0.34, 1, 0.8, 0.3, { g: 1 });
        },
      },
    },
    lamp: { step: 30, out: 3.2, make(q, r) { q.lcyl('curb', 0, 4.6, 0, 0.5, 9.2, 0.5, { r: [0, 0, (r() - 0.5) * 0.2] }); q.box('sail2', 0.2, 7.2, 1.4, 0.12, 2.4, 2.6); q.box('lamp', 0, 5, 0.9, 0.9, 1.3, 0.9, { em: 0.9 }); } },
    props: { n: 28, radius: 1.9, make(q, r, i) { if (i % 3 === 0) { q.lcyl('dark', 0, 1.4, 0, 0.5, 3, 0.5); q.halo('dark', 0, 0.4, 0, 1.8, 3, 1.8, { r: [PI / 2, 0, 0] }); q.box('dark', 0, 2.6, 0, 1.9, 0.4, 0.4); } else { q.cyl('wood', 0, 1.3, 0, 2, 2.6, 2); q.ltor('dark', 0, 0.8, 0, 1.44, 1.4, 1.44); q.ltor('dark', 0, 1.9, 0, 1.44, 1.4, 1.44); } } },
    deco: { n: 24, make(q, r) { q.tap('#7d6a4c', 0, 5, 0, 1.2, 10, 1.2, { r: [0.14, 0, 0] }); for (let k = 0; k < 6; k++) q.fea('#3e944f', Math.sin(k * 1.05) * 3.2, 9.6, Math.cos(k * 1.05) * 3.2 + 1.4, 1.6, 0.4, 6.6, { r: [0.42, k * 1.05, 0] }); } },
    far: { n: 110, from: 300, make(q, r, i) {
      if (i % 4 === 0) { const w = 16 + r() * 12; q.sph('roof', 0, 2, 0, w * 0.6, 12, w * 1.5, { r: [0, 0, 0.5] }); q.lcyl('curb', 6, 12, 0, 0.8, 30, 0.8, { r: [0.1, 0, -0.5] }); }
      else { const h = 12 + r() * 40; q.hex('#b8a478', 0, h * 0.3, 0, 13 + r() * 14, h, 13 + r() * 10); q.hex('#c9b78d', 3, h * 0.66, 2, 11, h * 0.5, 9); }
    } },
    folk: {
      frame: 'slim', w: 1.08, h: 0.86, top: 1.0, voice: 'rough',
      base: { dark: '#2a2422', pants: '#3e4a55' },
      pals: [{ skin: '#d98f5f', cloth: '#f3e9cf', trim: '#c23b34', cap: '#c23b34' }, { skin: '#8c5a3a', cloth: '#2f5f6e', trim: '#e0b23a', cap: '#e0b23a' }, { skin: '#c97a68', cloth: '#c23b34', trim: '#2a2422', cap: '#2f5f6e' }, { skin: '#e0b48a', cloth: '#e0b23a', trim: '#8a4b2a', cap: '#f3e9cf' }],
      head: [
        ['sph', 'skin', 0, 0.42, 0, 0.8, 0.86, 0.78],
        ['dome', 'cap', 0, 0.55, -0.02, 0.92, 0.84, 0.9], ['cone', 'cap', 0.36, 0.44, -0.36, 0.22, 0.66, 0.2, { r: [0.5, 0, -2.5], l: 1 }],
        ['sph', 'white', 0.17, 0.46, 0.33, 0.24, 0.26, 0.14], ['tiny', 'eye', 0.18, 0.45, 0.4, 0.12, 0.13, 0.08, { l: 1 }],
        ['box', 'dark', -0.18, 0.47, 0.37, 0.28, 0.24, 0.08], ['box', 'dark', 0, 0.6, 0.35, 0.8, 0.05, 0.12, { r: [0, 0, 0.18], l: 1 }],
        ['sph', 'skin', 0, 0.32, 0.42, 0.16, 0.2, 0.22, { l: 1 }], ['box', 'mouth', 0, 0.16, 0.36, 0.3, 0.07, 0.08, { m: 3.6 }],
      ],
    },
    king: {
      y: 23, scale: 10, trophy: 0.92, pal: { skin: '#b4694c', cap: '#24406b', cloth: '#24406b' },
      head(q) {
        q.sph('cap', 0, 1.0, 0.02, 1.62, 0.6, 0.56); q.sph('accent', 0, 1.02, -0.02, 1.7, 0.5, 0.5); q.sph('cap', 0, 1.08, 0, 1.5, 0.62, 0.62); q.cyl('accent', 0, 1.06, 0.29, 0.26, 0.08, 0.26, { r: [PI / 2, 0, 0], em: 0.2 });
        for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.27; q.cone(i % 2 ? '#e8e4d8' : '#cfd8d3', Math.sin(a) * 0.42, 0.02 - Math.cos(a) * 0.1, 0.24 + Math.cos(a) * 0.12, 0.2, 0.62 + (4 - Math.abs(i - 4)) * 0.1, 0.2, { r: [PI, 0, a * 0.5] }); }
        for (const [x, y, z] of [[0.3, -0.1, 0.42], [-0.24, -0.24, 0.42], [0.06, -0.36, 0.42], [-0.4, 0.02, 0.36]]) q.cone('#8fa3a0', x, y, z, 0.15, 0.13, 0.15, { r: [PI / 2, 0, 0] });
        q.lsph('#ffffff', 0.2, 0.49, 0.44, 0.04, 0.04, 0.03, { em: 0.7 }); q.tor('accent', 0.42, 0.2, 0, 0.2, 0.5, 0.2, { r: [PI / 2, 0, 0] });
      },
      seat(q, p) {
        // the stern of the largest ship
        q.sph('wall', 0, 2, -5, 30, 20, 40); q.box('wall', 0, 9.6, -14, 30, 19, 7); q.box('wood', 0, 11, 1, 26, 1, 24); q.box('accent', 0, 19.6, -10, 31, 1.2, 1.2);
        for (let i = -1; i <= 1; i++) q.box('lamp', i * 8, 26, -15.8, 4.6, 8, 1, { em: 0.5 }); q.box('wall2', 0, 26, -17, 28, 15, 3); q.two(s => { q.cyl('accent', s * 15, 26, -15, 1.6, 18, 1.6); q.box('lamp', s * 15, 37, -15, 3, 4, 3, { em: 1 }); });
        const wheel = q.at(9.5, 15, 9.4); wheel.tor('curb', 0, 0, 0, 7, 4, 7, { r: [PI / 2, 0, 0] }); for (let i = 0; i < 4; i++) wheel.box('curb', 0, 0, 0, 0.6, 13, 0.6, { r: [0, 0, i * PI / 4] }); wheel.box('wood', 0, -3.4, -0.8, 1.6, 7, 1.6);
        S.sit(p, 'cloth', 'accent', 'skin', 0.92);
      },
    },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/ocean2.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;

  /* ---------- p0121 · shells to live in ---------- */
  const scallop = (q, c, c2, w, h, z, lean) => {
    for (let i = -3; i <= 3; i++) q.fea(i % 2 ? c : c2, Math.sin(i * 0.3) * h * 0.36, Math.cos(i * 0.3) * h * 0.42, z, w * 0.23, h * 0.98, w * 0.16, { r: [lean, 0, -i * 0.3] });
    q.lcyl(c2, 0, 0.7, z, w * 0.34, 1.6, w * 0.2);
  };
  settle('p0121', {
    pal: { ground: '#c8987f', water: '#bff7ee', wall: '#f0b9a9', wall2: '#f6dcc8', roof: '#e47f86', roof2: '#a98bd0', wood: '#a06a58', road: '#e6cdb4', curb: '#cf8f8a', plaza: '#ecd2c4', lamp: '#fff4e6', accent: '#7fd6cf', dark: '#5b3440', pearl: '#fdf6ff', rubble: '#e3a99c' },
    air0: ['#2b9bd0', '#c9f3ea', '#ffffff', '#c0e9e2', 0.0009, 0.86, [-0.5, 0.74, 0.46], 1.2, 2],
    sky: [[1300, 1000, -2400, 300, '#f7d9e6', 0]],
    land: { form: 'swell', base: -28, water: -0.9, isles: 1.6, near: 266, far: 470 },
    plan: 'spiral',
    road: ['stones', 14],
    kinds: {
      house: {
        w: [13, 17], h: [13, 17],
        make(q, w, h, r) {
          const c = ['wall', 'roof', 'roof2'][Math.floor(r() * 3)];
          q.dome('wall2', 0, 0, 0, w * 0.96, h * 0.86, w * 0.9);
          scallop(q, c, 'wall2', w * 0.92, h * 1.08, -w * 0.16, -0.16);
          q.sph('pearl', 0, h * 0.5, w * 0.1, w * 0.3, w * 0.3, w * 0.3, { g: 1, em: 0.42 });
          S.door(q, 'dark', w * 0.2, h * 0.3, w * 0.42, c);
          q.two(s => q.lcyl('lamp', s * w * 0.27, h * 0.22, w * 0.36, 1.5, 0.5, 1.5, { r: [PI / 2, 0, s * -0.5], g: 1 }));
        },
      },
      tall: {
        w: [11, 13], h: [36, 48], hp: 150,
        make(q, w, h, r) {
          const c = r() < 0.5 ? 'roof' : 'roof2', n = 9;
          for (let i = 0; i < n; i++) { const f = 1 - i / (n + 0.6), y = h * (1 - f * f * 0.5 - f * 0.5); q.sph(i % 2 ? 'wall2' : c, Math.sin(i * 1.1) * w * 0.05 * f, y + h * 0.05 * f, Math.cos(i * 1.1) * w * 0.05 * f, w * 1.06 * f, h * 0.2 * f + 1.6, w * 1.06 * f, { r: [0.12, i * 0.4, 0] }); }
          q.cone(c, 0, h * 0.99, 0, 1.2, h * 0.1, 1.2); q.sph('dark', 0, h * 0.06, w * 0.44, w * 0.4, h * 0.14, 1.6);
          q.sph('pearl', 0, h * 0.06, w * 0.5, w * 0.16, w * 0.16, w * 0.16, { g: 1, em: 0.6 });
        },
      },
      small: {
        w: [7, 9], h: [6, 8], empty: true,
        make(q, w, h, r) {
          const c = r() < 0.5 ? 'wall' : 'accent';
          q.sph(c, 0, h * 0.4, 0, w * 0.92, h * 0.84, w * 0.64); q.sph('dark', 0, h * 0.4, w * 0.24, w * 0.6, h * 0.16, w * 0.2);
          for (let i = -3; i <= 3; i++) q.tiny('pearl', i * w * 0.1, h * 0.49 - Math.abs(i) * 0.08, w * 0.31, 0.5, 0.5, 0.4);
        },
      },
    },
    lamp: { step: 26, make(q) { q.tap('wall', 0, 1.8, 0, 1.5, 3.6, 1.5); q.ldome('roof', 0, 3.4, 0, 2.6, 1.4, 2.6, { r: [PI, 0, 0] }); q.lsph('pearl', 0, 4.4, 0, 1.7, 1.7, 1.7, { em: 0.55 }); } },
    props: { n: 26, radius: 1.8, make(q, r, i) { if (i % 2) { for (let k = 0; k < 5; k++) q.lcone('roof', Math.sin(k * 1.257) * 1.1, 0.5, Math.cos(k * 1.257) * 1.1, 1.1, 2.6, 0.8, { r: [PI / 2 - 0.1, k * 1.257, 0] }); } else { q.lsph('pearl', 0, 1.1, 0, 2.2, 2.2, 2.2, { em: 0.2 }); } } },
    deco: { n: 30, make(q, r) { for (let i = 0; i < 4; i++) q.fea(r() < 0.5 ? '#3fa37d' : '#7cc36a', (r() - 0.5) * 3, 2.4, (r() - 0.5) * 3, 0.9, 5 + r() * 3, 0.3, { r: [(r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5] }); } },
    far: { n: 110, from: 285, make(q, r, i) { const h = 9 + r() * 22; if (i % 3) { q.sph('wall2', 0, 0, 0, h * 1.5, h * 0.9, h * 1.2); q.sph('wall', h * 0.4, h * 0.3, 0, h * 0.8, h * 0.6, h * 0.8); } else scallop(q, 'roof', 'wall2', h * 1.2, h * 1.8, 0, -0.2); } },
    folk: {
      frame: 'shell', w: 0.9, top: 1.35, voice: 'puff', run: 5.2, cap: '#2f5a52',
      base: { dark: '#7a4a52' },
      pals: [{ skin: '#f2c3a6', cloth: '#e47f86', trim: '#f6dcc8' }, { skin: '#b9dcc4', cloth: '#a98bd0', trim: '#f6dcc8' }, { skin: '#e9d18e', cloth: '#5fb7c0', trim: '#fdf6ff' }, { skin: '#d9b0d6', cloth: '#f0a35a', trim: '#fff0d8' }],
      head: [
        ['sph', 'skin', 0, 0.3, 0.1, 0.74, 0.62, 0.82],
        ['cyl', 'skin', 0.2, 0.84, 0.14, 0.1, 0.66, 0.1, { r: [0.12, 0, -0.18] }], ['cyl', 'skin', -0.2, 0.84, 0.14, 0.1, 0.66, 0.1, { r: [0.12, 0, 0.18] }],
        ['sph', 'white', 0.27, 1.2, 0.18, 0.28, 0.28, 0.28], ['sph', 'white', -0.27, 1.2, 0.18, 0.28, 0.28, 0.28],
        ['tiny', 'eye', 0.28, 1.2, 0.3, 0.13, 0.15, 0.1, { l: 1 }], ['tiny', 'eye', -0.28, 1.2, 0.3, 0.13, 0.15, 0.1, { l: 1 }],
        ['sph', 'mouth', 0, 0.2, 0.46, 0.34, 0.09, 0.12, { m: 3.2 }],
      ],
      torso: [['cyl', 'trim', 0, 0.56, -0.96, 0.66, 0.1, 0.66, { r: [PI / 2, 0, 0], l: 1 }], ['sph', 'dark', 0, 0.56, -1.0, 0.24, 0.24, 0.12, { l: 2 }]],
    },
    king: {
      y: 21, scale: 9.6, trophy: 0.82, rest: -0.35, pal: { skin: '#f0b2a8', roof: '#e2656f' },
      head(q) {
        for (let i = 0; i < 6; i++) { const f = 1 - i * 0.155; q.tor(i % 2 ? 'wall2' : 'roof', Math.sin(i * 1.3) * 0.05, 0.62 + i * 0.2, -0.34 - i * 0.05, 0.74 * f, 1.5 * f, 0.74 * f, { r: [-0.22, 0, 0.05] }); }
        q.cone('roof', 0, 1.92, -0.66, 0.2, 0.5, 0.2, { r: [-0.22, 0, 0] });
        q.two(s => { q.lsph('#ffffff', s * 0.3, 1.26, 0.34, 0.05, 0.05, 0.03, { em: 0.7 }); for (let k = -1; k <= 1; k++) q.box('dark', s * 0.27 + k * 0.1, 1.38, 0.24, 0.025, 0.14, 0.05, { r: [0.5, 0, -k * 0.5] }); q.sph('#ee8d95', s * 0.26, 0.22, 0.4, 0.2, 0.12, 0.1); });
        for (let i = -3; i <= 3; i++) q.sph('pearl', i * 0.105, 0.0 - Math.cos(i * 0.4) * 0.09, 0.36, 0.12, 0.12, 0.12, { em: 0.2 });
      },
      seat(q, p) {
        q.dome('wall2', 0, 5.6, 1, 36, 11, 32, { r: [PI, 0, 0] }); q.cyl('pearl', 0, 5.2, 1, 32, 0.8, 28);
        scallop(q, 'roof', 'wall2', 42, 46, -13, -0.22);
        for (let i = 0; i < 9; i++) q.sph('pearl', Math.sin(i * 0.7 - 2.8) * 13.4, 6.4, 1 + Math.cos(i * 0.7 - 2.8) * 11.6, 2.6, 2.6, 2.6, { em: 0.22 });
        S.sprawl(p, 'skin', 'accent', 'wall2', 0.8);
      },
    },
  });

  /* ---------- p0180 · a coral town, wading deep ---------- */
  settle('p0180', {
    pal: { ground: '#3f8a86', water: '#c9fff4', wall: '#f2684a', wall2: '#ff9a4d', roof: '#e83f7c', roof2: '#8e4bd6', wood: '#c4523c', road: '#dcc79a', curb: '#2f6e78', plaza: '#d6bd8c', lamp: '#fff3a0', accent: '#ffd23f', dark: '#3a1d3a', rubble: '#d9674f', weed: '#2f8f5c' },
    air0: ['#127fc2', '#9ff0ea', '#eaffff', '#8fdcd8', 0.0012, 0.82, [0.45, 0.82, 0.3], 1.2, 2],
    land: { form: 'swell', base: -24, water: 1.1, isles: 1.9, near: 272, far: 520 },
    shadow: 1.16,
    plan: 'scatter',
    road: ['stones', 13],
    spec: { minR: 24 },
    kinds: {
      house: {
        w: [12, 16], h: [14, 20],
        make(q, w, h, r) {
          // barrel sponges, two or three grown together
          const c = ['wall', 'wall2', 'roof', 'roof2'][Math.floor(r() * 4)], c2 = c === 'roof2' ? 'roof' : 'accent';
          for (const [x, z, f] of [[0, 0, 1], [w * 0.34, -w * 0.18, 0.66], [-w * 0.32, -w * 0.12, 0.5]]) {
            q.fru(c, x, h * 0.46 * f, z, w * 0.84 * f, h * 0.92 * f, w * 0.84 * f, { r: [PI, 0, 0] }); q.tor(c2, x, h * 0.92 * f, z, w * 0.56 * f, w * 0.5 * f, w * 0.56 * f); q.disc('dark', x, h * 0.9 * f, z, w * 0.7 * f, 0.4, w * 0.7 * f);
          }
          q.around(5, w * 0.31, (x, z, a, i) => q.lsph('lamp', x, h * (0.34 + (i % 2) * 0.24), z, 1.7, 1.7, 1.7, { g: 1 }));
          S.door(q, 'dark', w * 0.2, h * 0.28, w * 0.27, c2);
        },
      },
      tall: {
        w: [13, 15], h: [38, 50], hp: 140,
        make(q, w, h, r) {
          const c = ['wall', 'roof', 'roof2'][Math.floor(r() * 3)];
          q.tap(c, 0, h * 0.2, 0, w * 0.34, h * 0.42, w * 0.34); q.tap(c, 0, h * 0.54, 0, w * 0.24, h * 0.34, w * 0.24);
          for (let i = 0; i < 7; i++) {
            const a = i * 2.4 + r(), y = h * (0.26 + i * 0.085), L = h * (0.3 - i * 0.022), t = 0.62;
            const x = Math.sin(a) * L * 0.36, z = Math.cos(a) * L * 0.36;
            q.lcyl(c, x, y + L * 0.36, z, w * 0.13, L, w * 0.13, { r: [t * Math.cos(a), 0, -t * Math.sin(a)] });
            q.lsph('lamp', x * 2.05, y + L * 0.82, z * 2.05, 2.1, 2.1, 2.1, { g: 1, em: 0.7 });
            q.lcyl(c, x * 1.5, y + L * 0.74, z * 1.5, w * 0.09, L * 0.5, w * 0.09);
          }
        },
      },
      small: {
        w: [8, 10], h: [6, 8], empty: true,
        make(q, w, h, r) {
          const c = r() < 0.5 ? 'roof' : 'accent';
          q.cyl('roof2', 0, h * 0.24, 0, w * 0.6, h * 0.5, w * 0.6);
          q.around(10, w * 0.24, (x, z, a) => { q.lcone(c, x * 1.25, h * 0.66, z * 1.25, 0.9, h * 0.62, 0.9, { r: [0.5 * Math.cos(a), 0, -0.5 * Math.sin(a)] }); });
          q.lsph('lamp', 0, h * 0.56, 0, w * 0.26, w * 0.2, w * 0.26, { em: 0.4 });
        },
      },
    },
    lamp: { step: 25, make(q, r) { q.lcyl('wall', 0, 3, 0, 0.7, 6, 0.7); q.lcyl('wall', 0.8, 5, 0, 0.5, 3.6, 0.5, { r: [0, 0, -0.5] }); q.lsph('lamp', 0, 6.4, 0, 1.5, 1.5, 1.5, { em: 0.9 }); q.lsph('lamp', 1.7, 6.6, 0, 1.2, 1.2, 1.2, { em: 0.9 }); } },
    props: { n: 24, radius: 1.9, lift: 0.4, make(q, r, i) { if (i % 2) { q.lsph('dark', 0, 1.1, 0, 1.7, 1.5, 1.7); for (let k = 0; k < 9; k++) { const a = k * 2.4, b = 0.3 + k * 0.13; q.lcone('dark', Math.sin(a) * Math.sin(b) * 1.2, 1.2 + Math.cos(b) * 1.1, Math.cos(a) * Math.sin(b) * 1.2, 0.2, 1.5, 0.2, { r: [Math.cos(a) * b, 0, -Math.sin(a) * b] }); } } else { q.ldome('wall2', 0, 0, 0, 3, 3, 3); q.lsph('accent', 0, 1.5, 0, 0.9, 0.7, 0.9); } } },
    deco: { n: 46, make(q, r, i) { if (i % 2) for (let k = 0; k < 4; k++) q.fea('weed', (r() - 0.5) * 3, 3.6, (r() - 0.5) * 3, 0.8, 7 + r() * 5, 0.24, { r: [(r() - 0.5) * 0.4, r() * 3, (r() - 0.5) * 0.4] }); else { const c = ['roof', 'wall2', 'roof2'][i % 3]; for (let k = 0; k < 5; k++) q.lcyl(c, (k - 2) * 0.8, 2.2, 0, 0.5, 4.6 - Math.abs(k - 2) * 0.7, 0.5, { r: [0, 0, -(k - 2) * 0.24] }); } } },
    far: { n: 130, from: 300, make(q, r, i) { const c = ['wall', 'roof', 'roof2', 'wall2'][i % 4], h = 18 + r() * 34; for (let k = 0; k < 6; k++) { const a = k * 1.05 + r(); q.cyl(c, Math.sin(a) * h * 0.2, h * 0.34, Math.cos(a) * h * 0.2, h * 0.09, h * 0.9, h * 0.09, { r: [0.42 * Math.cos(a), 0, -0.42 * Math.sin(a)] }); } q.cyl(c, 0, h * 0.2, 0, h * 0.18, h * 0.6, h * 0.18); } },
    folk: {
      frame: 'long', w: 0.86, h: 0.84, top: 0.9, voice: 'reed', cap: '#1e4a52',
      base: { pants: '#8a3d57', dark: '#5a2440' },
      pals: [{ skin: '#ffb04d', cloth: '#ff9a4d', trim: '#e83f7c' }, { skin: '#f07fa8', cloth: '#e83f7c', trim: '#ffd23f' }, { skin: '#a98be8', cloth: '#8e4bd6', trim: '#fff3a0' }, { skin: '#7fd6b4', cloth: '#2fa58f', trim: '#ff9a4d' }],
      head: [
        ['sph', 'skin', 0, 0.36, -0.02, 0.6, 0.7, 0.78], ['cyl', 'skin', 0, 0.24, 0.56, 0.22, 0.66, 0.22, { r: [PI / 2 + 0.12, 0, 0] }],
        ['cyl', 'mouth', 0, 0.2, 0.9, 0.24, 0.07, 0.2, { r: [PI / 2 + 0.12, 0, 0], m: 1.6 }],
        ['sph', 'white', 0.26, 0.46, 0.18, 0.18, 0.24, 0.24], ['sph', 'white', -0.26, 0.46, 0.18, 0.18, 0.24, 0.24], ['tiny', 'eye', 0.32, 0.46, 0.24, 0.1, 0.13, 0.13, { l: 1 }], ['tiny', 'eye', -0.32, 0.46, 0.24, 0.1, 0.13, 0.13, { l: 1 }],
        ['cone', 'trim', 0, 0.86, -0.02, 0.18, 0.5, 0.18], ['cone', 'trim', 0, 0.74, -0.3, 0.16, 0.44, 0.16, { r: [-0.7, 0, 0], l: 1 }], ['cone', 'trim', 0, 0.42, -0.46, 0.16, 0.4, 0.16, { r: [-1.4, 0, 0], l: 1 }],
      ],
      torso: [['fea', 'trim', 0, 0.44, -0.6, 0.12, 0.9, 0.6, { l: 1 }]],
    },
    king: {
      y: 25, scale: 10.5, trophy: 0.92, rest: -0.4, pal: { skin: '#f2684a', cloth: '#e83f7c' }, room: 20,
      head(q) {
        for (const s of [-1, 1]) for (const [x, y, L, a] of [[0.24, 1.06, 0.9, 0.5], [0.58, 1.34, 0.6, 1.0], [0.44, 1.52, 0.6, 0.1], [0.78, 1.26, 0.4, 0.3], [0.2, 1.36, 0.5, -0.2]]) { q.cyl('accent', s * x, y, -0.06, 0.1, L, 0.1, { r: [0, 0, -s * a] }); q.sph('lamp', s * (x + Math.sin(a) * L * 0.5), y + Math.cos(a) * L * 0.5, -0.06, 0.15, 0.15, 0.15, { em: 0.7 }); }
        q.two(s => { q.fea('roof2', s * 0.4, 0.34, -0.1, 0.62, 0.56, 0.07, { r: [0, s * 0.5, s * 0.3] }); q.lsph('#ffffff', s * 0.34, 0.52, 0.29, 0.05, 0.05, 0.05, { em: 0.7 }); q.box('dark', s * 0.28, 0.62, 0.22, 0.2, 0.05, 0.26, { r: [0.1, 0, -s * 0.4] }); });
        q.tor('accent', 0, 0.23, 0.72, 0.2, 0.6, 0.2, { r: [PI / 2, 0, 0] });
      },
      seat(q, p) {
        q.cyl('curb', 0, 2, 0, 36, 4, 34); q.cyl('road', 0, 4.6, 0, 28, 1.6, 27);
        for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * 0.36, h = 34 - Math.abs(i - 4) * 4; q.cyl(['roof', 'wall2', 'roof2'][i % 3], Math.sin(a) * 13, h / 2 + 2, Math.cos(a) * 13, 2.8, h, 2.8, { r: [0.1, 0, -(i - 4) * 0.07] }); q.sph('lamp', Math.sin(a) * 13 + (i - 4) * 1.3, h + 3.4, Math.cos(a) * 13 + 2, 3.6, 3.6, 3.6, { em: 0.7 }); }
        S.sit(p, 'cloth', 'accent', 'skin', 0.86);
      },
    },
  });

  /* ---------- p0300 · salt pans at the pink end of the day ---------- */
  settle('p0300', {
    pal: { ground: '#a3a7b4', water: '#ffe6f2', wall: '#dfe3ec', wall2: '#c9d3e4', roof: '#3b6fc4', roof2: '#e2594f', wood: '#8a6246', road: '#cdd0da', curb: '#8a90a6', plaza: '#d5d7e2', lamp: '#ffd9a8', accent: '#f0b43c', dark: '#2d3a5c', salt: '#e6eaf2', rubble: '#d0d6e2', pan: '#b7a7d6' },
    air0: ['#5a86d8', '#ffc6cf', '#ffe9ea', '#f0bfcb', 0.0009, 0.82, [-0.88, 0.4, -0.2], 1.3, 2],
    sky: [[900, 330, -2500, 380, '#ffd9b0', 0]],
    land: { form: 'plain', base: 0, near: 280, far: 700 },
    plan: 'grid',
    road: ['strip', 14],
    kinds: {
      house: {
        w: [13, 17], h: [10, 13],
        make(q, w, h, r) {
          const c = r() < 0.7 ? 'roof' : 'roof2';
          q.box('wall', 0, h * 0.3, 0, w * 0.94, h * 0.6, w * 0.8); q.box(c, 0, h * 0.62, 0, w * 1.02, h * 0.08, w * 0.88);
          q.dome('salt', 0, h * 0.64, 0, w * 0.8, h * 0.72, w * 0.7);
          S.door(q, c, w * 0.17, h * 0.42, w * 0.41, 'wall2'); q.two(s => { q.box('lamp', s * w * 0.28, h * 0.34, w * 0.405, w * 0.15, h * 0.2, 0.3, { g: 1 }); q.box(c, s * w * 0.28, h * 0.22, w * 0.42, w * 0.19, h * 0.05, 0.6); });
          q.lcyl('wood', w * 0.44, h * 0.4, w * 0.46, 0.3, h * 0.9, 0.3, { r: [0.3, 0, 0] });
        },
      },
      tall: {
        w: [13, 15], h: [30, 38], hp: 150,
        make(q, w, h, r, sf) {
          const c = r() < 0.5 ? 'roof' : 'roof2';
          q.fru('wall', 0, h * 0.36, 0, w * 0.92, h * 0.72, w * 0.92); q.cone(c, 0, h * 0.8, 0, w * 0.68, h * 0.2, w * 0.68); q.cyl('wall2', 0, h * 0.71, 0, w * 0.6, 1, w * 0.6);
          S.door(q, c, w * 0.18, h * 0.14, w * 0.45); q.box('lamp', 0, h * 0.42, w * 0.33, 1.8, 2.6, 0.6, { g: 1 }); q.lcyl('wood', 0, h * 0.72, w * 0.34, 0.9, w * 0.3, 0.9, { r: [PI / 2, 0, 0] });
          const wheel = q.at(0, h * 0.72, w * 0.5, 0);
          for (let i = 0; i < 4; i++) { const b = wheel.at(0, 0, 0); b.n.r[2] = i * PI / 2 + r(); b.box('wood', 0, h * 0.25, 0, 0.5, h * 0.5, 0.4); b.box('salt', 1.5, h * 0.28, 0, 2.7, h * 0.4, 0.16); for (let k = 0; k < 4; k++) b.box('wood', 1.5, h * (0.12 + k * 0.11), 0.12, 2.8, 0.24, 0.2); }
          wheel.lsph(c, 0, 0, 0.2, 1.8, 1.8, 1.6);
          sf.turning.push([wheel.n, 2, 0.5 + r() * 0.3]);
        },
      },
      small: {
        w: [8, 11], h: [7, 10], empty: true, hp: 36,
        make(q, w, h, r) { q.cone('salt', 0, h * 0.5, 0, w * 1.05, h, w * 1.05); q.lcone('salt', w * 0.3, h * 0.24, w * 0.24, w * 0.6, h * 0.5, w * 0.6); q.lcyl('wood', -w * 0.24, h * 0.5, w * 0.3, 0.3, h * 0.9, 0.3, { r: [-0.4, 0, 0.3] }); q.box('roof', -w * 0.36, h * 0.12, w * 0.46, 1.4, 1.7, 0.2, { r: [-0.4, 0, 0.3] }); },
        falls: { emit: [40, 'salt', 16, 1.6] },
      },
    },
    lamp: { step: 30, make(q) { q.lcyl('wood', 0, 2.6, 0, 0.36, 5.2, 0.36); q.box('salt', 0, 5.7, 0, 1.4, 1.4, 1.4, { em: 0.3 }); q.box('lamp', 0, 5.7, 0, 1.5, 0.7, 1.5, { em: 0.8 }); } },
    props: { n: 24, radius: 1.9, make(q, r, i) { if (i % 2) { q.box('wood', 0, 1.2, 0, 2.2, 1.2, 3); q.cone('salt', 0, 2.2, 0, 2, 1.4, 2.6); q.lcyl('dark', 0, 0.6, 1.5, 1.2, 0.4, 1.2, { r: [0, 0, PI / 2] }); } else q.box('salt', 0, 1.1, 0, 2.2, 2.2, 2.2, { r: [0, r(), 0] }); } },
    deco: { n: 60, pad: 8, make(q, r) { const a = 9 + r() * 6, b = 7 + r() * 5; q.n.r[1] = 0; q.box('curb', 0, 0.08, 0, a, 0.36, b); q.box(r() < 0.5 ? 'pan' : '#8fb2e0', 0, 0.13, 0, a - 1, 0.34, b - 1, { em: 0.12 }); if (r() < 0.5) q.lcone('salt', a * 0.2, 0.9, 0, 2.6, 1.8, 2.6); } },
    far: { n: 150, from: 300, make(q, r, i) { if (i % 4 === 0) { const h = 26 + r() * 60; q.cone('salt', 0, h * 0.46, 0, h * 1.5, h, h * 1.5); } else { const a = 40 + r() * 50, b = 30 + r() * 40; q.n.r[1] = 0; q.box('curb', 0, -0.2, 0, a, 1.8, b); q.box(i % 2 ? 'pan' : '#8fb2e0', 0, 0.1, 0, a - 4, 1.8, b - 4, { em: 0.12 }); } } },
    folk: {
      frame: 'robe', w: 0.88, top: 1.0, voice: 'hollow',
      base: { dark: '#4a3b34' },
      // lumps of rock salt, white to pink, under flat straw hats
      pals: [{ skin: '#f3f6fc', cloth: '#3b6fc4', trim: '#e6eaf2', straw: '#e4c376' }, { skin: '#ffc6cc', cloth: '#e2594f', trim: '#e6eaf2', straw: '#e4c376' }, { skin: '#dfd4ff', cloth: '#dfe3ec', trim: '#3b6fc4', straw: '#cfa85c' }, { skin: '#ffdcc0', cloth: '#8f7fd0', trim: '#ffd9a8', straw: '#e4c376' }],
      head: [
        ['hex', 'skin', 0, 0.36, 0, 0.8, 0.72, 0.72], ['box', 'skin', 0.24, 0.24, -0.16, 0.42, 0.42, 0.42, { r: [0.5, 0.4, 0.3], l: 1 }], ['box', 'skin', -0.26, 0.42, -0.1, 0.38, 0.38, 0.38, { r: [0.3, 0.7, 0.5], l: 1 }], ['cyl', 'straw', 0, 0.74, 0, 1.36, 0.06, 1.36], ['cyl', 'straw', 0, 0.9, 0, 0.7, 0.3, 0.7], ['cyl', 'cloth', 0, 0.82, 0, 0.73, 0.1, 0.73, { l: 1 }],
        ['tiny', 'eye', 0.15, 0.38, 0.32, 0.11, 0.13, 0.08], ['tiny', 'eye', -0.15, 0.38, 0.32, 0.11, 0.13, 0.08], ['box', 'mouth', 0, 0.19, 0.32, 0.2, 0.06, 0.06, { m: 3.6 }],
        ['cyl', 'trim', 0, 0.02, 0, 0.6, 0.2, 0.56, { l: 1 }],
      ],
    },
    king: {
      y: 27, scale: 10.5, trophy: 0.9, rest: -0.45, pal: { skin: '#ffd0d6', straw: '#f0d596', cloth: '#3b6fc4' },
      head(q) {
        for (const [x, y, z, s, t] of [[0, 1.24, 0, 0.42, 0.3], [0.36, 0.92, 0.26, 0.28, 0.9], [-0.4, 0.92, 0.2, 0.3, 0.5], [0.06, 0.94, -0.44, 0.3, 1.2], [0.05, 1.56, 0.02, 0.2, 0.7]]) q.box('salt', x, y, z, s, s, s, { r: [t, t * 1.7, t * 0.6] });
        for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.3; q.cone('salt', Math.sin(a) * 0.31, -0.06 - Math.cos(a) * 0.14, 0.12 + Math.cos(a) * 0.2, 0.15, 0.6 + Math.cos(a) * 0.34, 0.15, { r: [PI + 0.1, 0, a * 0.3] }); }
        q.two(s => { q.sph('white', s * 0.15, 0.38, 0.31, 0.2, 0.17, 0.1); q.sph('eye', s * 0.15, 0.37, 0.36, 0.1, 0.11, 0.06); q.box('salt', s * 0.17, 0.51, 0.34, 0.24, 0.07, 0.1, { r: [0, 0, s * 0.24] }); q.sph('skin', s * 0.36, 0.34, 0, 0.12, 0.22, 0.16); });
        q.sph('skin', 0, 0.3, 0.38, 0.14, 0.16, 0.16);
      },
      seat(q, p) {
        q.cone('salt', 0, 9, -3, 52, 22, 46); q.cone('salt', 11, 5, 6, 26, 12, 24); q.cone('salt', -12, 5, 7, 24, 11, 22); q.cyl('wall2', 0, 7.4, 0, 20, 4.4, 18);
        q.box('wood', 17, 4, 15, 8, 4, 11, { r: [0, 0.5, 0] }); q.cone('salt', 17, 7, 15, 8, 4.4, 10); q.cyl('dark', 19.4, 2, 20, 4, 1, 4, { r: [0, 0.5, PI / 2] });
        S.sit(p.at(0, 4.4, 0), 'cloth', 'accent', 'skin', 0.96); p.box('wood', 11.6, 16, 6, 0.8, 26, 0.8, { r: [0.1, 0, -0.1] }); p.box('dark', 12.8, 28, 6.8, 6, 6.6, 0.6, { r: [0.1, 0, -0.1] });
      },
    },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/ocean3.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const lotus = (q, c, c2, x, y, z, R, em = 0) => {
    for (const [n, k, t, up] of [[8, 1, 0.95, 0], [6, 0.74, 0.55, 0.12]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + k; q.fea(n === 8 ? c : c2, x + Math.sin(a) * R * 0.4 * k, y + R * (0.24 + up), z + Math.cos(a) * R * 0.4 * k, R * 0.42 * k, R * 0.86 * k, R * 0.15, { r: [t, a, 0], em }); }
  };

  /* ---------- p0343 · ponds and water wheels ---------- */
  settle('p0343', {
    pal: { ground: '#4f8a4c', water: '#dffff0', wall: '#d6c7a0', wall2: '#b7a47a', roof: '#3f9a57', roof2: '#6cba4a', wood: '#7a5433', road: '#c9bb95', curb: '#8d8058', plaza: '#c3b48b', lamp: '#fff0a6', accent: '#f58fb5', dark: '#2c3a2c', pad: '#4fae5a', rubble: '#a8966c' },
    air0: ['#2c93d4', '#d2f2d8', '#ffffff', '#c3e4cc', 0.001, 0.84, [-0.4, 0.8, 0.42], 1.22, 2],
    land: { form: 'hills', k: 0.7, near: 285, far: 640 },
    plan: 'cross', cross: true,
    road: ['slabs', 15],
    kinds: {
      house: {
        w: [14, 18], h: [12, 15],
        make(q, w, h, r) {
          q.cyl('water', 0, 0.25, 0, w * 1.2, 0.5, w * 1.2, { t: 7, d: 0 }); q.tor('wall2', 0, 0.4, 0, w * 0.84, 5, w * 0.84);
          q.cyl('wall', 0, h * 0.34, 0, w * 0.74, h * 0.66, w * 0.74); q.cyl('wall2', 0, h * 0.1, 0, w * 0.78, h * 0.16, w * 0.78);
          q.disc('roof', 0, h * 0.7, 0, w * 1.22, h * 0.07, w * 1.22, { r: [0.05, 0, 0.04] }); q.cone('roof2', 0, h * 0.8, 0, w * 1.0, h * 0.16, w * 1.0);
          lotus(q, 'accent', '#ffd3e2', 0, h * 0.86, 0, w * 0.34);
          S.door(q, 'wood', w * 0.2, h * 0.4, w * 0.37, 'wall2'); q.two(s => q.cyl('lamp', Math.sin(s * 0.9) * w * 0.37, h * 0.42, Math.cos(0.9) * w * 0.37, 1.8, 0.5, 1.8, { r: [PI / 2, 0, -s * 0.9], g: 1 }));
        },
      },
      tall: {
        w: [15, 17], h: [28, 36], hp: 160,
        make(q, w, h, r, sf) {
          q.box('wall', -w * 0.14, h * 0.4, 0, w * 0.6, h * 0.8, w * 0.6); for (const y of [0.2, 0.5, 0.79]) q.box('wall2', -w * 0.14, h * y, 0, w * 0.66, h * 0.035, w * 0.66); S.gable(q.at(-w * 0.14, 0, 0), 'roof', h * 0.8, w * 0.62, w * 0.62, h * 0.18, 1.2, 0.7);
          S.windows(q.at(-w * 0.14, 0, 0), 'lamp', h * 0.62, w * 0.6, w * 0.31, 2, 1.7, 2.8); S.door(q.at(-w * 0.14, 0, 0), 'wood', w * 0.2, h * 0.16, w * 0.31);
          const R = h * 0.29, wheel = q.at(w * 0.34, R + 0.4, 0); q.lcyl('wood', w * 0.2, R + 0.4, 0, 1.2, w * 0.4, 1.2, { r: [0, 0, PI / 2] });
          wheel.tor('wood', 0, 0, 0, R * 1.3, 6, R * 1.3, { r: [0, 0, PI / 2] });
          for (let i = 0; i < 8; i++) { const b = wheel.at(0, 0, 0); b.n.r[0] = i * PI / 4; if (i < 4) b.box('wood', 0, 0, 0, 0.7, R * 1.9, 0.6); b.box('wall2', 0, R * 0.94, 0, 3.4, 1.7, 0.5); }
          sf.turning.push([wheel.n, 0, 0.5]);
          q.box('wood', w * 0.34, h * 0.63, -w * 0.2, 3, 0.9, w * 0.9); q.box('water', w * 0.34, h * 0.32, w * 0.28, 2.4, h * 0.6, 0.9, { t: 7, d: 2, a: 0.85 });
        },
        falls: { emit: [36, '#a8e6f2', 22, 1.4], burst: [24, 34], wave: '#a8e6f2', noise: [0.8, 0.16, 1600] },
      },
      small: {
        w: [9, 11], h: [6, 8], empty: true,
        make(q, w, h) { q.cyl('wall2', 0, 0.8, 0, w * 0.98, 1.6, w * 0.98); q.cyl('water', 0, 1.5, 0, w * 0.86, 0.5, w * 0.86, { t: 7, d: 0 }); q.disc('pad', w * 0.2, 1.9, w * 0.16, w * 0.4, 0.2, w * 0.4); lotus(q, 'accent', '#ffe3ec', 0, 2.2, 0, w * 0.5); q.sph('lamp', 0, 4.2, 0, 1.6, 1.8, 1.6, { em: 0.8 }); },
      },
    },
    lamp: { step: 27, make(q) { q.lcyl('dark', 0, 2.8, 0, 0.3, 5.6, 0.3); q.tap('wall2', 0, 0.5, 0, 1.6, 1, 1.6); lotus(q, 'accent', 'accent', 0, 5, 0, 1.9, 0.1); q.lsph('lamp', 0, 6.2, 0, 1.1, 1.3, 1.1, { em: 0.9 }); } },
    props: { n: 24, radius: 1.8, make(q, r, i) { if (i % 2) { q.fru('wall2', 0, 1.1, 0, 2.2, 2.2, 2.2, { r: [PI, 0, 0] }); q.tor('wood', 0, 2.1, 0, 1.6, 1.6, 1.6); } else { q.lsph('#c9d24c', 0, 1, 0, 2, 2, 2.4); q.lcone('roof', 0, 2.1, 0, 0.6, 0.7, 0.6); } } },
    deco: { n: 44, pad: 7, make(q, r, i) { if (i % 2) { const R = 9 + r() * 6; q.cyl('water', 0, 0.16, 0, R, 0.4, R * 0.8, { t: 7, d: 0 }); q.disc('pad', R * 0.2, 0.44, 0, 3, 0.16, 3); q.disc('pad', -R * 0.24, 0.46, R * 0.16, 2.2, 0.16, 2.2); if (r() < 0.6) lotus(q, 'accent', '#ffe3ec', R * 0.2, 0.5, 0, 1.8); } else for (let k = 0; k < 5; k++) { const h = 4 + r() * 4; q.lcyl('#7fb04a', (r() - 0.5) * 3, h / 2, (r() - 0.5) * 3, 0.22, h, 0.22, { r: [(r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2] }); q.lcyl('wood', (r() - 0.5) * 3, h, (r() - 0.5) * 3, 0.5, 1.5, 0.5); } } },
    far: { n: 150, from: 310, make(q, r, i) { const h = 13 + r() * 18; q.tap('wood', 0, h * 0.3, 0, 2, h * 0.6, 2); q.sph(i % 3 ? 'roof' : 'roof2', 0, h * 0.8, 0, h * 0.86, h * 0.7, h * 0.86); q.sph('roof2', h * 0.24, h * 0.62, 0, h * 0.5, h * 0.42, h * 0.5); for (let k = 0; k < 4; k++) q.lcyl('roof', Math.sin(k * 1.57) * h * 0.36, h * 0.44, Math.cos(k * 1.57) * h * 0.36, 0.8, h * 0.5, 0.8); } },
    folk: {
      frame: 'round', w: 0.86, top: 0.85, voice: 'croak', jog: 3.2, run: 7, cap: '#20402a',
      base: { mouth: '#7a2f3a' },
      pals: [{ skin: '#7fc24a', cloth: '#7fc24a', belly: '#e8efb0', pants: '#5a9a36' }, { skin: '#4fae8a', cloth: '#4fae8a', belly: '#d6f0d2', pants: '#38866a' }, { skin: '#d9b23c', cloth: '#d9b23c', belly: '#fbf0c0', pants: '#a9842a' }, { skin: '#d9705a', cloth: '#d9705a', belly: '#ffe0cc', pants: '#a34a3a' }],
      head: [
        ['sph', 'skin', 0, 0.1, 0.08, 1.24, 0.72, 1.06], ['sph', 'skin', 0.36, 0.46, 0.12, 0.42, 0.44, 0.4], ['sph', 'skin', -0.36, 0.46, 0.12, 0.42, 0.44, 0.4],
        ['sph', 'white', 0.37, 0.5, 0.26, 0.32, 0.32, 0.2], ['sph', 'white', -0.37, 0.5, 0.26, 0.32, 0.32, 0.2], ['box', 'eye', 0.37, 0.5, 0.36, 0.22, 0.09, 0.05], ['box', 'eye', -0.37, 0.5, 0.36, 0.22, 0.09, 0.05],
        ['sph', 'mouth', 0, 0.0, 0.5, 0.86, 0.09, 0.26, { m: 4 }],
      ],
      torso: [['sph', 'belly', 0, 0.56, 0.42, 1.02, 1.08, 0.7]],
    },
    king: {
      y: 21, scale: 11, trophy: 0.95, rest: -0.1, pal: { skin: '#5da83c', belly: '#eef2bd', cloth: '#5da83c' },
      head(q) {
        q.disc('pad', 0, 0.76, 0.02, 1.5, 0.05, 1.5, { r: [0.08, 0, 0.05] }); lotus(q, 'accent', '#ffe3ec', 0, 0.78, 0, 0.62); q.sph('lamp', 0, 1.1, 0, 0.17, 0.2, 0.17, { em: 0.6 });
        q.two(s => { q.dome('skin', s * 0.37, 0.54, 0.24, 0.4, 0.28, 0.34, { r: [0.3, 0, s * 0.16] }); q.sph('#f3a0a0', s * 0.46, 0.06, 0.42, 0.2, 0.13, 0.12); q.sph('eye', s * 0.07, 0.2, 0.56, 0.05, 0.06, 0.04); q.sph('belly', s * 0.44, -0.2, 0.3, 0.4, 0.34, 0.4); });
        q.sph('belly', 0, -0.16, 0.24, 0.9, 0.42, 0.74);
      },
      seat(q, p) {
        q.cyl('wall2', 0, 1.6, 0, 44, 3.2, 44); q.cyl('water', 0, 3, 0, 40, 0.8, 40, { t: 7, d: 0 }); q.disc('pad', 0, 4, 0, 32, 1, 32, { r: [0.03, 0, 0.02] }); lotus(q, 'accent', '#ffd3e2', 0, 0.6, -9, 30);
        q.around(6, 19, (x, z) => { q.cyl('water', x, 7, z, 1.1, 11, 1.1, { t: 7, d: 2, a: 0.8 }); q.sph('#d9fbff', x, 12.6, z, 3, 1.4, 3, { a: 0.7 }); });
        p.sph('skin', 0, 10.6, 0, 22, 17, 19); p.sph('belly', 0, 10, 4, 17, 14, 14); p.two(s => { p.sph('skin', s * 11.6, 6.6, 2, 7.6, 9, 13, { r: [0, 0, s * 0.3] }); p.sph('skin', s * 12.4, 4.6, 9.6, 8, 2, 7); p.cyl('skin', s * 7, 8, 9.4, 3, 9, 3, { r: [-0.3, 0, s * 0.1] }); p.sph('skin', s * 7.4, 4.8, 11, 5, 1.6, 4.4); });
      },
    },
  });

  /* ---------- p0348 · a town of bell towers ---------- */
  const bell = (q, c, x, y, z, R, em = 0) => { q.dome(c, x, y, z, R * 1.24, R * 1.5, R * 1.24, { em }); q.fru(c, x, y - R * 0.34, z, R * 1.92, R * 0.72, R * 1.92, { em }); q.tor(c, x, y - R * 0.68, z, R * 1.3, R, R * 1.3, { em }); q.sph('dark', x, y - R * 0.8, z, R * 0.42, R * 0.5, R * 0.42); };
  settle('p0348', {
    pal: { ground: '#6b8f73', water: '#cfe9ff', wall: '#c9b8a0', wall2: '#a7937c', roof: '#3a6a86', roof2: '#8a4c5c', wood: '#5f4634', road: '#b9ad99', curb: '#83775f', plaza: '#c2b59f', lamp: '#ffe09a', accent: '#e8b23a', dark: '#33302f', rubble: '#a7937c' },
    air0: ['#3a8fd6', '#e8f1dc', '#ffffff', '#d5e6d6', 0.001, 0.84, [0.82, 0.5, 0.34], 1.32, 2],
    sky: [[1400, 380, -2300, 240, '#fff0c4', 0]],
    land: { form: 'swell', k: 1.1, base: -26, water: -3, isles: 3, near: 276, far: 470 },
    plan: 'crescent',
    road: ['slabs', 14],
    kinds: {
      house: {
        w: [12, 15], h: [15, 19],
        make(q, w, h, r) {
          const c = r() < 0.6 ? 'roof' : 'roof2';
          q.box('wall', 0, h * 0.27, 0, w * 0.8, h * 0.54, w * 0.94); q.box('wall2', 0, 0.6, 0, w * 0.88, 1.4, w * 1.02);
          S.end(q, 'wall', h * 0.54, w * 0.78, w * 0.9, h * 0.34); S.gable(q, c, h * 0.52, w * 0.82, w * 0.94, h * 0.4, 1.12, 0.6);
          q.two(s => q.box('wall', s * 1.5, h * 0.96, w * 0.4, 0.8, 4, 1.4)); q.box(c, 0, h * 0.96 + 2.4, w * 0.4, 5, 0.8, 2.2); bell(q, 'accent', 0, h * 0.97, w * 0.4, 1.2);
          S.door(q, 'wood', w * 0.22, h * 0.3, w * 0.47, 'wall2'); q.cyl('lamp', 0, h * 0.5, w * 0.475, 2.6, 0.4, 2.6, { r: [PI / 2, 0, 0], g: 1 }); q.two(s => { for (let k = -1; k <= 1; k++) q.box('lamp', s * w * 0.405, h * 0.3, k * w * 0.28, 0.3, 3.4, 1.4, { g: 1 }); });
        },
      },
      tall: {
        w: [10, 12], h: [44, 58], hp: 170,
        make(q, w, h, r) {
          const c = r() < 0.6 ? 'roof' : 'roof2';
          q.box('wall', 0, h * 0.35, 0, w * 0.86, h * 0.7, w * 0.86); for (const y of [0.02, 0.24, 0.47, 0.69]) q.box('wall2', 0, h * y + 0.6, 0, w * 0.98, 1.3, w * 0.98);
          for (const x of [-1, 1]) for (const z of [-1, 1]) q.box('wall', x * w * 0.36, h * 0.78, z * w * 0.36, w * 0.16, h * 0.17, w * 0.16); q.box('wall2', 0, h * 0.87, 0, w * 1.04, 1.2, w * 1.04);
          q.b.toll = bell(q, 'accent', 0, h * 0.795, 0, w * 0.27, 0.12); q.cone(c, 0, h * 0.95, 0, w * 1.1, h * 0.16, w * 1.1); q.sph('accent', 0, h * 1.03, 0, 1.2, 1.2, 1.2);
          S.door(q, 'wood', w * 0.26, h * 0.1, w * 0.44, 'wall2'); for (const y of [0.34, 0.56]) q.box('lamp', 0, h * y, w * 0.44, 1.6, 3.8, 0.3, { g: 1 });
        },
        falls: { wait: 0.5, at: 0.1, note: [[196, 3.2, 0.34], [392, 2.4, 0.16, 0.05], [294, 2, 0.12, 0.22, 0.97]], wave: 'accent', burst: [34, 46], boom: 1.4 },
      },
      small: {
        w: [8, 9], h: [9, 11], empty: true,
        make(q, w, h) { q.box('wall2', 0, 0.6, 0, w * 0.9, 1.2, w * 0.7); q.two(s => q.box('wood', s * w * 0.36, h * 0.5, 0, 0.9, h, 0.9)); q.box('wood', 0, h * 0.95, 0, w, 1, 1.2); S.gable(q, 'roof', h * 0.98, w * 0.96, w * 0.5, h * 0.2, 1.1, 0.4); bell(q, 'accent', 0, h * 0.62, 0, w * 0.2, 0.1); },
        falls: { wait: 0.3, at: 0.1, note: [[523, 1.8, 0.16], [784, 1.2, 0.07, 0.06]] },
      },
    },
    lamp: { step: 28, make(q) { q.box('wall2', 0, 1.2, 0, 1.3, 2.4, 1.3); q.lcyl('dark', 0, 4, 0, 0.32, 4, 0.32); q.box('lamp', 0, 6.4, 0, 1.2, 1.5, 1.2, { em: 0.85 }); q.lcone('dark', 0, 7.6, 0, 2, 1, 2); } },
    props: { n: 22, radius: 1.7, make(q, r, i) { if (i % 2) bell(q, 'accent', 0, 1.6, 0, 1.2); else { q.cyl('wood', 0, 1, 0, 2.2, 2, 2.2); q.cyl('dark', 0, 2, 0, 2, 0.1, 2); } } },
    deco: { n: 36, make(q, r) { const h = 7 + r() * 6; q.lcyl('wood', 0, h * 0.14, 0, 0.8, h * 0.3, 0.8); q.lcone('#3f7550', 0, h * 0.56, 0, h * 0.34, h, h * 0.34); } },
    far: { n: 130, from: 285, dry: true, make(q, r, i, s) { const h = 10 + r() * 14; q.lcyl('wood', 0, h * 0.14, 0, 1.2, h * 0.3, 1.2); q.lcone(i % 3 ? '#3f7550' : '#58905a', 0, h * 0.6, 0, h * 0.42, h * 1.1, h * 0.42); q.lcone('#3f7550', h * 0.4, h * 0.44, h * 0.2, h * 0.3, h * 0.8, h * 0.3); } },
    folk: {
      frame: 'ghost', w: 0.9, top: 1.05, voice: 'bell', cap: '#5c4520',
      base: { gold: '#e8b23a', tongue: '#3a2a22', mouth: '#3a2a22' },
      pals: [{ cloth: '#8a4c5c', trim: '#e8b23a', skin: '#e8b23a' }, { cloth: '#3a6a86', trim: '#e8b23a', skin: '#d6cfc0', gold: '#cfd6d2' }, { cloth: '#d6cfc0', trim: '#8a4c5c', skin: '#c97f3a', gold: '#c97f3a' }, { cloth: '#5f7f5a', trim: '#f0dca0', skin: '#e8b23a' }],
      head: [
        ['dome', 'gold', 0, 0.44, 0, 0.72, 0.92, 0.72, { em: 0.08 }], ['fru', 'gold', 0, 0.28, 0, 1.12, 0.42, 1.12, { em: 0.08 }], ['cyl', 'gold', 0, 0.08, 0, 1.18, 0.1, 1.18, { l: 1 }],
        ['tiny', 'eye', 0.17, 0.5, 0.34, 0.13, 0.2, 0.1], ['tiny', 'eye', -0.17, 0.5, 0.34, 0.13, 0.2, 0.1], ['sph', 'mouth', 0, 0.02, 0.1, 0.3, 0.24, 0.3, { m: 1.7 }], ['tor', 'gold', 0, 0.98, 0, 0.2, 0.4, 0.2, { r: [PI / 2, 0, 0], l: 1 }],
      ],
    },
    king: {
      y: 24.5, scale: 12.5, trophy: 0.92, rest: -0.35, pal: { gold: '#d99a2b', cloth: '#8a4c5c' },
      head(q) {
        q.tor('#a86f1c', 0, 0.45, 0, 0.62, 0.7, 0.62); q.tor('#a86f1c', 0, 0.16, 0, 0.77, 0.7, 0.77);
        S.eyes(q, 0.17, 0.52, 0.31, 0.24, 'eye', { lid: 'gold', slant: -0.2, tip: 0.35 });
        for (const [x, y, L, a] of [[0.36, 0.64, 0.34, 0.4], [0.43, 0.42, 0.26, -0.5], [0.4, 0.22, 0.24, 0.3], [0.47, 0.3, 0.16, 1.2]]) q.box('dark', x, y, 0.62 - x * 0.82, 0.035, L, 0.05, { r: [0, 0.8, a] });
        q.around(7, 0.2, (x, z, a) => q.cone('accent', x, 1.0, z, 0.12, 0.4, 0.12, { r: [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3], em: 0.2 })); q.box('dark', 0, 0.27, 0.55, 0.36, 0.05, 0.06, { r: [0.4, 0, 0] });
      },
      seat(q, p) {
        q.box('wall2', 0, 1.6, 0, 39.2, 3.2, 30); q.box('wall', 0, 4, 0, 30, 1.8, 23); q.two(s => { q.box('wall', s * 16, 24, -9, 6, 48, 6); q.box('wall2', s * 16, 48, -9, 7.4, 1.8, 7.4); q.cone('roof', s * 16, 54, -9, 8, 11, 8); q.two(t => q.lcyl('wood', s * 8 + t * 1.4, 31, -8, 0.4, 24, 0.4)); });
        q.box('wood', 0, 44, -9, 34, 3, 3.4); q.box('roof', 0, 46.4, -9, 28, 1.8, 6.6); q.two(s => bell(q, 'accent', s * 9, 38, -9, 3.6, 0.1));
        S.stand(p.at(0, 3.6, 0), 'cloth', 'accent', 'gold', 0.98); p.two(s => p.lcyl('wood', s * 9.6, 26, 2.4, 0.7, 26, 0.7));
      },
    },
  });

  /* ---------- p0492 · somebody's bath, long gone, and what floated in it ---------- */
  const duck = (q, x, y, z, k, c = 'wall', yaw = 0) => {
    const d = q.at(x, y, z, yaw, k);
    d.sph(c, 0, 0.42, 0, 1.3, 0.96, 1.6); d.cone(c, 0, 0.66, -0.72, 0.6, 0.7, 0.5, { r: [-0.9, 0, 0] }); d.sph(c, 0, 1.12, 0.36, 0.8, 0.76, 0.78); d.sph('beak', 0, 1.06, 0.76, 0.46, 0.14, 0.4); d.sph('beak', 0, 0.99, 0.74, 0.36, 0.1, 0.32);
    d.two(s => { d.sph('dark', s * 0.2, 1.24, 0.68, 0.13, 0.17, 0.1); d.sph(c, s * 0.62, 0.5, -0.08, 0.28, 0.56, 0.96, { r: [0.2, 0, 0] }); });
    return d;
  };
  settle('p0492', {
    pal: { ground: '#7ab8c4', water: '#d6f6ff', wall: '#ffd21f', wall2: '#ffe884', roof: '#ff8fb0', roof2: '#7fd3e8', beak: '#ff7a1f', wood: '#f7f7f2', road: '#e9f0f2', curb: '#8fc4d6', plaza: '#dfeaf0', lamp: '#fff6c8', accent: '#ff5f8f', dark: '#23242c', soap: '#f3a6c8', rubble: '#ffd21f', foam: '#eaf6fb' },
    air0: ['#39a7ea', '#dcf6ff', '#ffffff', '#cdeef8', 0.001, 0.82, [-0.42, 0.84, 0.34], 1.18, 2],
    sky: [[-1200, 900, -2300, 260, '#e9d6ff', 0]],
    land: { form: 'swell', base: -20, water: 0.7, isles: 2, near: 275, far: 520 },
    shadow: 0.76,
    air: ['#f4fdff', 150, 1.5, -60, 0.2],
    plan: 'scatter',
    road: ['checks', 15],
    kinds: {
      house: {
        w: [13, 18], h: [15, 20],
        make(q, w, h, r) { const c = r() < 0.86 ? 'wall' : r() < 0.5 ? 'roof2' : 'roof'; duck(q, 0, -h * 0.06, 0, w * 0.66, c); S.door(q.at(0, 0, 0), 'beak', w * 0.16, h * 0.2, w * 0.5); q.two(s => q.cyl('lamp', s * w * 0.43, h * 0.28, 0, 1.9, 0.6, 1.9, { r: [0, 0, PI / 2], g: 1 })); },
        falls: { wait: 0.1, at: 0.4, note: [[880, 0.35, 0.16, 0, 0.62], [740, 0.3, 0.12, 0.22, 0.6]] },
      },
      tall: {
        w: [12, 14], h: [30, 40], hp: 120,
        make(q, w, h, r) {
          for (let i = 0; i < 5; i++) { const y = h * (0.09 + i * 0.175), f = 1 - i * 0.12; q.box(['soap', 'roof2', 'wood', 'wall2', 'roof'][i], (r() - 0.5) * 1.6, y, (r() - 0.5) * 1.6, w * f, h * 0.165, w * f * 0.74, { r: [0, (r() - 0.5) * 0.7, 0] }); if (i < 4) q.two(s => q.box('lamp', s * w * f * 0.2, y, w * f * 0.4, 1.4, 1.8, 0.3, { g: 1 })); }
          duck(q, 0, h * 0.86, 0, w * 0.3); q.around(6, w * 0.5, (x, z, a, i) => q.lsph('foam', x, 0.8 + (i % 2), z, 3.4, 3, 3.4));
        },
        falls: { emit: [40, 'foam', 14, 2.6, false], wave: 'foam', burst: [30, 40] },
      },
      small: { w: [8, 10], h: [7, 9], empty: true, hp: 30, make(q, w, h, r) { for (let i = 0; i < 7; i++) { const s = w * (0.3 + r() * 0.34); q.sph('foam', (r() - 0.5) * w * 0.7, s * 0.4 + (i > 3 ? h * 0.36 : 0), (r() - 0.5) * w * 0.7, s, s, s, { a: 0.72 }); } duck(q, 0, h * 0.5, 0, w * 0.24, r() < 0.5 ? 'roof' : 'wall', r() * 6); }, falls: { emit: [26, 'foam', 10, 2.4, false] } },
    },
    lamp: { step: 26, make(q) { q.lcyl('wood', 0, 3, 0, 0.6, 6, 0.6); q.lcyl('wood', 0, 6.2, 1, 0.6, 2.4, 0.6, { r: [PI / 2, 0, 0] }); q.lcone('wood', 0, 5.6, 2.2, 1.9, 1, 1.9); q.lsph('lamp', 0, 5, 2.2, 1, 1, 1, { em: 0.8 }); } },
    props: { n: 28, radius: 1.8, lift: 0.3, make(q, r, i) { if (i % 3) duck(q, 0, 0.2, 0, 1.7, i % 2 ? 'wall' : 'roof2'); else { q.ltor('accent', 0, 1.2, 0, 2.6, 5, 2.6, { r: [PI / 2, 0, 0] }); } } },
    deco: { n: 46, make(q, r) { for (let i = 0; i < 4; i++) { const s = 1.4 + r() * 3; q.lsph('foam', (r() - 0.5) * 5, s * 0.36 + 0.4, (r() - 0.5) * 5, s, s, s, { a: 0.7 }); } } },
    far: { n: 120, from: 300, make(q, r, i) { if (i % 6 === 0) duck(q, 0, -1, 0, 20 + r() * 34, i % 12 ? 'wall' : 'roof', r() * 6); else for (let k = 0; k < 4; k++) { const s = 14 + r() * 26; q.sph('foam', (r() - 0.5) * 46, s * 0.16, (r() - 0.5) * 46, s, s * 0.8, s); } } },
    folk: {
      frame: 'bird', w: 0.92, top: 0.9, voice: 'squeak', walk: 1.5, run: 6,
      base: { leg: '#ff7a1f', beak: '#ff7a1f', dark: '#23242c', mouth: '#a83a1a' },
      pals: [{ cloth: '#ffd21f', skin: '#ffe884', trim: '#ffb81f', cap: '#ff5f8f' }, { cloth: '#ffd21f', skin: '#ffe884', trim: '#ffb81f', cap: '#39a7ea' }, { cloth: '#ffe36b', skin: '#fff3bd', trim: '#ffc93f', cap: '#f7f7f2' }, { cloth: '#ffc21f', skin: '#ffe07a', trim: '#ff9f1f', cap: '#5fc48f' }],
      head: [
        ['sph', 'cloth', 0, 0.34, 0.04, 0.9, 0.84, 0.88], ['dome', 'cap', 0, 0.42, 0.0, 0.96, 0.84, 0.94], ['sph', 'beak', 0, 0.28, 0.48, 0.5, 0.14, 0.44], ['sph', 'mouth', 0, 0.2, 0.46, 0.38, 0.09, 0.34, { m: 2.6 }],
        ['tiny', 'eye', 0.24, 0.42, 0.38, 0.13, 0.18, 0.1], ['tiny', 'eye', -0.24, 0.42, 0.38, 0.13, 0.18, 0.1],
      ],
    },
    king: {
      y: 25, scale: 11.5, trophy: 0.95, rest: -0.3, pal: { cloth: '#ffd21f', cap: '#ffd21f' },
      head(q) {
        q.cyl('accent', 0, 0.84, -0.02, 0.7, 0.16, 0.7); q.around(7, 0.33, (x, z, a, i) => { q.cone('#ffb000', x, 1.05, z - 0.02, 0.17, 0.36, 0.17, { em: 0.2 }); q.sph(i % 2 ? 'roof2' : 'accent', x, 1.24, z - 0.02, 0.09, 0.09, 0.09, { em: 0.4 }); });
        q.two(s => { q.sph('#ffffff', s * 0.255, 0.47, 0.435, 0.045, 0.05, 0.03, { em: 0.7 }); q.sph('#ff9fae', s * 0.36, 0.24, 0.3, 0.16, 0.1, 0.14); }); q.sph('foam', 0.2, 1.3, -0.1, 0.26, 0.24, 0.26); q.sph('foam', -0.05, 1.36, 0.05, 0.3, 0.26, 0.3);
      },
      seat(q, p) {
        // a tub with claw feet
        q.sph('wood', 0, 7.4, 0, 40, 13, 34); q.tor('wood', 0, 11.4, 0, 27.6, 14, 23.4); q.cyl('water', 0, 11, 0, 37, 0.7, 31, { t: 7, d: 0 }); for (const x of [-1, 1]) for (const z of [-1, 1]) { q.sph('#e8b23a', x * 13, 1.6, z * 10, 4.4, 3.6, 4.4); q.cyl('#e8b23a', x * 12, 3.4, z * 9.4, 2, 4, 2); }
        q.cyl('#c9d2d6', 0, 18, -17, 2.4, 20, 2.4); q.cyl('#c9d2d6', 0, 27.4, -13, 2.4, 9, 2.4, { r: [PI / 2, 0, 0] }); q.two(s => { q.cyl('#c9d2d6', s * 4, 21, -17, 1.2, 5, 1.2, { r: [0, 0, PI / 2] }); q.sph(s > 0 ? 'accent' : 'roof2', s * 7, 21, -17, 3, 3, 3); });
        for (let i = 0; i < 16; i++) { const a = i * 2.4, R = 9 + (i % 4) * 2.4; q.sph('foam', Math.sin(a) * R * 1.2, 12, Math.cos(a) * R, 5 + (i % 3) * 1.6, 4, 5); }
        p.sph('cloth', 0, 14, -1, 19, 14, 22); p.sph('cloth', 0, 19, 0, 11, 9, 11); p.two(s => p.sph('cloth', s * 10, 15, -1, 4, 8, 14, { r: [0.2, 0, 0] })); p.cone('cloth', 0, 17, -12, 8, 9, 6, { r: [-0.9, 0, 0] });
      },
    },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/dune.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const palm = (q, r, h) => { q.lcyl('#8a6a44', 0, h / 2, 0, 1, h, 1, { r: [0.08, 0, 0.05] }); for (let k = 0; k < 6; k++) q.fea('#4f9a4a', Math.sin(k * 1.05) * h * 0.3, h * 0.98, Math.cos(k * 1.05) * h * 0.3, h * 0.14, 0.4, h * 0.66, { r: [0.45, k * 1.05, 0] }); };

  /* ---------- p0052 · a caravan that stayed ---------- */
  const tent = (q, a, b, w, h, y = 0) => { for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU + 0.39; q.box(i % 2 ? a : b, Math.sin(t) * w * 0.36, y + h * 0.18, Math.cos(t) * w * 0.36, w * 0.32, h * 0.36, 0.4, { r: [0, t, 0] }); } q.cone(a, 0, y + h * 0.63, 0, w * 1.06, h * 0.6, w * 1.06); q.cone(b, 0, y + h * 0.8, 0, w * 0.56, h * 0.44, w * 0.56); };
  settle('p0052', {
    pal: { ground: '#b98a4e', wall: '#b8323a', wall2: '#e6d3a3', roof: '#c23f35', roof2: '#1f7f8c', wood: '#6b4528', road: '#a5703c', curb: '#7f3040', plaza: '#a8343c', lamp: '#ffd271', accent: '#f0b429', dark: '#3a2030', rope: '#ead9ac', rubble: '#c9a56a' },
    air0: ['#1f86c4', '#f7ecc4', '#fffbe8', '#ecdcae', 0.0009, 0.8, [-0.46, 0.8, 0.4], 1.26, 2],
    sky: [[1100, 1200, -2300, 230, '#f7e6bc', 0]],
    land: { form: 'dunes', near: 268, far: 600 },
    plan: 'clusters', road: ['strip', 13],
    kinds: {
      house: { w: [14, 18], h: [14, 18], make(q, w, h, r) {
        const [a, b] = [['wall', 'wall2'], ['roof2', 'wall2'], ['accent', 'wall2'], ['#6f3f8f', 'accent']][Math.floor(r() * 4)]; tent(q, a, b, w, h);
        S.flag(q, 'wood', a, 0, h * 0.94, 0, h * 0.22, 3); S.door(q, 'dark', w * 0.24, h * 0.34, w * 0.39, 'accent'); q.two(s => { q.box(a, s * w * 0.2, h * 0.42, w * 0.52, 0.4, 0.4, w * 0.3); q.lcyl('wood', s * w * 0.2, h * 0.2, w * 0.66, 0.4, h * 0.42, 0.4); }); q.box(b, 0, h * 0.42, w * 0.52, w * 0.46, 0.3, w * 0.34, { r: [0.16, 0, 0] });
        q.lsph('lamp', 0, h * 0.33, w * 0.6, 1.4, 1.7, 1.4, { g: 1, em: 0.7 });
      } },
      tall: { w: [16, 18], h: [30, 38], hp: 130, make(q, w, h) { tent(q, 'wall2', 'wall', w, h * 0.56); tent(q.at(0, h * 0.42, 0), 'accent', 'roof2', w * 0.62, h * 0.46); S.flag(q, 'wood', 'wall', 0, h * 0.86, 0, h * 0.2, 6); S.door(q, 'dark', w * 0.2, h * 0.2, w * 0.39, 'accent'); q.around(8, w * 0.7, (x, z) => { q.lcyl('wood', x, 1, z, 0.4, 2, 0.4); q.lcyl('rope', x * 0.82, h * 0.11, z * 0.82, 0.14, h * 0.24, 0.14, { r: [-z / w * 0.7, 0, x / w * 0.7] }); }); } },
      small: { w: [9, 11], h: [7, 9], empty: true, make(q, w, h, r) { q.box('wood', 0, 1.6, 0, w * 0.6, 1, w * 0.9); q.two(s => q.two(t => q.cyl('wood', s * w * 0.34, 1.3, t * w * 0.3, 2.6, 0.6, 2.6, { r: [0, 0, PI / 2] }))); q.halo('rope', 0, 2, 0, w * 0.5, 4, h * 0.74, { r: [PI / 2, 0, 0] }); q.cyl(r() < 0.5 ? 'roof2' : 'wall', 0, h * 0.42, 0, w * 0.7, w * 0.84, h * 0.94, { r: [PI / 2, 0, 0] }); q.box('wood', 0, 1.4, w * 0.62, 0.4, 0.4, w * 0.4); } },
    },
    lamp: { step: 25, make(q) { q.lcyl('wood', 0, 3.4, 0, 0.34, 6.8, 0.34); q.box('accent', 0, 5, 0.9, 0.1, 2.4, 1.6); q.lsph('lamp', 0, 6.9, 0, 1.3, 1.6, 1.3, { em: 0.9 }); } },
    props: { n: 28, radius: 1.7, make(q, r, i) { if (i % 2) { q.lsph(['wall', 'roof2', 'accent'][i % 3], 0, 1, 0, 2.6, 1.6, 2); q.ltor('rope', 0, 1, 0, 1.9, 1.2, 1.5, { r: [0, 0, PI / 2] }); } else { q.lsph('roof2', 0, 1.1, 0, 1.8, 2.2, 1.8); q.lcyl('roof2', 0, 2.3, 0, 0.7, 0.8, 0.7); } } },
    deco: { n: 30, make(q, r, i) { if (i % 3 === 0) palm(q, r, 11 + r() * 5); else q.box(['wall', 'roof2', 'accent', '#6f3f8f'][i % 4], 0, 0.14, 0, 5, 0.36, 8, { r: [0, r(), 0] }); } },
    far: { n: 90, from: 300, make(q, r, i) { if (i % 3) palm(q, r, 14 + r() * 8); else { const h = 14 + r() * 30; q.hex('#b98d57', 0, h * 0.3, 0, 22, h, 18); q.hex('#a67b49', 8, h * 0.2, 6, 16, h * 0.7, 14); } } },
    folk: { frame: 'long', w: 0.94, h: 0.86, top: 1.0, voice: 'grunt', base: { pants: '#8a6a4a', dark: '#4a3322' },
      pals: [{ skin: '#c99a62', cloth: '#b8323a', trim: '#f0b429' }, { skin: '#b98652', cloth: '#1f7f8c', trim: '#e6d3a3' }, { skin: '#d9b27c', cloth: '#6f3f8f', trim: '#f0b429' }, { skin: '#a87546', cloth: '#e6d3a3', trim: '#b8323a' }],
      head: [['sph', 'skin', 0, 0.34, 0.02, 0.56, 0.58, 0.6], ['sph', 'skin', 0, 0.22, 0.4, 0.42, 0.36, 0.56], ['tiny', 'dark', 0.09, 0.28, 0.66, 0.08, 0.06, 0.05, { l: 2 }], ['tiny', 'dark', -0.09, 0.28, 0.66, 0.08, 0.06, 0.05, { l: 2 }], ['box', 'mouth', 0, 0.12, 0.62, 0.26, 0.05, 0.12, { m: 3 }],
        ['tiny', 'eye', 0.24, 0.44, 0.2, 0.1, 0.14, 0.14], ['tiny', 'eye', -0.24, 0.44, 0.2, 0.1, 0.14, 0.14], ['sph', 'trim', 0, 0.66, -0.06, 0.78, 0.36, 0.76], ['sph', 'trim', 0, 0.82, -0.06, 0.52, 0.28, 0.5, { l: 1 }], ['cone', 'skin', 0.32, 0.52, -0.1, 0.14, 0.3, 0.1, { r: [0, 0, -1.2], l: 1 }], ['cone', 'skin', -0.32, 0.52, -0.1, 0.14, 0.3, 0.1, { r: [0, 0, 1.2], l: 1 }]] },
    king: { y: 26, scale: 10.5, trophy: 0.98, rest: -0.3, pal: { trim: '#f0b429', cloth: '#6f3f8f' },
      head(q) { q.sph('wall', 0, 0.94, -0.06, 0.62, 0.3, 0.6); q.sph('accent', 0, 1.1, -0.06, 0.4, 0.26, 0.4); q.sph('#e23a5a', 0, 0.76, 0.32, 0.17, 0.2, 0.1, { em: 0.5 }); q.fea('#1f9aa8', 0, 1.24, 0.16, 0.2, 0.8, 0.06, { r: [-0.15, 0, 0] }); q.fea('accent', 0, 1.2, 0.2, 0.1, 0.5, 0.05, { r: [-0.15, 0, 0] });
        q.two(s => { q.lsph('#ffffff', s * 0.28, 0.48, 0.24, 0.035, 0.04, 0.04, { em: 0.7 }); q.dome('skin', s * 0.24, 0.47, 0.2, 0.15, 0.1, 0.2, { r: [0, 0, s * 0.3] }); q.tor('accent', s * 0.1, 0.17, 0.68, 0.09, 0.3, 0.09); q.cone('dark', s * 0.1, 0.0, 0.5, 0.1, 0.3, 0.1, { r: [PI, 0, 0] }); }); },
      seat(q, p) { for (let i = 0; i < 6; i++) q.box(['wall', 'roof2', 'accent', '#6f3f8f', 'wall2', 'wall'][i], Math.sin(i * 2) * 1.4, 1.3 + i * 1.5, 0, 34 - i * 3.6, 1.7, 26 - i * 2.6, { r: [0, Math.sin(i * 3) * 0.12, 0] }); for (const [x, z] of [[-15, -11], [15, -11], [-15, 11], [15, 11]]) q.lcyl('accent', x, 19, z, 1, 38, 1); q.cone('wall', 0, 44, 0, 46, 13, 38); q.cone('wall2', 0, 47, 0, 26, 9, 21); q.sph('accent', 0, 52, 0, 3, 3, 3); for (const s of [-1, 1]) S.garland(q, 'rope', 'lamp', [s * 15, 37, -11], [s * 15, 37, 11], 6, 3, 1.4); S.sprawl(p.at(0, 7, 0), 'cloth', 'accent', 'skin', 0.72); p.cyl('skin', 0, 23.7, 0, 3.4, 6, 3.4); } },
  });

  /* ---------- p0058 · step pyramids under a turquoise sky ---------- */
  const steps = (q, a, b, w, h, n, cut = 0.8) => { for (let i = 0; i < n; i++) { const f = 1 - (i / n) * cut; q.box(i % 2 ? b : a, 0, h * ((i + 0.5) / n), 0, w * f, h / n + 0.05, w * f); q.box('trim', 0, h * ((i + 1) / n) - 0.3, 0, w * f + 0.5, 0.5, w * f + 0.5); } };
  settle('p0058', {
    pal: { ground: '#b08a57', wall: '#c9a267', wall2: '#b98f54', trim: '#2fb3a6', roof: '#2fb3a6', roof2: '#d9582f', wood: '#7a5232', road: '#c7a873', curb: '#2f9c93', plaza: '#cdae79', lamp: '#ffc457', accent: '#e8c24a', dark: '#2f2622', rubble: '#b98f54' },
    air0: ['#0f8fa8', '#cdf5e2', '#f6fff2', '#bfe6cf', 0.00085, 0.8, [0.5, 0.76, 0.42], 1.28, 2],
    sky: [[-1400, 760, -2300, 340, '#f0e2b4', '#d8efe0']],
    land: { form: 'mesas', k: 0.8, near: 290, far: 660 },
    plan: 'cross', cross: true, road: ['slabs', 17],
    kinds: {
      house: { w: [14, 18], h: [10, 14], make(q, w, h, r) { steps(q, 'wall', 'wall2', w, h * 0.74, 2, 0.5); q.box('wall', 0, h * 0.86, 0, w * 0.5, h * 0.26, w * 0.5); q.box(r() < 0.6 ? 'roof' : 'roof2', 0, h, 0, w * 0.58, h * 0.07, w * 0.58); S.door(q, 'dark', w * 0.18, h * 0.32, w * 0.49, 'trim'); q.two(s => { q.box('lamp', s * w * 0.3, h * 0.22, w * 0.5, 1.6, 1.5, 0.3, { g: 1 }); q.lsph('#4f9a4a', s * w * 0.36, h * 0.44, w * 0.3, 2.6, 2.2, 2.6); }); q.box('lamp', 0, h * 0.86, w * 0.255, w * 0.2, h * 0.12, 0.3, { g: 1 }); } },
      tall: { w: [22, 26], h: [32, 42], hp: 260, make(q, w, h) { steps(q, 'wall', 'wall2', w, h * 0.8, 6, 0.78); for (let i = 0; i < 9; i++) q.box('trim', 0, h * 0.8 * ((i + 0.5) / 9), w * (0.52 - i * 0.043), w * 0.2, h * 0.8 / 9, 2.6); q.box('wall', 0, h * 0.87, 0, w * 0.2, h * 0.14, w * 0.2); q.box('roof', 0, h * 0.95, 0, w * 0.28, h * 0.03, w * 0.28); q.lcone('#ffd9a6', 0, h, 0, 3, h * 0.12, 3, { g: 1, em: 0.35, t: 29, s: 3.7 }); q.two(s => { q.lcyl('dark', s * w * 0.4, 3, w * 0.52, 0.8, 6, 0.8); q.lcone('#ffd9a6', s * w * 0.4, 7, w * 0.52, 2.2, 3, 2.2, { g: 1, em: 0.35, t: 29, s: 3.7 }); }); } },
      small: { w: [8, 10], h: [12, 16], empty: true, make(q, w, h, r) { q.box('wall2', 0, 0.8, 0, w * 0.7, 1.6, w * 0.7); q.tap('wall', 0, h * 0.5, 0, w * 0.34, h * 0.9, w * 0.34); for (const y of [0.3, 0.52, 0.74]) q.cyl('trim', 0, h * y, 0, w * 0.4, 0.8, w * 0.4); q.box(r() < 0.5 ? 'roof2' : 'accent', 0, h * 0.98, 0, w * 0.44, h * 0.13, w * 0.44); } },
    },
    lamp: { step: 30, make(q) { q.box('wall2', 0, 1.4, 0, 2, 2.8, 2); q.lcyl('dark', 0, 3.2, 0, 2.2, 0.8, 2.2); q.lcone('#ffd9a6', 0, 4.8, 0, 1.6, 2.6, 1.6, { em: 0.35, t: 29, s: 3.7 }); } },
    props: { n: 24, radius: 1.8, make(q, r, i) { if (i % 2) { q.tap('roof2', 0, 1.1, 0, 2, 2.2, 2, { r: [PI, 0, 0] }); q.lcyl('trim', 0, 1.6, 0, 1.95, 0.3, 1.95); } else q.box('wall', 0, 1.1, 0, 2.6, 2.2, 1.9); } },
    deco: { n: 26, make(q, r) { palm(q, r, 9 + r() * 7); } },
    far: { n: 70, from: 330, make(q, r, i) { if (i % 3 === 0) steps(q, 'wall', 'wall2', 50 + r() * 60, 40 + r() * 50, 6, 0.8); else palm(q, r, 14 + r() * 8); } },
    folk: { frame: 'robe', w: 0.96, top: 1.15, voice: 'honk', base: { dark: '#2f5fa8', eye: '#1f2f5f' },
      // little figures of limestone, turquoise, sand gold and pale lapis, all eyes
      pals: [{ skin: '#ead9ae', cloth: '#efe2c0', trim: '#2fb3a6', cap: '#2fb3a6' }, { skin: '#6fc8bc', cloth: '#d9582f', trim: '#e8c24a', cap: '#e8c24a' }, { skin: '#eebb5c', cloth: '#2fb3a6', trim: '#efe2c0', cap: '#d9582f' }, { skin: '#9db6e4', cloth: '#3a4f8f', trim: '#e8c24a', cap: '#efe2c0' }],
      head: [['sph', 'skin', 0, 0.36, 0, 0.64, 0.76, 0.64], ['box', 'cap', 0, 0.84, 0, 0.74, 0.42, 0.7], ['box', 'trim', 0, 1.06, 0, 0.9, 0.09, 0.86, { l: 1 }], ['box', 'cap', 0, 0.42, -0.3, 0.72, 0.7, 0.12, { l: 1 }], ['sph', 'white', 0.16, 0.45, 0.27, 0.24, 0.26, 0.12], ['sph', 'white', -0.16, 0.45, 0.27, 0.24, 0.26, 0.12], ['tiny', 'eye', 0.16, 0.45, 0.335, 0.12, 0.14, 0.05], ['tiny', 'eye', -0.16, 0.45, 0.335, 0.12, 0.14, 0.05], ['box', 'skin', 0, 0.3, 0.36, 0.1, 0.22, 0.12, { l: 1 }], ['box', 'mouth', 0, 0.13, 0.3, 0.16, 0.05, 0.06, { m: 3 }], ['box', 'dark', 0, -0.06, 0.3, 0.12, 0.3, 0.1, { l: 1 }]] },
    king: { y: 25, scale: 10.5, trophy: 0.86, rest: -0.35, pal: { cap: '#2fb3a6', cloth: '#efe2c0', trim: '#e8c24a', skin: '#f2c14a', dark: '#1f3f7a' },
      head(q) { for (let i = 0; i < 4; i++) { const f = 0.84 - i * 0.17; q.box(i % 2 ? 'trim' : 'cap', 0, 1.2 + i * 0.2, 0, f, 0.2, f); } q.cone('#ffd9a6', 0, 2.08, 0, 0.22, 0.36, 0.22, { em: 0.35, t: 29, s: 3.7 }); q.two(s => { q.box('trim', s * 0.42, 0.42, 0.02, 0.14, 0.9, 0.5); for (let k = 0; k < 4; k++) q.box('cap', s * 0.42, 0.12 + k * 0.2, 0.035, 0.16, 0.08, 0.55); q.box('white', s * 0.16, 0.45, 0.32, 0.18, 0.07, 0.05); q.box('eye', s * 0.15, 0.45, 0.35, 0.07, 0.08, 0.04); q.box('dark', s * 0.16, 0.56, 0.32, 0.26, 0.05, 0.08); }); q.box('trim', 0, -0.2, 0.33, 0.16, 0.5, 0.14); for (let k = 0; k < 3; k++) q.box('cap', 0, -0.06 - k * 0.15, 0.34, 0.18, 0.05, 0.15); },
      seat(q, p) { steps(q, 'wall', 'wall2', 42, 8, 3, 0.4); S.back(q.at(0, 5, 0), 'wall2', 'trim', 24, 32, -8); q.two(s => { q.tap('wall', s * 17, 18, -9, 5, 30, 5); q.box('roof2', s * 17, 34, -9, 6.4, 3, 6.4); q.cone('#ffd9a6', s * 17, 38.6, -9, 5, 7, 5, { em: 0.35, t: 29, s: 3.7 }); }); S.sit(p.at(0, 5.6, 0), 'cloth', 'trim', 'skin', 0.86); } },
  });

  /* ---------- p0133 · clay hives, and people who carry their own jars ---------- */
  settle('p0133', {
    pal: { ground: '#a8783f', wall: '#b86a3b', wall2: '#a35830', roof: '#8a4524', wood: '#5a3a22', road: '#b97a4a', curb: '#7f4426', plaza: '#b5713f', lamp: '#ffbe5a', accent: '#e9dcc0', dark: '#33201a', rubble: '#a35830', leaf: '#6f8a3a' },
    air0: ['#3f7fd8', '#ffe3ba', '#fff4dc', '#f0cfa0', 0.001, 0.76, [-0.72, 0.58, -0.3], 1.34, 2],
    land: { form: 'dunes', k: 0.6, near: 272, far: 640 },
    plan: 'scatter', road: ['stones', 12],
    kinds: {
      house: { w: [11, 15], h: [15, 21], make(q, w, h, r) { const c = r() < 0.5 ? 'wall' : 'wall2'; q.cyl(c, 0, h * 0.13, 0, w * 0.86, h * 0.26, w * 0.86); q.dome(c, 0, h * 0.24, 0, w * 0.86, h * 1.4, w * 0.86); q.box(['#4f7f86', 'accent', '#d99a3a'][Math.floor(r() * 3)], 0, h * 0.29, w * 0.54, w * 0.42, 0.3, w * 0.3, { r: [0.35, 0, 0] }); for (let j = 0; j < 3; j++) { const y = 0.36 + j * 0.17, R = w * 0.43 * Math.sqrt(1 - Math.pow((y - 0.24) / 0.7, 2)); q.around(5, R, (x, z) => q.lcyl('wood', x * 1.04, h * y, z * 1.04, 0.36, 0.36, 2, { r: [0, Math.atan2(x, z), 0] }), j * 0.45); } S.door(q, 'dark', w * 0.2, h * 0.24, w * 0.43, 'accent'); q.cyl('lamp', 0, h * 0.44, w * 0.4, 1.7, 0.5, 1.7, { r: [PI / 2, 0, 0], g: 1 }); q.ltor('accent', 0, h * 0.2, 0, w * 0.6, 2, w * 0.6); } },
      tall: { w: [13, 15], h: [30, 40], hp: 170, make(q, w, h, r) { q.tap('wall2', 0, h * 0.34, 0, w * 0.86, h * 0.68, w * 0.86); q.cone('wall2', 0, h * 0.8, 0, w * 0.68, h * 0.3, w * 0.68); for (const y of [0.24, 0.42, 0.6]) for (let k = 0; k < 3; k++) q.lcyl('wood', 0, h * y, 0, 0.5, w * 1.02, 0.5, { r: [PI / 2, k * PI / 3, 0] }); q.around(4, w * 0.35, (x, z) => q.tap('wall', x, h * 0.72, z, w * 0.2, h * 0.24, w * 0.2)); q.sph('accent', 0, h * 0.97, 0, 2, 2.4, 2); S.door(q, 'dark', w * 0.2, h * 0.16, w * 0.42, 'accent'); q.box('lamp', 0, h * 0.44, w * 0.38, 1.7, 2.4, 0.5, { g: 1 }); } },
      small: { w: [7, 9], h: [8, 11], empty: true, hp: 36, make(q, w, h, r) { const c = ['wall', 'roof', 'accent'][Math.floor(r() * 3)]; q.sph(c, 0, h * 0.42, 0, w * 0.86, h * 0.8, w * 0.86); q.cyl(c, 0, h * 0.86, 0, w * 0.36, h * 0.2, w * 0.36); q.tor(c, 0, h * 0.95, 0, w * 0.32, w * 0.3, w * 0.32); q.cyl(c === 'accent' ? 'roof' : 'accent', 0, h * 0.46, 0, w * 0.88, h * 0.07, w * 0.88); q.two(s => q.tor(c, s * w * 0.42, h * 0.6, 0, w * 0.16, w * 0.3, w * 0.16, { r: [PI / 2, 0, 0] })); }, falls: { wait: 0.05, emit: [22, 'roof', 18, 1.2], noise: [0.3, 0.14, 3200, 'highpass', 900] } },
    },
    lamp: { step: 26, make(q) { q.lsph('wall', 0, 1.2, 0, 2.2, 2.4, 2.2); q.lcyl('wall', 0, 2.6, 0, 1, 0.6, 1); q.lcone('#ffd9a6', 0, 3.8, 0, 1, 2, 1, { em: 0.35, t: 29, s: 3.7 }); } },
    props: { n: 34, radius: 1.6, make(q, r, i) { const c = ['wall', 'roof', 'accent'][i % 3]; q.lsph(c, 0, 1, 0, 1.9, 2, 1.9); q.lcyl(c, 0, 2.1, 0, 0.9, 0.7, 0.9); q.lcyl(i % 3 === 2 ? 'roof' : 'accent', 0, 1.1, 0, 1.95, 0.2, 1.95); } },
    deco: { n: 26, make(q, r) { for (let i = 0; i < 6; i++) q.lcone('leaf', Math.sin(i * 1.05) * 0.9, 1.6, Math.cos(i * 1.05) * 0.9, 0.7, 4 + r() * 2, 0.7, { r: [Math.cos(i * 1.05) * 0.5, 0, -Math.sin(i * 1.05) * 0.5] }); } },
    far: { n: 110, from: 300, make(q, r, i) { const h = 16 + r() * 34; q.dome('roof', 0, -3, 0, h * 0.7, h * 2, h * 0.7); if (i % 2) q.dome('wall2', h * 0.42, -2, 4, h * 0.46, h * 1.3, h * 0.46); } },
    folk: { frame: 'slim', w: 1.0, h: 0.84, top: 1.15, voice: 'hollow', base: { pants: '#e9dcc0', skin: '#dfe6ea', dark: '#33303a' },
      // glazed ware: blue and white, celadon, yellow, coral
      pals: [{ cloth: '#3f6fc8', trim: '#f2f5f7', pot: '#f2f5f7', band: '#3f6fc8', pants: '#3f6fc8' }, { cloth: '#f0e6cc', trim: '#3f8f7a', pot: '#8fd6bc', band: '#f2f5f7', skin: '#7cc6ac', pants: '#3f8f7a' }, { cloth: '#b8402a', trim: '#ffe0b0', pot: '#f6bd4a', band: '#b8402a', skin: '#eeb040', pants: '#8a2f24' }, { cloth: '#2f9a92', trim: '#ffe0b0', pot: '#ff8f6a', band: '#ffe0b0', skin: '#f5835e', pants: '#2f6f6a' }],
      head: [['sph', 'pot', 0, 0.42, 0, 0.92, 0.86, 0.92], ['cyl', 'pot', 0, 0.9, 0, 0.46, 0.24, 0.46], ['tor', 'pot', 0, 1.02, 0, 0.4, 0.5, 0.4], ['cyl', 'band', 0, 0.62, 0, 0.86, 0.09, 0.86, { l: 1 }], ['tor', 'pot', 0.5, 0.56, 0, 0.2, 0.5, 0.24, { r: [PI / 2, 0, 0], l: 1 }], ['tor', 'pot', -0.5, 0.56, 0, 0.2, 0.5, 0.24, { r: [PI / 2, 0, 0], l: 1 }], ['sph', 'dark', 0.17, 0.48, 0.38, 0.17, 0.2, 0.12], ['sph', 'dark', -0.17, 0.48, 0.38, 0.17, 0.2, 0.12], ['sph', 'dark', 0, 0.24, 0.4, 0.22, 0.1, 0.1, { m: 3 }]] },
    king: { y: 24, scale: 11.5, trophy: 0.95, rest: -0.4, pal: { pot: '#f4f1ea', band: '#3f6fc8', cloth: '#3f6fc8', skin: '#e8e4da' },
      head(q) { q.cyl('dark', 0, 1.0, 0, 0.44, 0.03, 0.44); for (let i = 0; i < 7; i++) { const a = i * 0.9; q.cyl('leaf', Math.sin(a) * 0.1, 1.3 + (i % 3) * 0.1, Math.cos(a) * 0.1, 0.04, 0.6, 0.04, { r: [Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35] }); q.sph(['#e2543a', '#f0b429', '#fff2d8'][i % 3], Math.sin(a) * 0.3, 1.62 + (i % 3) * 0.1, Math.cos(a) * 0.3, 0.2, 0.2, 0.2); } for (let i = 0; i < 12; i++) { const a = i * TAU / 12; q.box('band', Math.sin(a) * 0.45, 0.4, Math.cos(a) * 0.45, 0.12, 0.05, 0.03, { r: [0, a, i % 2 ? 0.6 : -0.6] }); } q.two(s => { q.sph('lamp', s * 0.17, 0.49, 0.415, 0.08, 0.1, 0.06, { em: 0.9 }); }); for (const [x, y, L, a] of [[0.3, 0.7, 0.3, 0.6], [0.22, 0.84, 0.2, -0.4], [-0.36, 0.2, 0.26, 0.9]]) q.box('#d9a02a', x, y, Math.sqrt(Math.max(0, 0.2 - x * x)) + 0.02, 0.03, L, 0.04, { r: [0, 0, a] }); },
      seat(q, p) { q.cyl('roof', 0, 1.6, 0, 40, 3.2, 40); q.around(11, 17, (x, z, a, i) => { if (Math.cos(a) > 0.86) return; const c = ['wall', 'accent', 'roof'][i % 3], h = 8 + (i % 4) * 4; q.sph(c, x, 3 + h * 0.45, z, 7.4, h, 7.4); q.cyl(c, x, 3 + h * 0.95, z, 3.4, 2.4, 3.4); q.tor(c, x, 4 + h * 1.02, z, 3, 2.4, 3); }); S.sit(p.at(0, 3, 0), 'cloth', 'band', 'skin', 0.94); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/dune2.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;

  /* ---------- p0163 · house fronts cut into red rock ---------- */
  settle('p0163', {
    pal: { ground: '#b06a46', wall: '#c2583a', wall2: '#d9825a', roof: '#a8432c', roof2: '#e7b98a', wood: '#5d3522', road: '#c98a62', curb: '#93452f', plaza: '#cf946a', lamp: '#ffd98a', accent: '#f2d6ae', dark: '#3a1a16', rubble: '#c2583a', leaf: '#7f9a4a' },
    air0: ['#2f7fd0', '#ffd9b0', '#fff0dc', '#f3c79c', 0.00095, 0.78, [0.78, 0.55, 0.3], 1.34, 2],
    sky: [[-1000, 1050, -2400, 210, '#ffe6c4', 0], [-1330, 860, -2500, 120, '#f3b596', 0]],
    land: { form: 'mesas', k: 1.1, near: 292, far: 520 },
    plan: 'crescent', road: ['slabs', 14],
    kinds: {
      house: { w: [14, 18], h: [16, 22], make(q, w, h, r) {
        q.hex('wall', 0, h * 0.42, -w * 0.1, w * 1.02, h * 0.84, w * 0.84, { r: [0, r() * 0.3, 0] }); q.hex('wall2', w * 0.06, h * 0.9, -w * 0.12, w * 0.8, h * 0.18, w * 0.64); q.hex('roof', -w * 0.1, h * 0.5, -w * 0.2, w * 1.06, h * 0.16, w * 0.8);
        q.box('accent', 0, h * 0.34, w * 0.34, w * 0.66, h * 0.62, 1); q.box('wall2', 0, h * 0.68, w * 0.37, w * 0.74, h * 0.06, 1.8); S.gable(q.at(0, 0, w * 0.36), 'wall2', h * 0.7, w * 0.6, 1.4, h * 0.13, 1.1, 0.6);
        q.two(s => { q.lcyl('wall2', s * w * 0.27, h * 0.33, w * 0.4, w * 0.075, h * 0.62, w * 0.075); q.lcyl('wall2', s * w * 0.13, h * 0.33, w * 0.4, w * 0.075, h * 0.62, w * 0.075); }); S.door(q, 'dark', w * 0.16, h * 0.34, w * 0.34 + 0.6); q.box('lamp', 0, h * 0.52, w * 0.385, w * 0.12, h * 0.1, 0.3, { g: 1 });
      } },
      tall: { w: [15, 18], h: [36, 48], hp: 210, make(q, w, h, r) {
        let y = 0; for (let i = 0; i < 5; i++) { const f = 1 - i * 0.1 + (i % 2) * 0.1, hh = h * [0.26, 0.2, 0.22, 0.16, 0.16][i]; q.hex(['wall', 'wall2', 'roof', 'wall', 'wall2'][i], (r() - 0.5) * 1.6, y + hh / 2, (r() - 0.5) * 1.6, w * 0.94 * f, hh + 0.2, w * 0.86 * f, { r: [0, i * 0.4, 0] }); if (i < 4) q.two(s => q.box('dark', s * w * 0.16, y + hh * 0.5, w * 0.4 * f, w * 0.13, hh * 0.42, 1.6)); if (i < 3) q.box('lamp', w * 0.16, y + hh * 0.42, w * 0.41 * f, w * 0.08, hh * 0.2, 1.7, { g: 1 }); y += hh; }
        for (let k = 0; k < 7; k++) q.box('wood', -w * 0.34, h * (0.06 + k * 0.07), w * 0.46, 2, 0.3, 0.3); q.two(s => q.lcyl('wood', -w * 0.34 + s, h * 0.27, w * 0.46, 0.3, h * 0.5, 0.3)); q.box('accent', w * 0.2, h * 0.62, w * 0.5, 0.3, 4, 3);
      } },
      small: { w: [8, 10], h: [9, 12], empty: true, make(q, w, h, r) { q.hex('wall', 0, h * 0.4, 0, w * 0.5, h * 0.8, w * 0.46); q.hex('wall2', 0, h * 0.9, 0, w * 0.92, h * 0.2, w * 0.86, { r: [0.06, r() * 3, 0.05] }); q.hex('roof', 0, h * 0.16, 0, w * 0.74, h * 0.3, w * 0.7); } },
    },
    lamp: { step: 28, make(q) { q.hex('wall2', 0, 1.6, 0, 1.8, 3.2, 1.8); q.box('lamp', 0, 4, 0, 1.3, 1.6, 1.3, { em: 0.8 }); q.hex('wall', 0, 5.1, 0, 2.2, 0.6, 2.2); } },
    props: { n: 22, radius: 1.8, make(q, r, i) { if (i % 2) q.hex('wall2', 0, 1.1, 0, 2.6, 2.2, 2.4, { r: [0, r() * 3, 0.1] }); else { q.lcyl('accent', 0, 0.8, 0, 2.6, 1.6, 2.6); for (let k = 0; k < 5; k++) q.lsph(k % 2 ? '#d94f3a' : '#f0b429', Math.sin(k * 1.26) * 0.7, 1.9, Math.cos(k * 1.26) * 0.7, 0.9, 0.9, 0.9); } } },
    deco: { n: 30, make(q, r) { for (let i = 0; i < 4; i++) q.lsph('leaf', (r() - 0.5) * 3, 0.8, (r() - 0.5) * 3, 2 + r(), 1.8, 2 + r()); } },
    far: { n: 80, from: 330, make(q, r, i) { const h = 26 + r() * 70; let y = 0; for (let k = 0; k < 4; k++) { const hh = h * 0.27, f = 1 - k * 0.12 + (k % 2) * 0.16; q.hex(['wall', 'wall2', 'roof', 'wall2'][k], 0, y + hh / 2 - 3, 0, h * 0.46 * f, hh + 1, h * 0.42 * f, { r: [0, k * 0.5, 0] }); y += hh; } } },
    folk: { frame: 'robe', w: 0.9, h: 0.92, top: 1.5, voice: 'chirp', walk: 1.5, run: 7.4, base: { dark: '#5d3522', skin: '#f0c890' },
      pals: [{ cloth: '#3f7f86', trim: '#f2d6ae', skin: '#efc58c' }, { cloth: '#f2d6ae', trim: '#a8432c', skin: '#d98f52' }, { cloth: '#a8432c', trim: '#ffd98a', skin: '#f4d9b0' }, { cloth: '#5f4a8a', trim: '#f2d6ae', skin: '#efc58c' }],
      head: [['sph', 'skin', 0, 0.36, 0.0, 0.66, 0.62, 0.66], ['cone', 'skin', 0, 0.28, 0.44, 0.3, 0.5, 0.26, { r: [PI / 2, 0, 0] }], ['tiny', 'eye', 0, 0.29, 0.68, 0.11, 0.09, 0.09], ['cone', 'skin', 0.32, 1.0, -0.02, 0.36, 1.15, 0.16, { r: [0, 0, -0.32] }], ['cone', 'skin', -0.32, 1.0, -0.02, 0.36, 1.15, 0.16, { r: [0, 0, 0.32] }], ['cone', '#e59a86', 0.31, 0.94, 0.05, 0.2, 0.86, 0.1, { r: [0, 0, -0.32], l: 1 }], ['cone', '#e59a86', -0.31, 0.94, 0.05, 0.2, 0.86, 0.1, { r: [0, 0, 0.32], l: 1 }], ['tiny', 'eye', 0.17, 0.46, 0.27, 0.12, 0.17, 0.08], ['tiny', 'eye', -0.17, 0.46, 0.27, 0.12, 0.17, 0.08], ['tiny', 'mouth', 0, 0.16, 0.42, 0.18, 0.06, 0.14, { m: 3.4 }]],
      hips: [['sph', 'skin', 0, -0.2, -0.74, 0.36, 0.4, 1.1, { r: [-0.5, 0, 0] }]] },
    king: { y: 23, scale: 11, trophy: 0.78, rest: -0.35, pal: { skin: '#e9a860', cloth: '#a8432c', trim: '#ffd98a' },
      head(q) { q.tor('lamp', 0, 0.62, 0, 0.44, 0.7, 0.44, { em: 0.2 }); q.sph('#e23a4a', 0, 0.66, 0.31, 0.12, 0.15, 0.08, { em: 0.5 }); q.two(s => { for (let k = 0; k < 3; k++) q.tor('lamp', s * (0.42 + k * 0.09), 0.86 + k * 0.24, 0, 0.18 - k * 0.03, 0.4, 0.18 - k * 0.03, { r: [0, 0, s * -0.32], em: 0.2 }); q.sph('#fff4e0', s * 0.24, 0.24, 0.22, 0.34, 0.26, 0.3); q.lsph('#ffffff', s * 0.185, 0.5, 0.305, 0.04, 0.045, 0.03, { em: 0.7 }); q.box('eye', s * 0.24, 0.55, 0.26, 0.14, 0.03, 0.05, { r: [0, s * 0.4, s * 0.4] }); for (let k = -1; k <= 1; k++) q.cyl('dark', s * 0.3, 0.26 + k * 0.05, 0.42, 0.014, 0.42, 0.014, { r: [0, 0, PI / 2 + k * 0.2] }); }); q.cone('lamp', 0, 0.84, 0.18, 0.16, 0.34, 0.1, { em: 0.2 }); },
      seat(q, p) { S.dais(q, 'hex', 'roof', 'wall2', 18, 4); q.hex('wall', 0, 24, -13, 40, 48, 12); q.hex('wall2', 0, 49, -13, 34, 6, 10); q.box('accent', 0, 22, -7.4, 24, 38, 2); q.box('dark', 0, 20, -6.8, 14, 30, 2); q.two(s => q.cyl('wall2', s * 10, 21, -5.4, 3, 36, 3)); q.box('wall2', 0, 40, -5.4, 28, 3, 4); q.two(s => { q.cyl('wall2', s * 15, 7, 8, 3.4, 9, 3.4); q.cone('#ffd9a6', s * 15, 14.6, 8, 4, 6, 4, { em: 0.35, t: 29, s: 3.7 }); }); S.stand(p.at(0, 3.4, 0), 'cloth', 'trim', 'skin', 0.8); p.sph('skin', 9, 12, -5, 6, 20, 6, { r: [-0.2, 0, -0.7] }); } },
  });

  /* ---------- p0290 · a city that is a sundial ---------- */
  settle('p0290', {
    pal: { ground: '#a58a4a', wall: '#d2b56a', wall2: '#bb9a50', roof: '#e0a62a', roof2: '#3f6fc0', wood: '#6f5528', road: '#cdb47a', curb: '#8f7434', plaza: '#d8c088', lamp: '#fff0a0', accent: '#f2c230', dark: '#3a2f1c', rubble: '#bb9a50' },
    air0: ['#1d8ad8', '#fff3b8', '#fffbe0', '#f0e2a6', 0.0008, 0.76, [-0.72, 0.62, 0.32], 1.42, 2],
    sky: [[-1750, 1150, -900, 420, '#fff7c8', 0]],
    land: { form: 'plain', near: 300, far: 700 },
    plan: 'rings', road: ['strip', 13], court: 44,
    kinds: {
      house: { w: [12, 16], h: [10, 14], make(q, w, h, r) { q.cyl('wall', 0, h * 0.38, 0, w * 0.92, h * 0.76, w * 0.92); q.cyl('wall2', 0, h * 0.78, 0, w, h * 0.07, w); q.disc('accent', 0, h * 0.83, 0, w * 0.84, h * 0.04, w * 0.84); q.around(12, w * 0.34, (x, z, a, i) => q.box(i % 3 ? 'wood' : 'dark', x, h * 0.86, z, 0.5, 0.2, i % 3 ? 1 : 1.8, { r: [0, a, 0] })); q.box('roof2', 0, h * 0.98, -w * 0.06, 0.5, h * 0.3, w * 0.36, { r: [-0.6, 0, 0] }); S.door(q, 'roof2', w * 0.18, h * 0.42, w * 0.45, 'wall2'); q.around(5, w * 0.455, (x, z, a) => q.box('lamp', x, h * 0.46, z, 1.4, h * 0.2, 0.4, { r: [0, a, 0], g: 1 }), 0.8); } },
      tall: { w: [10, 12], h: [36, 50], hp: 160, make(q, w, h, r) { q.box('wall2', 0, 1.6, 0, w, 3.2, w); q.tap('wall', 0, h * 0.46, 0, w * 0.5, h * 0.88, w * 0.5); q.cone('accent', 0, h * 0.95, 0, w * 0.42, h * 0.1, w * 0.42, { em: 0.15 }); for (const y of [0.2, 0.4, 0.6]) q.box('roof2', 0, h * y, 0, w * 0.54 - y * 2, 1, w * 0.54 - y * 2); const R = w * 0.36; q.disc('accent', 0, h * 0.75, w * 0.24, R * 2, 0.7, R * 2, { r: [PI / 2, 0, 0], em: 0.12 }); q.around(12, R * 0.8, (x, z) => q.box('dark', x, h * 0.75 + z, w * 0.24 + 0.4, 0.5, 0.5, 0.3)); q.box('dark', 0, h * 0.75 + R * 0.3, w * 0.24 + 0.5, 0.4, R * 0.7, 0.3); } },
      small: { w: [8, 9], h: [7, 9], empty: true, make(q, w, h, r) { q.cyl('wall2', 0, h * 0.24, 0, w * 0.4, h * 0.48, w * 0.4); q.disc('accent', 0, h * 0.56, 0, w * 0.96, h * 0.09, w * 0.96, { r: [0.35, 0, 0] }); q.box('dark', 0, h * 0.8, 0.4, 0.4, h * 0.44, w * 0.34, { r: [-0.3, 0, 0] }); } },
    },
    lamp: { step: 28, make(q) { q.box('wall2', 0, 0.7, 0, 1.8, 1.4, 1.8); q.lcyl('roof', 0, 3.6, 0, 0.5, 5.6, 0.5); q.disc('accent', 0, 6.8, 0, 2.2, 0.3, 2.2, { r: [PI / 2, 0, 0], em: 0.7 }); q.around(8, 1.5, (x, z) => q.lcone('accent', 0.02 + x, 6.8 + z, 0, 0.4, 0.9, 0.4, { r: [0, 0, -Math.atan2(x, z)], em: 0.7 })); } },
    props: { n: 22, radius: 1.8, make(q, r, i) { if (i % 2) { q.disc('accent', 0, 1.3, 0, 2.6, 0.6, 2.6, { r: [1.2, 0, 0] }); q.lsph('dark', 0, 1.4, 0.4, 0.7, 0.7, 0.4); } else { q.fru('lamp', 0, 0.8, 0, 1.6, 1.4, 1.6, { r: [PI, 0, 0], em: 0.2 }); q.fru('lamp', 0, 2.2, 0, 1.6, 1.4, 1.6, { em: 0.2 }); q.lcyl('wood', 0, 0.1, 0, 2, 0.3, 2); q.lcyl('wood', 0, 2.9, 0, 2, 0.3, 2); } } },
    deco: { n: 34, make(q, r, i) { if (i % 2) { q.box('wall2', 0, 0.4, 0, 6, 0.8, 1.6); q.two(s => q.lsph('#7fa03c', s * 2, 1.6, 0, 2, 1.8, 1.6)); } else for (let k = 0; k < 4; k++) q.lcyl('#8fae48', (r() - 0.5) * 3, 1.6, (r() - 0.5) * 3, 0.4, 3.2, 0.4); } },
    far: { n: 110, from: 300, make(q, r, i) { const h = 18 + r() * 60; if (i % 3) { q.tap('wall2', 0, h / 2 - 2, 0, h * 0.13, h + 4, h * 0.13); q.lcone('accent', 0, h * 1.05, 0, h * 0.12, h * 0.12, h * 0.12); } else { q.lcyl('wall', 0, 2, 0, h * 0.9, 6, h * 0.9); q.box('wall2', 0, h * 0.3, 0, 3, h * 0.6, h * 0.5, { r: [-0.6, 0, 0] }); } } },
    folk: { frame: 'robe', w: 0.96, top: 1.0, voice: 'bright', base: { dark: '#6f5528' },
      pals: [{ cloth: '#3f6fc0', trim: '#f2c230', skin: '#e8b84a', face: '#f2c230' }, { cloth: '#fff3d0', trim: '#e0762a', skin: '#e8b84a', face: '#ffd85a' }, { cloth: '#c0453a', trim: '#f2c230', skin: '#d9a43a', face: '#f0b030' }, { cloth: '#3f8f7a', trim: '#fff3d0', skin: '#e8b84a', face: '#f7cf4a' }],
      head: [['cyl', 'face', 0, 0.52, 0, 1.12, 0.22, 1.12, { r: [PI / 2, 0, 0] }], ['cyl', 'trim', 0, 0.52, -0.03, 1.26, 0.12, 1.26, { r: [PI / 2, 0, 0], l: 1 }], ['cone', 'dark', 0, 0.5, 0.26, 0.12, 0.5, 0.3, { r: [0.5, 0, 0] }], ['tiny', 'eye', 0.22, 0.62, 0.13, 0.14, 0.17, 0.08], ['tiny', 'eye', -0.22, 0.62, 0.13, 0.14, 0.17, 0.08], ['box', 'mouth', 0, 0.28, 0.13, 0.34, 0.07, 0.06, { m: 3 }], ['box', 'dark', 0, 0.98, 0.12, 0.06, 0.12, 0.05, { l: 2 }], ['box', 'dark', 0.46, 0.52, 0.12, 0.12, 0.06, 0.05, { l: 2 }], ['box', 'dark', -0.46, 0.52, 0.12, 0.12, 0.06, 0.05, { l: 2 }]] },
    king: { y: 25.5, scale: 13, trophy: 0.95, rest: -0.35, pal: { face: '#f7c93a', cloth: '#3f6fc0', trim: '#fff3d0' },
      head(q) { q.around(12, 0.76, (x, z, a, i) => q.cone('roof', x, 0.52 + z, -0.06, i % 2 ? 0.14 : 0.24, i % 2 ? 0.3 : 0.46, 0.1, { r: [0, 0, -a], em: 0.15 })); q.around(12, 0.49, (x, z, a, i) => q.box('dark', x, 0.52 + z, 0.115, 0.04, i % 3 ? 0.07 : 0.15, 0.03, { r: [0, 0, -a] })); q.two(s => { q.sph('white', s * 0.22, 0.63, 0.11, 0.23, 0.2, 0.08); q.sph('eye', s * 0.22, 0.62, 0.15, 0.11, 0.13, 0.06); q.box('dark', s * 0.23, 0.77, 0.13, 0.28, 0.05, 0.06, { r: [0, 0, -s * 0.22] }); }); q.box('mouth', 0, 0.28, 0.12, 0.36, 0.06, 0.05); q.two(s => q.box('mouth', s * 0.2, 0.3, 0.12, 0.1, 0.05, 0.05, { r: [0, 0, s * 0.7] })); },
      seat(q, p) { q.disc('accent', 0, 1.4, 0, 46, 2.8, 46); q.around(12, 20, (x, z, a, i) => q.box('dark', x, 3, z, i % 3 ? 1 : 2, 0.5, i % 3 ? 3 : 5, { r: [0, a, 0] })); q.cyl('wall2', 0, 4, 0, 26, 3, 26); q.box('roof2', 0, 26, -13, 2.4, 54, 22, { r: [-0.5, 0, 0] }); S.sit(p.at(0, 4, 0), 'cloth', 'trim', 'skin', 0.92); } },
  });

  /* ---------- p0339 · living in the bones of something enormous ---------- */
  const ribs = (q, w, h, n, L, t = 0.9) => { for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * (L / n), f = 1 - Math.abs(i - (n - 1) / 2) / n * 0.5; q.two(s => { q.lcyl('bone', s * w * 0.42 * f, h * 0.36 * f, z, t, h * 0.76 * f, t, { r: [0, 0, s * 0.12] }); q.lcyl('bone', s * w * 0.24 * f, h * 0.84 * f, z, t, h * 0.42 * f, t, { r: [0, 0, s * 0.95] }); }); } };
  settle('p0339', {
    pal: { ground: '#a98a68', bone: '#e2d8bc', bone2: '#c9bd9c', wall: '#8f5b45', wall2: '#a8705a', roof: '#c4553d', wood: '#5d4030', road: '#c0a888', curb: '#d6caa8', plaza: '#c7b28f', lamp: '#ff9d4a', accent: '#d9432f', dark: '#2b1c18', rubble: '#d6caa8' },
    air0: ['#6a8fd0', '#ffd2a4', '#ffead0', '#eebf92', 0.001, 0.76, [0.84, 0.44, -0.28], 1.36, 2],
    sky: [[1500, 380, -2000, 420, '#ffb488', 0]],
    land: { form: 'dunes', k: 0.7, near: 274, far: 620 },
    plan: 'scatter', road: ['planks', 13],
    kinds: {
      house: { w: [14, 18], h: [12, 16], make(q, w, h, r) { q.dome(r() < 0.5 ? 'wall' : 'wall2', 0, 0, 0, w * 0.84, h * 1.5, w * 1.02); ribs(q, w * 1.0, h, 5, w * 1.05); q.lcyl('bone2', 0, h * 0.94, 0, 1.4, w * 1.16, 1.4, { r: [PI / 2, 0, 0] }); for (let i = -2; i <= 2; i++) q.lcone('bone2', 0, h * 1.04, i * w * 0.2, 1, 2.2, 1); S.door(q, 'dark', w * 0.22, h * 0.4, w * 0.48, 'roof'); q.two(s => q.lsph('lamp', s * w * 0.2, h * 0.36, w * 0.5, 1.3, 1.6, 1.3, { g: 1, em: 0.8 })); } },
      tall: { w: [13, 15], h: [32, 44], hp: 160, make(q, w, h, r) { for (let i = 0; i < 8; i++) { const y = h * (0.05 + i * 0.094), f = 1 - i * 0.055; q.cyl(i % 2 ? 'bone' : 'bone2', Math.sin(i * 0.5) * w * 0.05, y, Math.cos(i * 0.7) * w * 0.04, w * 0.42 * f, h * 0.088, w * 0.42 * f); if (i % 2) q.two(s => q.lcone('bone', s * w * 0.36 * f, y, 0, 1.6, w * 0.46 * f, 1.6, { r: [0, 0, -s * 1.3] })); } const u = h * 0.86; q.sph('bone', 0, u, 0, w * 0.7, h * 0.18, w * 0.8); q.box('bone', 0, u - h * 0.07, w * 0.28, w * 0.36, h * 0.08, w * 0.4); q.two(s => { q.sph('dark', s * w * 0.16, u, w * 0.34, w * 0.2, h * 0.06, w * 0.16); q.lsph('lamp', s * w * 0.16, u, w * 0.38, 1.4, 1.4, 1, { g: 1, em: 1 }); q.lcone('bone2', s * w * 0.42, u + h * 0.07, -1, 1.6, h * 0.16, 1.6, { r: [0, 0, -s * 0.7] }); }); } },
      small: { w: [8, 10], h: [9, 11], empty: true, make(q, w, h, r) { q.two(s => q.two(t => q.lcyl('bone', s * w * 0.2, h * 0.42, t * w * 0.2, 0.6, h * 0.98, 0.6, { r: [-t * 0.3, 0, s * 0.3] }))); q.lsph('accent', 0, h * 0.3, 0, w * 0.36, h * 0.24, w * 0.36); q.lcone('#ffd9a6', 0, h * 0.14, 0, w * 0.3, h * 0.3, w * 0.3, { em: 0.35, t: 29, s: 3.7 }); } },
    },
    lamp: { step: 27, make(q) { q.lcyl('bone', 0, 3.4, 0, 0.6, 6.8, 0.6, { r: [0.08, 0, 0] }); q.lsph('bone', 0, 0.6, 0, 1.4, 1.2, 1.4); q.lcyl('bone2', 0, 6.6, 0.8, 0.4, 2, 0.4, { r: [1.2, 0, 0] }); q.lsph('lamp', 0, 5.6, 1.6, 1.2, 1.4, 1.2, { em: 1 }); } },
    props: { n: 26, radius: 1.8, make(q, r, i) { if (i % 2) { q.lcyl('bone', 0, 0.8, 0, 0.8, 3.4, 0.8, { r: [0, 0, PI / 2] }); q.two(s => { q.lsph('bone', s * 1.7, 1.1, 0.3, 1, 1, 1); q.lsph('bone', s * 1.7, 0.7, -0.3, 1, 1, 1); }); } else { q.lsph('bone2', 0, 1.2, 0, 2.2, 2, 2.4); q.two(s => q.tiny('dark', s * 0.5, 1.3, 1, 0.6, 0.7, 0.4)); } } },
    deco: { n: 30, make(q, r) { q.lcone('bone', 0, 2.4, 0, 1.2, 5 + r() * 5, 1.2, { r: [0.4, 0, 0.2] }); q.lcone('bone2', 1.6, 1.4, 0.8, 0.8, 3, 0.8, { r: [0.6, 0, -0.3] }); } },
    far: { n: 60, from: 320, make(q, r, i) { const h = 26 + r() * 54; if (i % 4 === 0) { q.sph('bone', 0, h * 0.3, 0, h * 0.8, h * 0.66, h); q.box('bone', 0, h * 0.1, h * 0.46, h * 0.5, h * 0.26, h * 0.5); q.two(s => q.sph('dark', s * h * 0.2, h * 0.36, h * 0.4, h * 0.2, h * 0.18, h * 0.2)); } else ribs(q, h * 0.9, h, 7, h * 1.7, h * 0.05); } },
    folk: { frame: 'stout', w: 0.94, top: 1.1, voice: 'grunt', base: { pants: '#d9cfae', skin: '#ece2c6', dark: '#2b1c18', bone: '#ece2c6' },
      // skeletons, dressed
      pals: [{ cloth: '#c4553d', trim: '#ece2c6' }, { cloth: '#7a5f9a', trim: '#d9432f' }, { cloth: '#d9a23a', trim: '#ece2c6' }, { cloth: '#5f7f8a', trim: '#ece2c6' }],
      head: [['sph', 'bone', 0, 0.36, -0.06, 0.72, 0.74, 0.7], ['sph', 'bone', 0, 0.42, 0.08, 0.86, 0.82, 0.7], ['box', 'bone', 0, 0.06, 0.26, 0.44, 0.22, 0.36], ['sph', 'dark', 0.19, 0.44, 0.38, 0.24, 0.26, 0.16], ['sph', 'dark', -0.19, 0.44, 0.38, 0.24, 0.26, 0.16], ['tiny', 'dark', 0, 0.24, 0.44, 0.1, 0.14, 0.08, { l: 1 }], ['box', 'dark', 0, 0.02, 0.45, 0.34, 0.05, 0.04, { m: 4 }], ['cone', 'bone', 0.42, 0.8, 0, 0.16, 0.6, 0.16, { r: [0, 0, -0.6] }], ['cone', 'bone', -0.42, 0.8, 0, 0.16, 0.6, 0.16, { r: [0, 0, 0.6] }]] },
    king: { y: 24, scale: 11, trophy: 0.86, rest: -0.35, pal: { skin: '#f2ead0', cloth: '#d9432f', bone: '#f2ead0' }, room: 21,
      head(q) { q.two(s => { q.cone('bone', s * 0.62, 1.06, 0, 0.26, 1.1, 0.26, { r: [0, 0, -s * 0.95] }); q.cone('bone', s * 1.0, 1.5, 0.02, 0.18, 0.8, 0.18, { r: [0, 0, -s * 0.1] }); q.lsph('lamp', s * 0.19, 0.44, 0.42, 0.12, 0.12, 0.1, { em: 1 }); }); for (let i = -2; i <= 2; i++) q.box('bone', i * 0.08, -0.08, 0.44, 0.06, 0.14, 0.06); q.cyl('#e0b04a', 0, 0.84, 0, 0.64, 0.12, 0.6); for (let i = -2; i <= 2; i++) q.cone('bone', i * 0.13, 1.08 - Math.abs(i) * 0.04, 0.12 - Math.abs(i) * 0.05, 0.1, 0.44 - Math.abs(i) * 0.05, 0.1, { r: [0, 0, -i * 0.14] }); q.box('dark', 0.24, 0.72, 0.3, 0.02, 0.3, 0.08, { r: [0.5, 0, 0.6] }); },
      seat(q, p) { q.cyl('bone2', 0, 1.6, 0, 40, 3.2, 38); q.at(0, 0, -9).two(s => { for (let i = 0; i < 5; i++) { q.cyl('bone', s * (7 + i * 3.4), 24 - i * 1.4, -9 - i * 0.6, 1.8, 40 - i * 4, 1.8, { r: [0, 0, -s * (0.1 + i * 0.13)] }); } }); q.sph('bone', 0, 6.6, 0, 24, 10, 20); q.two(s => { q.sph('bone', s * 11, 5, 8, 9, 8, 11); q.sph('dark', s * 11, 6, 13, 3.4, 3.4, 2.4); }); S.sit(p.at(0, 3.6, 0), 'cloth', 'bone', 'skin', 0.92); p.two(s => p.sph('bone', s * 8, 20.6, 0, 6, 5, 6)); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/dune3.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;

  /* ---------- p0367 · pinwheels, thousands ---------- */
  const pinwheel = (q, x, y, z, R, cs, r, sf, speed, yaw = 0) => { const w = q.at(x, y, z, yaw), n = 4; const h = w.at(0, 0, 0); for (let i = 0; i < n; i++) { const b = h.at(0, 0, 0); b.n.r[2] = (i / n) * TAU; b.box(cs[i % cs.length], R * 0.26, R * 0.46, 0, R * 0.46, R * 0.9, 0.16, { r: [0, 0.5, 0] }); b.box(cs[(i + 1) % cs.length], R * 0.12, R * 0.3, 0.2, R * 0.26, R * 0.5, 0.14, { r: [0, 0.5, 0.3] }); } h.lsph('lamp', 0, 0, 0.3, R * 0.2, R * 0.2, R * 0.2); if (sf) sf.turning.push([h.n, 2, speed]); return h; };
  settle('p0367', {
    pal: { ground: '#a99a6c', wall: '#e8d5ae', wall2: '#cdb68a', roof: '#e8503a', roof2: '#2fa6a0', wood: '#8a6a44', road: '#d8c79c', curb: '#a89468', plaza: '#dccba2', lamp: '#ffe07a', accent: '#f5b321', blue: '#3f78d8', dark: '#3a3226', rubble: '#cdb68a' },
    air0: ['#2a93e6', '#d9f3ff', '#ffffff', '#d3e6e2', 0.0009, 0.78, [-0.4, 0.78, 0.46], 1.26, 2],
    land: { form: 'dunes', k: 0.5, near: 270, far: 640 },
    plan: 'avenue', road: ['slabs', 15],
    kinds: {
      house: { w: [12, 15], h: [14, 18], make(q, w, h, r, sf) { const c = ['roof', 'roof2', 'blue'][Math.floor(r() * 3)]; q.box('wall', 0, h * 0.32, 0, w * 0.86, h * 0.64, w * 0.78); q.box('wall2', 0, 0.6, 0, w * 0.94, 1.2, w * 0.86); q.box(c, 0, h * 0.67, 0, w * 0.96, h * 0.06, w * 0.88); for (let i = 0; i < 4; i++) q.box('wall', (i - 1.5) * w * 0.17, h * 0.86, -w * 0.16, w * 0.1, h * 0.34, w * 0.3); q.box(c, 0, h * 1.04, -w * 0.16, w * 0.72, h * 0.05, w * 0.38); S.door(q, c, w * 0.18, h * 0.38, w * 0.4, 'wall2'); q.two(s => q.box('lamp', s * w * 0.27, h * 0.38, w * 0.395, w * 0.12, h * 0.18, 0.3, { g: 1 })); q.lcyl('wood', w * 0.36, h * 0.9, w * 0.3, 0.3, h * 0.6, 0.3); pinwheel(q, w * 0.36, h * 1.2, w * 0.33, w * 0.24, ['roof', 'accent'], r, r() < 0.4 ? sf : null, 2 + r()); } },
      tall: { w: [10, 12], h: [36, 48], hp: 130, make(q, w, h, r, sf) { q.tap('wall', 0, h * 0.4, 0, w * 0.5, h * 0.8, w * 0.5); for (const y of [0.18, 0.36, 0.54]) q.cyl(y > 0.3 && y < 0.4 ? 'roof2' : 'roof', 0, h * y, 0, w * 0.52, h * 0.05, w * 0.52); q.lcyl('wood', 0, h * 0.8, w * 0.2, 0.7, w * 0.4, 0.7, { r: [PI / 2, 0, 0] }); const c = r() < 0.5 ? ['roof', 'accent', 'roof2', 'wall'] : ['blue', 'wall', 'roof', 'accent']; pinwheel(q, 0, h * 0.8, w * 0.42, h * 0.27, c, r, sf, 0.7 + r() * 0.5); S.door(q, 'wood', w * 0.2, h * 0.12, w * 0.24); q.lsph('accent', 0, h * 0.82, 0, w * 0.4, w * 0.4, w * 0.4); } },
      small: { w: [8, 10], h: [9, 11], empty: true, make(q, w, h, r, sf) { q.box('wood', 0, 1.6, 0, w * 0.7, 0.8, w * 0.5); q.two(s => q.box('wood', s * w * 0.3, h * 0.36, -w * 0.2, 0.4, h * 0.72, 0.4)); q.box('accent', 0, h * 0.72, 0, w * 0.86, 0.4, w * 0.6, { r: [0.2, 0, 0] }); for (let i = -1; i <= 1; i++) { q.lcyl('wood', i * w * 0.24, h * 0.32, 0, 0.16, h * 0.4, 0.16); pinwheel(q, i * w * 0.24, h * 0.54, 0.3, 1.5, [['roof', 'accent'], ['roof2', 'wall'], ['blue', 'accent']][i + 1], r, null, 0); } } },
    },
    lamp: { step: 24, make(q, r, sf) { q.lcyl('wood', 0, 3.4, 0, 0.3, 6.8, 0.3); pinwheel(q, 0, 7, 0.4, 1.9, ['roof', 'accent', 'roof2', 'blue'], r, null, 0); q.lsph('lamp', 0, 4.6, 0.7, 0.9, 1.1, 0.9, { em: 0.9 }); } },
    props: { n: 26, radius: 1.8, make(q, r, i) { if (i % 2) { q.lsph(['roof', 'roof2', 'accent'][i % 3], 0, 1.2, 0, 2.3, 2.3, 2.3); q.ltor('wall', 0, 1.2, 0, 1.66, 1.6, 1.66); } else { q.lcyl('wood', 0, 1.6, 0, 0.26, 3.2, 0.26); pinwheel(q, 0, 3.2, 0.2, 1.8, ['blue', 'accent'], r, null, 0); } } },
    deco: { n: 60, make(q, r) { for (let i = 0; i < 3; i++) { const x = (r() - 0.5) * 6, z = (r() - 0.5) * 6, h = 2.6 + r() * 2.4; q.lcyl('wood', x, h / 2, z, 0.14, h, 0.14); q.fea(['roof', 'accent', 'roof2', 'blue'][i % 4], x + 0.5, h, z, 1.4, 0.7, 0.14); q.fea(['accent', 'roof', 'blue'][i % 3], x - 0.5, h, z, 1.4, 0.7, 0.14); q.fea(['roof2', 'blue', 'accent'][i % 3], x, h + 0.5, z, 0.7, 1.4, 0.14); } } },
    far: { n: 120, from: 300, make(q, r, i) { const h = 26 + r() * 50, c = [['roof', 'accent'], ['roof2', 'wall'], ['blue', 'accent']][i % 3]; q.tap('wall', 0, h * 0.4, 0, h * 0.09, h * 0.8 + 6, h * 0.09); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + r(); q.box(c[k % 2], Math.sin(a) * h * 0.17, h * 0.82 + Math.cos(a) * h * 0.17, 2, h * 0.14, h * 0.32, 0.5, { r: [0, 0.3, -a] }); } } },
    folk: { frame: 'round', w: 0.84, top: 1.2, voice: 'chirp', run: 7.2, base: { pants: '#8a6a44' },
      pals: [{ skin: '#f4d5b0', cloth: '#e8503a', trim: '#f5b321', b: '#fff3da' }, { skin: '#d9a27a', cloth: '#2fa6a0', trim: '#fff3da', b: '#e8503a' }, { skin: '#f0c79a', cloth: '#3f78d8', trim: '#e8503a', b: '#f5b321' }, { skin: '#c98f66', cloth: '#f5b321', trim: '#3f78d8', b: '#fff3da' }],
      head: [['sph', 'skin', 0, 0.3, 0, 0.78, 0.76, 0.74], ['dome', 'trim', 0, 0.42, -0.02, 0.86, 0.7, 0.84], ['cyl', 'dark', 0, 0.94, 0, 0.05, 0.36, 0.05, { l: 1 }], ['fea', 'cloth', 0.26, 1.12, 0, 0.52, 0.26, 0.08], ['fea', 'cloth', -0.26, 1.12, 0, 0.52, 0.26, 0.08], ['fea', 'b', 0, 1.38, 0, 0.26, 0.52, 0.08], ['fea', 'b', 0, 0.86, 0, 0.26, 0.4, 0.08], ['tiny', 'eye', 0.17, 0.32, 0.34, 0.13, 0.17, 0.08], ['tiny', 'eye', -0.17, 0.32, 0.34, 0.13, 0.17, 0.08], ['sph', '#ef8f7a', 0.28, 0.2, 0.27, 0.14, 0.1, 0.08, { l: 2 }], ['sph', '#ef8f7a', -0.28, 0.2, 0.27, 0.14, 0.1, 0.08, { l: 2 }], ['tiny', 'mouth', 0, 0.14, 0.34, 0.2, 0.08, 0.08, { m: 3.4 }]] },
    king: { y: 22.5, scale: 11, trophy: 0.72, rest: -0.3, pal: { cloth: '#e8503a', trim: '#f5b321', b: '#2fa6a0' },
      head(q) { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, x = Math.sin(a), y = Math.cos(a); q.fea(['cloth', 'b', 'trim', 'blue'][i % 4], x * 0.72, 1.2 + y * 0.72, -0.18, 0.44, 1.1, 0.08, { r: [0, 0.3, -a] }); } q.sph('lamp', 0, 1.2, -0.1, 0.3, 0.3, 0.2, { em: 0.4 }); q.tor('trim', 0, 0.42, 0, 0.6, 0.8, 0.58); q.two(s => { q.sph('white', s * 0.17, 0.33, 0.32, 0.2, 0.22, 0.1); q.sph('eye', s * 0.17, 0.33, 0.37, 0.11, 0.14, 0.07); q.sph('white', s * 0.13, 0.13, 0.34, 0.26, 0.11, 0.13, { r: [0, 0, s * 0.3] }); q.cone('white', s * 0.32, 0.17, 0.3, 0.1, 0.26, 0.1, { r: [0, 0, -s * 1.9] }); }); },
      seat(q, p, sf) { S.dais(q, 'cyl', 'wall2', 'wall', 19, 4); const a = q.at(0, 25, -11); pinwheel(a, 0, 0, 0, 27, ['roof', 'accent', 'roof2', 'blue'], null, sf, 0.35); q.cyl('wood', 0, 13, -12.4, 2.6, 26, 2.6); q.two(s => { q.cyl('wood', s * 16, 8, 8, 1, 16, 1); pinwheel(q, s * 16, 17, 8.6, 6, s > 0 ? ['roof', 'wall'] : ['blue', 'accent'], null, sf, s * 1.4); }); S.sprawl(p.at(0, 3, 0), 'cloth', 'trim', 'skin', 0.8); } },
  });

  /* ---------- p0414 · hollow cactus ---------- */
  const prickles = (q, x, y0, z, R, h, n) => { for (let i = 0; i < n; i++) { const a = i * 2.4, y = y0 + h * ((i + 0.5) / n); q.lcone('spine', x + Math.sin(a) * R, y, z + Math.cos(a) * R, 0.28, 1.9, 0.28, { r: [Math.cos(a) * 1.5, 0, -Math.sin(a) * 1.5] }); } };
  const flower = (q, c, x, y, z, R) => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; q.fea(c, x + Math.sin(a) * R * 0.45, y + R * 0.2, z + Math.cos(a) * R * 0.45, R * 0.42, R * 0.8, R * 0.16, { r: [0.8, a, 0] }); } q.lsph('lamp', x, y + R * 0.2, z, R * 0.4, R * 0.36, R * 0.4, { em: 0.4 }); };
  settle('p0414', {
    pal: { ground: '#b98a55', wall: '#4f9a52', wall2: '#3c8146', roof: '#6fb95a', spine: '#f3e8c2', wood: '#7a5a34', road: '#cfa06a', curb: '#8f6a3e', plaza: '#cfa46e', lamp: '#fff0a0', accent: '#f0508f', accent2: '#ff8a3a', dark: '#1f3324', rubble: '#3c8146' },
    air0: ['#1fa3c8', '#ffe7b0', '#fff6da', '#f2d8a0', 0.0009, 0.76, [0.6, 0.7, 0.38], 1.3, 2],
    land: { form: 'mesas', k: 0.45, near: 280, far: 700 },
    plan: 'spiral', road: ['stones', 13],
    kinds: {
      house: { w: [12, 16], h: [12, 17], make(q, w, h, r) { const c = r() < 0.5 ? 'wall' : 'wall2'; q.sph(c, 0, h * 0.46, 0, w * 0.98, h, w * 0.98); for (let i = 0; i < 4; i++) q.tor('roof', 0, h * 0.46, 0, h * 0.7, 1.6, w * 0.69, { r: [0, i * PI / 4, PI / 2] }); prickles(q, 0, h * 0.24, 0, w * 0.48, h * 0.5, 9); flower(q, r() < 0.6 ? 'accent' : 'accent2', 0, h * 0.94, 0, w * 0.34); S.door(q, 'dark', w * 0.2, h * 0.34, w * 0.44, 'wood'); q.two(s => q.lsph('lamp', s * w * 0.24, h * 0.52, w * 0.4, 1.8, 1.8, 1.2, { g: 1 })); } },
      tall: { w: [13, 15], h: [32, 44], hp: 150, make(q, w, h, r) { const c = 'wall2'; q.cyl(c, 0, h * 0.44, 0, w * 0.44, h * 0.88, w * 0.44); q.dome(c, 0, h * 0.88, 0, w * 0.44, w * 0.44, w * 0.44); q.around(8, w * 0.215, (x, z) => q.lcyl('roof', x, h * 0.435, z, 0.7, h * 0.87, 0.7)); for (const [s, y, L] of [[-1, 0.42, 0.3], [1, 0.56, 0.24]]) { q.cyl('wall', s * w * 0.34, h * y, 0, w * 0.24, w * 0.4, w * 0.24, { r: [0, 0, PI / 2] }); q.cyl('wall', s * w * 0.52, h * (y + L * 0.5), 0, w * 0.26, h * L, w * 0.26); q.sph('wall', s * w * 0.52, h * y, 0, w * 0.27, w * 0.27, w * 0.27); q.dome('wall', s * w * 0.52, h * (y + L), 0, w * 0.26, w * 0.26, w * 0.26); flower(q, 'accent', s * w * 0.52, h * (y + L) + w * 0.12, 0, 3.4); } prickles(q, 0, h * 0.2, 0, w * 0.23, h * 0.66, 9); flower(q, 'accent2', 0, h * 0.97, 0, 5); S.door(q, 'dark', w * 0.2, h * 0.13, w * 0.215, 'wood'); for (const y of [0.3, 0.68]) q.lsph('lamp', 0, h * y, w * 0.21, 1.8, 2, 1.2, { g: 1 }); } },
      small: { w: [7, 9], h: [7, 10], empty: true, make(q, w, h, r) { for (const [x, y, s, t] of [[0, 0.3, 1, 0], [0.24, 0.66, 0.7, -0.5], [-0.24, 0.7, 0.6, 0.6]]) q.sph('wall', x * w, h * y, 0, w * 0.6 * s, h * 0.62 * s, w * 0.24, { r: [0, 0, t] }); for (let i = 0; i < 4; i++) q.lsph('accent', (i - 1.5) * w * 0.17, h * (0.86 + (i % 2) * 0.1), 0, 1.4, 1.6, 1.4); } },
    },
    lamp: { step: 26, make(q) { q.lcyl('wall', 0, 2.2, 0, 1, 4.4, 1); q.lcyl('wall', 0.9, 3, 0, 0.6, 1.8, 0.6); flower(q, 'accent2', 0, 4.4, 0, 2.2); } },
    props: { n: 26, radius: 1.7, make(q, r, i) { if (i % 2) { q.fru('#c2603a', 0, 0.9, 0, 2.2, 1.8, 2.2, { r: [PI, 0, 0] }); q.lsph('wall', 0, 2.4, 0, 1.6, 1.8, 1.6); q.lsph('accent', 0, 3.4, 0, 0.7, 0.6, 0.7); } else q.lsph('accent', 0, 0.9, 0, 1.7, 2.2, 1.7); } },
    deco: { n: 44, make(q, r, i) { const h = 3 + r() * 5; if (i % 3) { q.lcyl('wall', 0, h * 0.5, 0, 1.4, h, 1.4); q.lsph('wall', 0, h, 0, 1.4, 1.4, 1.4); q.lsph('accent', 0, h + 0.8, 0, 0.9, 0.8, 0.9); } else { q.lsph('wall2', 0, 1.2, 0, 3.2, 2.8, 3.2); q.lsph('accent2', 0, 2.7, 0, 1.3, 1, 1.3); } } },
    far: { n: 150, from: 295, make(q, r, i) { const h = 14 + r() * 30; q.cyl('wall2', 0, h * 0.5 - 2, 0, h * 0.17, h, h * 0.17); q.sph('wall2', 0, h - 2, 0, h * 0.17, h * 0.17, h * 0.17); if (i % 3) for (const s of [-1, 1]) { q.cyl('wall2', s * h * 0.17, h * (0.44 + s * 0.08), 0, h * 0.1, h * 0.24, h * 0.1, { r: [0, 0, PI / 2] }); q.cyl('wall2', s * h * 0.27, h * (0.58 + s * 0.08), 0, h * 0.11, h * 0.32, h * 0.11); } } },
    folk: { frame: 'stout', w: 0.86, top: 1.25, voice: 'puff', cap: '#2c5a30', base: { pants: '#3c8146', spine: '#f3e8c2', mouth: '#6a2a3a' },
      pals: [{ skin: '#5fae55', cloth: '#5fae55', trim: '#e8c06a', f: '#f0508f' }, { skin: '#4a9a68', cloth: '#4a9a68', trim: '#d9703a', f: '#ff8a3a' }, { skin: '#86bd4a', cloth: '#86bd4a', trim: '#8a5a34', f: '#fff0f5' }, { skin: '#3f8a4a', cloth: '#3f8a4a', trim: '#f3e8c2', f: '#ffd23f' }],
      head: [['sph', 'skin', 0, 0.42, 0, 0.8, 1.0, 0.78], ['cone', 'spine', 0.42, 0.62, 0.05, 0.07, 0.34, 0.07, { r: [0, 0, -1.2], l: 1 }], ['cone', 'spine', -0.42, 0.62, 0.05, 0.07, 0.34, 0.07, { r: [0, 0, 1.2], l: 1 }], ['cone', 'spine', 0.42, 0.24, 0.05, 0.07, 0.34, 0.07, { r: [0, 0, -1.9], l: 1 }], ['cone', 'spine', -0.42, 0.24, 0.05, 0.07, 0.34, 0.07, { r: [0, 0, 1.9], l: 1 }], ['fea', 'f', 0.14, 1.0, 0, 0.36, 0.3, 0.3, { r: [0, 0, -0.5] }], ['fea', 'f', -0.14, 1.0, 0, 0.36, 0.3, 0.3, { r: [0, 0, 0.5] }], ['tiny', '#ffe07a', 0, 1.04, 0.04, 0.2, 0.2, 0.2, { l: 1 }], ['tiny', 'eye', 0.17, 0.5, 0.35, 0.13, 0.17, 0.09], ['tiny', 'eye', -0.17, 0.5, 0.35, 0.13, 0.17, 0.09], ['tiny', 'mouth', 0, 0.28, 0.37, 0.24, 0.09, 0.08, { m: 3.4 }]],
      torso: [['cone', 'spine', 0.6, 0.7, 0.3, 0.08, 0.4, 0.08, { r: [0.6, 0, -1.2], l: 2 }], ['cone', 'spine', -0.6, 0.7, 0.3, 0.08, 0.4, 0.08, { r: [0.6, 0, 1.2], l: 2 }], ['cone', 'spine', 0.2, 0.4, 0.62, 0.08, 0.36, 0.08, { r: [1.5, 0, 0], l: 2 }]] },
    king: { y: 23, scale: 11.5, trophy: 0.92, rest: -0.4, pal: { skin: '#4c9a4e', cloth: '#4c9a4e', f: '#f0508f' },
      head(q) { for (let i = 0; i < 9; i++) { const a = i * TAU / 9; q.fea(i % 2 ? 'accent' : 'accent2', Math.sin(a) * 0.36, 0.98, Math.cos(a) * 0.36, 0.3, 0.62, 0.1, { r: [0.75, a, 0] }); } q.sph('lamp', 0, 1.04, 0, 0.4, 0.24, 0.4, { em: 0.4 }); for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 0.1 + (i / 14) * 0.7; if (Math.cos(a) > 0.5) continue; q.cone('spine', Math.sin(a) * 0.42, y, Math.cos(a) * 0.4, 0.05, 0.36, 0.05, { r: [Math.cos(a) * 1.5, 0, -Math.sin(a) * 1.5] }); } S.eyes(q, 0.17, 0.5, 0.33, 0.24, 'eye', { lid: 'skin', slant: -0.3, tip: 0.3 }); q.box('mouth', 0, 0.26, 0.385, 0.32, 0.05, 0.05); q.two(s => q.cone('spine', s * 0.09, 0.22, 0.4, 0.05, 0.12, 0.05, { r: [PI, 0, 0] })); },
      seat(q, p) { q.cyl('#c2603a', 0, 3, 0, 32, 6, 32); q.tor('#d9784a', 0, 6, 0, 23, 14, 23); q.cyl('wood', 0, 6.2, 0, 29, 0.8, 29); q.around(7, 21, (x, z, a, i) => { const h = 9 + (i % 3) * 5; q.cyl('wall2', x, h / 2, z, 4, h, 4); q.dome('wall2', x, h, z, 4, 4, 4); flower(q, i % 2 ? 'accent' : 'accent2', x, h + 1.4, z, 4.4); }, 0.45); p.sph('cloth', 0, 12, 0, 18, 16, 17); p.around(10, 8.9, (x, z, a) => p.lcyl('roof', x * 0.96, 12, z * 0.92, 1.1, 12, 1.1)); p.two(s => { p.cyl('cloth', s * 11, 13, 1, 4.4, 9, 4.4, { r: [0, 0, PI / 2 - s * 0.3] }); p.cyl('cloth', s * 15, 17.4, 1, 4.6, 8, 4.6); p.dome('cloth', s * 15, 21.4, 1, 4.6, 4.6, 4.6); }); prickles(p, 0, 6, 0, 9, 12, 14); } },
  });

  /* ---------- p0479 · slabs stood on end ---------- */
  settle('p0479', {
    pal: { ground: '#7f8f42', wall: '#a39d92', wall2: '#8a857c', roof: '#b9b3a6', moss: '#7d9a45', wood: '#6b5236', road: '#a8a294', curb: '#7f7a70', plaza: '#aca697', lamp: '#ffc46b', accent: '#d9693a', dark: '#2f2d2a', paint: '#d9693a', rubble: '#8a857c' },
    air0: ['#3a90d8', '#e6f3d2', '#ffffff', '#d6e6c2', 0.0009, 0.78, [-0.8, 0.5, 0.34], 1.34, 2],
    sky: [[1200, 900, -2400, 260, '#f0e6d0', 0]],
    land: { form: 'hills', k: 0.5, near: 280, far: 640 },
    plan: 'rings', road: ['stones', 14], court: 42,
    kinds: {
      house: { w: [14, 18], h: [10, 14], make(q, w, h, r) { const t = (r() - 0.5) * 0.1; q.two(s => q.box('wall', s * w * 0.32, h * 0.36, 0, w * 0.17, h * 0.74, w * 0.7, { r: [0, 0, t] })); q.box('wall2', 0, h * 0.36, -w * 0.32, w * 0.6, h * 0.72, w * 0.14); q.box('roof', 0, h * 0.84, 0, w * 1.06, h * 0.22, w * 0.98, { r: [t, 0, -t] }); q.box('moss', w * 0.1, h * 0.96, -w * 0.1, w * 0.7, h * 0.05, w * 0.6, { r: [t, 0, -t] }); q.box('dark', 0, h * 0.34, w * 0.16, w * 0.46, h * 0.66, 0.6); q.lcone('#ffd9a6', 0, 1.6, w * 0.28, 2.4, 3, 2.4, { g: 1, em: 0.35, t: 29, s: 3.7 }); q.two(s => { q.box('paint', s * w * 0.32, h * 0.4, w * 0.355, 1.4, 1.4, 0.2, { r: [0, 0, PI / 4] }); q.box('paint', s * w * 0.32, h * 0.56, w * 0.355, 1.6, 0.4, 0.2); }); } },
      tall: { w: [11, 14], h: [30, 42], hp: 220, make(q, w, h, r) { q.box('wall', 0, h * 0.42, 0, w * 0.6, h * 0.86, w * 0.44, { r: [(r() - 0.5) * 0.08, 0, (r() - 0.5) * 0.08] }); q.box('wall2', 0, h * 0.86, 0, w * 0.5, h * 0.1, w * 0.4); q.box('moss', 0, h * 0.915, 0, w * 0.46, h * 0.02, w * 0.38); q.box('wall2', -w * 0.36, h * 0.16, w * 0.1, w * 0.3, h * 0.32, w * 0.34, { r: [0, 0, 0.12] }); q.box('wall2', w * 0.36, h * 0.12, 0, w * 0.26, h * 0.24, w * 0.36, { r: [0, 0, -0.1] }); q.tor('paint', 0, h * 0.62, w * 0.23, w * 0.26, 3, w * 0.26, { r: [PI / 2, 0, 0] }); q.box('paint', 0, h * 0.4, w * 0.23, 1.2, h * 0.16, 0.4); for (let i = -1; i <= 1; i++) q.box('paint', 0, h * 0.4 + i * 3, w * 0.235, 4, 0.8, 0.4); q.box('lamp', 0, h * 0.62, w * 0.225, 2, 2, 0.5, { g: 1 }); } },
      small: { w: [9, 11], h: [9, 12], empty: true, make(q, w, h, r) { q.two(s => q.box('wall2', s * w * 0.3, h * 0.42, 0, w * 0.2, h * 0.84, w * 0.26, { r: [0, 0, (r() - 0.5) * 0.1] })); q.box('wall', 0, h * 0.92, 0, w * 0.98, h * 0.17, w * 0.32); } },
    },
    lamp: { step: 30, make(q, r) { q.box('wall2', 0, 1.8, 0, 1.6, 3.6, 1.3, { r: [0, r(), 0.06] }); q.lcone('#ffd9a6', 0, 4.8, 0, 1.5, 2.6, 1.5, { em: 0.35, t: 29, s: 3.7 }); } },
    props: { n: 24, radius: 1.9, make(q, r, i) { if (i % 3) q.lsph('wall', 0, 1.2, 0, 2.8, 2.4, 2.5, { r: [0, r() * 3, 0] }); else { q.cyl('wall2', 0, 1.6, 0, 3.2, 0.9, 3.2, { r: [PI / 2, 0, 0] }); q.cyl('dark', 0, 1.6, 0, 1, 1, 1, { r: [PI / 2, 0, 0] }); } } },
    deco: { n: 50, make(q, r, i) { if (i % 2) for (let k = 0; k < 5; k++) q.lcone('moss', (r() - 0.5) * 3, 1, (r() - 0.5) * 3, 0.4, 2.4 + r(), 0.4); else { q.lsph('wall2', 0, 0.5, 0, 2.6, 1.8, 2.2); q.lsph('moss', 0.3, 1.1, 0, 1.8, 0.9, 1.6); } } },
    far: { n: 120, from: 300, make(q, r, i) { const h = 18 + r() * 38; if (i % 3) q.box(i % 2 ? 'wall' : 'wall2', 0, h * 0.44, 0, h * 0.4, h, h * 0.26, { r: [(r() - 0.5) * 0.24, 0, (r() - 0.5) * 0.24] }); else { q.two(s => q.box('wall2', s * h * 0.36, h * 0.36, 0, h * 0.24, h * 0.8, h * 0.28)); q.box('wall', 0, h * 0.84, 0, h * 1.14, h * 0.2, h * 0.34); } } },
    folk: { frame: 'coat', w: 1.06, top: 1.05, voice: 'grunt', run: 5.4, blood: '#6a5a4a', cap: '#57524a', base: { dark: '#6f6a61', skin: '#a39d92' },
      pals: [{ cloth: '#a39d92', trim: '#7d9a45' }, { cloth: '#8a857c', trim: '#d9693a' }, { cloth: '#b0a68a', trim: '#7d9a45' }, { cloth: '#9a8f86', trim: '#5f86a8' }],
      head: [['box', 'cloth', 0, 0.42, 0, 0.7, 0.9, 0.6], ['box', 'cloth', 0, 0.68, 0.24, 0.78, 0.16, 0.3], ['box', 'cloth', 0, 0.4, 0.36, 0.2, 0.5, 0.24], ['box', 'dark', 0.2, 0.55, 0.31, 0.2, 0.12, 0.06], ['box', 'dark', -0.2, 0.55, 0.31, 0.2, 0.12, 0.06], ['box', 'mouth', 0, 0.09, 0.31, 0.32, 0.07, 0.06, { m: 3 }], ['box', 'trim', 0, 0.9, 0, 0.74, 0.1, 0.64], ['tiny', '#ffc46b', 0.2, 0.55, 0.33, 0.08, 0.08, 0.05, { em: 1, l: 1 }], ['tiny', '#ffc46b', -0.2, 0.55, 0.33, 0.08, 0.08, 0.05, { em: 1, l: 1 }]] },
    king: { y: 25, scale: 11.5, trophy: 0.92, rest: -0.4, hp: 520, pal: { cloth: '#8f897e', trim: '#7d9a45', skin: '#a39d92' },
      head(q) { q.box('cloth', 0, 0.42, 0, 0.78, 1.04, 0.62); for (let i = -2; i <= 2; i++) q.box(i % 2 ? 'wall2' : 'roof', i * 0.19, 1.22 - Math.abs(i) * 0.06, 0, 0.15, 0.5 - Math.abs(i) * 0.08, 0.2, { r: [0, 0, -i * 0.08] }); q.box('moss', 0, 0.97, 0, 0.86, 0.1, 0.7); for (let i = -2; i <= 2; i++) q.box('moss', i * 0.13, -0.14 + Math.abs(i) * 0.05, 0.3, 0.12, 0.42 - Math.abs(i) * 0.08, 0.12); q.two(s => { q.box('paint', s * 0.3, 0.24, 0.33, 0.04, 0.3, 0.03); q.box('paint', s * 0.38, 0.24, 0.32, 0.04, 0.24, 0.03); q.sph('lamp', s * 0.2, 0.55, 0.32, 0.12, 0.1, 0.08, { em: 1 }); }); q.tor('paint', 0, 0.8, 0.41, 0.1, 0.4, 0.1, { r: [PI / 2, 0, 0] }); },
      seat(q, p) { q.box('wall2', 0, 1.8, 0, 40, 3.6, 34, { r: [0, 0.1, 0] }); q.two(s => q.box('wall', s * 17, 21, -8, 7, 42, 9, { r: [0, 0, s * 0.04] })); q.box('roof', 0, 44, -8, 46, 6, 13); q.box('moss', 4, 47.4, -8, 30, 0.8, 10); q.box('wall2', 0, 8, -4, 17, 10, 12); S.sit(p.at(0, 3.6, 0), 'cloth', 'trim', 'skin', 1.06); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/ice.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const SNOW = ['#ffffff', 220, 0.5, 100, 0.25];
  const fir = (q, h, c = '#2f6a58') => { q.lcyl('#5a4030', 0, h * 0.1, 0, h * 0.08, h * 0.24, h * 0.08); for (let i = 0; i < 3; i++) { q.lcone(c, 0, h * (0.32 + i * 0.22), 0, h * (0.46 - i * 0.12), h * 0.34, h * (0.46 - i * 0.12)); q.lcone('#e6eff6', 0, h * (0.38 + i * 0.22), 0, h * (0.36 - i * 0.1), h * 0.24, h * (0.36 - i * 0.1)); } };

  /* ---------- p0047 · snow houses with fires in them ---------- */
  settle('p0047', {
    pal: { ground: '#ffffff', wall: '#c6d7e8', wall2: '#a9c0d8', roof: '#e4573a', wood: '#7a4e30', road: '#b4c9dc', curb: '#93acc6', plaza: '#bdd0e2', lamp: '#ff9a3a', accent: '#f0b03a', dark: '#2a2430', rubble: '#d3e0ec' },
    air0: ['#2f7fd8', '#cfe9fb', '#ffffff', '#bcd9ee', 0.001, 0.62, [-0.7, 0.5, 0.4], 1.0, 2], air: SNOW,
    land: { form: 'hills', k: 0.8, near: 275, far: 640, type: 38, detail: -420 },
    plan: 'clusters', road: ['stones', 13],
    kinds: {
      house: { w: [13, 17], h: [10, 13], make(q, w, h, r) { q.dome('wall', 0, 0, 0, w * 0.96, h * 1.76, w * 0.96); for (const y of [0.18, 0.42, 0.64]) q.tor('wall2', 0, h * y, 0, w * 0.666 * Math.sqrt(1 - y * y * 1.29), 1.1, w * 0.666 * Math.sqrt(1 - y * y * 1.29)); q.cyl('wall2', 0, h * 0.2, w * 0.52, w * 0.36, w * 0.36, h * 0.44, { r: [PI / 2, 0, 0] }); q.cyl('dark', 0, h * 0.2, w * 0.7, w * 0.26, 0.4, h * 0.32, { r: [PI / 2, 0, 0] }); q.cyl('lamp', 0, h * 0.17, w * 0.715, w * 0.17, 0.4, h * 0.2, { r: [PI / 2, 0, 0], g: 1, em: 0.9 }); q.two(s => q.cyl('lamp', s * w * 0.36, h * 0.42, w * 0.26, 1.8, 0.7, 1.8, { r: [PI / 2, 0, -s * 0.9], g: 1, em: 0.7 })); q.lcyl('dark', w * 0.16, h * 0.98, 0, 1.4, 2.4, 1.4); q.box('roof', 0, h * 0.44, w * 0.52, w * 0.4, 0.4, w * 0.34); } },
      tall: { w: [13, 15], h: [28, 36], hp: 140, make(q, w, h, r) { for (let i = 0; i < 4; i++) { const f = 1 - i * 0.2; q.sph(i % 2 ? 'wall2' : 'wall', 0, h * (0.1 + i * 0.21), 0, w * f, h * 0.27, w * f); if (i) q.around(4, w * f * 0.45, (x, z, a) => q.lsph('lamp', x, h * (0.1 + i * 0.21), z, 1.7, 1.7, 1.7, { g: 1, em: 0.8 }), i); } q.cone('roof', 0, h * 0.92, 0, w * 0.44, h * 0.16, w * 0.44); S.flag(q, 'wood', 'accent', 0, h * 0.96, 0, h * 0.16, 4); S.door(q, 'dark', w * 0.24, h * 0.13, w * 0.46, 'wood'); } },
      small: { w: [8, 10], h: [7, 9], empty: true, make(q, w, h, r) { q.box('wood', 0, 1.5, 0, w * 0.46, 0.6, w * 0.96); q.two(s => q.lcyl('wood', s * w * 0.24, 0.5, 0, 0.4, w * 1.1, 0.4, { r: [PI / 2, 0, 0] })); q.sph('roof', 0, 2.7, 0, w * 0.4, 2, w * 0.7); q.box('accent', 0, 2.8, 0, w * 0.44, 2, 0.5); q.lsph('wall', w * 0.44, 1, -w * 0.2, 2.6, 2.6, 2.6); q.lsph('wall', w * 0.3, 2.6, -w * 0.24, 2, 2, 2); } },
    },
    lamp: { step: 26, make(q) { q.lsph('wall', 0, 1, 0, 2.6, 2.4, 2.6); q.lsph('lamp', 0, 2.6, 0, 1.4, 1.8, 1.4, { em: 1 }); q.lsph('wall', 0, 3.7, 0, 1.9, 1, 1.9); } },
    props: { n: 26, radius: 1.8, make(q, r, i) { if (i % 2) { q.lsph('wall', 0, 1.2, 0, 2.6, 2.4, 2.6); } else { q.lcyl('wood', 0, 1, 0, 2, 2, 2); q.lsph('#7fa8c0', 0, 2.1, 0, 0.8, 0.6, 2); q.lsph('#c08f8f', 0.4, 2.2, 0.2, 0.7, 0.5, 1.8, { r: [0, 0.6, 0] }); } } },
    deco: { n: 34, make(q, r) { fir(q, 9 + r() * 8); } },
    far: { n: 140, from: 295, make(q, r, i) { fir(q, 15 + r() * 18, i % 4 ? '#2f6a58' : '#3f7f6a'); } },
    folk: { frame: 'stout', w: 0.94, top: 1.2, voice: 'puff', base: { pants: '#5a4232', skin: '#8f9cb0', iron2: '#4f5868', glow: '#ffa23a' },
      pals: [{ cloth: '#e4573a', trim: '#f4ead8' }, { cloth: '#3a78c8', trim: '#f0b03a', skin: '#e2824a' }, { cloth: '#4f9a6a', trim: '#f4ead8', skin: '#a8b4c4' }, { cloth: '#f0b03a', trim: '#7a4e30' }, { cloth: '#8a5ab8', trim: '#f4ead8', skin: '#d0a548' }],
      // a little iron stove on the shoulders: pipe on top, fire behind the teeth
      head: [['cyl', 'skin', 0, 0.38, 0, 0.8, 0.7, 0.76], ['cyl', 'iron2', 0, 0.75, 0, 0.92, 0.09, 0.88], ['cyl', 'iron2', 0, 0.03, 0, 0.88, 0.1, 0.84], ['cyl', 'iron2', 0, 0.98, -0.06, 0.22, 0.42, 0.22], ['cone', 'iron2', 0, 1.24, -0.06, 0.4, 0.16, 0.4, { l: 1 }], ['box', 'glow', 0, 0.23, 0.36, 0.42, 0.2, 0.08, { em: 0.9, m: 1.6 }], ['box', 'iron2', 0, 0.23, 0.41, 0.05, 0.24, 0.04, { l: 1 }], ['tiny', 'eye', 0.18, 0.52, 0.36, 0.12, 0.16, 0.07], ['tiny', 'eye', -0.18, 0.52, 0.36, 0.12, 0.16, 0.07], ['cyl', 'trim', 0, -0.06, 0, 0.7, 0.14, 0.66]] },
    king: { y: 24, scale: 11, trophy: 0.86, rest: -0.35, bald: 1, pal: { cloth: '#8f2f2a', skin: '#5f86b4', iron2: '#3f4654', fur: '#fff6e6' },
      head(q) { q.cyl('skin', 0, 0.42, 0, 1.02, 0.92, 0.98); q.cyl('iron2', 0, 0.9, 0, 1.16, 0.1, 1.12); q.cyl('iron2', 0, -0.04, 0, 1.12, 0.12, 1.08); q.around(7, 0.47, (x, z, a) => q.cone('accent', x, 1.08, z, 0.17, 0.3, 0.17)); q.cyl('iron2', 0, 1.2, -0.05, 0.3, 0.56, 0.3); q.cyl('accent', 0, 1.14, -0.05, 0.35, 0.07, 0.35); q.cone('iron2', 0, 1.56, -0.05, 0.56, 0.24, 0.56); q.box('iron2', 0, 0.2, 0.46, 0.66, 0.4, 0.1); q.box('lamp', 0, 0.2, 0.5, 0.54, 0.28, 0.05, { em: 1 }); for (let i = -2; i <= 2; i++) q.box('iron2', i * 0.11, 0.2, 0.535, 0.03, 0.3, 0.03); S.eyes(q, 0.22, 0.62, 0.43, 0.25, 'eye', { lid: 'skin', slant: -0.2, tip: 0.25 }); q.two(s => { q.sph('fur', s * 0.23, 0.79, 0.5, 0.32, 0.11, 0.13, { r: [0, 0, s * 0.2] }); q.tor('accent', s * 0.55, 0.42, 0, 0.24, 0.6, 0.24, { r: [0, 0, PI / 2] }); }); },
      seat(q, p) { q.cyl('wall2', 0, 1.8, 0, 38, 3.6, 36); q.at(0, 0, -10).cyl('dark', 0, 14, 0, 24, 22, 16); q.box('lamp', 0, 12, -2.6, 13, 12, 1, { em: 1 }); for (let i = -2; i <= 2; i++) q.box('dark', i * 2.8, 12, -2, 0.8, 13, 0.6); q.cyl('dark', 6, 38, -12, 5, 28, 5); q.cyl('#5f646e', 0, 25.6, -10, 26, 1.6, 18); q.two(s => q.cyl('wood', s * 15, 4.6, 6, 3, 12, 3, { r: [PI / 2, 0, 0] })); S.sprawl(p.at(0, 3, 0), 'cloth', 'fur', 'accent', 0.8); } },
  });

  /* ---------- p0072 · needles of ice ---------- */
  settle('p0072', {
    pal: { ground: '#7f9fc8', wall: '#9fc4ea', wall2: '#6f9bd0', roof: '#d6ecff', roof2: '#8a7fe0', wood: '#4a5f8a', road: '#a9c6e6', curb: '#5f86bc', plaza: '#a3c2e6', lamp: '#eafcff', accent: '#6ff0f0', dark: '#1f2f56', ice: '#bfe4ff', rubble: '#9fc4ea' },
    air0: ['#243f96', '#a9d8f0', '#e6f4ff', '#93bfe0', 0.0011, 0.74, [0.6, 0.62, -0.4], 1.2, 1], air: ['#ffffff', 160, 0.4, 110, 0.4],
    sky: [[-900, 1100, -2300, 300, '#cfe0ff', '#dfe9ff'], [1300, 600, -2500, 160, '#a8b8e8', 0]],
    land: { form: 'crags', k: 0.8, near: 285, far: 620 },
    plan: 'rings', road: ['hexes', 14],
    kinds: {
      house: { w: [10, 14], h: [22, 32], hp: 80, make(q, w, h, r) { const c = r() < 0.7 ? 'wall' : 'roof2'; q.hex('wall2', 0, 1, 0, w * 1.04, 2, w * 1.04); q.cone(c, 0, h * 0.5, 0, w * 0.8, h, w * 0.8, { t: 23, d: 0.7 }); q.around(4, w * 0.3, (x, z, a, i) => q.cone('ice', x, h * (0.16 + i * 0.03), z, w * 0.3, h * (0.34 + i * 0.08), w * 0.3, { r: [z / w * 0.3, 0, -x / w * 0.3], t: 23, d: 0.5 }), r() * 2); q.disc('roof', 0, h * 0.42, 0, w * 0.86, 0.7, w * 0.86); q.disc('roof', 0, h * 0.62, 0, w * 0.56, 0.6, w * 0.56); S.door(q, 'dark', w * 0.18, h * 0.18, w * 0.37, 'roof'); q.lsph('lamp', 0, h * 0.44, w * 0.26, 1.8, 2, 1.8, { g: 1, em: 0.9 }); } },
      tall: { w: [13, 15], h: [58, 78], hp: 150, make(q, w, h, r) { q.hex('wall2', 0, 1.4, 0, w, 2.8, w); q.cone('wall', 0, h * 0.5, 0, w * 0.62, h, w * 0.62, { t: 23, d: 0.8 }); for (let i = 0; i < 5; i++) { const y = 0.2 + i * 0.15, R = w * (0.98 - i * 0.15); q.disc(i % 2 ? 'roof2' : 'roof', 0, h * y, 0, R, 1, R); q.around(5, R * 0.44, (x, z, a, k) => { if (k % 2 === i % 2) q.lcone('ice', x, h * y - 1.8, z, 0.7, 3.4, 0.7, { r: [PI, 0, 0] }); }); } q.lsph('accent', 0, h * 1.01, 0, 2.6, 2.6, 2.6, { g: 1, em: 1 }); q.lsph('lamp', 0, h * 0.28, w * 0.24, 2, 2.6, 2, { g: 1 }); } , falls: { wait: 0.2, note: [[1320, 1.4, 0.12, 0, 0.7], [1760, 1, 0.08, 0.08, 0.7]], emit: [36, 'ice', 30, 1.6], wave: 'accent' } },
      small: { w: [8, 10], h: [10, 14], empty: true, make(q, w, h, r) { for (let i = 0; i < 5; i++) { const a = i * 1.3 + r(); q.cone(i % 2 ? 'ice' : 'roof2', Math.sin(a) * w * 0.24, h * (0.3 + (i % 3) * 0.1), Math.cos(a) * w * 0.24, w * 0.3, h * (0.6 + (i % 3) * 0.2), w * 0.3, { r: [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3], t: 23, d: 0.7 }); } }, falls: { wait: 0.1, emit: [18, 'ice', 24, 1.2] } },
    },
    lamp: { step: 27, make(q) { q.lcone('wall2', 0, 2.6, 0, 1.3, 5.2, 1.3, { r: [PI, 0, 0] }); q.lsph('accent', 0, 6, 0, 1.4, 1.8, 1.4, { em: 0.9 }); } },
    props: { n: 22, radius: 1.7, make(q, r, i) { q.hex('ice', 0, 1, 0, 1.6, 2, 1.6, { r: [0, 0, 0.4], t: 23, d: 0.6 }); q.lcone('roof2', 0.8, 1.6, 0, 1.4, 2.6, 1.4, { r: [0, 0, -0.5], t: 23, d: 0.6 }); } },
    deco: { n: 44, make(q, r) { for (let i = 0; i < 3; i++) q.lcone('ice', (r() - 0.5) * 4, 2, (r() - 0.5) * 4, 1.3, 4 + r() * 5, 1.3, { r: [(r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5], t: 23, d: 0.7 }); } },
    far: { n: 150, from: 300, make(q, r, i) { const h = 30 + r() * 80; q.cone(i % 3 ? 'wall' : 'roof2', 0, h * 0.44, 0, h * 0.3, h, h * 0.3, { r: [(r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3], t: 23, d: 0.7 }); q.cone('ice', h * 0.16, h * 0.24, 0, h * 0.2, h * 0.6, h * 0.2, { r: [0, 0, -0.3], t: 23, d: 0.7 }); } },
    folk: { frame: 'slim', w: 0.92, h: 1.02, top: 1.35, voice: 'glassy', walk: 1.5, run: 7.4, blood: '#2c5a86', cap: '#4a78a8', base: { pants: '#4a5f8a', dark: '#1f2f56', skin: '#cfe6ff', mouth: '#33508f' },
      pals: [{ cloth: '#6f9bd0', trim: '#eafcff', ice: '#bfe4ff' }, { cloth: '#8a7fe0', trim: '#d6ecff', ice: '#d9d2ff' }, { cloth: '#4fc0cc', trim: '#eafcff', ice: '#b6f6f2' }, { cloth: '#d6ecff', trim: '#6f7fd8', ice: '#eafcff' }],
      head: [['sph', 'skin', 0, 0.42, 0, 0.6, 0.84, 0.62], ['cone', 'ice', 0, 1.1, -0.04, 0.26, 0.9, 0.26], ['cone', 'ice', 0.24, 0.94, -0.06, 0.2, 0.7, 0.2, { r: [0, 0, -0.5] }], ['cone', 'ice', -0.24, 0.94, -0.06, 0.2, 0.7, 0.2, { r: [0, 0, 0.5] }], ['box', '#2f6fe0', 0.14, 0.48, 0.29, 0.17, 0.08, 0.06, { em: 0.5 }], ['box', '#2f6fe0', -0.14, 0.48, 0.29, 0.17, 0.08, 0.06, { em: 0.5 }], ['box', 'mouth', 0, 0.2, 0.27, 0.16, 0.05, 0.06, { m: 4 }], ['cone', 'ice', 0, 0.0, 0.16, 0.16, 0.36, 0.14, { r: [PI, 0, 0], l: 1 }]] },
    king: { y: 26, scale: 11.5, trophy: 0.76, rest: -0.3, pal: { skin: '#e6f4ff', cloth: '#5f7fd0', ice: '#d6f0ff', trim: '#eafcff' },
      head(q) { for (let i = -4; i <= 4; i++) q.cone(i % 2 ? 'roof2' : 'ice', i * 0.13, 1.14 + (4 - Math.abs(i)) * 0.08, -0.06, 0.15, 1.0 + (4 - Math.abs(i)) * 0.18, 0.15, { r: [0, 0, -i * 0.16], t: 23, d: 0.6 }); q.sph('accent', 0, 0.84, 0.24, 0.13, 0.18, 0.08, { em: 0.9 }); q.two(s => { q.sph('white', s * 0.14, 0.49, 0.29, 0.19, 0.12, 0.06); q.sph('#2f6fe0', s * 0.14, 0.49, 0.325, 0.09, 0.11, 0.04, { em: 0.4 }); q.box('dark', s * 0.15, 0.6, 0.29, 0.22, 0.03, 0.04, { r: [0, 0, s * 0.35] }); q.cone('ice', s * 0.3, 0.12, 0.06, 0.1, 0.4, 0.1, { r: [PI, 0, 0] }); }); q.sph('#7f9fe0', 0, 0.23, 0.29, 0.15, 0.06, 0.05); },
      seat(q, p) { S.dais(q, 'hex', 'wall2', 'roof', 18, 4.4); for (let i = -4; i <= 4; i++) q.cone(i % 2 ? 'roof2' : 'ice', i * 4.6, 26 - Math.abs(i) * 3, -9 + Math.abs(i) * 0.9, 6, 56 - Math.abs(i) * 8, 6, { r: [0, 0, -i * 0.07], t: 23, d: 0.7 }); S.sit(p.at(0, 5, 0), 'cloth', 'trim', 'skin', 0.86); } },
  });

  /* ---------- p0230 · hot springs in the snow ---------- */
  const pagoda = (q, w, y, n, h, c) => { for (let i = 0; i < n; i++) { const f = 1 - i * 0.2, hh = h / n; q.box('wall', 0, y + hh * (i + 0.32), 0, w * 0.74 * f, hh * 0.64, w * 0.74 * f); q.cone(c, 0, y + hh * (i + 0.8), 0, w * 1.24 * f, hh * 0.44, w * 1.24 * f); q.cone('snow', 0, y + hh * (i + 0.94), 0, w * 0.78 * f, hh * 0.23, w * 0.78 * f); q.two(s => q.box('lamp', s * w * 0.18 * f, y + hh * (i + 0.34), w * 0.375 * f, w * 0.14 * f, hh * 0.32, 0.3, { g: 1, em: 0.7 })); } };
  const pool = (q, R) => { for (let i = 0; i < 11; i++) { const a = i * TAU / 11; q.lsph(i % 2 ? 'stone' : '#5f6a70', Math.sin(a) * R * 0.52, 0.5, Math.cos(a) * R * 0.52, R * 0.26, 1.9, R * 0.24, { r: [0, a, 0] }); } q.cyl('water', 0, 0.5, 0, R, 0.8, R, { t: 7, d: 0 }); for (let i = 0; i < 4; i++) q.lsph('#ffffff', (i - 1.5) * R * 0.2, 1, Math.sin(i * 3) * R * 0.2, 2.4, 2.4, 2.4, { t: 30, d: -13, s: 1 + (i % 3) + i * 0.23, a: 0.24 }); };
  settle('p0230', {
    pal: { ground: '#ffffff', water: '#c6fff2', wall: '#d9b988', wall2: '#a8764a', roof: '#34506f', roof2: '#a83f3a', wood: '#6b4630', road: '#8f9498', curb: '#666d74', plaza: '#9a9c98', lamp: '#ffcf7a', accent: '#d9463a', snow: '#d9e6f0', stone: '#7f8a90', dark: '#2a2326', rubble: '#a8764a' },
    air0: ['#4a8fd6', '#ffe6d2', '#ffffff', '#e6dcd6', 0.0011, 0.66, [0.72, 0.5, 0.36], 1.16, 2], air: SNOW,
    land: { form: 'hills', k: 0.9, near: 285, far: 620, type: 38, detail: 228 },
    plan: 'scatter', road: ['slabs', 14],
    kinds: {
      house: { w: [12, 15], h: [13, 17], make(q, w, h, r) { q.box('stone', 0, 0.8, 0, w * 0.92, 1.6, w * 0.92); pagoda(q, w * 0.9, 1.4, 1, h * 0.8, r() < 0.6 ? 'roof' : 'roof2'); q.box('wood', 0, 1.8, w * 0.5, w * 0.8, 0.4, w * 0.24); q.two(s => q.lcyl('wood', s * w * 0.34, h * 0.24, w * 0.56, 0.5, h * 0.36, 0.5)); q.box('accent', 0, h * 0.4, w * 0.36, w * 0.24, h * 0.16, 0.3); } },
      tall: { w: [14, 16], h: [36, 46], hp: 160, make(q, w, h) { q.box('stone', 0, 1.2, 0, w * 0.96, 2.4, w * 0.96); pagoda(q, w * 0.8, 2.2, 4, h * 0.86, 'roof2'); q.lcyl('accent', 0, h * 0.96, 0, 0.7, h * 0.14, 0.7); q.lsph('lamp', 0, h * 1.02, 0, 1.8, 1.8, 1.8, { em: 0.8 }); q.two(s => { q.lsph('accent', s * w * 0.4, h * 0.13, w * 0.42, 2.2, 2.8, 2.2, { g: 1, em: 0.7 }); }); } },
      small: { w: [11, 14], h: [6, 7], empty: true, make(q, w, h, r) { pool(q, w * 0.92); q.box('wood', w * 0.5, 2.6, 0, 0.4, 5, w * 0.7); q.lsph('snow', -w * 0.4, 1.8, -w * 0.3, 3, 1.6, 3); q.lcyl('wood', -w * 0.36, 1.5, w * 0.34, 1.4, 1.2, 1.4); }, falls: { emit: [30, '#e8fbff', 16, 1.8, false], noise: [0.9, 0.16, 2600, 'bandpass', 600] } },
    },
    lamp: { step: 25, make(q) { q.box('stone', 0, 0.6, 0, 1.8, 1.2, 1.8); q.box('stone', 0, 2, 0, 0.8, 1.8, 0.8); q.box('lamp', 0, 3.6, 0, 1.4, 1.4, 1.4, { em: 0.9 }); q.lcone('stone', 0, 4.9, 0, 3, 1.3, 3); q.box('snow', 0, 5.3, 0, 1.4, 0.3, 1.4); } },
    props: { n: 26, radius: 1.6, make(q, r, i) { if (i % 2) { q.cyl('wall', 0, 0.8, 0, 2, 1.6, 2); q.ltor('wood', 0, 1.1, 0, 1.45, 1, 1.45); q.lcyl('water', 0, 1.5, 0, 1.7, 0.2, 1.7); } else { q.lsph('accent', 0, 1.2, 0, 1.6, 2.2, 1.6, { em: 0.4 }); q.lcyl('dark', 0, 2.3, 0, 0.8, 0.3, 0.8); q.lcyl('dark', 0, 0.2, 0, 0.8, 0.3, 0.8); } } },
    deco: { n: 34, make(q, r, i) { if (i % 3 === 0) pool(q, 8 + r() * 5); else if (i % 3 === 1) { const h = 8 + r() * 6; q.lcyl('wood', 0, h * 0.3, 0, 0.9, h * 0.6, 0.9, { r: [0.1, 0, 0.12] }); for (let k = 0; k < 3; k++) q.lsph(k % 2 ? 'snow' : '#3f7a52', (k - 1) * h * 0.2, h * (0.66 + (k % 2) * 0.16), 0, h * 0.4, h * 0.2, h * 0.4); } else { q.lsph('stone', 0, 0.8, 0, 3.4, 2.4, 2.8); q.lsph('snow', 0, 1.7, 0, 2.6, 1, 2.2); } } },
    far: { n: 140, from: 300, make(q, r, i) { fir(q, 16 + r() * 18); } },
    folk: { frame: 'round', w: 0.78, top: 0.9, voice: 'hollow', walk: 1.1, base: { pants: '#7a5034', mouth: '#3f241c', snout: '#5f3f2e', towel: '#f7f3ea' },
      // capybaras, each with a folded towel on the head
      pals: [{ skin: '#c08a58', cloth: '#c08a58', trim: '#3a6fc0', belly: '#d8ab80' }, { skin: '#a06e46', cloth: '#a06e46', trim: '#d9463a', belly: '#bd8f66' }, { skin: '#d6a470', cloth: '#d6a470', trim: '#4f9a6a', belly: '#e8c39a' }, { skin: '#8a5f40', cloth: '#8a5f40', trim: '#f0b03a', belly: '#a97f5c' }],
      head: [['sph', 'skin', 0, 0.34, -0.06, 0.82, 0.86, 0.84], ['box', 'skin', 0, 0.2, 0.26, 0.44, 0.34, 0.44], ['box', 'snout', 0, 0.28, 0.49, 0.36, 0.15, 0.05], ['tiny', 'eye', 0.08, 0.3, 0.52, 0.07, 0.08, 0.03, { l: 1 }], ['tiny', 'eye', -0.08, 0.3, 0.52, 0.07, 0.08, 0.03, { l: 1 }], ['tiny', 'eye', 0.2, 0.5, 0.3, 0.14, 0.15, 0.09], ['tiny', 'eye', -0.2, 0.5, 0.3, 0.14, 0.15, 0.09], ['sph', 'skin', 0.3, 0.72, -0.16, 0.2, 0.22, 0.14, { l: 1 }], ['sph', 'skin', -0.3, 0.72, -0.16, 0.2, 0.22, 0.14, { l: 1 }], ['box', 'towel', 0, 0.78, 0, 0.5, 0.14, 0.42], ['box', 'trim', 0, 0.78, 0, 0.53, 0.05, 0.45, { l: 1 }], ['box', 'mouth', 0, 0.11, 0.485, 0.2, 0.05, 0.04, { m: 3 }]],
      torso: [['cyl', 'towel', 0, 0.22, 0, 1.24, 0.62, 1.14], ['cyl', 'trim', 0, 0.38, 0, 1.26, 0.08, 1.16, { l: 1 }]] },
    king: { y: 18.4, scale: 12.5, trophy: 0.96, rest: -0.15, pal: { skin: '#b57d4c', cloth: '#b57d4c', belly: '#d3a274' },
      head(q) { q.box('towel', 0, 0.92, 0, 0.5, 0.14, 0.42, { r: [0, 0.3, 0] }); q.box('trim', 0, 0.92, 0, 0.52, 0.05, 0.44, { r: [0, 0.3, 0] }); q.cyl('wall', 0.05, 1.08, 0, 0.2, 0.2, 0.2); q.cyl('#8fbf6a', 0.05, 1.19, 0, 0.17, 0.02, 0.17); q.two(s => { q.sph('skin', s * 0.2, 0.55, 0.3, 0.2, 0.11, 0.15); q.sph('white', s * 0.2, 0.65, 0.28, 0.26, 0.09, 0.12, { r: [0, 0, -s * 0.25] }); q.sph('white', s * 0.215, 0.51, 0.345, 0.04, 0.04, 0.03); for (let k = -1; k <= 1; k++) q.box('#fff3d8', s * 0.33, 0.19 + k * 0.06, 0.38, 0.3, 0.014, 0.014, { r: [0, s * 0.3, s * k * 0.18] }); for (let k = 0; k < 2; k++) q.sph('#d6f0ff', s * (0.33 + k * 0.03), 0.42 - k * 0.14, 0.22, 0.05, 0.08, 0.05); q.box('#fff6e0', s * 0.035, 0.065, 0.505, 0.06, 0.08, 0.03); }); for (let i = 0; i < 3; i++) q.cone('white', (i - 1) * 0.08, -0.04, 0.36, 0.1, 0.24, 0.1, { r: [PI, 0, 0] }); },
      seat(q, p) { pool(q, 46); q.at(0, 0, 0).around(9, 17, (x, z, a, i) => q.sph('#ffffff', x, 3, z, 4.4, 4.4, 4.4, { t: 30, d: -26, s: 1 + (i % 2) + i * 0.11, a: 0.2 })); q.two(s => { q.box('wood', s * 17, 17, -17, 1.6, 34, 1.6); }); q.cone('roof', 0, 38, -17, 54, 9, 22); q.box('accent', 0, 27, -17, 34, 8, 0.6); q.box('wall', 11, 2.4, 9, 8, 0.8, 5); q.cyl('wall', 9.6, 4, 9, 2, 2.6, 2); q.lsph('white', 12.6, 3.8, 9, 2.4, 2, 2.4); p.sph('cloth', 0, 5, 0, 23, 20, 19); p.sph('belly', 0, 5, 3, 17, 15, 14); p.cyl('towel', 0, 15.2, -0.5, 10, 2, 9); p.two(s => p.cyl('cloth', s * 11.4, 8.6, 2, 4.4, 11, 4.4, { r: [-0.5, 0, s * 0.7] })); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/ice2.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const SNOW = ['#ffffff', 200, 0.5, 100, 0.25];
  const fir = (q, h, c = '#2f6a58') => { q.lcyl('#5a4030', 0, h * 0.1, 0, h * 0.08, h * 0.24, h * 0.08); for (let i = 0; i < 3; i++) { q.lcone(c, 0, h * (0.32 + i * 0.22), 0, h * (0.46 - i * 0.12), h * 0.34, h * (0.46 - i * 0.12)); q.lcone('#e6eff6', 0, h * (0.38 + i * 0.22), 0, h * (0.36 - i * 0.1), h * 0.24, h * (0.36 - i * 0.1)); } };
  const smoke = (q, x, y, z, c = '#dfe6ec', n = 3, d = -16) => { for (let i = 0; i < n; i++) q.lsph(c, x, y, z, 2 + i * 0.5, 2 + i * 0.5, 2 + i * 0.5, { t: 30, d, s: 1 + (i % 2) + (i / n) * 0.95, a: 0.42 }); };

  /* ---------- p0236 · log cabins, long beards ---------- */
  settle('p0236', {
    pal: { ground: '#ffffff', wall: '#8a5a34', wall2: '#6f4628', roof: '#5a4634', snow: '#d3e0ec', wood: '#5f3f26', road: '#8a735c', curb: '#5f4a38', plaza: '#94806a', lamp: '#ffc053', accent: '#c4402f', stone: '#7a7f86', dark: '#2a201a', gold: '#d9a62f', rubble: '#6f4628' },
    air0: ['#3a78c8', '#ffe2c0', '#fff6ec', '#e8d6c6', 0.0011, 0.62, [-0.82, 0.42, 0.32], 1.2, 2], air: SNOW,
    sky: [[-1500, 380, -2100, 240, '#ffe6b8', 0]],
    land: { form: 'crags', k: 0.7, near: 285, far: 600, type: 38, detail: -380 },
    plan: 'avenue', road: ['planks', 14],
    kinds: {
      house: { w: [14, 17], h: [13, 16], make(q, w, h, r) { q.box('stone', 0, 0.8, 0, w * 0.96, 1.6, w * 0.86); for (let i = 0; i < 4; i++) q.two(s => { q.lcyl(i % 2 ? 'wall' : 'wall2', 0, 2.2 + i * h * 0.115, s * w * 0.36, h * 0.12, w * 0.98, h * 0.12, { r: [0, 0, PI / 2] }); }); q.box('wall2', 0, h * 0.34, 0, w * 0.84, h * 0.52, w * 0.7); S.end(q, 'wall', h * 0.56, w * 0.84, w * 0.72, h * 0.34); S.gable(q, 'roof', h * 0.54, w * 0.88, w * 0.8, h * 0.42, 1.14, 0.7); S.gable(q, 'snow', h * 0.6, w * 0.84, w * 0.78, h * 0.4, 1.1, 0.5); q.box('stone', w * 0.28, h * 0.9, -w * 0.2, 2.6, h * 0.56, 2.6); smoke(q, w * 0.28, h * 1.2, -w * 0.2); S.door(q, 'accent', w * 0.18, h * 0.36, w * 0.42, 'wood'); q.two(s => q.box('lamp', s * w * 0.27, h * 0.36, w * 0.425, w * 0.14, h * 0.17, 0.3, { g: 1, em: 0.8 })); q.lcyl('wall', -w * 0.46, 1.2, w * 0.1, 1.2, w * 0.4, 1.2, { r: [PI / 2, 0, 0] }); } },
      tall: { w: [15, 17], h: [28, 36], hp: 170, make(q, w, h, r) { q.box('stone', 0, h * 0.08, 0, w * 0.9, h * 0.16, w * 0.9); for (let i = 0; i < 3; i++) { const f = 1 - i * 0.22, y = h * (0.16 + i * 0.25); q.box(i % 2 ? 'wall2' : 'wall', 0, y + h * 0.08, 0, w * 0.74 * f, h * 0.18, w * 0.74 * f); S.gable(q.at(0, 0, 0, i % 2 ? PI / 2 : 0), 'roof', y + h * 0.15, w * 0.86 * f, w * 0.86 * f, h * 0.16, 1.1, 0.7); S.gable(q.at(0, 0, 0, i % 2 ? PI / 2 : 0), 'snow', y + h * 0.182, w * 0.8 * f, w * 0.82 * f, h * 0.15, 1.08, 0.4); q.box('lamp', 0, y + h * 0.08, w * 0.375 * f, 2, 2.4, 0.3, { g: 1, em: 0.8 }); } q.two(s => { q.lcyl('wood', s * w * 0.16, h * 0.98, 0, 0.7, h * 0.24, 0.7, { r: [0, 0, -s * 0.5] }); q.lsph('gold', s * w * 0.26, h * 1.08, 0, 1.2, 1.2, 1.2); }); } },
      small: { w: [8, 10], h: [6, 8], empty: true, make(q, w, h, r) { for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) q.lcyl(i % 2 ? 'wall' : 'wall2', (i - (3 - j) / 2) * 2.1, 1.1 + j * 1.8, 0, 2, w * 0.86, 2, { r: [PI / 2, 0, 0] }); q.box('snow', 0, 5.8, 0, 3, 0.6, w * 0.7); q.lcyl('stone', w * 0.42, 1, w * 0.3, 2, 2, 2); q.lcyl('wood', w * 0.42, 3.4, w * 0.3, 0.4, 3.4, 0.4, { r: [0, 0, 0.5] }); q.box('stone', w * 0.34, 2.4, w * 0.3, 1.8, 1, 0.4, { r: [0, 0, 0.5] }); } },
    },
    lamp: { step: 27, make(q) { q.lcyl('wood', 0, 3, 0, 0.7, 6, 0.7); q.box('wood', 0, 5.6, 1, 0.4, 0.4, 2.4); q.box('lamp', 0, 4.6, 1.8, 1.1, 1.5, 1.1, { em: 1 }); q.box('snow', 0, 6.1, 0, 1, 0.4, 1); } },
    props: { n: 28, radius: 1.8, make(q, r, i) { if (i % 2) { q.cyl('wall', 0, 1.3, 0, 2.3, 2.6, 2.3); q.ltor('stone', 0, 0.7, 0, 1.66, 1.4, 1.66); q.ltor('stone', 0, 1.9, 0, 1.66, 1.4, 1.66); } else { q.cyl('accent', 0, 1.6, 0, 3, 0.4, 3, { r: [PI / 2 - 0.2, 0, 0] }); q.lsph('gold', 0, 1.6, 0.4, 0.9, 0.9, 0.6); } } },
    deco: { n: 42, make(q, r) { fir(q, 9 + r() * 9); } },
    far: { n: 190, from: 295, make(q, r, i) { fir(q, 16 + r() * 20, i % 3 ? '#2a5f50' : '#3a7562'); } },
    folk: { frame: 'stout', w: 1.0, h: 0.86, top: 1.05, voice: 'rough', run: 5.6, base: { pants: '#4a3a2e', skin: '#e8ae84', dark: '#2a201a' },
      pals: [{ cloth: '#c4402f', trim: '#d9a62f', beard: '#c9702a', cap: '#7a7f86' }, { cloth: '#3a6a9a', trim: '#d9a62f', beard: '#e6dcc8', cap: '#9aa0a8' }, { cloth: '#4f7f3f', trim: '#8a5a34', beard: '#5a3a24', cap: '#c08a3a' }, { cloth: '#8a5a34', trim: '#e6dcc8', beard: '#e0b45a', cap: '#7a7f86' }],
      head: [['sph', 'skin', 0, 0.4, 0, 0.78, 0.74, 0.74], ['dome', 'cap', 0, 0.48, -0.02, 0.9, 0.78, 0.86], ['cyl', 'trim', 0, 0.5, -0.02, 0.92, 0.12, 0.88, { l: 1 }], ['cone', '#efe8d4', 0.48, 0.74, 0, 0.18, 0.5, 0.18, { r: [0, 0, -0.7] }], ['cone', '#efe8d4', -0.48, 0.74, 0, 0.18, 0.5, 0.18, { r: [0, 0, 0.7] }], ['sph', 'skin', 0, 0.33, 0.4, 0.2, 0.18, 0.18, { l: 1 }], ['tiny', 'eye', 0.17, 0.42, 0.34, 0.1, 0.11, 0.07], ['tiny', 'eye', -0.17, 0.42, 0.34, 0.1, 0.11, 0.07], ['cone', 'beard', 0, -0.1, 0.26, 0.84, 0.92, 0.5, { r: [PI, 0, 0] }], ['sph', 'mouth', 0, 0.2, 0.42, 0.22, 0.07, 0.1, { m: 3.4 }]] },
    king: { y: 24, scale: 11, trophy: 0.8, rest: 0.15, pal: { beard: '#e6e2da', cap: '#d9a62f', cloth: '#7a2f3f', skin: '#d99468' },
      head(q) { for (let i = -3; i <= 3; i++) { q.cone('beard', i * 0.15, -0.42 + Math.abs(i) * 0.09, 0.28 - Math.abs(i) * 0.03, 0.24, 1.24 - Math.abs(i) * 0.16, 0.24, { r: [PI + 0.06, 0, i * 0.06] }); } q.two(s => { q.sph('beard', s * 0.2, 0.24, 0.4, 0.36, 0.14, 0.16, { r: [0, 0, s * 0.3] }); for (let k = 0; k < 4; k++) q.sph(k % 2 ? 'gold' : 'accent', s * 0.42, 0.0 - k * 0.2, 0.2, 0.17, 0.17, 0.17); q.sph('beard', s * 0.17, 0.53, 0.37, 0.22, 0.08, 0.12, { r: [0, 0, -s * 0.2] }); q.cone('#efe8d4', s * 0.72, 1.0, 0, 0.2, 0.7, 0.2, { r: [0, 0, -s * 0.2] }); }); q.around(5, 0.38, (x, z, a) => q.cone('gold', x, 0.86, z - 0.02, 0.16, 0.36, 0.16)); q.sph('accent', 0, 0.62, 0.43, 0.14, 0.14, 0.08, { em: 0.5 }); },
      seat(q, p) { q.box('stone', 0, 1.6, 0, 38, 3.2, 32); q.box('wood', 0, 4, 0, 30, 1.6, 26); S.back(q.at(0, 1.6, 0), 'wall', 'accent', 26, 34, -9); q.two(s => { q.cyl('wall2', s * 13, 22, -9.4, 3.4, 40, 3.4); q.sph('gold', s * 13, 43, -9.4, 4.4, 4.4, 4.4); q.box('wall', s * 13, 38, -6, 4, 5, 9, { r: [-0.3, 0, 0] }); q.cone('stone', s * 20, 3, 12, 0.1, 0.1, 0.1); }); q.cyl('wood', 19, 13, 8, 1.4, 26, 1.4); q.cyl('stone', 19, 26, 8, 1, 9, 10, { r: [0, 0, PI / 2] }); S.sit(p.at(0, 2.6, 0), 'cloth', 'gold', 'skin', 1.04); } },
  });

  /* ---------- p0304 · a ring of castles ---------- */
  const merlons = (q, c, w, y, n, d = w) => { for (let i = 0; i < n; i++) { const t = (i / (n - 1) - 0.5) * w; q.two(s => { q.box(c, t, y, s * d * 0.5, w / n * 0.62, 1.8, 1); q.box(c, s * w * 0.5, y, t * (d / w), 1, 1.8, d / n * 0.62); }); } };
  settle('p0304', {
    pal: { ground: '#a9bfd2', wall: '#b9c6d2', wall2: '#93a5b8', roof: '#3f5fb0', roof2: '#b03a4a', wood: '#5f4a3a', road: '#a7b4c0', curb: '#75879a', plaza: '#b0bcc8', lamp: '#ffd37a', accent: '#e0b84a', dark: '#262b3a', snow: '#d9e6f0', rubble: '#93a5b8' },
    air0: ['#2f74d0', '#d6ecf6', '#ffffff', '#c6dcea', 0.001, 0.72, [0.5, 0.6, 0.55], 1.14, 2], air: SNOW,
    land: { form: 'hills', k: 1.1, near: 290, far: 640 },
    plan: 'rings', road: ['slabs', 16], court: 44,
    kinds: {
      house: { w: [13, 16], h: [14, 18], make(q, w, h, r) { const c = r() < 0.6 ? 'roof' : 'roof2'; q.box('wall', 0, h * 0.32, 0, w * 0.86, h * 0.64, w * 0.74); q.box('wall2', 0, 0.7, 0, w * 0.94, 1.4, w * 0.82); S.end(q, 'wall', h * 0.62, w * 0.84, w * 0.7, h * 0.32); S.gable(q, c, h * 0.6, w * 0.88, w * 0.76, h * 0.4, 1.12, 0.7); q.cyl('wall2', w * 0.4, h * 0.44, w * 0.3, w * 0.26, h * 0.88, w * 0.26); q.cone(c, w * 0.4, h * 1.02, w * 0.3, w * 0.36, h * 0.34, w * 0.36); S.door(q, 'wood', w * 0.2, h * 0.36, w * 0.37, 'wall2'); q.box('lamp', -w * 0.26, h * 0.4, w * 0.375, w * 0.12, h * 0.2, 0.3, { g: 1, em: 0.7 }); q.box('lamp', w * 0.4, h * 0.7, w * 0.43, 0.8, 2, 0.4, { g: 1, em: 0.7 }); } },
      tall: { w: [16, 19], h: [34, 44], hp: 230, make(q, w, h, r) { const c = r() < 0.6 ? 'roof' : 'roof2'; q.box('wall', 0, h * 0.3, 0, w * 0.78, h * 0.6, w * 0.78); merlons(q, 'wall2', w * 0.82, h * 0.63, 5); for (const x of [-1, 1]) for (const z of [-1, 1]) { q.cyl('wall2', x * w * 0.4, h * 0.36, z * w * 0.4, w * 0.24, h * 0.72, w * 0.24); q.cone(c, x * w * 0.4, h * 0.8, z * w * 0.4, w * 0.32, h * 0.17, w * 0.32); } q.box('wall', 0, h * 0.74, 0, w * 0.4, h * 0.3, w * 0.4); q.cone(c, 0, h * 0.97, 0, w * 0.56, h * 0.2, w * 0.56); S.flag(q, 'dark', 'accent', 0, h * 1.02, 0, h * 0.14, 4); S.door(q, 'wood', w * 0.24, h * 0.17, w * 0.4, 'dark'); for (const y of [0.3, 0.44]) q.two(s => q.box('lamp', s * w * 0.18, h * y, w * 0.395, 1.2, 2.8, 0.3, { g: 1, em: 0.7 })); q.box(c, 0, h * 0.4, w * 0.4, w * 0.13, h * 0.24, 0.3); } },
      small: { w: [8, 10], h: [9, 11], empty: true, make(q, w, h, r) { q.lcyl('wood', 0, h * 0.42, 0, 0.7, h * 0.84, 0.7); q.box('wood', 0, h * 0.62, 0, w * 0.76, 0.6, 0.6); q.sph('#d9c088', 0, h * 0.5, 0.2, w * 0.4, h * 0.44, w * 0.28); q.cyl(r() < 0.5 ? 'roof2' : 'roof', -w * 0.34, h * 0.5, 0.6, w * 0.4, 0.4, w * 0.4, { r: [PI / 2, 0, 0] }); q.cyl('accent', -w * 0.34, h * 0.5, 0.7, w * 0.16, 0.5, w * 0.16, { r: [PI / 2, 0, 0] }); q.dome('dark', 0, h * 0.78, 0, w * 0.24, h * 0.24, w * 0.24); } },
    },
    lamp: { step: 28, make(q) { q.box('wall2', 0, 1, 0, 1.6, 2, 1.6); q.lcyl('dark', 0, 3.4, 0, 0.4, 3, 0.4); q.lcone('dark', 0, 5, 0, 1.8, 1.2, 1.8, { r: [PI, 0, 0] }); q.lcone('#ffd9a6', 0, 6.3, 0, 1.4, 2.2, 1.4, { em: 0.35, t: 29, s: 3.7 }); } },
    props: { n: 24, radius: 1.8, make(q, r, i) { if (i % 2) { q.box(i % 4 === 1 ? 'roof' : 'roof2', 0, 1.6, 0, 2.2, 2.4, 0.4, { r: [-0.2, 0, 0] }); q.cone(i % 4 === 1 ? 'roof' : 'roof2', 0, 0.2, 0.3, 2.2, 1.4, 0.5, { r: [PI - 0.2, 0, 0] }); q.box('accent', 0, 1.4, 0.3, 0.4, 2.6, 0.2, { r: [-0.2, 0, 0] }); } else { q.lsph('wall2', 0, 1, 0, 2, 2, 2); } } },
    deco: { n: 34, make(q, r) { fir(q, 8 + r() * 8); } },
    far: { n: 130, from: 300, make(q, r, i) { if (i % 9 === 0) { const w = 26 + r() * 16, h = 60 + r() * 30; q.cyl('wall2', 0, h / 2 - 6, 0, w * 0.6, h, w * 0.6); q.cone('roof', 0, h, 0, w * 0.86, h * 0.36, w * 0.86); } else fir(q, 15 + r() * 18); } },
    folk: { frame: 'coat', w: 0.98, top: 1.25, voice: 'hollow', base: { dark: '#4a5262', skin: '#8f9aa8', steel: '#aab6c4', mouth: '#1a1c24' },
      pals: [{ cloth: '#3f5fb0', trim: '#e0b84a', plume: '#b03a4a' }, { cloth: '#b03a4a', trim: '#e6eaf0', plume: '#3f5fb0' }, { cloth: '#8f9aa8', trim: '#e0b84a', plume: '#4f9a6a' }, { cloth: '#4f6a4a', trim: '#e6eaf0', plume: '#e0b84a' }],
      head: [['cyl', 'steel', 0, 0.4, 0, 0.76, 0.76, 0.76], ['dome', 'steel', 0, 0.76, 0, 0.76, 0.56, 0.76], ['box', 'mouth', 0, 0.5, 0.33, 0.62, 0.1, 0.14], ['box', 'trim', 0, 0.42, 0.38, 0.07, 0.74, 0.06, { l: 1 }], ['tiny', '#ffe07a', 0.16, 0.5, 0.4, 0.09, 0.08, 0.05, { em: 1 }], ['tiny', '#ffe07a', -0.16, 0.5, 0.4, 0.09, 0.08, 0.05, { em: 1 }], ['box', 'mouth', 0, 0.2, 0.37, 0.4, 0.05, 0.05, { m: 3.6 }], ['fea', 'plume', 0, 1.2, -0.12, 0.18, 0.74, 0.44, { r: [-0.4, 0, 0] }]] },
    king: { y: 25, scale: 11.5, trophy: 0.9, rest: -0.4, hp: 520, pal: { cloth: '#3f5fb0', steel: '#c4a23a', trim: '#f2ead0', plume: '#b03a4a', skin: '#c4a23a' },
      head(q) { q.box('steel', 0, 0.36, 0.42, 0.5, 0.5, 0.14, { r: [0.1, 0, 0] }); for (let i = -2; i <= 2; i++) q.box('mouth', i * 0.09, 0.3, 0.5, 0.03, 0.3, 0.03, { r: [0.1, 0, 0] }); q.cyl('trim', 0, 0.78, 0, 0.84, 0.12, 0.84); q.around(8, 0.4, (x, z, a, i) => { q.box('trim', x, 0.96, z, 0.13, 0.26, 0.06, { r: [0, a, 0] }); q.sph(i % 2 ? '#3f7fe0' : '#e23a4a', x * 1.04, 0.79, z * 1.04, 0.09, 0.09, 0.06, { em: 0.4 }); }); q.two(s => { q.sph('steel', s * 0.4, 0.5, 0, 0.18, 0.3, 0.3); q.lsph('#ff7a4a', s * 0.16, 0.51, 0.4, 0.11, 0.09, 0.06, { em: 1 }); }); q.fea('plume', 0, 1.42, -0.2, 0.26, 1.0, 0.7, { r: [-0.5, 0, 0] }); },
      seat(q, p) { q.box('wall2', 0, 2, 0, 40, 4, 32); q.box('wall', 0, 5, -1, 30, 2, 25); q.box('wall', 0, 24, -12, 34, 40, 7); merlons(q.at(0, 0, -12), 'wall2', 34, 45, 7, 7); q.two(s => { q.cyl('wall2', s * 18, 26, -11, 9, 52, 9); q.cone('roof', s * 18, 60, -11, 12, 17, 12); q.box(s > 0 ? 'roof' : 'roof2', s * 10, 27, -8, 6, 24, 0.5); q.sph('steel', s * 13, 10, 7, 5, 5, 5); }); q.box('roof2', 0, 6.4, 9, 9, 0.6, 18); S.sit(p.at(0, 4.6, 0), 'cloth', 'steel', 'steel', 0.98); p.box('#d6dee8', 11, 16, 9, 1.4, 26, 0.6); p.box('steel', 11, 11.6, 9, 6, 1.2, 1.4); } },
  });

  /* ---------- p0329 · paper lanterns under the northern lights ---------- */
  const lantern = (q, c, x, y, z, R, h, em = 0.5) => { q.fru(c, x, y - h * 0.2, z, R * 2, h * 0.5, R * 2, { r: [PI, 0, 0], g: 1, em }); q.fru(c, x, y + h * 0.26, z, R * 2, h * 0.44, R * 2, { g: 1, em }); q.cyl('wood', x, y + h * 0.5, z, R * 1.24, h * 0.06, R * 1.24); q.cyl('wood', x, y - h * 0.47, z, R * 1.24, h * 0.06, R * 1.24); q.cyl('wood', x, y + h * 0.04, z, R * 2.04, h * 0.035, R * 2.04); };
  settle('p0329', {
    pal: { ground: '#5f78a8', wall: '#ff8a4a', wall2: '#ffd06a', roof: '#ff5f7a', roof2: '#8ad0ff', wood: '#5a3340', road: '#7f93bd', curb: '#4a5f94', plaza: '#8a9cc4', lamp: '#fff0b8', accent: '#ff5f7a', dark: '#231a36', rubble: '#c96a4a', snow: '#b9c9e6' },
    air0: ['#141f5a', '#4f6ab0', '#8fa6e0', '#4a62a4', 0.0011, 0.66, [0.5, 0.7, 0.46], 0.7, 1], air: ['#e6f0ff', 170, 0.45, 100, 0.5],
    land: { form: 'hills', k: 0.9, near: 280, far: 640 },
    plan: 'spiral', road: ['stones', 13],
    kinds: {
      house: { w: [11, 15], h: [15, 21], make(q, w, h, r) { const c = ['wall', 'wall2', 'roof', 'roof2'][Math.floor(r() * 4)]; q.cyl('wood', 0, 0.8, 0, w * 0.7, 1.6, w * 0.7); lantern(q, c, 0, h * 0.5, 0, w * 0.42, h * 0.84, 0.42); q.cone('wood', 0, h * 1.0, 0, w * 0.96, h * 0.16, w * 0.96); q.sph('snow', 0, h * 1.03, 0, w * 0.6, h * 0.08, w * 0.6); S.door(q, 'dark', w * 0.18, h * 0.26, w * 0.34); q.around(6, w * 0.38, (x, z, a) => q.lcyl('wood', x, h * 0.5, z, 0.4, h * 0.84, 0.4)); } },
      tall: { w: [12, 14], h: [38, 50], hp: 130, make(q, w, h, r) { q.lcyl('wood', 0, h * 0.5, 0, 1.4, h, 1.4); const cs = ['wall', 'wall2', 'roof', 'roof2'], k = Math.floor(r() * 4); for (let i = 0; i < 4; i++) { const f = 1 - i * 0.17; lantern(q, cs[(k + i) % 4], 0, h * (0.14 + i * 0.235), 0, w * 0.42 * f, h * 0.21, 0.55); } q.cone('wood', 0, h * 1.0, 0, w * 0.5, h * 0.07, w * 0.5); q.lsph('lamp', 0, h * 1.05, 0, 2, 2, 2, { g: 1, em: 1 }); } , falls: { emit: [30, 'lamp', 16, 2.2, false], wave: 'lamp', burst: [24, 28] } },
      small: { w: [9, 11], h: [8, 10], empty: true, make(q, w, h, r) { q.two(s => q.lcyl('wood', s * w * 0.42, h * 0.5, 0, 0.5, h, 0.5)); q.lcyl('wood', 0, h * 0.96, 0, 0.4, w * 0.9, 0.4, { r: [0, 0, PI / 2] }); for (let i = -1; i <= 1; i++) lantern(q, ['wall2', 'roof', 'roof2'][i + 1], i * w * 0.27, h * 0.62, 0, 1.2, 3.2, 0.7); } },
    },
    lamp: { step: 21, make(q, r) { q.lcyl('wood', 0, 3.4, 0, 0.34, 6.8, 0.34); q.box('wood', 0, 6.6, 0.8, 0.3, 0.3, 2); q.lsph(r() < 0.5 ? 'wall' : 'wall2', 0, 5.2, 1.5, 1.7, 2.2, 1.7, { em: 0.9 }); } },
    props: { n: 26, radius: 1.7, make(q, r, i) { q.lsph(['wall', 'wall2', 'roof', 'roof2'][i % 4], 0, 1.3, 0, 2, 2.4, 2, { em: 0.6 }); q.lcyl('wood', 0, 0.2, 0, 1.2, 0.3, 1.2); q.lcyl('wood', 0, 2.5, 0, 1.2, 0.3, 1.2); } },
    deco: { n: 40, make(q, r, i) { if (i % 2) fir(q, 8 + r() * 7, '#2f4f7a'); else { const y = 26 + r() * 50; q.lsph(['wall', 'wall2', 'roof'][i % 3], 0, y, 0, 2, 2.8, 2, { em: 0.9 }); } } },
    far: { n: 150, from: 300, make(q, r, i) { if (i % 3) fir(q, 16 + r() * 18, '#2f4f7a'); else { const y = 40 + r() * 130; q.lsph(['wall', 'wall2', 'roof', 'roof2'][i % 4], 0, y, 0, 5, 7, 5, { em: 0.9 }); } } },
    folk: { frame: 'robe', w: 0.92, top: 1.2, voice: 'bright', base: { dark: '#2a2040', skin: '#e6d6e0', mouth: '#5a2a4a' },
      pals: [{ cloth: '#3f4f9a', trim: '#ff8a4a', paper: '#ff8a4a' }, { cloth: '#7a3f7a', trim: '#ffd06a', paper: '#ffd06a' }, { cloth: '#2f6f8a', trim: '#ff5f7a', paper: '#ff5f7a' }, { cloth: '#d6dff0', trim: '#5a3340', paper: '#8ad0ff' }],
      head: [['sph', 'paper', 0, 0.52, 0, 0.92, 0.86, 0.92, { em: 0.4 }], ['cyl', 'dark', 0, 0.12, 0, 0.5, 0.1, 0.5], ['cyl', 'dark', 0, 0.94, 0, 0.5, 0.1, 0.5], ['tor', 'dark', 0, 1.1, 0, 0.2, 0.4, 0.2, { r: [PI / 2, 0, 0], l: 1 }], ['tiny', 'eye', 0.18, 0.56, 0.42, 0.12, 0.19, 0.08], ['tiny', 'eye', -0.18, 0.56, 0.42, 0.12, 0.19, 0.08], ['tiny', 'mouth', 0, 0.34, 0.42, 0.2, 0.08, 0.08, { m: 3.4 }]],
      hand: [['cyl', 'dark', 0, -0.7, 0.24, 0.04, 0.6, 0.04, { r: [1.2, 0, 0], l: 1 }], ['sph', 'paper', 0, -0.86, 0.52, 0.24, 0.3, 0.24, { em: 0.8, l: 1 }]], handL: [] },
    king: { y: 26, scale: 12, trophy: 0.86, rest: -0.3, pal: { paper: '#ff7a5a', cloth: '#3f4f9a', trim: '#ffd06a', skin: '#e6d6e0' },
      head(q) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; q.cyl('dark', Math.sin(a) * 0.45, 0.53, Math.cos(a) * 0.45, 0.025, 0.72, 0.025); } for (let i = 0; i < 3; i++) { const f = 1 - i * 0.25; q.cone('roof', 0, 1.08 + i * 0.22, 0, 0.9 * f, 0.2, 0.9 * f); q.sph('lamp', 0, 1.02 + i * 0.22, 0.44 * f, 0.09, 0.12, 0.09, { em: 1 }); } q.sph('lamp', 0, 1.72, 0, 0.18, 0.24, 0.18, { em: 1 }); q.two(s => { q.sph('eye', s * 0.17, 0.56, 0.44, 0.16, 0.07, 0.06, { r: [0, 0, s * 0.3] }); q.box('eye', s * 0.17, 0.72, 0.42, 0.18, 0.03, 0.05, { r: [0, 0, s * 0.2] }); q.sph('#ff3a5a', s * 0.27, 0.42, 0.4, 0.13, 0.13, 0.05); for (let k = 0; k < 3; k++) q.sph(k % 2 ? 'lamp' : 'roof2', s * 0.56, 0.84 - k * 0.24, 0, 0.13, 0.18, 0.13, { em: 0.8 }); }); q.sph('#c41f3f', 0, 0.36, 0.45, 0.15, 0.08, 0.05); q.cyl('trim', 0, -0.05, 0.1, 0.05, 0.44, 0.05); },
      seat(q, p) { S.dais(q, 'cyl', 'wood', 'curb', 18, 4); const cs = ['wall', 'wall2', 'roof', 'roof2']; for (let i = -4; i <= 4; i++) { const a = PI + i * 0.33; q.lcyl('wood', Math.sin(a) * 17, 20, Math.cos(a) * 15, 0.8, 40, 0.8); lantern(q, cs[(i + 8) % 4], Math.sin(a) * 17, 32 - Math.abs(i) * 3, Math.cos(a) * 15, 3.6, 8, 0.8); } q.two(s => lantern(q, 'wall2', s * 15, 7, 9, 3.4, 8, 0.8)); S.stand(p.at(0, 4, 0), 'cloth', 'trim', 'skin', 0.9); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/ice3.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const SNOW = ['#ffffff', 200, 0.5, 100, 0.25];
  const tusk = (q, c, x, y, z, s, k = 1, lean = 0) => { q.lcyl(c, x, y, z, 1.7 * k, 7 * k, 1.7 * k, { r: [lean, 0, -s * 0.35] }); q.lcyl(c, x + s * 1.8 * k, y + 6 * k, z, 1.3 * k, 6.4 * k, 1.3 * k, { r: [lean, 0, s * 0.12] }); q.lcone(c, x + s * 0.5 * k, y + 11.6 * k, z, 1.1 * k, 6 * k, 1.1 * k, { r: [lean, 0, s * 0.55] }); };

  /* ---------- p0461 · yurts of fur, gates of tusk ---------- */
  settle('p0461', {
    pal: { ground: '#a3b3c4', wall: '#8a5f42', wall2: '#a87c58', roof: '#6b4632', fur: '#d9c3a0', tusk: '#efe4c8', wood: '#5a3f2c', road: '#93887c', curb: '#6f6358', plaza: '#9c9184', lamp: '#ff9f45', accent: '#c8452f', blue: '#2f7f9a', dark: '#2a1f1a', rubble: '#8a5f42' },
    air0: ['#3f86c8', '#f4e2cc', '#fffaf2', '#dfd6cc', 0.0011, 0.74, [-0.6, 0.6, 0.5], 1.22, 2], air: SNOW,
    sky: [[1300, 760, -2400, 300, '#eedfd0', 0]],
    land: { form: 'swell', k: 1.1, near: 275, far: 620 },
    plan: 'clusters', road: ['planks', 12],
    kinds: {
      house: { w: [13, 17], h: [11, 14], make(q, w, h, r) { const c = r() < 0.5 ? 'wall' : 'wall2', b = r() < 0.5 ? 'accent' : 'blue'; q.cyl(c, 0, h * 0.26, 0, w * 0.94, h * 0.52, w * 0.94); q.cone(c, 0, h * 0.72, 0, w * 1.02, h * 0.46, w * 1.02); q.cyl('fur', 0, h * 0.52, 0, w * 1.0, h * 0.09, w * 1.0); q.cyl(b, 0, h * 0.36, 0, w * 0.955, h * 0.08, w * 0.955); q.cyl('fur', 0, 0.5, 0, w, 1.2, w); q.cyl('dark', 0, h * 0.94, 0, w * 0.18, h * 0.08, w * 0.18); q.around(6, w * 0.24, (x, z, a) => q.lcyl('wood', x * 0.5, h * 0.94, z * 0.5, 0.4, h * 0.36, 0.4, { r: [-z / w, 0, x / w] })); S.door(q, 'accent', w * 0.24, h * 0.42, w * 0.47, 'wood'); q.two(s => { tusk(q, 'tusk', s * w * 0.24, h * 0.18, w * 0.6, -s, h * 0.036); }); q.lsph('lamp', 0, h * 0.56, w * 0.56, 1.3, 1.6, 1.3, { g: 1, em: 0.9 }); } },
      tall: { w: [14, 16], h: [28, 34], hp: 140, make(q, w, h, r) { for (let i = 0; i < 3; i++) { const f = 1 - i * 0.24, y = h * (0.02 + i * 0.27); q.cyl(i % 2 ? 'wall' : 'wall2', 0, y + h * 0.12, 0, w * 0.62 * f, h * 0.24, w * 0.62 * f); q.fru('fur', 0, y + h * 0.25, 0, w * 0.86 * f, h * 0.07, w * 0.86 * f); q.two(s => { tusk(q, 'tusk', s * w * 0.34 * f, y + h * 0.02, w * 0.1, -s, h * 0.034 * f); q.box('lamp', s * w * 0.13 * f, y + h * 0.13, w * 0.3 * f, 1.5, 2.4, 0.5, { g: 1, em: 0.9 }); }); } S.door(q, 'accent', w * 0.2, h * 0.14, w * 0.3, 'wood'); q.cone('wall2', 0, h * 0.91, 0, w * 0.4, h * 0.14, w * 0.4); q.lsph('fur', 0, h * 0.98, 0, 2.4, 2, 2.4); } },
      small: { w: [8, 10], h: [7, 9], empty: true, make(q, w, h, r) { q.two(s => q.two(t => q.lcyl('wood', s * w * 0.34, h * 0.4, t * w * 0.2, 0.4, h * 0.86, 0.4, { r: [t * 0.3, 0, 0] }))); q.two(s => q.lcyl('wood', s * w * 0.0, h * 0.78, 0, 0.4, w * 0.8, 0.4, { r: [0, 0, PI / 2] })); for (let i = -1; i <= 1; i++) q.box(i ? 'wall2' : 'fur', i * w * 0.22, h * 0.5, 0, w * 0.18, h * 0.5, 0.5); } },
    },
    lamp: { step: 28, make(q) { tusk(q, 'tusk', 0, 1.6, 0, 1, 0.55); q.lsph('lamp', 1, 4.4, 0.8, 1.1, 1.4, 1.1, { em: 1 }); } },
    props: { n: 26, radius: 1.8, make(q, r, i) { if (i % 2) { q.lcyl('wall2', 0, 1, 0, 1.8, 3, 1.8, { r: [0, 0, PI / 2] }); q.two(s => q.lcyl('accent', s * 0.8, 1, 0, 1.9, 0.4, 1.9, { r: [0, 0, PI / 2] })); } else { q.fru('wood', 0, 1, 0, 2.4, 2, 2.4, { r: [PI, 0, 0] }); q.lcyl('fur', 0, 2, 0, 2.4, 0.3, 2.4); } } },
    deco: { n: 24, make(q, r, i) { if (i % 2) { q.lsph('#c4d2e0', 0, 0.5, 0, 6 + r() * 4, 2.4, 5 + r() * 3); } else { q.lcyl('wood', 0, 3, 0, 0.5, 6, 0.5); q.box(i % 4 ? 'blue' : 'accent', 0.9, 5, 0, 1.8, 1.6, 0.14); q.box('fur', 0.7, 3.2, 0, 1.4, 1.2, 0.14); } } },
    far: { n: 110, from: 300, make(q, r, i) { if (i % 5 === 0) { const k = 2 + r() * 3; tusk(q, 'tusk', -7 * k * 0.6, 0, 0, 1, k); tusk(q, 'tusk', 7 * k * 0.6, 0, 0, -1, k); } else { const h = 14 + r() * 30; q.sph(i % 2 ? '#b5c4d4' : '#93a6ba', 0, -h * 0.2, 0, h * 2, h, h * 1.6); } } },
    folk: { frame: 'round', w: 0.92, top: 1.0, voice: 'grunt', run: 5.6, base: { pants: '#4a3426', tusk: '#f4ead0', dark: '#2a1f1a', mouth: '#5a2320' },
      pals: [{ skin: '#8a5f42', cloth: '#8a5f42', trim: '#c8452f', face: '#c99a74' }, { skin: '#6b4a3a', cloth: '#6b4a3a', trim: '#2f7f9a', face: '#b0846a' }, { skin: '#b38a62', cloth: '#b38a62', trim: '#c8452f', face: '#e0b890' }, { skin: '#d9c3a0', cloth: '#d9c3a0', trim: '#2f7f9a', face: '#efd9b8' }],
      head: [['sph', 'cloth', 0, 0.22, -0.04, 1.1, 0.98, 1.0], ['sph', 'cloth', 0, 0.72, 0, 0.6, 0.5, 0.54], ['sph', 'face', 0, 0.16, 0.3, 0.72, 0.6, 0.5], ['cyl', 'face', 0, 0.02, 0.66, 0.24, 0.5, 0.24, { r: [0.9, 0, 0] }], ['cyl', 'face', 0, -0.3, 0.86, 0.19, 0.46, 0.19, { r: [0.2, 0, 0], l: 1 }], ['cone', 'tusk', 0.24, -0.04, 0.66, 0.13, 0.62, 0.13, { r: [1.9, 0, 0.2] }], ['cone', 'tusk', -0.24, -0.04, 0.66, 0.13, 0.62, 0.13, { r: [1.9, 0, -0.2] }], ['tiny', 'eye', 0.2, 0.32, 0.5, 0.1, 0.13, 0.08], ['tiny', 'eye', -0.2, 0.32, 0.5, 0.1, 0.13, 0.08], ['fea', 'cloth', 0.62, 0.24, 0, 0.2, 0.56, 0.46, { r: [0, 0, 0.3] }], ['fea', 'cloth', -0.62, 0.24, 0, 0.2, 0.56, 0.46, { r: [0, 0, -0.3] }], ['tiny', 'mouth', 0, -0.1, 0.5, 0.26, 0.09, 0.14, { m: 3 }]],
      torso: [['cyl', 'trim', 0, 0.62, 0, 1.56, 0.16, 1.42, { l: 1 }]] },
    king: { y: 24, scale: 10.5, trophy: 0.62, rest: 0.05, pal: { cloth: '#7a4a34', skin: '#7a4a34', face: '#c99a74', trim: '#c8452f' }, room: 21,
      head(q) { q.two(s => { for (const [x, y, z, L, a, b] of [[0.34, -0.1, 0.62, 0.9, 1.7, 0.5], [0.62, -0.06, 1.0, 0.8, 0.9, 0.6], [0.8, 0.36, 1.16, 0.7, 0.1, 0.1]]) q.cyl('tusk', s * x, y, z, 0.17, L, 0.17, { r: [a, 0, s * b] }); q.cone('tusk', s * 0.76, 0.82, 1.1, 0.16, 0.5, 0.16, { r: [-0.5, 0, s * 0.4] }); q.tor('trim', s * 0.5, -0.1, 0.84, 0.14, 0.4, 0.14, { r: [0.4, 0, s * 0.6] }); q.fea('cloth', s * 0.82, 0.24, -0.06, 0.2, 0.9, 0.76, { r: [0, 0, s * 0.34] }); }); for (let i = -3; i <= 3; i++) q.fea('cloth', i * 0.13, 0.62 - Math.abs(i) * 0.04, 0.36 - Math.abs(i) * 0.03, 0.2, 0.46, 0.14, { r: [0.35, 0, i * 0.16] }); q.cyl('#f0b93a', 0, 0.98, 0, 0.66, 0.16, 0.6); q.around(7, 0.29, (x, z, a, i) => q.cone('tusk', x, 1.2, z, 0.13, i ? 0.34 : 0.46, 0.13)); },
      seat(q, p) { q.cyl('fur', 0, 1.6, 0, 40, 3.2, 36); q.cyl('wall2', 0, 4, 0, 30, 2, 27); q.two(s => { tusk(q, 'tusk', s * 17, 6, -8, -s, 2.4); tusk(q, 'tusk', s * 20, 3, 7, -s, 1.3); }); q.sph('fur', 0, 14, -10, 34, 26, 8); q.sph('wall', 0, 14, -8, 28, 21, 7); S.sprawl(p.at(0, 3.4, 0), 'cloth', 'trim', 'face', 0.98); } },
  });

  /* ---------- p0507 · snowmen, and the houses they made in their own shape ---------- */
  settle('p0507', {
    pal: { ground: '#ffffff', wall: '#c9d6e4', wall2: '#b3c4d6', roof: '#d9403a', roof2: '#2f8f5a', wood: '#6a4a34', road: '#b9c7d6', curb: '#d9403a', plaza: '#c3d0de', lamp: '#ffd25a', accent: '#ff7a2a', dark: '#23252e', rubble: '#d9e4ee' },
    air0: ['#2f94ea', '#d6f0ff', '#ffffff', '#c6e2f2', 0.001, 0.6, [-0.5, 0.66, 0.5], 1.02, 2], air: ['#ffffff', 260, 0.55, 100, 0.25],
    land: { form: 'swell', k: 1.3, near: 280, far: 620, type: 38, detail: -420 },
    plan: 'scatter', road: ['checks', 13],
    kinds: {
      house: { w: [13, 17], h: [15, 20], make(q, w, h, r) { const c = r() < 0.6 ? 'roof' : 'roof2'; q.sph('wall', 0, h * 0.28, 0, w * 0.98, h * 0.66, w * 0.94); q.sph('wall', 0, h * 0.72, 0, w * 0.68, h * 0.46, w * 0.66); q.tor(c, 0, h * 0.54, 0, w * 0.42, 4, w * 0.42); q.box(c, w * 0.26, h * 0.42, w * 0.32, 1.8, h * 0.2, 0.7, { r: [-0.3, 0, 0.1] }); q.cyl('dark', 0, h * 0.95, 0, w * 0.62, 0.7, w * 0.62); q.cyl('dark', 0, h * 1.04, 0, w * 0.4, h * 0.18, w * 0.4); q.cyl(c, 0, h * 0.985, 0, w * 0.41, h * 0.05, w * 0.41); q.cone('accent', 0, h * 0.71, w * 0.42, 1.7, w * 0.3, 1.7, { r: [PI / 2, 0, 0] }); q.two(s => q.lsph('lamp', s * w * 0.12, h * 0.8, w * 0.29, 1.7, 1.7, 1, { g: 1, em: 0.7 })); S.door(q, 'wood', w * 0.2, h * 0.28, w * 0.45, c); q.two(s => { q.lcyl('wood', s * w * 0.46, h * 0.56, 0, 0.5, w * 0.46, 0.5, { r: [0, 0, -s * 1.1] }); }); } },
      tall: { w: [13, 15], h: [32, 42], hp: 130, make(q, w, h, r) { const n = 5; for (let i = 0; i < n; i++) { const f = 1 - i * 0.15; q.sph(i % 2 ? 'wall2' : 'wall', (r() - 0.5) * 1.4, h * (0.1 + i * 0.185), 0, w * f, h * 0.235, w * f); if (i) q.lsph('lamp', 0, h * (0.1 + i * 0.185), w * f * 0.47, 1.8, 1.8, 1, { g: 1, em: 0.7 }); } q.tor('roof', 0, h * 0.74, 0, w * 0.32, 4, w * 0.32); q.cone('roof2', 0, h * 0.99, 0, w * 0.5, h * 0.14, w * 0.5); q.lsph('wall', 0, h * 1.06, 0, 2.6, 2.6, 2.6); q.cone('accent', 0, h * 0.84, w * 0.26, 1.6, 5, 1.6, { r: [PI / 2, 0, 0] }); S.door(q, 'wood', w * 0.22, h * 0.13, w * 0.46, 'roof'); } },
      small: { w: [8, 10], h: [6, 8], empty: true, make(q, w, h, r) { for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) q.lsph(j % 2 ? 'wall2' : 'wall', (i - (3 - j) / 2) * w * 0.27, 1.2 + j * 1.9, 0, w * 0.3, 2.6, w * 0.3); q.lcyl('wood', w * 0.4, 2, 1, 0.3, 4.6, 0.3, { r: [0.3, 0, 0] }); q.box('roof', w * 0.4, 4.4, 1.7, 1.8, 1.8, 0.3, { r: [0.3, 0, 0] }); }, falls: { emit: [26, 'wall', 16, 1.2] } },
    },
    lamp: { step: 25, make(q) { q.lcyl('roof', 0, 3, 0, 0.7, 6, 0.7); for (let i = 0; i < 4; i++) q.lcyl('#ffffff', 0, 0.9 + i * 1.5, 0, 0.74, 0.6, 0.74); q.halo('roof', 0, 6, 0.9, 1.3, 3, 1.3, { r: [0, 0, PI / 2] }); q.lsph('lamp', 0, 5.2, 1.9, 1.2, 1.4, 1.2, { em: 0.9 }); } },
    props: { n: 30, radius: 1.8, make(q, r, i) { if (i % 3 === 0) { q.box(i % 2 ? 'roof' : 'roof2', 0, 1.1, 0, 2.2, 2.2, 2.2); q.box('lamp', 0, 1.1, 0, 2.3, 2.3, 0.5); q.box('lamp', 0, 1.1, 0, 0.5, 2.3, 2.3); q.lsph('lamp', 0, 2.4, 0, 1, 0.7, 1); } else q.lsph('wall', 0, 1.1, 0, 2.3, 2.2, 2.3); } },
    deco: { n: 34, make(q, r, i) { const h = 8 + r() * 7; q.lcyl('wood', 0, h * 0.1, 0, 0.9, h * 0.22, 0.9); for (let k = 0; k < 3; k++) q.lcone('#2f7a4f', 0, h * (0.32 + k * 0.22), 0, h * (0.46 - k * 0.12), h * 0.34, h * (0.46 - k * 0.12)); for (let k = 0; k < 6; k++) q.tiny(['roof', 'lamp', '#3f8fe0'][k % 3], Math.sin(k * 2.1) * h * (0.2 - k * 0.022), h * (0.24 + k * 0.1), Math.cos(k * 2.1) * h * (0.2 - k * 0.022), 0.8, 0.8, 0.8, { em: 0.4 }); q.lsph('lamp', 0, h, 0, 1, 1, 1, { em: 0.9 }); } },
    far: { n: 130, from: 300, make(q, r, i) { const h = 16 + r() * 34; if (i % 4 === 0) { q.sph('wall', 0, h * 0.24, 0, h * 0.9, h * 0.8, h * 0.9); q.sph('wall', 0, h * 0.74, 0, h * 0.6, h * 0.54, h * 0.6); q.sph('wall', 0, h * 1.1, 0, h * 0.4, h * 0.36, h * 0.4); q.cone('accent', 0, h * 1.1, h * 0.26, h * 0.07, h * 0.24, h * 0.07, { r: [PI / 2, 0, 0] }); } else { for (let k = 0; k < 3; k++) q.lcone('#2f7a4f', 0, h * (0.3 + k * 0.22), 0, h * (0.46 - k * 0.12), h * 0.36, h * (0.46 - k * 0.12)); } } },
    folk: { frame: 'round', w: 0.9, top: 1.15, voice: 'squeak', run: 6, blood: '#9fb8d0', cap: '#8aa4c0', base: { pants: '#d9e4ee', skin: '#6a4a34', white: '#ffffff', nose: '#ff7a2a', mouth: '#23252e', dark: '#23252e' },
      pals: [{ cloth: '#dfe8f1', trim: '#d9403a', cap: '#23252e' }, { cloth: '#dfe8f1', trim: '#2f8f5a', cap: '#d9403a' }, { cloth: '#d3dfeb', trim: '#3f6fd0', cap: '#2f8f5a' }, { cloth: '#e6edf4', trim: '#f0b03a', cap: '#3f6fd0' }],
      head: [['sph', 'cloth', 0, 0.36, 0, 0.92, 0.88, 0.9], ['cyl', 'trim', 0, -0.02, 0, 0.86, 0.2, 0.84], ['box', 'trim', 0.24, -0.26, 0.4, 0.2, 0.5, 0.1, { r: [-0.4, 0, 0.1], l: 1 }], ['cone', 'nose', 0, 0.36, 0.64, 0.17, 0.56, 0.17, { r: [PI / 2, 0, 0] }], ['tiny', 'dark', 0.17, 0.54, 0.39, 0.13, 0.13, 0.1], ['tiny', 'dark', -0.17, 0.54, 0.39, 0.13, 0.13, 0.1], ['tiny', 'mouth', 0, 0.16, 0.42, 0.26, 0.07, 0.08, { m: 3.4 }], ['cyl', 'cap', 0, 0.76, 0, 0.84, 0.08, 0.84], ['cyl', 'cap', 0, 0.96, 0, 0.54, 0.4, 0.54]],
      torso: [['tiny', 'dark', 0, 0.86, 0.72, 0.13, 0.13, 0.1, { l: 1 }], ['tiny', 'dark', 0, 0.5, 0.78, 0.13, 0.13, 0.1, { l: 1 }]] },
    king: { y: 26.5, scale: 11.5, trophy: 0.92, rest: -0.35, pal: { cloth: '#dfe8f1', trim: '#d9403a', cap: '#7a2f8a', skin: '#6a4a34' },
      head(q) { q.around(7, 0.4, (x, z, a, i) => { q.cone('#ffd25a', x, 0.94, z, 0.18, 0.44, 0.18, { em: 0.2 }); q.sph(i % 2 ? '#e23a4a' : '#3f8fe0', x, 1.18, z, 0.1, 0.1, 0.1, { em: 0.4 }); }); q.cyl('#ffd25a', 0, 0.76, 0, 0.86, 0.14, 0.86, { em: 0.15 }); for (let i = -3; i <= 3; i++) q.sph('dark', i * 0.09, 0.12 + Math.abs(i) * 0.035, 0.43 - Math.abs(i) * 0.012, 0.075, 0.075, 0.06); q.two(s => { q.lsph('#ffffff', s * 0.19, 0.565, 0.445, 0.04, 0.04, 0.03, { em: 0.7 }); q.cyl('skin', s * 0.2, 0.7, 0.36, 0.035, 0.26, 0.035, { r: [0, 0, PI / 2 + s * 0.3] }); q.sph('#f08a8a', s * 0.32, 0.3, 0.33, 0.14, 0.09, 0.08); }); for (let i = 0; i < 4; i++) q.sph('cloth', Math.sin(i * 1.7) * 0.32, 0.06, 0.3 + Math.cos(i * 1.7) * 0.06, 0.2, 0.14, 0.14); },
      seat(q, p) { q.cyl('wall2', 0, 1.8, 0, 42, 3.6, 40); q.cyl('curb', 0, 3.8, 0, 34, 0.6, 32); q.around(9, 18.4, (x, z, a, i) => { if (Math.cos(a) > 0.8) return; q.sph('wall', x, 5, z, 7, 6.4, 7); q.sph('wall2', x, 9.6, z, 5, 4.6, 5); }); q.two(s => { q.cyl('roof', s * 17, 15, 12, 2, 30, 2); for (let i = 0; i < 6; i++) q.cyl('#ffffff', s * 17, 3 + i * 5, 12, 2.1, 2, 2.1); q.sph('lamp', s * 17, 32, 12, 4.4, 4.4, 4.4, { em: 0.9 }); }); p.sph('cloth', 0, 9.4, 0, 23, 17, 21); p.sph('cloth', 0, 19.6, 0, 16, 12, 15); p.tor('trim', 0, 24.6, 0, 8.4, 9, 8); for (let i = 0; i < 4; i++) p.sph('dark', 0, 22 - i * 4.4, [7, 7.6, 9.6, 10.4][i], 1.6, 1.6, 1); p.two(s => { p.cyl('skin', s * 12.6, 21, 1, 1.1, 14, 1.1, { r: [0, 0, -s * 1.0] }); for (const t of [-0.4, 0.5]) p.cyl('skin', s * 18.6, 25.4 + t * 2, 1, 0.7, 4.4, 0.7, { r: [0, 0, -s * (1 + t)] }); }); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/lava.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const EMBER = ['#ff9a3a', 170, 0.4, -70, 1];
  const smoke = (q, x, y, z, c = '#8a7f80', s = 3, d = -22) => { for (let i = 0; i < 3; i++) q.lsph(c, x, y, z, s + i * 0.6, s + i * 0.6, s + i * 0.6, { t: 30, d, s: 1 + (i % 2) + i * 0.31, a: 0.42 }); };
  // a mountain with fire in its mouth
  const cone = (q, h, c = 'rock', hot = 'lava') => { q.cone(c, 0, h * 0.44 - 6, 0, h * 1.7, h + 12, h * 1.7); q.cyl(c, 0, h * 0.84, 0, h * 0.42, h * 0.14, h * 0.42); q.cyl(hot, 0, h * 0.915, 0, h * 0.3, 0.8, h * 0.3, { em: 0.9, t: 1 }); for (let i = 0; i < 3; i++) { const a = i * 2.2 + 0.4; q.box(hot, Math.sin(a) * h * 0.4, h * 0.46, Math.cos(a) * h * 0.4, h * 0.05, h * 0.8, h * 0.03, { r: [-0.72 * Math.cos(a), a, 0], em: 0.7, t: 1 }); } };

  /* ---------- p0075 · chimneys, and those who climb them ---------- */
  settle('p0075', {
    pal: { ground: '#6f4a3e', wall: '#b0503a', wall2: '#8f3f30', roof: '#3f4a5c', roof2: '#5f6f7f', wood: '#4a332a', road: '#8f7468', curb: '#4a3a38', plaza: '#94786c', lamp: '#ffc04a', accent: '#f0a02f', lava: '#ff6a1f', rock: '#4a3532', dark: '#241c20', moat: '#ffb070', rubble: '#8f3f30' },
    air0: ['#3f5fa8', '#ffb98a', '#ffe0c4', '#e0a582', 0.0011, 0.72, [-0.84, 0.42, 0.3], 1.32, 2], air: EMBER,
    sky: [[1400, 420, -2200, 260, '#ffc890', 0]],
    land: { form: 'crags', k: 0.6, near: 330, far: 700, moat: [278, 300, 2, 1] },
    plan: 'grid', road: ['slabs', 15],
    kinds: {
      house: { w: [12, 15], h: [17, 23], make(q, w, h, r) { const c = r() < 0.6 ? 'wall' : 'wall2'; q.box(c, 0, h * 0.34, 0, w * 0.84, h * 0.68, w * 0.76); q.box('curb', 0, 0.6, 0, w * 0.9, 1.2, w * 0.82); q.box('road', 0, h * 0.36, 0, w * 0.87, 0.7, w * 0.79); S.gable(q, r() < 0.5 ? 'roof' : 'roof2', h * 0.66, w * 0.84, w * 0.8, h * 0.22, 1.1, 0.6); S.end(q, c, h * 0.68, w * 0.8, w * 0.72, h * 0.18); q.two(s => { const y = h * (0.92 + (s > 0 ? 0.1 : 0)); q.box('wall2', s * w * 0.26, y, -w * 0.12, 2.4, h * 0.36, 2.4); q.box('curb', s * w * 0.26, y + h * 0.18, -w * 0.12, 3, 0.8, 3); if (s > 0) smoke(q, s * w * 0.26, y + h * 0.2, -w * 0.12); }); S.door(q, 'roof', w * 0.18, h * 0.26, w * 0.39, 'curb'); S.windows(q, 'lamp', h * 0.52, w * 0.8, w * 0.385, 3, 1.5, 2.2, 0.7); q.two(s => q.box('lamp', s * w * 0.27, h * 0.2, w * 0.385, 1.5, 2.2, 0.3, { g: 1, em: 0.7 })); } },
      tall: { w: [10, 12], h: [48, 62], hp: 170, make(q, w, h, r) { q.box('wall2', 0, h * 0.05, 0, w * 0.96, h * 0.1, w * 0.96); q.tap('wall', 0, h * 0.5, 0, w * 0.6, h * 0.84, w * 0.6); for (const y of [0.3, 0.52, 0.74]) q.cyl(y > 0.6 ? 'accent' : 'curb', 0, h * y, 0, w * (0.63 - y * 0.12), h * 0.025, w * (0.63 - y * 0.12)); q.cyl('curb', 0, h * 0.93, 0, w * 0.6, h * 0.035, w * 0.6); q.cyl('lava', 0, h * 0.95, 0, w * 0.4, 0.6, w * 0.4, { em: 0.9, t: 1 }); smoke(q, 0, h * 0.97, 0, '#77696c', 5, -44); for (let i = 0; i < 6; i++) q.box('dark', 0, h * (0.16 + i * 0.12), w * (0.3 - i * 0.016), 2.4, 0.3, 0.4); q.two(s => q.lcyl('dark', s * 1.1, h * 0.48, w * 0.27, 0.2, h * 0.76, 0.2, { r: [-0.022, 0, 0] })); S.door(q, 'roof', w * 0.24, h * 0.08, w * 0.48); }, falls: { wait: 0.4, at: 0.7, emit: [40, 'dark', 20, 2.4], boom: 1.6, burst: [26, 30] } },
      small: { w: [8, 10], h: [8, 10], empty: true, make(q, w, h, r) { q.dome('wall', 0, 0, 0, w * 0.86, h * 1.2, w * 0.86); q.cyl('wall2', 0, h * 0.7, 0, w * 0.22, h * 0.5, w * 0.22); q.box('lava', 0, h * 0.2, w * 0.4, w * 0.3, h * 0.28, 1, { em: 0.9, t: 1 }); q.box('curb', 0, h * 0.37, w * 0.4, w * 0.4, 0.7, 1.4); smoke(q, 0, h, 0, '#8a7f80', 2.2); }, falls: { burst: [26, 60], emit: [30, 'lava', 30, 1.6], wave: 'lava', boom: 1.4 } },
    },
    lamp: { step: 27, make(q) { q.lcyl('dark', 0, 3.4, 0, 0.5, 6.8, 0.5); q.box('lamp', 0, 7.2, 0, 1.3, 1.6, 1.3, { em: 0.9 }); q.lcone('dark', 0, 8.6, 0, 2, 1, 2); q.box('dark', 0, 6, 0, 1.8, 0.3, 0.3); } },
    props: { n: 24, radius: 1.7, make(q, r, i) { if (i % 2) { q.fru('dark', 0, 1, 0, 2.2, 2, 2.2, { r: [PI, 0, 0] }); q.lsph('#3a3234', 0, 1.9, 0, 2, 0.9, 2); } else { q.lcyl('wood', 0, 1.8, 0, 0.3, 3.6, 0.3); q.lsph('dark', 0, 3.6, 0, 1.9, 1.7, 1.9); } } },
    deco: { n: 26, make(q, r) { q.lsph('dark', 0, 0.4, 0, 5 + r() * 3, 2.2, 4 + r() * 3); q.lsph('#4a4044', 1.4, 0.5, 0.6, 3, 1.8, 3); } },
    far: { n: 70, from: 360, make(q, r, i) { if (i % 4 === 0) cone(q, 70 + r() * 90); else { const h = 24 + r() * 50; q.hex('rock', 0, h * 0.4, 0, h * 0.36, h, h * 0.32, { r: [(r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3] }); } } },
    folk: { frame: 'slim', w: 0.94, h: 0.86, top: 1.45, voice: 'rough', cap: '#4a1f1a', base: { pants: '#2a2428', dark: '#1a1618', soot: '#3a3034' },
      pals: [{ skin: '#c98a6a', cloth: '#3a3a48', trim: '#f0a02f', cap: '#2a2630' }, { skin: '#a86a4a', cloth: '#5f3a34', trim: '#f0d8b8', cap: '#2a2630' }, { skin: '#d9a07a', cloth: '#4a5a6a', trim: '#c8452f', cap: '#5f3a34' }, { skin: '#8a5a44', cloth: '#6a5a4a', trim: '#f0a02f', cap: '#3a3a48' }],
      head: [['sph', 'skin', 0, 0.36, 0, 0.7, 0.76, 0.68], ['sph', 'soot', 0.2, 0.26, 0.26, 0.22, 0.17, 0.1, { l: 1 }], ['sph', 'soot', -0.12, 0.6, 0.27, 0.26, 0.12, 0.1, { l: 1 }], ['cyl', 'cap', 0, 0.7, 0, 0.98, 0.08, 0.98], ['cyl', 'cap', 0, 1.0, 0, 0.56, 0.6, 0.56], ['cyl', 'trim', 0, 0.8, 0, 0.58, 0.12, 0.58, { l: 1 }], ['sph', 'white', 0.15, 0.4, 0.3, 0.17, 0.18, 0.1], ['sph', 'white', -0.15, 0.4, 0.3, 0.17, 0.18, 0.1], ['tiny', 'eye', 0.15, 0.4, 0.35, 0.09, 0.1, 0.06, { l: 1 }], ['tiny', 'eye', -0.15, 0.4, 0.35, 0.09, 0.1, 0.06, { l: 1 }], ['tiny', 'mouth', 0, 0.16, 0.31, 0.2, 0.07, 0.08, { m: 3.6 }]],
      torso: [['cyl', 'dark', 0.2, 1.0, -0.42, 0.07, 1.9, 0.07, { r: [0, 0, 0.3], l: 1 }], ['sph', 'dark', -0.1, 1.9, -0.42, 0.42, 0.36, 0.42, { l: 1 }]] },
    king: { y: 25, scale: 11, trophy: 0.84, rest: -0.4, pal: { cap: '#1f1a22', cloth: '#5f2a2a', trim: '#f0a02f', skin: '#a8664a' },
      head(q) { q.cyl('cap', 0, 1.42, 0, 0.62, 0.5, 0.62); q.box('wall', 0, 1.74, 0, 0.5, 0.2, 0.5); q.cyl('lava', 0, 1.85, 0, 0.3, 0.04, 0.3, { em: 1, t: 1 }); q.two(s => { q.sph('soot', s * 0.18, 0.24, 0.36, 0.38, 0.13, 0.15, { r: [0, 0, -s * 0.2] }); q.cone('soot', s * 0.42, 0.34, 0.3, 0.12, 0.3, 0.12, { r: [0, 0, -s * 1.0] }); q.box('soot', s * 0.16, 0.54, 0.34, 0.24, 0.07, 0.1, { r: [0, 0, -s * 0.24] }); q.tor('trim', s * 0.15, 0.4, 0.36, 0.13, 0.3, 0.13, { r: [PI / 2, 0, 0] }); }); q.sph('skin', 0, 0.32, 0.4, 0.15, 0.16, 0.16); },
      seat(q, p) { q.box('wall2', 0, 2, 0, 38, 4, 32); q.box('wall', 0, 5.4, -1, 28, 3, 24); q.tap('wall', 0, 26, -11, 26, 48, 13); q.box('curb', 0, 50, -11, 24, 3, 13); q.box('lava', 0, 50.8, -11, 16, 2.6, 7, { em: 0.9, t: 1 }); q.two(s => { q.box('wall2', s * 16, 20, -9, 6, 34, 6); q.box('curb', s * 16, 38, -9, 7.4, 2, 7.4); }); S.sit(p.at(0, 5, 0), 'cloth', 'trim', 'skin', 0.92); p.box('wood', -12.4, 17, 6, 0.9, 34, 0.9, { r: [0, 0, 0.06] }); p.sph('dark', -13.4, 34, 6, 7, 6, 7); } },
  });

  /* ---------- p0155 · iron, over a lake of fire ---------- */
  settle('p0155', {
    pal: { ground: '#d9571f', wall: '#5f6470', wall2: '#494e5a', roof: '#8a3a2a', roof2: '#b8892f', wood: '#4a3a34', road: '#5a5f6a', curb: '#2f323b', plaza: '#666b77', lamp: '#ffd34a', accent: '#ff8a1f', lava: '#ff7a1f', rock: '#3a2a2a', dark: '#1f2028', moat: '#ffa860', rubble: '#5f6470', floor: '#4f4a4c' },
    air0: ['#2f2a5a', '#ff9f5f', '#ffcf9a', '#d9835a', 0.0011, 0.7, [0.6, 0.6, 0.4], 1.1, 2], air: EMBER,
    land: { form: 'plain', k: 1.4, near: 330, far: 760, type: 27, detail: 2, em: 0.7, seed: 4, moat: [262, 276, 2, 1] },
    floor: [260, 0, -40],
    plan: 'cross', cross: true, road: ['strip', 17],
    kinds: {
      house: { w: [13, 17], h: [12, 16], make(q, w, h, r) { q.box('wall2', 0, 0.8, 0, w * 0.98, 1.6, w * 0.98); q.box('wall', 0, h * 0.4, 0, w * 0.84, h * 0.7, w * 0.78); q.cyl(r() < 0.5 ? 'roof' : 'roof2', 0, h * 0.74, 0, w * 0.8, w * 0.92, h * 0.62, { r: [PI / 2, 0, PI / 2] }); for (const x of [-0.4, 0, 0.4]) q.box('wall2', x * w * 0.9, h * 0.44, w * 0.4, 1.1, h * 0.78, 0.9); for (let i = 0; i < 6; i++) q.tiny('roof2', (i - 2.5) * w * 0.14, h * 0.72, w * 0.4, 0.7, 0.7, 0.7); S.door(q, 'dark', w * 0.2, h * 0.4, w * 0.4, 'roof2'); q.two(s => q.cyl('lamp', s * w * 0.27, h * 0.48, w * 0.4, 2.6, 0.5, 2.6, { r: [PI / 2, 0, 0], g: 1, em: 0.8 })); } },
      tall: { w: [14, 16], h: [36, 46], hp: 200, make(q, w, h, r, sf) { S.posts(q, 'wall2', w * 0.66, w * 0.66, 0, h * 0.62, 1.4); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) q.box('curb', 0, h * (0.12 + i * 0.2), s * w * 0.33, 0.6, w * 0.86, 0.6, { r: [0, 0, i % 2 ? 0.86 : -0.86] }); q.cyl('wall', 0, h * 0.74, 0, w * 0.92, h * 0.26, w * 0.92); q.cone('roof', 0, h * 0.93, 0, w * 1.0, h * 0.13, w * 1.0); for (const y of [0.64, 0.74, 0.84]) q.cyl('roof2', 0, h * y, 0, w * 0.95, 0.7, w * 0.95); q.around(6, w * 0.46, (x, z, a) => q.box('lamp', x, h * 0.74, z, 1.6, 3.4, 0.5, { r: [0, a, 0], g: 1, em: 0.8 })); q.cyl('wall2', 0, h * 0.3, 0, w * 0.2, h * 0.6, w * 0.2); }, falls: { wait: 0.4, at: 0.3, emit: [46, 'lava', 36, 1.8], wave: 'lava', burst: [46, 80], boom: 2, ruler: true } },
      small: { w: [8, 10], h: [9, 12], empty: true, make(q, w, h, r) { q.cyl('wall2', 0, h * 0.4, 0, w * 0.6, h * 0.8, w * 0.6); q.dome('roof2', 0, h * 0.8, 0, w * 0.6, h * 0.34, w * 0.6); q.tor('dark', 0, h * 0.36, 0, w * 0.46, 2, w * 0.46); q.lcyl('wall', w * 0.36, h * 0.5, 0, 1, h, 1); q.cyl('lamp', 0, h * 0.5, w * 0.3, 1.8, 0.4, 1.8, { r: [PI / 2, 0, 0], g: 1, em: 0.8 }); }, falls: { emit: [26, 'accent', 26, 1.4], burst: [28, 50], wave: 'accent', boom: 1.2 } },
    },
    lamp: { step: 30, make(q) { q.box('curb', 0, 3.4, 0, 0.8, 6.8, 0.8); q.lcyl('curb', 0, 7, 0, 2.4, 0.8, 2.4); q.lcone('#ffd9a6', 0, 8.8, 0, 1.8, 3, 1.8, { em: 0.35, t: 29, s: 3.7 }); } },
    props: { n: 24, radius: 1.8, make(q, r, i) { if (i % 2) { q.cyl('roof', 0, 1.4, 0, 2.2, 2.8, 2.2); q.ltor('dark', 0, 0.8, 0, 1.6, 1.4, 1.6); q.ltor('dark', 0, 2, 0, 1.6, 1.4, 1.6); } else { q.box('wall2', 0, 0.9, 0, 2.6, 0.9, 1.4); q.box('wall2', 0, 0.5, 0, 1.4, 1, 1); q.box('wall', 0, 1.6, 0, 3, 0.7, 1.4); } } },
    deco: { n: 24, make(q, r) { q.box('curb', 0, 0.3, 0, 7, 0.5, 5); q.box('lava', 0, 0.36, 0, 5.8, 0.5, 3.8, { em: 0.6, t: 1 }); for (let i = -2; i <= 2; i++) q.box('curb', i * 1.3, 0.66, 0, 0.3, 0.3, 4.4); } },
    far: { n: 80, from: 340, make(q, r, i) { if (i % 3 === 0) cone(q, 60 + r() * 100); else { const h = 16 + r() * 50; q.hex('rock', 0, h * 0.34, 0, h * 0.6, h, h * 0.5, { r: [(r() - 0.5) * 0.24, 0, (r() - 0.5) * 0.24] }); } } },
    folk: { frame: 'coat', w: 1.06, top: 1.0, voice: 'hollow', run: 5.6, cap: '#4a2014', base: { dark: '#2a2a32', skin: '#8a6a4a', glass: '#ffd34a' },
      pals: [{ cloth: '#8a5a34', trim: '#3a3a44', mask: '#5f6470' }, { cloth: '#6a4a3a', trim: '#b8892f', mask: '#8a3a2a' }, { cloth: '#9a7a4a', trim: '#2f323b', mask: '#4a5a6a' }, { cloth: '#5f6470', trim: '#ff8a1f', mask: '#b8892f' }],
      head: [['sph', 'dark', 0, 0.4, -0.08, 0.84, 0.86, 0.8], ['box', 'mask', 0, 0.42, 0.2, 0.8, 0.9, 0.44], ['box', 'mask', 0, 0.04, 0.24, 0.56, 0.26, 0.4], ['box', 'glass', 0, 0.54, 0.44, 0.54, 0.24, 0.06, { em: 0.9 }], ['box', 'dark', 0, 0.54, 0.45, 0.62, 0.05, 0.07, { l: 1 }], ['cyl', 'dark', 0.4, 0.5, 0.02, 0.2, 0.1, 0.2, { r: [0, 0, PI / 2], l: 1 }], ['cyl', 'dark', -0.4, 0.5, 0.02, 0.2, 0.1, 0.2, { r: [0, 0, PI / 2], l: 1 }], ['box', 'dark', 0, 0.16, 0.44, 0.34, 0.07, 0.05, { m: 3 }]] },
    king: { y: 25, scale: 12, trophy: 0.96, rest: -0.4, hp: 540, pal: { mask: '#494e5a', cloth: '#6a2a22', trim: '#b8892f', skin: '#494e5a' },
      head(q) { for (let i = 0; i < 8; i++) q.sph('trim', ((i % 4) - 1.5) * 0.2, i < 4 ? 0.8 : 0.0, 0.43, 0.07, 0.07, 0.05); q.box('mask', 0, 0.94, 0.02, 0.9, 0.16, 0.8); for (let i = -2; i <= 2; i++) q.box('mask', i * 0.19, 1.2 - Math.abs(i) * 0.05, 0.1, 0.13, 0.5 - Math.abs(i) * 0.1, 0.13); q.two(s => { q.cone('mask', s * 0.56, 0.86, 0, 0.24, 0.8, 0.24, { r: [0, 0, -s * 0.8] }); q.cyl('lava', s * 0.3, 0.12, 0.44, 0.05, 0.36, 0.05, { em: 1, t: 1, r: [0, 0, s * 0.1] }); }); for (let i = -2; i <= 2; i++) q.box('dark', i * 0.08, 0.14, 0.46, 0.035, 0.2, 0.05); },
      seat(q, p) { q.box('curb', 0, 2, 0, 40, 4, 34); q.box('wall2', 0, 5, 0, 32, 2, 27); S.back(q.at(0, 3, 0), 'wall2', 'roof', 26, 36, -9); q.two(s => { q.cyl('wall2', s * 17, 24, -8, 5, 44, 5); q.cyl('roof2', s * 17, 47, -8, 6.6, 2, 6.6); q.cone('#ffd9a6', s * 17, 53, -8, 5, 10, 5, { em: 0.35, t: 29, s: 3.7 }); for (let i = 0; i < 5; i++) q.tor('dark', s * 13, 38 - i * 3.6, -5, 2.2, 5, 1.4, { r: [i % 2 ? PI / 2 : 0, 0, PI / 2] }); }); S.sit(p.at(0, 4.6, 0), 'cloth', 'trim', 'skin', 1.08); p.two(s => p.sph('wall2', s * 9, 23, -0.4, 8, 6, 8)); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/lava2.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const EMBER = ['#ff9a3a', 150, 0.4, -70, 1];
  const cone = (q, h, c = 'rock', hot = 'lava') => { q.cone(c, 0, h * 0.44 - 6, 0, h * 1.7, h + 12, h * 1.7); q.cyl(c, 0, h * 0.84, 0, h * 0.42, h * 0.14, h * 0.42); q.cyl(hot, 0, h * 0.915, 0, h * 0.3, 0.8, h * 0.3, { em: 0.9, t: 1 }); };

  /* ---------- p0169 · basalt columns, and the people cut from them ---------- */
  settle('p0169', {
    pal: { ground: '#4f4650', wall: '#5a5560', wall2: '#474350', roof: '#6d6874', road: '#6a636e', curb: '#3a3540', plaza: '#706973', lamp: '#ff9a3a', accent: '#ff6a2a', lava: '#ff7a22', rock: '#3d3844', dark: '#241f2a', moat: '#ffa050', moss: '#7f8f3a', rubble: '#5a5560' },
    air0: ['#4f6fc0', '#ffc8a8', '#ffe8d8', '#dcae9a', 0.0011, 0.78, [0.7, 0.56, 0.36], 1.34, 2], air: EMBER,
    land: { form: 'mesas', k: 0.8, near: 320, far: 640, moat: [270, 296, 2, 1] },
    plan: 'clusters', road: ['hexes', 14],
    kinds: {
      house: { w: [13, 17], h: [12, 18], make(q, w, h, r) { q.around(6, w * 0.3, (x, z, a, i) => { const k = 0.6 + r() * 0.4; q.hex(i % 2 ? 'wall' : 'wall2', x, h * 0.42 * k, z, w * 0.34, h * 0.84 * k, w * 0.34); q.hex('roof', x, h * 0.84 * k + 0.2, z, w * 0.3, 0.6, w * 0.3); if (i === 3) q.lsph('moss', x, h * 0.86 * k, z, w * 0.24, 1.4, w * 0.24); }, 0.52); q.hex('wall', 0, h * 0.46, 0, w * 0.36, h * 0.92, w * 0.36); q.box('accent', 0, h * 0.2, w * 0.4, w * 0.22, h * 0.4, w * 0.16, { em: 0.6, g: 1 }); q.box('dark', 0, h * 0.41, w * 0.42, w * 0.34, 1, w * 0.2); q.two(s => q.box('lava', s * w * 0.15, h * 0.3, w * 0.33, 0.5, h * 0.5, 0.5, { em: 0.9, t: 1 })); } },
      tall: { w: [14, 16], h: [34, 46], hp: 210, make(q, w, h, r) { for (let i = 0; i < 8; i++) { const a = i * 2.4, R = i ? w * (0.14 + i * 0.032) : 0, k = 1 - i * 0.1; q.hex(i % 2 ? 'wall' : 'wall2', Math.sin(a) * R, h * k * 0.5, Math.cos(a) * R, w * 0.32, h * k, w * 0.32); q.hex(i % 3 ? 'roof' : 'moss', Math.sin(a) * R, h * k + 0.2, Math.cos(a) * R, w * 0.28, 0.6, w * 0.28); } for (let i = 0; i < 3; i++) q.box('lava', Math.sin(i * 2.1) * w * 0.4, h * 0.26, Math.cos(i * 2.1) * w * 0.4, 0.6, h * 0.5, 0.6, { em: 0.9, t: 1 }); q.box('accent', 0, h * 0.1, w * 0.46, w * 0.2, h * 0.16, 1, { em: 0.7, g: 1 }); } },
      small: { w: [7, 9], h: [6, 9], empty: true, make(q, w, h, r) { for (let i = 0; i < 4; i++) { const a = i * 1.57; q.hex(i % 2 ? 'wall' : 'roof', Math.sin(a) * w * 0.22, h * (0.2 + i * 0.09), Math.cos(a) * w * 0.22, w * 0.36, h * (0.4 + i * 0.18), w * 0.36); } q.lcone('#ffd9a6', 0, h * 0.7, 0, w * 0.2, h * 0.5, w * 0.2, { em: 0.35, t: 29, s: 3.7 }); } },
    },
    lamp: { step: 26, make(q) { q.hex('wall2', 0, 1.4, 0, 1.8, 2.8, 1.8); q.hex('wall', 0.8, 0.9, 0.6, 1.4, 1.8, 1.4); q.lsph('lava', 0, 3.6, 0, 1.6, 1.8, 1.6, { em: 1, t: 1 }); } },
    props: { n: 24, radius: 1.8, make(q, r, i) { q.hex(i % 2 ? 'wall' : 'wall2', 0, 1.2, 0, 2.2, 2.4, 2.2, { r: [0, r(), i % 3 ? 0 : 1.2] }); if (i % 3 === 0) q.box('lava', 0, 1.2, 1.1, 0.3, 1.8, 0.2, { em: 1, t: 1 }); } },
    deco: { n: 44, make(q, r, i) { for (let k = 0; k < 4; k++) { const a = k * 1.6, h = 1 + r() * 4; q.hex(k % 2 ? 'wall2' : 'rock', Math.sin(a) * 1.7, h / 2, Math.cos(a) * 1.7, 2, h, 2); } } },
    far: { n: 90, from: 330, make(q, r, i) { const h = 26 + r() * 70; if (i % 6 === 0) cone(q, h * 1.6); else for (let k = 0; k < 5; k++) { const a = k * 1.3; q.hex(k % 2 ? 'wall2' : 'rock', Math.sin(a) * h * 0.13, h * (0.5 - k * 0.07) - 3, Math.cos(a) * h * 0.13, h * 0.17, h * (1 - k * 0.14), h * 0.17); } } },
    folk: { frame: 'stout', w: 1.08, h: 1.06, top: 1.05, voice: 'grunt', run: 5, blood: '#c4481a', cap: '#3a2f38', base: { pants: '#3f3a46', dark: '#2a2630', hot: '#ff8a2f', mouth: '#ffb04a' },
      pals: [{ skin: '#6a6472', cloth: '#5a5560', trim: '#7f8f3a' }, { skin: '#57525e', cloth: '#6d6874', trim: '#a8433a' }, { skin: '#7a6f74', cloth: '#625c68', trim: '#4f7f8a' }, { skin: '#4f4a56', cloth: '#57525e', trim: '#c98f3a' }],
      head: [['hex', 'skin', 0, 0.38, 0, 0.88, 0.8, 0.82], ['hex', 'cloth', 0, 0.86, 0, 0.7, 0.26, 0.66], ['hex', 'cloth', 0.34, 0.68, -0.1, 0.34, 0.6, 0.34, { l: 1 }], ['box', 'cloth', 0, 0.62, 0.36, 0.76, 0.16, 0.2], ['tiny', 'hot', 0.2, 0.46, 0.4, 0.16, 0.14, 0.08, { em: 1 }], ['tiny', 'hot', -0.2, 0.46, 0.4, 0.16, 0.14, 0.08, { em: 1 }], ['box', 'mouth', 0, 0.16, 0.4, 0.36, 0.07, 0.06, { m: 3.4, em: 0.9 }]],
      torso: [['box', 'hot', 0.16, 0.6, 0.58, 0.05, 0.7, 0.05, { r: [-0.1, 0, 0.4], em: 1, l: 1 }], ['box', 'hot', -0.2, 0.4, 0.6, 0.05, 0.4, 0.05, { r: [0, 0, -0.6], em: 1, l: 1 }]] },
    king: { y: 26, scale: 12, trophy: 0.9, rest: -0.4, hp: 560, pal: { skin: '#57525e', cloth: '#474350', trim: '#ff7a22' }, room: 21,
      head(q) { for (let i = -3; i <= 3; i++) q.hex(i % 2 ? 'wall' : 'roof', i * 0.17, 1.12 + (3 - Math.abs(i)) * 0.09, -0.06 + (i % 2) * 0.1, 0.2, 0.6 + (3 - Math.abs(i)) * 0.2, 0.2); q.two(s => { q.box('lava', s * 0.32, 0.26, 0.38, 0.04, 0.4, 0.04, { em: 1, t: 1, r: [0, 0, s * 0.3] }); q.box('skin', s * 0.21, 0.63, 0.43, 0.32, 0.13, 0.14, { r: [0, 0, -s * 0.28] }); q.hex('cloth', s * 0.28, -0.06, 0.26, 0.24, 0.4, 0.24); }); q.hex('cloth', 0, -0.16, 0.32, 0.3, 0.5, 0.26); q.hex('skin', 0, 0.36, 0.44, 0.17, 0.3, 0.17); },
      seat(q, p) { for (let i = 0; i < 24; i++) { const a = PI + (i % 12 - 5.5) * 0.36, R = 13 + (i > 11 ? 5 : 0), h = 18 + Math.cos((i % 12 - 5.5) * 0.5) * 24 - (i > 11 ? 10 : 0); q.hex(i % 2 ? 'wall' : 'wall2', Math.sin(a) * R, h / 2, Math.cos(a) * R * 0.9, 6.4, h + (i % 2) * 0.8, 6.4); } q.hex('rock', 0, 2, 0, 34, 4, 34); q.around(5, 15.4, (x, z) => q.box('lava', x, 4.1, z, 4, 0.4, 1.4, { em: 0.9, t: 1 }), 0.6); S.sit(p.at(0, 4.6, 0), 'cloth', 'trim', 'skin', 1.1); p.two(s => p.hex('wall', s * 8.6, 23, 0, 7, 8, 7)); } },
  });

  /* ---------- p0197 · a glassworks ---------- */
  settle('p0197', {
    pal: { ground: '#8a5a48', wall: '#c98a5a', wall2: '#a86a42', glass: '#ffa24a', glass2: '#4ac0c8', glass3: '#e05a8a', roof: '#ff7a3a', wood: '#5a3a2a', road: '#a87a5c', curb: '#6f4636', plaza: '#b08462', lamp: '#ffe08a', accent: '#ffc83a', lava: '#ff7a1f', rock: '#54362e', dark: '#2a1a1a', rubble: '#c98a5a' },
    air0: ['#3f8fc8', '#ffdcb0', '#fff4e0', '#ecc8a0', 0.001, 0.78, [-0.6, 0.6, 0.46], 1.32, 2],
    land: { form: 'crags', k: 0.55, near: 280, far: 640 },
    plan: 'scatter', road: ['stones', 14],
    kinds: {
      house: { w: [13, 17], h: [16, 21], make(q, w, h, r) { const g = ['glass', 'glass2', 'glass3'][Math.floor(r() * 3)]; q.cyl('wall', 0, h * 0.2, 0, w * 0.8, h * 0.4, w * 0.8); q.cyl('wall2', 0, 0.7, 0, w * 0.88, 1.4, w * 0.88); q.cyl('accent', 0, h * 0.41, 0, w * 0.74, h * 0.05, w * 0.74); q.sph(g, 0, h * 0.68, 0, w * 0.86, h * 0.6, w * 0.86, { a: 0.58, em: 0.22 }); q.sph('lamp', 0, h * 0.62, 0, w * 0.3, h * 0.2, w * 0.3, { g: 1, em: 0.8 }); q.cyl(g, 0, h * 0.98, 0, w * 0.18, h * 0.16, w * 0.18, { a: 0.7, em: 0.2 }); q.tor('accent', 0, h * 1.05, 0, w * 0.16, w * 0.24, w * 0.16); S.door(q, 'wood', w * 0.2, h * 0.3, w * 0.4, 'accent'); }, falls: { wait: 0.05, note: [[2100, 0.5, 0.12, 0, 0.8], [2700, 0.4, 0.09, 0.05, 0.8], [1700, 0.5, 0.08, 0.1, 0.8]], emit: [34, 'glass', 28, 1.5], noise: [0.5, 0.2, 5200, 'highpass', 2400] } },
      tall: { w: [12, 14], h: [38, 50], hp: 90, make(q, w, h, r) { const gs = ['glass', 'glass2', 'glass3'], k = Math.floor(r() * 3); q.lcyl('dark', 0, h * 0.5, 0, 1.2, h, 1.2); q.cyl('wall2', 0, 1.4, 0, w * 0.8, 2.8, w * 0.8); for (let i = 0; i < 5; i++) { const f = 1 - i * 0.15, y = h * (0.14 + i * 0.185); q.sph(gs[(k + i) % 3], 0, y, 0, w * 0.92 * f, h * 0.19, w * 0.92 * f, { a: 0.56, em: 0.24 }); q.cyl('accent', 0, y + h * 0.095, 0, w * 0.3 * f, 0.8, w * 0.3 * f); if (i % 2 === 0) q.lsph('lamp', 0, y, 0, 3 * f, 3 * f, 3 * f, { g: 1, em: 1 }); } q.cone('accent', 0, h * 1.0, 0, 1.6, h * 0.1, 1.6); }, falls: { wait: 0.05, note: [[1500, 0.7, 0.14, 0, 0.8], [2250, 0.6, 0.1, 0.07, 0.8], [3000, 0.5, 0.08, 0.13, 0.8]], emit: [54, 'glass2', 34, 1.8], noise: [0.7, 0.26, 5200, 'highpass', 2000] } },
      small: { w: [9, 11], h: [9, 12], empty: true, make(q, w, h, r) { q.dome('wall2', 0, 0, 0, w * 0.9, h * 1.1, w * 0.9); q.box('lava', 0, h * 0.2, w * 0.38, w * 0.34, h * 0.26, 1.6, { em: 1, t: 1 }); q.cyl('wall', 0, h * 0.7, 0, w * 0.24, h * 0.6, w * 0.24); q.lcyl('dark', w * 0.2, h * 0.26, w * 0.62, 0.3, w * 0.6, 0.3, { r: [PI / 2, 0, 0.1] }); q.lsph('glass', w * 0.2, h * 0.26, w * 0.96, 2.2, 2.2, 2.2, { em: 0.7 }); }, falls: { emit: [30, 'lava', 28, 1.6], burst: [28, 56], wave: 'lava', boom: 1.3 } },
    },
    lamp: { step: 24, make(q, r) { q.lcyl('dark', 0, 3, 0, 0.4, 6, 0.4); q.lsph(['glass', 'glass2', 'glass3'][Math.floor(r() * 3)], 0, 6.8, 0, 2.2, 2.4, 2.2, { em: 0.6 }); q.lcyl('accent', 0, 5.6, 0, 1.2, 0.3, 1.2); } },
    props: { n: 30, radius: 1.6, make(q, r, i) { const g = ['glass', 'glass2', 'glass3'][i % 3]; q.lsph(g, 0, 1, 0, 1.9, 1.9, 1.9, { em: 0.25 }); q.lcyl(g, 0, 2.3, 0, 0.6, 1.4, 0.6, { em: 0.25 }); q.lcyl(g, 0, 3, 0, 1, 0.24, 1, { em: 0.25 }); } },
    deco: { n: 34, make(q, r, i) { for (let k = 0; k < 4; k++) { const h = 3 + r() * 5; q.lcyl('dark', (k - 1.5) * 1.6, h / 2, (r() - 0.5) * 2, 0.2, h, 0.2); q.fru(['glass', 'glass2', 'glass3'][(i + k) % 3], (k - 1.5) * 1.6, h, 0, 1.7, 1.2, 1.7, { r: [PI, 0, 0], em: 0.4 }); } } },
    far: { n: 90, from: 310, make(q, r, i) { const h = 24 + r() * 50; if (i % 5 === 0) cone(q, h * 1.7); else { q.hex('rock', 0, h * 0.3, 0, h * 0.5, h * 0.8, h * 0.44, { r: [(r() - 0.5) * 0.2, 0, 0.1] }); q.sph(['glass', 'glass2', 'glass3'][i % 3], h * 0.4, h * 0.14, 0, h * 0.4, h * 0.4, h * 0.4, { em: 0.2 }); } } },
    folk: { frame: 'robe', w: 0.96, top: 1.15, voice: 'glassy', cap: '#6a2a1a', base: { dark: '#3a2a26' },
      pals: [{ skin: '#c98a62', cloth: '#7a4a3a', trim: '#ffc83a', g: '#ffa24a' }, { skin: '#a86a48', cloth: '#2f7f8a', trim: '#ffe0b0', g: '#7fe0e6' }, { skin: '#d9a27a', cloth: '#a8436a', trim: '#ffc83a', g: '#ff9ac0' }, { skin: '#8a5a40', cloth: '#d9c0a0', trim: '#c4502a', g: '#d8f0a0' }],
      head: [['sph', 'g', 0, 0.5, 0, 1.08, 1.06, 1.06, { em: 0.3 }], ['cyl', 'trim', 0, 0.0, 0, 0.66, 0.14, 0.66], ['cyl', 'g', 0, 1.08, 0, 0.2, 0.3, 0.2, { em: 0.3 }], ['tor', 'trim', 0, 1.22, 0, 0.2, 0.4, 0.2, { l: 1 }], ['tiny', 'eye', 0.2, 0.56, 0.48, 0.13, 0.2, 0.08], ['tiny', 'eye', -0.2, 0.56, 0.48, 0.13, 0.2, 0.08], ['tiny', 'mouth', 0, 0.3, 0.48, 0.2, 0.09, 0.08, { m: 3.4 }], ['sph', '#ffffff', -0.3, 0.8, 0.28, 0.16, 0.2, 0.1, { em: 0.6, l: 1 }]] },
    king: { y: 24, scale: 11.5, trophy: 0.86, rest: -0.4, pal: { g: '#ff8a3a', cloth: '#a8436a', trim: '#ffc83a', skin: '#c98a62' },
      head(q) { for (let i = 0; i < 7; i++) { const a = i * TAU / 7; q.cyl('g', Math.sin(a) * 0.3, 1.14, Math.cos(a) * 0.3, 0.06, 0.5, 0.06, { r: [Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4], em: 0.4 }); q.sph(['glass2', 'glass3', 'accent'][i % 3], Math.sin(a) * 0.42, 1.44, Math.cos(a) * 0.42, 0.22, 0.24, 0.22, { em: 0.45 }); } q.two(s => { q.cone('g', s * 0.24, 0.24, 0.5, 0.12, 0.44, 0.12, { r: [0, 0, -s * 1.9], em: 0.4 }); q.tor('trim', s * 0.2, 0.56, 0.5, 0.2, 0.4, 0.22, { r: [PI / 2, 0, 0] }); q.sph('#ffffff', s * 0.17, 0.6, 0.54, 0.045, 0.06, 0.03, { em: 0.8 }); }); q.cyl('dark', 0, 0.28, 0.8, 0.05, 0.7, 0.05, { r: [PI / 2, 0, 0] }); q.sph('lava', 0, 0.28, 1.24, 0.34, 0.34, 0.34, { em: 0.9 }); },
      seat(q, p) { S.dais(q, 'cyl', 'wall2', 'wall', 18, 4); q.at(0, 0, -11).dome('wall2', 0, 0, 0, 34, 44, 20); q.box('lava', 0, 13, -4, 14, 16, 5, { em: 1, t: 1 }); q.box('accent', 0, 22, -3.4, 18, 2, 5); q.cyl('wall', 0, 28, -11, 7, 24, 7); q.two(s => { const g = s > 0 ? 'glass2' : 'glass3'; q.sph(g, s * 17, 11, 7, 9, 10, 9, { a: 0.6, em: 0.3 }); q.cyl(g, s * 17, 18, 7, 2.6, 7, 2.6, { a: 0.7, em: 0.3 }); q.cyl('accent', s * 17, 5, 7, 6, 2, 6); }); S.sit(p.at(0, 4, 0), 'cloth', 'trim', 'skin', 0.9); } },
  });

  /* ---------- p0269 · bowls of fire that must not go out ---------- */
  settle('p0269', {
    pal: { ground: '#9a4f3a', wall: '#e0c8a8', wall2: '#c4a684', roof: '#b83a2a', wood: '#5a2f28', road: '#d0b492', curb: '#8a3f30', plaza: '#dcc2a0', lamp: '#ffd84a', accent: '#ffb01f', lava: '#ff8a1f', rock: '#6a342a', dark: '#30181a', moat: '#ff9a4a', rubble: '#c4a684' },
    air0: ['#5a4fb0', '#ffb07a', '#ffdcb4', '#e89c72', 0.001, 0.76, [0.86, 0.44, 0.26], 1.3, 2], air: EMBER,
    sky: [[-1300, 500, -2300, 300, '#ffd09a', 0]],
    land: { form: 'dunes', k: 1.0, near: 310, far: 640, moat: [43, 56, 2, 1], moatAt: [0, -150] },
    plan: 'rings', road: ['slabs', 16], court: 40, clear: 62,
    kinds: {
      house: { w: [12, 15], h: [13, 17], make(q, w, h, r) { q.box('wall2', 0, 1, 0, w * 0.98, 2, w * 0.9); q.box('wall', 0, h * 0.42, 0, w * 0.76, h * 0.62, w * 0.66); q.two(s => q.two(t => q.lcyl('roof', s * w * 0.4, h * 0.42, t * w * 0.36, w * 0.1, h * 0.62, w * 0.1))); q.box('wall2', 0, h * 0.76, 0, w, h * 0.09, w * 0.92); q.fru('roof', 0, h * 0.88, 0, w * 0.96, h * 0.16, w * 0.88); q.cyl('accent', 0, h * 0.99, 0, w * 0.34, h * 0.07, w * 0.34); q.lcone('#ffd9a6', 0, h * 1.08, 0, w * 0.24, h * 0.24, w * 0.24, { em: 0.35, t: 29, s: 3.7 }); S.door(q, 'dark', w * 0.22, h * 0.44, w * 0.34, 'accent'); q.two(s => q.box('lamp', s * w * 0.24, h * 0.46, w * 0.335, 1.4, 2.6, 0.3, { g: 1, em: 0.7 })); } },
      tall: { w: [13, 15], h: [36, 48], hp: 170, make(q, w, h, r) { q.cyl('wall2', 0, 1.4, 0, w * 0.96, 2.8, w * 0.96); q.tap('wall', 0, h * 0.4, 0, w * 0.42, h * 0.74, w * 0.42); for (const y of [0.16, 0.36, 0.56]) q.cyl(y === 0.36 ? 'accent' : 'roof', 0, h * y, 0, w * (0.47 - y * 0.08), h * 0.028, w * (0.47 - y * 0.08)); q.fru('roof', 0, h * 0.82, 0, w * 0.98, h * 0.12, w * 0.98, { r: [PI, 0, 0] }); q.tor('accent', 0, h * 0.875, 0, w * 0.68, w * 0.5, w * 0.68); q.cone('#ffd9a6', 0, h * 0.97, 0, w * 0.6, h * 0.24, w * 0.6, { em: 0.35, t: 29, s: 3.7 }); q.cone('#ffd9a6', 0, h * 0.96, w * 0.06, w * 0.34, h * 0.17, w * 0.34, { em: 0.35, t: 29, s: 3.7 }); }, falls: { wait: 0.6, at: 0.1, emit: [50, 'lava', 34, 2], wave: 'lava', burst: [36, 60], boom: 1.4 } },
      small: { w: [7, 9], h: [7, 9], empty: true, make(q, w, h) { q.cyl('wall2', 0, h * 0.18, 0, w * 0.5, h * 0.36, w * 0.5); q.fru('roof', 0, h * 0.44, 0, w * 0.9, h * 0.24, w * 0.9, { r: [PI, 0, 0] }); q.lcone('#ffd9a6', 0, h * 0.78, 0, w * 0.5, h * 0.56, w * 0.5, { em: 0.35, t: 29, s: 3.7 }); q.lcone('#ffd9a6', 0, h * 0.72, 0.3, w * 0.26, h * 0.4, w * 0.26, { em: 0.35, t: 29, s: 3.7 }); }, falls: { emit: [24, 'lava', 24, 1.4], wave: 'lava', burst: [18, 26] } },
    },
    lamp: { step: 23, make(q) { q.box('wall2', 0, 1.6, 0, 1.6, 3.2, 1.6); q.lcyl('roof', 0, 3.6, 0, 2.4, 0.9, 2.4); q.lcone('#ffd9a6', 0, 5.3, 0, 1.8, 3, 1.8, { em: 0.35, t: 29, s: 3.7 }); } },
    props: { n: 22, radius: 1.6, make(q, r, i) { if (i % 2) { q.fru('accent', 0, 0.9, 0, 2, 1.4, 2, { r: [PI, 0, 0] }); q.lcone('#ffd9a6', 0, 2.2, 0, 1.3, 2, 1.3, { em: 0.35, t: 29, s: 3.7 }); } else for (let k = 0; k < 3; k++) q.lcyl('wood', (k - 1) * 0.7, 0.6, 0, 0.6, 3, 0.6, { r: [PI / 2, k * 0.3, 0] }); } },
    deco: { n: 24, make(q, r) { q.lcyl('wood', 0, 3.4, 0, 0.3, 6.8, 0.3); q.box('roof', 0.1, 4.4, 0, 1.8, 4, 0.14); q.box('accent', 0.1, 4.8, 0.05, 1, 1, 0.16, { r: [0, 0, PI / 4] }); } },
    far: { n: 70, from: 330, make(q, r, i) { if (i % 3 === 0) cone(q, 60 + r() * 90); else { const h = 24 + r() * 50; q.tap('wall2', 0, h * 0.4 - 2, 0, h * 0.12, h * 0.86, h * 0.12); q.fru('roof', 0, h * 0.86, 0, h * 0.34, h * 0.12, h * 0.34, { r: [PI, 0, 0] }); q.lcone('#ffd9a6', 0, h * 1.04, 0, h * 0.24, h * 0.3, h * 0.24, { em: 0.35, t: 29, s: 3.7 }); } } },
    folk: { frame: 'robe', w: 0.92, top: 1.4, voice: 'wail', cap: '#5a1f14', base: { dark: '#4a2420' },
      pals: [{ skin: '#ffb35a', cloth: '#fff0d0', trim: '#b83a2a', fire: '#ff8a1f', fire2: '#ffd84a' }, { skin: '#ff8f3f', cloth: '#b83a2a', trim: '#ffb01f', fire: '#ff6a1f', fire2: '#ffb83a' }, { skin: '#ffd27a', cloth: '#5a4fa0', trim: '#ffd84a', fire: '#ffa01f', fire2: '#ffe88a' }, { skin: '#ffa24f', cloth: '#ffb01f', trim: '#8a2f2a', fire: '#ff7a2a', fire2: '#ffd84a' }],
      head: [['sph', 'skin', 0, 0.36, 0, 0.68, 0.74, 0.66], ['cone', 'fire', 0, 1.0, -0.04, 0.5, 1.0, 0.46, { em: 0.7 }], ['cone', 'fire', 0.24, 0.8, -0.04, 0.34, 0.74, 0.34, { r: [0, 0, -0.4], em: 0.7 }], ['cone', 'fire', -0.24, 0.8, -0.04, 0.34, 0.74, 0.34, { r: [0, 0, 0.4], em: 0.7 }], ['cone', 'fire2', 0, 0.86, 0.12, 0.28, 0.6, 0.24, { em: 1, l: 1 }], ['tiny', 'eye', 0.16, 0.4, 0.31, 0.12, 0.15, 0.07], ['tiny', 'eye', -0.16, 0.4, 0.31, 0.12, 0.15, 0.07], ['tiny', 'mouth', 0, 0.18, 0.32, 0.18, 0.08, 0.07, { m: 3.6 }]] },
    king: { y: 26, scale: 12, trophy: 0.8, rest: -0.45, pal: { skin: '#ff8a3a', cloth: '#b83a2a', trim: '#ffb01f', fire: '#ff6a1a', fire2: '#ffd84a' },
      head(q) { for (let i = -4; i <= 4; i++) q.cone(i % 2 ? 'fire' : 'fire2', i * 0.13, 1.06 + (4 - Math.abs(i)) * 0.09, -0.14 + (i % 2) * 0.1, 0.26, 0.9 + (4 - Math.abs(i)) * 0.18, 0.24, { r: [0, 0, -i * 0.15], em: 0.8 }); q.tor('trim', 0, 0.62, 0, 0.47, 0.8, 0.46); q.two(s => { q.sph('white', s * 0.16, 0.41, 0.3, 0.2, 0.17, 0.08); q.sph('lava', s * 0.16, 0.41, 0.34, 0.1, 0.12, 0.05, { em: 0.9 }); q.box('dark', s * 0.17, 0.53, 0.31, 0.24, 0.05, 0.07, { r: [0, 0, -s * 0.35] }); }); for (let i = -2; i <= 2; i++) q.cone('fire', i * 0.1, -0.06 - (2 - Math.abs(i)) * 0.07, 0.24, 0.17, 0.5, 0.16, { r: [PI, 0, i * 0.12], em: 0.7 }); q.sph('trim', 0, 0.66, 0.34, 0.13, 0.15, 0.08, { em: 0.4 }); },
      seat(q, p) { q.cyl('wall2', 0, 2, 0, 42, 4, 42); q.fru('roof', 0, 8, 0, 36, 9, 36, { r: [PI, 0, 0] }); q.tor('accent', 0, 12, 0, 25, 14, 25); q.around(11, 14.6, (x, z, a, i) => q.cone(i % 2 ? 'lava' : 'lamp', x, 15 + (i % 3) * 1.6, z, 7, 11 + (i % 3) * 3, 7, { em: 0.9, t: 1 }), 0.29); q.two(s => { q.cyl('wall', s * 22, 14, -10, 4, 28, 4); q.cone('#ffd9a6', s * 22, 34, -10, 7, 13, 7, { em: 0.35, t: 29, s: 3.7 }); q.cyl('roof', s * 22, 28, -10, 8, 2.4, 8); }); S.stand(p.at(0, 5.6, 0), 'cloth', 'trim', 'skin', 0.8); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/lava3.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const EMBER = ['#ff9a3a', 150, 0.4, -70, 1];
  const fire = (q, x, y, z, w, h, s = 3) => q.cone('#ffd9a6', x, y + h / 2, z, w, h, w, { em: 0.35, t: 29, s });
  const cone = (q, h, c = 'rock', hot = 'lava') => { q.cone(c, 0, h * 0.44 - 6, 0, h * 1.7, h + 12, h * 1.7); q.cyl(c, 0, h * 0.84, 0, h * 0.42, h * 0.14, h * 0.42); q.cyl(hot, 0, h * 0.915, 0, h * 0.3, 0.8, h * 0.3, { em: 0.9, t: 1 }); };

  /* ---------- p0358 · a town of drums ---------- */
  const drum = (q, c, x, y, z, R, h, up = true) => { const r = up ? undefined : [PI / 2, 0, 0]; q.cyl(c, x, y, z, R * 2, h, R * 2, { r }); const d = (k, R2, col, t) => up ? q.cyl(col, x, y + k, z, R2 * 2, t, R2 * 2) : q.cyl(col, x, y, z + k, R2 * 2, t, R2 * 2, { r }); d(h / 2, R * 0.94, 'skin2', h * 0.03 + 0.1); d(-h / 2, R * 0.94, 'skin2', h * 0.03 + 0.1); d(h * 0.44, R * 1.05, 'rim', h * 0.08); d(-h * 0.44, R * 1.05, 'rim', h * 0.08); };
  settle('p0358', {
    pal: { ground: '#7a4038', wall: '#c4302a', wall2: '#1f8a7a', rim: '#f0b429', skin2: '#f4e2bc', roof: '#2a2f5f', wood: '#5a2f24', road: '#a86a50', curb: '#5f2f2a', plaza: '#b37458', lamp: '#ffd84a', accent: '#f0b429', lava: '#ff7a1f', rock: '#4f2f2c', dark: '#241a20', moat: '#ffa050', rubble: '#c4302a' },
    air0: ['#2f7fc0', '#ffe0b0', '#fff4de', '#eec69a', 0.001, 0.78, [0.6, 0.66, 0.4], 1.3, 2],
    land: { form: 'swell', k: 1.4, near: 320, far: 640, moat: [268, 288, 2, 1] },
    plan: 'crescent', road: ['checks', 15],
    kinds: {
      house: { w: [12, 16], h: [11, 15], make(q, w, h, r) { const c = ['wall', 'wall2', 'roof'][Math.floor(r() * 3)]; drum(q, c, 0, h * 0.44, 0, w * 0.44, h * 0.84); q.around(8, w * 0.45, (x, z, a, i) => { q.box('rim', x, h * 0.44, z, 0.4, h * 0.66, 0.4, { r: [0, a, i % 2 ? 0.36 : -0.36] }); }); q.tor('rim', 0, h * 0.89, 0, w * 0.34, 3, w * 0.34); q.cone('wood', 0, h * 1.0, 0, w * 0.5, h * 0.2, w * 0.5); S.door(q, 'dark', w * 0.2, h * 0.46, w * 0.445, 'rim'); q.two(s => q.cyl('lamp', Math.sin(s * 0.8) * (w * 0.45 + 0.15), h * 0.5, Math.cos(0.8) * (w * 0.45 + 0.15), 1.8, 0.4, 1.8, { r: [PI / 2, 0, -s * 0.8], g: 1, em: 0.7 })); }, falls: { wait: 0.1, note: [[74, 0.7, 0.5, 0, 0.6], [110, 0.4, 0.3, 0.12, 0.6]], boom: 0.8 } },
      tall: { w: [13, 15], h: [32, 42], hp: 150, make(q, w, h, r) { const cs = ['wall', 'wall2', 'roof'], k = Math.floor(r() * 3); for (let i = 0; i < 4; i++) { const f = 1 - i * 0.18; drum(q, cs[(k + i) % 3], 0, h * (0.12 + i * 0.225), 0, w * 0.46 * f, h * 0.2); q.lsph('lamp', 0, h * (0.12 + i * 0.225), w * 0.46 * f, 1.8, 1.8, 1, { g: 1, em: 0.7 }); } S.flag(q, 'wood', 'accent', 0, h * 0.9, 0, h * 0.18, 4.4); q.sph('rim', 0, h * 0.92, 0, 3, 3, 3); }, falls: { wait: 0.3, note: [[55, 1.1, 0.6, 0, 0.6], [82, 0.7, 0.4, 0.16, 0.6], [110, 0.6, 0.3, 0.3, 0.6]], wave: 'rim', burst: [38, 56], boom: 1.8 } },
      small: { w: [8, 10], h: [8, 10], empty: true, make(q, w, h) { q.two(s => q.box('wood', s * w * 0.3, h * 0.24, 0, 0.8, h * 0.5, w * 0.6, { r: [0, 0, s * 0.2] })); drum(q, 'wall', 0, h * 0.6, 0, w * 0.34, w * 0.6, false); q.two(s => { q.lcyl('wood', s * 1.6, h * 0.6, w * 0.4, 0.4, 3.4, 0.4, { r: [0.9, 0, s * 0.5] }); q.lsph('skin2', s * 0.9, h * 0.68, w * 0.33, 0.9, 0.9, 0.9); }); }, falls: { note: [[130, 0.5, 0.4, 0, 0.6]] } },
    },
    lamp: { step: 25, make(q) { q.lcyl('wall', 0, 1.2, 0, 1.7, 2.4, 1.7); q.lcyl('rim', 0, 2.5, 0, 1.9, 0.3, 1.9); q.lcyl('wood', 0, 4.2, 0, 0.3, 3.4, 0.3); q.lsph('lamp', 0, 6.3, 0, 1.5, 1.7, 1.5, { em: 0.9 }); } },
    props: { n: 28, radius: 1.7, make(q, r, i) { drum(q, ['wall', 'wall2', 'roof'][i % 3], 0, 1.1, 0, 1.2, 1.9); } },
    deco: { n: 30, make(q, r, i) { q.lcyl('wood', 0, 3.6, 0, 0.3, 7.2, 0.3); for (let k = 0; k < 5; k++) q.box(['wall', 'accent', 'wall2'][k % 3], 0.8, 6.6 - k * 1.1, 0, 1.4 - k * 0.2, 0.8, 0.12); } },
    far: { n: 80, from: 335, make(q, r, i) { const h = 26 + r() * 46; if (i % 4 === 0) cone(q, h * 1.8); else if (i % 4 === 1) drum(q, ['wall', 'wall2', 'roof'][i % 3], 0, h * 0.26, 0, h * 0.4, h * 0.56); else q.hex('rock', 0, h * 0.3, 0, h * 0.6, h * 0.9, h * 0.5, { r: [0.1, 0, 0.1] }); } },
    folk: { frame: 'round', w: 0.94, top: 0.95, voice: 'honk', walk: 1.6, run: 6.6, base: { pants: '#5a2f24', skin2: '#f4e2bc', rim: '#f0b429', wood: '#8a4a2c', dark: '#241a20' },
      pals: [{ skin: '#e0483a', cloth: '#2f4a9a', trim: '#f0b429' }, { skin: '#38b09c', cloth: '#d8402f', trim: '#f4e2bc' }, { skin: '#5f8fe0', cloth: '#e08a2a', trim: '#f0b429' }, { skin: '#f4a93a', cloth: '#1f8a7a', trim: '#e0483a' }],
      head: [['cyl', 'skin', 0, 0.34, 0, 0.76, 0.64, 0.76], ['cyl', 'rim', 0, 0.64, 0, 0.84, 0.1, 0.84], ['cyl', 'rim', 0, 0.06, 0, 0.84, 0.1, 0.84], ['cyl', 'skin2', 0, 0.7, 0, 0.74, 0.05, 0.74], ['cyl', 'wood', 0.12, 0.92, 0, 0.07, 0.5, 0.07, { r: [0, 0, -0.45], l: 1 }], ['tiny', 'skin2', 0.23, 1.15, 0, 0.18, 0.18, 0.18, { l: 1 }], ['tiny', 'eye', 0.16, 0.42, 0.36, 0.12, 0.16, 0.07], ['tiny', 'eye', -0.16, 0.42, 0.36, 0.12, 0.16, 0.07], ['sph', 'mouth', 0, 0.22, 0.36, 0.28, 0.1, 0.08, { m: 3 }]],
      torso: [['cyl', 'skin2', 0, 0.62, 0.72, 1.1, 0.1, 1.1, { r: [PI / 2, 0, 0] }], ['tor', 'rim', 0, 0.62, 0.68, 0.84, 1, 0.84, { r: [PI / 2, 0, 0], l: 1 }]],
      hand: [['cyl', 'wood', 0, -0.7, 0.2, 0.06, 0.62, 0.06, { r: [0.8, 0, 0], l: 1 }], ['tiny', 'skin2', 0, -0.92, 0.42, 0.17, 0.17, 0.17, { l: 1 }]] },
    king: { y: 25.5, scale: 11, trophy: 0.84, rest: -0.35, bald: 1, pal: { cloth: '#c4302a', skin: '#2f9a8a', trim: '#f0b429' },
      // a drum for a head: laced shell, a crown of drumsticks, cymbals where the ears would be
      head(q) { q.cyl('skin', 0, 0.36, 0, 0.9, 0.78, 0.9); q.cyl('rim', 0, 0.74, 0, 1.0, 0.12, 1.0); q.cyl('rim', 0, 0, 0, 1.0, 0.12, 1.0); q.cyl('skin2', 0, 0.81, 0, 0.88, 0.05, 0.88); q.around(12, 0.452, (x, z, a, i) => q.box('skin2', x, 0.37, z, 0.035, 0.66, 0.03, { r: [0, a, i % 2 ? 0.34 : -0.34] }), PI / 12); for (let i = -3; i <= 3; i++) { const a = i * 0.27, L = 0.74 - Math.abs(i) * 0.05; q.cyl('wood', Math.sin(a) * L * 0.5 + i * 0.05, 0.8 + Math.cos(a) * L * 0.5, 0, 0.065, L, 0.065, { r: [0, 0, -a] }); q.sph(i % 2 ? 'skin2' : 'wall', Math.sin(a) * L + i * 0.05, 0.8 + Math.cos(a) * L, 0, 0.2, 0.2, 0.2); } S.eyes(q, 0.19, 0.46, 0.41, 0.24, 'eye', { lid: 'skin', slant: 0.22, tip: 0.3 }); q.two(s => { q.box('dark', s * 0.2, 0.64, 0.44, 0.26, 0.07, 0.08, { r: [0, 0, s * 0.24] }); q.cyl('rim', s * 0.53, 0.36, 0, 0.5, 0.05, 0.5, { r: [0, 0, PI / 2] }); q.sph('rim', s * 0.57, 0.36, 0, 0.09, 0.16, 0.16); }); q.sph('mouth', 0, 0.17, 0.44, 0.34, 0.16, 0.09); q.box('#ffffff', 0, 0.22, 0.475, 0.24, 0.05, 0.03); },
      seat(q, p) { drum(q, 'wall2', 0, 4, 0, 19, 8); q.around(10, 19, (x, z, a, i) => q.box('rim', x, 4, z, 0.8, 7, 0.8, { r: [0, a, i % 2 ? 0.4 : -0.4] })); q.two(s => { drum(q.at(s * 19, 16, -11, s * -0.4), 'wall', 0, 0, 0, 9, 9, false); q.box('wood', s * 19, 4.4, -11, 3, 9, 8); fire(q, s * 22, 3, 12, 5, 9); q.cyl('rim', s * 22, 1.6, 12, 5, 3.2, 5); }); drum(p, 'cloth', 0, 15, 0, 9.4, 13, false); p.two(s => { p.cyl('cloth', s * 10.6, 18, 3, 3, 10, 3, { r: [-1.0, 0, s * 0.5] }); p.cyl('wood', s * 10, 20.6, 11, 1, 12, 1, { r: [0.8, 0, s * 0.3] }); p.sph('skin2', s * 8.4, 24.4, 15, 3, 3, 3); p.cyl('skin', s * 5, 10, 5, 4, 5, 4, { r: [PI / 2, 0, 0] }); }); p.cyl('trim', 0, 21.6, 0, 8, 1.6, 7); } },
  });

  /* ---------- p0402 · houses that carry their own roof about ---------- */
  const shellTop = (q, c, c2, x, y, z, w, h, d) => { q.dome(c, x, y, z, w, h * 2, d); q.disc(c2, x, y, z, w * 1.1, h * 0.14, d * 1.1); q.hex(c2, x, y + h * 0.93, z, w * 0.34, h * 0.14, d * 0.34); q.around(5, 0.5, (a, b, t) => q.hex(c2, x + a * w * 0.56, y + h * 0.68, z + b * d * 0.56, w * 0.24, h * 0.12, d * 0.24, { r: [Math.cos(t) * 0.62, 0, -Math.sin(t) * 0.62] })); };
  settle('p0402', {
    pal: { ground: '#6a4f44', wall: '#c9a87a', wall2: '#a8865c', roof: '#4f7f4a', roof2: '#a85a3a', plate: '#7fa85a', plate2: '#d98f4a', wood: '#5a4232', road: '#927260', curb: '#4f3a34', plaza: '#9c7c68', lamp: '#ffd06a', accent: '#ffb01f', lava: '#ff6f1f', rock: '#4a3834', dark: '#26201e', moat: '#ff9a4a', rubble: '#a8865c' },
    air0: ['#3f86c8', '#ffe2bc', '#fff6e4', '#e6c8a4', 0.001, 0.78, [-0.6, 0.62, 0.42], 1.3, 2],
    land: { form: 'hills', k: 0.8, near: 320, far: 660, moat: [266, 282, 2, 1] },
    plan: 'scatter', road: ['hexes', 14],
    kinds: {
      house: { w: [13, 18], h: [11, 15], make(q, w, h, r) { const a = r() < 0.6; q.cyl('wall', 0, h * 0.26, 0, w * 0.8, h * 0.5, w * 0.84); shellTop(q, a ? 'roof' : 'roof2', a ? 'plate' : 'plate2', 0, h * 0.46, 0, w * 0.92, h * 0.56, w * 0.98); q.two(s => q.two(t => { q.cyl('wall2', s * w * 0.38, h * 0.13, t * w * 0.34, w * 0.2, h * 0.28, w * 0.2, { r: [0, 0, s * 0.2] }); })); q.sph('wall', 0, h * 0.42, w * 0.56, w * 0.28, h * 0.28, w * 0.34); q.two(s => q.lsph('dark', s * w * 0.09, h * 0.48, w * 0.68, 0.8, 1, 0.5)); S.door(q, 'wood', w * 0.18, h * 0.32, w * 0.42); q.two(s => q.cyl('lamp', s * w * 0.41, h * 0.3, w * 0.06, 1.8, 0.5, 1.8, { r: [0, 0, PI / 2], g: 1, em: 0.7 })); } },
      tall: { w: [15, 17], h: [28, 38], hp: 190, make(q, w, h, r) { for (let i = 0; i < 4; i++) { const f = 1 - i * 0.2, y = h * (0.03 + i * 0.24), a = i % 2 === 0; q.cyl('wall', 0, y + h * 0.06, 0, w * 0.7 * f, h * 0.13, w * 0.7 * f); q.around(3, w * 0.36 * f, (x, z, t) => q.box('lamp', x, y + h * 0.07, z, 1.4, h * 0.05, 0.4, { r: [0, t, 0], g: 1, em: 0.7 })); shellTop(q, a ? 'roof' : 'roof2', a ? 'plate' : 'plate2', 0, y + h * 0.12, 0, w * 0.96 * f, h * 0.11, w * 0.96 * f); } q.sph('wall', 0, h * 0.97, w * 0.05, w * 0.2, h * 0.09, w * 0.24); } },
      small: { w: [8, 10], h: [5, 7], empty: true, make(q, w, h, r) { shellTop(q, r() < 0.5 ? 'roof' : 'roof2', r() < 0.5 ? 'plate' : 'plate2', 0, h * 0.24, 0, w * 0.86, h * 0.7, w * 0.96); q.two(s => q.two(t => q.sph('wall2', s * w * 0.36, 0.7, t * w * 0.34, w * 0.2, 1.6, w * 0.24))); q.sph('wall2', 0, h * 0.4, w * 0.54, w * 0.22, h * 0.32, w * 0.26); q.lcone('wall2', 0, h * 0.24, -w * 0.52, 0.8, w * 0.24, 0.8, { r: [-PI / 2, 0, 0] }); } },
    },
    lamp: { step: 26, make(q) { q.lcyl('wall2', 0, 1.8, 0, 0.9, 3.6, 0.9); q.lsph('lamp', 0, 4.3, 0, 1.6, 1.4, 1.6, { em: 0.9 }); q.ldome('roof', 0, 4.8, 0, 2.6, 2.2, 2.6); q.hex('plate', 0, 5.9, 0, 0.9, 0.3, 0.9); } },
    props: { n: 26, radius: 1.7, make(q, r, i) { if (i % 2) { q.ldome('roof2', 0, 0.5, 0, 2.8, 2.8, 3); q.ldisc('plate2', 0, 0.5, 0, 3.1, 0.3, 3.3); } else { q.lsph('#e8dcb8', 0, 1.1, 0, 1.7, 2.2, 1.7); q.tiny('plate', 0.5, 1.4, 0.6, 0.5, 0.5, 0.3); } } },
    deco: { n: 34, make(q, r) { for (let i = 0; i < 5; i++) q.fea('#6f9a3f', (r() - 0.5) * 3.4, 1.4, (r() - 0.5) * 3.4, 0.9, 3 + r() * 2, 0.3, { r: [(r() - 0.5) * 0.9, r() * 3, (r() - 0.5) * 0.9] }); } },
    far: { n: 90, from: 330, make(q, r, i) { const h = 24 + r() * 50; if (i % 5 === 0) cone(q, h * 1.8); else if (i % 5 === 1) shellTop(q, 'rock', 'roof', 0, -2, 0, h * 2.2, h * 0.8, h * 2.4); else q.hex('rock', 0, h * 0.3, 0, h * 0.6, h * 0.8, h * 0.5, { r: [0, 0, 0.14] }); } },
    folk: { frame: 'shell', w: 1.0, top: 0.95, voice: 'hollow', walk: 0.9, jog: 1.9, run: 4.6, cap: '#2f4a2c', base: { dark: '#26201e' },
      pals: [{ skin: '#c9b07a', cloth: '#4f7f4a', trim: '#7fa85a' }, { skin: '#a8c07a', cloth: '#a85a3a', trim: '#d98f4a' }, { skin: '#d9a86a', cloth: '#3f6f7f', trim: '#7fb0b8' }, { skin: '#9ab08a', cloth: '#7a5a8a', trim: '#c0a0c8' }],
      head: [['sph', 'skin', 0, 0.34, 0.2, 0.72, 0.62, 0.84], ['sph', 'skin', 0, 0.2, 0.46, 0.5, 0.36, 0.44], ['tiny', 'eye', 0.24, 0.46, 0.46, 0.12, 0.14, 0.1], ['tiny', 'eye', -0.24, 0.46, 0.46, 0.12, 0.14, 0.1], ['sph', 'skin', 0.24, 0.56, 0.42, 0.2, 0.1, 0.18, { l: 1 }], ['sph', 'skin', -0.24, 0.56, 0.42, 0.2, 0.1, 0.18, { l: 1 }], ['box', 'mouth', 0, 0.1, 0.62, 0.34, 0.05, 0.16, { m: 3.6 }]],
      torso: [['hex', 'trim', 0, 0.64, -0.94, 0.5, 0.12, 0.5, { r: [PI / 2, 0, 0], l: 1 }], ['hex', 'trim', 0.46, 0.7, -0.74, 0.36, 0.12, 0.36, { r: [PI / 2, 0, -0.7], l: 1 }], ['hex', 'trim', -0.46, 0.7, -0.74, 0.36, 0.12, 0.36, { r: [PI / 2, 0, 0.7], l: 1 }]] },
    king: { y: 23, scale: 11.5, trophy: 0.98, rest: -0.35, z: 6, pal: { skin: '#b8a06a', cloth: '#4f7f4a', trim: '#d9b04a' }, room: 21,
      head(q) { q.two(s => { for (let k = 0; k < 3; k++) q.box('dark', s * 0.36, 0.34 - k * 0.1, 0.36 - k * 0.04, 0.03, 0.05, 0.3, { r: [0, s * 0.3, 0] }); q.sph('white', s * 0.24, 0.62, 0.5, 0.28, 0.09, 0.12, { r: [0, 0, -s * 0.2] }); q.lsph('#ffffff', s * 0.25, 0.48, 0.52, 0.035, 0.035, 0.03, { em: 0.7 }); q.tor('trim', s * 0.25, 0.45, 0.5, 0.17, 0.3, 0.17, { r: [PI / 2, 0, s * 0.3] }); }); for (let i = -2; i <= 2; i++) q.cone('white', i * 0.1, -0.12 + Math.abs(i) * 0.03, 0.56, 0.13, 0.5 - Math.abs(i) * 0.08, 0.13, { r: [PI, 0, i * 0.1] }); q.hex('trim', 0, 0.68, 0.16, 0.6, 0.12, 0.6); q.around(6, 0.26, (x, z) => q.cone('trim', x, 0.84, z + 0.16, 0.13, 0.26, 0.13)); q.sph('roof', 0, 0.8, 0.16, 0.26, 0.24, 0.26); },
      seat(q, p) { q.hex('wall2', 0, 1.6, 0, 40, 3.2, 40); q.hex('wall', 0, 4, 0, 32, 1.8, 32); shellTop(p, 'cloth', 'trim', 0, 9, -5, 33, 21, 33); p.sph('skin', 0, 8.6, 2, 24, 10, 22); p.two(s => { p.cyl('skin', s * 11, 6, 11, 7, 8, 7); p.sph('skin', s * 11, 4.6, 13.4, 8, 4, 8); }); p.cyl('skin', 0, 17, 7, 7, 13, 7, { r: [0.3, 0, 0] }); q.two(s => { q.cyl('wall2', s * 20, 5, 13, 3, 10, 3); fire(q, s * 20, 10, 13, 5, 8); }); } },
  });

  /* ---------- p0433 · hung from hooks, upside down ---------- */
  settle('p0433', {
    pal: { ground: '#5a3f5f', wall: '#7a5a9a', wall2: '#5f4480', roof: '#c43a6a', roof2: '#e08a3a', wood: '#3f2a34', road: '#7f6086', curb: '#3f2c48', plaza: '#8a6a90', lamp: '#ffb84a', accent: '#ff5f8a', lava: '#ff6a2a', rock: '#3f2c44', dark: '#1f1626', moat: '#ff9a70', rubble: '#5f4480' },
    air0: ['#2f2a7a', '#ff9a90', '#ffc8c0', '#c87a8a', 0.0011, 0.78, [-0.7, 0.56, -0.34], 1.2, 3], air: EMBER,
    sky: [[900, 900, -2300, 420, '#ffe6d8', 0]],
    land: { form: 'crags', k: 1.0, near: 320, far: 640, moat: [270, 290, 2, 1] },
    plan: 'spiral', road: ['planks', 13],
    kinds: {
      house: { w: [12, 15], h: [20, 26], make(q, w, h, r) { const c = ['wall', 'roof', 'roof2', 'wall2'][Math.floor(r() * 4)]; q.box('wood', -w * 0.4, h * 0.48, 0, 1.4, h * 0.96, 1.4); q.box('wood', 0, h * 0.95, 0, w * 0.96, 1.3, 1.3); q.box('wood', -w * 0.24, h * 0.86, 0, 0.8, w * 0.42, 0.8, { r: [0, 0, -0.8] }); q.box('curb', -w * 0.4, 0.8, 0, w * 0.3, 1.6, w * 0.5); q.lcyl('dark', w * 0.12, h * 0.86, 0, 0.3, h * 0.18, 0.3); q.cone('dark', w * 0.12, h * 0.74, 0, w * 0.4, h * 0.1, w * 0.4); q.sph(c, w * 0.12, h * 0.52, 0, w * 0.74, h * 0.44, w * 0.74); q.cone(c, w * 0.12, h * 0.28, 0, w * 0.4, h * 0.22, w * 0.4, { r: [PI, 0, 0] }); q.tor('dark', w * 0.12, h * 0.52, 0, w * 0.52, 2, w * 0.52); q.two(s => q.cyl('lamp', w * 0.12 + s * w * 0.15, h * 0.58, w * 0.35, 2.4, 0.6, 2.8, { r: [PI / 2, 0, 0], g: 1, em: 0.9 })); q.box('dark', w * 0.12, h * 0.42, w * 0.35, w * 0.18, h * 0.1, 0.8); } },
      tall: { w: [14, 16], h: [42, 54], hp: 150, make(q, w, h, r) { q.tap('wood', 0, h * 0.48, 0, 3.4, h * 0.96, 3.4); q.box('curb', 0, 1, 0, w * 0.5, 2, w * 0.5); const cs = ['wall', 'roof', 'roof2', 'wall2']; for (let i = 0; i < 5; i++) { const a = i * 2.4 + r(), y = h * (0.9 - i * 0.13), x = Math.sin(a) * w * 0.36, z = Math.cos(a) * w * 0.36; q.box('wood', x * 0.6, y, z * 0.6, 0.8, 0.8, w * 0.5, { r: [0, a, 0] }); q.lcyl('dark', x, y - 1.8, z, 0.24, 3.4, 0.24); q.sph(cs[i % 4], x, y - 5.6, z, 4.6, 6, 4.6); q.lsph('lamp', x * 1.38, y - 5.2, z * 1.38, 1.5, 1.8, 1.5, { g: 1, em: 0.9 }); } q.sph('roof', 0, h * 0.97, 0, 6, 5, 6); q.two(s => { q.cone('dark', s * 2, h * 1.04, 0, 1.8, 4.4, 1.8, { r: [0, 0, -s * 0.3] }); q.lsph('lamp', s * 1.2, h * 0.98, 2.6, 1.3, 1.5, 0.8, { em: 1 }); }); } },
      small: { w: [8, 10], h: [11, 14], empty: true, make(q, w, h, r) { q.two(s => q.lcyl('wood', s * w * 0.4, h * 0.5, 0, 0.7, h, 0.7, { r: [0, 0, -s * 0.12] })); q.lcyl('wood', 0, h * 0.95, 0, 0.6, w * 0.86, 0.6, { r: [0, 0, PI / 2] }); for (let i = -1; i <= 1; i++) { q.lcyl('dark', i * w * 0.22, h * 0.82, 0, 0.16, h * 0.24, 0.16); q.lcone(['roof', 'wall', 'roof2'][i + 1], i * w * 0.22, h * 0.56, 0, 1.9, h * 0.34, 1.9, { r: [PI, 0, 0] }); } } },
    },
    lamp: { step: 25, make(q) { q.lcyl('wood', 0, 4, 0, 0.4, 8, 0.4); q.box('wood', 0, 7.8, 1, 0.3, 0.3, 2.4); q.lcyl('dark', 0, 7, 1.9, 0.14, 1.6, 0.14); q.lsph('lamp', 0, 5.6, 1.9, 1.3, 1.7, 1.3, { em: 1 }); q.lcone('dark', 0, 4.5, 1.9, 0.7, 1, 0.7, { r: [PI, 0, 0] }); } },
    props: { n: 24, radius: 1.7, make(q, r, i) { if (i % 2) { q.lsph('roof', 0, 1.1, 0, 1.9, 2.1, 1.9); q.fea('#5f9a4a', 0.4, 2.2, 0, 1, 0.5, 0.2); } else { q.lcyl('dark', 0, 0.2, 0, 1.6, 0.4, 1.6); for (let k = 0; k < 6; k++) q.lcyl('dark', Math.sin(k) * 0.7, 1.4, Math.cos(k) * 0.7, 0.1, 2.4, 0.1); q.ldome('dark', 0, 2.5, 0, 1.6, 1.2, 1.6); q.lsph('lamp', 0, 1.2, 0, 0.8, 1, 0.8, { em: 1 }); } } },
    deco: { n: 28, make(q, r) { const h = 6 + r() * 7; q.lcyl('wood', 0, h / 2, 0, 0.7, h, 0.7, { r: [0.1, 0, 0.1] }); for (let k = 0; k < 4; k++) q.lcyl('wood', Math.sin(k * 1.6) * 1.4, h * 0.9, Math.cos(k * 1.6) * 1.4, 0.3, 4, 0.3, { r: [Math.cos(k * 1.6) * 0.9, 0, -Math.sin(k * 1.6) * 0.9] }); } },
    far: { n: 100, from: 330, make(q, r, i) { const h = 34 + r() * 70; if (i % 6 === 0) cone(q, h * 1.4); else if (i % 2) { q.cone('rock', 0, h * 0.44, 0, h * 0.3, h, h * 0.28, { r: [(r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.4] }); } else { q.lcyl('rock', 0, h * 0.4, 0, 3, h * 0.84, 3); q.lcyl('rock', h * 0.12, h * 0.8, 0, 2, h * 0.3, 2, { r: [0, 0, 1.2] }); q.sph('wall2', h * 0.24, h * 0.6, 0, h * 0.12, h * 0.18, h * 0.12); } } },
    folk: { frame: 'ghost', w: 0.82, top: 1.35, voice: 'squeak', run: 7, blood: '#7a2a5a', cap: '#3a1f3f', base: { dark: '#2a1f30', skin: '#9a7aa8' },
      pals: [{ skin: '#a88ab8', cloth: '#4a3560', trim: '#c43a6a' }, { skin: '#8a6a9a', cloth: '#6a2f4f', trim: '#ffb84a' }, { skin: '#c0a0b8', cloth: '#3f4a7a', trim: '#ff5f8a' }, { skin: '#7a5f8a', cloth: '#7a5a9a', trim: '#e08a3a' }],
      head: [['sph', 'skin', 0, 0.36, 0, 0.72, 0.68, 0.68], ['cone', 'skin', 0.4, 0.92, -0.02, 0.5, 0.9, 0.16, { r: [0, 0, -0.42] }], ['cone', 'skin', -0.4, 0.92, -0.02, 0.5, 0.9, 0.16, { r: [0, 0, 0.42] }], ['cone', 'trim', 0.38, 0.86, 0.05, 0.28, 0.64, 0.1, { r: [0, 0, -0.42], l: 1 }], ['cone', 'trim', -0.38, 0.86, 0.05, 0.28, 0.64, 0.1, { r: [0, 0, 0.42], l: 1 }], ['tiny', '#ffe04a', 0.17, 0.42, 0.3, 0.17, 0.18, 0.09, { em: 0.7 }], ['tiny', '#ffe04a', -0.17, 0.42, 0.3, 0.17, 0.18, 0.09, { em: 0.7 }], ['tiny', 'dark', 0, 0.27, 0.35, 0.16, 0.12, 0.08, { l: 1 }], ['tiny', 'mouth', 0, 0.14, 0.32, 0.22, 0.07, 0.07, { m: 3.4 }], ['cone', '#ffffff', 0.08, 0.09, 0.34, 0.05, 0.12, 0.05, { r: [PI, 0, 0], l: 2 }], ['cone', '#ffffff', -0.08, 0.09, 0.34, 0.05, 0.12, 0.05, { r: [PI, 0, 0], l: 2 }]],
      torso: [['fea', 'cloth', 0.8, 0.5, -0.2, 0.9, 1.3, 0.1, { r: [0, 0.3, 0.4], l: 1 }], ['fea', 'cloth', -0.8, 0.5, -0.2, 0.9, 1.3, 0.1, { r: [0, -0.3, -0.4], l: 1 }]] },
    king: { y: 17, scale: 12, trophy: 0.84, rest: -0.35, tilt: [0, 0, PI], radius: 10, room: 18, pal: { skin: '#8f6fa8', cloth: '#6a1f3f', trim: '#ff5f8a' },
      head(q) { q.two(s => { q.sph('dark', s * 0.17, 0.42, 0.355, 0.05, 0.13, 0.05); q.box('dark', s * 0.18, 0.56, 0.31, 0.26, 0.05, 0.08, { r: [0, 0, -s * 0.35] }); q.cone('white', s * 0.1, 0.04, 0.35, 0.08, 0.26, 0.08, { r: [PI, 0, 0] }); q.tor('accent', s * 0.6, 1.0, 0.06, 0.13, 0.3, 0.13); }); q.cone('dark', 0, 0.74, 0.16, 0.5, 0.4, 0.3, { r: [PI + 0.4, 0, 0] }); q.around(5, 0.3, (x, z) => q.cone('lamp', x, 0.82, z, 0.12, 0.34, 0.12)); q.sph('accent', 0, 0.68, 0.32, 0.13, 0.15, 0.08, { em: 0.5 }); },
      seat(q, p) { q.box('curb', 0, 1.6, 0, 42, 3.2, 26); q.two(s => { q.box('wood', s * 18, 26, 0, 4, 52, 4); q.box('wood', s * 13, 43, 0, 2.4, 16, 2.4, { r: [0, 0, s * 0.8] }); q.cyl('dark', s * 11, 44, 0, 0.5, 12, 0.5); q.sph('lamp', s * 11, 36, 0, 4, 5, 4, { em: 1 }); }); q.box('wood', 0, 51, 0, 44, 4, 5); q.cyl('dark', 0, 46, 0, 1, 8, 1); p.two(s => { p.cyl('dark', s * 1.6, 42.4, 0, 1.6, 4, 1.6); }); p.fru('cloth', 0, 32, 0, 14, 20, 11, { r: [PI, 0, 0] }); p.cyl('trim', 0, 22.6, 0, 9, 1.6, 8); p.two(s => p.fea('cloth', s * 9.4, 31, -1, 9, 22, 1.6, { r: [0, s * 0.3, s * 0.2] })); p.cyl('trim', 0, 40.6, 0, 10, 1.4, 8); } },
  });

  /* ---------- p0440 · gears turned by the heat below ---------- */
  const gear = (q, c, x, y, z, R, t, n, sf, speed) => { const g = q.at(x, y, z); g.cyl(c, 0, 0, 0, R * 1.7, t, R * 1.7, { r: [PI / 2, 0, 0] }); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; g.box(c, Math.sin(a) * R * 0.92, Math.cos(a) * R * 0.92, 0, R * 0.26, R * 0.3, t * 0.94, { r: [0, 0, -a] }); } g.cyl('dark', 0, 0, 0, R * 0.44, t * 1.2, R * 0.44, { r: [PI / 2, 0, 0] }); if (sf) sf.turning.push([g.n, 2, speed]); return g; };
  const dial = (q, x, y, z, R, r) => { q.cyl('brass', x, y, z, R * 2.2, 0.7, R * 2.2, { r: [PI / 2, 0, 0] }); q.cyl('face', x, y, z + 0.3, R * 1.96, 0.5, R * 1.96, { r: [PI / 2, 0, 0], em: 0.25 }); for (let i = 0; i < 12; i += R < 3.4 ? 3 : 1) { const a = i * TAU / 12; q.box('dark', x + Math.sin(a) * R * 0.8, y + Math.cos(a) * R * 0.8, z + 0.6, 0.3, i % 3 ? 0.5 : 0.9, 0.2, { r: [0, 0, -a] }); } const h = r ? r() * TAU : 1, m = r ? r() * TAU : 4.8; q.box('dark', x + Math.sin(h) * R * 0.22, y + Math.cos(h) * R * 0.22, z + 0.66, 0.5, R * 0.5, 0.2, { r: [0, 0, -h] }); q.box('dark', x + Math.sin(m) * R * 0.34, y + Math.cos(m) * R * 0.34, z + 0.72, 0.3, R * 0.74, 0.2, { r: [0, 0, -m] }); };
  settle('p0440', {
    pal: { ground: '#6a4a3a', wall: '#a8683f', wall2: '#8a5232', brass: '#e0aa3a', roof: '#3f8a7f', roof2: '#7a3f3a', face: '#fff2d2', wood: '#4a3024', road: '#94705a', curb: '#4f362c', plaza: '#a07a62', lamp: '#ffd878', accent: '#e0aa3a', lava: '#ff7a1f', rock: '#4a342c', dark: '#2a1f1c', moat: '#ffa050', rubble: '#8a5232' },
    air0: ['#3f8ab0', '#ffe4b8', '#fff6e2', '#e4c89e', 0.001, 0.78, [0.66, 0.6, 0.42], 1.3, 2],
    land: { form: 'mesas', k: 0.7, near: 320, far: 650, moat: [272, 290, 2, 1] },
    plan: 'grid', road: ['slabs', 15],
    kinds: {
      house: { w: [13, 16], h: [15, 19], make(q, w, h, r, sf) { const c = r() < 0.6 ? 'roof' : 'roof2'; q.box('wall', 0, h * 0.34, 0, w * 0.86, h * 0.68, w * 0.74); q.box('wall2', 0, 0.7, 0, w * 0.92, 1.4, w * 0.8); q.dome(c, 0, h * 0.66, 0, w * 0.86, h * 0.5, w * 0.76); q.lcyl('brass', 0, h * 0.98, 0, 0.8, h * 0.16, 0.8); dial(q, 0, h * 0.54, w * 0.39, w * 0.17, r); S.door(q, 'wood', w * 0.18, h * 0.28, w * 0.38, 'brass'); q.two(s => q.box('lamp', s * w * 0.28, h * 0.26, w * 0.375, 1.6, 2.2, 0.3, { g: 1, em: 0.6 })); const mv = r() < 0.3; gear(q, 'brass', w * 0.36, h * 0.5, -w * 0.42, w * 0.24, 1.2, 8, mv ? sf : null, 0.6); } },
      tall: { w: [12, 14], h: [40, 52], hp: 180, make(q, w, h, r, sf) { q.box('wall', 0, h * 0.4, 0, w * 0.72, h * 0.8, w * 0.72); for (const y of [0.02, 0.3, 0.56, 0.79]) q.box('brass', 0, h * y + 0.5, 0, w * 0.8, 1, w * 0.8); dial(q, 0, h * 0.68, w * 0.36, w * 0.3, r); q.cone('roof', 0, h * 0.92, 0, w * 0.94, h * 0.24, w * 0.94); q.sph('brass', 0, h * 1.04, 0, 1.8, 1.8, 1.8); gear(q, 'brass', w * 0.2, h * 0.44, w * 0.4, w * 0.26, 1.2, 9, sf, 0.5); gear(q, 'roof2', -w * 0.2, h * 0.36, w * 0.4, w * 0.19, 1.2, 7, sf, -0.68); S.door(q, 'wood', w * 0.22, h * 0.11, w * 0.37, 'brass'); q.box('lamp', 0, h * 0.2, w * 0.365, 1.6, 2.4, 0.3, { g: 1, em: 0.6 }); }, falls: { wait: 0.4, at: 0.2, note: [[330, 2, 0.24], [660, 1.4, 0.1, 0.03], [262, 1.8, 0.18, 0.4]], boom: 1.3 } },
      small: { w: [8, 10], h: [9, 11], empty: true, make(q, w, h, r, sf) { q.box('wall2', 0, 1, 0, w * 0.7, 2, w * 0.44); q.box('wood', 0, h * 0.34, 0, 1.2, h * 0.6, 1.2); gear(q, r() < 0.5 ? 'brass' : 'roof', 0, h * 0.62, 0.8, w * 0.36, 1.2, 9, r() < 0.5 ? sf : null, 0.8); } },
    },
    lamp: { step: 26, make(q) { q.lcyl('brass', 0, 3, 0, 0.5, 6, 0.5); q.lcyl('dark', 0, 0.5, 0, 1.6, 1, 1.6); q.lcyl('brass', 0, 6.6, 0, 1.9, 0.4, 1.9, { r: [PI / 2, 0, 0] }); q.lcyl('lamp', 0, 6.6, 0.1, 1.5, 0.5, 1.5, { r: [PI / 2, 0, 0], em: 0.8 }); } },
    props: { n: 26, radius: 1.7, make(q, r, i) { if (i % 2) { const g = q.at(0, 1.3, 0); g.n.r[0] = 1.3; g.cyl('brass', 0, 0, 0, 2, 0.6, 2, { r: [PI / 2, 0, 0] }); for (let k = 0; k < 7; k++) g.box('brass', Math.sin(k * 0.9) * 1.2, Math.cos(k * 0.9) * 1.2, 0, 0.5, 0.6, 0.6, { r: [0, 0, -k * 0.9] }); } else { q.box('wall', 0, 1, 0, 2, 2, 2); q.lcyl('brass', 0, 2.4, 0, 0.5, 1, 0.5); } } },
    deco: { n: 26, make(q, r, i) { if (i % 2) { const g = q.at(0, 0.3, 0); g.cyl('brass', 0, 0, 0, 5, 0.6, 5); for (let k = 0; k < 9; k++) g.box('brass', Math.sin(k * 0.7) * 2.8, 0, Math.cos(k * 0.7) * 2.8, 1, 0.6, 1.2, { r: [0, k * 0.7, 0] }); g.cyl('dark', 0, 0.1, 0, 1.4, 0.7, 1.4); } else { q.lcyl('brass', 0, 2, 0, 0.8, 4, 0.8); q.lcyl('brass', 1.4, 3.6, 0, 0.8, 2.8, 0.8, { r: [0, 0, PI / 2] }); q.lsph('dark', 0, 3.6, 0, 1.2, 1.2, 1.2); } } },
    far: { n: 80, from: 335, make(q, r, i) { const h = 26 + r() * 50; if (i % 4 === 0) cone(q, h * 1.7); else { gear(q, i % 2 ? 'brass' : 'rock', 0, h * 0.3, 0, h * 0.5, h * 0.09, 10, null, 0); } } },
    folk: { frame: 'slim', w: 1.0, h: 0.84, top: 1.0, voice: 'click', base: { pants: '#4a3a34', dark: '#2a1f1c', brass: '#e0aa3a', face: '#fff2d2', skin: '#b8864a' },
      pals: [{ cloth: '#3f8a7f', trim: '#e0aa3a' }, { cloth: '#7a3f3a', trim: '#fff2d2' }, { cloth: '#4a4a6a', trim: '#e0aa3a' }, { cloth: '#c98a4a', trim: '#4a3024', brass: '#b8b4a8' }],
      head: [['cyl', 'brass', 0, 0.46, 0, 0.98, 0.4, 0.98, { r: [PI / 2, 0, 0] }], ['cyl', 'face', 0, 0.46, 0.18, 0.84, 0.1, 0.84, { r: [PI / 2, 0, 0], em: 0.15 }], ['box', 'dark', 0.1, 0.56, 0.25, 0.06, 0.3, 0.04, { r: [0, 0, -0.8] }], ['box', 'dark', -0.08, 0.5, 0.26, 0.05, 0.22, 0.04, { r: [0, 0, 1.1] }], ['tiny', 'eye', 0.2, 0.62, 0.24, 0.12, 0.13, 0.06], ['tiny', 'eye', -0.2, 0.62, 0.24, 0.12, 0.13, 0.06], ['box', 'mouth', 0, 0.24, 0.24, 0.26, 0.06, 0.05, { m: 3.4 }], ['sph', 'brass', 0.26, 0.96, 0, 0.3, 0.26, 0.3], ['sph', 'brass', -0.26, 0.96, 0, 0.3, 0.26, 0.3], ['cyl', 'brass', 0, 1.02, 0, 0.08, 0.2, 0.08, { l: 1 }]] },
    king: { y: 25, scale: 13, trophy: 0.92, rest: -0.4, pal: { cloth: '#7a3f3a', trim: '#e0aa3a', skin: '#c98a4a' },
      head(q) { for (let i = 0; i < 12; i++) { const a = i * TAU / 12; q.box('brass', Math.sin(a) * 0.56, 0.46 + Math.cos(a) * 0.56, -0.02, 0.16, 0.18, 0.3, { r: [0, 0, -a] }); q.box('dark', Math.sin(a) * 0.36, 0.46 + Math.cos(a) * 0.36, 0.235, 0.03, i % 3 ? 0.06 : 0.12, 0.03, { r: [0, 0, -a] }); } q.two(s => { q.sph('white', s * 0.2, 0.6, 0.22, 0.22, 0.2, 0.08); q.sph('eye', s * 0.2, 0.59, 0.26, 0.1, 0.12, 0.05); q.box('dark', s * 0.21, 0.74, 0.25, 0.22, 0.04, 0.04, { r: [0, 0, -s * 0.3] }); q.box('brass', s * 0.14, 0.31, 0.27, 0.28, 0.06, 0.06, { r: [0, 0, -s * 0.35] }); q.cyl('brass', s * 0.3, 1.2, 0, 0.1, 0.3, 0.1); }); q.sph('brass', 0, 1.34, 0, 0.16, 0.16, 0.16); q.box('brass', 0, 1.24, 0, 0.74, 0.07, 0.07); },
      seat(q, p, sf) { q.box('wall2', 0, 2, 0, 38, 4, 30); q.box('wall', 0, 5, -1, 28, 2, 23); gear(q, 'brass', 0, 27, -11, 19, 3, 14, sf, 0.18); gear(q, 'roof', -21, 13, -9, 9, 2.4, 9, sf, -0.36); gear(q, 'roof2', 21, 13, -9, 9, 2.4, 9, sf, -0.36); S.sit(p.at(0, 4.4, 0), 'cloth', 'trim', 'skin', 0.94); p.box('dark', 0, 14, 5.4, 0.8, 9, 0.6); p.sph('brass', 0, 9, 6, 3.4, 3.4, 1.4); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/spore.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;

  /* ---------- p0078 · hollowed pumpkins ---------- */
  const pumpkin = (q, c, x, y, z, w, h, n = 6, low) => { q.around(n, w * 0.21, (X, Z) => q[low ? 'lsph' : 'sph'](c, x + X, y + h / 2, z + Z, w * 0.62, h, w * 0.62), 0.26); };
  settle('p0078', {
    pal: { ground: '#6f7434', wall: '#e8781f', wall2: '#c4571a', roof: '#4f7a2f', green: '#5f9a3a', gourd: '#e8c04a', gourd2: '#9ab84a', wood: '#5f4a26', road: '#b0884e', curb: '#5a5a2a', plaza: '#b8925a', lamp: '#ffd75a', accent: '#ffb52f', rock: '#5f5a3a', dark: '#2a2016', rubble: '#c4571a', flesh: '#ffc86a' },
    air0: ['#3f9ac0', '#ffe9b8', '#fff8e2', '#e8d8a0', 0.001, 0.78, [0.62, 0.6, 0.42], 1.26, 2], air: ['#ffe9a0', 90, 0.24, 60, 0.4],
    land: { form: 'hills', k: 0.9, near: 290, far: 640 },
    plan: 'spiral', road: ['stones', 14],
    kinds: {
      house: { w: [13, 17], h: [12, 16], make(q, w, h, r) { if (r() < 0.72) { const c = r() < 0.75 ? 'wall' : 'wall2'; pumpkin(q, c, 0, -0.6, 0, w * 0.92, h * 0.94); q.cyl('green', 0, h * 0.97, 0, w * 0.13, h * 0.24, w * 0.13, { r: [0.2, 0, 0.25] }); q.around(4, w * 0.12, (x, z, a) => q.cone('roof', x, h * 0.9, z, w * 0.12, h * 0.16, w * 0.12, { r: [Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1] })); } else { const c = r() < 0.5 ? 'gourd' : 'gourd2'; q.sph(c, 0, h * 0.34, 0, w * 0.92, h * 0.78, w * 0.92); q.sph(c, 0, h * 0.86, 0, w * 0.52, h * 0.5, w * 0.52); q.cyl('green', w * 0.05, h * 1.14, 0, w * 0.1, h * 0.26, w * 0.1, { r: [0, 0, -0.5] }); } S.door(q, 'wood', w * 0.2, h * 0.4, w * 0.46, 'dark'); q.two(s => { q.box('dark', s * w * 0.25, h * 0.52, w * 0.42, w * 0.17, h * 0.17, 0.8, { r: [0, s * 0.4, PI / 4] }); q.box('lamp', s * w * 0.25, h * 0.52, w * 0.43, w * 0.12, h * 0.12, 0.8, { r: [0, s * 0.4, PI / 4], g: 1, em: 0.8 }); }); }, falls: { emit: [22, 'flesh', 18, 1.2] } },
      tall: { w: [14, 16], h: [34, 44], hp: 140, make(q, w, h, r) { q.cyl('wood', 0, h * 0.5, 0, 2.2, h, 2.2); const cs = ['wall', 'gourd', 'wall2', 'gourd2']; for (let i = 0; i < 4; i++) { const f = 1 - i * 0.2; pumpkin(q, cs[i], 0, h * (0.01 + i * 0.235), 0, w * 0.86 * f, h * 0.23, 5, i > 1); q.box('lamp', 0, h * (0.12 + i * 0.235), w * 0.45 * f, w * 0.14 * f, h * 0.05, 0.5, { r: [0, 0, PI / 4], g: 1, em: 0.8 }); } q.cyl('green', 0, h * 0.98, 0, 1.6, h * 0.1, 1.6, { r: [0, 0, 0.4] }); for (let i = 0; i < 4; i++) q.fea('green', Math.sin(i * 1.9) * w * 0.5, h * (0.16 + i * 0.2), Math.cos(i * 1.9) * w * 0.5, 4, 5.4, 0.4, { r: [0.3, i * 1.9, 0.6] }); }, falls: { emit: [40, 'flesh', 24, 1.6] } },
      small: { w: [8, 10], h: [7, 9], empty: true, make(q, w, h, r) { q.box('wood', 0, h * 0.28, 0, w * 0.6, h * 0.12, w * 0.9); q.two(s => q.cyl('dark', s * w * 0.36, h * 0.2, 0, h * 0.42, 0.7, h * 0.42, { r: [0, 0, PI / 2] })); pumpkin(q, r() < 0.5 ? 'wall' : 'gourd', 0, h * 0.32, 0, w * 0.6, h * 0.52, 5, 1); q.lcyl('green', 0, h * 0.88, 0, 0.7, 1.4, 0.7, { r: [0.3, 0, 0.2] }); } },
    },
    lamp: { step: 25, make(q, r) { q.lcyl('wood', 0, 2.8, 0, 0.5, 5.6, 0.5); q.box('wood', 0, 5.6, 0.8, 0.3, 0.3, 2); q.lsph('wall', 0, 4.4, 1.6, 2, 1.7, 2, { em: 0.25 }); q.box('lamp', 0, 4.4, 2.5, 0.9, 0.7, 0.4, { em: 1 }); q.lcyl('green', 0, 5.4, 1.6, 0.4, 0.5, 0.4); } },
    props: { n: 30, radius: 1.7, make(q, r, i) { const c = ['wall', 'gourd', 'wall2', 'gourd2'][i % 4]; q.lsph(c, 0.5, 0.9, 0, 1.7, 1.8, 2.2); q.lsph(c, -0.5, 0.9, 0, 1.7, 1.8, 2.2); q.lcyl('green', 0, 2, 0, 0.4, 0.8, 0.4, { r: [0, 0, 0.3] }); } },
    deco: { n: 40, make(q, r) { for (let i = 0; i < 5; i++) { const a = r() * TAU, R = 1 + r() * 2.6; q.ldisc('green', Math.sin(a) * R, 0.7 + r() * 0.7, Math.cos(a) * R, 2.4 + r(), 0.2, 2.2 + r(), { r: [(r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7] }); } q.halo('roof', 0, 0.6, 0, 3, 3, 3, { r: [1.2, 0, r()] }); } },
    far: { n: 110, from: 320, make(q, r, i) { const h = 18 + r() * 44; if (i % 4 === 0) pumpkin(q, i % 8 ? 'wall2' : 'gourd2', 0, -h * 0.12, 0, h * 1.3, h, 6, 1); else if (i % 4 === 1) { for (let k = 0; k < 4; k++) q.lcyl('roof', Math.sin(k * 0.8) * h * 0.4, h * (0.1 + k * 0.22), 0, h * 0.06, h * 0.32, h * 0.06, { r: [0, 0, -0.8 + k * 0.7] }); q.fea('green', h * 0.3, h * 0.9, 0, h * 0.4, h * 0.5, 1, { r: [0.4, 0, 0.8] }); } else { q.cyl('wood', 0, h * 0.24, 0, h * 0.09, h * 0.5, h * 0.09); q.sph('roof', 0, h * 0.62, 0, h * 0.6, h * 0.5, h * 0.6); } } },
    folk: { frame: 'stout', w: 0.86, top: 1.0, voice: 'puff', blood: '#d98a2a', cap: '#5a2a10', base: { pants: '#5f4a26', dark: '#2a2016', green: '#5f9a3a', mouth: '#4a1f10' },
      pals: [{ skin: '#e8872f', cloth: '#5f8a3a', trim: '#ffd75a' }, { skin: '#d9691f', cloth: '#7a4a6a', trim: '#e8c04a' }, { skin: '#e8c04a', cloth: '#3f7a7a', trim: '#e8781f' }, { skin: '#a8c05a', cloth: '#a8432a', trim: '#ffe0a0' }],
      head: [['sph', 'skin', 0, 0.38, 0.04, 0.6, 0.76, 0.86], ['sph', 'skin', 0.26, 0.38, 0, 0.6, 0.74, 0.8], ['sph', 'skin', -0.26, 0.38, 0, 0.6, 0.74, 0.8], ['cyl', 'green', 0.04, 0.84, 0, 0.13, 0.32, 0.13, { r: [0, 0, -0.35] }], ['fea', 'green', 0.3, 0.8, 0, 0.4, 0.4, 0.08, { r: [0.4, 0.3, -1.1], l: 1 }], ['tiny', 'eye', 0.2, 0.44, 0.4, 0.13, 0.17, 0.09], ['tiny', 'eye', -0.2, 0.44, 0.4, 0.13, 0.17, 0.09], ['box', 'mouth', 0, 0.2, 0.42, 0.3, 0.07, 0.07, { m: 3.2 }]] },
    king: { y: 25.5, scale: 12.5, trophy: 0.9, rest: -0.4, pal: { skin: '#e8701a', cloth: '#7a2f5a', trim: '#ffd75a' }, room: 20,
      head(q) { q.around(8, 0.36, (x, z) => q.sph('skin', x, 0.4, z, 0.5, 0.92, 0.5), 0.2); q.two(s => { q.cone('dark', s * 0.24, 0.52, 0.53, 0.24, 0.2, 0.12, { r: [0, 0, -s * 0.24] }); q.cone('lamp', s * 0.24, 0.505, 0.56, 0.15, 0.12, 0.08, { r: [0, 0, -s * 0.24], em: 1 }); q.tor('green', s * 0.42, 0.2, 0.56, 0.28, 0.5, 0.28, { r: [PI / 2, 0, 0] }); q.tor('green', s * 0.52, 0.28, 0.5, 0.15, 0.5, 0.15, { r: [PI / 2, 0, 0] }); q.cyl('green', s * 0.2, 0.26, 0.6, 0.07, 0.36, 0.07, { r: [0, 0, s * 1.2] }); }); for (let i = -2; i <= 2; i++) q.box(i % 2 ? 'skin' : 'lamp', i * 0.1, 0.1 + i * i * 0.015, 0.59, 0.1, 0.12, 0.07, { em: i % 2 ? 0 : 1 }); q.cone('dark', 0, 0.36, 0.6, 0.12, 0.14, 0.06); q.around(6, 0.36, (x, z, a) => { q.fea('accent', x, 0.98, z, 0.22, 0.5, 0.08, { r: [Math.cos(a) * 0.3, a, -Math.sin(a) * 0.3] }); }); q.cyl('accent', 0, 0.8, 0, 0.82, 0.12, 0.82); q.cyl('green', 0.08, 1.2, 0, 0.2, 0.7, 0.2, { r: [0, 0, -0.4] }); },
      seat(q, p) { q.cyl('wood', 0, 1.4, 0, 38, 2.8, 38); for (let i = -3; i <= 3; i++) q.sph(i % 2 ? 'wall' : 'wall2', Math.sin(i * 0.42) * 17, 17, -11 - Math.cos(i * 0.42) * 3 + Math.abs(i) * 2.4, 13, 32, 12); q.cyl('green', 0, 35, -13, 4, 9, 4, { r: [0.2, 0, 0.3] }); q.two(s => { q.sph('wall', s * 14.4, 7, 4, 8, 10, 13); q.fea('green', s * 20, 9, 6, 11, 12, 1, { r: [0.4, s * 0.6, s * 0.9] }); }); S.sprawl(p.at(0, 2.6, 0), 'cloth', 'trim', 'skin', 0.92); p.around(9, 6.8, (x, z, a) => p.fea('green', x, 20.4, z - 0.4, 4, 5.6, 0.6, { r: [Math.cos(a) * 1.2, a, -Math.sin(a) * 1.2] })); } },
  });

  /* ---------- p0093 · honeycomb ---------- */
  const cell = (q, x, y, z, R, d, c = 'wax', c2 = 'honey', em = 0.35) => { q.hex(c, x, y, z, R * 2, d, R * 2, { r: [PI / 2, 0, 0] }); q.hex(c2, x, y, z + d * 0.08, R * 1.56, d, R * 1.56, { r: [PI / 2, 0, 0], em, g: 1 }); };
  settle('p0093', {
    pal: { ground: '#5f8a3f', wall: '#e8a82a', wax: '#f0c65a', wax2: '#c98a1f', honey: '#ff9a1a', straw: '#d9b05a', straw2: '#b0843a', wood: '#7a5226', road: '#e0b850', curb: '#8a6a26', plaza: '#e8c468', lamp: '#ffd84a', accent: '#ffb01f', rock: '#6f7a4a', dark: '#2a2018', white: '#fff6e0', petal: '#ff7fae', petal2: '#ffffff', petal3: '#8f7fff', rubble: '#c98a1f' },
    air0: ['#3f9ae0', '#fff0c0', '#ffffff', '#e8e8b8', 0.00095, 0.78, [-0.56, 0.66, 0.42], 1.26, 2], air: ['#ffe070', 80, 0.22, 60, 0.5],
    land: { form: 'swell', k: 1.4, near: 300, far: 640 },
    plan: 'rings', road: ['hexes', 15],
    kinds: {
      house: { w: [13, 16], h: [14, 18], make(q, w, h, r) { const R = w * 0.25, up = R * 1.52, d = w * 0.72, c = r() < 0.6 ? 'wax' : 'wall'; q.two(s => cell(q, s * R * 0.9, R * 0.98, 0, R, d, c)); q.two(s => cell(q, s * R * 1.78, R * 0.98 + up, 0, R, d * 0.86, 'wax2')); cell(q, 0, R * 0.98 + up, 0, R, d, c); q.two(s => cell(q, s * R * 0.9, R * 0.98 + up * 2, 0, R, d * 0.9, c)); if (r() < 0.6) cell(q, 0, R * 0.98 + up * 3, 0, R * 0.9, d * 0.7, 'wax2'); q.box('wood', 0, R * 0.5, d * 0.54, R * 0.9, R, 0.6); q.lcone('honey', R * 0.9, R * 0.3 + up, d * 0.5, R * 0.36, R * 1.2, R * 0.36, { r: [PI, 0, 0], em: 0.4 }); }, falls: { emit: [26, 'honey', 14, 1.6], note: [[190, 0.5, 0.2, 0, 0.7]] } },
      tall: { w: [14, 16], h: [32, 42], hp: 150, make(q, w, h, r) { q.cyl('wood', 0, 1.2, 0, w * 0.96, 2.4, w * 0.96); const n = 8; for (let i = 0; i < n; i++) { const t = i / (n - 1), R = w * 0.94 * Math.sqrt(1 - t * t * 0.88); q.tor(i % 2 ? 'straw2' : 'straw', 0, 3.6 + t * h * 0.84, 0, R * 0.78, h * 0.24, R * 0.78); q.cyl('straw', 0, 3.6 + t * h * 0.84, 0, R * 0.76, h * 0.125, R * 0.76); } q.cyl('dark', 0, h * 0.24, w * 0.44, w * 0.3, 1.6, w * 0.3, { r: [PI / 2, 0, 0] }); q.cyl('lamp', 0, h * 0.24, w * 0.46, w * 0.22, 1.6, w * 0.22, { r: [PI / 2, 0, 0], g: 1, em: 0.7 }); q.box('wood', 0, h * 0.15, w * 0.54, w * 0.44, 0.7, w * 0.2); q.cone('wax', 0, h * 0.99, 0, 3.4, h * 0.14, 3.4); }, falls: { wait: 0.4, emit: [50, 'honey', 18, 1.8] } },
      small: { w: [8, 9], h: [8, 10], empty: true, make(q, w, h, r) { q.cyl('wax2', 0, h * 0.34, 0, w * 0.72, h * 0.68, w * 0.72); q.tor('wax', 0, h * 0.68, 0, w * 0.56, w * 0.5, w * 0.56); q.cyl('honey', 0, h * 0.67, 0, w * 0.6, 0.6, w * 0.6, { em: 0.5 }); q.lcyl('wood', w * 0.14, h * 0.94, 0, 0.5, h * 0.6, 0.5, { r: [0, 0, -0.35] }); q.lsph('wood', -w * 0.02, h * 0.7, 0, 1.8, 2, 1.8); q.lcone('honey', w * 0.3, h * 0.48, w * 0.14, 1.4, h * 0.4, 1.4, { r: [PI, 0, 0], em: 0.4 }); }, falls: { emit: [30, 'honey', 16, 1.6] } },
    },
    lamp: { step: 25, make(q) { q.hex('wax2', 0, 1.4, 0, 1.6, 2.8, 1.6); q.hex('wax', 0, 3.6, 0, 1.2, 2.2, 1.2); q.hex('honey', 0, 5.4, 0, 1.8, 1.6, 1.8, { em: 0.8 }); } },
    props: { n: 26, radius: 1.6, make(q, r, i) { if (i % 2) { q.lcyl('wax2', 0, 1, 0, 1.9, 2, 1.9); q.lcyl('honey', 0, 2.05, 0, 1.6, 0.2, 1.6, { em: 0.5 }); } else { q.hex('wax', 0, 0.6, 0, 2.4, 1.2, 2.4); q.hex('honey', 0, 0.7, 0, 1.8, 1.2, 1.8, { em: 0.4 }); } } },
    deco: { n: 60, make(q, r, i) { const c = ['petal', 'petal2', 'petal3'][i % 3], h = 3 + r() * 4; q.lcyl('ground', 0, h / 2, 0, 0.3, h, 0.3); q.around(6, 1.1, (x, z, a) => q.lsph(c, x, h, z, 1.1, 0.3, 1.5, { r: [0, a, 0] })); q.lsph('wax', 0, h + 0.1, 0, 1.2, 0.7, 1.2); } },
    far: { n: 110, from: 325, make(q, r, i) { const h = 22 + r() * 46; if (i % 4 === 0) { for (let k = 0; k < 7; k++) { const a = k * TAU / 6, R = k ? h * 0.36 : 0; q.hex(k % 2 ? 'wax' : 'wax2', Math.sin(a) * R, h * 0.44 + Math.cos(a) * R, 0, h * 0.4, h * 0.3, h * 0.4, { r: [PI / 2, 0, 0] }); } } else if (i % 4 === 1) { q.lcyl('rock', 0, h * 0.4, 0, h * 0.05, h * 0.8, h * 0.05); const c = ['petal', 'petal2', 'petal3'][i % 3]; q.around(8, h * 0.24, (x, z, a) => q.lsph(c, x, h * 0.8 + z * 0.6, z * 0.6 + 1, h * 0.2, h * 0.16, h * 0.2)); q.lsph('wax', 0, h * 0.8, 1, h * 0.24, h * 0.24, h * 0.2); } else { q.cyl('wood', 0, h * 0.2, 0, h * 0.08, h * 0.44, h * 0.08); q.sph('ground', 0, h * 0.52, 0, h * 0.6, h * 0.46, h * 0.6); } } },
    folk: { frame: 'bug', w: 1.0, top: 1.0, voice: 'buzz', run: 6.8, blood: '#e0a020', cap: '#3a2a14', base: { dark: '#2a2018', wing: '#e8f4ff' },
      pals: [{ skin: '#e8b03a', cloth: '#f0b429', trim: '#2a2018' }, { skin: '#d9952a', cloth: '#e09a1f', trim: '#33241a' }, { skin: '#f0c860', cloth: '#ffcf4a', trim: '#3a2a1f' }, { skin: '#c98a4a', cloth: '#e8a03a', trim: '#4a2a1a' }],
      head: [['sph', 'dark', 0, 0.34, 0, 0.72, 0.66, 0.66], ['sph', 'skin', 0, 0.3, 0.14, 0.56, 0.52, 0.5], ['sph', 'eye', 0.28, 0.42, 0.18, 0.28, 0.38, 0.3], ['sph', 'eye', -0.28, 0.42, 0.18, 0.28, 0.38, 0.3], ['tiny', '#ffffff', 0.31, 0.5, 0.32, 0.08, 0.1, 0.05, { l: 1, em: 0.5 }], ['tiny', '#ffffff', -0.25, 0.5, 0.32, 0.08, 0.1, 0.05, { l: 1, em: 0.5 }], ['cyl', 'dark', 0.17, 0.78, 0.1, 0.05, 0.5, 0.05, { r: [0.35, 0, -0.35] }], ['cyl', 'dark', -0.17, 0.78, 0.1, 0.05, 0.5, 0.05, { r: [0.35, 0, 0.35] }], ['tiny', 'cloth', 0.26, 1.02, 0.19, 0.15, 0.15, 0.15, { l: 1 }], ['tiny', 'cloth', -0.26, 1.02, 0.19, 0.15, 0.15, 0.15, { l: 1 }], ['tiny', 'mouth', 0, 0.16, 0.38, 0.16, 0.07, 0.06, { m: 3.4 }]],
      torso: [['fea', 'wing', 0.52, 0.62, -0.5, 0.62, 1.3, 0.05, { r: [-1.1, 0.4, -0.7], l: 1 }], ['fea', 'wing', -0.52, 0.62, -0.5, 0.62, 1.3, 0.05, { r: [-1.1, -0.4, 0.7], l: 1 }]] },
    king: { y: 28, scale: 11.5, trophy: 0.9, rest: -0.4, pal: { skin: '#f0c050', cloth: '#ffc02a', trim: '#2a2018', gem: '#ff4a7a' }, room: 19,
      head(q) { q.cyl('accent', 0, 0.68, 0, 0.62, 0.12, 0.6); q.around(7, 0.3, (x, z, a, i) => { q.cone('accent', x, 0.88, z, 0.14, i ? 0.34 : 0.56, 0.14, { r: [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25] }); q.sph('gem', x * 1.12, i ? 1.05 : 1.16, z * 1.12, 0.09, 0.09, 0.09, { em: 0.4 }); }); q.two(s => { for (let i = 0; i < 3; i++) q.cyl('dark', s * (0.36 + i * 0.05), 0.62 - i * 0.07, 0.26, 0.03, 0.22, 0.03, { r: [0.5, 0, -s * (0.5 + i * 0.35)] }); q.sph('gem', s * 0.2, 0.2, 0.36, 0.14, 0.1, 0.06); }); q.sph('gem', 0, 0.145, 0.39, 0.18, 0.09, 0.07); q.around(14, 0.36, (x, z) => q.sph('white', x, -0.08, z, 0.26, 0.24, 0.26)); },
      seat(q, p) { q.hex('wax2', 0, 1.7, 0, 38, 3.4, 38); q.hex('wax', 0, 4, 0, 29, 1.6, 29); const at = [[0, 34], [-1, 29], [1, 29], [-2, 24], [2, 24], [-2, 14], [2, 14], [-1, 19], [1, 19], [0, 24], [-1, 39], [1, 39], [0, 14]]; at.forEach(([x, y], i) => cell(q, x * 8.2, y - 4, -13, 5.2, 5, i % 2 ? 'wax' : 'wax2', i % 3 ? 'honey' : 'lamp', 0.45)); p.sph('cloth', 0, 9, 1, 15, 14, 15); p.tor('trim', 0, 7.4, 1, 11.4, 12, 11.4); p.tor('trim', 0, 11, 1, 10.4, 12, 10.4); p.sph('skin', 0, 18.6, 0, 11, 11, 9.6); p.two(s => { p.fea('wing', s * 13, 24, -5, 13, 27, 0.6, { r: [-0.2, s * 0.35, -s * 0.9], a: 0.7, em: 0.15 }); p.fea('wing', s * 12, 14, -5, 9, 19, 0.6, { r: [-0.2, s * 0.35, -s * 1.7], a: 0.7, em: 0.15 }); p.cyl('trim', s * 6.4, 16.6, 3.4, 1.6, 9, 1.6, { r: [-0.8, 0, s * 0.5] }); p.cyl('trim', s * 5.6, 12.2, 8, 1.4, 6, 1.4, { r: [-1.4, 0, -s * 0.4] }); }); } },
  });

  /* ---------- p0117 · buds, blooms ---------- */
  settle('p0117', {
    pal: { ground: '#4f8a4a', wall: '#ff7fae', wall2: '#ffffff', wall3: '#ffb347', wall4: '#a87fff', leaf: '#3f9a4f', leaf2: '#7fc05a', stem: '#3f7a3f', road: '#e8d8b8', curb: '#7fae6a', plaza: '#f0e2c4', lamp: '#fff0a0', accent: '#ffd24a', rock: '#5f8a6a', dark: '#2a3024', core: '#ffc02a', core2: '#8a4f2a', rubble: '#ff9ac0' },
    air0: ['#5fa8f0', '#ffe0ea', '#ffffff', '#f0dce4', 0.00095, 0.8, [0.5, 0.7, 0.44], 1.22, 2], air: ['#ffc0d8', 130, 0.34, 70],
    land: { form: 'hills', k: 0.75, near: 290, far: 640 },
    plan: 'crescent', road: ['stones', 14],
    kinds: {
      house: { w: [12, 15], h: [17, 23], make(q, w, h, r) { const c = ['wall', 'wall2', 'wall3', 'wall4'][Math.floor(r() * 4)]; q.around(5, w * 0.17, (x, z, a) => q.sph(c, x, h * 0.52, z, w * 0.56, h * 0.86, w * 0.4, { r: [0, a, 0] })); q.around(5, w * 0.24, (x, z, a) => q.cone(c, x * 0.7, h * 0.94, z * 0.7, w * 0.26, h * 0.26, w * 0.2, { r: [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3] }), 0.6); q.around(5, w * 0.36, (x, z, a) => q.fea('leaf', x, h * 0.2, z, w * 0.42, h * 0.5, 0.8, { r: [-Math.cos(a) * 0.4, a, Math.sin(a) * 0.4] }), 0.63); S.door(q, 'core2', w * 0.22, h * 0.26, w * 0.42, 'accent'); q.two(s => q.cyl('lamp', s * w * 0.22, h * 0.5, w * 0.36, 2.2, 0.8, 2.2, { r: [PI / 2, 0, 0], g: 1, em: 0.6 })); } },
      tall: { w: [15, 17], h: [36, 46], hp: 120, make(q, w, h, r) { const k = Math.floor(r() * 3), c = ['wall3', 'wall2', 'wall'][k]; q.cyl('stem', 0, h * 0.4, 0, 2.6, h * 0.8, 2.6); q.two(s => { q.fea('leaf', s * w * 0.32, h * (0.3 + s * 0.06), 0, w * 0.34, h * 0.32, 0.7, { r: [0.2, 0, -s * 0.8] }); }); const f = q.at(0, h * 0.82, 1.4); f.n.r[0] = -0.24; f.around(12, w * 0.4, (x, z, a) => f.sph(c, x, z, 0, w * 0.22, w * 0.42, 1.1, { r: [0, 0, -a] })); f.cyl(k ? 'core' : 'core2', 0, 0, 0.6, w * 0.5, 1.6, w * 0.5, { r: [PI / 2, 0, 0] }); f.cyl('lamp', 0, 0, 1.2, w * 0.24, 1.2, w * 0.24, { r: [PI / 2, 0, 0], g: 1, em: 0.6 }); q.cyl('leaf2', 0, 1.2, 0, w * 0.5, 2.4, w * 0.5); S.door(q, 'core2', w * 0.16, h * 0.08, w * 0.25); }, falls: { emit: [40, 'wall', 20, 2.4, false] } },
      small: { w: [8, 10], h: [8, 11], empty: true, make(q, w, h, r) { q.fru('core2', 0, h * 0.24, 0, w * 0.72, h * 0.48, w * 0.72, { r: [PI, 0, 0] }); q.cyl('accent', 0, h * 0.48, 0, w * 0.8, h * 0.08, w * 0.8); for (let i = 0; i < 3; i++) { const a = i * 2.1 + r(), c = ['wall', 'wall4', 'wall2'][i]; q.lcyl('stem', Math.sin(a) * w * 0.18, h * 0.72, Math.cos(a) * w * 0.18, 0.5, h * 0.5, 0.5, { r: [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3] }); q.lsph(c, Math.sin(a) * w * 0.28, h * 1.0, Math.cos(a) * w * 0.28, w * 0.3, h * 0.26, w * 0.3); } } },
    },
    lamp: { step: 24, make(q) { q.lcyl('stem', 0, 2.4, 0, 0.4, 4.8, 0.4); q.lcyl('stem', 0, 5.3, 0.8, 0.34, 2.2, 0.34, { r: [1.1, 0, 0] }); for (let i = 0; i < 3; i++) q.lcone('lamp', 0, 4.9 - i * 0.7, 1.7 - i * 0.55, 1, 1.2, 1, { em: 0.55 }); } },
    props: { n: 24, radius: 1.6, make(q, r, i) { const c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; q.around(5, 0.7, (x, z, a) => q.lsph(c, x, 0.9, z, 1, 1.6, 0.7, { r: [0, a, 0] })); q.lsph('core', 0, 1, 0, 0.9, 1.3, 0.9); } },
    deco: { n: 70, make(q, r, i) { const c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; for (let k = 0; k < 3; k++) { const x = (r() - 0.5) * 4, z = (r() - 0.5) * 4, h = 2 + r() * 3; q.box('stem', x, h / 2, z, 0.2, h, 0.2); q.lcyl(c, x, h, z, 1.6, 0.4, 1.6, { r: [r() - 0.5, 0, r() - 0.5] }); q.tiny('core', x, h + 0.3, z, 0.7, 0.5, 0.7); } } },
    far: { n: 120, from: 320, make(q, r, i) { const h = 20 + r() * 46, c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; if (i % 3 === 0) { q.lcyl('stem', 0, h * 0.4, 0, h * 0.05, h * 0.8, h * 0.05); q.around(7, h * 0.22, (x, z, a) => q.lsph(c, x, h * 0.84, z, h * 0.22, h * 0.1, h * 0.36, { r: [0.4, a, 0] })); q.lsph('core', 0, h * 0.86, 0, h * 0.24, h * 0.16, h * 0.24); } else if (i % 3 === 1) q.around(4, h * 0.1, (x, z, a) => q.sph(c, x, h * 0.3, z, h * 0.34, h * 0.66, h * 0.24, { r: [0, a, 0] })); else { q.cyl('core2', 0, h * 0.2, 0, h * 0.07, h * 0.44, h * 0.07); q.sph(i % 2 ? 'leaf' : 'wall', 0, h * 0.52, 0, h * 0.56, h * 0.46, h * 0.56); } } },
    folk: { frame: 'robe', w: 0.86, top: 1.25, voice: 'chirp', blood: '#6fae4a', cap: '#3f7a3f', base: { dark: '#3f7a3f', skin: '#ffe0a0' },
      pals: [{ cloth: '#5fae5a', trim: '#ff7fae', petal: '#ff7fae' }, { cloth: '#7fc05a', trim: '#ffffff', petal: '#fdfdff', skin: '#ffd24a' }, { cloth: '#3f9a6f', trim: '#a87fff', petal: '#a87fff' }, { cloth: '#8fae4a', trim: '#ffb347', petal: '#ffa53a', skin: '#a8663a' }],
      head: [['sph', 'skin', 0, 0.42, 0.06, 0.6, 0.62, 0.52], ...[0, 1, 2].map(i => ['box', 'petal', 0, 0.42, -0.05, 0.26, 1.24, 0.08, { r: [0, 0, i * PI / 3] }]), ...[0, 1, 2, 3, 4, 5].map(i => ['sph', 'petal', Math.sin(i * PI / 3) * 0.44, 0.42 + Math.cos(i * PI / 3) * 0.44, -0.04, 0.42, 0.5, 0.16, { r: [0, 0, -i * PI / 3], l: 2 }]), ['tiny', 'eye', 0.13, 0.47, 0.3, 0.1, 0.15, 0.07], ['tiny', 'eye', -0.13, 0.47, 0.3, 0.1, 0.15, 0.07], ['tiny', 'mouth', 0, 0.29, 0.31, 0.15, 0.06, 0.06, { m: 3.6 }]] },
    king: { y: 27, scale: 11.5, trophy: 0.8, rest: -0.35, pal: { cloth: '#d9356a', trim: '#ffd24a', skin: '#ffe6c0', petal: '#ff5f92', petal2: '#ff9ac0', petal3: '#ffd0e0' }, room: 20,
      head(q) { for (let i = 0; i < 11; i++) { const a = i * TAU / 11 + 0.2; q.sph('petal2', Math.sin(a) * 0.66, 0.42 + Math.cos(a) * 0.66, -0.12, 0.46, 0.62, 0.16, { r: [0, 0, -a] }); } for (let i = 0; i < 13; i++) { const a = i * TAU / 13; q.sph('petal3', Math.sin(a) * 0.86, 0.42 + Math.cos(a) * 0.86, -0.22, 0.46, 0.66, 0.14, { r: [0, 0, -a] }); } S.eyes(q, 0.14, 0.47, 0.3, 0.17, 'eye', { lid: 'petal', slant: 0.2, tip: 0.25 }); q.two(s => { for (let i = 0; i < 2; i++) q.cyl('dark', s * (0.23 + i * 0.03), 0.53 - i * 0.05, 0.33, 0.02, 0.12, 0.02, { r: [0.4, 0, -s * (0.7 + i * 0.5)] }); q.sph('petal2', s * 0.19, 0.34, 0.3, 0.12, 0.07, 0.05); }); q.sph('petal', 0, 0.3, 0.34, 0.15, 0.08, 0.06); q.around(5, 0.2, (x, z) => q.cone('accent', x, 0.84, z + 0.08, 0.1, 0.34, 0.1)); q.cyl('accent', 0, 0.71, 0.08, 0.46, 0.07, 0.44); },
      seat(q, p) { q.cyl('leaf', 0, 1.2, 0, 40, 2.4, 40); [[9, 17, 16, 0.75, 'petal3', 0], [8, 13, 17, 0.5, 'petal2', 0.3], [7, 9, 17, 0.28, 'petal', 0.1]].forEach(([n, R, L, t, c, a0]) => q.around(n, R, (x, z, a) => q.sph(c, x, 3 + L * 0.42, z, 11, L, 2.6, { r: [Math.cos(a) * t, a, -Math.sin(a) * t] }), a0)); S.stand(p.at(0, 3.4, 0), 'cloth', 'trim', 'skin', 0.76); p.around(9, 7, (x, z, a) => p.fea('leaf2', x, 6, z, 4, 9, 0.6, { r: [Math.cos(a) * 0.4, a, -Math.sin(a) * 0.4] })); } },
  });

  /* ---------- p0202 · cocoons, moths, a moon ---------- */
  settle('p0202', {
    pal: { ground: '#5a6a72', wall: '#f0e6d2', wall2: '#d8c8e0', wall3: '#bfe0d8', wrap: '#c4ae98', wood: '#5a4a50', road: '#a8a0b0', curb: '#4a5560', plaza: '#b8b0c0', lamp: '#fff4b0', accent: '#e8a05a', leaf: '#4f7a6a', rock: '#4a5a62', dark: '#2a2630', wing: '#d99a6a', wing2: '#8a5a7a', cloth1: '#e07a8a', cloth2: '#6aa0d0', cloth3: '#f0c65a', rubble: '#d8c8e0' },
    air0: ['#2a3a8a', '#d8a8d8', '#f0d8f0', '#a88ab8', 0.00105, 0.86, [-0.5, 0.6, 0.5], 1.12, 3], air: ['#fff0c0', 90, 0.24, 60, 0.7],
    sky: [[-700, 1050, -2200, 440, '#fff6d8', 0]],
    land: { form: 'hills', k: 0.8, near: 290, far: 640 },
    plan: 'scatter', road: ['planks', 13],
    kinds: {
      house: { w: [13, 16], h: [15, 20], make(q, w, h, r) { const c = ['wall', 'wall', 'wall2', 'wall3'][Math.floor(r() * 4)]; q.two(s => { q.cyl('wood', s * w * 0.4, h * 0.5, 0, 1, h * 1.02, 1, { r: [0, 0, s * 0.12] }); for (let i = 0; i < 2; i++) q.lcyl('wall', s * w * 0.26, h * (0.36 + i * 0.4), 0, 0.3, w * 0.34, 0.3, { r: [0, 0, s * (1.2 - i * 0.5)] }); }); q.sph(c, 0, h * 0.5, 0, w * 0.68, h * 0.92, w * 0.66); for (let i = -2; i <= 2; i++) { const t = i * 0.3, R = Math.sqrt(1 - t * t * 1.4) * w * 0.335; q.tor(i % 2 ? 'wrap' : 'wall', 0, h * 0.5 + t * h * 0.46, 0, R * 1.62, 3.4, R * 1.6, { r: [i % 2 ? 0.16 : -0.14, 0, 0.12] }); } q.cyl('dark', 0, h * 0.34, w * 0.27, w * 0.28, 1.6, w * 0.34, { r: [PI / 2, 0, 0] }); q.cyl('lamp', 0, h * 0.34, w * 0.29, w * 0.2, 1.6, w * 0.26, { r: [PI / 2, 0, 0], g: 1, em: 0.8 }); } },
      tall: { w: [13, 15], h: [38, 50], hp: 130, make(q, w, h, r) { q.tap('wood', 0, h * 0.5, 0, 2.6, h, 2.6); for (let i = 0; i < 4; i++) { const f = 1 - i * 0.18, y = h * (0.14 + i * 0.22); q.sph(['wall', 'wall2', 'wall3'][i % 3], 0, y, 0, w * 0.66 * f, h * 0.24, w * 0.66 * f); q.tor('wrap', 0, y, 0, w * 0.5 * f, 3, w * 0.5 * f, { r: [0.2, 0, 0.1] }); q.box('lamp', 0, y, w * 0.33 * f, 1.6, 2.4, 0.5, { g: 1, em: 0.9 }); } q.around(5, w * 0.44, (x, z, a) => q.lcyl('wall', x * 0.55, h * 0.52, z * 0.55, 0.24, h * 0.94, 0.24, { r: [-Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12] })); q.lsph('lamp', 0, h * 1.0, 0, 3.4, 3.4, 3.4, { em: 1 }); q.halo('accent', 0, h * 1.0, 0, 5, 5, 5, { r: [PI / 2, 0, 0] }); } },
      small: { w: [9, 11], h: [9, 11], empty: true, make(q, w, h, r) { q.two(s => q.lcyl('wood', s * w * 0.44, h * 0.5, 0, 0.6, h, 0.6)); q.lcyl('wood', 0, h * 0.96, 0, 0.5, w * 0.96, 0.5, { r: [0, 0, PI / 2] }); for (let i = 0; i < 3; i++) q.box(['cloth1', 'cloth2', 'cloth3'][(i + Math.floor(r() * 3)) % 3], (i - 1) * w * 0.28, h * 0.54, (i % 2) * 0.4, w * 0.24, h * 0.8, 0.2, { r: [0.06 * (i - 1), 0, 0] }); } },
    },
    lamp: { step: 24, make(q) { q.lcyl('wood', 0, 3.2, 0, 0.4, 6.4, 0.4); q.lsph('lamp', 0, 7, 0, 1.9, 1.9, 1.9, { em: 1 }); q.halo('wrap', 0, 7, 0, 1.7, 1.7, 1.7, { r: [0.4, 0, 0.3] }); } },
    props: { n: 24, radius: 1.6, make(q, r, i) { if (i % 2) { q.lsph('wall', 0, 0.9, 0, 1.8, 1.8, 3.2); q.halo('wrap', 0, 0.9, 0.4, 1, 1, 1); q.halo('wrap', 0, 0.9, -0.5, 1, 1, 1); } else { q.lcyl('wood', 0, 1.2, 0, 0.4, 2.4, 0.4); q.lcyl(['cloth1', 'cloth2', 'cloth3'][i % 3], 0, 1.4, 0, 1.6, 1.3, 1.6); q.lcyl('wood', 0, 0.5, 0, 2, 0.24, 2); q.lcyl('wood', 0, 2.2, 0, 2, 0.24, 2); } } },
    deco: { n: 34, make(q, r) { const h = 5 + r() * 4; q.lcyl('wood', 0, h / 2, 0, 0.7, h, 0.7, { r: [0.05, 0, 0.08] }); for (let i = 0; i < 3; i++) q.lsph('leaf', Math.sin(i * 2.1) * 1.7, h + (i % 2), Math.cos(i * 2.1) * 1.7, 4, 3, 4); } },
    far: { n: 110, from: 320, make(q, r, i) { const h = 24 + r() * 48; if (i % 4 === 0) { q.two(s => q.lcyl('wood', s * h * 0.36, h * 0.44, 0, 1.8, h * 0.96, 1.8, { r: [0, 0, s * 0.14] })); q.sph('wall', 0, h * 0.5, 0, h * 0.34, h * 0.56, h * 0.34); for (let k = 0; k < 3; k++) q.halo('wrap', 0, h * (0.36 + k * 0.14), 0, h * 0.18, h * 0.18, h * 0.18, { r: [PI / 2 + 0.2, 0, 0] }); } else { q.cyl('wood', 0, h * 0.2, 0, h * 0.08, h * 0.44, h * 0.08); q.sph('leaf', 0, h * 0.54, 0, h * 0.62, h * 0.44, h * 0.62); q.sph('leaf', h * 0.16, h * 0.72, 0, h * 0.4, h * 0.34, h * 0.4); } } },
    folk: { frame: 'ghost', w: 0.92, top: 1.3, voice: 'reed', blood: '#8a6a8a', cap: '#4a3a4a', base: { dark: '#2a2630', fluff: '#fff6e6' },
      pals: [{ skin: '#f4ead8', cloth: '#c98a5a', trim: '#fff0d0', wing: '#e0a870' }, { skin: '#e8dcf0', cloth: '#8a6a9a', trim: '#f0c8d8', wing: '#b08ac0' }, { skin: '#e0f0e8', cloth: '#5a8a8a', trim: '#e8f4d8', wing: '#8ac0b8' }, { skin: '#fff0c8', cloth: '#c4646a', trim: '#ffe0a0', wing: '#e89a8a' }],
      head: [['sph', 'skin', 0, 0.36, 0, 0.74, 0.68, 0.7], ['sph', 'fluff', 0, 0.02, 0, 0.94, 0.36, 0.9], ['sph', 'eye', 0.21, 0.4, 0.26, 0.24, 0.3, 0.2], ['sph', 'eye', -0.21, 0.4, 0.26, 0.24, 0.3, 0.2], ['tiny', '#ffffff', 0.25, 0.48, 0.36, 0.07, 0.09, 0.05, { l: 1, em: 0.6 }], ['tiny', '#ffffff', -0.17, 0.48, 0.36, 0.07, 0.09, 0.05, { l: 1, em: 0.6 }], ['fea', 'cloth', 0.36, 0.9, 0.06, 0.26, 0.76, 0.06, { r: [0.2, 0, -0.75] }], ['fea', 'cloth', -0.36, 0.9, 0.06, 0.26, 0.76, 0.06, { r: [0.2, 0, 0.75] }], ['tiny', 'mouth', 0, 0.2, 0.33, 0.12, 0.05, 0.05, { m: 3.4 }]],
      torso: [['fea', 'wing', 0.66, 0.2, -0.42, 0.9, 1.9, 0.08, { r: [0.12, 0.35, -2.7] }], ['fea', 'wing', -0.66, 0.2, -0.42, 0.9, 1.9, 0.08, { r: [0.12, -0.35, 2.7] }], ['tiny', 'trim', 0.8, 0.0, -0.36, 0.34, 0.38, 0.1, { l: 1 }], ['tiny', 'trim', -0.8, 0.0, -0.36, 0.34, 0.38, 0.1, { l: 1 }]] },
    king: { y: 26, scale: 11.5, trophy: 0.9, rest: -0.35, pal: { skin: '#fff2dc', cloth: '#7a4a6a', trim: '#f0c65a', wing: '#e08a4a', wing2: '#5a3a6a', wing3: '#ffe0a0' }, room: 20,
      head(q) { q.two(s => { for (let i = 0; i < 5; i++) q.fea('trim', s * (0.4 + i * 0.15), 0.82 + i * 0.14, 0.08, 0.12, 0.42 - i * 0.03, 0.05, { r: [0.2, 0, -s * (1.5 - i * 0.05)] }); q.cyl('trim', s * 0.6, 1.02, 0.08, 0.06, 1.0, 0.06, { r: [0.1, 0, -s * 0.85] }); q.sph('#5a3a8a', s * 0.21, 0.36, 0.33, 0.15, 0.18, 0.07, { em: 0.2 }); }); q.tor('trim', 0, 0.74, 0.16, 0.34, 0.4, 0.34, { r: [PI / 2, 0, 0] }); q.sph('lamp', 0, 0.74, 0.2, 0.2, 0.2, 0.1, { em: 0.8 }); q.around(12, 0.4, (x, z) => q.sph('fluff', x, -0.02, z, 0.34, 0.36, 0.34)); q.sph('fluff', 0, 0.68, -0.08, 0.6, 0.24, 0.5); },
      seat(q, p) { q.cyl('wall', 0, 1.6, 0, 36, 3.2, 36); q.cyl('wrap', 0, 3.8, 0, 28, 1.4, 28); q.two(s => { q.fea('wing', s * 22, 34, -8, 30, 44, 1, { r: [0, s * 0.22, -s * 0.95] }); q.fea('wing2', s * 17, 14, -8, 24, 34, 1, { r: [0, s * 0.22, -s * 2.0] }); q.cyl('wing3', s * 27, 38, -6.6, 13, 0.6, 13, { r: [PI / 2, 0, 0] }); q.cyl('wing2', s * 27, 38, -6.2, 9, 0.6, 9, { r: [PI / 2, 0, 0] }); q.cyl('lamp', s * 28, 39, -5.8, 3.6, 0.6, 3.6, { r: [PI / 2, 0, 0], em: 0.5 }); q.cyl('wing3', s * 21, 10, -6.6, 8, 0.6, 8, { r: [PI / 2, 0, 0] }); q.cyl('wing', s * 21, 10, -6.2, 4.6, 0.6, 4.6, { r: [PI / 2, 0, 0] }); q.cyl('wood', s * 15, 7, 11, 1.4, 14, 1.4); q.sph('lamp', s * 15, 15, 11, 3.6, 3.6, 3.6, { em: 1 }); }); S.stand(p.at(0, 4, 0), 'cloth', 'trim', 'skin', 0.82); p.around(8, 6, (x, z) => p.sph('fluff', x, 22, z - 0.4, 5, 4.4, 5)); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/spore2.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;

  /* ---------- p0224 · pods and what is in them ---------- */
  settle('p0224', {
    pal: { ground: '#4a7a35', wall: '#7fc23a', wall2: '#5fa02f', wall3: '#a8d85a', pea: '#b8e85a', pea2: '#9ad848', red: '#b8382f', black: '#3a3040', cream: '#f4e6c0', stem: '#4f8a2f', leaf: '#6fb83a', wood: '#7a5a30', road: '#d8c890', curb: '#6f8a3f', plaza: '#e0d09a', lamp: '#f8ffb0', accent: '#ffd23a', rock: '#5f7a4a', dark: '#26301c', rubble: '#7fc23a' },
    air0: ['#3aa0d8', '#f0f4c0', '#ffffff', '#dce4b0', 0.00095, 0.78, [0.58, 0.64, 0.44], 1.28, 2],
    land: { form: 'hills', k: 1.0, near: 285, far: 640 },
    plan: 'rows', road: ['stones', 14],
    kinds: {
      house: { w: [12, 15], h: [17, 22], make(q, w, h, r) { const c = ['wall', 'wall2', 'wall3'][Math.floor(r() * 3)], n = q.at(0, h * 0.47, 0); n.n.r[2] = (r() - 0.5) * 0.2; n.sph(c, 0, 0, -w * 0.06, w * 0.72, h * 0.98, w * 0.6); n.two(s => n.fea(c, s * w * 0.25, 0, w * 0.13, w * 0.24, h * 0.92, w * 0.42, { r: [0, s * 0.5, 0] })); [-0.27, 0.0, 0.26].forEach((y, i) => n.sph(i % 2 ? 'pea' : 'pea2', 0, y * h, w * 0.13, w * (0.4 - Math.abs(y) * 0.3), h * 0.25, w * 0.4)); n.cone('stem', 0, h * 0.5, -w * 0.06, w * 0.24, h * 0.16, w * 0.24); n.lcyl('stem', w * 0.04, h * 0.6, -w * 0.06, 0.8, h * 0.12, 0.8, { r: [0, 0, -0.5] }); q.box('wood', 0, h * 0.15, w * 0.36, w * 0.18, h * 0.2, 0.8); q.two(s => { n.cyl('lamp', s * w * 0.08, h * 0.02, w * 0.33, 1.7, 0.5, 1.9, { r: [PI / 2, 0, 0], g: 1, em: 0.7 }); q.fea('leaf', s * w * 0.34, 1.6, 0, w * 0.44, h * 0.3, 0.7, { r: [0.3, s * 0.4, -s * 1.0] }); }); } },
      tall: { w: [14, 16], h: [40, 52], hp: 140, make(q, w, h, r) { const n = 7, t0 = r() * TAU; for (let i = 0; i < n; i++) q.two(s => { const a = t0 + i * 0.95 + (s > 0 ? PI : 0), b = a + 0.95, R = 1.7 - i * 0.12, x0 = Math.sin(a) * R, z0 = Math.cos(a) * R, x1 = Math.sin(b) * R, z1 = Math.cos(b) * R, L = h * 0.94 / n; q.lcyl(s > 0 ? 'stem' : 'wall2', (x0 + x1) / 2, L * (i + 0.5), (z0 + z1) / 2, 2.4 - i * 0.2, L * 1.12, 2.4 - i * 0.2, { r: [Math.atan2(z1 - z0, L), 0, -Math.atan2(x1 - x0, L)] }); }); for (let i = 0; i < 6; i++) { const a = t0 + i * 2.2, y = h * (0.2 + i * 0.13); if (i % 2) { q.sph('wall3', Math.sin(a) * 5, y - 2, Math.cos(a) * 5, 2.6, 9, 2.6, { r: [0.2, 0, 0.2] }); q.lsph('lamp', Math.sin(a) * 5.4, y - 2, Math.cos(a) * 5.4 + 1, 1.8, 2, 1.8, { g: 1, em: 0.7 }); } else q.fea('leaf', Math.sin(a) * 4.6, y, Math.cos(a) * 4.6, 6, 10, 0.7, { r: [Math.cos(a) * 1.0, a, -Math.sin(a) * 1.0] }); } q.lsph('pea', 0, h * 0.96, 0, 5, 5, 5); q.two(s => q.fea('leaf', s * 3.4, h * 1.02, 0, 3.4, 8, 0.6, { r: [0, 0, -s * 0.9] })); } },
      small: { w: [8, 11], h: [6, 8], empty: true, make(q, w, h, r) { const c = ['red', 'black', 'cream'][Math.floor(r() * 3)]; q.sph(c, -w * 0.2, h * 0.44, 0, w * 0.56, h * 0.9, w * 0.62); q.sph(c, w * 0.2, h * 0.44, 0, w * 0.56, h * 0.9, w * 0.62); q.sph(c, 0, h * 0.5, w * 0.06, w * 0.5, h * 0.8, w * 0.56); q.sph('cream', 0, h * 0.42, w * 0.3, w * 0.2, h * 0.24, w * 0.12); q.sph('#ffffff', -w * 0.22, h * 0.72, w * 0.14, w * 0.14, h * 0.16, w * 0.1, { em: 0.3 }); } },
    },
    lamp: { step: 24, make(q) { q.lcyl('stem', 0, 2.6, 0, 0.4, 5.2, 0.4); q.lcyl('stem', 0, 5.4, 0.5, 0.4, 1.4, 0.4, { r: [0.9, 0, 0] }); q.lsph('lamp', 0, 5.6, 1.4, 1.5, 1.9, 1.5, { em: 0.8 }); q.two(s => q.fea('leaf', s * 1, 6.4, 0.9, 1, 2, 0.2, { r: [0, 0, -s * 0.9] })); } },
    props: { n: 30, radius: 1.5, make(q, r, i) { const c = ['red', 'black', 'cream', 'pea'][i % 4]; q.lsph(c, -0.5, 0.8, 0, 1.6, 1.6, 1.7); q.lsph(c, 0.5, 0.8, 0, 1.6, 1.6, 1.7); q.tiny('cream', 0, 0.8, 0.8, 0.6, 0.4, 0.3); } },
    deco: { n: 46, make(q, r) { const h = 4 + r() * 4; for (let i = 0; i < 3; i++) q.lcyl('wood', Math.sin(i * 2.1) * 0.9, h / 2, Math.cos(i * 2.1) * 0.9, 0.22, h, 0.22, { r: [-Math.cos(i * 2.1) * 0.16, 0, Math.sin(i * 2.1) * 0.16] }); for (let i = 0; i < 4; i++) q.fea('leaf', Math.sin(i * 2.4) * 1.1, h * (0.25 + i * 0.2), Math.cos(i * 2.4) * 1.1, 1.5, 2.2, 0.2, { r: [0.4, i, 0.5] }); q.lsph('wall3', 0.8, h * 0.6, 0.6, 0.7, 2.6, 0.7); } },
    far: { n: 110, from: 315, make(q, r, i) { const h = 24 + r() * 60; if (i % 4 === 0) { for (let k = 0; k < 5; k++) q.lcyl('stem', Math.sin(k * 1.3) * h * 0.06, h * (0.1 + k * 0.2), Math.cos(k * 1.3) * h * 0.06, h * 0.07, h * 0.24, h * 0.07, { r: [0.25 * Math.cos(k), 0, 0.25 * Math.sin(k)] }); for (let k = 0; k < 4; k++) q.fea('leaf', Math.sin(k * 1.7) * h * 0.18, h * (0.3 + k * 0.2), Math.cos(k * 1.7) * h * 0.18, h * 0.2, h * 0.34, 1, { r: [0.9, k * 1.7, 0] }); } else if (i % 4 === 1) { q.sph(['wall', 'wall3'][i % 2], 0, h * 0.34, 0, h * 0.26, h * 0.8, h * 0.24, { r: [0, 0, 0.3] }); } else { q.cyl('wood', 0, h * 0.18, 0, h * 0.07, h * 0.4, h * 0.07); q.sph(i % 3 ? 'stem' : 'leaf', 0, h * 0.5, 0, h * 0.58, h * 0.48, h * 0.58); } } },
    folk: { frame: 'round', w: 0.86, top: 1.15, voice: 'puff', walk: 1.6, run: 6.6, blood: '#7fae3a', cap: '#3f5a1f', base: { pants: '#5a8a3a', leaf: '#6fc03a', dark: '#26301c' },
      pals: [{ skin: '#b0e050', cloth: '#8fcf3f', trim: '#5a9a2f' }, { skin: '#c8443a', cloth: '#a8322a', trim: '#f4e6c0' }, { skin: '#4a4050', cloth: '#3a3040', trim: '#f4e6c0' }, { skin: '#f8ecc8', cloth: '#e8d8a8', trim: '#b8382f' }],
      head: [['sph', 'skin', 0, 0.36, 0, 0.84, 0.86, 0.8], ['cyl', 'leaf', 0, 0.86, 0, 0.08, 0.3, 0.08], ['fea', 'leaf', 0.24, 1.06, 0, 0.28, 0.6, 0.09, { r: [0, 0, -1.0] }], ['fea', 'leaf', -0.24, 1.06, 0, 0.28, 0.6, 0.09, { r: [0, 0, 1.0] }], ['tiny', '#ffffff', 0.17, 0.42, 0.36, 0.2, 0.22, 0.08], ['tiny', '#ffffff', -0.17, 0.42, 0.36, 0.2, 0.22, 0.08], ['tiny', 'eye', 0.17, 0.42, 0.4, 0.1, 0.13, 0.06], ['tiny', 'eye', -0.17, 0.42, 0.4, 0.1, 0.13, 0.06], ['tiny', 'mouth', 0, 0.2, 0.39, 0.18, 0.07, 0.06, { m: 3.4 }]],
      torso: [['sph', 'trim', 0, 0.62, 0.66, 0.5, 0.34, 0.16, { l: 1 }]] },
    king: { y: 30, scale: 12, trophy: 0.92, rest: -0.4, pal: { skin: '#a8e04a', cloth: '#6fb82f', trim: '#ffd23a' }, room: 18,
      head(q) { S.eyes(q, 0.18, 0.44, 0.35, 0.24, 'eye', { lid: 'wall2', slant: -0.24, tip: 0.24 }); q.two(s => { q.fea('leaf', s * 0.44, 1.3, 0, 0.34, 1.0, 0.1, { r: [0, 0, -s * 0.75] }); q.fea('wall2', s * 0.2, 0.7, 0.36, 0.3, 0.1, 0.1, { r: [0, 0, -s * 0.3] }); q.sph('pea2', s * 0.32, 0.22, 0.32, 0.22, 0.18, 0.14); }); q.tor('accent', 0, 0.76, 0, 0.62, 0.8, 0.6); q.around(8, 0.28, (x, z, a, i) => { q.cone('accent', x, 0.9, z, 0.12, 0.26, 0.12); if (i % 2 === 0) q.sph(i % 4 ? 'red' : 'black', x * 1.2, 0.79, z * 1.2, 0.11, 0.1, 0.09); }); q.sph('pea2', 0, 0.3, 0.42, 0.16, 0.15, 0.14); q.lsph('#ffffff', -0.24, 0.66, 0.24, 0.12, 0.1, 0.06, { em: 0.5 }); },
      seat(q, p) { q.cyl('stem', 0, 1.2, 0, 34, 2.4, 34); q.sph('wall2', 0, 23, -9, 30, 58, 17); q.two(s => { q.fea('wall', s * 13, 23, -1, 9, 55, 18, { r: [0, s * 0.55, 0] }); q.fea('leaf', s * 20, 6, 5, 11, 20, 1, { r: [0.4, s * 0.5, -s * 0.9] }); }); q.cone('stem', 0, 53, -9, 9, 11, 9); q.cyl('stem', 2, 60, -9, 2.4, 8, 2.4, { r: [0, 0, -0.4] }); p.sph('pea', 0, 9.6, 0, 17, 16, 15); p.sph('pea2', 0, 21.4, -0.6, 14, 13, 12.4); p.two(s => { p.sph('eye', s * 2.4, 11, 7.2, 1.6, 0.5, 0.8); p.fea('leaf', s * 8.6, 21, 3, 4, 9, 1, { r: [0.4, 0, s * 1.2] }); }); p.sph('mouth', 0, 8.6, 7.4, 1.8, 1.4, 0.8); p.cyl('trim', 0, 15.8, 0.2, 10, 1.2, 9); } },
  });

  /* ---------- p0257 · a street of remedies ---------- */
  const bottle = (q, c, c2, x, y, z, w, h, cork = 1) => { q.cyl(c, x, y + h * 0.3, z, w, h * 0.6, w, { a: 0.42 }); q.cyl(c2, x, y + h * 0.22, z, w * 0.88, h * 0.4, w * 0.88, { em: 0.3 }); q.dome(c, x, y + h * 0.6, z, w, h * 0.32, w, { a: 0.42 }); q.cyl(c, x, y + h * 0.82, z, w * 0.34, h * 0.26, w * 0.34, { a: 0.55 }); if (cork) q.cyl('cork', x, y + h * 0.98, z, w * 0.36, h * 0.13, w * 0.36); };
  settle('p0257', {
    pal: { ground: '#3f7a62', wall: '#b8742a', wall2: '#5a3f9a', wall3: '#1f8a8a', wall4: '#4f8f3a', liq: '#ffa52a', liq2: '#b06aff', liq3: '#3fe0d0', liq4: '#a8f04a', cork: '#c9965a', label: '#f4e8c8', wood: '#5a3a2a', roof: '#8a2f3a', road: '#c4b48c', curb: '#3f5a4c', plaza: '#ccbc94', lamp: '#d8ff7a', accent: '#d9b04a', rock: '#3f6a5a', dark: '#242028', rubble: '#b8742a' },
    air0: ['#1f7f9a', '#c8f4b8', '#ecffe0', '#a4dcb4', 0.001, 0.8, [-0.6, 0.56, 0.42], 1.24, 2], air: ['#c8ff8a', 110, 0.26, -36, 0.8],
    land: { form: 'crags', k: 0.5, near: 290, far: 640 },
    plan: 'avenue', road: ['slabs', 14],
    kinds: {
      house: { w: [12, 15], h: [18, 23], make(q, w, h, r) { const k = Math.floor(r() * 4), c = ['wall', 'wall2', 'wall3', 'wall4'][k], l = ['liq', 'liq2', 'liq3', 'liq4'][k]; q.cyl('wood', 0, 0.6, 0, w * 0.98, 1.2, w * 0.98); bottle(q, c, l, 0, 1, 0, w * 0.86, h * 0.96); q.box('label', 0, h * 0.42, w * 0.4, w * 0.5, h * 0.24, 1.6); q.box('roof', 0, h * 0.47, w * 0.425, w * 0.34, h * 0.03, 1.6); q.box('dark', 0, h * 0.4, w * 0.425, w * 0.38, h * 0.016, 1.6); q.box('dark', 0, h * 0.36, w * 0.425, w * 0.3, h * 0.016, 1.6); S.door(q, 'wood', w * 0.24, h * 0.24, w * 0.43, 'accent'); q.tor('accent', 0, h * 0.75, 0, w * 0.34, w * 0.34, w * 0.34); q.two(s => q.lsph('lamp', s * w * 0.22, h * (0.24 + r() * 0.2), w * 0.2, 1.2, 1.2, 1.2, { g: 1, em: 1 })); }, falls: { wait: 0.1, emit: [36, 'liq3', 20, 1.6], note: [[1500, 0.5, 0.1, 0, 0.8], [2100, 0.4, 0.08, 0.06, 0.8]], noise: [0.5, 0.2, 5200, 'highpass', 2400] } },
      tall: { w: [13, 15], h: [36, 48], hp: 110, make(q, w, h, r) { const k = Math.floor(r() * 4), cs = ['wall', 'wall2', 'wall3', 'wall4'], ls = ['liq', 'liq2', 'liq3', 'liq4']; q.box('wood', 0, 1, 0, w * 0.9, 2, w * 0.9); q.sph(cs[k], 0, h * 0.2, 0, w * 0.94, h * 0.36, w * 0.94, { a: 0.42 }); q.sph(ls[k], 0, h * 0.16, 0, w * 0.8, h * 0.24, w * 0.8, { em: 0.35 }); q.cyl(cs[k], 0, h * 0.5, 0, w * 0.3, h * 0.36, w * 0.3, { a: 0.5 }); for (let i = 0; i < 4; i++) q.tor(ls[k], 0, h * (0.38 + i * 0.075), 0, w * 0.42, 3.4, w * 0.42, { r: [0.12, 0, 0.1], em: 0.3 }); q.sph(cs[(k + 1) % 4], 0, h * 0.77, 0, w * 0.62, h * 0.22, w * 0.62, { a: 0.42 }); q.sph(ls[(k + 1) % 4], 0, h * 0.745, 0, w * 0.52, h * 0.14, w * 0.52, { em: 0.35 }); q.cyl('cork', 0, h * 0.92, 0, w * 0.24, h * 0.09, w * 0.24); q.two(s => q.two(t => q.lcyl('accent', s * w * 0.42, h * 0.42, t * w * 0.42, 0.7, h * 0.84, 0.7, { r: [-t * 0.06, 0, s * 0.06] }))); q.lsph('lamp', 0, h * 0.76, w * 0.2, 1.8, 1.8, 1.8, { g: 1, em: 1 }); }, falls: { wait: 0.1, emit: [60, 'liq2', 26, 2], wave: 'liq2', note: [[1100, 0.7, 0.12, 0, 0.8], [1650, 0.6, 0.1, 0.07, 0.8]], noise: [0.6, 0.24, 5200, 'highpass', 2000] } },
      small: { w: [8, 10], h: [8, 10], empty: true, make(q, w, h, r) { q.box('wood', 0, h * 0.4, 0, w * 0.84, h * 0.8, w * 0.44); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { q.box('cork', (i - 1) * w * 0.26, h * (0.24 + j * 0.34), w * 0.225, w * 0.22, h * 0.26, 0.3); q.tiny('accent', (i - 1) * w * 0.26, h * (0.24 + j * 0.34), w * 0.25, 0.6, 0.6, 0.5); } for (let i = 0; i < 3; i++) { q.lcyl(['liq', 'liq2', 'liq3'][i], (i - 1) * w * 0.26, h * 0.92, 0, w * 0.14, h * 0.24, w * 0.14, { em: 0.4 }); q.lcyl('cork', (i - 1) * w * 0.26, h * 1.08, 0, w * 0.07, h * 0.1, w * 0.07); } } },
    },
    lamp: { step: 25, make(q, r) { q.lcyl('dark', 0, 3.2, 0, 0.4, 6.4, 0.4); q.box('dark', 0, 6.3, 0.8, 0.3, 0.3, 2); const c = ['liq', 'liq2', 'liq3', 'liq4'][Math.floor(r() * 4)]; q.lsph(c, 0, 4.7, 1.6, 1.6, 1.7, 1.6, { em: 0.8 }); q.lcyl(c, 0, 5.7, 1.6, 0.5, 0.8, 0.5, { em: 0.5 }); q.lcyl('cork', 0, 6.1, 1.6, 0.56, 0.3, 0.56); } },
    props: { n: 28, radius: 1.6, make(q, r, i) { const c = ['liq', 'liq2', 'liq3', 'liq4'][i % 4]; if (i % 3) { q.lcyl(c, 0, 0.9, 0, 1.5, 1.8, 1.5, { em: 0.3 }); q.lcyl(c, 0, 2.1, 0, 0.5, 0.8, 0.5, { em: 0.3 }); q.lcyl('cork', 0, 2.6, 0, 0.6, 0.4, 0.6); q.box('label', 0, 1, 0.7, 0.9, 0.8, 0.2); } else { q.box('wood', 0, 0.9, 0, 2.4, 1.8, 1.8); q.box('cork', 0, 1.84, 0, 2, 0.1, 1.4); } } },
    deco: { n: 40, make(q, r, i) { const c = ['wall2', 'roof', 'wall4'][i % 3]; for (let k = 0; k < 3; k++) { const x = (r() - 0.5) * 3, z = (r() - 0.5) * 3, h = 1 + r() * 2.4; q.lcyl('label', x, h / 2, z, 0.5, h, 0.5); q.ldome(c, x, h * 0.9, z, 1.7, 1.6, 1.7); } } },
    far: { n: 90, from: 325, make(q, r, i) { const h = 26 + r() * 50, k = i % 4; if (i % 3 === 0) { q.cyl(['wall', 'wall2', 'wall3', 'wall4'][k], 0, h * 0.26, 0, h * 0.34, h * 0.56, h * 0.34, { em: 0.1 }); q.dome(['wall', 'wall2', 'wall3', 'wall4'][k], 0, h * 0.54, 0, h * 0.34, h * 0.24, h * 0.34, { em: 0.1 }); q.lcyl('cork', 0, h * 0.74, 0, h * 0.12, h * 0.2, h * 0.12); } else if (i % 3 === 1) { q.lcyl('label', 0, h * 0.3, 0, h * 0.12, h * 0.64, h * 0.12); q.dome(['wall2', 'roof', 'wall4'][i % 3], 0, h * 0.56, 0, h * 0.6, h * 0.44, h * 0.6); } else q.hex('rock', 0, h * 0.24, 0, h * 0.6, h * 0.66, h * 0.5, { r: [0.1, 0, 0.14] }); } },
    folk: { frame: 'coat', w: 0.88, top: 1.35, voice: 'caw', blood: '#5a2a4a', cap: '#1f1a24', base: { dark: '#242028', beak: '#d8c8a0', glass: '#9affc8' },
      pals: [{ skin: '#c9b48a', cloth: '#3a3444', trim: '#d9b04a' }, { skin: '#c9b48a', cloth: '#5a2f3a', trim: '#c9965a', beak: '#b8a078' }, { skin: '#c9b48a', cloth: '#2f4a4a', trim: '#a8f04a', beak: '#e8dcc0' }, { skin: '#c9b48a', cloth: '#5a4a2a', trim: '#f4e8c8', beak: '#3a3234' }],
      head: [['sph', 'cloth', 0, 0.36, -0.04, 0.72, 0.76, 0.72], ['cone', 'beak', 0, 0.2, 0.62, 0.34, 0.92, 0.34, { r: [PI / 2 + 0.35, 0, 0] }], ['cyl', 'dark', 0.2, 0.44, 0.3, 0.26, 0.1, 0.26, { r: [PI / 2, 0, 0] }], ['cyl', 'dark', -0.2, 0.44, 0.3, 0.26, 0.1, 0.26, { r: [PI / 2, 0, 0] }], ['cyl', 'glass', 0.2, 0.44, 0.345, 0.19, 0.06, 0.19, { r: [PI / 2, 0, 0], em: 0.5 }], ['cyl', 'glass', -0.2, 0.44, 0.345, 0.19, 0.06, 0.19, { r: [PI / 2, 0, 0], em: 0.5 }], ['cyl', 'dark', 0, 0.72, 0, 1.06, 0.07, 1.06], ['cyl', 'dark', 0, 0.94, 0, 0.6, 0.42, 0.6], ['cyl', 'trim', 0, 0.8, 0, 0.63, 0.1, 0.63]],
      hand: [['cyl', 'trim', 0, -0.78, 0.1, 0.18, 0.3, 0.18, { l: 1 }], ['cyl', 'glass', 0, -0.98, 0.1, 0.24, 0.26, 0.24, { em: 0.5, l: 1 }]] },
    king: { y: 25, scale: 12, trophy: 0.84, rest: -0.4, pal: { cloth: '#4a2a5a', trim: '#d9b04a', skin: '#c9b48a', beak: '#e8d8b0' }, room: 20,
      head(q) { q.cyl('dark', 0, 0.74, 0, 1.3, 0.08, 1.3); q.cyl('cloth', 0, 1.18, 0, 0.72, 0.9, 0.72); q.cyl('dark', 0, 1.64, 0, 0.8, 0.08, 0.8); q.cyl('trim', 0, 0.84, 0, 0.76, 0.14, 0.76); [['liq', -0.24], ['liq3', 0], ['liq2', 0.24]].forEach(([c, x], i) => { q.cyl(c, x, 0.98, 0.36 - Math.abs(x) * 0.3, 0.14, 0.28, 0.14, { em: 0.6 }); q.cyl('cork', x, 1.15, 0.36 - Math.abs(x) * 0.3, 0.08, 0.08, 0.08); }); q.fea('liq4', 0.42, 1.24, -0.06, 0.26, 1.0, 0.08, { r: [0, 0, -0.5], em: 0.15 }); q.two(s => { q.tor('trim', s * 0.2, 0.44, 0.34, 0.3, 0.6, 0.3, { r: [PI / 2, 0, 0] }); q.tiny('dark', s * 0.18, 0.44, 0.39, 0.08, 0.1, 0.05); q.tiny('dark', s * 0.08, 0.22, 0.72, 0.06, 0.05, 0.12); }); q.tor('trim', 0, 0.16, 0.7, 0.25, 0.5, 0.25, { r: [PI / 2 + 0.35, 0, 0] }); },
      seat(q, p) { q.box('wood', 0, 4.6, 0, 34, 3, 26); q.two(s => q.two(t => { q.cyl('dark', s * 18, 4.4, t * 9, 9, 1.6, 9, { r: [0, 0, PI / 2] }); q.cyl('accent', s * 19, 4.4, t * 9, 3, 1.2, 3, { r: [0, 0, PI / 2] }); })); q.box('wood', 0, 19, -11, 34, 27, 3); for (let j = 0; j < 2; j++) { q.box('accent', 0, 13 + j * 11, -8.4, 33, 0.8, 4); for (let i = 0; i < 6; i++) { if (i === 2 || i === 3) continue; const x = (i - 2.5) * 5.4, c = ['liq', 'liq2', 'liq3', 'liq4'][(i + j) % 4]; q.cyl(c, x, 16.6 + j * 11, -8, 3.6, 6, 3.6, { em: 0.35 }); q.cyl(c, x, 20.4 + j * 11, -8, 1.3, 2, 1.3, { em: 0.35 }); q.cyl('cork', x, 21.6 + j * 11, -8, 1.6, 1, 1.6); } } q.two(s => q.cyl('accent', s * 16, 24, 9, 1, 38, 1)); for (let i = 0; i < 7; i++) q.box(i % 2 ? 'label' : 'roof', (i - 3) * 5.2, 43.5 - Math.abs(i - 3) * 0.6, -1, 5.2, 0.8, 27, { r: [0, 0, -(i - 3) * 0.09] }); S.sit(p.at(0, 5.4, 1), 'cloth', 'trim', 'skin', 0.9); } },
  });

  /* ---------- p0370 · up in the branches ---------- */
  settle('p0370', {
    pal: { ground: '#5a6a34', wall: '#c08a50', wall2: '#a06f3c', wood: '#6f4a2a', wood2: '#8a6038', roof: '#c8a050', leaf: '#5f9a35', leaf2: '#e0a02a', leaf3: '#d0602a', road: '#b08a58', curb: '#6a4a2c', plaza: '#a88454', lamp: '#ffe07a', accent: '#ffb52f', rock: '#6a6a50', dark: '#2a2018', red: '#c8402f', white: '#fff4dc', rubble: '#8a6038' },
    air0: ['#4f9ac0', '#ffe8b0', '#fffbe8', '#e8d8a4', 0.00105, 0.8, [0.66, 0.5, 0.42], 1.28, 2], air: ['#ffb84a', 100, 0.36, 64],
    land: { form: 'hills', k: 1.0, near: 280, far: 620 },
    plan: 'scatter', road: ['planks', 14],
    kinds: {
      house: { w: [14, 17], h: [24, 31], make(q, w, h, r) { const c = ['leaf', 'leaf', 'leaf2', 'leaf3'][Math.floor(r() * 4)]; q.tap('wood', 0, h * 0.4, 0, w * 0.26, h * 0.82, w * 0.26); q.around(3, w * 0.15, (x, z, a) => q.lcone('wood', x, h * 0.08, z, w * 0.16, h * 0.24, w * 0.16, { r: [-Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5] }), r()); q.cyl('wood2', 0, h * 0.42, w * 0.1, w * 0.86, 1, w * 0.86); q.two(s => q.lcyl('wood', s * w * 0.2, h * 0.34, w * 0.16, 0.9, h * 0.2, 0.9, { r: [0, 0, -s * 0.8] })); q.cyl('wall', 0, h * 0.52, w * 0.12, w * 0.54, h * 0.2, w * 0.54); q.cone('roof', 0, h * 0.68, w * 0.12, w * 0.8, h * 0.16, w * 0.8); q.box('dark', 0, h * 0.5, w * 0.385, w * 0.14, h * 0.13, 0.5); q.two(s => q.box('lamp', s * w * 0.14, h * 0.53, w * 0.355, 1.6, 1.8, 0.6, { r: [0, s * 0.55, 0], g: 1, em: 0.8 })); q.lcyl('wood2', 0, h * 0.21, w * 0.5, 0.5, h * 0.44, 0.5, { r: [-0.06, 0, 0] }); for (let i = 0; i < 4; i++) q.box('wood2', 0, h * (0.07 + i * 0.09), w * 0.5, w * 0.16, 0.5, 0.5); q.sph(c, 0, h * 0.93, -w * 0.12, w * 0.98, h * 0.3, w * 0.9); q.sph(c, -w * 0.34, h * 0.78, -w * 0.2, w * 0.6, h * 0.24, w * 0.6); q.sph(c, w * 0.36, h * 0.8, -w * 0.12, w * 0.56, h * 0.22, w * 0.56); }, falls: { emit: [40, 'leaf', 16, 2.4, false] } },
      tall: { w: [16, 18], h: [44, 56], hp: 180, make(q, w, h, r) { const c = ['leaf', 'leaf2', 'leaf3'][Math.floor(r() * 3)]; q.tap('wood', 0, h * 0.4, 0, w * 0.42, h * 0.84, w * 0.42); q.around(5, w * 0.24, (x, z, a) => q.lcone('wood', x, h * 0.05, z, w * 0.2, h * 0.2, w * 0.2, { r: [-Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6] })); for (let i = 0; i < 3; i++) { const y = h * (0.24 + i * 0.19), a = i * 2.2, x = Math.sin(a) * w * 0.24, z = Math.cos(a) * w * 0.24; q.cyl('wood2', x * 0.6, y, z * 0.6, w * (0.86 - i * 0.12), 0.9, w * (0.86 - i * 0.12)); q.cyl('wall', x, y + h * 0.05, z, w * 0.3, h * 0.09, w * 0.3); q.cone('roof', x, y + h * 0.125, z, w * 0.42, h * 0.07, w * 0.42); q.lsph('lamp', x * 1.7, y + h * 0.05, z * 1.7, 1.6, 2, 1.6, { g: 1, em: 1 }); } q.sph(c, 0, h * 0.9, 0, w * 1.06, h * 0.26, w * 1.06); q.sph(c, w * 0.3, h * 0.78, w * 0.1, w * 0.66, h * 0.18, w * 0.66); q.sph(c, -w * 0.32, h * 0.8, -w * 0.12, w * 0.7, h * 0.18, w * 0.7); S.door(q, 'dark', w * 0.2, h * 0.12, w * 0.215, 'wood2'); }, falls: { wait: 0.5, emit: [70, 'leaf2', 20, 2.8, false], boom: 1.4 } },
      small: { w: [8, 10], h: [7, 9], empty: true, make(q, w, h, r) { if (r() < 0.5) { q.cyl('wood', 0, h * 0.34, 0, w * 0.66, h * 0.7, w * 0.66); q.cyl('wall', 0, h * 0.7, 0, w * 0.58, 0.4, w * 0.58); q.halo('wood2', 0, h * 0.72, 0, w * 0.26, 4, w * 0.26); q.box('dark', 0, h * 0.24, w * 0.32, w * 0.22, h * 0.42, 0.6); q.ldome('red', w * 0.3, h * 0.7, 0, w * 0.34, h * 0.3, w * 0.34); q.tiny('white', w * 0.34, h * 0.82, w * 0.1, 0.8, 0.6, 0.8); } else { q.cyl('white', 0, h * 0.34, 0, w * 0.28, h * 0.68, w * 0.28); q.dome('red', 0, h * 0.58, 0, w * 0.96, h * 0.7, w * 0.96); q.around(5, w * 0.32, (x, z) => q.lsph('white', x, h * 0.8, z, 1.4, 0.9, 1.4)); } } },
    },
    lamp: { step: 24, make(q) { q.lcyl('wood', 0, 2.6, 0, 0.5, 5.4, 0.5, { r: [0.06, 0, 0.05] }); q.lcyl('wood', 0, 5, 0.9, 0.3, 2, 0.3, { r: [1.1, 0, 0] }); q.lsph('lamp', 0, 4.3, 1.7, 1.2, 1.4, 1.2, { em: 1 }); q.lcyl('dark', 0, 5, 1.7, 0.7, 0.3, 0.7); } },
    props: { n: 28, radius: 1.6, make(q, r, i) { if (i % 2) { q.lcyl('wood', 0, 0.7, 0, 1.4, 3, 1.4, { r: [PI / 2, 0, 0] }); q.lcyl('wall', 0, 0.7, 1.5, 1.2, 0.1, 1.2, { r: [PI / 2, 0, 0] }); } else { q.lsph('wood2', 0, 0.8, 0, 1.4, 1.7, 1.4); q.ldome('wood', 0, 1.1, 0, 1.6, 1, 1.6); q.lcyl('wood', 0, 1.8, 0, 0.2, 0.5, 0.2); } } },
    deco: { n: 50, make(q, r, i) { if (i % 2) for (let k = 0; k < 4; k++) q.fea(['leaf', 'leaf2', 'leaf3'][(i + k) % 3], (r() - 0.5) * 3, 1, (r() - 0.5) * 3, 0.8, 2.6 + r(), 0.2, { r: [(r() - 0.5), r() * 3, (r() - 0.5)] }); else { const h = 1.6 + r() * 2; q.lcyl('white', 0, h / 2, 0, 0.5, h, 0.5); q.ldome('red', 0, h * 0.9, 0, 2, 1.7, 2); } } },
    far: { n: 170, from: 300, pow: 0.9, make(q, r, i) { const h = 26 + r() * 48, c = ['leaf', 'leaf', 'leaf2', 'leaf3'][i % 4]; q.cyl('wood', 0, h * 0.24, 0, h * 0.09, h * 0.52, h * 0.09); q.sph(c, 0, h * 0.62, 0, h * 0.6, h * 0.46, h * 0.6); q.sph(c, h * 0.14, h * 0.82, 0, h * 0.4, h * 0.34, h * 0.4); } },
    folk: { frame: 'stout', w: 0.82, top: 1.25, voice: 'croak', blood: '#8a6a2a', cap: '#c08a50', base: { pants: '#6f4a2a', dark: '#2a2018', ring: '#e0b878', mouth: '#2a1810' },
      pals: [{ skin: '#8a6038', cloth: '#5f8a3a', trim: '#e0a02a', leaf: '#7fc04a' }, { skin: '#6f4a2a', cloth: '#c0602a', trim: '#ffe07a', leaf: '#f0b02f' }, { skin: '#a07848', cloth: '#3f6a6a', trim: '#c8a050', leaf: '#e0702a' }, { skin: '#d8c8a8', cloth: '#7a4a5a', trim: '#8a6038', leaf: '#8fc04a', ring: '#f4e4c0' }],
      head: [['cyl', 'skin', 0, 0.42, 0, 0.78, 0.86, 0.76], ['cyl', 'ring', 0, 0.86, 0, 0.68, 0.05, 0.66], ['cyl', 'skin', 0.38, 0.78, 0, 0.14, 0.42, 0.14, { r: [0, 0, -0.9] }], ['fea', 'leaf', 0.66, 0.98, 0, 0.26, 0.44, 0.08, { r: [0, 0, -0.5] }], ['tiny', '#ffffff', 0.17, 0.5, 0.35, 0.22, 0.2, 0.1], ['tiny', '#ffffff', -0.17, 0.5, 0.35, 0.22, 0.2, 0.1], ['tiny', 'eye', 0.17, 0.5, 0.4, 0.1, 0.12, 0.06], ['tiny', 'eye', -0.17, 0.5, 0.4, 0.1, 0.12, 0.06], ['cyl', 'skin', 0, 0.36, 0.44, 0.15, 0.3, 0.15, { r: [PI / 2, 0, 0], l: 1 }], ['box', 'mouth', 0, 0.18, 0.375, 0.28, 0.07, 0.06, { m: 3.2 }]] },
    king: { y: 26, scale: 13, trophy: 0.84, rest: -0.4, pal: { skin: '#8a5c34', cloth: '#a8432a', trim: '#ffe07a', leaf: '#8fd04a', ring: '#e8c088' }, room: 20,
      head(q) { q.cyl('ring', 0, 0.885, 0, 0.5, 0.05, 0.48); q.tor('skin', 0, 0.89, 0, 0.34, 0.24, 0.34); q.tor('skin', 0, 0.9, 0, 0.56, 0.24, 0.55); q.sph('white', 0, 1.0, -0.26, 0.96, 0.5, 0.56); q.sph('white', 0, 1.34, -0.3, 0.44, 0.42, 0.42); q.two(s => { q.sph('white', s * 0.42, 0.74, -0.14, 0.34, 0.5, 0.5); q.tor('trim', s * 0.18, 0.47, 0.42, 0.29, 0.4, 0.29, { r: [PI / 2, 0, 0] }); q.sph('white', s * 0.18, 0.66, 0.38, 0.26, 0.08, 0.1, { r: [0, 0, s * 0.15] }); for (let i = 0; i < 2; i++) q.box('dark', s * (0.3 + i * 0.03), 0.34 - i * 0.08, 0.31, 0.16, 0.025, 0.05, { r: [0, s * 0.8, s * 0.3] }); q.cyl('wood', s * 0.16, 1.44, -0.3, 0.05, 1.0, 0.05, { r: [0, 0, s * 1.0] }); }); q.box('trim', 0, 0.47, 0.44, 0.1, 0.03, 0.03); q.cyl('skin', 0, 0.33, 0.52, 0.2, 0.44, 0.2, { r: [PI / 2 - 0.2, 0, 0] }); q.sph('leaf3', 0, 0.38, 0.74, 0.2, 0.18, 0.18); q.tor('wood2', 0.02, 1.2, 0.12, 0.44, 0.9, 0.44); q.sph('white', 0.08, 1.24, 0.12, 0.17, 0.2, 0.17); q.sph('leaf2', -0.1, 1.24, 0.14, 0.16, 0.18, 0.16); },
      seat(q, p) { q.two(s => { q.tor('wood', s * 11, 9, 0, 2.6, 26, 34, { r: [0, 0, 0] }); for (let i = -3; i <= 3; i++) q.cyl('wood', s * 12, 2.4 + i * i * 0.5, i * 4.6, 2.4, 5.4, 2.4, { r: [PI / 2 - i * 0.2, 0, 0] }); q.cyl('wood2', s * 12, 20, -9, 2.6, 34, 2.6, { r: [-0.16, 0, s * 0.05] }); q.cyl('wood2', s * 12, 15, 2, 2.4, 20, 2.4, { r: [PI / 2, 0, 0] }); q.cyl('wood2', s * 12, 10, 10, 2, 10, 2); q.sph('leaf', s * 13, 38, -12, 8, 7, 8); }); for (let i = -2; i <= 2; i++) q.cyl('wood2', i * 4.4, 21, -9.4, 1.8, 30, 1.8, { r: [-0.16, 0, 0] }); q.box('wood2', 0, 36, -12, 27, 4, 2.4); q.box('wood2', 0, 7.4, 0, 24, 2, 18); S.sit(p.at(0, 5.4, 0), 'cloth', 'trim', 'skin', 0.96); p.box('leaf2', 0, 13.8, 7, 14, 0.9, 11); for (let i = -2; i <= 2; i++) p.box(i % 2 ? 'red' : 'white', i * 2.7, 14.3, 7, 2.2, 0.3, 11.2); } },
  });

  /* ---------- p0427 · mounds, and a general in lacquer ---------- */
  settle('p0427', {
    pal: { ground: '#9a5f38', wall: '#c8763f', wall2: '#a85c30', wall3: '#e09a5a', shell: '#1f5a5f', shell2: '#7a2a3a', brass: '#e0aa3a', leaf: '#6f9a3a', wood: '#5a3a24', road: '#d89a62', curb: '#8a4f2c', plaza: '#dca26c', lamp: '#ffd86a', accent: '#e0aa3a', rock: '#7a4a2f', dark: '#2a1a18', egg: '#fff0d8', rubble: '#c8763f' },
    air0: ['#3f8ac8', '#ffd8a8', '#fff0dc', '#ecc498', 0.001, 0.78, [0.64, 0.6, 0.4], 1.3, 2],
    land: { form: 'dunes', k: 0.9, near: 290, far: 640 },
    plan: 'cross', cross: true, road: ['strip', 15],
    kinds: {
      house: { w: [14, 18], h: [15, 20], make(q, w, h, r) { const c = ['wall', 'wall2', 'wall3'][Math.floor(r() * 3)]; q.fru(c, 0, h * 0.24, 0, w * 0.96, h * 0.5, w * 0.92); q.dome(c, 0, h * 0.42, 0, w * 0.6, h * 0.56, w * 0.58); for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(), R = w * 0.3; q.cone(c, Math.sin(a) * R, h * (0.42 + (i % 2) * 0.14), Math.cos(a) * R, w * 0.32, h * (0.66 + (i % 3) * 0.2), w * 0.32, { r: [Math.cos(a) * 0.14, 0, -Math.sin(a) * 0.14] }); } q.cyl('dark', 0, h * 0.14, w * 0.4, w * 0.26, 3, h * 0.28, { r: [PI / 2, 0, 0] }); q.two(s => { q.cyl('dark', s * w * 0.21, h * 0.4, w * 0.3, 3, 2.4, 3, { r: [PI / 2 - 0.4, 0, 0] }); q.cyl('lamp', s * w * 0.21, h * 0.4, w * 0.315, 2.1, 2.4, 2.1, { r: [PI / 2 - 0.4, 0, 0], g: 1, em: 0.8 }); }); } },
      tall: { w: [15, 17], h: [40, 54], hp: 190, make(q, w, h, r) { q.fru('wall2', 0, h * 0.06, 0, w * 0.98, h * 0.13, w * 0.98); for (let i = 0; i < 6; i++) { const a = i * 1.05 + r() * 0.4, R = i ? w * 0.26 : 0, k = i ? 0.5 + r() * 0.34 : 1; q.cone(i % 2 ? 'wall' : 'wall3', Math.sin(a) * R, h * k * 0.48, Math.cos(a) * R, w * (i ? 0.36 : 0.54), h * k, w * (i ? 0.36 : 0.54), { r: [Math.cos(a) * (i ? 0.05 : 0), 0, -Math.sin(a) * (i ? 0.05 : 0)] }); } for (let i = 0; i < 5; i++) { const y = h * (0.12 + i * 0.12), a = (i % 2 ? 0.4 : -0.3); q.cyl('dark', Math.sin(a) * w * 0.26, y, w * (0.32 - i * 0.05), 2.4, 2, 2.8, { r: [PI / 2, 0, 0] }); q.cyl('lamp', Math.sin(a) * w * 0.26, y, w * (0.325 - i * 0.05), 1.7, 2, 2, { r: [PI / 2, 0, 0], g: 1, em: 0.8 }); } S.flag(q, 'wood', 'shell2', 0, h * 0.94, 0, h * 0.14, 5); } },
      small: { w: [9, 11], h: [6, 8], empty: true, make(q, w, h, r) { if (r() < 0.5) { for (let i = 0; i < 6; i++) q.lsph('egg', (i % 3 - 1) * w * 0.26, h * (0.24 + (i > 2 ? 0.34 : 0)), (i % 2 - 0.5) * w * 0.22, w * 0.28, h * 0.5, w * 0.28); q.cyl('wall2', 0, 0.5, 0, w * 0.96, 1, w * 0.8); } else { q.two(s => q.lcyl('wood', s * w * 0.38, h * 0.4, 0, 0.6, h * 0.8, 0.6)); for (let i = 0; i < 3; i++) q.fea('leaf', (i - 1) * w * 0.24, h * 0.84, 0, w * 0.34, w * 0.9, 0.5, { r: [PI / 2 + 0.1 * (i - 1), 0, (i - 1) * 0.2] }); q.box('wood', 0, h * 0.3, 0, w * 0.6, h * 0.1, w * 0.4); } } },
    },
    lamp: { step: 26, make(q) { q.lcone('wall2', 0, 2.2, 0, 2.6, 4.8, 2.6); q.lsph('lamp', 0, 4.9, 0, 1.5, 1.7, 1.5, { em: 1 }); q.two(s => q.lcyl('dark', s * 0.9, 5.1, 0, 0.24, 2, 0.24, { r: [0, 0, s * 0.35] })); } },
    props: { n: 26, radius: 1.6, make(q, r, i) { if (i % 3 === 0) { q.lsph('egg', 0, 1, 0, 1.6, 2, 1.6); } else if (i % 3 === 1) { q.fea('leaf', 0, 1.2, 0, 2.4, 3.6, 0.3, { r: [0.5, 0, 0.2] }); q.lcyl('leaf', 0, 0.3, 0, 0.3, 1.2, 0.3); } else { q.lsph('wall3', 0, 0.8, 0, 2, 1.7, 2); q.lsph('dark', 0, 1.2, 0.7, 0.7, 0.7, 0.5); } } },
    deco: { n: 30, make(q, r) { const h = 4 + r() * 6; q.lcone('wall2', 0, h * 0.44, 0, h * 0.5, h, h * 0.46, { r: [0.05, 0, 0.08] }); q.lcone('wall', h * 0.2, h * 0.26, 0, h * 0.36, h * 0.62, h * 0.34, { r: [0, 0, -0.16] }); } },
    far: { n: 100, from: 325, make(q, r, i) { const h = 26 + r() * 70; if (i % 3) { q.cone('rock', 0, h * 0.42, 0, h * 0.36, h, h * 0.34, { r: [0, 0, (r() - 0.5) * 0.2] }); q.cone('wall2', h * 0.14, h * 0.28, 0, h * 0.28, h * 0.68, h * 0.28, { r: [0, 0, -0.14] }); q.cone('wall2', -h * 0.12, h * 0.2, h * 0.1, h * 0.24, h * 0.5, h * 0.24); } else { q.cyl('wood', 0, h * 0.2, 0, h * 0.06, h * 0.44, h * 0.06); for (let k = 0; k < 5; k++) q.fea('leaf', Math.sin(k * 1.26) * h * 0.2, h * 0.46, Math.cos(k * 1.26) * h * 0.2, h * 0.16, h * 0.5, 0.8, { r: [Math.cos(k * 1.26) * 1.2, 0, -Math.sin(k * 1.26) * 1.2] }); } } },
    folk: { frame: 'stout', w: 0.94, top: 1.05, voice: 'click', run: 6.2, blood: '#5a8a3a', cap: '#5a2a1f', base: { pants: '#2a1a18', dark: '#2a1a18', brass: '#e0aa3a', skin: '#3a2624' },
      pals: [{ cloth: '#1f6a6a', trim: '#e0aa3a' }, { cloth: '#8a2a3a', trim: '#ffd86a' }, { cloth: '#3a3a7a', trim: '#e0aa3a' }, { cloth: '#4a6a2a', trim: '#fff0d8' }],
      head: [['sph', 'cloth', 0, 0.36, 0, 0.84, 0.68, 0.78], ['sph', 'skin', 0, 0.26, 0.2, 0.62, 0.46, 0.46], ['cyl', 'skin', 0, 0.78, 0.42, 0.15, 0.62, 0.15, { r: [0.75, 0, 0] }], ['cyl', 'skin', 0.12, 1.06, 0.68, 0.1, 0.34, 0.1, { r: [0.2, 0, -0.6] }], ['cyl', 'skin', -0.12, 1.06, 0.68, 0.1, 0.34, 0.1, { r: [0.2, 0, 0.6] }], ['tiny', '#ffe08a', 0.24, 0.34, 0.36, 0.15, 0.17, 0.09, { em: 0.5 }], ['tiny', '#ffe08a', -0.24, 0.34, 0.36, 0.15, 0.17, 0.09, { em: 0.5 }], ['tiny', 'mouth', 0, 0.12, 0.4, 0.2, 0.07, 0.07, { m: 3.2 }]],
      torso: [['sph', 'cloth', 0.34, 0.5, -0.36, 0.86, 1.36, 0.8, { r: [0, 0.2, 0.08] }], ['sph', 'cloth', -0.34, 0.5, -0.36, 0.86, 1.36, 0.8, { r: [0, -0.2, -0.08] }], ['tiny', 'brass', 0.2, 0.66, 0.62, 0.14, 0.14, 0.08], ['tiny', 'brass', -0.2, 0.66, 0.62, 0.14, 0.14, 0.08], ['tiny', 'brass', 0.2, 0.4, 0.62, 0.14, 0.14, 0.08], ['tiny', 'brass', -0.2, 0.4, 0.62, 0.14, 0.14, 0.08]] },
    king: { y: 24, scale: 11.5, trophy: 0.84, rest: -0.3, pal: { cloth: '#7a1f35', trim: '#ffcf4a', skin: '#3a2220' }, room: 21,
      head(q) { q.cyl('skin', 0, 0.9, 0.5, 0.26, 1.0, 0.26, { r: [0.7, 0, 0] }); q.cyl('skin', 0, 1.42, 1.06, 0.22, 0.7, 0.22, { r: [0.35, 0, 0] }); q.two(s => { q.cyl('skin', s * 0.24, 1.86, 1.2, 0.17, 0.72, 0.17, { r: [0, 0, -s * 0.75] }); q.cone('brass', s * 0.55, 2.14, 1.2, 0.18, 0.34, 0.18, { r: [0, 0, -s * 0.6] }); q.cyl('skin', s * 0.34, 0.78, 0.2, 0.13, 0.5, 0.13, { r: [0.3, 0, -s * 0.5] }); q.cone('brass', s * 0.49, 1.05, 0.29, 0.14, 0.24, 0.14, { r: [0.3, 0, -s * 0.5] }); q.box('dark', s * 0.24, 0.48, 0.38, 0.28, 0.07, 0.1, { r: [0, 0, -s * 0.35] }); q.fea('egg', s * 0.22, 0.08, 0.44, 0.5, 0.16, 0.12, { r: [0, 0, s * 0.3] }); q.cone('egg', s * 0.48, 0.18, 0.42, 0.09, 0.26, 0.09, { r: [0, 0, -s * 0.3] }); }); q.tor('brass', 0, 1.08, 0.72, 0.3, 0.9, 0.3, { r: [0.55, 0, 0] }); q.tor('brass', 0, 0.62, 0.02, 0.7, 0.7, 0.68); q.sph('lamp', 0, 0.62, 0.42, 0.16, 0.18, 0.08, { em: 0.5 }); },
      seat(q, p) { S.dais(q, 'cyl', 'wall2', 'wall3', 20, 4); q.two(s => { q.cone('wall2', s * 17, 17, -11, 14, 38, 14); q.cone('wall', s * 10, 23, -15, 13, 50, 13); S.flag(q, 'wood', s > 0 ? 'shell' : 'shell2', s * 20, 0, 6, 34, s * 9); }); q.cone('wall3', 0, 27, -17, 15, 58, 13); p.two(s => { p.sph('cloth', s * 5.4, 14, -5.4, 13, 24, 10, { r: [0, s * 0.2, s * 0.08] }); }); S.sit(p.at(0, 4, 0), 'dark', 'trim', 'skin', 1.0); p.two(s => { p.cyl('brass', s * 7.6, 22.4, 0, 6, 1.4, 6, { r: [0, 0, -s * 0.2] }); p.around(7, 2.6, (x, z) => p.lcyl('trim', s * 7.8 + x, 20.6, z, 0.6, 3.4, 0.6)); }); for (let i = 0; i < 5; i++) { p.cyl(['trim', 'lamp', 'brass'][i % 3], -3.4 + (i % 3) * 2.4, 17 - Math.floor(i / 3) * 3, 5.6, 2, 0.6, 2, { r: [PI / 2 - 0.2, 0, 0] }); p.box(['shell', 'shell2'][i % 2], -3.4 + (i % 3) * 2.4, 18.6 - Math.floor(i / 3) * 3, 5.2, 1, 1.6, 0.4); } p.box('cloth', 1.4, 15, 5.9, 2.6, 17, 0.7, { r: [-0.2, 0, 0.6] }); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/obsidian.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const flame = (q, x, y, z, w, h, s = 3) => q.cone('#ffd9a6', x, y + h / 2, z, w, h, w, { em: 0.45, t: 29, s });

  /* ---------- p0063 · signs, and nobody left to read them ---------- */
  const frame = (q, c, x, y, z, w, h, t = 0.7) => { q.two(s => { q.box(c, x + s * w / 2, y, z, t, h + t, t, { em: 0.9 }); q.box(c, x, y + s * h / 2, z, w + t, t, t, { em: 0.9 }); }); };
  settle('p0063', {
    pal: { ground: '#2c2a52', wall: '#23233f', wall2: '#33305c', wall3: '#1a1a30', n1: '#ff3f9a', n2: '#2fe8ff', n3: '#ffe03a', n4: '#7dff5a', n5: '#a86aff', road: '#3a3868', curb: '#2fe8ff', plaza: '#403c74', lamp: '#fff0ff', accent: '#ff3f9a', rock: '#2a2650', dark: '#12121f', rubble: '#33305c' },
    air0: ['#1a1a52', '#ff6ab0', '#9a6ae0', '#6a3a8a', 0.00115, 0.92, [0.5, 0.6, 0.5], 1.0, 3], look: [2.1, 1.02, 1.2],
    land: { form: 'mesas', k: 0.7, near: 300, far: 650 },
    plan: 'grid', road: ['strip', 16],
    kinds: {
      house: { w: [13, 17], h: [15, 21], make(q, w, h, r) { const c = ['n1', 'n2', 'n3', 'n4', 'n5'], a = c[Math.floor(r() * 5)], b = c[Math.floor(r() * 5)], k = Math.floor(r() * 4); q.box('wall', 0, h * 0.5, 0, w * 0.9, h, w * 0.7); q.box('wall3', 0, 0.6, 0, w, 1.2, w * 0.8); frame(q, a, 0, h * 0.62, w * 0.37, w * 0.7, h * 0.5); if (k === 0) { q.tor(b, 0, h * 0.62, w * 0.37, w * 0.3, 4, w * 0.3, { r: [PI / 2, 0, 0], em: 0.9 }); q.sph(b, 0, h * 0.62, w * 0.37, w * 0.1, w * 0.1, 0.6, { em: 0.9 }); } else if (k === 1) for (let i = 0; i < 3; i++) q.box(b, 0, h * (0.5 + i * 0.12), w * 0.37, w * (0.5 - i * 0.12), 0.9, 0.6, { em: 0.9 }); else if (k === 2) q.two(s => q.box(b, s * w * 0.09, h * 0.62, w * 0.37, w * 0.34, 0.9, 0.6, { r: [0, 0, s * 0.9], em: 0.9 })); else { q.box(b, 0, h * 0.62, w * 0.37, w * 0.24, w * 0.24, 0.6, { r: [0, 0, PI / 4], em: 0.9 }); q.box('wall', 0, h * 0.62, w * 0.385, w * 0.13, w * 0.13, 0.6, { r: [0, 0, PI / 4] }); } q.box('dark', 0, h * 0.13, w * 0.355, w * 0.24, h * 0.24, 0.5); q.box(a, 0, h * 0.27, w * 0.36, w * 0.4, 0.5, 0.6, { em: 0.9 }); q.box(b, w * 0.46, h * 0.5, 0, 0.5, h * 0.9, 0.5, { em: 0.8 }); q.two(s => q.box('lamp', s * w * 0.28, h * 0.16, w * 0.355, 1.6, 2, 0.4, { g: 1, em: 0.7 })); }, falls: { wait: 0.05, emit: [36, 'n2', 30, 1.2], note: [[90, 0.3, 0.3, 0, 0.4], [3200, 0.12, 0.08, 0.04, 0.5], [2600, 0.1, 0.07, 0.12, 0.6]], noise: [0.35, 0.22, 6000, 'highpass', 3000] } },
      tall: { w: [13, 15], h: [40, 56], hp: 180, make(q, w, h, r) { const c = ['n1', 'n2', 'n3', 'n4', 'n5'], k = Math.floor(r() * 5); q.box('wall2', 0, h * 0.5, 0, w * 0.6, h, w * 0.6); q.box('wall3', 0, h * 0.5, 0, w * 0.66, h * 0.96, w * 0.4); for (let i = 0; i < 4; i++) { const y = h * (0.18 + i * 0.21), a = c[(k + i) % 5]; frame(q, a, 0, y, w * 0.33, w * 0.62, h * 0.15, 0.6); if (i % 2) for (let j = 0; j < 4; j++) q.box(c[(k + i + 2) % 5], (j - 1.5) * w * 0.13, y - h * 0.05 + j * 0.5 * (i - 1), w * 0.33, w * 0.08, h * (0.04 + (j * 7 % 5) * 0.014), 0.5, { em: 0.9 }); else q.sph(c[(k + i + 1) % 5], 0, y, w * 0.33, h * 0.07, h * 0.07, 0.8, { em: 0.9 }); } q.box(c[k], w * 0.5, h * 0.62, 0, w * 0.3, h * 0.5, 0.9, { em: 0.14 }); frame(q, c[(k + 3) % 5], w * 0.5, h * 0.62, 0.4, w * 0.3, h * 0.5, 0.5); q.lcyl('wall3', 0, h * 1.06, 0, 0.6, h * 0.14, 0.6); q.lsph('n1', 0, h * 1.14, 0, 1.6, 1.6, 1.6, { em: 1 }); }, falls: { wait: 0.2, emit: [60, 'n1', 36, 1.4], wave: 'n2', burst: [30, 40], note: [[70, 0.5, 0.36, 0, 0.35], [2900, 0.16, 0.08, 0.05, 0.4], [3500, 0.1, 0.06, 0.2, 0.5]], noise: [0.5, 0.26, 6000, 'highpass', 2600] } },
      small: { w: [7, 9], h: [9, 11], empty: true, make(q, w, h, r) { const c = ['n1', 'n2', 'n3', 'n4'][Math.floor(r() * 4)]; q.box('wall2', 0, h * 0.5, 0, w * 0.62, h, w * 0.5); q.box(c, 0, h * 0.62, w * 0.24, w * 0.5, h * 0.56, 0.5, { em: 0.5 }); for (let i = 0; i < 6; i++) q.lcyl(['n1', 'n3', 'n4', 'lamp'][(i + 1) % 4], (i % 3 - 1) * w * 0.15, h * (i > 2 ? 0.76 : 0.54), w * 0.28, w * 0.09, h * 0.14, 0.5, { em: 0.4 }); q.box('dark', 0, h * 0.2, w * 0.25, w * 0.4, h * 0.1, 0.5); q.box(c, 0, h * 0.95, w * 0.24, w * 0.56, h * 0.06, 0.6, { em: 0.9 }); }, falls: { emit: [20, 'n3', 26, 1], note: [[2400, 0.1, 0.08, 0, 0.5]] } },
    },
    lamp: { step: 24, make(q, r) { const c = ['n1', 'n2', 'n5'][Math.floor(r() * 3)]; q.lcyl('wall3', 0, 3.4, 0, 0.4, 6.8, 0.4); q.box(c, 0, 5, 0, 0.5, 3.4, 0.5, { em: 1 }); q.box('wall3', 0, 6.9, 0.8, 0.4, 0.3, 2.2); q.box(c, 0, 6.6, 1.1, 0.3, 0.3, 1.6, { em: 1 }); } },
    props: { n: 26, radius: 1.6, make(q, r, i) { const c = ['n1', 'n2', 'n3', 'n4'][i % 4]; if (i % 3) { q.box('wall2', 0, 1.2, 0, 2, 2.4, 1.2); q.box(c, 0, 1.4, 0.62, 1.6, 1.5, 0.1, { em: 0.8 }); } else { q.lcone('n1', 0, 0.9, 0, 1.3, 1.8, 1.3, { em: 0.3 }); q.lcyl('lamp', 0, 0.9, 0, 0.9, 0.4, 0.9, { em: 0.8 }); } } },
    deco: { n: 30, make(q, r, i) { const h = 3 + r() * 4, c = ['n2', 'n4', 'n1'][i % 3]; q.lcyl('wall3', 0, h / 2, 0, 0.3, h, 0.3); for (let k = 0; k < 5; k++) q.box(c, Math.sin(k * 1.26) * 1, h - 0.3, Math.cos(k * 1.26) * 1, 0.24, 0.24, 2.4, { r: [0.5, k * 1.26, 0], em: 0.9 }); } },
    far: { n: 110, from: 325, make(q, r, i) { const h = 30 + r() * 80, c = ['n1', 'n2', 'n3', 'n4', 'n5'][i % 5]; if (i % 4 === 0) q.hex('rock', 0, h * 0.2, 0, h * 0.7, h * 0.5, h * 0.6); else { q.box('wall', 0, h * 0.5 - 3, 0, h * 0.26, h, h * 0.2); q.box(c, 0, h * 0.7, h * 0.105, h * 0.2, h * 0.3, 0.6, { em: 0.7 }); q.box(c, h * 0.135, h * 0.5, 0, 0.8, h * 0.86, 0.8, { em: 0.9 }); q.box('wall', 0, h * 0.7, h * 0.11, h * 0.14, h * 0.22, 0.6); } } },
    folk: { frame: 'slim', w: 1.0, h: 0.84, top: 1.05, voice: 'click', blood: '#2fe8ff', cap: '#2a2a44', base: { pants: '#23233f', dark: '#12121f', skin: '#3a3a5c', face: '#d8f8ff' },
      pals: [{ cloth: '#ff3f9a', trim: '#2fe8ff', face: '#8af0ff' }, { cloth: '#2f9aff', trim: '#ffe03a', face: '#ffe88a' }, { cloth: '#7a4aff', trim: '#7dff5a', face: '#b8ff9a' }, { cloth: '#ffb02f', trim: '#ff3f9a', face: '#ffb0d8' }],
      head: [['box', 'dark', 0, 0.44, 0, 1.0, 0.8, 0.62], ['box', 'face', 0, 0.46, 0.3, 0.84, 0.62, 0.06, { em: 0.7 }], ['box', 'dark', 0.2, 0.54, 0.345, 0.12, 0.2, 0.03], ['box', 'dark', -0.2, 0.54, 0.345, 0.12, 0.2, 0.03], ['box', 'dark', 0, 0.3, 0.345, 0.3, 0.07, 0.03, { m: 3 }], ['cyl', 'dark', 0.2, 1.02, 0, 0.05, 0.42, 0.05, { r: [0, 0, -0.45] }], ['cyl', 'dark', -0.2, 1.02, 0, 0.05, 0.42, 0.05, { r: [0, 0, 0.45] }], ['tiny', 'trim', 0.29, 1.21, 0, 0.13, 0.13, 0.13, { em: 0.9, l: 1 }], ['tiny', 'trim', -0.29, 1.21, 0, 0.13, 0.13, 0.13, { em: 0.9, l: 1 }]] },
    king: { bald: true, y: 24, scale: 13, trophy: 0.82, rest: -0.42, pal: { cloth: '#ff3f9a', trim: '#2fe8ff', skin: '#3a3a5c' }, room: 20,
      head(q) { q.box('dark', 0, 0.52, -0.02, 1.7, 1.12, 0.36); q.two(s => { q.box('n1', s * 0.86, 0.52, 0.02, 0.06, 1.2, 0.42, { em: 1 }); q.box('n1', 0, 0.52 + s * 0.58, 0.02, 1.78, 0.06, 0.42, { em: 1 }); }); const rows = ['..............', '..11......11..', '.1331....1331.', '.1331....1331.', '..11......11..', '......22......', '.2..........2.', '.22222222222..', '..222222222...']; rows.forEach((row, j) => [...row].forEach((ch, i) => { const c = ch === '1' ? 'n2' : ch === '2' ? 'n3' : ch === '3' ? 'lamp' : null; if (c) q.box(c, (i - 6.5) * 0.112, 0.96 - j * 0.108, 0.17, 0.09, 0.088, 0.04, { em: 0.95 }); })); for (let i = -2; i <= 2; i++) { q.box('wall2', i * 0.32, 1.3 + (i % 2 ? 0 : 0.1), 0, 0.22, i % 2 ? 0.4 : 0.6, 0.12); q.box(['n4', 'n2', 'n3'][Math.abs(i)], i * 0.32, 1.32 + (i % 2 ? 0 : 0.1), 0.07, 0.12, i % 2 ? 0.28 : 0.46, 0.04, { em: 1 }); } q.cyl('dark', 0, -0.12, 0, 0.3, 0.3, 0.3); },
      seat(q, p) { q.box('wall3', 0, 1.6, 0, 36, 3.2, 30); frame(q.at(0, 3.2, 0), 'n2', 0, 0, 15, 36, 0.1, 0.7); q.box('wall', 0, 4, 0, 28, 1.6, 23); q.two(s => { q.box('wall2', s * 17, 21, -9, 4, 42, 4); q.box('n5', s * 17, 21, -6.8, 1, 38, 0.6, { em: 1 }); q.box('n3', s * 13, 11, 10, 0.8, 16, 0.8, { em: 1 }); q.sph('n1', s * 13, 20, 10, 3, 3, 3, { em: 1 }); }); for (let i = 0; i < 4; i++) q.box(['n1', 'n3', 'n4', 'n2'][i], 0, 9 + i * 7, -10.5, 30 - i * 5, 1.1, 0.8, { em: 1 }); q.box('wall', 0, 20, -12, 32, 34, 1.6); S.sit(p.at(0, 4.4, 0), 'cloth', 'trim', 'skin', 0.96); } },
  });

  /* ---------- p0102 · wax ---------- */
  const drips = (q, c, R, y, n, r, low) => q.around(n, R, (x, z, a, i) => { const L = 1.4 + r() * 3.6; q.lcyl(c, x, y - L / 2, z, 1.3, L, 1.3); if (!low) q.lsph(c, x, y - L, z, 1.6, 1.8, 1.6); }, r());
  settle('p0102', {
    pal: { ground: '#4a3f6a', wall: '#fff0d2', wall2: '#e8a8b8', wall3: '#d8c0f0', wall4: '#f0c070', brass: '#d9a03a', wick: '#3a2a28', wood: '#5a3a40', road: '#7a6a94', curb: '#d9a03a', plaza: '#86749e', lamp: '#ffd87a', accent: '#ffb03a', rock: '#3f3660', dark: '#2a2036', rubble: '#fff0d2' },
    air0: ['#1f1f5f', '#ffb070', '#c08ab0', '#8a5a80', 0.0011, 0.92, [-0.5, 0.56, 0.5], 1.06, 3], look: [2.1, 1.02, 1.16], air: ['#ffd87a', 100, 0.24, -50, 1],
    land: { form: 'swell', k: 1.5, near: 300, far: 640 },
    plan: 'spiral', road: ['slabs', 14],
    kinds: {
      house: { w: [12, 15], h: [14, 20], make(q, w, h, r) { const c = ['wall', 'wall', 'wall2', 'wall3', 'wall4'][Math.floor(r() * 5)], R = w * 0.38; q.cyl(c, 0, h * 0.44, 0, R * 2, h * 0.88, R * 2); q.cyl(c, 0, 0.5, 0, R * 2.6, 1, R * 2.5); drips(q, c, R, h * 0.88, 7, r); q.tor(c, 0, h * 0.88, 0, R * 1.72, 7, R * 1.72); q.cyl('lamp', 0, h * 0.875, 0, R * 1.5, 0.5, R * 1.5, { em: 0.5 }); q.lcyl('wick', 0, h * 0.93, 0, 0.5, h * 0.12, 0.5); flame(q, 0, h * 0.96, 0, w * 0.17, h * 0.26); S.door(q, 'wood', w * 0.22, h * 0.32, R + 0.1, 'brass'); q.two(s => q.box('lamp', s * R * 0.62, h * 0.5, R * 0.8, 1.8, 2.6, 0.6, { r: [0, s * 0.66, 0], g: 1, em: 0.8 })); }, falls: { wait: 0.2, emit: [30, 'lamp', 20, 1.6], wave: 'accent', burst: [22, 26] } },
      tall: { w: [14, 16], h: [36, 48], hp: 140, make(q, w, h, r) { const c = ['wall', 'wall2', 'wall3'][Math.floor(r() * 3)]; q.cyl('brass', 0, 0.8, 0, w * 0.9, 1.6, w * 0.9); q.cyl('brass', 0, h * 0.26, 0, 2.4, h * 0.5, 2.4); q.sph('brass', 0, h * 0.24, 0, 5, 4, 5); q.cyl('brass', 0, h * 0.52, 0, 6, 1.4, 6); q.cyl(c, 0, h * 0.72, 0, 4, h * 0.4, 4); q.lsph(c, 1.6, h * 0.86, 1, 1.6, 6, 1.6); q.lcyl('wick', 0, h * 0.94, 0, 0.4, 2, 0.4); flame(q, 0, h * 0.95, 0, 3, h * 0.12); q.two(s => { q.tor('brass', s * w * 0.2, h * 0.44, 0, w * 0.28, 4, w * 0.28, { r: [PI / 2, 0, 0] }); q.cyl('brass', s * w * 0.38, h * 0.47, 0, 4, 1, 4); q.cyl(c, s * w * 0.38, h * 0.6, 0, 2.8, h * 0.24, 2.8); flame(q, s * w * 0.38, h * 0.73, 0, 2.3, h * 0.1, 4); }); q.box('lamp', 0, h * 0.68, 2.05, 1.4, 3, 0.3, { g: 1, em: 0.8 }); }, falls: { wait: 0.4, at: 0.3, emit: [50, 'lamp', 26, 2], wave: 'accent', burst: [34, 50] } },
      small: { w: [8, 10], h: [7, 10], empty: true, make(q, w, h, r) { q.cyl('brass', 0, 0.6, 0, w * 0.8, 1.2, w * 0.8); q.tor('brass', w * 0.42, 1.2, 0, w * 0.22, 5, w * 0.22, { r: [PI / 2, 0, 0] }); const c = ['wall', 'wall2', 'wall4'][Math.floor(r() * 3)]; q.cyl(c, 0, h * 0.4, 0, w * 0.4, h * 0.7, w * 0.4); drips(q, c, w * 0.2, h * 0.74, 4, r, 1); flame(q, 0, h * 0.74, 0, w * 0.16, h * 0.42); }, falls: { emit: [18, 'lamp', 20, 1.4], wave: 'accent', burst: [15, 20] } },
    },
    lamp: { step: 22, make(q, r) { q.lcyl('brass', 0, 0.4, 0, 2, 0.8, 2); const h = 2.4 + r() * 2; q.lcyl(['wall', 'wall2', 'wall3'][Math.floor(r() * 3)], 0, 0.8 + h / 2, 0, 1.1, h, 1.1); flame(q, 0, 0.8 + h, 0, 0.9, 2.2); } },
    props: { n: 30, radius: 1.5, make(q, r, i) { const c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; for (let k = 0; k < 3; k++) { const h = 1 + r() * 2; q.lcyl(c, Math.sin(k * 2.1) * 0.7, h / 2, Math.cos(k * 2.1) * 0.7, 0.9, h, 0.9); flame(q, Math.sin(k * 2.1) * 0.7, h, Math.cos(k * 2.1) * 0.7, 0.6, 1.3, 3 + k); } } },
    deco: { n: 40, make(q, r, i) { const c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; q.ldisc(c, 0, 0.06, 0, 3 + r() * 3, 0.24, 3 + r() * 3); q.ldome(c, 0.4, 0.1, 0, 1.6, 1.4, 1.6); } },
    far: { n: 100, from: 320, make(q, r, i) { const h = 26 + r() * 70, c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; if (i % 4 === 0) q.dome('rock', 0, -4, 0, h * 1.6, h * 0.9, h * 1.6); else { q.cyl(c, 0, h * 0.4, 0, h * 0.24, h * 0.86, h * 0.24); q.lsph(c, h * 0.11, h * 0.6, 0, h * 0.08, h * 0.4, h * 0.08); q.lsph(c, -h * 0.1, h * 0.66, h * 0.05, h * 0.07, h * 0.3, h * 0.07); flame(q, 0, h * 0.84, 0, h * 0.1, h * 0.26); } } },
    folk: { frame: 'ghost', w: 0.8, top: 1.35, voice: 'wail', blood: '#ffe0b0', cap: '#fff0d2', base: { dark: '#3a2a28', fire: '#ffb03a', fire2: '#fff0a0', brass: '#d9a03a' },
      pals: [{ skin: '#fff0d2', cloth: '#fff0d2', trim: '#d9a03a' }, { skin: '#f0b0c0', cloth: '#e8a0b4', trim: '#fff0d2' }, { skin: '#dcc8f4', cloth: '#c8b0e8', trim: '#d9a03a' }, { skin: '#f4c878', cloth: '#e8b058', trim: '#8a3a3a' }],
      head: [['cyl', 'skin', 0, 0.36, 0, 0.68, 0.76, 0.68], ['cyl', 'skin', 0, 0.74, 0, 0.76, 0.09, 0.76], ['sph', 'skin', 0.3, 0.5, 0.14, 0.18, 0.5, 0.18], ['sph', 'skin', -0.24, 0.56, 0.2, 0.18, 0.38, 0.18], ['cyl', 'dark', 0, 0.86, 0, 0.06, 0.2, 0.06, { l: 1 }], ['cone', 'fire', 0, 1.16, 0, 0.32, 0.62, 0.32, { em: 0.9 }], ['cone', 'fire2', 0, 1.06, 0.04, 0.18, 0.36, 0.18, { em: 1, l: 1 }], ['tiny', 'eye', 0.15, 0.4, 0.31, 0.13, 0.18, 0.08], ['tiny', 'eye', -0.15, 0.4, 0.31, 0.13, 0.18, 0.08], ['tiny', 'mouth', 0, 0.18, 0.32, 0.17, 0.08, 0.07, { m: 3.4 }]] },
    king: { y: 25, scale: 12.5, trophy: 0.82, rest: -0.35, pal: { skin: '#fff0d2', cloth: '#fff0d2', trim: '#d9a03a' }, room: 20,
      head(q) { q.around(10, 0.4, (x, z, a, i) => { const L = 0.4 + ((i * 7) % 5) * 0.13; q.sph('skin', x, 0.66 - L / 2, z, 0.24, L, 0.24); }); q.two(s => { q.sph('skin', s * 0.17, 0.54, 0.34, 0.34, 0.15, 0.2, { r: [0, 0, -s * 0.35] }); q.sph('skin', s * 0.22, 0.12, 0.36, 0.18, 0.6, 0.18); q.sph('#ffffff', s * 0.15, 0.42, 0.33, 0.18, 0.16, 0.08); q.sph('eye', s * 0.15, 0.4, 0.365, 0.09, 0.11, 0.05); }); q.sph('skin', 0, 0.24, 0.4, 0.2, 0.4, 0.2); q.tor('brass', 0, 0.8, 0, 0.72, 1.0, 0.72); q.around(7, 0.42, (x, z, a, i) => { q.cyl('brass', x, 0.86, z, 0.17, 0.08, 0.17); const h = i % 2 ? 0.34 : 0.52; q.cyl(['wall2', 'wall', 'wall3'][i % 3], x, 0.9 + h / 2, z, 0.11, h, 0.11); q.cone('fire', x, 0.9 + h + 0.13, z, 0.12, 0.28, 0.12, { em: 1 }); }); },
      seat(q, p) { q.cyl('brass', 0, 1.4, 0, 38, 2.8, 38); q.tor('brass', 0, 3.2, 0, 28, 24, 28); p.fru('cloth', 0, 9, 0, 24, 15, 23); p.dome('cloth', 0, 13, 0, 15, 16, 14); p.around(13, 9.6, (x, z, a, i) => { const L = 6 + ((i * 5) % 7) * 1.4; p.sph('cloth', x * (0.75 + i % 2 * 0.2), 12 - L * 0.3, z * (0.75 + i % 2 * 0.2), 4, L, 4); }); p.around(9, 15, (x, z, a, i) => p.lsph('cloth', x, 3.2, z, 7, 2, 7), 0.3); p.two(s => { p.cyl('cloth', s * 8, 14, 5, 3.6, 10, 3.6, { r: [-0.9, 0, s * 0.5] }); p.sph('cloth', s * 10, 11, 9, 3.6, 3.4, 3.6); for (let i = 0; i < 2; i++) p.lsph('cloth', s * (9.6 + i), 8.6, 9 - i, 1.1, 4, 1.1); q.cyl('wall2', s * 17, 9 + 3 * s, -10, 5, 18 + 6 * s, 5); flame(q, s * 17, 18 + 6 * s, -10, 4, 8); q.cyl('wall3', s * 13, 14, -14, 4.4, 28, 4.4); flame(q, s * 13, 28, -14, 3.6, 8, 5); }); } },
  });

  /* ---------- p0145 · a town among headstones ---------- */
  const stone = (q, c, w, h, d, z = 0) => { q.box(c, 0, h * 0.36, z, w, h * 0.72, d); q.cyl(c, 0, h * 0.72, z, w, d, w * 0.72, { r: [PI / 2, 0, 0] }); };
  settle('p0145', {
    pal: { ground: '#33604f', wall: '#a8b4bc', wall2: '#8494a0', wall3: '#c4ccc8', roof: '#5a6a80', wood: '#4a3a34', road: '#7f8f8f', curb: '#3f5a50', plaza: '#8a9a98', lamp: '#b8ffb0', accent: '#9affa8', moss: '#6fa04a', rock: '#4a6060', dark: '#1f2a30', white: '#f4f8f4', red: '#d0506a', rubble: '#8494a0' },
    air0: ['#1f3f7a', '#a8e0d0', '#e0f4f0', '#6fa0a0', 0.00125, 0.9, [-0.56, 0.6, 0.44], 1.06, 3], look: [2.05, 1.04, 1.2], air: ['#c8ffd0', 80, 0.3, -30, 0.9],
    sky: [[620, 900, -2300, 420, '#fffbe0', 0]],
    land: { form: 'hills', k: 0.9, near: 290, far: 630 },
    plan: 'rows', road: ['stones', 13],
    kinds: {
      house: { w: [12, 15], h: [15, 21], make(q, w, h, r) { const c = ['wall', 'wall2', 'wall3'][Math.floor(r() * 3)], k = r(); q.box('wall2', 0, 0.7, 0, w, 1.4, w * 0.7); const n = q.at(0, 1.2, 0); n.n.r[2] = (r() - 0.5) * 0.14; stone(n, c, w * 0.76, h * 0.94, w * 0.44); n.box('dark', 0, h * 0.17, w * 0.23, w * 0.26, h * 0.34, 0.3); n.cyl('dark', 0, h * 0.34, w * 0.23, w * 0.26, 0.3, w * 0.26, { r: [PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) n.box('roof', 0, h * (0.66 - i * 0.07), w * 0.225, w * (0.44 - i * 0.1), h * 0.02, 0.3); q.two(s => n.box('lamp', s * w * 0.25, h * 0.4, w * 0.225, 1.4, 2.6, 0.3, { g: 1, em: 0.8 })); if (k < 0.5) n.lsph('moss', w * 0.24, h * 0.86, 0, w * 0.3, h * 0.1, w * 0.4); if (k > 0.6) { n.lcyl('red', -w * 0.3, 1.2, w * 0.36, 1.4, 1.6, 1.4); q.lsph('white', -w * 0.3, 3.4, w * 0.36, 1.8, 1.4, 1.8); } } },
      tall: { w: [14, 16], h: [32, 42], hp: 180, make(q, w, h, r) { q.box('wall2', 0, 1, 0, w, 2, w); if (r() < 0.55) { q.box('wall', 0, h * 0.2, 0, w * 0.8, h * 0.36, w * 0.8); q.two(s => q.two(t => q.cyl('wall3', s * w * 0.36, h * 0.2, t * w * 0.36, w * 0.13, h * 0.36, w * 0.13))); q.box('wall3', 0, h * 0.39, 0, w * 0.98, h * 0.04, w * 0.98); q.cone('roof', 0, h * 0.56, 0, w * 1.1, h * 0.32, w * 1.1); q.sph('accent', 0, h * 0.74, 0, 2.4, 2.4, 2.4, { em: 0.7 }); } else { q.tap('wall', 0, h * 0.46, 0, w * 0.4, h * 0.9, w * 0.4); q.cone('wall3', 0, h * 0.95, 0, w * 0.36, h * 0.12, w * 0.36); q.box('wall3', 0, h * 0.1, 0, w * 0.56, h * 0.14, w * 0.56); for (let i = 0; i < 3; i++) q.box('roof', 0, h * (0.36 + i * 0.12), w * 0.19, w * 0.2, 1, 0.5); } S.door(q, 'dark', w * 0.22, h * 0.2, w * 0.41, 'roof'); q.two(s => q.box('lamp', s * w * 0.12, h * 0.28, w * 0.41, 1.2, 2, 0.4, { g: 1, em: 0.8 })); } },
      small: { w: [7, 9], h: [6, 9], empty: true, make(q, w, h, r) { const n = q.at(0, 0, 0); n.n.r[2] = (r() - 0.5) * 0.3; n.n.r[0] = (r() - 0.5) * 0.2; stone(n, ['wall', 'wall2', 'wall3'][Math.floor(r() * 3)], w * 0.56, h * 0.9, w * 0.16); n.box('roof', 0, h * 0.6, w * 0.085, w * 0.3, h * 0.04, 0.2); n.box('roof', 0, h * 0.48, w * 0.085, w * 0.22, h * 0.04, 0.2); q.lsph('moss', 0, 0.2, w * 0.3, w * 0.7, 1, w * 0.6); } },
    },
    lamp: { step: 25, make(q) { q.lcyl('dark', 0, 2.8, 0, 0.36, 5.6, 0.36); q.lcyl('dark', 0, 5.5, 0.7, 0.24, 1.6, 0.24, { r: [PI / 2, 0, 0] }); q.lcyl('dark', 0, 5, 1.4, 1.1, 0.2, 1.1); q.lsph('lamp', 0, 4.2, 1.4, 1.1, 1.3, 1.1, { em: 1 }); q.lcyl('dark', 0, 3.4, 1.4, 1.1, 0.2, 1.1); } },
    props: { n: 26, radius: 1.6, make(q, r, i) { if (i % 3 === 0) { q.lsph('white', 0, 0.8, 0, 1.6, 1.5, 1.6); q.tiny('dark', 0.3, 0.9, 0.7, 0.4, 0.5, 0.2); q.tiny('dark', -0.3, 0.9, 0.7, 0.4, 0.5, 0.2); } else if (i % 3 === 1) { q.lcyl('red', 0, 0.6, 0, 1.2, 1.2, 1.2); for (let k = 0; k < 3; k++) q.tiny(['white', 'red', 'lamp'][k], Math.sin(k * 2) * 0.4, 1.8, Math.cos(k * 2) * 0.4, 0.8, 0.7, 0.8); } else { q.box('wood', 0, 0.7, 0, 1.6, 1.2, 3); q.box('wall2', 0, 1.36, 0, 1.8, 0.2, 3.2); } } },
    deco: { n: 34, make(q, r, i) { if (i % 2) { const h = 6 + r() * 6; q.lcyl('wood', 0, h * 0.4, 0, 0.8, h * 0.8, 0.8, { r: [0.08, 0, 0.1] }); for (let k = 0; k < 4; k++) { const a = k * 1.7; q.lcyl('wood', Math.sin(a) * h * 0.14, h * (0.62 + k * 0.09), Math.cos(a) * h * 0.14, 0.34, h * 0.44, 0.34, { r: [Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8] }); } } else for (let k = 0; k < 5; k++) q.lcyl('dark', (k - 2) * 1.5, 1.6, 0, 0.18, 3.2, 0.18); if (!(i % 2)) q.two(s => q.box('dark', 0, 1.7 + s, 0, 7, 0.18, 0.18)); } },
    far: { n: 120, from: 315, make(q, r, i) { const h = 22 + r() * 48; if (i % 3 === 0) { const n = q.at(0, 0, 0); n.n.r[2] = (r() - 0.5) * 0.2; stone(n, ['wall', 'wall2', 'wall3'][i % 3], h * 0.56, h, h * 0.2); } else if (i % 3 === 1) { q.lcyl('wood', 0, h * 0.34, 0, h * 0.07, h * 0.72, h * 0.07); for (let k = 0; k < 5; k++) { const a = k * 1.4; q.lcyl('wood', Math.sin(a) * h * 0.12, h * (0.56 + k * 0.08), Math.cos(a) * h * 0.12, h * 0.03, h * 0.4, h * 0.03, { r: [Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8] }); } } else q.dome('rock', 0, -3, 0, h * 1.3, h * 0.5, h * 1.2); } },
    folk: { frame: 'ghost', w: 0.94, h: 0.94, top: 1.0, voice: 'hollow', walk: 1.1, blood: '#9affa8', cap: '#5a6a70', base: { dark: '#1f2a30', skin: '#f4f8f4' },
      pals: [{ skin: '#f6faf6', cloth: '#f0f6f2', trim: '#c8d8d4' }, { skin: '#dcf0ff', cloth: '#d0e8f8', trim: '#a8c8e0' }, { skin: '#e8ffe0', cloth: '#d8f8d0', trim: '#a8d8a0' }, { skin: '#ffe8f0', cloth: '#f8dce8', trim: '#e0b0c4' }],
      head: [['dome', 'skin', 0, 0.3, 0, 0.92, 1.1, 0.88], ['cyl', 'skin', 0, 0.12, 0, 0.92, 0.42, 0.88], ['tiny', 'dark', 0.18, 0.44, 0.38, 0.17, 0.27, 0.1, { l: 1 }], ['tiny', 'dark', -0.18, 0.44, 0.38, 0.17, 0.27, 0.1, { l: 1 }], ['tiny', 'dark', 0, 0.16, 0.42, 0.18, 0.13, 0.08, { m: 3.2 }], ['tiny', 'trim', 0.32, 0.26, 0.36, 0.16, 0.08, 0.06], ['tiny', 'trim', -0.32, 0.26, 0.36, 0.16, 0.08, 0.06]] },
    king: { bald: true, y: 23.5, scale: 12, trophy: 0.9, rest: -0.35, pal: { skin: '#cfe0d0', cloth: '#4f4468', trim: '#9affa8' }, room: 20,
      head(q) { q.sph('skin', 0, 0.34, 0, 0.72, 0.92, 0.74); q.sph('skin', 0, 0.02, 0.12, 0.44, 0.4, 0.44); q.cyl('dark', 0, 0.62, 0, 1.7, 0.07, 1.7, { r: [0.1, 0, 0.06] }); q.cone('dark', 0.05, 1.12, -0.08, 0.84, 1.0, 0.84, { r: [-0.14, 0, -0.1] }); q.cone('dark', 0.2, 1.62, -0.24, 0.3, 0.5, 0.3, { r: [-0.4, 0, -0.9] }); q.cyl('trim', 0.01, 0.7, 0, 0.88, 0.12, 0.88, { r: [0.1, 0, 0.06], em: 0.3 }); q.two(s => { q.sph('dark', s * 0.17, 0.4, 0.31, 0.24, 0.24, 0.14); q.sph('lamp', s * 0.17, 0.4, 0.37, 0.12, 0.13, 0.06, { em: 1 }); q.box('wall3', s * 0.2, 0.55, 0.35, 0.28, 0.07, 0.08, { r: [0, 0, s * 0.3] }); for (let i = 0; i < 4; i++) q.cone('wall3', s * (0.1 + i * 0.07), -0.16 + i * 0.07, 0.3 - i * 0.03, 0.13, 0.52 - i * 0.05, 0.13, { r: [PI, 0, s * 0.12 * i] }); }); q.cone('wall3', 0, -0.2, 0.32, 0.16, 0.66, 0.16, { r: [PI, 0, 0] }); q.cone('skin', 0, 0.28, 0.46, 0.17, 0.4, 0.17, { r: [PI / 2 + 0.4, 0, 0] }); q.box('dark', 0, 0.07, 0.35, 0.24, 0.035, 0.06); },
      seat(q, p) { q.box('wall2', 0, 1.6, 0, 36, 3.2, 30); const b = q.at(0, 3, -10); stone(b, 'wall', 27, 46, 5); b.box('roof', 0, 33, 2.6, 16, 1.2, 0.6); b.box('roof', 0, 29.6, 2.6, 11, 1.2, 0.6); b.lsph('moss', 9, 42, 0, 12, 5, 7); q.two(s => { q.box('wall2', s * 16, 7, 4, 6, 9, 18); q.lsph('moss', s * 16, 11.6, 8, 7, 2, 8); }); q.cyl('wood', 14, 21, 10, 0.9, 42, 0.9, { r: [0.05, 0, -0.06] }); q.cyl('dark', 14, 36, 13, 0.4, 7, 0.4, { r: [PI / 2, 0, 0] }); q.sph('lamp', 14, 31.6, 16, 4, 4.6, 4, { em: 1 }); q.cyl('dark', 14, 34.4, 16, 4.6, 0.8, 4.6); q.cyl('dark', 14, 28.8, 16, 4.6, 0.8, 4.6); q.cyl('wood', -15, 16, 9, 1, 26, 1, { r: [-0.1, 0, 0.12] }); q.box('wall3', -13.2, 2.4, 10.6, 5, 7, 0.8, { r: [-0.1, 0, 0.12] }); S.sit(p.at(0, 3, 1), 'cloth', 'trim', 'skin', 0.92); } },
  });

  /* ---------- p0223 · nests ---------- */
  const nest = (q, x, y, z, R, h) => { q.tor('straw', x, y, z, R * 1.5, h * 2.6, R * 1.5); q.tor('straw2', x, y + h * 0.3, z, R * 1.62, h * 2, R * 1.62); q.cyl('straw2', x, y - h * 0.2, z, R * 1.7, h * 0.6, R * 1.7); };
  settle('p0223', {
    pal: { ground: '#7a4a5a', wall: '#3a3448', wall2: '#4f4460', straw: '#d9a85a', straw2: '#a8763a', wood: '#5a3f3a', road: '#a8747a', curb: '#4f3040', plaza: '#b07e80', lamp: '#ffd84a', gold: '#ffc83a', silver: '#d8e4ee', gem: '#2fd0c0', gem2: '#ff4a6a', accent: '#ffc83a', rock: '#5f3a4a', dark: '#1f1a28', rubble: '#a8763a' },
    air0: ['#5a3a8a', '#ff9a5a', '#ffd0a0', '#d8846a', 0.0011, 0.84, [0.76, 0.42, -0.4], 1.2, 2], look: [2.0, 1.04, 1.18],
    sky: [[900, 420, -2300, 520, '#ffd07a', 0]],
    land: { form: 'crags', k: 0.9, near: 310, far: 640 },
    plan: 'clusters', road: ['stones', 13],
    kinds: {
      house: { w: [13, 16], h: [20, 28], make(q, w, h, r) { q.tap('wood', 0, h * 0.28, 0, w * 0.2, h * 0.58, w * 0.2, { r: [0, 0, (r() - 0.5) * 0.1] }); q.around(4, w * 0.2, (x, z, a) => q.lcyl('wood', x, h * 0.54, z, w * 0.07, h * 0.26, w * 0.07, { r: [Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7] }), r()); nest(q, 0, h * 0.64, 0, w * 0.48, h * 0.07); q.ldome('wall2', 0, h * 0.66, 0, w * 0.62, h * 0.52, w * 0.62); q.cone('straw', 0, h * 0.98, 0, w * 0.6, h * 0.22, w * 0.6); q.cyl('dark', 0, h * 0.75, w * 0.26, w * 0.22, 2, h * 0.14, { r: [PI / 2, 0, 0] }); q.two(s => q.lsph('lamp', s * w * 0.2, h * 0.76, w * 0.24, 1.5, 1.7, 1, { g: 1, em: 0.9 })); for (let i = 0; i < 4; i++) q.lcyl('straw2', Math.sin(i * 1.7) * w * 0.5, h * 0.66, Math.cos(i * 1.7) * w * 0.5, 0.36, w * 0.36, 0.36, { r: [1.2, i * 1.7, 0.4] }); q.tiny(r() < 0.5 ? 'gold' : 'gem', w * 0.34, h * 0.71, w * 0.24, 1.6, 1.6, 1.6, { em: 0.3 }); } },
      tall: { w: [15, 17], h: [42, 56], hp: 160, make(q, w, h, r) { q.tap('wood', 0, h * 0.46, 0, w * 0.26, h * 0.94, w * 0.26); for (let i = 0; i < 6; i++) { const a = i * 2.2 + r() * 0.4, y = h * (0.34 + i * 0.1), L = w * (0.66 - i * 0.05); q.lcyl('wood', Math.sin(a) * L * 0.42, y + L * 0.16, Math.cos(a) * L * 0.42, 1.3 - i * 0.1, L, 1.3 - i * 0.1, { r: [Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1] }); if (i % 2 === 0) { const x = Math.sin(a) * L * 0.86, z = Math.cos(a) * L * 0.86; nest(q, x, y + L * 0.4, z, w * 0.2, 1.4); q.ldome('wall', x, y + L * 0.42, z, w * 0.24, h * 0.1, w * 0.24); q.lsph('lamp', x * 1.2, y + L * 0.5 + 1, z * 1.2, 1.4, 1.4, 1.4, { g: 1, em: 1 }); } } nest(q, 0, h * 0.95, 0, w * 0.3, 2); q.lsph('gold', 0, h * 0.99, 0, 3.4, 3.4, 3.4, { em: 0.3 }); } },
      small: { w: [8, 10], h: [5, 7], empty: true, make(q, w, h, r) { nest(q, 0, h * 0.2, 0, w * 0.44, 1.3); q.ldome('gold', 0, h * 0.14, 0, w * 0.56, h * 0.9, w * 0.56, { em: 0.1 }); for (let i = 0; i < 5; i++) q[i % 2 ? 'lcyl' : 'lsph'](['silver', 'gem', 'gem2', 'gold', 'silver'][i], Math.sin(i * 1.3) * w * 0.17, h * (0.44 + (i % 3) * 0.08), Math.cos(i * 1.3) * w * 0.17, 1.6, i % 2 ? 0.4 : 1.6, 1.6, { r: [i, 0, i * 0.7], em: 0.2 }); q.lcyl('silver', w * 0.1, h * 0.72, 0, 0.4, h * 0.6, 0.4, { r: [0.4, 0, -0.5] }); q.lsph('silver', w * 0.24, h * 0.98, w * 0.05, 1.5, 1.9, 0.6, { r: [0.4, 0, -0.5] }); }, falls: { emit: [36, 'gold', 20, 1.8], note: [[1900, 0.4, 0.08], [2600, 0.4, 0.08, 0.06], [2200, 0.4, 0.07, 0.13]] } },
    },
    lamp: { step: 25, make(q, r) { q.lcyl('wood', 0, 3, 0, 0.44, 6, 0.44, { r: [0.05, 0, 0.08] }); q.lcyl('wood', 0, 5.6, 0.8, 0.28, 2, 0.28, { r: [1.1, 0, 0] }); q.lsph('lamp', 0, 4.9, 1.5, 1.2, 1.2, 1.2, { em: 1 }); q.ltor('straw2', 0, 4.4, 1.5, 1.2, 1.4, 1.2); } },
    props: { n: 28, radius: 1.5, make(q, r, i) { const k = i % 4; if (k === 0) { q.ltor('straw', 0, 0.5, 0, 2, 4, 2); for (let j = 0; j < 3; j++) q.lsph('gem', Math.sin(j * 2.1) * 0.5, 0.8, Math.cos(j * 2.1) * 0.5, 0.9, 1.2, 0.9); } else if (k === 1) { q.lcyl('gold', 0, 1, 0, 1.4, 0.3, 1.4, { r: [1.2, 0, 0.3] }); q.lcyl('gold', 0.6, 0.3, 0.6, 1.2, 0.3, 1.2); } else if (k === 2) { q.lcone('gem2', 0, 0.8, 0, 1.4, 1.6, 1.4, { r: [PI, 0, 0], em: 0.3 }); q.lcyl('gem2', 0, 1.7, 0, 1.4, 0.3, 1.4, { em: 0.3 }); } else { q.lcyl('silver', 0, 1.4, 0, 0.3, 3, 0.3, { r: [0.3, 0, 0.3] }); q.lsph('silver', -0.5, 2.9, 0.5, 1.2, 1.6, 0.5); } } },
    deco: { n: 34, make(q, r) { const h = 6 + r() * 8; q.lcyl('wood', 0, h * 0.4, 0, 0.8, h * 0.84, 0.8, { r: [0.1, 0, 0.06] }); for (let k = 0; k < 4; k++) { const a = k * 1.7; q.lcyl('wood', Math.sin(a) * h * 0.13, h * (0.6 + k * 0.1), Math.cos(a) * h * 0.13, 0.3, h * 0.4, 0.3, { r: [Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8] }); } } },
    far: { n: 120, from: 320, make(q, r, i) { const h = 30 + r() * 60; q.lcyl('wood', 0, h * 0.4, 0, h * 0.07, h * 0.84, h * 0.07, { r: [(r() - 0.5) * 0.14, 0, (r() - 0.5) * 0.14] }); for (let k = 0; k < 4; k++) { const a = k * 1.7 + i; q.lcyl('wood', Math.sin(a) * h * 0.13, h * (0.56 + k * 0.1), Math.cos(a) * h * 0.13, h * 0.03, h * 0.42, h * 0.03, { r: [Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8] }); } if (i % 3 === 0) { q.ltor('straw', 0, h * 0.72, 0, h * 0.26, h * 0.4, h * 0.26); q.ldome('wall', 0, h * 0.73, 0, h * 0.22, h * 0.2, h * 0.22); } } },
    folk: { frame: 'bird', w: 1.0, top: 0.95, voice: 'caw', run: 6.6, blood: '#8a2a3a', cap: '#2a2434', base: { leg: '#d99a3a', dark: '#1f1a28', beak: '#e0a83a' },
      pals: [{ skin: '#4a4460', cloth: '#2f2a40', trim: '#5a5280' }, { skin: '#5a4a5a', cloth: '#3a2c3a', trim: '#8a4a5a' }, { skin: '#d8dce8', cloth: '#30304a', trim: '#4a6a9a' }, { skin: '#6a6478', cloth: '#454058', trim: '#7a7498', beak: '#c4c0cc' }],
      head: [['sph', 'cloth', 0, 0.36, 0, 0.7, 0.68, 0.7], ['cone', 'beak', 0, 0.3, 0.56, 0.26, 0.6, 0.24, { r: [PI / 2, 0, 0] }], ['tiny', '#ffffff', 0.23, 0.46, 0.26, 0.2, 0.22, 0.14], ['tiny', '#ffffff', -0.23, 0.46, 0.26, 0.2, 0.22, 0.14], ['tiny', 'eye', 0.27, 0.46, 0.33, 0.1, 0.12, 0.08], ['tiny', 'eye', -0.27, 0.46, 0.33, 0.1, 0.12, 0.08], ['fea', 'cloth', 0.06, 0.78, -0.12, 0.12, 0.4, 0.2, { r: [-0.6, 0, -0.2], l: 1 }], ['fea', 'trim', -0.06, 0.76, -0.16, 0.12, 0.4, 0.2, { r: [-0.8, 0, 0.2], l: 1 }], ['box', 'mouth', 0, 0.17, 0.44, 0.16, 0.05, 0.24, { m: 2.6 }]] },
    king: { y: 26.5, scale: 13, trophy: 0.92, rest: -0.35, pal: { skin: '#5a4f78', cloth: '#2f2846', trim: '#7a5ab0', beak: '#ffc83a' }, room: 20,
      head(q) { q.cone('beak', 0, 0.27, 0.7, 0.3, 0.92, 0.28, { r: [PI / 2 + 0.12, 0, 0] }); q.tor('gold', 0, 0.64, 0, 0.56, 0.9, 0.56); q.around(7, 0.3, (x, z, a, i) => { q.cone('gold', x, 0.84, z, 0.13, i ? 0.34 : 0.52, 0.13); q.sph(['gem', 'gem2', 'silver'][i % 3], x * 1.2, 0.66, z * 1.2, 0.12, 0.13, 0.12, { em: 0.35 }); }); q.two(s => { q.sph('#ffffff', s * 0.24, 0.46, 0.25, 0.26, 0.26, 0.18); q.sph('gem2', s * 0.275, 0.46, 0.335, 0.13, 0.15, 0.08, { em: 0.3 }); q.sph('eye', s * 0.285, 0.46, 0.37, 0.07, 0.09, 0.05); q.dome('trim', s * 0.24, 0.47, 0.25, 0.29, 0.2, 0.22, { r: [0.3, 0, -s * 0.25] }); for (let i = 0; i < 3; i++) q.cyl('dark', s * (0.36 + i * 0.03), 0.56 - i * 0.05, 0.26, 0.025, 0.2, 0.025, { r: [0.3, 0, -s * (0.6 + i * 0.3)] }); q.tor('gold', s * 0.4, 0.2, 0, 0.14, 0.4, 0.14, { r: [PI / 2, 0, 0] }); q.sph('gem', s * 0.42, 0.04, 0, 0.12, 0.16, 0.12, { em: 0.4 }); }); q.around(12, 0.4, (x, z, a) => q.fea(['cloth', 'trim'][Math.round(a * 6 / PI) % 2], x, -0.06, z, 0.3, 0.6, 0.1, { r: [Math.cos(a) * 0.9 + PI, a, -Math.sin(a) * 0.9] })); },
      seat(q, p) { q.cyl('wood', 0, 2, 0, 30, 4, 30); nest(q, 0, 5, 0, 18, 3.4); nest(q, 0, 8.6, 0, 19.4, 3.2); for (let i = 0; i < 14; i++) q.cyl(i % 2 ? 'straw' : 'straw2', Math.sin(i * 0.45) * 18, 8 + (i % 3) * 2, Math.cos(i * 0.45) * 18, 0.8, 13, 0.8, { r: [1.1, i * 0.45, 0.5 - (i % 3) * 0.4] }); q.dome('gold', 0, 7, 0, 25, 9, 25, { em: 0.08 }); q.around(9, 11, (x, z, a, i) => q[i % 3 ? 'sph' : 'cyl'](['gem', 'gem2', 'silver', 'gold'][i % 4], x, 10 + (i % 2), z, 3.4, i % 3 ? 3.4 : 0.8, 3.4, { r: [i, 0, i * 0.6], em: 0.2 }), 0.3); p.sph('cloth', 0, 16, -1, 14, 19, 14.6); p.sph('skin', 0, 16, 2.6, 9.6, 14, 8.6); p.two(s => { for (let i = 0; i < 4; i++) p.fea(i % 2 ? 'trim' : 'cloth', s * (8.4 + i * 1.2), 15.6 - i * 1.4, 0.6 - i * 1.6, 2.4, 17 - i, 6, { r: [0.1, 0, s * (0.25 + i * 0.1)] }); }); p.cyl('gold', 0, 21.6, 3.6, 7.6, 1, 7); p.sph('gem2', 0, 19.4, 7.2, 3, 3.4, 1.6, { em: 0.35 }); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/obsidian2.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;

  /* ---------- p0282 · the board ---------- */
  const foot = (q, c, w, h) => { q.cyl(c, 0, h * 0.05, 0, w, h * 0.1, w); q.cyl(c, 0, h * 0.125, 0, w * 0.86, h * 0.05, w * 0.86); q.cyl(c, 0, h * 0.17, 0, w * 0.66, h * 0.05, w * 0.66); };
  settle('p0282', {
    pal: { ground: '#5f8a7a', wall: '#f4e8d0', wall2: '#3a3240', square: '#e8d8b8', square2: '#4a4454', wood: '#8a5a34', road: '#f0e2c4', curb: '#4a4050', plaza: '#c84a4a', lamp: '#ffe08a', accent: '#e0b03a', red: '#c84a4a', rock: '#5f7a78', dark: '#26202c', felt: '#3f8a5a', rubble: '#f4e8d0' },
    air0: ['#3f8ad0', '#e8f0e0', '#ffffff', '#cfe0d8', 0.00095, 0.78, [0.56, 0.66, 0.44], 1.24, 2],
    land: { form: 'mesas', k: 0.6, near: 384, far: 680 },
    plan: 'cross', cross: true, road: ['checks', 18], court: 40,
    paint(q) { for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) q.box((i + j) % 2 ? 'square' : 'square2', (i - 4) * 58, -0.02, (j - 4) * 58 - 40, 58, 0.2, 58); q.two(s => { q.box('wood', s * 267, 0.6, -40, 12, 1.6, 546); q.box('wood', 0, 0.6, -40 + s * 267, 546, 1.6, 12); }); },
    kinds: {
      house: { w: [13, 16], h: [17, 23], make(q, w, h, r) { const c = r() < 0.5 ? 'wall' : 'wall2', k = Math.floor(r() * 3), g = c === 'wall' ? 'dark' : 'square'; foot(q, c, w * 0.96, h); if (k === 0) { q.tap(c, 0, h * 0.47, 0, w * 0.64, h * 0.58, w * 0.64); q.cyl(c, 0, h * 0.79, 0, w * 0.76, h * 0.08, w * 0.76); q.cyl(g, 0, h * 0.84, 0, w * 0.56, h * 0.03, w * 0.56); q.around(6, w * 0.31, (x, z, a) => q.box(c, x, h * 0.89, z, w * 0.22, h * 0.13, w * 0.15, { r: [0, a, 0] })); } else if (k === 1) { q.fru(c, 0, h * 0.42, 0, w * 0.64, h * 0.48, w * 0.64); q.cyl(c, 0, h * 0.67, 0, w * 0.56, h * 0.045, w * 0.56); q.sph(c, 0, h * 0.84, 0, w * 0.52, h * 0.34, w * 0.52); } else { q.fru(c, 0, h * 0.42, 0, w * 0.6, h * 0.48, w * 0.6); q.cyl(c, 0, h * 0.67, 0, w * 0.54, h * 0.045, w * 0.54); q.sph(c, 0, h * 0.85, 0, w * 0.42, h * 0.38, w * 0.42); q.sph(c, 0, h * 1.05, 0, w * 0.13, h * 0.09, w * 0.13); q.box(g, w * 0.09, h * 0.92, w * 0.1, w * 0.06, h * 0.22, w * 0.3, { r: [0, 0, -0.6] }); } S.door(q, 'wood', w * 0.2, h * 0.3, w * 0.33, 'accent'); q.two(s => q.box('lamp', s * w * 0.15, h * 0.48, w * 0.25, 1.5, 2.6, 0.8, { g: 1, em: 0.7 })); } },
      tall: { w: [15, 17], h: [38, 50], hp: 190, make(q, w, h, r) { const c = r() < 0.5 ? 'wall' : 'wall2', k = Math.floor(r() * 3), g = c === 'wall' ? 'dark' : 'square'; foot(q, c, w, h * 0.8); if (k < 2) { q.fru(c, 0, h * 0.4, 0, w * 0.6, h * 0.56, w * 0.6); q.cyl(c, 0, h * 0.68, 0, w * 0.56, h * 0.025, w * 0.56); q.cyl(c, 0, h * 0.72, 0, w * 0.42, h * 0.03, w * 0.42); q.fru(c, 0, h * 0.81, 0, w * 0.56, h * 0.16, w * 0.56, { r: [PI, 0, 0] }); if (k) { q.around(8, w * 0.24, (x, z) => q.sph(c, x, h * 0.9, z, w * 0.13, w * 0.13, w * 0.13)); q.sph('accent', 0, h * 0.93, 0, w * 0.22, w * 0.22, w * 0.22); } else { q.dome(c, 0, h * 0.89, 0, w * 0.5, h * 0.1, w * 0.5); q.cyl('accent', 0, h * 0.95, 0, w * 0.06, h * 0.08, w * 0.06); q.cyl('accent', 0, h * 0.965, 0, w * 0.2, h * 0.018, w * 0.2); q.sph('accent', 0, h * 1.0, 0, w * 0.13, w * 0.13, w * 0.13); } } else { q.box(c, 0, h * 0.36, -w * 0.06, w * 0.3, h * 0.48, w * 0.44, { r: [0.14, 0, 0] }); q.box(c, 0, h * 0.62, w * 0.02, w * 0.28, h * 0.24, w * 0.44, { r: [-0.1, 0, 0] }); q.box(c, 0, h * 0.7, w * 0.3, w * 0.25, h * 0.14, w * 0.56, { r: [0.42, 0, 0] }); q.two(s => { q.cone(c, s * w * 0.09, h * 0.8, -w * 0.06, w * 0.12, h * 0.12, w * 0.14); q.sph(g, s * w * 0.14, h * 0.71, w * 0.18, w * 0.05, h * 0.03, w * 0.08); }); for (let i = 0; i < 5; i++) q.box(g, 0, h * (0.74 - i * 0.1), -w * (0.24 + (i % 2) * 0.02 + i * 0.012), w * 0.1, h * 0.09, w * 0.12, { r: [0.2, 0, 0] }); } S.door(q, 'wood', w * 0.18, h * 0.14, w * 0.3, 'accent'); q.two(s => q.box('lamp', s * w * 0.13, h * 0.3, w * 0.24, 1.4, 2.8, 0.8, { g: 1, em: 0.7 })); }, falls: { wait: 0.5, note: [[120, 0.4, 0.3, 0, 0.7], [180, 0.3, 0.2, 0.2, 0.7]], boom: 1.4 } },
      small: { w: [7, 9], h: [8, 11], empty: true, make(q, w, h, r) { const c = r() < 0.5 ? 'wall' : 'wall2'; foot(q, c, w * 0.8, h); q.fru(c, 0, h * 0.42, 0, w * 0.54, h * 0.46, w * 0.54); q.cyl(c, 0, h * 0.66, 0, w * 0.48, h * 0.05, w * 0.48); q.sph(c, 0, h * 0.83, 0, w * 0.46, h * 0.34, w * 0.46); if (r() < 0.4) { q.n.r[2] = PI / 2; q.n.p[1] = w * 0.38; } } },
    },
    lamp: { step: 27, out: 3, make(q, r) { q.lcyl('wood', 0, 0.4, 0, 1.6, 0.8, 1.6); q.lcyl('accent', 0, 2.8, 0, 0.4, 5, 0.4); q.lsph('lamp', 0, 5.8, 0, 1.4, 1.4, 1.4, { em: 0.9 }); } },
    props: { n: 26, radius: 1.5, make(q, r, i) { const c = ['wall', 'red', 'wall2', 'accent'][i % 4]; if (i % 3) { q.box(c, 0, 0.9, 0, 1.8, 1.8, 1.8, { r: [0, r() * 3, 0] }); } else for (let k = 0; k < 3; k++) q.lcyl(c, 0, 0.3 + k * 0.5, 0, 2, 0.44, 2); } },
    far: { n: 80, from: 345, make(q, r, i) { const h = 28 + r() * 60, c = i % 2 ? 'wall' : 'wall2'; if (i % 4 === 0) q.hex('rock', 0, h * 0.2, 0, h, h * 0.5, h * 0.8); else { q.n.r[2] = i % 5 === 0 ? 1.35 : (r() - 0.5) * 0.2; q.cyl(c, 0, h * 0.06, 0, h * 0.4, h * 0.12, h * 0.4); q.fru(c, 0, h * 0.36, 0, h * 0.26, h * 0.54, h * 0.26); q.cyl(c, 0, h * 0.64, 0, h * 0.24, h * 0.04, h * 0.24); q.sph(c, 0, h * 0.78, 0, h * 0.22, h * 0.26, h * 0.22); } } },
    folk: { frame: 'ghost', w: 0.9, top: 0.85, voice: 'click', blood: '#c84a4a', cap: '#f4e8d0', base: { dark: '#26202c' },
      pals: [{ skin: '#fff4de', cloth: '#f4e8d0', trim: '#e0b03a' }, { skin: '#4a4254', cloth: '#3a3240', trim: '#e0b03a', eye: '#ffffff', mouth: '#c84a4a' }, { skin: '#fff4de', cloth: '#ece0c8', trim: '#c84a4a' }, { skin: '#544a60', cloth: '#443c4e', trim: '#c84a4a', eye: '#ffffff', mouth: '#e0b03a' }],
      head: [['cyl', 'trim', 0, 0.0, 0, 0.92, 0.12, 0.92], ['sph', 'skin', 0, 0.42, 0, 0.84, 0.84, 0.84], ['tiny', 'eye', 0.17, 0.46, 0.38, 0.13, 0.2, 0.08], ['tiny', 'eye', -0.17, 0.46, 0.38, 0.13, 0.2, 0.08], ['box', 'mouth', 0, 0.24, 0.4, 0.2, 0.06, 0.06, { m: 3.4 }]] },
    king: { bald: true, y: 26.5, scale: 12.5, trophy: 0.82, rest: -0.4, pal: { skin: '#fff4de', cloth: '#f4e8d0', trim: '#e0b03a' }, room: 21,
      head(q) { q.cyl('trim', 0, -0.02, 0, 1.0, 0.12, 1.0); q.dome('wall', 0, 0.42, 0, 0.9, 0.92, 0.9, { r: [0, 0, -PI / 2] }); q.dome('wall2', 0, 0.42, 0, 0.9, 0.92, 0.9, { r: [0, 0, PI / 2] }); q.sph('wall2', 0.18, 0.5, 0.38, 0.16, 0.22, 0.08); q.sph('wall', -0.18, 0.5, 0.38, 0.16, 0.22, 0.08); q.box('wall2', 0.19, 0.67, 0.38, 0.24, 0.05, 0.1, { r: [0, 0.3, 0.3] }); q.box('wall', -0.19, 0.67, 0.38, 0.24, 0.05, 0.1, { r: [0, -0.3, -0.3] }); q.box('wall2', 0.09, 0.22, 0.42, 0.18, 0.05, 0.05); q.box('wall', -0.09, 0.22, 0.42, 0.18, 0.05, 0.05); q.fea('wall2', 0.17, 0.31, 0.44, 0.36, 0.12, 0.1, { r: [0, 0, -0.2] }); q.fea('wall', -0.17, 0.31, 0.44, 0.36, 0.12, 0.1, { r: [0, 0, 0.2] }); q.cyl('trim', 0, 0.84, 0, 0.72, 0.1, 0.72); q.fru('trim', 0, 1.06, 0, 0.9, 0.36, 0.9, { r: [PI, 0, 0] }); q.around(8, 0.4, (x, z, a, i) => q.sph(i % 2 ? 'wall' : 'wall2', x, 1.28, z, 0.19, 0.19, 0.19)); q.dome('red', 0, 1.22, 0, 0.7, 0.36, 0.7); q.cyl('trim', 0, 1.46, 0, 0.08, 0.2, 0.08); q.sph('trim', 0, 1.6, 0, 0.2, 0.2, 0.2); },
      seat(q, p) { for (let i = 0; i < 3; i++) for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if (i === 2 ? a > 0 && a < 4 && b > 0 && b < 4 : i === 1 ? false : true) q.box((a + b + i) % 2 ? 'wall' : 'wall2', (a - 2) * 8, 1.2 + i * 1.3, (b - 2) * 8, 8, 2.4, 8); p.cyl('wall', 0, 6, 0, 20, 3, 20); p.cyl('trim', 0, 8, 0, 17, 1, 17); const half = (c, s) => { const g = p.at(0, 0, 0); g.fru(c, s * 0.05, 16, 0, 14, 16, 13.6); return g; }; half('wall', 1); p.box('wall2', -3.6, 12, 0, 6.8, 7, 12); p.box('wall2', -2.6, 18, 0, 5, 7, 8.8); p.cyl('trim', 0, 24, 0, 10.6, 1.4, 10.6); p.two(s => { p.cyl(s > 0 ? 'wall' : 'wall2', s * 8.4, 18, 2, 3, 11, 3, { r: [-0.3, 0, s * 0.6] }); p.sph(s > 0 ? 'wall' : 'wall2', s * 11, 13, 4, 3.4, 3.4, 3.4); }); q.two(s => { const g = q.at(s * 17, 3.6, 12), c = s > 0 ? 'wall2' : 'wall'; foot(g, c, 6, 10); g.fru(c, 0, 4.4, 0, 4, 5, 4); g.sph(c, 0, 8.4, 0, 3.8, 3.8, 3.8); }); } },
  });

  /* ---------- p0391 · thread, pins, buttons ---------- */
  const spool = (q, c, x, y, z, w, h) => { q.cyl('wood', x, y + h * 0.05, z, w, h * 0.1, w); q.cyl('wood', x, y + h * 0.95, z, w, h * 0.1, w); q.cyl(c, x, y + h * 0.5, z, w * 0.8, h * 0.82, w * 0.8); for (let i = 0; i < 3; i++) q.tor(c, x, y + h * (0.28 + i * 0.22), z, w * 0.6, h * 0.5, w * 0.6, { r: [0.05, 0, 0.04] }); q.cyl('dark', x, y + h * 1.001, z, w * 0.26, h * 0.02, w * 0.26); };
  const button = (q, c, x, y, z, R, t, o) => { const g = q.at(x, y, z); if (o) g.n.r = o; g.cyl(c, 0, 0, 0, R * 2, t, R * 2); g.tor(c, 0, t * 0.4, 0, R * 2.4, t * 4, R * 2.4); for (let i = 0; i < 4; i++) g.lcyl('dark', (i % 2 - 0.5) * R * 0.5, t * 0.06, (i > 1 ? 0.5 : -0.5) * R * 0.5, R * 0.26, t, R * 0.26); return g; };
  settle('p0391', {
    pal: { ground: '#cc8290', c1: '#e0455a', c2: '#2f7fd0', c3: '#f0b02f', c4: '#3fa878', c5: '#8a5ac0', wood: '#c89a64', road: '#ffe08a', curb: '#8a5a44', plaza: '#fff0dc', lamp: '#fff0a8', accent: '#e0455a', patch1: '#d0705f', patch2: '#5f94c8', patch3: '#d0a43f', patch4: '#5fa878', steel: '#cfd8e4', rock: '#c08a98', dark: '#4a2f38', white: '#fffaf0', rubble: '#e0455a' },
    air0: ['#5fa0e8', '#ffe4d8', '#ffffff', '#f4d8d0', 0.00095, 0.8, [-0.56, 0.68, 0.42], 1.2, 2],
    land: { form: 'swell', k: 1.5, near: 300, far: 640 },
    plan: 'avenue', road: ['planks', 14],
    paint(q, r) { const down = []; for (let i = 0; i < 34; i++) { const a = r() * TAU, R = 40 + r() * 210, x = Math.sin(a) * R, z = Math.cos(a) * R - 40, w = 34 + r() * 40, d = 34 + r() * 40, c = 'patch' + (1 + (i % 4)); let n = 0; while (down.some(o => o[4] === n && Math.abs(o[0] - x) < (o[2] + w) * 0.62 && Math.abs(o[1] - z) < (o[3] + d) * 0.62)) n++; down.push([x, z, w, d, n]); const y = 0.02 + n * 0.035; const g = q.at(x, y, z, r() * 0.6 - 0.3); g.box(c, 0, -0.08, 0, w, 0.16, d); for (let k = 0; k < 6; k++) { g.box('white', (k - 2.5) * w / 6, 0.02, d / 2 - 1.4, w * 0.07, 0.1, 0.5); g.box('white', w / 2 - 1.4, 0.02, (k - 2.5) * d / 6, 0.5, 0.1, d * 0.07); } } },
    kinds: {
      house: { w: [12, 15], h: [14, 19], make(q, w, h, r) { const c = 'c' + (1 + Math.floor(r() * 5)); spool(q, c, 0, 0, 0, w * 0.96, h); S.door(q, 'wood', w * 0.2, h * 0.36, w * 0.4, 'dark'); q.two(s => { button(q, 'white', Math.sin(s * 0.8) * w * 0.41, h * 0.6, Math.cos(0.8) * w * 0.41, w * 0.09, 0.8, [PI / 2, 0, -s * 0.8]); q.box('lamp', Math.sin(s * 0.45) * w * 0.4, h * 0.3, Math.cos(0.45) * w * 0.405, 1.3, 1.9, 0.4, { r: [0, s * 0.45, 0], g: 1, em: 0.6 }); }); if (r() < 0.5) { q.lcyl('steel', w * 0.14, h * 1.14, 0, 0.44, h * 0.6, 0.44, { r: [0, 0, -0.3] }); q.lsph(c, w * 0.225, h * 1.42, 0, 1.6, 1.6, 1.6); } q.lcyl(c, w * 0.46, h * 0.3, w * 0.1, 0.34, h * 0.6, 0.34, { r: [0, 0, 0.1] }); }, falls: { note: [[230, 0.2, 0.2, 0, 0.8], [180, 0.2, 0.16, 0.12, 0.8]] } },
      tall: { w: [12, 14], h: [36, 48], hp: 140, make(q, w, h, r) { const k = Math.floor(r() * 5); for (let i = 0; i < 3; i++) spool(q, 'c' + (1 + (k + i) % 5), (i - 1) * 0.5, h * i * 0.2, 0, w * (0.94 - i * 0.14), h * 0.2); q.lcyl('steel', 0, h * 0.8, 0, 1.3, h * 0.44, 1.3); q.cone('steel', 0, h * 1.05, 0, 1.3, h * 0.08, 1.3); q.lcyl('dark', 0, h * 0.63, 0, 1.36, h * 0.03, 0.6); q.halo('c' + (1 + k), 0, h * 0.72, 0, w * 0.3, 20, w * 0.3, { r: [0.4, 0, 0.3] }); S.door(q, 'wood', w * 0.2, h * 0.12, w * 0.4, 'dark'); q.two(s => q.box('lamp', s * w * 0.16, h * 0.31, w * 0.34, 1.3, 2, 0.5, { g: 1, em: 0.6 })); } },
      small: { w: [8, 11], h: [6, 8], empty: true, make(q, w, h, r) { const c = 'c' + (1 + Math.floor(r() * 5)); if (r() < 0.55) { q.around(6, w * 0.2, (x, z) => q.sph(c, x, h * 0.36, z, w * 0.5, h * 0.74, w * 0.5)); q.sph('c4', 0, h * 0.7, 0, w * 0.3, h * 0.12, w * 0.3); for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4; q.lcyl('steel', Math.sin(a) * w * 0.2, h * 0.94, Math.cos(a) * w * 0.2, 0.24, h * 0.7, 0.24, { r: [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3] }); q.lsph(['white', 'c2', 'c3', 'c5'][i], Math.sin(a) * w * 0.26, h * 1.27, Math.cos(a) * w * 0.26, 1.2, 1.2, 1.2); } } else { for (let i = 0; i < 3; i++) button(q, 'c' + (1 + (i * 2 + Math.floor(w)) % 5), (i - 1) * 0.6, 0.7 + i * 1.5, (i % 2) * 0.7, w * (0.4 - i * 0.05), 1.3); } } },
    },
    lamp: { step: 23, make(q, r) { q.lcyl('steel', 0, 3, 0, 0.3, 6.4, 0.3, { r: [0.05, 0, 0.05] }); q.lsph('c' + (1 + Math.floor(r() * 5)), 0.3, 6.6, 0.3, 1.8, 1.8, 1.8, { em: 0.35 }); } },
    props: { n: 28, radius: 1.5, make(q, r, i) { const c = 'c' + (1 + (i % 5)); if (i % 3 === 0) { q.lsph(c, 0, 1.1, 0, 2.2, 2.2, 2.2); q.halo(c, 0, 1.1, 0, 1.5, 3, 1.5, { r: [0.5, 0, 0.3] }); q.halo(c, 0, 1.1, 0, 1.5, 3, 1.5, { r: [1.3, 0.6, 0] }); } else if (i % 3 === 1) { q.lcyl('wood', 0, 0.2, 0, 1.8, 0.3, 1.8); q.lcyl(c, 0, 1.1, 0, 1.4, 1.6, 1.4); q.lcyl('wood', 0, 2, 0, 1.8, 0.3, 1.8); } else q.lcyl(c, 0, 0.8, 0, 1.9, 0.4, 1.9, { r: [1.1, 0, 0.2] }); } },
    deco: { n: 40, make(q, r, i) { const c = 'c' + (1 + (i % 5)); if (i % 2) { q.lcyl('steel', 0, 2.2, 0, 0.2, 4.6, 0.2, { r: [(r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7] }); q.lsph(c, 0, 4.4, 0, 1, 1, 1); } else q.lcyl(c, 0, 0.14, 0, 3, 0.4, 3); } },
    far: { n: 100, from: 325, make(q, r, i) { const h = 22 + r() * 50, c = 'c' + (1 + (i % 5)); if (i % 4 === 0) { q.lcyl('steel', 0, h * 0.6, 0, h * 0.04, h * 1.3, h * 0.04, { r: [(r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4] }); q.lsph(c, 0, h * 1.2, 0, h * 0.24, h * 0.24, h * 0.24); } else if (i % 4 === 1) { q.lcyl('wood', 0, h * 0.05, 0, h * 0.7, h * 0.08, h * 0.7); q.lcyl(c, 0, h * 0.4, 0, h * 0.54, h * 0.64, h * 0.54); q.lcyl('wood', 0, h * 0.75, 0, h * 0.7, h * 0.08, h * 0.7); } else if (i % 4 === 2) { q.lsph(c, 0, h * 0.36, 0, h * 0.8, h * 0.8, h * 0.8); q.halo(c, 0, h * 0.36, 0, h * 0.56, h * 0.8, h * 0.56, { r: [0.6, 0, 0.4] }); } else { q.lcyl(c, 0, h * 0.3, 0, h * 0.8, h * 0.12, h * 0.8, { r: [1.25, 0, 0.2] }); } } },
    folk: { frame: 'stout', w: 0.76, top: 1.15, voice: 'bright', blood: '#fff4e0', cap: '#fff4e0', base: { pants: '#fff4e0', dark: '#4a2f38', white: '#fffaf0', eye: '#3a2630', eye2: '#2f7fd0' },
      pals: [{ skin: '#f8dcc0', cloth: '#e0455a', trim: '#fffaf0', hair: '#c8702a' }, { skin: '#e8c0a0', cloth: '#2f7fd0', trim: '#f0b02f', hair: '#6a3a2a' }, { skin: '#fff0dc', cloth: '#3fa878', trim: '#fffaf0', hair: '#f0c04a' }, { skin: '#d8a888', cloth: '#8a5ac0', trim: '#ffb0c0', hair: '#3a3040' }],
      head: [['sph', 'skin', 0, 0.4, 0, 0.92, 0.84, 0.72], ['sph', 'hair', 0, 0.66, -0.06, 0.98, 0.56, 0.78], ['sph', 'hair', 0.52, 0.34, -0.04, 0.24, 0.62, 0.24], ['sph', 'hair', -0.52, 0.34, -0.04, 0.24, 0.62, 0.24], ['cyl', 'eye', 0.19, 0.42, 0.35, 0.2, 0.06, 0.2, { r: [PI / 2, 0, 0] }], ['cyl', 'eye2', -0.19, 0.42, 0.35, 0.22, 0.06, 0.22, { r: [PI / 2, 0, 0] }], ['tiny', 'white', 0.19, 0.42, 0.385, 0.07, 0.07, 0.04], ['tiny', 'white', -0.19, 0.42, 0.385, 0.07, 0.07, 0.04], ['box', 'mouth', 0, 0.2, 0.34, 0.28, 0.04, 0.04, { m: 4 }], ['box', 'mouth', 0.08, 0.2, 0.35, 0.025, 0.1, 0.03], ['box', 'mouth', -0.08, 0.2, 0.35, 0.025, 0.1, 0.03]] },
    king: { y: 25.5, scale: 12.5, trophy: 0.86, rest: -0.4, pal: { skin: '#fff0dc', cloth: '#8a3aa8', trim: '#ffd24a', hair: '#e0455a' }, room: 20,
      head(q) { q.fru('steel', 0, 1.2, -0.04, 0.6, 0.56, 0.6); q.tor('steel', 0, 0.94, -0.04, 0.52, 1, 0.52); q.dome('steel', 0, 1.46, -0.04, 0.34, 0.2, 0.34); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; q.sph('dark', Math.sin(a) * 0.24, 1.2 + (i % 2) * 0.12, Math.cos(a) * 0.24 - 0.04, 0.05, 0.05, 0.05); } [[-0.4, 0.98, 0.5, 'c2'], [0.42, 0.98, -0.5, 'c3'], [-0.28, 1.0, 0.24, 'c4'], [0.3, 1.02, -0.3, 'white']].forEach(([x, y, t, c]) => { q.cyl('steel', x * 1.3, y + 0.2, 0.06, 0.025, 0.6, 0.025, { r: [0.2, 0, t] }); q.sph(c, x * 1.3 - Math.sin(t) * 0.3, y + 0.5, 0.12, 0.14, 0.14, 0.14); }); q.two(s => { q.cyl(s > 0 ? 'dark' : 'c2', s * 0.2, 0.42, 0.35, 0.29, 0.07, 0.29, { r: [PI / 2, 0, 0] }); for (let i = 0; i < 4; i++) q.tiny('white', s * 0.2 + (i % 2 - 0.5) * 0.09, 0.42 + (i > 1 ? 0.045 : -0.045), 0.39, 0.045, 0.045, 0.03); q.sph('#ff9aa8', s * 0.33, 0.24, 0.27, 0.16, 0.12, 0.08); q.box('dark', s * 0.21, 0.61, 0.33, 0.22, 0.035, 0.05, { r: [0, 0, s * 0.2] }); }); q.tor('trim', 0, -0.02, 0, 0.62, 1, 0.56); q.cyl('trim', 0.2, -0.1, 0.34, 0.12, 0.42, 0.03, { r: [0.1, 0, 0.1] }); },
      seat(q, p) { q.around(9, 11, (x, z) => q.sph('c1', x, 8, z, 17, 16, 17), 0.2); q.sph('c4', 0, 15.6, 0, 16, 3, 16); q.around(5, 12, (x, z, a) => q.fea('c4', x, 15, z, 5, 13, 1.4, { r: [Math.cos(a) * 1.35, a, -Math.sin(a) * 1.35] })); [[-16, -10, 'c2', 0.2], [16, -11, 'c3', -0.16], [-9, -17, 'white', 0.1], [10, -17, 'c5', -0.1]].forEach(([x, z, c, t]) => { q.cyl('steel', x, 28, z, 0.7, 38, 0.7, { r: [-0.1, 0, t] }); q.sph(c, x - Math.sin(t) * 19, 47, z - 2, 4.6, 4.6, 4.6); }); q.two(s => spool(q, s > 0 ? 'c3' : 'c2', s * 23, 0, 11, 9, 11)); S.stand(p.at(0, 6.6, 0), 'cloth', 'trim', 'skin', 0.78); p.box('road', 0, 17, 6.2, 1.8, 17, 0.4, { r: [-0.2, 0, 0.2] }); for (let i = 0; i < 6; i++) p.box('dark', 0.4 - i * 0.2, 11 + i * 2.2, 7.3 - i * 0.44, 1.1, 0.24, 0.3); } },
  });

  /* ---------- p0394 · pipes ---------- */
  const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
  const pipe = (q, c, x, z, d, h, y0 = 0) => { q.cone(c, x, y0 + h * 0.06, z, d, h * 0.12, d, { r: [PI, 0, 0] }); q.cyl(c, x, y0 + h * 0.56, z, d, h * 0.88, d); q.box('dark', x, y0 + h * 0.2, z + d * 0.44, d * 0.6, h * 0.035 + 0.3, d * 0.2); q.cyl('dark', x, y0 + h * 1.0, z, d * 0.8, 0.3, d * 0.8); };
  settle('p0394', {
    pal: { ground: '#2f6a62', wall: '#8a3a34', wall2: '#5a2a30', brass: '#ffc84a', silver: '#d4e0ee', copper: '#e08a4a', wood: '#7a3f2a', ivory: '#fff6e0', road: '#e0cfa4', curb: '#8a2f34', plaza: '#e8d8b0', lamp: '#fff0a0', accent: '#ffc84a', rock: '#2f5a58', dark: '#1f1a28', red: '#d0384a', rubble: '#8a3a34' },
    air0: ['#0f5f7a', '#fff0a8', '#fffbe0', '#cfe0a8', 0.00105, 0.84, [0.7, 0.5, 0.4], 1.2, 2],
    land: { form: 'mesas', k: 0.8, near: 310, far: 640 },
    plan: 'crescent', road: ['slabs', 15],
    kinds: {
      house: { w: [13, 17], h: [18, 25], make(q, w, h, r) { const c = ['brass', 'silver', 'copper'][Math.floor(r() * 3)], b = r() < 0.6 ? 'wall' : 'wall2', y = h * 0.36; q.box(b, 0, y / 2, 0, w * 0.94, y, w * 0.62); q.box('brass', 0, y, 0, w, 0.7, w * 0.68); q.box('wood', 0, 0.5, 0, w, 1, w * 0.7); for (let i = -2; i <= 2; i++) pipe(q, c, i * w * 0.18, 0, w * 0.155, (h - y) * (1.02 - Math.abs(i) * 0.17), y); q.box('ivory', 0, y * 0.62, w * 0.36, w * 0.6, 0.6, w * 0.12); for (let i = 0; i < 5; i++) q.box('dark', (i - 2) * w * 0.11, y * 0.62 + 0.4, w * 0.34, w * 0.05, 0.5, w * 0.07); S.door(q, 'dark', w * 0.18, y * 0.5, w * 0.32, 'brass'); q.two(s => q.cyl('lamp', s * w * 0.34, y * 0.62, w * 0.315, 2.4, 0.5, 2.4, { r: [PI / 2, 0, 0], g: 1, em: 0.7 })); }, falls: { wait: 0.05, note(b, sf) { const k = Math.floor(sf.idRoll(b.id, '/tune') * 6); return [0, 2, 4].map((n, i) => [SCALE[(k + n) % 8] * 0.5, 1.6, 0.16, i * 0.05, 0.5]); } } },
      tall: { w: [13, 15], h: [38, 52], hp: 170, make(q, w, h, r) { const c = ['brass', 'silver', 'copper'][Math.floor(r() * 3)]; q.cyl('wood', 0, 1.6, 0, w * 0.9, 3.2, w * 0.9); q.cyl('brass', 0, 3.4, 0, w * 0.94, 0.7, w * 0.94); pipe(q, c, 0, 0, w * 0.34, h * 0.96, 3); q.around(7, w * 0.33, (x, z, a, i) => pipe(q, i % 2 ? c : 'silver', x, z, w * 0.17, h * (0.44 + ((i * 3) % 7) * 0.05), 3)); q.tor('red', 0, h * 0.34, 0, w * 0.62, 5, w * 0.62); q.two(s => q.box('lamp', s * 0.9, h * 0.42, w * 0.17, 1, 2.4, 0.4, { g: 1, em: 0.7 })); }, falls: { wait: 0.05, note(b, sf) { const k = Math.floor(sf.idRoll(b.id, '/tune') * 5); return [0, 2, 4, 6].map((n, i) => [SCALE[(k + n) % 8] * 0.25, 2.6, 0.2, i * 0.07, 0.4]); }, boom: 1.2 } },
      small: { w: [7, 9], h: [9, 12], empty: true, make(q, w, h, r, sf) { if (r() < 0.5) { q.tap('wood', 0, h * 0.46, 0, w * 0.56, h * 0.92, w * 0.44); q.box('brass', 0, h * 0.94, 0, w * 0.34, h * 0.06, w * 0.28); q.box('ivory', 0, h * 0.5, w * 0.2, w * 0.18, h * 0.66, 0.4); const n = q.at(0, h * 0.18, w * 0.25); n.lcyl('silver', 0, h * 0.34, 0, 0.34, h * 0.68, 0.34); n.box('brass', 0, h * 0.44, 0, 1.4, 1.2, 0.7); n.n.r[2] = r() < 0.5 ? 0.4 : -0.4; } else { q.cyl('red', 0, h * 0.3, 0, w * 0.8, h * 0.5, w * 0.8); q.cyl('ivory', 0, h * 0.56, 0, w * 0.76, 0.5, w * 0.76); q.two(s => q.tor('brass', 0, h * (0.3 + s * 0.22), 0, w * 0.6, 4, w * 0.6)); q.two(s => q.lcyl('wood', s * w * 0.12, h * 0.68, w * 0.1, 0.4, w * 0.6, 0.4, { r: [1.2, s * 0.6, 0] })); } } },
    },
    lamp: { step: 24, make(q) { q.lcyl('dark', 0, 2.4, 0, 0.3, 4.8, 0.3); q.box('dark', 0, 5, 0.2, 2.4, 1.7, 0.2, { r: [-0.35, 0, 0] }); q.box('ivory', 0, 5.06, 0.34, 2, 1.4, 0.1, { r: [-0.35, 0, 0] }); q.lsph('lamp', 0, 6.4, 0.2, 0.9, 0.9, 0.9, { em: 1 }); } },
    props: { n: 26, radius: 1.5, make(q, r, i) { if (i % 3 === 0) { q.lcone('brass', 0, 1, 0, 2, 2, 2); q.lcyl('brass', 0, 2.4, 0, 0.3, 1.6, 0.3); } else if (i % 3 === 1) { q.lcyl('red', 0, 0.8, 0, 2, 1.4, 2); q.lcyl('ivory', 0, 1.55, 0, 1.9, 0.16, 1.9); } else { q.lsph('copper', 0, 0.9, 0, 1.5, 1.4, 0.8); q.lsph('copper', 0, 1.8, 0, 1.1, 1, 0.7); q.box('wood', 0, 3, 0, 0.3, 2, 0.2); } } },
    deco: { n: 34, make(q, r, i) { const h = 4 + r() * 3; q.lsph('dark', 0, 0.7, 0, 1.7, 1.3, 1.3, { r: [0, 0, 0.3] }); q.box('dark', 0.7, h / 2 + 0.6, 0, 0.26, h, 0.26); if (i % 2) q.box('dark', 1.3, h + 0.2, 0, 1.4, 0.7, 0.2, { r: [0, 0, -0.5] }); else { q.lsph('dark', 3, 0.7, 0, 1.7, 1.3, 1.3, { r: [0, 0, 0.3] }); q.box('dark', 3.7, h / 2 + 0.6, 0, 0.26, h, 0.26); q.box('dark', 2.2, h + 0.5, 0, 3.2, 0.7, 0.26); } } },
    far: { n: 90, from: 330, make(q, r, i) { const h = 30 + r() * 70, c = ['brass', 'silver', 'copper'][i % 3]; if (i % 3 === 0) q.hex('rock', 0, h * 0.2, 0, h * 0.8, h * 0.5, h * 0.7); else for (let k = 0; k < 4; k++) { const H = h * (1 - Math.abs(k - 1) * 0.2); q.cyl(c, (k - 1.5) * h * 0.13, H * 0.5, 0, h * 0.11, H, h * 0.11); q.box('dark', (k - 1.5) * h * 0.13, H * 0.2, h * 0.05, h * 0.07, h * 0.04, h * 0.02); } } },
    folk: { frame: 'coat', w: 0.86, top: 1.2, voice: 'honk', walk: 1.6, blood: '#8a3a34', cap: '#ffc84a', base: { dark: '#1f1a28', bell: '#ffc84a', bell2: '#c48a2a' },
      pals: [{ skin: '#fff6e0', cloth: '#c8303f', trim: '#ffc84a' }, { skin: '#fff6e0', cloth: '#2f4ac0', trim: '#ffc84a', bell: '#d4e0ee', bell2: '#8a9ab0' }, { skin: '#fff6e0', cloth: '#1f8a6a', trim: '#fff6e0', bell: '#e08a4a', bell2: '#a85a2a' }, { skin: '#fff6e0', cloth: '#3a2f4a', trim: '#d0384a' }],
      head: [['cone', 'bell', 0, 0.5, 0.12, 1.06, 0.74, 1.06, { r: [-PI / 2, 0, 0] }], ['cyl', 'bell2', 0, 0.5, 0.47, 0.88, 0.06, 0.88, { r: [PI / 2, 0, 0] }], ['cyl', 'dark', 0, 0.44, 0.5, 0.44, 0.05, 0.36, { r: [PI / 2, 0, 0], m: 1.2, l: 1 }], ['cyl', 'bell', 0, 0.12, -0.18, 0.16, 0.7, 0.16], ['tiny', '#ffffff', 0.2, 0.72, 0.5, 0.21, 0.23, 0.1], ['tiny', '#ffffff', -0.2, 0.72, 0.5, 0.21, 0.23, 0.1], ['tiny', 'eye', 0.2, 0.71, 0.555, 0.1, 0.13, 0.05], ['tiny', 'eye', -0.2, 0.71, 0.555, 0.1, 0.13, 0.05], ['cyl', 'cloth', 0, 1.06, -0.02, 0.5, 0.28, 0.5], ['cyl', 'trim', 0, 0.95, -0.02, 0.54, 0.07, 0.54, { l: 1 }]] },
    king: { bald: true, y: 24.5, scale: 13.5, trophy: 0.7, rest: -0.4, pal: { cloth: '#d02a40', trim: '#ffc84a', skin: '#fff6e0' }, room: 20,
      head(q) { q.cyl('brass', 0, 0.06, -0.3, 0.2, 0.7, 0.2); q.tor('brass', 0, 0.42, -0.42, 0.36, 1.6, 0.5, { r: [0, 0, PI / 2] }); q.cone('brass', 0, 0.56, 0.1, 1.5, 0.96, 1.5, { r: [-PI / 2, 0, 0] }); q.tor('brass', 0, 0.56, 0.56, 1.06, 1.0, 1.06, { r: [PI / 2, 0, 0] }); q.cyl('copper', 0, 0.56, 0.57, 1.36, 0.06, 1.36, { r: [PI / 2, 0, 0] }); q.cyl('dark', 0, 0.44, 0.6, 0.56, 0.04, 0.42, { r: [PI / 2, 0, 0] }); q.cyl('red', 0, 0.36, 0.615, 0.34, 0.04, 0.2, { r: [PI / 2, 0, 0] }); q.two(s => { q.sph('#ffffff', s * 0.26, 0.84, 0.6, 0.27, 0.28, 0.12); q.sph('eye', s * 0.24, 0.82, 0.66, 0.12, 0.15, 0.06); q.box('dark', s * 0.28, 1.04, 0.6, 0.34, 0.07, 0.08, { r: [0, 0, s * 0.3] }); q.fea('dark', s * 0.24, 0.67, 0.63, 0.46, 0.14, 0.1, { r: [0, 0, -s * 0.2] }); }); q.cyl('cloth', 0, 1.46, 0.1, 0.82, 0.62, 0.82, { r: [0.12, 0, 0] }); q.cyl('dark', 0, 1.2, 0.36, 0.86, 0.06, 0.6, { r: [0.3, 0, 0] }); q.cyl('trim', 0, 1.24, 0.08, 0.86, 0.12, 0.86, { r: [0.12, 0, 0] }); q.cyl('trim', 0, 1.76, 0.14, 0.86, 0.08, 0.86, { r: [0.12, 0, 0] }); q.fea('ivory', 0, 2.1, 0.2, 0.3, 0.8, 0.3); q.sph('trim', 0, 1.5, 0.52, 0.22, 0.22, 0.1); },
      seat(q, p) { q.box('wood', 0, 1.6, 0, 38, 3.2, 30); q.box('wall', 0, 9, -11, 37.2, 15, 7); q.box('brass', 0, 16.6, -11, 40, 1, 8); for (let i = -4; i <= 4; i++) pipe(q, ['brass', 'silver'][Math.abs(i) % 2], i * 4.3, -11, 3.8, 36 - Math.abs(i) * 3.6, 16); q.cyl('red', 0, 4, 1, 22, 1.6, 20); S.stand(p.at(0, 4.4, 0), 'cloth', 'trim', 'skin', 0.8); p.two(s => { p.cyl('trim', s * 6.2, 23, 0, 4.6, 1, 4.6); p.around(6, 1.9, (x, z) => p.lcyl('trim', s * 6.4 + x, 21.6, z, 0.4, 2.6, 0.4)); }); for (let i = 0; i < 3; i++) p.two(s => p.sph('trim', s * 2, 19 - i * 3, 5, 1, 1, 0.8)); p.cyl('ivory', 11, 20, 8, 0.6, 16, 0.6, { r: [0.8, 0, -0.5] }); p.sph('red', 9, 15, 3.6, 2, 2, 2); } },
  });

  /* ---------- p0416 · right angles only ---------- */
  settle('p0416', {
    pal: { ground: '#3f3a5c', wall: '#ff6a5a', wall2: '#ffd04a', wall3: '#2fc8b8', wall4: '#fff4e4', wall5: '#5a6af0', road: '#fff4e4', curb: '#6a64a0', plaza: '#fff4e4', lamp: '#fff0a0', accent: '#ff6a5a', rock: '#4a4470', dark: '#1f1a34', rubble: '#ff6a5a' },
    air0: ['#4a5ae0', '#ffc4d8', '#ffffff', '#b8a4d0', 0.001, 0.82, [-0.6, 0.66, 0.42], 1.22, 2],
    land: { form: 'mesas', k: 1.0, near: 310, far: 640 },
    plan: 'grid', road: ['checks', 15],
    kinds: {
      house: { w: [12, 16], h: [16, 22], make(q, w, h, r) { const cs = ['wall', 'wall2', 'wall3', 'wall4', 'wall5'], k = Math.floor(r() * 5), a = w * 0.76, n = 2 + Math.floor(r() * 2); let y = 0; for (let i = 0; i < n; i++) { const s = a * (1 - i * 0.2), c = cs[(k + i * 2) % 5]; const g = q.at((r() - 0.5) * w * 0.12 * i, y + s / 2, (r() - 0.5) * w * 0.12 * i, i ? (r() - 0.5) * 1.2 : 0); g.box(c, 0, 0, 0, s, s, s); g.box('dark', 0, 0, s * 0.501, s * 0.4, s * 0.4, 0.3); g.box('lamp', 0, 0, s * 0.51, s * 0.32, s * 0.32, 0.3, { g: 1, em: 0.6 }); if (!i) { g.box('dark', 0, -s * 0.36, s * 0.505, s * 0.24, s * 0.28, 0.4); } y += s; } if (n < 3) q.box(cs[(k + 3) % 5], a * 0.7, a * 0.2, a * 0.1, a * 0.4, a * 0.4, a * 0.4); }, falls: { note: [[160, 0.2, 0.24, 0, 0.8], [200, 0.2, 0.2, 0.14, 0.8], [240, 0.2, 0.16, 0.26, 0.8]] } },
      tall: { w: [13, 15], h: [40, 54], hp: 160, make(q, w, h, r, sf) { const cs = ['wall', 'wall2', 'wall3', 'wall4', 'wall5'], k = Math.floor(r() * 5), n = 6; let y = 0; const u = h / 5.1; for (let i = 0; i < n; i++) { const s = u * (1.05 - i * 0.09), g = q.at((r() - 0.5) * w * 0.26, y + s / 2, (r() - 0.5) * w * 0.26, r() * 1.4); g.box(cs[(k + i) % 5], 0, 0, 0, s, s, s); g.box('dark', 0, 0, s * 0.502, s * 0.44, s * 0.44, 0.3); g.box('lamp', 0, 0, s * 0.51, s * 0.34, s * 0.34, 0.3, { g: 1, em: 0.6 }); y += s; if (i === n - 1) sf.turning.push([g.n, 1, 0.4]); } }, falls: { wait: 0.3, note: [[110, 0.3, 0.3, 0, 0.8], [146, 0.3, 0.26, 0.16, 0.8], [196, 0.3, 0.22, 0.3, 0.8], [262, 0.3, 0.18, 0.42, 0.8]], boom: 1.3 } },
      small: { w: [7, 9], h: [6, 8], empty: true, make(q, w, h, r) { const cs = ['wall', 'wall2', 'wall3', 'wall4', 'wall5'], k = Math.floor(r() * 5); for (let i = 0; i < 4; i++) { const s = w * 0.36; q.box(cs[(k + i) % 5], i < 3 ? (i - 1) * s * 1.08 : 0, i < 3 ? s / 2 : s * 1.5, 0, s, s, s, { r: [0, i < 3 ? 0 : 0.6, 0] }); } } },
    },
    lamp: { step: 24, make(q, r) { q.box('dark', 0, 2.2, 0, 0.5, 4.4, 0.5); q.box('lamp', 0, 5.2, 0, 1.7, 1.7, 1.7, { r: [0, 0.4, 0], em: 0.8 }); } },
    props: { n: 30, radius: 1.5, make(q, r, i) { q.box(['wall', 'wall2', 'wall3', 'wall4', 'wall5'][i % 5], 0, 1, 0, 2, 2, 2, { r: [0, r() * 1.5, 0] }); if (i % 3 === 0) q.box(['wall3', 'wall5', 'wall2'][i % 3], 0, 2.7, 0, 1.4, 1.4, 1.4, { r: [0, r() * 1.5, 0] }); } },
    deco: { n: 40, make(q, r, i) { const s = 2 + r() * 3; q.box(i % 3 ? 'rock' : 'curb', 0, s * 0.3, 0, s, s, s, { r: [0, 0, 0] }); q.box('rock', s * 0.7, s * 0.1, s * 0.3, s * 0.6, s * 0.6, s * 0.6); } },
    far: { n: 110, from: 325, make(q, r, i) { const s = 14 + r() * 34, cs = ['wall', 'wall2', 'wall3', 'wall4', 'wall5']; if (i % 4 === 0) { const y = 60 + r() * 130; q.box(cs[i % 5], 0, y, 0, s, s, s, { r: [0, r(), 0] }); } else { q.box(i % 3 ? 'rock' : cs[i % 5], 0, s * 0.4, 0, s, s, s); q.box(i % 2 ? 'rock' : cs[(i + 2) % 5], s * 0.2, s * 1.2, 0, s * 0.6, s * 0.6, s * 0.6, { r: [0, 0.4, 0] }); } } },
    folk: { frame: 'coat', w: 0.8, h: 0.92, top: 1.1, voice: 'click', blood: '#fff4e4', cap: '#1f1a34', base: { dark: '#1f1a34', white: '#ffffff', skin: '#fff4e4' },
      pals: [{ skin: '#ff7a6a', cloth: '#ff6a5a', trim: '#fff4e4' }, { skin: '#ffd85a', cloth: '#ffc83a', trim: '#5a6af0' }, { skin: '#3fd8c8', cloth: '#2fc0b0', trim: '#fff4e4' }, { skin: '#7a8aff', cloth: '#5a6af0', trim: '#ffd04a' }],
      head: [['box', 'skin', 0, 0.48, 0, 0.94, 0.94, 0.94], ['box', 'white', 0, 0.56, 0.46, 0.5, 0.42, 0.06], ['box', 'dark', 0, 0.56, 0.49, 0.2, 0.28, 0.05, { l: 1 }], ['box', 'mouth', 0, 0.2, 0.48, 0.34, 0.07, 0.04, { m: 3.2 }]] },
    king: { bald: true, y: 24, scale: 15, trophy: 0.72, rest: -0.46, pal: { skin: '#5a6af0', cloth: '#ff6a5a', trim: '#ffd04a' }, room: 20,
      head(q) { q.box('skin', 0, 0.62, 0, 1.24, 1.24, 1.24); q.box('trim', 0, 1.27, 0, 1.3, 0.1, 1.3); q.box('white', 0, 0.74, 0.61, 0.82, 0.56, 0.08); q.box('dark', 0, 0.72, 0.655, 0.3, 0.42, 0.05); q.box('#ffffff', 0.08, 0.82, 0.685, 0.09, 0.11, 0.03, { em: 0.7 }); q.box('trim', 0, 1.06, 0.62, 0.92, 0.12, 0.16, { r: [0.1, 0, 0] }); q.box('dark', 0, 0.2, 0.62, 0.62, 0.16, 0.06); for (let i = 0; i < 4; i++) q.box('white', (i - 1.5) * 0.14, 0.23, 0.65, 0.1, 0.08, 0.04); for (const x of [-1, 1]) for (const z of [-1, 1]) q.box('trim', x * 0.52, 1.44, z * 0.52, 0.26, 0.26, 0.26); q.two(s => { q.box('trim', s * 0.52, 1.4, 0, 0.26, 0.18, 0.26); q.box('trim', 0, 1.4, s * 0.52, 0.26, 0.18, 0.26); q.box('wall', s * 0.7, 0.6, 0, 0.18, 0.36, 0.36); }); const g = q.at(0, 1.66, 0, 0.6); g.box('wall3', 0, 0.02, 0, 0.36, 0.36, 0.36, { em: 0.25 }); },
      seat(q, p, sf) { q.box('wall5', 0, 1.8, 0, 38, 3.6, 34); q.box('wall3', 0, 5, -1, 29, 3, 25); q.box('wall2', 0, 22, -12, 24, 32, 6); q.two(s => { q.box('wall', s * 14, 11, 0, 6, 9, 20); q.box('wall4', s * 14, 17.4, 7, 5, 4, 5, { r: [0, 0.4, 0] }); const g = q.at(s * 21, 33, -9, 0.4); g.box(s > 0 ? 'wall3' : 'wall', 0, 0, 0, 8, 8, 8); g.box('lamp', 0, 0, 0, 4, 8.2, 4, { em: 0.7 }); sf.turning.push([g.n, 1, s * 0.5]); }); p.box('cloth', 0, 15, 0, 15, 15, 11); p.box('trim', 0, 15, 5.6, 4, 15, 0.6); p.box('trim', 0, 22.6, 0, 17, 1.6, 12); p.box('cloth', 0, 8.6, 5, 14, 5, 11); p.two(s => { p.box('cloth', s * 9.6, 15, 1, 4, 11, 5); p.box('skin', s * 10, 10.6, 6.4, 4.4, 4.4, 8); p.box('cloth', s * 3.8, 4.6, 11, 5.4, 9, 5); p.box('trim', s * 3.8, 1.4, 12.6, 5.6, 2.4, 7); }); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/crystal.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const UP = [-PI / 2, 0, 0]; // stands a flat outline up, its first point on top

  /* ---------- p0031 · under glass ---------- */
  settle('p0031', {
    pal: { ground: '#4f8a48', frame: '#fdfff8', glass: '#a8f0e8', wall: '#fdfff8', soil: '#6a4a34', pot: '#c86a3f', leaf: '#4fa83f', leaf2: '#8fd04a', red: '#ff5a4a', yellow: '#ffc83a', purple: '#a86ae0', pink: '#ff8ab8', wood: '#b07f4a', road: '#d4c094', curb: '#a0703f', plaza: '#dcc89c', lamp: '#fff4b0', accent: '#ffb52f', rock: '#7f9a94', dark: '#2a3a34', straw: '#f0d080', steel: '#b8c8cc', rubble: '#c8f0e8' },
    air0: ['#4fb0e8', '#e8fff0', '#ffffff', '#d4f0e4', 0.00095, 0.82, [0.56, 0.7, 0.42], 1.2, 2],
    land: { form: 'swell', k: 1.3, near: 300, far: 640 },
    plan: 'grid', road: ['slabs', 14],
    kinds: {
      house: { w: [13, 17], h: [13, 17], make(q, w, h, r) { const d = w * 0.86, e = h * 0.56, W = w * 0.86; q.box('wood', 0, 0.8, 0, W * 1.04, 1.6, d * 1.04); for (let i = 0; i < 3; i++) { const x = (i - 1) * W * 0.3; q.box('soil', x, 1.9, 0, W * 0.24, 0.9, d * 0.8); for (let k = 0; k < 2; k++) { const z = (k - 0.5) * d * 0.4; q.lsph(['leaf', 'leaf2'][(i + k) % 2], x, 3.4, z, W * 0.24, 2.8, d * 0.3); q.tiny(['red', 'yellow', 'purple', 'pink'][(i + k + Math.floor(w)) % 4], x, 4.9, z + 0.4, 1.9, 1.7, 1.9); } } q.box('glass', 0, e * 0.5 + 0.8, 0, W, e, d, { a: 0.26 }); S.gable(q, 'glass', e + 0.8, W, d, h * 0.4, 1.0, 0.24); for (const x of [-1, 1]) for (const z of [-1, 1]) q.box('frame', x * W * 0.5, e * 0.5 + 0.8, z * d * 0.5, 0.6, e, 0.6); q.two(s => { q.box('frame', s * W * 0.5, e + 0.9, 0, 0.7, 0.7, d * 1.02); q.box('frame', 0, e * 0.5 + 0.8, s * d * 0.5, W, 0.4, 0.4); const a = Math.atan2(h * 0.4, W * 0.5), L = Math.hypot(h * 0.4, W * 0.5); q.two(t => q.box('frame', s * W * 0.25, e + 0.8 + h * 0.2, t * d * 0.5, L, 0.6, 0.6, { r: [0, 0, -s * a] })); }); q.box('frame', 0, e + 0.8 + h * 0.4, 0, 0.8, 0.8, d * 1.04); q.box('frame', 0, e * 0.32 + 0.8, d * 0.51, w * 0.24, e * 0.64, 0.4); q.box('glass', 0, e * 0.34 + 0.8, d * 0.52, w * 0.17, e * 0.52, 0.4); q.lsph('lamp', 0, e + 0.8, 0, 1.6, 1.6, 1.6, { g: 1, em: 1 }); }, falls: { wait: 0.05, emit: [40, 'glass', 26, 1.4], note: [[2300, 0.5, 0.1, 0, 0.8], [3100, 0.4, 0.08, 0.06, 0.8]], noise: [0.5, 0.2, 5400, 'highpass', 2600] } },
      tall: { w: [16, 18], h: [32, 42], hp: 110, make(q, w, h, r) { const R = w * 0.94; q.cyl('wall', 0, 1.2, 0, R * 1.04, 2.4, R * 1.04); q.tap('wood', 0, h * 0.3, 0, 1.8, h * 0.56, 1.8); for (let i = 0; i < 7; i++) q.fea(i % 2 ? 'leaf' : 'leaf2', Math.sin(i * 0.9) * w * 0.2, h * 0.58, Math.cos(i * 0.9) * w * 0.2, 2.6, w * 0.46, 0.6, { r: [Math.cos(i * 0.9) * 1.25, 0, -Math.sin(i * 0.9) * 1.25] }); q.around(5, w * 0.3, (x, z, a, i) => { q.lsph(['leaf', 'leaf2'][i % 2], x, 4, z, w * 0.24, 4.4, w * 0.24); q.tiny(['red', 'yellow', 'pink'][i % 3], x, 6.2, z, 1.6, 1.6, 1.6); }); q.cyl('glass', 0, h * 0.3 + 2, 0, R, h * 0.5, R, { a: 0.24 }); q.dome('glass', 0, h * 0.55 + 2, 0, R, h * 0.5, R, { a: 0.24 }); q.cyl('frame', 0, h * 0.55 + 2, 0, R * 1.03, 1, R * 1.03); q.cyl('frame', 0, h * 0.3 + 2, 0, R * 1.015, 0.6, R * 1.015); q.around(6, R * 0.5, (x, z, a) => { q.lcyl('frame', x, h * 0.3 + 2, z, 0.6, h * 0.5, 0.6); q.lcyl('frame', x * 0.76, h * 0.69 + 2, z * 0.76, 0.56, h * 0.28, 0.56, { r: [-Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62] }); }); q.cyl('frame', 0, h * 0.82, 0, 4, h * 0.06, 4); q.dome('accent', 0, h * 0.84, 0, 3.6, 3.6, 3.6); S.door(q, 'wood', w * 0.2, h * 0.16, R * 0.5, 'frame'); }, falls: { wait: 0.05, emit: [70, 'glass', 32, 1.8], note: [[1700, 0.7, 0.13, 0, 0.8], [2500, 0.6, 0.1, 0.07, 0.8]], noise: [0.7, 0.26, 5200, 'highpass', 2000] } },
      small: { w: [9, 11], h: [6, 8], empty: true, make(q, w, h, r) { const k = Math.floor(r() * 3); if (k === 0) { q.box('wood', 0, 0.9, 0, w * 0.96, 1.8, w * 0.5); q.box('soil', 0, 1.6, 0, w * 0.88, 0.7, w * 0.42); for (let i = 0; i < 5; i++) { q.lsph('leaf2', (i - 2) * w * 0.17, 2.7, 0, 1.8, 1.9, 1.8); q.lsph(['red', 'yellow'][i % 2], (i - 2) * w * 0.17, 3.7, 0.3, 1.2, 1.2, 1.2); } } else if (k === 1) { q.fru('steel', 0, h * 0.4, 0, w * 0.5, h * 0.6, w * 0.5, { r: [PI, 0, 0] }); q.lcyl('steel', w * 0.4, h * 0.46, 0, 0.8, w * 0.56, 0.8, { r: [0, 0, -0.8] }); q.lcone('steel', w * 0.58, h * 0.72, 0, 2.2, 1.6, 2.2, { r: [0, 0, 2.3] }); q.ltor('steel', -w * 0.26, h * 0.5, 0, w * 0.3, 5, w * 0.3, { r: [PI / 2, 0, 0] }); } else { for (let i = 0; i < 3; i++) { q.fru('pot', (i - 1) * w * 0.3, h * 0.26, (i % 2) * 1.4, w * 0.27, h * 0.5, w * 0.27, { r: [PI, 0, 0] }); q.lsph(['leaf', 'leaf2', 'leaf'][i], (i - 1) * w * 0.3, h * 0.7, (i % 2) * 1.4, w * 0.3, h * 0.5, w * 0.3); q.tiny(['pink', 'yellow', 'purple'][i], (i - 1) * w * 0.3, h * 0.98, (i % 2) * 1.4 + 0.4, 1.5, 1.4, 1.5); } } } },
    },
    lamp: { step: 24, make(q, r) { q.lcyl('frame', 0, 2.6, 0, 0.4, 5.2, 0.4); q.lsph('leaf2', 0, 5, 0, 2.6, 1.6, 2.6); for (let i = 0; i < 3; i++) q.tiny(['red', 'yellow', 'pink'][i], Math.sin(i * 2.1) * 1, 5.4, Math.cos(i * 2.1) * 1, 1, 0.9, 1); q.lsph('lamp', 0, 6.5, 0, 1.1, 1.3, 1.1, { em: 0.9 }); } },
    props: { n: 28, radius: 1.5, make(q, r, i) { q.fru('pot', 0, 0.8, 0, 1.7, 1.6, 1.7, { r: [PI, 0, 0] }); if (i % 2) q.lsph('leaf', 0, 2.1, 0, 1.9, 1.8, 1.9); else for (let k = 0; k < 4; k++) q.fea('leaf2', Math.sin(k * 1.6) * 0.5, 2.4, Math.cos(k * 1.6) * 0.5, 0.6, 2, 0.2, { r: [Math.cos(k * 1.6) * 0.5, 0, -Math.sin(k * 1.6) * 0.5] }); q.tiny(['red', 'yellow', 'pink', 'purple'][i % 4], 0, 3.2, 0, 1, 1, 1); } },
    deco: { n: 50, make(q, r, i) { for (let k = 0; k < 4; k++) { const x = (r() - 0.5) * 4, z = (r() - 0.5) * 4; q.lsph(k % 2 ? 'leaf' : 'leaf2', x, 0.7, z, 1.9, 1.6, 1.9); q.tiny(['red', 'yellow', 'pink', 'purple'][(i + k) % 4], x, 1.6, z, 0.8, 0.8, 0.8); } } },
    far: { n: 110, from: 325, make(q, r, i) { const h = 22 + r() * 46; if (i % 4 === 0) { q.cyl('glass', 0, h * 0.2, 0, h * 0.9, h * 0.44, h * 0.9, { a: 0.5 }); q.dome('glass', 0, h * 0.42, 0, h * 0.9, h * 0.7, h * 0.9, { a: 0.5 }); q.lcyl('frame', 0, h * 0.42, 0, h * 0.94, h * 0.04, h * 0.94); q.lsph('leaf', 0, h * 0.3, 0, h * 0.6, h * 0.6, h * 0.6); } else { q.cyl('wood', 0, h * 0.2, 0, h * 0.07, h * 0.44, h * 0.07); q.sph(i % 2 ? 'leaf' : 'leaf2', 0, h * 0.56, 0, h * 0.52, h * 0.56, h * 0.52); for (let k = 0; k < 3; k++) q.tiny('red', Math.sin(k * 2) * h * 0.22, h * (0.5 + k * 0.08), Math.cos(k * 2) * h * 0.22, h * 0.07, h * 0.07, h * 0.07); } } },
    folk: { frame: 'stout', w: 0.8, top: 1.45, voice: 'bright', blood: '#6a4a34', cap: '#c86a3f', base: { pants: '#6a8aa0', dark: '#2a3a34', soil: '#5a3f2c' },
      pals: [{ skin: '#d8784a', cloth: '#4fa83f', trim: '#fdfff8', leaf: '#6fc04a', bloom: '#ff5a4a' }, { skin: '#c86a3f', cloth: '#ffc83a', trim: '#fdfff8', leaf: '#4fa83f', bloom: '#ff8ab8' }, { skin: '#e8e0d0', cloth: '#a86ae0', trim: '#ffe08a', leaf: '#8fd04a', bloom: '#ffc83a' }, { skin: '#6fa8c0', cloth: '#ff8a5a', trim: '#fdfff8', leaf: '#4fa83f', bloom: '#a86ae0' }],
      head: [['fru', 'skin', 0, 0.3, 0, 0.86, 0.66, 0.82, { r: [PI, 0, 0] }], ['cyl', 'skin', 0, 0.62, 0, 0.94, 0.16, 0.9], ['cyl', 'soil', 0, 0.7, 0, 0.8, 0.03, 0.76, { l: 1 }], ['sph', 'leaf', 0, 0.92, 0, 0.72, 0.56, 0.68], ['fea', 'leaf', 0.3, 1.14, 0, 0.22, 0.56, 0.08, { r: [0, 0, -0.7] }], ['fea', 'leaf', -0.3, 1.14, 0, 0.22, 0.56, 0.08, { r: [0, 0, 0.7] }], ['sph', 'bloom', 0, 1.3, 0.04, 0.38, 0.36, 0.38], ['tiny', 'eye', 0.17, 0.36, 0.37, 0.12, 0.16, 0.08], ['tiny', 'eye', -0.17, 0.36, 0.37, 0.12, 0.16, 0.08], ['tiny', 'mouth', 0, 0.17, 0.33, 0.17, 0.07, 0.07, { m: 3.2 }]] },
    king: { bald: true, y: 25, scale: 13, trophy: 0.84, rest: -0.4, pal: { skin: '#e0a878', cloth: '#3f8a4a', trim: '#ffe08a' }, room: 20,
      head(q) { q.sph('skin', 0, 0.36, 0, 0.8, 0.84, 0.78); q.cyl('straw', 0, 0.66, 0, 1.9, 0.07, 1.9, { r: [0.08, 0, 0] }); q.tor('straw', 0, 0.66, 0, 1.3, 0.5, 1.3, { r: [0.08, 0, 0] }); q.dome('straw', 0, 0.68, 0, 0.94, 0.9, 0.94); q.cyl('red', 0, 0.76, 0, 0.98, 0.13, 0.98); q.around(6, 0.52, (x, z, a, i) => { q.sph(['red', 'yellow', 'pink', 'purple'][i % 4], x, 0.84, z, 0.22, 0.22, 0.22); q.fea('leaf2', x * 1.16, 0.78, z * 1.16, 0.12, 0.3, 0.05, { r: [Math.cos(a) * 1.0, a, -Math.sin(a) * 1.0] }); }, 0.3); q.sph('leaf', 0, 1.2, 0, 0.4, 0.34, 0.4); q.two(s => { q.sph('#ffffff', s * 0.17, 0.44, 0.33, 0.19, 0.17, 0.1); q.sph('eye', s * 0.17, 0.43, 0.38, 0.09, 0.11, 0.05); q.fea('leaf', s * 0.17, 0.57, 0.36, 0.28, 0.11, 0.1, { r: [0, 0, s * 0.2] }); q.fea('leaf2', s * 0.2, 0.18, 0.4, 0.46, 0.17, 0.12, { r: [0, 0, s * 0.35] }); q.fea('leaf2', s * 0.4, 0.27, 0.36, 0.24, 0.1, 0.1, { r: [0, 0, s * 0.9] }); q.sph('skin', s * 0.4, 0.38, 0, 0.14, 0.24, 0.16); }); q.sph('#e08a6a', 0, 0.31, 0.43, 0.2, 0.18, 0.18); q.box('dark', 0, 0.08, 0.34, 0.2, 0.04, 0.06); },
      seat(q, p) { q.fru('pot', 0, 7, 0, 33, 14, 33, { r: [PI, 0, 0] }); q.cyl('pot', 0, 13, 0, 36, 4, 36); q.cyl('soil', 0, 15.1, 0, 32, 0.4, 32); q.around(9, 13.6, (x, z, a, i) => { q.lsph(i % 2 ? 'leaf' : 'leaf2', x, 16.4, z, 7, 5, 7); q.sph(['red', 'yellow', 'pink', 'purple'][i % 4], x, 19, z, 3, 3, 3); }, 0.35); p.fru('cloth', 0, 18, -1, 14, 11, 11); p.box('trim', 0, 17.6, 4.8, 8, 10, 0.8, { r: [-0.1, 0, 0] }); p.cyl('trim', 0, 23, -0.6, 8, 1.4, 7); p.two(s => { p.cyl('cloth', s * 7.4, 18.6, 2, 3.2, 9, 3.2, { r: [-0.7, 0, s * 0.5] }); p.sph('skin', s * 9, 15.6, 6, 3.2, 3.2, 3.2); }); p.fru('steel', 11.6, 16.6, 9, 6, 6, 6, { r: [PI, 0, 0] }); p.cyl('steel', 15, 18.4, 10.6, 0.9, 6, 0.9, { r: [0.4, 0, -0.9] }); p.cone('steel', 17.4, 20.4, 11.8, 2.8, 2, 2.8, { r: [0.4, 0, 2.2] }); q.two(s => { q.cyl('frame', s * 15, 26, -12, 1, 24, 1); }); q.tor('frame', 0, 36, -12, 21, 7, 21, { r: [PI / 2, 0, 0] }); q.cyl('glass', 0, 36, -12, 29, 0.6, 29, { r: [PI / 2, 0, 0], a: 0.3 }); } },
  });

  /* ---------- p0110 · everything edible ---------- */
  const swirl = (q, c, c2, x, y, z, R, t, face = 1) => { q.cyl(c, x, y, z, R * 2, t, R * 2, { r: [PI / 2, 0, 0] }); q.tor(c2, x, y, z, R * 1.24, t * 9, R * 1.24, { r: [PI / 2, 0, 0] }); q.tor(c2, x, y, z, R * 0.62, t * 9, R * 0.62, { r: [PI / 2, 0, 0] }); q.cyl(c2, x, y, z, R * 0.3, t * 1.16, R * 0.3, { r: [PI / 2, 0, 0] }); };
  settle('p0110', {
    pal: { ground: '#c86c9e', wall: '#ff6a9a', wall2: '#6ad0ff', wall3: '#ffe06a', wall4: '#a8f0a0', cream: '#fffaf0', choco: '#7a4430', cone: '#e0a860', red: '#ff3a4a', white: '#ffffff', wood: '#a8643a', road: '#f0dcc0', curb: '#ff7aa8', plaza: '#f4e2c8', lamp: '#fff4a8', accent: '#ff5a8a', rock: '#c07aa8', dark: '#5a2a3a', rubble: '#ff9ac0' },
    air0: ['#6ab8ff', '#ffe0f4', '#ffffff', '#f8d8ec', 0.00095, 0.82, [-0.56, 0.68, 0.42], 1.18, 2],
    land: { form: 'hills', k: 0.8, near: 290, far: 640 },
    plan: 'spiral', road: ['checks', 14],
    kinds: {
      house: { w: [12, 15], h: [14, 19], make(q, w, h, r) { const c = ['wall', 'wall2', 'wall3', 'wall4'][Math.floor(r() * 4)], c2 = ['cream', 'wall', 'choco', 'wall2'][Math.floor(r() * 4)]; q.fru(c, 0, h * 0.24, 0, w * 0.94, h * 0.48, w * 0.94, { r: [PI, 0, 0] }); q.around(8, w * 0.38, (x, z, a) => q.box('cream', x, h * 0.24, z, 0.5, h * 0.46, 0.5, { r: [-Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2] })); q.dome(c2, 0, h * 0.46, 0, w * 0.98, h * 0.42, w * 0.98); q.dome(c2, 0, h * 0.62, 0, w * 0.66, h * 0.4, w * 0.66); q.dome(c2, 0, h * 0.78, 0, w * 0.36, h * 0.34, w * 0.36); q.sph('red', 0, h * 0.99, 0, w * 0.16, w * 0.16, w * 0.16); q.lcyl('dark', w * 0.03, h * 1.09, 0, 0.3, h * 0.12, 0.3, { r: [0, 0, -0.4] }); for (let i = 0; i < 8; i++) q.box(['wall3', 'wall2', 'white', 'wall4'][i % 4], Math.sin(i * 2.4) * w * 0.38, h * (0.6 - (i % 3) * 0.03), Math.cos(i * 2.4) * w * 0.38, 0.5, 1.5, 0.5, { r: [i, 0, i * 0.7] }); S.door(q, 'choco', w * 0.2, h * 0.32, w * 0.36, 'cream'); q.two(s => q.cyl('lamp', s * w * 0.23, h * 0.28, w * 0.35, 2.2, 0.6, 2.2, { r: [PI / 2, 0, 0], g: 1, em: 0.6 })); }, falls: { emit: [26, 'cream', 18, 1.6] } },
      tall: { w: [13, 15], h: [34, 46], hp: 110, make(q, w, h, r) { const k = Math.floor(r() * 4), cs = ['wall', 'wall2', 'wall3', 'wall4'], y = h * 0.78; q.cyl('cream', 0, 1, 0, w * 0.5, 2, w * 0.5); q.cyl('white', 0, h * 0.34, 0, 1.6, h * 0.68, 1.6); swirl(q, cs[k], 'white', 0, y, 0, w * 0.52, 2.6); q.two(s => q.box('red', s * w * 0.12, h * 0.52, 0.4, w * 0.24, h * 0.06, 0.8, { r: [0, 0, s * 0.4] })); q.sph('red', 0, h * 0.52, 0.6, 1.8, 1.8, 1.4); q.box('choco', 0, h * 0.09, 0, w * 0.42, h * 0.14, w * 0.4); q.box('lamp', 0, h * 0.1, w * 0.205, 2, 2.4, 0.3, { g: 1, em: 0.6 }); }, falls: { wait: 0.3, emit: [44, 'wall3', 24, 1.8], note: [[1300, 0.3, 0.1], [1700, 0.3, 0.08, 0.08]] } },
      small: { w: [8, 11], h: [6, 8], empty: true, make(q, w, h, r) { const c = ['wall', 'wall2', 'wall3', 'wall4'][Math.floor(r() * 4)], k = Math.floor(r() * 3); if (k === 0) { q.cyl(c, 0, h * 0.4, 0, h * 0.78, w * 0.5, h * 0.78, { r: [0, 0, PI / 2] }); q.two(s => { q.cone(c, s * w * 0.42, h * 0.4, 0, h * 0.7, w * 0.3, h * 0.4, { r: [0, 0, s * PI / 2] }); q.tor('white', s * w * 0.16, h * 0.4, 0, h * 0.57, 3, h * 0.57, { r: [0, 0, PI / 2] }); }); } else if (k === 1) { for (let i = 0; i < 3; i++) { q.cyl(['wall', 'wall4', 'wall3'][i], (i - 1) * w * 0.32, h * 0.2, 0, w * 0.32, h * 0.18, w * 0.32); q.cyl('cream', (i - 1) * w * 0.32, h * 0.33, 0, w * 0.29, h * 0.1, w * 0.29); q.dome(['wall', 'wall4', 'wall3'][i], (i - 1) * w * 0.32, h * 0.37, 0, w * 0.32, h * 0.34, w * 0.32); } } else { q.tor(c, 0, h * 0.44, 0, h * 0.86, h * 2.4, h * 0.86, { r: [PI / 2 - 0.16, 0, 0] }); for (let i = 0; i < 6; i++) q.box(['white', 'wall3', 'wall2'][i % 3], Math.sin(i) * h * 0.31, h * 0.44 + Math.cos(i) * h * 0.31, h * 0.08, 0.4, 1.1, 0.4, { r: [0, 0, i * 1.3] }); } } },
    },
    lamp: { step: 22, make(q, r) { const n = 6; for (let i = 0; i < n; i++) q.lcyl(i % 2 ? 'red' : 'white', 0, 0.5 + i, 0, 0.7, 1.02, 0.7); q.two(s => {}); for (let i = 0; i < 4; i++) { const a = i * 0.9 + 0.3; q.lcyl(i % 2 ? 'red' : 'white', 0, 6.1 + Math.sin(a) * 0.9, 0.9 - Math.cos(a) * 0.9, 0.7, 0.95, 0.7, { r: [a, 0, 0] }); } q.lsph('lamp', 0, 5.2, 1.8, 1.1, 1.1, 1.1, { em: 0.9 }); } },
    props: { n: 30, radius: 1.5, make(q, r, i) { const c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; if (i % 3) { q.ldome(c, 0, 0, 0, 2.2, 4, 2.2); q.lcyl('white', 0, 0.2, 0, 2.3, 0.4, 2.3); } else { q.box(c, 0, 0.9, 0, 1.8, 1.8, 1.8, { r: [0.2, r() * 3, 0.1] }); } } },
    deco: { n: 46, make(q, r, i) { const c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4], h = 3 + r() * 3; q.box('white', 0, h / 2, 0, 0.3, h, 0.3); q.lcyl(c, 0, h, 0, 2.2, 0.5, 2.2, { r: [PI / 2, 0, 0] }); q.halo('white', 0, h, 0.1, 0.9, 1.6, 0.9, { r: [PI / 2, 0, 0] }); } },
    far: { n: 110, from: 320, make(q, r, i) { const h = 22 + r() * 46, c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; if (i % 4 === 0) { q.cone('cone', 0, h * 0.24, 0, h * 0.5, h * 0.7, h * 0.5, { r: [PI, 0, 0] }); q.sph(c, 0, h * 0.7, 0, h * 0.56, h * 0.5, h * 0.56); q.sph('red', 0, h * 0.98, 0, h * 0.12, h * 0.12, h * 0.12); } else if (i % 4 === 1) { q.lcyl('white', 0, h * 0.34, 0, h * 0.05, h * 0.72, h * 0.05); q.cyl(c, 0, h * 0.84, 0, h * 0.46, h * 0.08, h * 0.46, { r: [PI / 2, 0, 0] }); q.halo('white', 0, h * 0.84, 0, h * 0.24, h * 0.3, h * 0.24, { r: [PI / 2, 0, 0] }); } else { q.dome(c, 0, -1, 0, h * 0.8, h * 0.9, h * 0.8); } } },
    folk: { frame: 'round', w: 0.8, top: 1.15, voice: 'squeak', walk: 1.7, run: 6.8, blood: '#ff6a9a', cap: '#ffb0d0', base: { pants: '#ffffff', white: '#ffffff', dark: '#5a2a3a' },
      pals: [{ skin: '#ff7aa8', cloth: '#ffb0cc', trim: '#ffffff' }, { skin: '#6ad0ff', cloth: '#a8e4ff', trim: '#ffffff' }, { skin: '#ffd84a', cloth: '#ffec9a', trim: '#ff7aa8' }, { skin: '#8fe08a', cloth: '#c0f4b8', trim: '#ffffff' }],
      head: [['cyl', 'skin', 0, 0.42, 0, 0.98, 0.32, 0.98, { r: [PI / 2, 0, 0] }], ['cone', 'trim', 0.64, 0.42, 0, 0.62, 0.4, 0.26, { r: [0, 0, PI / 2] }], ['cone', 'trim', -0.64, 0.42, 0, 0.62, 0.4, 0.26, { r: [0, 0, -PI / 2] }], ['tor', 'white', 0, 0.42, 0.13, 0.62, 0.9, 0.62, { r: [PI / 2, 0, 0], l: 1 }], ['tiny', 'eye', 0.17, 0.5, 0.17, 0.13, 0.18, 0.08], ['tiny', 'eye', -0.17, 0.5, 0.17, 0.13, 0.18, 0.08], ['tiny', 'mouth', 0, 0.28, 0.17, 0.2, 0.09, 0.07, { m: 3 }]] },
    king: { y: 27, scale: 13, trophy: 0.84, rest: -0.4, pal: { skin: '#ff4a8a', cloth: '#6ad0ff', trim: '#ffffff' }, room: 20,
      head(q) { q.two(s => { q.cone('trim', s * 0.8, 0.42, 0, 0.94, 0.62, 0.3, { r: [0, 0, s * PI / 2] }); for (let i = -1; i <= 1; i++) q.box('wall3', s * 0.82, 0.42 + i * 0.2, 0.05, 0.4, 0.05, 0.26, { r: [0, 0, s * i * 0.36] }); q.sph('#ffffff', s * 0.18, 0.5, 0.17, 0.24, 0.26, 0.09); q.sph('eye', s * 0.17, 0.49, 0.215, 0.12, 0.15, 0.05); q.sph('wall', s * 0.34, 0.3, 0.17, 0.16, 0.1, 0.05); q.fea('choco', s * 0.13, 0.32, 0.2, 0.28, 0.1, 0.08, { r: [0, 0, -s * 0.25] }); }); q.dome('cream', 0, 0.86, 0, 0.84, 0.34, 0.66); q.dome('cream', 0, 0.99, 0, 0.58, 0.36, 0.5); q.dome('cream', 0, 1.12, 0, 0.32, 0.36, 0.3); q.sph('red', 0, 1.36, 0, 0.2, 0.2, 0.2); q.around(7, 0.34, (x, z, a, i) => q.sph(['wall3', 'wall2', 'wall4', 'red'][i % 4], x * 1.1, 0.92, z * 0.9, 0.1, 0.1, 0.1)); },
      seat(q, p) { q.cyl('choco', 0, 3, 0, 40, 6, 40); q.cyl('cream', 0, 6.3, 0, 41, 1.4, 41); q.around(14, 20.3, (x, z, a, i) => q.lsph('cream', x, 5 - (i % 3) * 0.8, z, 4, 4 + (i % 3) * 2, 3)); q.cyl('wall', 0, 10, 0, 29, 6, 29); q.cyl('cream', 0, 13.2, 0, 30, 1.2, 30); q.around(9, 17.6, (x, z, a, i) => { q.sph('red', x, 8.4, z, 3.2, 3.2, 3.2); }, 0.2); q.two(s => { swirl(q, s > 0 ? 'wall3' : 'wall4', 'white', s * 13, 34, -8, 8, 2.4); q.cyl('white', s * 13, 20, -8, 1.4, 22, 1.4); }); p.sph('cloth', 0, 18, 0, 17, 14, 15); p.two(s => { p.cyl('cloth', s * 8.6, 18, 4, 3.4, 8, 3.4, { r: [-0.9, 0, s * 0.4] }); p.sph('skin', s * 9.6, 16, 8, 3.4, 3.4, 3.4); p.sph('white', s * 4.4, 13.4, 8, 5, 4, 6); }); for (let i = 0; i < 3; i++) p.sph('red', 0, 22 - i * 3, 6.6 + i * 0.5, 1.5, 1.5, 1.2); p.tor('cream', 0, 24.4, 0, 8, 12, 7.4); } },
  });

  /* ---------- p0211 · three corners ---------- */
  const tri = (q, c, x, y, z, w, h, d, o) => q.pri(c, x, y, z, w, d, h, Object.assign({ r: UP }, o));
  settle('p0211', {
    pal: { ground: '#5468ba', c1: '#ff7a9a', c2: '#ffc85a', c3: '#5ae0c8', c4: '#8a8aff', c5: '#f4f8ff', wall: '#ff7a9a', road: '#eef4ff', curb: '#5a68b0', plaza: '#f4f8ff', lamp: '#fff4b0', accent: '#ffc85a', rock: '#6a78b8', dark: '#2a2f5a', rubble: '#ff9ab4' },
    air0: ['#3f6af0', '#d8f4ff', '#ffffff', '#c0dcf8', 0.00095, 0.82, [0.6, 0.66, 0.42], 1.22, 2],
    land: { form: 'crags', k: 1.0, near: 300, far: 640 },
    plan: 'crescent', road: ['strip', 14],
    kinds: {
      house: { w: [14, 18], h: [16, 23], make(q, w, h, r) { const cs = ['c1', 'c2', 'c3', 'c4'], k = Math.floor(r() * 4), d = w * 0.66; tri(q, cs[k], 0, h * 0.5, 0, w * 0.96, h, d, { t: 23, d: 0.5 }); tri(q, 'c5', 0, h * 0.42, d * 0.02, w * 0.6, h * 0.62, d); tri(q, cs[(k + 1) % 4], 0, h * 0.4, d * 0.04, w * 0.46, h * 0.48, d); q.two(s => tri(q, cs[(k + 2 + (s > 0 ? 1 : 0)) % 4], s * w * 0.42, h * 0.2, d * 0.2, w * 0.32, h * 0.4, d * 0.5)); tri(q, 'dark', 0, h * 0.13, d * 0.52, w * 0.2, h * 0.26, 0.6); tri(q, 'lamp', 0, h * 0.44, d * 0.53, w * 0.13, h * 0.13, 0.6, { g: 1, em: 0.7 }); }, falls: { wait: 0.05, emit: [30, 'c3', 24, 1.5], note: [[880, 1.4, 0.1], [1174, 1.2, 0.08, 0.05], [1480, 1, 0.07, 0.1]] } },
      tall: { w: [14, 16], h: [40, 54], hp: 140, make(q, w, h, r, sf) { const cs = ['c1', 'c2', 'c3', 'c4'], k = Math.floor(r() * 4); let y = 0; for (let i = 0; i < 4; i++) { const f = 1 - i * 0.2, H = h * 0.3 * f; q.pyr(cs[(k + i) % 4], 0, y + H / 2, 0, w * 0.9 * f, H, w * 0.9 * f, { r: [0, i * 0.5, 0], t: 23, d: 0.4 }); if (i < 3) { q.pyr('c5', 0, y + H * 0.94, 0, w * 0.4 * f, H * 0.5, w * 0.4 * f, { r: [PI, i * 0.5 + 0.4, 0] }); } y += H * 0.96; } const g = q.at(0, y + h * 0.05, 0); g.pyr('accent', 0, h * 0.03, 0, 4, h * 0.06, 4); g.pyr('accent', 0, -h * 0.03, 0, 4, h * 0.06, 4, { r: [PI, 0, 0] }); sf.turning.push([g.n, 1, 0.9]); tri(q, 'dark', 0, h * 0.05, w * 0.36, w * 0.2, h * 0.1, 1.4); q.two(s => tri(q, 'lamp', s * w * 0.13, h * 0.12, w * 0.3, 1.9, 2.4, 1.6, { g: 1, em: 0.7 })); }, falls: { wait: 0.1, emit: [50, 'c2', 30, 1.8], wave: 'c3', note: [[587, 2, 0.14], [880, 1.7, 0.1, 0.06], [1174, 1.4, 0.08, 0.12]] } },
      small: { w: [8, 10], h: [7, 10], empty: true, make(q, w, h, r) { const cs = ['c1', 'c2', 'c3', 'c4'], k = Math.floor(r() * 4); for (let i = 0; i < 3; i++) q.pyr(cs[(k + i) % 4], (i - 1) * w * 0.3, h * (0.3 + (i % 2) * 0.16), (i % 2) * -1.4, w * 0.42, h * (0.6 + (i % 2) * 0.32), w * 0.42, { r: [0, i * 0.7, 0] }); } },
    },
    lamp: { step: 24, make(q) { q.pri('c5', 0, 2.4, 0, 0.9, 4.8, 0.9); q.pyr('lamp', 0, 6.4, 0, 2, 2, 2, { em: 0.9 }); q.pyr('lamp', 0, 4.9, 0, 2, 1, 2, { r: [PI, 0, 0], em: 0.9 }); } },
    props: { n: 28, radius: 1.5, make(q, r, i) { const c = ['c1', 'c2', 'c3', 'c4'][i % 4]; if (i % 2) q.pyr(c, 0, 1.1, 0, 2.4, 2.2, 2.4, { r: [0, r() * 3, 0] }); else tri(q, c, 0, 1.1, 0, 2.4, 2.2, 0.8, { r: [-PI / 2, 0, r() * 3] }); } },
    deco: { n: 44, make(q, r, i) { for (let k = 0; k < 3; k++) { const h = 1.6 + r() * 4; q.pyr(k % 2 ? 'rock' : 'c4', (r() - 0.5) * 3.4, h * 0.44, (r() - 0.5) * 3.4, h * 0.5, h, h * 0.5, { r: [(r() - 0.5) * 0.4, r() * 3, (r() - 0.5) * 0.4] }); } } },
    far: { n: 120, from: 320, make(q, r, i) { const h = 26 + r() * 70, c = ['c1', 'c2', 'c3', 'c4'][i % 4]; q.pyr(i % 3 ? 'rock' : c, 0, h * 0.42, 0, h * 0.7, h, h * 0.66); q.pyr(i % 3 ? c : 'rock', h * 0.34, h * 0.2, h * 0.1, h * 0.36, h * 0.5, h * 0.36, { r: [0, 0.6, 0] }); } },
    folk: { frame: 'slim', w: 1.0, h: 0.82, top: 1.15, voice: 'glassy', blood: '#c0f0ff', cap: '#f4f8ff', base: { pants: '#3a4080', dark: '#2a2f5a', white: '#ffffff', skin: '#f4f8ff' },
      pals: [{ skin: '#ff8aa8', cloth: '#ff5a84', trim: '#ffffff' }, { skin: '#ffd06a', cloth: '#f0a83a', trim: '#ffffff' }, { skin: '#6ae8d0', cloth: '#2fc0a8', trim: '#ffffff' }, { skin: '#9a9aff', cloth: '#6a6af0', trim: '#ffe08a' }],
      head: [['pri', 'skin', 0, 0.54, 0, 1.2, 0.4, 1.12, { r: UP }], ['pri', 'white', 0, 0.46, 0.2, 0.78, 0.05, 0.72, { r: UP, l: 1 }], ['tiny', 'eye', 0.15, 0.42, 0.24, 0.14, 0.2, 0.07], ['tiny', 'eye', -0.15, 0.42, 0.24, 0.14, 0.2, 0.07], ['pri', 'mouth', 0, 0.2, 0.235, 0.18, 0.04, 0.1, { r: [PI / 2, 0, 0], m: 2.4 }], ['tiny', 'trim', 0, 1.14, 0, 0.19, 0.19, 0.19]] },
    king: { bald: true, y: 25, scale: 14, trophy: 0.8, rest: -0.42, pal: { skin: '#6a7aff', cloth: '#ff5a84', trim: '#ffc85a' }, room: 20,
      head(q) { tri(q, 'skin', 0, 0.7, 0, 1.72, 1.5, 0.5, { t: 23, d: 0.35 }); tri(q, 'c5', 0, 0.6, 0.25, 1.24, 1.08, 0.06); q.two(s => { q.sph('#ffffff', s * 0.21, 0.54, 0.29, 0.26, 0.3, 0.09); q.sph('eye', s * 0.2, 0.52, 0.34, 0.13, 0.17, 0.05); tri(q, 'dark', s * 0.25, 0.74, 0.31, 0.34, 0.07, 0.07, { r: [-PI / 2, 0, 0] }); tri(q, 'trim', s * 0.86, 0.05, 0, 0.36, 0.44, 0.34); tri(q, 'c3', s * 0.2, 0.25, 0.32, 0.4, 0.16, 0.07); }); q.pri('c1', 0, 0.36, 0.33, 0.14, 0.1, 0.16, { r: UP }); for (let i = -2; i <= 2; i++) q.pyr(i % 2 ? 'c3' : 'trim', i * 0.17, 1.5 - Math.abs(i) * 0.24, 0, 0.24, 0.5 - Math.abs(i) * 0.05, 0.24, { r: [0, 0, -i * 0.3] }); },
      seat(q, p, sf) { q.pri('c4', 0, 1.8, 2, 44, 3.6, 40, { r: [0, PI, 0] }); q.pri('c5', 0, 4.4, 1, 33, 1.6, 30, { r: [0, PI, 0] }); tri(q, 'c2', 0, 26, -11, 36, 50, 3); tri(q, 'c5', 0, 23, -9.8, 27, 37, 2); tri(q, 'c3', 0, 21, -9.2, 18, 24, 2); q.two(s => { const g = q.at(s * 18, 20, 8); g.pyr('c1', 0, 3, 0, 6, 6, 6); g.pyr('c1', 0, -3, 0, 6, 6, 6, { r: [PI, 0, 0] }); sf.turning.push([g.n, 1, s * 0.7]); q.pyr('c4', s * 18, 7, 8, 7, 14, 7); }); p.pyr('cloth', 0, 15, 0, 19, 24, 15); p.pri('trim', 0, 21.4, 0, 9, 1.6, 8, { r: [0, PI, 0] }); p.two(s => { p.pyr('cloth', s * 7.6, 15.6, 3, 4.6, 11, 4.6, { r: [-0.6, 0, s * 0.5] }); p.sph('skin', s * 9.4, 11.6, 6, 3, 3, 3); }); p.pyr('trim', 0, 13, 6.2, 5, 10, 1.6, { r: [-0.22, 0, 0] }); } },
  });

  /* ---------- p0228 · split stones ---------- */
  const geode = (q, c, c2, w, h, r, n = 9) => { q.dome('rind', 0, 0, -w * 0.08, w, h * 2, w * 0.92); q.dome('band', 0, 0, w * 0.02, w * 0.84, h * 1.72, w * 0.84); q.dome('dark', 0, 0, w * 0.06, w * 0.7, h * 1.46, w * 0.78); for (let i = 0; i < n; i++) { const a = -1.25 + (i / (n - 1)) * 2.5, R = w * (0.2 + (i % 3) * 0.04); q.hex(i % 2 ? c : c2, Math.sin(a) * R * 1.3, h * (0.24 + Math.cos(a) * 0.36), w * 0.4, w * 0.075, h * (0.34 + (i % 3) * 0.1), w * 0.075, { r: [0.35, 0, -a * 0.86], t: 23, d: 0.8, em: 0.16 }); } };
  settle('p0228', {
    pal: { ground: '#7a6a8a', rind: '#8a7f7a', band: '#e8dcd0', dark: '#3a2a4a', wall: '#a05ae8', gem: '#a85aff', gem2: '#d89aff', gem3: '#3fd0e8', gem4: '#ff7ab0', gem5: '#ffc83a', wood: '#8a5a34', wood2: '#6a4228', steel: '#a8b4c0', road: '#b0a0b8', curb: '#6a4228', plaza: '#b8a8c0', lamp: '#ffe08a', accent: '#ffc83a', rock: '#6f647c', rubble: '#a05ae8' },
    air0: ['#4a5ac8', '#ffd4e8', '#fff4ff', '#d8bcd8', 0.001, 0.82, [-0.6, 0.6, 0.44], 1.2, 2],
    land: { form: 'crags', k: 1.1, near: 300, far: 640 },
    plan: 'clusters', road: ['planks', 14],
    kinds: {
      house: { w: [14, 18], h: [12, 16], make(q, w, h, r) { const k = Math.floor(r() * 3), c = ['gem', 'gem3', 'gem4'][k], c2 = ['gem2', 'gem', 'gem2'][k]; geode(q, c, c2, w, h, r); q.box('wood', 0, h * 0.18, w * 0.44, w * 0.24, h * 0.36, 0.8); q.two(s => q.box('wood2', s * w * 0.14, h * 0.2, w * 0.45, 1, h * 0.42, 1)); q.box('wood2', 0, h * 0.42, w * 0.45, w * 0.38, 1.1, 1.2); q.lsph('lamp', w * 0.16, h * 0.36, w * 0.49, 1.3, 1.5, 1.3, { g: 1, em: 1 }); q.lcyl('steel', -w * 0.24, h * 0.94, -w * 0.12, 1.6, h * 0.34, 1.6); }, falls: { wait: 0.1, emit: [34, 'gem2', 26, 1.6], note: [[1046, 1.6, 0.1], [1318, 1.4, 0.08, 0.05], [1760, 1.2, 0.07, 0.11]] } },
      tall: { w: [15, 17], h: [38, 50], hp: 150, make(q, w, h, r, sf) { q.two(s => q.two(t => q.box('wood', s * w * 0.24, h * 0.42, t * w * 0.24, 1.6, h * 0.86, 1.6, { r: [-t * 0.09, 0, s * 0.09] }))); for (let i = 0; i < 3; i++) { const y = h * (0.2 + i * 0.22), W = w * (0.6 - i * 0.08); q.two(s => { q.box('wood2', 0, y, s * W * 0.5, W, 1, 1); q.box('wood2', s * W * 0.5, y, 0, 1, 1, W); q.box('wood2', 0, y + h * 0.1, s * W * 0.48, W * 1.24, 0.8, 0.8, { r: [0, 0, s * 0.62] }); }); } q.box('wood', 0, h * 0.84, 0, w * 0.5, 2, w * 0.5); const g = q.at(0, h * 0.93, 0); g.tor('steel', 0, 0, 0, w * 0.6, 5, w * 0.6, { r: [PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) g.box('steel', 0, 0, 0, w * 0.84, 0.6, 0.6, { r: [0, 0, i * PI / 3] }); sf.turning.push([g.n, 2, 0.8]); q.lcyl('dark', 0, h * 0.5, 0, 0.3, h * 0.7, 0.3); q.box('steel', 0, h * 0.2, 0, w * 0.26, h * 0.1, w * 0.26); for (let i = 0; i < 4; i++) q.hex(['gem', 'gem3', 'gem2', 'gem4'][i], Math.sin(i * 1.6) * 1.4, h * 0.27, Math.cos(i * 1.6) * 1.4, 1.4, 4.4, 1.4, { r: [Math.cos(i * 1.6) * 0.4, 0, -Math.sin(i * 1.6) * 0.4], t: 23, d: 0.8, em: 0.2 }); q.two(s => q.lsph('lamp', s * w * 0.22, h * 0.8, w * 0.24, 1.8, 2, 1.8, { g: 1, em: 1 })); }, falls: { wait: 0.4, emit: [50, 'gem', 26, 1.8], boom: 1.3 } },
      small: { w: [8, 10], h: [7, 9], empty: true, make(q, w, h, r) { q.fru('steel', 0, h * 0.42, 0, w * 0.92, h * 0.5, w * 0.62, { r: [PI, 0, 0] }); q.box('steel', 0, h * 0.68, 0, w * 0.9, h * 0.07, w * 0.6); q.two(s => q.two(t => q.lcyl('dark', s * w * 0.24, h * 0.14, t * w * 0.24, h * 0.28, 0.7, h * 0.28, { r: [PI / 2, 0, 0] }))); for (let i = 0; i < 6; i++) q.hex(['gem', 'gem3', 'gem4', 'gem5', 'gem2'][(i + Math.floor(w * 3)) % 5], (i % 3 - 1) * w * 0.2, h * 0.76, ((i % 2) - 0.5) * w * 0.2, w * 0.1, h * (0.34 + (i % 3) * 0.1), w * 0.1, { r: [(i % 2 - 0.5) * 0.7, 0, (i % 3 - 1) * -0.5], t: 23, d: 0.8, em: 0.18 }); }, falls: { emit: [26, 'gem5', 22, 1.5], note: [[1568, 1.2, 0.08], [2093, 1, 0.07, 0.07]] } },
    },
    lamp: { step: 24, make(q) { q.box('wood', 0, 2.8, 0, 0.7, 5.6, 0.7); q.box('wood', 0, 5.4, 0.8, 0.5, 0.5, 2.4); q.lcyl('dark', 0, 5, 1.7, 0.9, 0.2, 0.9); q.lsph('lamp', 0, 4.3, 1.7, 1, 1.2, 1, { em: 1 }); q.lcyl('dark', 0, 3.6, 1.7, 0.9, 0.2, 0.9); } },
    props: { n: 28, radius: 1.6, make(q, r, i) { const c = ['gem', 'gem3', 'gem4', 'gem2'][i % 4]; if (i % 3 === 0) { q.lcyl('wood', 0, 1.1, 0, 1.8, 2.2, 1.8); q.lcyl('steel', 0, 0.6, 0, 1.9, 0.3, 1.9); q.lcyl('steel', 0, 1.7, 0, 1.9, 0.3, 1.9); } else for (let k = 0; k < 4; k++) q.hex(c, Math.sin(k * 1.6) * 0.6, 0.9, Math.cos(k * 1.6) * 0.6, 0.7, 2 + (k % 2), 0.7, { r: [Math.cos(k * 1.6) * 0.4, 0, -Math.sin(k * 1.6) * 0.4], t: 23, d: 0.8, em: 0.15 }); } },
    deco: { n: 40, make(q, r, i) { const c = ['gem', 'gem2', 'gem3'][i % 3]; q.lsph('rock', 0, 0.6, 0, 4, 2.6, 3.4); for (let k = 0; k < 4; k++) { const a = k * 1.6 + r(); q.hex(c, Math.sin(a) * 1, 1.8 + r(), Math.cos(a) * 1, 0.7, 3 + r() * 2, 0.7, { r: [Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4] }); } } },
    far: { n: 110, from: 320, make(q, r, i) { const h = 26 + r() * 60, c = ['gem', 'gem2', 'gem3', 'gem4'][i % 4]; if (i % 3 === 0) { q.dome('rock', 0, -2, 0, h * 1.2, h * 1.0, h * 1.1); for (let k = 0; k < 4; k++) q.hex(c, (k - 1.5) * h * 0.2, h * 0.44, h * 0.3, h * 0.1, h * 0.5, h * 0.1, { r: [0.4, 0, -(k - 1.5) * 0.3] }); } else for (let k = 0; k < 4; k++) q.hex(k % 2 ? c : 'rock', Math.sin(k * 1.7) * h * 0.14, h * (0.4 - k * 0.05), Math.cos(k * 1.7) * h * 0.14, h * 0.16, h * (0.9 - k * 0.14), h * 0.16, { r: [Math.cos(k * 1.7) * 0.2, 0, -Math.sin(k * 1.7) * 0.2] }); } },
    folk: { frame: 'stout', w: 0.94, top: 1.0, voice: 'grunt', blood: '#a85aff', cap: '#5a3a6a', base: { pants: '#4a4a6a', dark: '#2a2434', helm: '#ffc83a', lamp: '#fff4b0' },
      pals: [{ skin: '#d8a888', cloth: '#c0603f', trim: '#6a4228' }, { skin: '#a8785a', cloth: '#3f7a9a', trim: '#6a4228', helm: '#ff7a3a' }, { skin: '#e8c0a8', cloth: '#7a8a3f', trim: '#6a4228', helm: '#e8ecf0' }, { skin: '#8a6048', cloth: '#8a4a8a', trim: '#6a4228' }],
      head: [['sph', 'skin', 0, 0.34, 0, 0.8, 0.74, 0.76], ['dome', 'helm', 0, 0.44, 0, 0.94, 0.8, 0.9], ['cyl', 'helm', 0, 0.46, 0.08, 1.06, 0.07, 1.04], ['cyl', 'dark', 0, 0.68, 0.42, 0.3, 0.12, 0.3, { r: [PI / 2 - 0.2, 0, 0] }], ['cyl', 'lamp', 0, 0.685, 0.48, 0.22, 0.05, 0.22, { r: [PI / 2 - 0.2, 0, 0], em: 1 }], ['tiny', 'eye', 0.17, 0.35, 0.35, 0.12, 0.14, 0.07], ['tiny', 'eye', -0.17, 0.35, 0.35, 0.12, 0.14, 0.07], ['sph', 'skin', 0, 0.24, 0.41, 0.2, 0.16, 0.16, { l: 1 }], ['tiny', 'mouth', 0, 0.1, 0.34, 0.2, 0.07, 0.07, { m: 3.2 }]] },
    king: { y: 25, scale: 13, trophy: 0.92, rest: -0.4, pal: { skin: '#c89070', cloth: '#5a3a8a', trim: '#ffc83a', helm: '#ffc83a' }, room: 20,
      head(q) { q.around(7, 0.42, (x, z, a, i) => q.hex(['gem', 'gem3', 'gem4', 'gem2'][i % 4], x, 0.92 + (i % 2) * 0.08, z, 0.17, i ? 0.5 : 0.7, 0.17, { r: [Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35], t: 23, d: 0.8, em: 0.25 })); q.cyl('dark', 0, 0.7, 0.44, 0.42, 0.16, 0.42, { r: [PI / 2 - 0.2, 0, 0] }); q.cyl('lamp', 0, 0.71, 0.53, 0.32, 0.06, 0.32, { r: [PI / 2 - 0.2, 0, 0], em: 1 }); q.two(s => { q.cyl('dark', s * 0.19, 0.38, 0.36, 0.3, 0.1, 0.3, { r: [PI / 2, 0, 0] }); q.cyl('gem3', s * 0.19, 0.38, 0.415, 0.22, 0.04, 0.22, { r: [PI / 2, 0, 0], em: 0.35 }); q.tiny('dark', s * 0.18, 0.37, 0.44, 0.09, 0.12, 0.04); q.fea('dark', s * 0.2, 0.13, 0.4, 0.44, 0.2, 0.14, { r: [0, 0, -s * 0.3] }); q.tiny('dark', s * 0.3, 0.24, 0.32, 0.1, 0.05, 0.05); }); q.box('dark', 0, 0.38, 0.38, 0.12, 0.06, 0.06); q.sph('skin', 0, 0.24, 0.44, 0.25, 0.2, 0.2); },
      seat(q, p) { q.two(s => { q.box('steel', s * 9, 0.6, 0, 1.6, 1.2, 40); q.two(t => { q.cyl('dark', s * 9, 4, t * 9, 8, 2, 8, { r: [0, 0, PI / 2] }); q.cyl('steel', s * 10, 4, t * 9, 3, 2, 3, { r: [0, 0, PI / 2] }); }); }); for (let i = 0; i < 6; i++) q.box('wood', 0, 0.3, (i - 2.5) * 7, 26, 0.7, 2.6); q.fru('steel', 0, 12, 0, 34, 14, 30, { r: [PI, 0, 0] }); q.cyl('steel', 0, 18.6, 0, 36, 1.8, 32); q.cyl('gem5', 0, 18.4, 0, 31, 1, 27, { em: 0.1 }); q.around(12, 12, (x, z, a, i) => q.hex(['gem', 'gem3', 'gem4', 'gem2'][i % 4], x, 21, z, 3.6, 9 + (i % 3) * 3, 3.6, { r: [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5], t: 23, d: 0.8, em: 0.2 }), 0.26); p.fru('cloth', 0, 18.6, -0.6, 14, 9, 11); p.cyl('trim', 0, 22.8, -0.6, 8, 1.4, 7); p.two(s => { p.cyl('cloth', s * 7.6, 19.4, 3, 3.4, 9, 3.4, { r: [-0.9, 0, s * 0.45] }); p.sph('skin', s * 9.2, 17.6, 8, 3.4, 3.2, 3.4); p.box('trim', s * 3, 19, 4.6, 1.4, 8, 0.6, { r: [-0.12, 0, 0] }); }); q.cyl('wood', 15, 26, 9, 1.2, 22, 1.2, { r: [0.1, 0, -0.2] }); q.box('steel', 17.2, 36, 10, 15, 2, 2, { r: [0, 0, -0.2] }); } },
  });

  /* ---------- p0243 · stars come down to live ---------- */
  const star = (q, c, x, y, z, R, t, o) => q.star(c, x, y, z, R * 2, t, R * 2, Object.assign({ r: UP }, o));
  settle('p0243', {
    pal: { ground: '#4a4a9a', wall: '#ffe06a', wall2: '#ffb0d0', wall3: '#b0d8ff', wall4: '#c8b0ff', white: '#fdfaff', roof: '#3f3a8a', roof2: '#6a4ab0', moon: '#fff4c0', road: '#8a8ad8', curb: '#ffe06a', plaza: '#9a9ae4', lamp: '#fff8c0', accent: '#ffe06a', rock: '#4f4a9a', dark: '#2a2560', wood: '#6a5a9a', rubble: '#ffe06a' },
    air0: ['#24248a', '#ff9ad0', '#ffd0f0', '#9a7ac8', 0.00105, 0.94, [0.5, 0.64, 0.44], 1.06, 3], look: [2.05, 1.02, 1.18], air: ['#fff4b0', 130, 0.3, 50, 1],
    sky: [[-1100, 760, -2100, 190, '#ffe6a8', 0], [1250, 1150, -1700, 120, '#ffc0e0', 0]],
    land: { form: 'dunes', k: 0.9, near: 300, far: 640 },
    plan: 'spiral', road: ['stones', 14],
    kinds: {
      house: { w: [13, 16], h: [15, 20], make(q, w, h, r) { const c = ['wall', 'wall2', 'wall3', 'wall4'][Math.floor(r() * 4)], b = r() < 0.5 ? 'roof' : 'roof2'; q.cyl('white', 0, h * 0.24, 0, w * 0.76, h * 0.48, w * 0.76); q.cyl(b, 0, 0.7, 0, w * 0.82, 1.4, w * 0.82); q.dome(b, 0, h * 0.46, 0, w * 0.88, h * 0.56, w * 0.88); q.around(5, w * 0.33, (x, z, a) => q.star(c, x, h * 0.6, z, 2.4, 0.5, 2.4, { r: [-PI / 2 + 0.66 * Math.cos(a), 0, 0], em: 0.4 }), 0.5); star(q, c, 0, h * 0.95, 0, w * 0.3, 2.2, { em: 0.45 }); S.door(q, b, w * 0.2, h * 0.3, w * 0.38, c); q.two(s => star(q, 'lamp', s * w * 0.2, h * 0.32, w * 0.34, 1.7, 0.7, { r: [-PI / 2, 0, 0], g: 1, em: 0.8 })); }, falls: { wait: 0.1, emit: [36, 'wall', 24, 1.8], note: [[1318, 1.4, 0.09], [1760, 1.2, 0.08, 0.06], [2637, 1, 0.06, 0.12]] } },
      tall: { w: [14, 16], h: [36, 48], hp: 150, make(q, w, h, r, sf) { const c = ['wall', 'wall2', 'wall3'][Math.floor(r() * 3)]; if (r() < 0.45) { q.cyl('white', 0, h * 0.24, 0, w * 0.6, h * 0.48, w * 0.6); q.cyl('roof', 0, h * 0.49, 0, w * 0.8, h * 0.03, w * 0.8); q.dome('roof2', 0, h * 0.5, 0, w * 0.76, h * 0.5, w * 0.76); q.cyl('white', 0, h * 0.7, w * 0.26, w * 0.18, h * 0.42, w * 0.18, { r: [0.9, 0, 0] }); q.cyl('lamp', 0, h * 0.832, w * 0.585, w * 0.15, 0.6, w * 0.15, { r: [0.9, 0, 0], g: 1, em: 0.8 }); q.box('dark', 0, h * 0.62, w * 0.24, w * 0.22, h * 0.24, w * 0.3); } else { q.tap('white', 0, h * 0.38, 0, w * 0.34, h * 0.76, w * 0.34); for (let i = 0; i < 3; i++) { q.cyl('roof', 0, h * (0.2 + i * 0.2), 0, w * (0.5 - i * 0.06), 1, w * (0.5 - i * 0.06)); q.box('lamp', 0, h * (0.27 + i * 0.2), w * 0.155, 1.6, 2.6, 0.6, { g: 1, em: 0.8 }); } q.cone('roof2', 0, h * 0.84, 0, w * 0.46, h * 0.18, w * 0.46); } const g = q.at(0, h * 1.02, 0); star(g, c, 0, 0, 0, w * 0.26, 2, { em: 0.5 }); sf.turning.push([g.n, 1, 0.6]); S.door(q, 'roof', w * 0.18, h * 0.13, w * 0.31, c); }, falls: { wait: 0.2, emit: [60, 'wall', 30, 2], wave: 'wall', note: [[880, 2, 0.12], [1318, 1.7, 0.1, 0.06], [1760, 1.4, 0.08, 0.13]] } },
      small: { w: [8, 10], h: [8, 10], empty: true, make(q, w, h, r) { if (r() < 0.5) { q.moon('moon', 0, h * 0.5, 0, h * 0.96, 2.2, h * 0.96, { r: [-PI / 2, 0, 0.5], em: 0.3 }); q.lcyl('roof', 0, 0.5, 0, w * 0.4, 1, w * 0.4); } else { star(q, ['wall', 'wall2', 'wall3', 'wall4'][Math.floor(r() * 4)], 0, h * 0.42, 0, h * 0.5, 2.6, { r: [-PI / 2 - 0.2, 0, r() * 1.2], em: 0.3 }); } } },
    },
    lamp: { step: 23, make(q, r) { q.lcyl('white', 0, 2.8, 0, 0.36, 5.6, 0.36); star(q, 'lamp', 0, 6.4, 0, 1.4, 0.7, { em: 0.9 }); } },
    props: { n: 28, radius: 1.5, make(q, r, i) { const c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; if (i % 4 === 0) q.moon('moon', 0, 1.3, 0, 2.6, 0.7, 2.6, { r: [-PI / 2, 0, 0.4], em: 0.4 }); else star(q, c, 0, 1.1, 0, 1.3, 0.8, { r: [-PI / 2 + 0.1, 0, r() * 2], em: 0.35 }); } },
    deco: { n: 60, make(q, r, i) { const c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; for (let k = 0; k < 3; k++) q.star(c, (r() - 0.5) * 5, 0.2, (r() - 0.5) * 5, 1.4, 0.3, 1.4, { r: [0, r() * 3, 0], em: 0.3 }); } },
    far: { n: 120, from: 320, make(q, r, i) { const h = 22 + r() * 50, c = ['wall', 'wall2', 'wall3', 'wall4'][i % 4]; if (i % 3 === 0) { const y = 70 + r() * 140; q.lcyl('white', 0, y + h * 0.5, 0, 0.5, h * 3, 0.5, { a: 0.5 }); star(q, c, 0, y, 0, h * 0.3, h * 0.14, { em: 0.5 }); } else if (i % 3 === 1) { star(q, c, 0, h * 0.34, 0, h * 0.44, h * 0.18, { r: [-PI / 2 + 0.3, 0, r()], em: 0.25 }); } else q.dome('rock', 0, -2, 0, h * 1.2, h * 0.7, h * 1.2); } },
    folk: { frame: 'robe', w: 0.86, top: 1.15, voice: 'bell', blood: '#fff4b0', cap: '#ffe06a', base: { dark: '#2a2560', cheek: '#ff8ab0' },
      pals: [{ skin: '#ffe06a', cloth: '#4a4ac0', trim: '#fdfaff' }, { skin: '#ffb8d8', cloth: '#7a4ab8', trim: '#ffe06a' }, { skin: '#b8e0ff', cloth: '#3f5ad0', trim: '#fdfaff' }, { skin: '#d8c0ff', cloth: '#c04a9a', trim: '#ffe06a' }],
      head: [['star', 'skin', 0, 0.5, 0, 1.34, 0.4, 1.34, { r: UP, em: 0.18 }], ['tiny', 'eye', 0.13, 0.52, 0.23, 0.12, 0.18, 0.07], ['tiny', 'eye', -0.13, 0.52, 0.23, 0.12, 0.18, 0.07], ['tiny', 'cheek', 0.23, 0.42, 0.21, 0.11, 0.07, 0.04], ['tiny', 'cheek', -0.23, 0.42, 0.21, 0.11, 0.07, 0.04], ['tiny', 'mouth', 0, 0.38, 0.23, 0.13, 0.07, 0.06, { m: 3.4 }]] },
    king: { bald: true, y: 29, scale: 13.5, trophy: 0.8, rest: -0.45, pal: { skin: '#ffd84a', cloth: '#5a3ac0', trim: '#fdfaff' }, room: 20,
      head(q) { star(q, 'wall2', 0, 0.62, -0.12, 1.16, 0.2, { r: [-PI / 2, 0, PI / 5], em: 0.25 }); star(q, 'skin', 0, 0.62, 0, 1.06, 0.4, { em: 0.2 }); q.sph('skin', 0, 0.6, 0.12, 0.84, 0.8, 0.44, { em: 0.2 }); q.two(s => { q.sph('#ffffff', s * 0.18, 0.68, 0.3, 0.22, 0.26, 0.1); q.sph('#4a3ac0', s * 0.175, 0.67, 0.35, 0.12, 0.17, 0.05); q.sph('#ffffff', s * 0.175 + 0.03, 0.72, 0.38, 0.045, 0.05, 0.03, { em: 0.8 }); for (let i = 0; i < 3; i++) q.cyl('dark', s * (0.27 + i * 0.03), 0.78 - i * 0.06, 0.3, 0.022, 0.15, 0.022, { r: [0.3, 0, -s * (0.6 + i * 0.35)] }); q.sph('wall2', s * 0.29, 0.5, 0.28, 0.15, 0.09, 0.05); star(q, 'wall3', s * 0.72, 0.3, 0.16, 0.12, 0.06, { em: 0.5 }); }); q.sph('#ff5a8a', 0, 0.46, 0.34, 0.14, 0.07, 0.05); q.moon('moon', 0, 1.32, 0.16, 0.6, 0.12, 0.6, { r: UP, em: 0.5 }); star(q, 'white', 0, 1.42, 0.2, 0.13, 0.08, { em: 0.8 }); },
      seat(q, p) { q.cyl('roof', 0, 1.8, 0, 38, 3.6, 38); q.cyl('accent', 0, 3.9, 0, 32, 0.8, 32); q.moon('moon', 0, 26, -6, 50, 7, 50, { r: UP, em: 0.32 }); q.two(s => { star(q, s > 0 ? 'wall2' : 'wall3', s * 21, 44, -4, 4, 2, { em: 0.6 }); star(q, 'wall', s * 18, 9, 11, 3.6, 2, { em: 0.5 }); q.cyl('white', s * 18, 4, 11, 0.8, 7, 0.8); }); p.tap('cloth', 0, 14, 1, 17, 14, 14); p.fru('cloth', 0, 21, 1, 11, 8, 9); p.cyl('trim', 0, 8, 1, 17.4, 1.2, 14.4); p.around(8, 7.9, (x, z, a) => p.star('accent', x * 0.95, 13, z * 0.78 + 1, 2.2, 0.4, 2.2, { r: [-PI / 2 - 0.1, a, 0], em: 0.4 })); p.cyl('trim', 0, 24.8, 1, 7, 1.2, 6.4); p.two(s => { p.cyl('cloth', s * 7, 19, 3, 3, 9, 3, { r: [-0.6, 0, s * 0.7] }); p.sph('skin', s * 10, 16.4, 6, 3, 3, 3); }); p.cyl('white', 11, 20, 8, 0.6, 17, 0.6, { r: [0.1, 0, -0.15] }); star(p, 'accent', 12.3, 29.4, 9, 3, 1, { em: 0.7 }); } },
  });
})((window.KO ||= {}));

// FILE: src/planets/settled/crystal2.js
(function (K) {
  'use strict';
  const { TAU, PI, S } = K.SettledTools;
  const settle = K.settle;
  const UP = [-PI / 2, 0, 0];

  /* ---------- p0275 · tea is served ---------- */
  const cup = (q, c, c2, x, y, z, w, h, tea = 1) => { q.cyl('china', x, y + h * 0.03, z, w * 1.5, h * 0.07, w * 1.5); q.cyl(c2, x, y + h * 0.07, z, w * 1.2, h * 0.03, w * 1.2); q.cyl('china', x, y + h * 0.13, z, w * 0.5, h * 0.12, w * 0.5); q.fru(c, x, y + h * 0.54, z, w, h * 0.78, w, { r: [PI, 0, 0] }); q.cyl(c2, x, y + h * 0.9, z, w * 1.03, h * 0.07, w * 1.03); if (tea) q.cyl('tea', x, y + h * 0.935, z, w * 0.9, h * 0.02, w * 0.9); q.tor(c, x + w * 0.52, y + h * 0.58, z, w * 0.46, w * 0.7, h * 0.62, { r: [PI / 2, 0, 0] }); };
  const pot = (q, c, c2, x, y, z, w, h) => { q.sph(c, x, y + h * 0.44, z, w, h * 0.82, w * 0.92); q.cyl(c2, x, y + h * 0.05, z, w * 0.56, h * 0.1, w * 0.56); q.cyl(c2, x, y + h * 0.82, z, w * 0.5, h * 0.06, w * 0.5); q.dome(c, x, y + h * 0.83, z, w * 0.46, h * 0.3, w * 0.46); q.sph(c2, x, y + h * 1.02, z, w * 0.13, h * 0.13, w * 0.13); q.tap(c, x - w * 0.6, y + h * 0.56, z, w * 0.2, h * 0.56, w * 0.18, { r: [0, 0, 0.86] }); q.tor(c2, x + w * 0.52, y + h * 0.48, z, w * 0.6, w * 0.8, h * 0.6, { r: [PI / 2, 0, 0] }); };
  settle('p0275', {
    pal: { ground: '#3f9484', china: '#fdf8f0', c1: '#5aa8d8', c2: '#ff9ab8', c3: '#fdf8f0', c4: '#a8d86a', blue: '#2f5ac0', gold: '#f0c04a', rose: '#e8487a', tea: '#b8642a', wood: '#a8784a', road: '#f0e2d0', curb: '#e8487a', plaza: '#f8ecdc', lamp: '#fff4c0', accent: '#f0c04a', rock: '#7fa89a', dark: '#4a3230', green: '#4a9a5a', rubble: '#fdf8f0' },
    air0: ['#5ab8e0', '#fff0dc', '#ffffff', '#f0e8d4', 0.00095, 0.82, [0.58, 0.68, 0.42], 1.2, 2],
    land: { form: 'swell', k: 1.4, near: 300, far: 640 },
    plan: 'rings', road: ['checks', 15],
    kinds: {
      house: { w: [11, 14], h: [14, 18], make(q, w, h, r) { const k = Math.floor(r() * 4), c = ['c1', 'c2', 'c3', 'c4'][k], c2 = ['china', 'gold', 'blue', 'china'][k]; if (r() < 0.68) { cup(q, c, c2, 0, 0, 0, w, h * 0.92); q.lsph('china', -w * 0.12, h * 1.0, 0, w * 0.18, h * 0.24, w * 0.18, { a: 0.7 }); q.lsph('china', w * 0.06, h * 1.24, 0, w * 0.14, h * 0.24, w * 0.14, { a: 0.5 }); } else pot(q, c, c2, 0, 0, 0, w * 1.06, h * 1.02); S.door(q, 'wood', w * 0.2, h * 0.36, w * 0.4, c2); q.two(s => q.cyl('lamp', s * w * 0.24, h * 0.54, w * 0.41, 2.1, 0.6, 2.1, { r: [PI / 2, 0, 0], g: 1, em: 0.7 })); q.sph(k === 2 ? 'blue' : 'rose', 0, h * 0.68, w * 0.45, w * 0.14, h * 0.1, 0.8); }, falls: { wait: 0.05, emit: [30, 'china', 22, 1.5], note: [[1396, 0.7, 0.12, 0, 0.8], [1864, 0.5, 0.09, 0.07, 0.8], [2349, 0.4, 0.07, 0.15, 0.8]], noise: [0.35, 0.16, 5200, 'highpass', 2600] } },
      tall: { w: [13, 15], h: [34, 46], hp: 120, make(q, w, h, r) { const cs = ['c1', 'c2', 'c4', 'c3'], k = Math.floor(r() * 4); for (let i = 0; i < 3; i++) { const g = q.at((r() - 0.5) * 1.6, h * 0.25 * i, (r() - 0.5) * 1.6, r() * TAU); cup(g, cs[(k + i) % 4], ['gold', 'china', 'blue'][i], 0, 0, 0, w * (0.66 - i * 0.07), h * 0.27, 0); } pot(q, cs[(k + 3) % 4], 'gold', 0, h * 0.74, 0, w * 0.56, h * 0.24); q.two(s => q.cyl('lamp', s * w * 0.12, h * 0.14, w * 0.29, 1.8, 0.6, 1.8, { r: [PI / 2, 0, 0], g: 1, em: 0.7 })); }, falls: { wait: 0.1, emit: [60, 'china', 28, 1.8], note: [[1046, 1, 0.14, 0, 0.8], [1396, 0.8, 0.11, 0.08, 0.8], [1760, 0.7, 0.09, 0.18, 0.8], [2093, 0.6, 0.08, 0.3, 0.8]], noise: [0.6, 0.24, 5000, 'highpass', 2200] } },
      small: { w: [8, 10], h: [6, 8], empty: true, make(q, w, h, r) { const k = Math.floor(r() * 3); if (k === 0) { for (let i = 0; i < 4; i++) q.box('china', i < 3 ? (i - 1) * w * 0.31 : 0, i < 3 ? w * 0.14 : w * 0.42, i < 3 ? (i % 2) * 1.4 : 0.4, w * 0.28, w * 0.28, w * 0.28, { r: [0, i * 0.4, 0] }); } else if (k === 1) { for (let i = 0; i < 3; i++) { const y = i * h * 0.36, c = ['c2', 'c4', 'c1'][i]; q.cyl(c, 0, y + h * 0.08, 0, w * 0.6, h * 0.14, w * 0.6); q.cyl('china', 0, y + h * 0.18, 0, w * 0.54, h * 0.06, w * 0.54); q.dome(c, 0, y + h * 0.21, 0, w * 0.6, h * 0.24, w * 0.6); } } else { q.dome('tea', 0, 0, 0, w * 0.9, h * 1.2, w * 0.9); q.dome('china', 0, h * 0.3, 0, w * 0.68, h * 0.7, w * 0.68); q.sph('rose', 0, h * 0.74, 0, w * 0.18, w * 0.18, w * 0.18); } } },
    },
    lamp: { step: 24, make(q) { q.lcyl('gold', 0, 2.8, 0, 0.36, 5.6, 0.36); q.lsph('gold', 0, 6, 0, 1.6, 2, 0.5, { r: [0.2, 0, 0] }); q.lsph('lamp', 0, 6.2, 0.6, 1, 1.1, 0.9, { em: 0.9 }); } },
    props: { n: 28, radius: 1.5, make(q, r, i) { const c = ['c1', 'c2', 'c4'][i % 3]; if (i % 3 === 0) q.box('china', 0, 0.9, 0, 1.8, 1.8, 1.8, { r: [0, r() * 2, 0] }); else if (i % 3 === 1) { q.lcyl('china', 0, 0.12, 0, 2.6, 0.24, 2.6); q.fru(c, 0, 1, 0, 1.6, 1.5, 1.6, { r: [PI, 0, 0] }); q.lcyl('tea', 0, 1.78, 0, 1.4, 0.06, 1.4); } else { q.lcyl('gold', 0, 1.4, 0, 0.3, 3, 0.3, { r: [0.4, 0, 0.3] }); q.lsph('gold', -0.5, 2.9, 0.6, 1.2, 1.6, 0.4); } } },
    deco: { n: 46, make(q, r, i) { for (let k = 0; k < 3; k++) { const x = (r() - 0.5) * 4, z = (r() - 0.5) * 4; q.lsph('green', x, 0.8, z, 2.2, 1.8, 2.2); q.tiny(i % 2 ? 'rose' : 'c2', x, 1.8, z + 0.4, 1, 0.9, 1); } } },
    far: { n: 110, from: 320, make(q, r, i) { const h = 22 + r() * 44, c = ['c1', 'c2', 'c3', 'c4'][i % 4]; if (i % 3 === 0) { q.cyl('china', 0, h * 0.05, 0, h * 1.1, h * 0.08, h * 1.1); q.fru(c, 0, h * 0.42, 0, h * 0.76, h * 0.7, h * 0.76, { r: [PI, 0, 0] }); q.cyl('tea', 0, h * 0.775, 0, h * 0.66, h * 0.02, h * 0.66); } else if (i % 3 === 1) { q.cyl('wood', 0, h * 0.2, 0, h * 0.07, h * 0.44, h * 0.07); q.sph('green', 0, h * 0.54, 0, h * 0.56, h * 0.5, h * 0.56); for (let k = 0; k < 4; k++) q.tiny('rose', Math.sin(k * 1.6) * h * 0.24, h * (0.48 + k * 0.05), Math.cos(k * 1.6) * h * 0.24, h * 0.08, h * 0.08, h * 0.08); } else q.dome('rock', 0, -2, 0, h * 1.1, h * 0.6, h * 1.1); } },
    folk: { frame: 'robe', w: 0.9, top: 1.0, voice: 'chirp', blood: '#b8642a', cap: '#fdf8f0', base: { dark: '#4a3230', china: '#fdf8f0', tea: '#b8642a', gold: '#f0c04a' },
      pals: [{ skin: '#fdf8f0', cloth: '#5aa8d8', trim: '#fdf8f0' }, { skin: '#ffd0dc', cloth: '#e8487a', trim: '#f0c04a' }, { skin: '#d8f0b8', cloth: '#7ab84a', trim: '#fdf8f0' }, { skin: '#c8e4f8', cloth: '#2f5ac0', trim: '#f0c04a' }],
      head: [['fru', 'skin', 0, 0.44, 0, 0.98, 0.78, 0.94, { r: [PI, 0, 0] }], ['cyl', 'trim', 0, 0.82, 0, 1.0, 0.08, 0.96], ['cyl', 'tea', 0, 0.85, 0, 0.86, 0.04, 0.82, { l: 1 }], ['tor', 'skin', 0.52, 0.46, 0, 0.42, 0.6, 0.5, { r: [PI / 2, 0, 0] }], ['cyl', 'china', 0, 0.04, 0, 1.1, 0.07, 1.06], ['tiny', 'eye', 0.17, 0.52, 0.4, 0.12, 0.17, 0.08], ['tiny', 'eye', -0.17, 0.52, 0.4, 0.12, 0.17, 0.08], ['tiny', 'mouth', 0, 0.3, 0.36, 0.17, 0.07, 0.07, { m: 3.2 }]] },
    king: { bald: true, y: 24.5, scale: 13.5, trophy: 0.84, rest: -0.4, pal: { skin: '#fdf8f0', cloth: '#e8487a', trim: '#f0c04a' }, room: 21,
      head(q) { q.sph('china', 0, 0.44, 0, 1.24, 1.04, 1.14); q.cyl('gold', 0, 0.9, 0, 0.72, 0.08, 0.7); q.dome('china', 0, 0.92, 0, 0.68, 0.44, 0.66); q.sph('gold', 0, 1.22, 0, 0.2, 0.2, 0.2); q.around(6, 0.32, (x, z) => { q.cone('gold', x, 1.02, z, 0.13, 0.36, 0.13); q.sph('rose', x * 1.05, 1.22, z * 1.05, 0.09, 0.09, 0.09); }); q.tap('china', 0, 0.42, 0.86, 0.27, 0.86, 0.25, { r: [0.9, 0, 0] }); q.cyl('gold', 0, 0.7, 1.2, 0.27, 0.06, 0.25, { r: [0.9, 0, 0] }); q.tor('china', 0, 0.5, -0.66, 0.62, 1.6, 0.72, { r: [0, 0, PI / 2] }); q.two(s => { q.sph('#ffffff', s * 0.27, 0.6, 0.45, 0.24, 0.25, 0.14); q.sph('eye', s * 0.27, 0.59, 0.52, 0.12, 0.15, 0.07); q.box('blue', s * 0.29, 0.79, 0.44, 0.28, 0.05, 0.08, { r: [0, s * 0.3, s * 0.25] }); q.fea('blue', s * 0.22, 0.24, 0.53, 0.36, 0.13, 0.1, { r: [0, s * 0.3, s * 0.3] }); q.sph('rose', s * 0.46, 0.4, 0.38, 0.16, 0.13, 0.1); q.sph('blue', s * 0.56, 0.56, 0.16, 0.1, 0.16, 0.2); }); q.box('dark', 0, 0.13, 0.5, 0.2, 0.04, 0.05); },
      seat(q, p) { q.cyl('china', 0, 1, 0, 46, 2, 46); q.tor('gold', 0, 2, 0, 31, 8, 31); q.cyl('c1', 0, 2.4, 0, 32, 0.8, 32); q.cyl('china', 0, 4.4, 0, 18, 4, 18); q.cyl('china', 0, 7, 0, 26, 2, 26); q.two(s => { q.box('china', s * 17, 5.4, 9, 6, 6, 6, { r: [0, s * 0.4, 0] }); q.box('china', s * 17.4, 11, 8.6, 5, 5, 5, { r: [0, -s * 0.3, 0] }); }); q.cyl('gold', -19, 13, -10, 1.2, 26, 1.2, { r: [0.06, 0, 0.2] }); q.sph('gold', -21.8, 28, -9, 7, 10, 2, { r: [0.06, 0, 0.2] }); S.sprawl(p.at(0, 7, 0), 'cloth', 'trim', 'skin', 0.86); p.around(10, 5.4, (x, z) => p.sph('china', x, 23.6, z - 0.4, 3.6, 2.6, 3.6)); } },
  });

  /* ---------- p0315 · tied down so as not to fly off ---------- */
  const balloon = (q, c, x, y, z, w, h, low) => { q[low ? 'lsph' : 'sph'](c, x, y, z, w, h, w); q.lcone(c, x, y - h * 0.5, z, w * 0.18, h * 0.12, w * 0.18); };
  settle('p0315', {
    pal: { ground: '#5a9632', c1: '#ff4a5a', c2: '#ffb52f', c3: '#3fb0ff', c4: '#ff7ac8', c5: '#5ad08a', white: '#ffffff', basket: '#c88a4a', basket2: '#a06a34', rope: '#f4ead0', wood: '#a8743f', road: '#f4e4c4', curb: '#ff7a8a', plaza: '#f8ecd4', lamp: '#fff4b0', accent: '#ffb52f', rock: '#8aa87a', dark: '#4a3a34', rubble: '#c88a4a' },
    air0: ['#2f98f0', '#e0f8ff', '#ffffff', '#cfe8f4', 0.0009, 0.82, [-0.58, 0.68, 0.42], 1.24, 2],
    land: { form: 'hills', k: 0.9, near: 290, far: 640 },
    plan: 'scatter', road: ['strip', 14],
    kinds: {
      house: { w: [13, 16], h: [27, 35], make(q, w, h, r) { const k = Math.floor(r() * 5), cs = ['c1', 'c2', 'c3', 'c4', 'c5'], c = cs[k], R = w * 0.94, y = h * 0.72; q.box('basket', 0, h * 0.13, 0, w * 0.6, h * 0.25, w * 0.56); q.box('basket2', 0, h * 0.255, 0, w * 0.68, h * 0.035, w * 0.64); q.box('basket2', 0, h * 0.08, 0, w * 0.63, h * 0.025, w * 0.59); q.two(s => q.two(t => q.lcyl('rope', s * w * 0.27, h * 0.38, t * w * 0.25, 0.32, h * 0.26, 0.32, { r: [t * 0.03, 0, -s * 0.03] }))); q.sph(c, 0, y, 0, R, h * 0.56, R); q.around(5, R * 0.19, (x, z, a) => q.sph('white', x, y, z, R * 0.63, h * 0.545, R * 0.2, { r: [0, a, 0] })); q.fru(c, 0, h * 0.475, 0, R * 0.5, h * 0.12, R * 0.5, { r: [PI, 0, 0] }); q.box('dark', 0, h * 0.1, w * 0.285, w * 0.16, h * 0.17, 0.4); q.two(s => { q.box('lamp', s * w * 0.18, h * 0.14, w * 0.285, 1.6, 2, 0.4, { g: 1, em: 0.7 }); q.lsph('rope', s * w * 0.35, h * 0.2, 0, 2, 2.6, 2); }); }, falls: { wait: 0.05, emit: [30, 'c1', 30, 1.4], note: [[620, 0.09, 0.4, 0, 0.3]], noise: [0.12, 0.6, 7000, 'highpass', 900], burst: [18, 20] } },
      tall: { w: [13, 15], h: [40, 52], hp: 90, make(q, w, h, r) { const cs = ['c1', 'c2', 'c3', 'c4', 'c5'], k = Math.floor(r() * 5); q.box('wood', 0, h * 0.07, 0, w * 0.6, h * 0.14, w * 0.56); S.gable(q, cs[k], h * 0.14, w * 0.62, w * 0.6, h * 0.07, 1.16, 0.7); q.box('dark', 0, h * 0.05, w * 0.285, w * 0.14, h * 0.09, 0.4); q.box('lamp', w * 0.17, h * 0.08, w * 0.285, 1.6, 1.8, 0.4, { g: 1, em: 0.7 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, R = i ? w * (0.2 + (i % 3) * 0.08) : 0, y = h * (0.6 + (i % 4) * 0.1), x = Math.sin(a) * R, z = Math.cos(a) * R, L = Math.hypot(x, y - h * 0.22, z); balloon(q, cs[(k + i) % 5], x, y, z, w * 0.32, h * 0.13); q.box('rope', x * 0.5, (y + h * 0.2) / 2 - h * 0.03, z * 0.5, 0.16, L * 0.96, 0.16, { r: [Math.atan2(z, L), 0, -Math.atan2(x, L)] }); } }, falls: { wait: 0.05, emit: [50, 'c3', 34, 1.6], note: [[700, 0.08, 0.4, 0, 0.3], [560, 0.08, 0.34, 0.1, 0.3], [820, 0.08, 0.34, 0.17, 0.3], [640, 0.08, 0.3, 0.3, 0.3]], noise: [0.14, 0.6, 7000, 'highpass', 900], burst: [26, 30] } },
      small: { w: [7, 9], h: [12, 16], empty: true, make(q, w, h, r) { const cs = ['c1', 'c2', 'c3', 'c4', 'c5'], k = Math.floor(r() * 5); q.box('wood', 0, 0.8, 0, w * 0.34, 1.6, w * 0.34); for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(), x = Math.sin(a) * w * 0.24, z = Math.cos(a) * w * 0.24, y = h * (0.66 + (i % 2) * 0.2); balloon(q, cs[(k + i) % 5], x, y, z, w * 0.36, h * 0.26); q.box('rope', x * 0.5, y * 0.46, z * 0.5, 0.14, y * 0.86, 0.14, { r: [Math.atan2(z, y), 0, -Math.atan2(x, y)] }); } }, falls: { emit: [20, 'c4', 28, 1.2], note: [[760, 0.08, 0.34, 0, 0.3], [600, 0.08, 0.3, 0.09, 0.3]], noise: [0.1, 0.4, 7000, 'highpass', 900] } },
    },
    lamp: { step: 24, make(q, r) { const c = ['c1', 'c2', 'c3', 'c4', 'c5'][Math.floor(r() * 5)]; q.lcyl('white', 0, 1.6, 0, 0.3, 3.2, 0.3); q.box('rope', 0, 4.4, 0, 0.12, 3, 0.12); q.lsph(c, 0, 6.8, 0, 2.2, 2.7, 2.2, { em: 0.35 }); } },
    props: { n: 26, radius: 1.5, make(q, r, i) { const c = ['c1', 'c2', 'c3', 'c4', 'c5'][i % 5]; if (i % 3 === 0) { q.lcyl('white', 0, 1.2, 0, 1, 2.4, 1); q.lcyl(c, 0, 1.3, 0, 1.05, 0.9, 1.05); q.lcyl('dark', 0, 2.6, 0, 0.4, 0.5, 0.4); } else { q.lsph('basket2', 0, 0.6, 0, 1.3, 1.2, 1.3); q.box('rope', 0, 2.4, 0, 0.12, 3, 0.12); q.lsph(c, 0, 4.8, 0, 1.9, 2.3, 1.9); } } },
    deco: { n: 36, make(q, r, i) { q.box('white', 0, 2.4, 0, 0.24, 4.8, 0.24); for (let k = 0; k < 4; k++) q.pri(['c1', 'c2', 'c3', 'c5'][(i + k) % 4], 1 + k * 1.9, 4.4 - Math.sin(k * 0.8) * 0.5, 0, 1.6, 0.1, 1.5, { r: [PI / 2, 0, 0] }); q.box('white', 7.8, 2.2, 0, 0.24, 4.4, 0.24); } },
    far: { n: 120, from: 310, make(q, r, i) { const h = 22 + r() * 34, c = ['c1', 'c2', 'c3', 'c4', 'c5'][i % 5]; if (i % 3) { const y = i % 3 === 1 ? 60 + r() * 150 : h * 0.9; q.sph(c, 0, y, 0, h * 0.62, h * 0.76, h * 0.62); q.sph('white', 0, y, 0, h * 0.625, h * 0.74, h * 0.2); q.sph('white', 0, y, 0, h * 0.2, h * 0.74, h * 0.625); q.box('basket', 0, y - h * 0.62, 0, h * 0.16, h * 0.14, h * 0.16); q.two(s => q.lcyl('rope', s * h * 0.07, y - h * 0.46, 0, 0.5, h * 0.24, 0.5)); } else { q.cyl('wood', 0, h * 0.2, 0, h * 0.08, h * 0.44, h * 0.08); q.sph('ground', 0, h * 0.54, 0, h * 0.6, h * 0.5, h * 0.6); } } },
    folk: { frame: 'slim', w: 0.86, h: 0.78, top: 2.1, voice: 'squeak', walk: 1.5, run: 6.2, blood: '#ffffff', cap: '#f4ead0', base: { pants: '#4a5a8a', dark: '#4a3a34', rope: '#f4ead0' },
      pals: [{ skin: '#ff5a6a', cloth: '#fff4e0', trim: '#ff5a6a' }, { skin: '#ffc04a', cloth: '#3fb0ff', trim: '#ffffff' }, { skin: '#4ab8ff', cloth: '#ffb52f', trim: '#ffffff' }, { skin: '#ff8ad0', cloth: '#5ad08a', trim: '#ffffff' }],
      head: [['cyl', 'rope', 0, 0.42, 0, 0.05, 0.9, 0.05, { l: 1 }], ['cone', 'skin', 0, 0.86, 0, 0.24, 0.18, 0.24], ['sph', 'skin', 0, 1.46, 0, 1.12, 1.3, 1.1], ['tiny', '#ffffff', 0.3, 1.82, 0.34, 0.16, 0.24, 0.1, { em: 0.4, l: 1 }], ['tiny', 'eye', 0.18, 1.5, 0.5, 0.13, 0.19, 0.08], ['tiny', 'eye', -0.18, 1.5, 0.5, 0.13, 0.19, 0.08], ['tiny', 'mouth', 0, 1.24, 0.5, 0.18, 0.09, 0.08, { m: 3.2 }]] },
    king: { bald: true, y: 23, scale: 13, trophy: 0.62, rest: -0.62, pal: { skin: '#ff3a50', cloth: '#ffffff', trim: '#ffb52f' }, room: 20,
      head(q) { q.cyl('rope', 0, 0.2, 0, 0.09, 0.5, 0.09); q.cone('skin', 0, 0.5, 0, 0.42, 0.3, 0.42); q.sph('skin', 0, 1.34, 0, 1.56, 1.76, 1.52); q.lsph('#ffffff', -0.42, 1.9, 0.4, 0.2, 0.32, 0.12, { em: 0.5, r: [0, 0, -0.4] }); q.two(s => { q.sph('#ffffff', s * 0.26, 1.42, 0.68, 0.3, 0.34, 0.14); q.sph('eye', s * 0.24, 1.4, 0.75, 0.14, 0.19, 0.07); q.sph('c1', s * 0.5, 1.12, 0.56, 0.24, 0.17, 0.12); q.box('dark', s * 0.28, 1.68, 0.64, 0.32, 0.06, 0.08, { r: [0, s * 0.2, -s * 0.2] }); q.fea('white', s * 0.2, 1.06, 0.74, 0.44, 0.17, 0.12, { r: [0, s * 0.2, s * 0.25] }); }); q.sph('c2', 0, 1.2, 0.76, 0.22, 0.2, 0.2); q.box('dark', 0, 0.9, 0.7, 0.24, 0.05, 0.06); q.cyl('trim', 0, 2.16, 0, 0.7, 0.14, 0.7); q.around(6, 0.33, (x, z, a, i) => { q.cone('trim', x, 2.36, z, 0.17, 0.34, 0.17); balloon(q, ['c3', 'c5', 'c4'][i % 3], x * 1.1, 2.62, z * 1.1, 0.2, 0.24, 1); }); },
      seat(q, p) { q.box('basket', 0, 6, 0, 32, 12, 28); for (let i = 0; i < 3; i++) q.box('basket2', 0, 2 + i * 4, 0, 33, 1, 29); q.box('basket2', 0, 12.4, 0, 35, 2, 31); q.two(s => { q.two(t => q.cyl('rope', s * 16, 29, t * 13.5, 0.7, 34, 0.7)); for (let i = 0; i < 4; i++) q.sph('rope', s * 17.6, 8, (i - 1.5) * 6.4, 3.4, 5, 3.4); q.around(3, 4.4, (x, z, a, i) => balloon(q, ['c1', 'c2', 'c3', 'c4', 'c5'][(i + (s > 0 ? 2 : 0)) % 5], s * 18 + x, 49 + i * 3, -13 + z, 8.4, 10.4)); q.around(2, 4, (x, z, a, i) => balloon(q, ['c5', 'c4'][i], s * 18 + x, 48 + i * 3, 13 + z, 7.4, 9.2)); }); p.fru('cloth', 0, 16.6, -0.4, 15, 12, 12); p.cyl('trim', 0, 21.8, -0.4, 9, 1.4, 8); p.two(s => { p.cyl('cloth', s * 7.8, 17.6, 3, 3.4, 9.6, 3.4, { r: [-0.8, 0, s * 0.5] }); p.sph('skin', s * 9.6, 14.6, 7, 3.4, 3.4, 3.4); }); for (let i = 0; i < 3; i++) p.sph(['c1', 'c3', 'c5'][i], 0, 19.4 - i * 2.4, 5.4 + i * 0.4, 1.4, 1.4, 1); } },
  });

  /* ---------- p0445 · shelves ---------- */
  const book = (q, c, x, y, z, w, h, d, o, bands = 1) => { const g = q.at(x, y, z); if (o) g.n.r = o; g.box(c, 0, 0, 0, w, h, d); g.box('page', w * 0.03, 0, d * 0.01, w * 1.0, h * 0.8, d * 1.0); g.box(c, -w * 0.49, 0, 0, w * 0.06, h * 1.02, d * 1.04); g.box(c, 0, h * 0.45, 0, w * 1.05, h * 0.11, d * 1.07); g.box(c, 0, -h * 0.45, 0, w * 1.05, h * 0.11, d * 1.07); if (bands) g.two(s => g.box('gold', -w * 0.525, 0, s * d * 0.3, w * 0.03, h * 0.9, d * 0.05)); return g; };
  settle('p0445', {
    pal: { ground: '#3f7a62', b1: '#b83a3a', b2: '#2f5a8a', b3: '#3f7a4a', b4: '#7a3f7a', b5: '#c8843a', page: '#fff6dc', gold: '#f0c04a', ink: '#2a2838', wood: '#7a4f30', road: '#f4e6c0', curb: '#a8764a', plaza: '#f8ecca', lamp: '#fff0a0', accent: '#f0c04a', red: '#e8404a', rock: '#8a7a68', dark: '#2a2030', rubble: '#fff6dc' },
    air0: ['#2f88cc', '#fff2d4', '#fffcf0', '#e4e4c4', 0.00105, 0.8, [0.62, 0.62, 0.42], 1.22, 2], air: ['#fff6dc', 60, 0.5, 70],
    land: { form: 'mesas', k: 0.6, near: 310, far: 640 },
    plan: 'grid', road: ['slabs', 15],
    kinds: {
      house: { w: [13, 17], h: [15, 20], make(q, w, h, r) { const c = ['b1', 'b2', 'b3', 'b4', 'b5'][Math.floor(r() * 5)], c2 = ['b1', 'b2', 'b3', 'b4', 'b5'][Math.floor(r() * 5)]; if (r() < 0.6) { const e = h * 0.5; for (let i = 0; i < 3; i++) book(q, [c2, c, 'b5'][i], (i % 2) * 0.6, e * (0.17 + i * 0.33), 0, w * (0.86 - i * 0.03), e * 0.33, w * 0.74, [0, (i - 1) * 0.06, 0], 0); S.gable(q, 'page', e, w * 0.86, w * 0.78, h * 0.42, 1.1, 1.2); S.gable(q, c, e + 1.3, w * 0.88, w * 0.8, h * 0.42, 1.14, 0.6); q.box('red', w * 0.1, h * 0.86, w * 0.46, 1.2, h * 0.2, 0.3); S.end(q, 'page', e, w * 0.86, w * 0.68, h * 0.42); } else { const g = q.at(0, h * 0.52, 0); g.box(c, 0, 0, 0, w * 0.5, h * 1.02, w * 0.84); g.box('page', 0, 0, w * 0.03, w * 0.42, h * 1.03, w * 0.82); g.cyl(c, 0, 0, w * 0.42, w * 0.5, h * 1.02, w * 0.18); g.two(s => { g.box(c, s * w * 0.24, 0, 0, w * 0.06, h * 1.06, w * 0.92); g.cyl('gold', 0, s * h * 0.34, w * 0.42, w * 0.52, h * 0.035, w * 0.2); }); g.box('gold', 0, h * 0.1, w * 0.51, w * 0.26, h * 0.1, 0.4); } S.door(q, 'wood', w * 0.17, h * 0.3, w * (0.4 + 0.115 * 0), 'gold'); q.two(s => q.box('lamp', s * w * 0.24, h * 0.24, w * 0.39, 1.7, 2.1, 0.5, { g: 1, em: 0.7 })); }, falls: { emit: [34, 'page', 14, 2.6, false], noise: [0.5, 0.16, 2600, 'bandpass', 700] } },
      tall: { w: [13, 15], h: [38, 50], hp: 150, make(q, w, h, r) { const cs = ['b1', 'b2', 'b3', 'b4', 'b5'], k = Math.floor(r() * 5), n = 8; let y = 0; for (let i = 0; i < n; i++) { const t = h * (0.09 + ((i * 3 + k) % 4) * 0.018); book(q, cs[(k + i * 2) % 5], (r() - 0.5) * w * 0.2, y + t / 2, (r() - 0.5) * w * 0.14, w * (0.86 - i * 0.045), t, w * (0.66 - i * 0.03), [0, (r() - 0.5) * 0.8, 0], i % 2 === 0 ? 1 : 0); y += t; } q.lcyl('page', 0, y + 2.6, 0, 1.2, 5.2, 1.2, { r: [0.1, 0, 0.2] }); q.cone('#ffd9a6', -0.5, y + 7, 0.2, 1.5, 3.4, 1.5, { em: 0.45, t: 29, s: 3 }); S.door(q, 'wood', w * 0.18, h * 0.12, w * 0.35, 'gold'); q.two(s => q.box('lamp', s * w * 0.2, h * 0.16, w * 0.34, 1.5, 2, 0.6, { g: 1, em: 0.7 })); }, falls: { wait: 0.3, emit: [70, 'page', 18, 3, false], boom: 1.2 } },
      small: { w: [8, 10], h: [7, 9], empty: true, make(q, w, h, r) { const k = r(); if (k < 0.4) { q.hex('ink', 0, h * 0.28, 0, w * 0.6, h * 0.56, w * 0.6); q.cyl('ink', 0, h * 0.62, 0, w * 0.3, h * 0.16, w * 0.3); q.cyl('gold', 0, h * 0.7, 0, w * 0.36, h * 0.07, w * 0.36); q.fea('page', w * 0.24, h * 1.2, 0, w * 0.24, h * 1.1, 0.5, { r: [0, 0, -0.4] }); q.lcyl('page', w * 0.04, h * 0.74, 0, 0.3, h * 0.5, 0.3, { r: [0, 0, -0.4] }); } else if (k < 0.7) { q.two(s => { q.box('page', s * w * 0.24, h * 0.2, 0, w * 0.48, h * 0.1, w * 0.62, { r: [0, 0, s * 0.2] }); for (let i = 0; i < 3; i++) q.box('ink', s * w * 0.24, h * 0.27, (i - 1) * w * 0.15, w * 0.32, 0.2, w * 0.03, { r: [0, 0, s * 0.2] }); }); q.box('b1', 0, h * 0.06, 0, w * 0.98, h * 0.08, w * 0.7); } else for (let i = 0; i < 3; i++) { q.lcyl('page', (i - 1) * w * 0.26, h * 0.2 + (i === 1 ? h * 0.3 : 0), 0, w * 0.25, w * 0.8, w * 0.25, { r: [PI / 2, 0, 0] }); q.lcyl('red', (i - 1) * w * 0.26, h * 0.2 + (i === 1 ? h * 0.3 : 0), 0, w * 0.27, 0.8, w * 0.27, { r: [PI / 2, 0, 0] }); } } },
    },
    lamp: { step: 25, make(q) { q.lcyl('gold', 0, 2.6, 0, 0.36, 5.2, 0.36); q.lcyl('gold', 0, 0.3, 0, 1.6, 0.5, 1.6); q.ldome('b3', 0, 5.4, 0, 2.8, 2, 2.2); q.lcyl('lamp', 0, 5.36, 0, 2.3, 0.2, 1.8, { em: 0.9 }); } },
    props: { n: 28, radius: 1.5, make(q, r, i) { const cs = ['b1', 'b2', 'b3', 'b4', 'b5']; for (let k = 0; k < 2 + (i % 3); k++) { q.box(cs[(i + k) % 5], (k % 2) * 0.3, 0.35 + k * 0.7, 0, 2.2, 0.66, 1.6, { r: [0, (r() - 0.5) * 0.8, 0] }); } if (i % 4 === 0) q.box('page', 0, 0.36, 0.86, 1.9, 0.46, 0.1); } },
    deco: { n: 44, make(q, r, i) { for (let k = 0; k < 4; k++) q.box('page', (r() - 0.5) * 5, 0.16 + k * 0.02, (r() - 0.5) * 5, 1.6, 0.06, 2.2, { r: [(r() - 0.5) * 0.2, r() * 3, (r() - 0.5) * 0.2] }); if (i % 3 === 0) { q.fea('page', 0, 2.6, 0, 1, 4.6, 0.2, { r: [0.2, 0, 0.3] }); q.lcyl('ink', 0.4, 0.8, 0, 0.2, 1.4, 0.2, { r: [0.2, 0, 0.3] }); } } },
    far: { n: 100, from: 330, make(q, r, i) { const h = 26 + r() * 60, cs = ['b1', 'b2', 'b3', 'b4', 'b5'], c = cs[i % 5]; if (i % 4 === 0) q.hex('rock', 0, h * 0.2, 0, h * 0.8, h * 0.5, h * 0.7); else if (i % 4 === 1) for (let k = 0; k < 4; k++) q.box(k % 2 ? cs[(i + k) % 5] : 'page', (k % 2) * h * 0.04, h * (0.08 + k * 0.17), 0, h * 0.66, h * 0.17, h * 0.5, { r: [0, k * 0.3, 0] }); else { q.n.r[2] = (r() - 0.5) * 0.2; q.box(c, 0, h * 0.44, 0, h * 0.2, h, h * 0.6); q.box('page', 0, h * 0.44, h * 0.02, h * 0.15, h * 1.005, h * 0.58); q.two(s => q.box('gold', 0, h * (0.44 + s * 0.3), 0, h * 0.21, h * 0.03, h * 0.61)); } } },
    folk: { frame: 'robe', w: 0.92, top: 1.1, voice: 'reed', blood: '#2a2838', cap: '#fff6dc', base: { dark: '#2a2030', page: '#fff6dc', ink: '#2a2838' },
      pals: [{ skin: '#fff6dc', cloth: '#b83a3a', trim: '#f0c04a', cover: '#b83a3a' }, { skin: '#fff6dc', cloth: '#2f5a8a', trim: '#f0c04a', cover: '#2f5a8a' }, { skin: '#fff6dc', cloth: '#3f7a4a', trim: '#fff6dc', cover: '#3f7a4a' }, { skin: '#fff6dc', cloth: '#7a3f7a', trim: '#f0c04a', cover: '#7a3f7a' }],
      head: [['box', 'page', 0.3, 0.5, 0.05, 0.64, 0.86, 0.13, { r: [0, -0.32, 0] }], ['box', 'page', -0.3, 0.5, 0.05, 0.64, 0.86, 0.13, { r: [0, 0.32, 0] }], ['box', 'cover', 0.33, 0.5, -0.05, 0.7, 0.94, 0.07, { r: [0, -0.32, 0] }], ['box', 'cover', -0.33, 0.5, -0.05, 0.7, 0.94, 0.07, { r: [0, 0.32, 0] }], ['cyl', 'cover', 0, 0.5, -0.12, 0.17, 0.94, 0.17, { l: 1 }], ['tiny', 'eye', 0.24, 0.6, 0.13, 0.13, 0.18, 0.08], ['tiny', 'eye', -0.24, 0.6, 0.13, 0.13, 0.18, 0.08], ['box', 'ink', 0.32, 0.26, 0.13, 0.36, 0.03, 0.03, { r: [0, -0.32, 0] }], ['box', 'ink', -0.32, 0.26, 0.13, 0.36, 0.03, 0.03, { r: [0, 0.32, 0] }], ['tiny', 'mouth', 0, 0.38, 0.06, 0.16, 0.08, 0.1, { m: 3.4 }]] },
    king: { bald: true, y: 25, scale: 13, trophy: 0.84, rest: -0.4, pal: { skin: '#e8c8a0', cloth: '#3f3a6a', trim: '#f0c04a' }, room: 20,
      head(q) { q.sph('skin', 0, 0.38, 0, 0.78, 0.92, 0.76); q.two(s => { q.sph('page', s * 0.36, 0.42, -0.1, 0.34, 0.6, 0.5); q.tor('gold', s * 0.19, 0.44, 0.38, 0.34, 0.4, 0.34, { r: [PI / 2, 0, 0] }); q.cyl('#dff4ff', s * 0.19, 0.44, 0.375, 0.42, 0.03, 0.42, { r: [PI / 2, 0, 0], a: 0.35 }); q.sph('eye', s * 0.18, 0.43, 0.36, 0.09, 0.12, 0.06); q.sph('page', s * 0.19, 0.66, 0.36, 0.28, 0.08, 0.1, { r: [0, 0, s * 0.24] }); q.box('gold', s * 0.38, 0.46, 0.2, 0.03, 0.03, 0.4); }); q.box('gold', 0, 0.45, 0.4, 0.1, 0.03, 0.03); q.cone('skin', 0, 0.32, 0.44, 0.15, 0.3, 0.15, { r: [PI / 2 + 0.3, 0, 0] }); q.cone('page', 0, -0.26, 0.28, 0.5, 0.9, 0.24, { r: [PI, 0, 0] }); q.box('dark', 0, 0.13, 0.37, 0.18, 0.04, 0.05); const bs = ['b1', 'b2', 'b3', 'b5']; bs.forEach((c, i) => book(q, c, (i % 2 ? 0.05 : -0.05), 0.88 + i * 0.17, 0, 0.98 - i * 0.12, 0.17, 0.74 - i * 0.08, [0, (i % 2 ? 0.3 : -0.2), 0], 0)); q.fea('page', 0.28, 1.7, 0.02, 0.18, 0.8, 0.06, { r: [0, 0, -0.35] }); q.box('red', -0.2, 0.86, 0.4, 0.1, 0.36, 0.02); },
      seat(q, p) { [['b2', 36, 4, 30, 0], ['b1', 32, 4, 27, 0.1], ['b3', 28, 4, 24, -0.08]].forEach(([c, w, h, d, a], i) => book(q, c, 0, 2 + i * 4, 0, w, h, d, [0, a - PI / 2, 0], 1)); q.box('wood', 0, 27, -13, 38, 46, 3); q.two(s => q.box('wood', s * 19, 27, -10, 2.4, 48, 9)); for (let j = 0; j < 4; j++) { q.box('wood', 0, 13 + j * 11.4, -9.4, 38, 1.2, 8); for (let i = 0; i < 9; i++) { if (j < 2 && i > 1 && i < 7) continue; const h = 7 + ((i * 5 + j * 3) % 4); q.box(['b1', 'b2', 'b3', 'b4', 'b5'][(i * 2 + j) % 5], (i - 4) * 4, 13.6 + j * 11.4 + h / 2, -9, 3.2, h, 5.4); } } S.sit(p.at(0, 11.6 - 7, 1), 'cloth', 'trim', 'skin', 0.94); q.two(s => { q.hex('ink', s * 16, 14.6, 9, 5, 5, 5); q.fea('page', s * 17.4, 21.6, 9, 3, 13, 0.6, { r: [0, 0, -s * 0.3] }); }); } },
  });

  /* ---------- p0465 · marble ---------- */
  const column = (q, x, z, d, y0, h, low) => { const g = low ? 'lcyl' : 'cyl'; q[g]('marble', x, y0 + h * 0.5, z, d, h, d); q.box('marble2', x, y0 + h * 0.03 + 0.2, z, d * 1.4, h * 0.06 + 0.4, d * 1.4); q[g]('marble2', x, y0 + h * 0.92, z, d * 1.2, h * 0.05, d * 1.2); q.box('marble2', x, y0 + h * 0.975, z, d * 1.44, h * 0.06, d * 1.44); };
  settle('p0465', {
    pal: { ground: '#5a8a38', marble: '#f8f4ec', marble2: '#e4dcd0', gold: '#f0b83a', sea: '#3fa0c0', roof: '#d0704a', green: '#4a7a3f', green2: '#6f9a4a', road: '#e8dcc4', curb: '#c0a884', plaza: '#f0e6d4', lamp: '#fff0b0', accent: '#f0b83a', wood: '#7a5a3a', rock: '#b8ac98', dark: '#4a4440', wine: '#a83a5a', rubble: '#f8f4ec' },
    air0: ['#2f88e0', '#f0f8ff', '#ffffff', '#d8e8f0', 0.0009, 0.8, [0.6, 0.64, 0.46], 1.28, 2],
    land: { form: 'mesas', k: 0.8, near: 310, far: 640 },
    plan: 'avenue', road: ['slabs', 16],
    kinds: {
      house: { w: [13, 17], h: [14, 19], make(q, w, h, r) { const d = w * 0.8; q.box('marble2', 0, 0.6, 0, w * 1.06, 1.2, d * 1.12); q.box('marble', 0, 1.6, 0, w * 0.96, 1, d); q.box('marble', 0, h * 0.36, -d * 0.06, w * 0.62, h * 0.56, d * 0.62); for (let i = 0; i < 4; i++) column(q, (i - 1.5) * w * 0.25, d * 0.4, w * 0.085, 2, h * 0.54, 0); q.two(s => column(q, s * w * 0.375, -d * 0.4, w * 0.085, 2, h * 0.54, 1)); q.box('marble2', 0, h * 0.54 + 2.7, 0, w * 0.96, 1.6, d * 0.98); q.pri('marble', 0, h * 0.54 + 3.4 + h * 0.1, 0, w * 0.9, d * 0.94, h * 0.2, { r: UP }); S.gable(q, r() < 0.7 ? 'roof' : 'gold', h * 0.54 + 3.4, w * 0.94, d, h * 0.22, 1.06, 0.8); q.cyl('gold', 0, h * 0.54 + 3.4 + h * 0.08, d * 0.49, h * 0.09, 0.5, h * 0.09, { r: [PI / 2, 0, 0] }); q.box('dark', 0, h * 0.27, d * 0.26, w * 0.2, h * 0.38, 0.4); q.two(s => q.lsph('lamp', s * w * 0.2, h * 0.34, d * 0.3, 1.2, 1.4, 1.2, { g: 1, em: 0.9 })); }, falls: { boom: 0.9 } },
      tall: { w: [13, 15], h: [34, 46], hp: 180, make(q, w, h, r) { q.box('marble2', 0, 1.4, 0, w * 0.8, 2.8, w * 0.8); q.box('marble', 0, 3.6, 0, w * 0.62, 2, w * 0.62); q.cyl('marble', 0, h * 0.38, 0, w * 0.34, h * 0.6, w * 0.34); for (let i = 0; i < 4; i++) q.tor('gold', 0, h * (0.16 + i * 0.14), 0, w * 0.245, 2.6, w * 0.245, { r: [0.16, 0, 0.1] }); q.box('marble2', 0, h * 0.7, 0, w * 0.52, h * 0.03, w * 0.52); if (r() < 0.6) { q.tap('marble', 0, h * 0.79, 0, 4.6, h * 0.15, 4); q.cyl('marble', 0, h * 0.89, 0, 3.4, h * 0.08, 2.4); q.sph('marble', 0, h * 0.955, 0, 2.4, 2.8, 2.4); q.halo('gold', 0, h * 0.97, 0, 1.9, 5, 1.9); q.cyl('marble', 2, h * 0.94, 0.4, 1, h * 0.12, 1, { r: [0, 0, -0.7] }); if (r() < 0.6) q.cyl('marble', -1.9, h * 0.87, 0.2, 1, h * 0.06, 1, { r: [0, 0, 0.3] }); } else { q.fru('gold', 0, h * 0.76, 0, w * 0.36, h * 0.09, w * 0.36, { r: [PI, 0, 0] }); q.cone('#ffd9a6', 0, h * 0.87, 0, w * 0.26, h * 0.14, w * 0.26, { em: 0.45, t: 29, s: 3 }); } S.door(q, 'dark', w * 0.14, h * 0.1, w * 0.312); q.two(s => q.lsph('lamp', s * w * 0.24, 4.6, w * 0.34, 1.3, 1.5, 1.3, { g: 1, em: 0.9 })); } },
      small: { w: [7, 9], h: [8, 11], empty: true, make(q, w, h, r) { const k = Math.floor(r() * 3); if (k === 0) { q.box('marble2', 0, 0.7, 0, w * 0.5, 1.4, w * 0.5); q.cyl('marble', 0, h * 0.34, 0, w * 0.3, h * 0.52, w * 0.3, { r: [0.03, 0, 0.05] }); q.cyl('marble', w * 0.34, w * 0.16, w * 0.12, w * 0.3, w * 0.5, w * 0.3, { r: [PI / 2, 0, 0.7] }); } else if (k === 1) { q.box('marble2', 0, h * 0.2, 0, w * 0.36, h * 0.4, w * 0.36); q.fru('marble', 0, h * 0.5, 0, w * 0.34, h * 0.2, w * 0.24, { r: [PI, 0, 0] }); q.cyl('marble', 0, h * 0.62, 0, w * 0.13, h * 0.1, w * 0.13); q.sph('marble', 0, h * 0.78, 0, w * 0.26, h * 0.28, w * 0.27); q.halo('gold', 0, h * 0.84, 0, w * 0.18, 5, w * 0.19); q.cone('marble', 0, h * 0.76, w * 0.15, w * 0.06, h * 0.08, w * 0.06, { r: [PI / 2, 0, 0] }); } else { q.fru('roof', 0, h * 0.24, 0, w * 0.5, h * 0.44, w * 0.5); q.sph('roof', 0, h * 0.48, 0, w * 0.6, h * 0.5, w * 0.6); q.cyl('roof', 0, h * 0.76, 0, w * 0.24, h * 0.2, w * 0.24); q.cyl('dark', 0, h * 0.48, 0, w * 0.61, h * 0.08, w * 0.61); q.two(s => q.tor('roof', s * w * 0.24, h * 0.68, 0, w * 0.26, 4, w * 0.36, { r: [PI / 2, 0, 0] })); } } },
    },
    lamp: { step: 26, out: 3, make(q) { q.lcyl('marble', 0, 2.2, 0, 1.1, 4.4, 1.1); q.box('marble2', 0, 0.3, 0, 1.8, 0.6, 1.8); q.fru('gold', 0, 4.9, 0, 2, 1, 2, { r: [PI, 0, 0] }); q.cone('#ffd9a6', 0, 6.4, 0, 1.4, 2.4, 1.4, { em: 0.45, t: 29, s: 3 }); } },
    props: { n: 26, radius: 1.6, make(q, r, i) { if (i % 3 === 0) { q.lcyl('marble', 0, 0.9, 0, 1.7, 3, 1.7, { r: [PI / 2, 0, r()] }); } else if (i % 3 === 1) { q.fru('roof', 0, 0.8, 0, 1.4, 1.6, 1.4, { r: [PI, 0, 0] }); q.lcyl('roof', 0, 1.8, 0, 0.9, 0.6, 0.9); } else { q.box('marble2', 0, 0.8, 0, 2, 1.6, 2, { r: [0, r() * 3, 0.06] }); q.lsph('marble', 0, 2.3, 0, 1.4, 1.7, 1.4); } } },
    deco: { n: 44, make(q, r, i) { const h = 6 + r() * 6; q.lcyl('wood', 0, h * 0.1, 0, 0.5, h * 0.24, 0.5); if (i % 3) q.lcone('green', 0, h * 0.56, 0, h * 0.24, h * 0.9, h * 0.24); else { q.lsph('green2', 0, h * 0.44, 0, h * 0.5, h * 0.42, h * 0.5); } } },
    far: { n: 90, from: 325, make(q, r, i) { const h = 24 + r() * 46; if (i % 3 === 0) for (let k = 0; k < 4; k++) { const H = h * (k === 2 ? 0.44 : 1); q.lcyl('marble', (k - 1.5) * h * 0.26, H * 0.44, 0, h * 0.1, H * 0.9, h * 0.1); if (k !== 2) q.box('marble2', (k - 1.5) * h * 0.26, H * 0.9, 0, h * 0.15, h * 0.05, h * 0.15); if (k === 0) q.box('marble2', -h * 0.26, h * 0.96, 0, h * 0.44, h * 0.07, h * 0.17); } else if (i % 3 === 1) { q.lcone('green', 0, h * 0.44, 0, h * 0.2, h * 0.94, h * 0.2); } else q.hex('rock', 0, h * 0.1, 0, h * 0.9, h * 0.4, h * 0.8); } },
    folk: { frame: 'robe', w: 0.94, top: 0.95, voice: 'bright', blood: '#f0b83a', cap: '#f8f4ec', base: { dark: '#e4dcd0', skin: '#f8f4ec', gold: '#f0b83a', eye: '#8a8478', mouth: '#a89c8c' },
      pals: [{ cloth: '#f8f4ec', trim: '#f0b83a' }, { cloth: '#efe6d8', trim: '#a83a5a' }, { cloth: '#f8f4ec', trim: '#3fa0c0' }, { cloth: '#c8b08a', skin: '#d8b888', trim: '#6f9a4a', eye: '#6a5030', mouth: '#8a6a40' }],
      head: [['sph', 'skin', 0, 0.36, 0, 0.66, 0.84, 0.68], ['sph', 'skin', 0, 0.62, -0.08, 0.76, 0.46, 0.72], ['cone', 'skin', 0, 0.36, 0.38, 0.13, 0.26, 0.14, { r: [0.3, 0, 0] }], ['tor', 'gold', 0, 0.6, 0, 0.56, 0.9, 0.56, { r: [-0.2, 0, 0] }], ['tiny', 'eye', 0.15, 0.4, 0.3, 0.14, 0.1, 0.07], ['tiny', 'eye', -0.15, 0.4, 0.3, 0.14, 0.1, 0.07], ['tiny', 'mouth', 0, 0.14, 0.31, 0.16, 0.06, 0.06, { m: 3.4 }], ['box', 'skin', 0.15, 0.49, 0.31, 0.2, 0.05, 0.08, { l: 1 }], ['box', 'skin', -0.15, 0.49, 0.31, 0.2, 0.05, 0.08, { l: 1 }]],
      torso: [['box', 'trim', 0.1, 0.52, 0.32, 0.22, 1.1, 0.08, { r: [0, 0, 0.6], l: 1 }]] },
    king: { y: 26, scale: 13.5, trophy: 0.94, rest: -0.35, pal: { cloth: '#f8f4ec', skin: '#f8f4ec', trim: '#f0b83a' }, room: 21,
      head(q) { for (let i = 0; i < 9; i++) { const a = i * TAU / 9; q.sph('skin', Math.sin(a) * 0.3, 0.68 + (i % 2) * 0.05, Math.cos(a) * 0.3 - 0.05, 0.27, 0.25, 0.27); } for (let i = 0; i < 9; i++) { const a = -2.2 + i * 0.55; q.fea('gold', Math.sin(a) * 0.42, 0.74 + Math.abs(a) * 0.02, Math.cos(a) * 0.4, 0.14, 0.4, 0.07, { r: [0.5, a, a > 0 ? -0.7 : 0.7] }); } for (let i = 0; i < 6; i++) q.sph('skin', Math.sin((i - 2.5) * 0.4) * 0.3, -0.02 - (i % 2) * 0.1, 0.3 - Math.abs(i - 2.5) * 0.05, 0.22, 0.32, 0.2); q.two(s => { q.box('skin', s * 0.17, 0.52, 0.33, 0.27, 0.08, 0.12, { r: [0, 0, -s * 0.12] }); }); q.cone('skin', 0, 0.35, 0.42, 0.18, 0.42, 0.18, { r: [0.25, 0, 0] }); [[0.18, 0.6, 0.34, 0.05, 0.3, 0.4], [0.1, 0.22, 0.36, 0.04, 0.26, -0.5], [0.24, 0.16, 0.3, 0.04, 0.24, 0.9], [-0.2, 0.68, 0.3, 0.04, 0.3, -0.7], [-0.12, 0.5, 0.36, 0.035, 0.2, 0.3]].forEach(([x, y, z, w, h, t]) => q.box('gold', x, y, z, w, h, 0.05, { r: [0, x * 1.3, t], em: 0.15 })); },
      seat(q, p) { for (let i = 0; i < 3; i++) q.cyl(i % 2 ? 'marble' : 'marble2', 0, 1 + i * 1.6, 0, 42 - i * 6, 1.8, 42 - i * 6); for (let i = -2; i <= 2; i++) { const a = PI + i * 0.5; column(q, Math.sin(a) * 18, Math.cos(a) * 16, 3.6, 4, i === 1 ? 20 : 38, 0); } q.box('marble2', 5.2, 43.6, -15, 20, 3, 5, { r: [0, -0.24, 0] }); q.box('marble', 13, 6.6, 12, 5, 9, 5, { r: [0.2, 0.4, 1.3] }); q.fru('gold', -16, 8, 11, 6, 5, 6, { r: [PI, 0, 0] }); q.cyl('marble', -16, 4.6, 11, 3, 5, 3); q.cone('#ffd9a6', -16, 14, 11, 4.6, 8, 4.6, { em: 0.45, t: 29, s: 3 }); p.tap('marble', 0, 13, 0, 17, 17, 14); p.fru('marble', 0, 20.4, 0, 13, 7, 9.6); p.box('gold', -2, 17, 6, 4, 15, 1.4, { r: [-0.16, 0, 0.62] }); for (let i = 0; i < 5; i++) p.cyl('marble2', (i - 2) * 3, 11, 5.8 - Math.abs(i - 2) * 0.7, 1.1, 13, 1.4); p.cyl('marble', 8.4, 19, 3, 3.4, 10, 3.4, { r: [-0.9, 0, 0.5] }); p.sph('marble', 10.4, 16.4, 8, 3.4, 3.2, 3.4); p.cyl('marble', -7.6, 20.6, 0.4, 3.6, 4.6, 3.6, { r: [0, 0, -0.8] }); p.cyl('gold', -9.2, 19.2, 0.4, 3.2, 0.5, 3.2, { r: [0, 0, -0.8] }); } },
  });
})((window.KO ||= {}));

