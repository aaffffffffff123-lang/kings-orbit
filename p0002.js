/* @surface {"id":"p0002","name":"PURR","shortName":"PURR","gentle":true,"inhabited":false} */
/* p0002 PURR — a small round world with nothing on it but cats. There are two kinds: whole ones, and ones that are only a face.
 * Nothing here can be cut, seized, shot or run over. The ship puts its guns away and reaches out a hand.
 * The cats are somebody's own drawing. Every line on them is that drawing: its brush dots are kept below, and the bodies are
 * modelled to its outline. Far cats are the drawing itself, near ones the body with the drawing's lines laid on it.
 * Save contract (planetStates.p0002.destroyed): "pet-<n>" total so far (base 36) · optional numbered pc records identify individual cats */
(function (K) {
  'use strict';
  const { M, group } = K,
    ID = 'p0002',
    TAU = Math.PI * 2;
  const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';

  /* ---------- the drawing ----------
   * Centres of the brush's dots, two base-36 digits to a number, in the picture's own pixels. The brush is 8.4 across the middle.
   * `fill` is the outline closed up. The whole cat stands on y 658 with its middle at x 265, the face on y 278 at x 168. */
  const BRUSH = 8.4,
    UNIT = 320; // picture pixels to one unit of the model
  const WHOLE = {
    ox: 265,
    oy: 658,
    contour:
      'af13ao19av1kb01ub527b82gbc2rbe32bg35bi3fbk3qbm42bo4ebq4pbr51bt5dbu5pbu61bv6cbv70c771cj74cu77d57bd17icy7lco7sce7yc484c68bch8fcr8lcu8vcl93ci94ca97bz9abn9cae9ja49p9z9t9t9u9ua5a6a3aeaaacala2as9rawa5b6a3bh9zbr9tbr9jbua7bta9c4abcfacciaecsagd3ajdfaldrane3alegaoerarf3asffasfraqg3amgdafgoa6gv9wh099h792hh8shr8jhv87ht7xhm7rhd7jh97bhi72hq6shw6ii167hy60ho5uhf5jhf58hh55hh4uhh4khc4bh443gv3zgk3wgb3ug33xfv3yfk42f946ez4bep4gee4pe84rdx4tdl4wd94zcy52cn56c955c455bw5dbn5ebf54b84xaz4wan55ah5cah5haj5pa85ea553a44sa04p9z4h9v479o3x9g369j2v9k2j9l279m239g209h26972c8w2h8m2j8b2984217w1r7m1l7e1q7721742c702o6x2z6v2v682w5x2x5l2z59324x354m394b3e403i3p3n3e3s343x2t422i47284b1z4d1v4i1m4n1c4v17531f5b1p5h1z5n295s2j5u2n5y2v6236653h693s6h4a6r4773447f427r4183418e418f448l3t8q3j8w38922y982n9e2d9k239r1t9y1ja51b654e62a96ea96pa971a98ja88va596a29h9z9ia85fc942eg3zef3oec3de734e02wdr2qdh2kd72dcw25cp1wcs1ld11edb1dde1adm16dx15e916el1aew1ff41gf71pff1zfj25fk26fj1ofr1lfu1jg51sgc21gf24gg2fgi2rgj30gh37gi3fgb3mga',
    eyes: '9d679o699t6k9t6w9j6z996y966y8x6r8t6g91685r6l5n6l5g6g566i4w6n4t6p4n6w4m774u7e547d5g765m6w',
    mouth: '6e7r6e826n8b6y8b75867a7z7j877v898686887v',
    cheek: 'a07f9s7oaj7qar7h4j83427x3x88',
    chest: '7lay7ab470bb72be76bj7ibj7qbm7lbv7cc67dcg7mch7pch80cg',
    tail: '1zfj25fk26fj',
    neck: '55ah5cah5haj4wan4xaz54b85ebf5dbn55bw55c456c95fc99jbu9tbr9zbra7bta3bha5b6a2as9raw',
    fill: 'af149y1j9x1p9k238i3z88437f426k4b6a456a3u643o5y2v5b1p551m531f4v184n1c354m2v68306o2z6u2j712c7026751q771l7e1r7m1z7p217w267y29842h872k8e2b93209h279m2e9j2j9l2q9i2v9k419g4h9v50a058ac52al4wan4zas4xaz54b85cbb5fbk5bbt55bw58cg52cn4xdg4tdl4se44mec4cei3teg37e52xdw2kd72ed32dcw25cp1wcs1sd01ld11kd71edc15e91aew1rfi1kg51sgc2rgj2xgg37gi3cgc3uga44go43gv48gx4khc4uhh5she65hr67hy6ii172hq7ehb7jh97uhe7xhm84ho87ht8ehs8jhv8shr8uhk92hh96h8a6gvamgdasfrapfmarf3aneyaoeraiecane3ajdyaldraed9a7bta2bma5b69zaza4aoacalaeaaa2a0a19taa9jbl9cbs98bz9acl93co8xcu8vcr8lc88ec484ci7tco7scs7mcy7ld47ccj74cb75bw6wbr5wbt5dbp58bq4pbk48bm42bi3wbg35bb2ybc2rb82mb527az22b01uav1kap1gao19',
  };
  const FACE = {
    ox: 168,
    oy: 278,
    contour:
      '6j0x69136319611c5u1l5o1v5l225i275e2h5a2s56334u344i35473641333z2x3w2n3s2c3n213i1r3f1o3a1h301c2q1e2m1h2h1p2c1z282a242l202x1x381u3j1r3v1o471m4j1l4v1w5j1k5m195q0z5w0x66166e1g6l1q6q1z6w1s771t7i1l7g227g257f2g7c2s79337c3e7f3h7g3r7h427i4e7i4q7h527f5d7d5p7a60776y7279707l6w7w6r816i7z6d7q667y5z895p8g5j8o598l5289527x517t4f7q437o3r7m3g7k357h2v7h2s7f2h7c26791u761j71186v0y3u38866m',
    eyes: '6759645e5v5k5s5s60616a676d676m676r5x6p5m6m5h6i5c3l5m3k5w3i603c6731682r612u5t2v5p335h3c5f',
    fill: '6v0y6q106j0x63195i275a3050364u344c3842343n213a1h301c2m1h242l252s202x1v3q1r3v1s421o471q4e1l4v1t5h1g5q195q0z5w0y661g6l1m6l1y6u1y731m7g227g2o78397b3h7g4q7h5u7679707d6w7l6w7q6r856m7v687y5u835p895p8g5j8i5c8o598l5282547w4y7m3y7o3r7f2h7821761j',
  };
  const points = s => {
    const out = [];
    for (let i = 0; i + 4 <= s.length; i += 4) out.push([B36.indexOf(s[i]) * 36 + B36.indexOf(s[i + 1]), B36.indexOf(s[i + 2]) * 36 + B36.indexOf(s[i + 3])]);
    return out;
  };
  // Other faces, drawn with the same brush: eyes shut for pleasure, squeezed when they are bumped, asleep.
  const arc = (cx, cy, rx, ry, from, to, n, tilt = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = from + ((to - from) * i) / (n - 1),
        x = Math.cos(a) * rx,
        y = -Math.sin(a) * ry;
      return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
    });
  const PI = Math.PI;
  const wedge = (x, y, w, h, dir) => [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map(k => [x + dir * w * (0.5 - Math.abs(k)), y + k * h]);
  Object.assign(WHOLE, {
    glad: [...arc(186, 256, 25, 21, 0.08, PI - 0.08, 8, -0.12), ...arc(336, 243, 25, 21, 0.08, PI - 0.08, 8, 0.1)],
    tight: [...wedge(186, 249, 36, 17, 1), ...wedge(336, 236, 36, 17, -1)],
    asleep: [...arc(186, 243, 24, 16, PI + 0.1, TAU - 0.1, 7, -0.1), ...arc(336, 230, 24, 16, PI + 0.1, TAU - 0.1, 7, 0.1)],
    blush: [[151, 289, 11], [161, 283, 12], [170, 279, 10], [345, 259, 9], [357, 264, 12], [368, 270, 11], [372, 264, 9]],
    // the back has marks of its own: fur at the nape and along the spine
    back: [
      ...[[236, 396], [246, 404], [238, 413], [249, 421], [259, 413]],
      ...[[285, 400], [276, 409], [286, 417], [277, 426]],
      ...[[255, 488], [264, 497], [254, 505], [265, 513], [275, 505]],
      ...[[262, 150], [262, 161], [246, 156], [247, 166], [278, 155], [277, 165]],
    ],
  });
  Object.assign(FACE, {
    glad: [...arc(117, 219, 22, 19, 0.08, PI - 0.08, 7, -0.08), ...arc(227, 216, 22, 19, 0.08, PI - 0.08, 7, 0.08)],
    tight: [...wedge(117, 211, 32, 15, 1), ...wedge(227, 208, 32, 15, -1)],
    asleep: [...arc(117, 206, 21, 14, PI + 0.1, TAU - 0.1, 6, -0.08), ...arc(227, 203, 21, 14, PI + 0.1, TAU - 0.1, 6, 0.08)],
    blush: [[88, 234, 8], [94, 233, 8], [101, 233, 7], [254, 225, 8], [262, 222, 8], [267, 220, 7]],
    mouth: '',
    back: [[158, 124], [168, 131], [159, 139], [170, 146], [180, 139]],
  });
  /* One picture with every line of the cats in it, each as a distance to its edge so it stays sharp however near one looks:
   *   whole cat      | face          red: body   green: outline   blue: open eyes and marks   alpha: glad
   *   whole cat (2)  | face (2)      red: blush  green: squeezed  blue: asleep                alpha: marks on the back
   * It is kept as plain numbers, not on a canvas: a phone that restarts its GPU gets the same picture again. */
  const ART = { w: 512, h: 640, tw: 256, th: 320, band: 16 };
  const TILE = { whole: { s: 160, x: 0.8, y: 1.97 }, face: { s: 256, x: 0.5, y: 1.1 } }; // pixels to a unit, the unit at the left edge, at the top
  function drawArt() {
    const { w, h, tw, th, band } = ART,
      D = new Float32Array(w * h * 4).fill(-band);
    const dot = (tx, ty, ch, x, y, r) => {
      const i0 = Math.max(0, Math.floor(x - r - band)),
        i1 = Math.min(tw - 1, Math.ceil(x + r + band)),
        j0 = Math.max(0, Math.floor(y - r - band)),
        j1 = Math.min(th - 1, Math.ceil(y + r + band));
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const o = ((ty + j) * w + tx + i) * 4 + ch,
            d = r - Math.hypot(i + 0.5 - x, j + 0.5 - y);
          if (d > D[o]) D[o] = d;
        }
    };
    const paint = (cat, T, tx) => {
      const k = T.s / UNIT,
        at = p => [((p[0] - cat.ox) / UNIT + T.x) * T.s, (T.y - (cat.oy - p[1]) / UNIT) * T.s];
      const run = (list, ty, ch) => {
        for (const p of typeof list === 'string' ? points(list) : list) {
          const q = at(p);
          dot(tx, ty, ch, q[0], q[1], (p[2] || BRUSH) * k);
        }
      };
      const marks = ['mouth', 'cheek', 'chest', 'tail'].filter(n => cat[n]);
      run(cat.contour, 0, 1);
      for (const n of marks) for (const [ty, ch] of [[0, 2], [0, 3], [th, 1], [th, 2]]) run(cat[n], ty, ch);
      run(cat.eyes, 0, 2);
      run(cat.glad, 0, 3);
      run(cat.tight, th, 1);
      run(cat.asleep, th, 2);
      run(cat.blush, th, 0);
      run(cat.back, th, 3);
      // the body: inside or outside row by row, then how far the edge is
      const poly = points(cat.fill).map(at),
        n = poly.length;
      for (let j = 0; j < th; j++) {
        const y = j + 0.5,
          cut = [];
        for (let i = 0; i < n; i++) {
          const a = poly[i],
            b = poly[(i + 1) % n];
          if (a[1] <= y !== b[1] <= y) cut.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
        cut.sort((a, b) => a - b);
        for (let c = 0; c + 1 < cut.length; c += 2)
          for (let i = Math.max(0, Math.ceil(cut[c] - 0.5)); i <= Math.min(tw - 1, Math.floor(cut[c + 1] - 0.5)); i++) D[(j * w + tx + i) * 4] = band;
      }
      for (let i = 0; i < n; i++) {
        const a = poly[i],
          b = poly[(i + 1) % n],
          ex = b[0] - a[0],
          ey = b[1] - a[1],
          l2 = ex * ex + ey * ey || 1;
        for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1]) - band)); y <= Math.min(th - 1, Math.ceil(Math.max(a[1], b[1]) + band)); y++)
          for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0]) - band)); x <= Math.min(tw - 1, Math.ceil(Math.max(a[0], b[0]) + band)); x++) {
            const px = x + 0.5 - a[0],
              py = y + 0.5 - a[1],
              t = Math.max(0, Math.min(1, (px * ex + py * ey) / l2)),
              d = Math.hypot(px - ex * t, py - ey * t),
              o = (y * w + tx + x) * 4;
            if (d < Math.abs(D[o])) D[o] = D[o] < 0 ? -d : d;
          }
      }
    };
    paint(WHOLE, TILE.whole, 0);
    paint(FACE, TILE.face, tw);
    const out = new Uint8Array(D.length);
    for (let i = 0; i < D.length; i++) out[i] = Math.max(0, Math.min(255, Math.round(127.5 + (D[i] / band) * 127.5)));
    return out;
  }

  /* ---------- the bodies ----------
   * Modelled to the picture's outline, seen from the front: x to the right, y up, z towards whoever looks. Head, trunk, tail
   * and feet are closed shapes of their own. Where one passes into another the drawing has a line, so every point also knows
   * how far it is from the other parts (`seam`), and the line is drawn along that. */
  const S = K.Sculpt.S;
  const BODY = {
    whole: {
      head: [
        S.e([0, 1.235, 0], [0.5, 0.335, 0.4], 0.1),
        S.e([-0.19, 1.14, 0.03], [0.3, 0.235, 0.33], 0.12),
        S.e([0.19, 1.145, 0.03], [0.3, 0.235, 0.33], 0.12),
        // the ears are as large as the drawing has them, the left a little plumper than the right
        S.c([-0.305, 1.42, -0.03], [-0.284, 1.88, -0.05], 0.2, 0.034, 0.1),
        S.e([-0.292, 1.56, -0.04], [0.168, 0.25, 0.12], 0.05),
        S.c([0.3, 1.42, -0.03], [0.343, 1.89, -0.05], 0.2, 0.034, 0.1),
        S.e([0.312, 1.57, -0.04], [0.165, 0.26, 0.12], 0.05),
        // the tufts on its cheeks
        S.c([-0.42, 1.205, 0.02], [-0.67, 1.234, -0.01], 0.092, 0.02, 0.035),
        S.c([-0.39, 1.05, 0.02], [-0.625, 0.978, -0.01], 0.088, 0.02, 0.035),
        S.c([0.42, 1.215, 0.02], [0.682, 1.238, -0.01], 0.092, 0.02, 0.035),
        S.c([0.4, 1.085, 0.02], [0.645, 1.045, -0.01], 0.08, 0.02, 0.035),
      ],
      trunk: [
        S.e([0, 0.3, -0.03], [0.395, 0.29, 0.34], 0.1),
        S.e([0.02, 0.56, -0.07], [0.305, 0.53, 0.26], 0.2),
      ],
      feet: [S.e([-0.105, 0.08, 0.25], [0.13, 0.09, 0.155], 0.02), S.e([0.135, 0.085, 0.25], [0.12, 0.09, 0.15], 0.02)],
      tail: [
        S.c([-0.24, 0.3, -0.2], [-0.5, 0.315, -0.26], 0.1, 0.125, 0.06),
        S.c([-0.5, 0.315, -0.26], [-0.605, 0.43, -0.26], 0.125, 0.1, 0.06),
        S.c([-0.605, 0.43, -0.26], [-0.585, 0.615, -0.26], 0.1, 0.018, 0.06),
        S.c([-0.56, 0.27, -0.26], [-0.655, 0.225, -0.26], 0.07, 0.015, 0.03),
      ],
    },
    face: {
      head: [
        S.e([0.005, 0.285, 0], [0.335, 0.245, 0.29], 0.08),
        S.e([0.01, 0.2, 0.02], [0.33, 0.165, 0.27], 0.08),
        S.c([-0.21, 0.4, -0.02], [-0.205, 0.69, -0.03], 0.135, 0.04, 0.07),
        S.e([-0.21, 0.48, -0.03], [0.12, 0.19, 0.09], 0.04),
        S.c([0.2, 0.41, -0.02], [0.222, 0.725, -0.03], 0.14, 0.04, 0.07),
        S.e([0.205, 0.5, -0.03], [0.13, 0.21, 0.09], 0.04),
        S.c([-0.28, 0.185, 0.02], [-0.44, 0.2, 0], 0.07, 0.014, 0.025),
        S.c([-0.25, 0.09, 0.02], [-0.375, 0.026, 0], 0.062, 0.014, 0.025),
        S.c([0.29, 0.24, 0.02], [0.472, 0.288, 0], 0.07, 0.014, 0.025),
        S.c([0.28, 0.15, 0.02], [0.415, 0.124, 0], 0.06, 0.014, 0.025),
      ],
    },
  };
  const smooth = M.smooth;
  // The trunk is large and plain, so it gets by with fewer corners than the head.
  const COARSE = { head: 1, trunk: 1.5, feet: 1.1, tail: 1.15 },
    REACH = 0.12, // past this a part does not know its neighbours any more
    DEEP = -0.05; // as far inside a neighbour as this, it is never seen
  // Position 3 · normal 3 (its length is how open to the light it is) · ear, tail · seam. One closed shape after the other.
  function bodyParts(kind, voxel) {
    const parts = Object.entries(BODY[kind]).map(([name, shapes]) => ({ name, ...K.Sculpt.build(shapes, { voxel: voxel * COARSE[name], ao: [0.05, 5, 0.9] }) }));
    return parts.map(part => {
      const { p, n, idx } = part.geometry,
        others = parts.filter(o => o !== part),
        V = [],
        I = [];
      for (let v = 0; v < p.length; v += 3) {
        const x = p[v],
          y = p[v + 1],
          z = p[v + 2];
        let near = REACH;
        for (const o of others) near = Math.min(near, o.sample(x, y, z));
        const shade = 0.55 + 0.45 * smooth(0, REACH, near);
        const ear = kind === 'whole' ? (part.name === 'head' ? smooth(1.5, 1.9, y) : 0) : smooth(0.46, 0.7, y),
          tail = part.name === 'tail' ? smooth(-0.22, -0.62, x) + smooth(0.4, 0.62, y) * 0.5 : 0;
        V.push(x, y, z, n[v] * shade, n[v + 1] * shade, n[v + 2] * shade, x < 0 ? -ear : ear, tail, Math.max(near, DEEP));
      }
      for (let t = 0; t < idx.length; t += 3) I.push(...outward(p, n, idx[t], idx[t + 1], idx[t + 2]));
      return { v: V, i: I };
    });
  }
  // the corners of a triangle in the order that shows its outside
  function outward(p, n, a, b, c) {
    const d = (i, k) => p[i * 3 + k],
      u = [d(b, 0) - d(a, 0), d(b, 1) - d(a, 1), d(b, 2) - d(a, 2)],
      w = [d(c, 0) - d(a, 0), d(c, 1) - d(a, 1), d(c, 2) - d(a, 2)],
      x = M.cross(u, w);
    let s = 0;
    for (let k = 0; k < 3; k++) s += x[k] * (n[a * 3 + k] + n[b * 3 + k] + n[c * 3 + k]);
    return s < 0 ? [a, c, b] : [a, b, c];
  }
  /* The same shape with fewer triangles. Corners are drawn into a neighbour one after another, always the one that is missed
   * least (the sum of squared distances to the faces it stood on), so ears and tufts keep their points while flat stretches empty. */
  function thin({ v, i }, want) {
    const n = v.length / 9,
      tri = i.slice(),
      dead = new Uint8Array(tri.length / 3),
      Q = new Float64Array(n * 10),
      faces = Array.from({ length: n }, () => []),
      gone = new Uint8Array(n),
      stamp = new Uint32Array(n);
    const plane = t => {
      const [a, b, c] = [tri[t * 3] * 9, tri[t * 3 + 1] * 9, tri[t * 3 + 2] * 9],
        ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2],
        wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2],
        x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx,
        l = Math.hypot(x, y, z) || 1e-12;
      return [x / l, y / l, z / l, -(x * v[a] + y * v[a + 1] + z * v[a + 2]) / l, l];
    };
    let left = tri.length / 3;
    const area = new Float64Array(n);
    for (let t = 0; t < left; t++) {
      const [x, y, z, d, w] = plane(t),
        q = [x * x, x * y, x * z, x * d, y * y, y * z, y * d, z * z, z * d, d * d];
      for (let k = 0; k < 3; k++) {
        const o = tri[t * 3 + k];
        faces[o].push(t);
        area[o] += w;
        for (let j = 0; j < 10; j++) Q[o * 10 + j] += q[j] * w;
      }
    }
    const cost = (a, b) => {
      const x = v[b * 9], y = v[b * 9 + 1], z = v[b * 9 + 2],
        q = j => Q[a * 10 + j] + Q[b * 10 + j],
        e = q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9);
      // where parts meet, the corners that say so are kept as well
      const seam = v[a * 9 + 8] - v[b * 9 + 8];
      return Math.max(0, e) + seam * seam * area[a] * 0.12 + 1e-7 * Math.hypot(x - v[a * 9], y - v[a * 9 + 1], z - v[a * 9 + 2]);
    };
    // a heap of [cost, from, to, stamps]; entries that have gone out of date are thrown away when they come up
    const heap = [];
    const up = e => {
      let k = heap.push(e) - 1;
      while (k && heap[(k - 1) >> 1][0] > e[0]) (heap[k] = heap[(k - 1) >> 1]), (k = (k - 1) >> 1);
      heap[k] = e;
    };
    const down = () => {
      const top = heap[0],
        e = heap.pop();
      if (!heap.length) return top;
      let k = 0;
      for (;;) {
        let c = k * 2 + 1;
        if (c >= heap.length) break;
        if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
        if (heap[c][0] >= e[0]) break;
        heap[k] = heap[c];
        k = c;
      }
      heap[k] = e;
      return top;
    };
    const offer = a => {
      const seen = new Set();
      for (const t of faces[a]) if (!dead[t]) for (let k = 0; k < 3; k++) seen.add(tri[t * 3 + k]);
      seen.delete(a);
      for (const b of seen) {
        up([cost(a, b), a, b, stamp[a], stamp[b]]);
        up([cost(b, a), b, a, stamp[b], stamp[a]]);
      }
    };
    for (let a = 0; a < n; a++) if (faces[a].length) offer(a);
    while (left > want && heap.length) {
      const [, a, b, sa, sb] = down();
      if (gone[a] || gone[b] || stamp[a] !== sa || stamp[b] !== sb) continue;
      // not if a face would turn over
      let bad = false;
      for (const t of faces[a]) {
        if (dead[t]) continue;
        const c = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]];
        if (c.includes(b)) continue;
        const was = plane(t);
        for (let k = 0; k < 3; k++) if (c[k] === a) tri[t * 3 + k] = b;
        const now = plane(t);
        for (let k = 0; k < 3; k++) tri[t * 3 + k] = c[k];
        if (was[0] * now[0] + was[1] * now[1] + was[2] * now[2] < 0.25) {
          bad = true;
          break;
        }
      }
      if (bad) continue;
      for (const t of faces[a]) {
        if (dead[t]) continue;
        let has = false;
        for (let k = 0; k < 3; k++) if (tri[t * 3 + k] === b) has = true;
        if (has) {
          dead[t] = 1;
          left--;
          continue;
        }
        for (let k = 0; k < 3; k++) if (tri[t * 3 + k] === a) tri[t * 3 + k] = b;
        faces[b].push(t);
      }
      for (let j = 0; j < 10; j++) Q[b * 10 + j] += Q[a * 10 + j];
      area[b] += area[a];
      gone[a] = 1;
      stamp[b]++;
      offer(b);
    }
    const at = new Int32Array(n).fill(-1),
      V = [],
      I = [];
    for (let t = 0; t < dead.length; t++)
      if (!dead[t])
        for (let k = 0; k < 3; k++) {
          const o = tri[t * 3 + k];
          if (at[o] < 0) {
            at[o] = V.length / 9;
            for (let j = 0; j < 9; j++) V.push(v[o * 9 + j]);
          }
          I.push(at[o]);
        }
    return { v: V, i: I };
  }
  const packed = list => {
    const V = [],
      I = [];
    for (const m of list) {
      const base = V.length / 9;
      for (const x of m.v) V.push(x);
      for (let t = 0; t < m.i.length; t += 3) {
        const c = m.i.slice(t, t + 3);
        if (c.every(k => m.v[k * 9 + 8] <= DEEP)) continue;
        I.push(...c.map(k => base + k));
      }
    }
    return { v: new Float32Array(V), i: new Uint16Array(I), triangles: I.length / 3 };
  };
  // one body in several finenesses: how many triangles each may have in all
  function bodyMeshes(kind, voxel, wants) {
    let parts = bodyParts(kind, voxel);
    const whole = parts.reduce((s, m) => s + m.i.length / 3, 0);
    // the head is what is looked at: it keeps more than its share
    const share = parts.map((m, k) => (m.i.length / 3 / whole) * (k ? 0.8 : 1)),
      sum = share.reduce((a, b) => a + b);
    return wants.map(want => {
      parts = parts.map((m, k) => thin(m, Math.max(40, (want * share[k]) / sum)));
      return packed(parts);
    });
  }

  /* ---------- the hand ----------
   * A padded glove: +z is where the fingers point, +y its back, so the palm looks down. It is a right hand; to whoever it
   * belongs to, looking along the fingers, the thumb is on the left, which is +x here. */
  function plain(shapes, voxel, want) {
    const g = K.Sculpt.build(shapes, { voxel, ao: [0.05, 5, 0.9] }).geometry,
      V = [],
      I = [],
      { p, n, idx } = g;
    for (let v = 0; v < p.length; v += 3) V.push(p[v], p[v + 1], p[v + 2], n[v], n[v + 1], n[v + 2], 0, 0, 9);
    for (let t = 0; t < idx.length; t += 3) I.push(...outward(p, n, idx[t], idx[t + 1], idx[t + 2]));
    return packed([thin({ v: V, i: I }, want)]);
  }
  function handMesh() {
    const finger = (x, len, r, spread) => [
      S.c([x, 0.01, 0.2], [x + spread * 0.5, 0.005, 0.2 + len * 0.55], r, r * 0.98, 0.05),
      S.c([x + spread * 0.5, 0.005, 0.2 + len * 0.55], [x + spread, -0.075, 0.2 + len], r * 0.98, r * 0.9, 0.03),
    ];
    const glove = plain(
      [
        S.b([0, 0, 0.02], [0.3, 0.14, 0.29], 0.13, 0.1),
        S.e([0, 0.05, 0], [0.25, 0.13, 0.27], 0.1),
        S.e([0, -0.02, -0.26], [0.23, 0.15, 0.16], 0.12),
        ...finger(0.222, 0.4, 0.092, 0.035),
        ...finger(0.076, 0.47, 0.096, 0.01),
        ...finger(-0.074, 0.44, 0.094, -0.012),
        ...finger(-0.214, 0.33, 0.084, -0.035),
        S.c([0.2, -0.03, -0.12], [0.39, -0.055, 0.06], 0.115, 0.1, 0.1),
        S.c([0.39, -0.055, 0.06], [0.455, -0.07, 0.24], 0.1, 0.084, 0.04),
      ],
      0.036,
      1900,
    );
    const cuff = plain([S.c([0, 0, -0.37], [0, 0, -0.47], 0.235, 0.255, 0.05), S.e([0, 0, -0.36], [0.27, 0.23, 0.07], 0.04)], 0.045, 420);
    // a tube one long and one across at each end, to be stretched
    const V = [],
      I = [],
      N = 14;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU,
        x = Math.sin(a),
        y = Math.cos(a);
      V.push(x, y, 0, x, y, 0, 0, 0, 9, x, y, 1, x, y, 0, 0, 0, 9);
      if (i < N) {
        const o = i * 2;
        I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
      }
    }
    for (const z of [0, 1]) {
      const o = V.length / 9;
      V.push(0, 0, z, 0, 0, z ? 1 : -1, 0, 0, 9);
      for (let i = 0; i <= N; i++) V.push(Math.sin((i / N) * TAU), Math.cos((i / N) * TAU), z, 0, 0, z ? 1 : -1, 0, 0, 9);
      for (let i = 0; i < N; i++) z ? I.push(o, o + 2 + i, o + 1 + i) : I.push(o, o + 1 + i, o + 2 + i);
    }
    return { glove, cuff, tube: { v: new Float32Array(V), i: new Uint16Array(I), triangles: I.length / 3 } };
  }

  const R = 96, // metres from the middle of this world to its ground
    WAVE = 16; // metres a second that joy travels

  /* ---------- how it is drawn ----------
   * This world brings its own small shaders. Colours are written as they should look on the screen: `show` undoes the curve
   * that the finished picture goes through. */
  const COMMON = `#version 300 es
precision highp float;precision highp sampler2D;
uniform mat4 uView,uVP;uniform vec3 uEye,uSun;uniform float uTime,uPx,uGrain,uExpose;
`,
    PAINT = `
const vec3 INK=vec3(.075,.06,.09),PINK=vec3(1.,.455,.485);
vec3 show(vec3 c){return -log(1.-clamp(c,0.,.962))/uExpose;}
// where the surface turns away so sharply that a line cannot be told from no line, there is none
float edge(float d){float w=max(fwidth(d)*.75,1e-4);return smoothstep(-w,w,d)*(1.-smoothstep(.35,.8,w));}
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.55+noise(p*2.03)*.28+noise(p*4.1)*.17;}
`,
    // the colour of the ground at a point of the ball
    GROUNDS = `uniform vec3 uGround[5];
vec3 ground(vec3 p,vec3 n,float far){
 vec3 q=p*.021;
 float a=fbm(q+vec3(3.1,0.,7.)),b=fbm(q*1.1+vec3(11.,5.,1.)),d=noise(p*.32);
 vec3 c=mix(uGround[0],uGround[1],smoothstep(.44,.56,a+(d-.5)*.07));
 c=mix(c,uGround[2],smoothstep(.55,.62,b+(d-.5)*.07));
 c=mix(c,uGround[3],1.-smoothstep(.33,.4,b+(d-.5)*.07));
 float lit=smoothstep(-.3,.55,dot(n,uSun));
 c*=mix(uGround[4],vec3(1.),lit);
 // short strokes of the same brush, here and there
 c*=.965+.05*noise(p*1.7);
 if(far>60.)return c;
 // laid on with the side of a crayon
 float wax=noise(p*vec3(7.,6.,1.1)+3.)*.6+noise(p*vec3(1.3,8.,6.)+9.)*.4;
 return mix(c,c*c*.9+c*.22,smoothstep(.5,.72,wax)*.34*(1.-smoothstep(12.,60.,far)));}
`,
    // what a cat does when nobody is near: a hop or two, then sits. The script knows the same formula.
    HOP = `
vec2 idle(float s,float t){float T=1.5+fract(s*7.13)*2.6,c=t/T+s*17.,k=floor(c),f=fract(c)*T;
 if(f>.84||fract(k*.618+s*3.7)>.46)return vec2(0.,0.);
 float h=fract(f/.42),up=4.*h*(1.-h);return vec2(up*(.16+fract(s*3.3)*.2),.13*(1.-smoothstep(0.,.3,min(h,1.-h)))-.1*up);}
`;
  const SHADERS = {
    /* a modelled body: a cat, or the hand */
    body: [
      COMMON +
        `layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNrm;layout(location=2) in vec3 aRig;
layout(location=3) in vec4 iAt;layout(location=4) in vec4 iUp;layout(location=5) in vec4 iFwd;layout(location=6) in vec4 iMood;layout(location=7) in vec4 iHead;
uniform float uLine,uKind;uniform vec4 uPaw[4];
out vec3 vRest,vRestN,vW,vN;out float vAO,vSeam;flat out vec4 vMood;flat out vec3 vSoil;flat out float vTag;
mat3 turn(vec3 a){vec3 c=cos(a),s=sin(a);
 return mat3(c.y,0.,-s.y, 0.,1.,0., s.y,0.,c.y)*mat3(1.,0.,0., 0.,c.x,s.x, 0.,-s.x,c.x)*mat3(c.z,s.z,0., -s.z,c.z,0., 0.,0.,1.);}
void main(){
 float t=uTime,seed=iUp.w,ao=length(aNrm);vec3 n=aNrm/max(ao,1e-4),p=aPos;
 // Whose body this is and how thick its line, for the finished picture: where two bodies pass into one another there is no
 // outline to see, and the last pass draws the line between them.
 vTag=(floor(clamp(.034*iAt.w*uPx/length((uView*vec4(iAt.xyz,1.)).xyz-uEye)-.5,0.,7.))*32.+(uKind>1.5?seed:1.+floor(fract(seed*7.31)*26.99)))/255.;
 vRest=p;vRestN=n;vAO=ao;vSeam=aRig.z;vMood=iMood;
 vSoil=vec3(mod(iFwd.w,256.),mod(floor(iFwd.w/256.),256.),floor(iFwd.w/65536.))/255.;
 if(uKind<1.5){
  float ear=abs(aRig.x),side=aRig.x<0.?-1.:1.;
  float tw=smoothstep(.94,1.,sin(t*.8+seed*44.+side*.9))*sin(t*42.);
  p.x+=side*ear*ear*.05*tw;
  // ears lie back when it is pleased
  float back=iMood.y*ear*ear;p.x+=side*back*.055;p.y-=back*.05;p.z-=back*.07;
  float wag=sin(t*(2.+fract(seed*9.)*2.4)+seed*40.)*aRig.y;
  p.x+=wag*(.05+.05*iMood.y);p.y+=wag*wag*.03;
  p.xz*=1.+.013*sin(t*2.1+seed*30.);
  // a whole cat turns its head, one that is only a face leans back
  float hw=uKind>.5?1.:smoothstep(.8,1.02,p.y);
  vec3 piv=vec3(0.,uKind>.5?.16:.92,0.);mat3 r=turn(iHead.xyz*hw);
  p=piv+r*(p-piv);n=r*n;
  float q=iMood.x,wide=1.+q*(uKind>.5?.5:mix(.75,.22,smoothstep(.5,1.,p.y)))+max(0.,q-.2)*1.3*(1.-smoothstep(.1,uKind>.5?.5:.9,p.y));
  // pressed, the trunk gives way before the head does
  float ky=uKind>.5?1.-q:p.y<.92?1.-q*1.45:1.-q*.55;
  p.y=uKind>.5||p.y<.92?p.y*ky:.92*(1.-q*1.45)+(p.y-.92)*ky;
  p.xz*=wide;n=normalize(n*vec3(1./wide,1./max(.2,ky),1./wide));
  p.x+=iHead.w*p.y*p.y*.3;
 }else{float f=max(0.,p.z-.2);p.y-=f*f*iHead.x;p*=iMood.xyz;n=normalize(n/iMood.xyz);}
 vec3 U=iUp.xyz,F=iFwd.xyz,R=cross(U,F);
 vec3 w=(uView*vec4(iAt.xyz+(R*p.x+U*p.y+F*p.z)*iAt.w,1.)).xyz;
 vec3 wn=normalize(mat3(uView)*(R*n.x+U*n.y+F*n.z));
 // the hand presses fur and ears down
 if(uKind<1.5)for(int i=0;i<4;i++){vec3 d=w-uPaw[i].xyz;float l=length(d);if(l<uPaw[i].w)w=uPaw[i].xyz+d/max(l,1e-3)*uPaw[i].w;}
 vW=w;vN=wn;
 if(uLine>0.)w+=wn*max((uKind>1.5?.036:.034)*iAt.w,uLine*uGrain*length(w-uEye)/uPx);
 gl_Position=uVP*vec4(w,1.);
 // The outline is laid a little deeper than it is, so that it does not break through in hollows: beside an ear, under a tuft.
 // Less so at the feet, or the ground would cover it.
 if(uLine>0.){vec4 q=uVP*vec4(w+normalize(w-uEye)*(uKind>1.5?.025:mix(.012,.1,smoothstep(.06,.5,aPos.y)))*iAt.w,1.);gl_Position.z=q.z/q.w*gl_Position.w;}}`,
      COMMON +
        PAINT +
        `in vec3 vRest,vRestN,vW,vN;in float vAO,vSeam;flat in vec4 vMood;flat in vec3 vSoil;flat in float vTag;out vec4 o;
uniform sampler2D uArt;uniform float uLine,uKind;uniform vec3 uTint;
void main(){
 if(uLine>0.){o=vec4(show(INK),1.);return;}
 vec3 N=normalize(vN);float nl=dot(N,uSun),lit=smoothstep(-.42,.4,nl),ao=clamp(vAO,0.,1.);
 vec3 paper=uKind>1.5?uTint:vec3(1.,.995,.985);
 vec3 dim=uKind>1.5?uTint*vec3(.62,.56,.74):vec3(.78,.80,.95);
 vec3 c=mix(dim,paper,lit*mix(.45,1.,smoothstep(.05,.7,ao)));
 // the ground's colour comes up from below
 c=mix(c,c*mix(vec3(1.),vSoil*1.25,.42),(1.-smoothstep(-.95,.1,N.y))*(uKind>1.5?.3:.8));
 float ink=0.;
 if(uKind<1.5){
  vec2 uv=uKind<.5?vec2(vRest.x+.8,1.97-vRest.y)*160.:vec2(256.,0.)+vec2(vRest.x+.5,1.1-vRest.y)*256.;
  vec4 a=texture(uArt,uv/vec2(512.,640.)),b=texture(uArt,(uv+vec2(0.,320.))/vec2(512.,640.));
  float front=smoothstep(.08,.24,vRestN.z),rear=smoothstep(.15,.35,-vRestN.z);
  float cheek=edge(b.r-.5+vMood.w*.13)*front;
  c=mix(c,c*PINK*(1.-.06*vMood.w),cheek);
  // open · glad · squeezed · asleep
  float f=vMood.z,d=mix(a.b,a.a,smoothstep(.25,.75,vMood.y));
  d=f>1.5?mix(d,b.b,smoothstep(.25,.75,f-1.)):mix(d,b.g,smoothstep(.25,.75,f));
  ink=max(edge(d-.5)*front,edge(b.a-.5)*rear);
 }
 // where one part of the body passes into another
 vec3 dx=dFdx(vW),dy=dFdy(vW);
 float g=length(vec2(dFdx(vSeam),dFdy(vSeam)))/max(1e-5,.5*(length(dx)+length(dy))),s=vSeam/clamp(g,.3,1.15),w=.5*(length(dx)+length(dy));
 ink=max(ink,(1.-smoothstep(.034-w,.034+w,s))*(1.-smoothstep(.07,.15,w)));
 o=vec4(show(mix(c,INK,ink)),vTag);}`,
    ],
    /* a cat far off: the drawing itself, standing up and turned to whoever looks */
    card: [
      COMMON +
        HOP +
        `layout(location=0) in vec2 aQuad;layout(location=1) in vec4 iAt;layout(location=2) in vec4 iB;
uniform float uLift,uLie;uniform vec4 uFacing,uRipple;out vec2 vUV;flat out vec4 vB;out float vH;flat out float vTex;
void main(){vB=iB;vUV=vec2(0.);vH=0.;vTex=1.;
 vec3 up=normalize(iAt.xyz);
 // round the back of the ball, or drawn as a body instead
 if(iAt.w<=0.||dot(up,uFacing.xyz)<uFacing.w){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 h=iB.z>-8.?vec2(0.,iB.z):idle(iB.x,uTime);
 if(uRipple.w>0.&&iB.z<-8.){float t=(uRipple.w-${R}.*acos(clamp(dot(up,uRipple.xyz),-1.,1.)))/${WAVE}./.68;if(t>0.&&t<1.)h=vec2(max(h.x,4.*t*(1.-t)*(.9+.6*fract(iB.x*5.1))),-.1);}
 bool f=iB.y>.5;float S=f?256.:160.,k=length(uView[1].xyz)*iAt.w;
 vec2 box=f?vec2(.5,.86):vec2(.8,2.);
 vec3 w=(uView*vec4(iAt.xyz+up*(h.x*uLift-.03)*iAt.w,1.)).xyz;up=normalize(mat3(uView)*up);
 vec3 to=normalize(uEye-w-up*k*.8),side=normalize(cross(up,to)+vec3(1e-5,0.,0.));
 vec3 stand=normalize(mix(up,cross(to,side),uLie));
 vec2 q=vec2(aQuad.x*box.x,aQuad.y*box.y);
 vUV=f?vec2(256.+(q.x+.5)*256.,(1.1-q.y)*256.):vec2((q.x+.8)*160.,(1.97-q.y)*160.);
 vH=aQuad.y;
 float sway=sin(uTime*1.9+iB.x*50.)*.05;
 w+=(side*(q.x*(1.+h.y*.5)+sway*q.y)+stand*q.y*(1.-h.y))*k;
 gl_Position=uVP*vec4(w,1.);vTex=S*length(w-uEye)/(uPx*k);}`,
      COMMON +
        PAINT +
        `in vec2 vUV;flat in vec4 vB;in float vH;flat in float vTex;out vec4 o;uniform sampler2D uArt;uniform float uFade;uniform vec3 uSoil;
void main(){
 vec4 a=texture(uArt,vUV/vec2(512.,640.));
 // vTex: texels of the picture to one pixel of the screen. A line never gets thinner than a pixel and a bit, until the cat is
 // so small that it would be all line: from there on the ink pales, and a crowd far off is white.
 float tex=vTex*uGrain,pale=1.-smoothstep(5.,38.,tex*(vB.y>.5?.625:1.))*.9,fat=clamp(tex*.72-4.2,0.,vB.y>.5?3.6:8.)/32.,soft=min(vTex/32.*.7,.5);
 float body=a.r-.5,line=a.g-.5+fat;
 if(max(body,line)<0.)discard;
 vec3 c=mix(vec3(.80,.83,.96),vec3(1.,.995,.985),smoothstep(.0,.55,vH));
 c=mix(c,c*mix(vec3(1.),uSoil*1.3,.5),1.-smoothstep(0.,.2,vH));
 float blush=texture(uArt,(vUV+vec2(0.,320.))/vec2(512.,640.)).r-.5;
 c=mix(c,PINK,smoothstep(-soft,soft,blush+fat*.3)*mix(.35,1.,pale));
 float face=mix(a.b,a.a,vB.w)-.5+fat*.55;
 float ink=max(smoothstep(-soft,soft,line),smoothstep(-soft,soft,face))*pale;
 o=vec4(show(mix(c,INK,ink)),uFade);}`,
    ],
    land: [
      COMMON +
        `layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNrm;uniform float uLine;out vec3 vP,vN,vW;
void main(){vP=aPos;vec3 w=(uView*vec4(aPos,1.)).xyz;vN=mat3(uView)*aNrm;if(uLine>0.)w+=normalize(mat3(uView)*aPos)*max(.12*length(uView[1].xyz),uLine*uGrain*length(w-uEye)/uPx);vW=w;gl_Position=uVP*vec4(w,1.);}`,
      COMMON +
        PAINT +
        GROUNDS +
        `in vec3 vP,vN,vW;out vec4 o;uniform float uLine,uFade;
void main(){o=vec4(show(uLine>0.?INK:ground(vP,normalize(vN),length(vW-uEye))),uFade);}`,
    ],
    /* The same ground from the bridge of the ship. What is on it is too small to be made out: white specks, a few to every
     * finger's breadth however near the ship comes, and none of them ever still. */
    swarm: [
      COMMON +
        `layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNrm;uniform float uLine;out vec3 vP,vN,vW;
void main(){vP=aPos;vec3 w=(uView*vec4(aPos,1.)).xyz;vN=mat3(uView)*aNrm;if(uLine>0.)w+=normalize(mat3(uView)*aPos)*uLine*uGrain*length(w-uEye)/uPx;vW=w;gl_Position=uVP*vec4(w,1.);}`,
      COMMON +
        PAINT +
        GROUNDS +
        `in vec3 vP,vN,vW;out vec4 o;uniform float uLine,uFade,uSize;uniform mat3 uDrift[4];
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
// The ball is laid out in rows of squares, one speck to a square. x: how far this pixel is from the speck of its square; y: how large that is.
vec2 speck(int i,vec3 n,float lod,vec3 ray,float crowd){
 float k=floor(lod),f=lod-k,F=exp2(k);
 vec3 d=uDrift[i]*n,a=abs(d);
 int w=a.x>=a.y&&a.x>=a.z?0:a.y>=a.z?1:2;
 float m=w==0?d.x:w==1?d.y:d.z;vec2 q=(w==0?d.yz:w==1?d.zx:d.xy)/abs(m);
 vec2 g=(atan(q)*.63661977+.5)*F;int key=i*256+int(k)*6+w*2+(m<0.?1:0);
 float row=floor(g.y),slip=float(pcg(uvec3(uint(int(row)),uint(key),7u)).x>>8u)/16777216.;
 vec2 c=vec2(floor(g.x+slip),row);
 uvec3 b=pcg(uvec3(uint(int(c.x)),uint(int(c.y)),uint(key)));
 vec3 r=vec3(b>>8u)/16777216.;c.x-=slip;
 if(float((b.x^b.y)&255u)>255.*crowd)return vec2(9.,0.);
 // it shifts about where it stands, now and then it leaps
 float t=uTime*(2.3+r.z*3.2)+r.x*60.;
 vec2 at=c+.5+(r.xy-.5)*.56+.12*vec2(sin(t)+.5*sin(t*2.7+r.y*9.),cos(t*1.13+r.z*20.)+.5*sin(t*2.1+r.x*7.));
 vec2 s=tan((at/F-.5)*1.57079633);float e=sign(m);
 vec3 u=normalize(w==0?vec3(e,s):w==1?vec3(s.y,e,s.x):vec3(s,e))*uDrift[i];
 float leap=max(0.,sin(uTime*(2.2+r.y*3.)+r.z*50.));
 return vec2(length(cross((uView*vec4(u*${R}.,1.)).xyz-uEye,ray)),(.8+.45*r.z+.35*leap*leap)*smoothstep(0.,.22,f)*(1.-smoothstep(.8,1.,f)));}
void main(){
 vec3 to=vW-uEye;float far=length(to);vec3 ray=to/far,N=normalize(vN),n=normalize(vP);
 float page=far*uGrain/uPx, // one pixel of the page, out there
  lod=log2(length(uView[1].xyz)*${R}.*1.5707963/(page*uSize*2.));
 vec3 c=uLine>0.?vec3(0.):ground(vP,N,1e3);
 // they stand thicker in some places than in others
 float crowd=.45+.55*smoothstep(.36,.5,noise(n*7.+40.)*.7+noise(n*17.+9.)*.3),white=0.,shade=0.,soft=.5/uGrain+.15;
 for(int i=0;i<4;i++){vec2 s=speck(i,n,lod+float(i)*.25,ray,crowd);s.x/=page;
  float r=s.y*uSize*.32;if(r<.05)continue;
  white=max(white,1.-smoothstep(r-soft,r+soft,s.x));shade=max(shade,exp(-max(0.,s.x-r)*.9)*min(1.,r));}
 if(uLine>0.&&white<.5)discard;
 // a ball no larger than a pea has no specks to show, it is only pale
 float calm=smoothstep(9.,34.,length(uView[1].xyz)*${R}./page);white=mix(.38,white,calm);shade=mix(.4,shade,calm);
 float lit=smoothstep(-.35,.5,dot(N,uSun));
 c=mix(c*(.88-.36*shade),mix(vec3(.60,.64,.86),vec3(1.),lit),white);
 o=vec4(show(c),uFade);}`,
    ],
    sky: [
      COMMON + `out vec2 vS;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vS=p*2.-1.;gl_Position=vec4(vS,1.,1.);}`,
      COMMON +
        PAINT +
        `in vec2 vS;out vec4 o;uniform mat4 uTurn;uniform vec2 uLens;uniform vec3 uSky[3];
void main(){vec3 r=normalize((uTurn*vec4(vS.x*uLens.x*uLens.y,vS.y*uLens.y,-1.,0.)).xyz);
 vec3 c=mix(uSky[1],uSky[0],smoothstep(-.35,.75,r.y));
 float n=fbm(r*vec3(2.3,4.4,2.3)+vec3(uTime*.004,0.,2.)),m=fbm(r*vec3(2.3,4.4,2.3)+uSun*.14+vec3(uTime*.004,0.,2.));
 float puff=smoothstep(.548,.566,n);
 c=mix(c,mix(uSky[2]*vec3(.84,.9,.985),uSky[2],smoothstep(-.012,.012,n-m+.03)*.75+.25*smoothstep(.56,.64,n)),puff);
 o=vec4(show(c),1.);}`,
    ],
    /* flat things: the soft shade under a cat, and the hearts */
    flat: [
      COMMON +
        `layout(location=0) in vec2 aQuad;layout(location=1) in vec4 iAt;layout(location=2) in vec4 iB;out vec2 vQ;flat out vec4 vB;
void main(){vQ=aQuad;vB=iB;vec3 w=(uView*vec4(iAt.xyz,1.)).xyz,up=normalize(mat3(uView)*iAt.xyz);
 if(iB.x<.5){vec3 s=normalize(cross(up,vec3(0.,0.,1.))+vec3(1e-4,0.,0.)),f=cross(s,up);w+=(s*aQuad.x+f*aQuad.y)*iAt.w+up*.04;gl_Position=uVP*vec4(w,1.);gl_Position.z-=.0004*gl_Position.w;}
 else{vec3 to=normalize(uEye-w),s=normalize(cross(up,to)),v=cross(to,s);float c=cos(iB.z),n=sin(iB.z);vec2 q=mat2(c,n,-n,c)*aQuad;w+=(s*q.x+v*q.y)*iAt.w;gl_Position=uVP*vec4(w,1.);}}`,
      COMMON +
        PAINT +
        `in vec2 vQ;flat in vec4 vB;out vec4 o;uniform vec3 uSoil;
float heart(vec2 p){p.x=abs(p.x);p.y=p.y*1.02+.42;if(p.y+p.x>1.)return sqrt(dot(p-vec2(.25,.75),p-vec2(.25,.75)))-.3536;return sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
void main(){
 if(vB.x<.5){float r=length(vQ);o=vec4(show(uSoil*vec3(.42,.38,.55)),vB.y*(1.-smoothstep(.25,1.,r)));return;}
 float d=heart(vQ*.92),e=.7*fwidth(d);if(d>.1+e)discard;
 vec3 c=mix(mix(PINK,vec3(1.,.72,.74),smoothstep(.12,.0,length(vQ-vec2(-.3,.32)))),INK,smoothstep(-.1-e,-.1+e,d+.045));
 o=vec4(show(c),vB.y*(1.-smoothstep(.1-e,.1+e,d)));}`,
    ],
  };

  // The two kinds, near, middling and a little way off. Made the first time they are wanted, then kept.
  let models = null;
  const model = () => (models ||= {
    whole: bodyMeshes('whole', 0.044, [2600, 1000, 430]),
    face: bodyMeshes('face', 0.03, [1300, 420, 170]),
    hand: handMesh(),
  });
  let art = null;
  const BODY_FLOATS = 20,
    CARD_FLOATS = 8;
  /* Holds this world's programs, shapes and instance buffers. After the GPU has been taken away and given back, everything is
   * made again from what is kept here in plain arrays. */
  class Easel {
    constructor(engine) {
      this.engine = engine;
      this.gl = engine.gl;
      this.gen = -1;
      this.ok = false;
    }
    static of(engine) {
      return (engine.easel ||= new Easel(engine));
    }
    order() {
      const gl = this.gl;
      this.gen = this.engine.gen;
      this.ok = false;
      this.prog = {};
      this.at = {};
      for (const name in SHADERS) {
        const p = gl.createProgram();
        SHADERS[name].forEach((src, i) => {
          const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
          gl.shaderSource(s, src);
          gl.compileShader(s);
          gl.attachShader(p, s);
        });
        gl.linkProgram(p);
        this.prog[name] = p;
      }
      gl.flush();
      this.compiler = gl.getExtension('KHR_parallel_shader_compile');
      this.sets = new Map();
      this.tex = null;
    }
    // True once everything can be drawn. Unless told to wait, it never makes the page wait for the GPU's compiler.
    ready(wait = false) {
      const gl = this.gl;
      if (gl.isContextLost()) return false;
      if (this.gen !== this.engine.gen) this.order();
      if (this.ok) return true;
      if (!wait && this.compiler && !Object.values(this.prog).every(p => gl.getProgramParameter(p, this.compiler.COMPLETION_STATUS_KHR))) return false;
      for (const name in this.prog) {
        const p = this.prog[name];
        if (gl.getProgramParameter(p, gl.LINK_STATUS)) continue;
        if (gl.isContextLost()) return false;
        const logs = (gl.getAttachedShaders(p) || []).map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p);
        throw new Error('PURR ' + name + ': ' + logs);
      }
      this.tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ART.w, ART.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, (art ||= drawArt()));
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.activeTexture(gl.TEXTURE0);
      return (this.ok = true);
    }
    u(name) {
      const key = this.now + '.' + name;
      let l = this.at[key];
      if (l === undefined) l = this.at[key] = this.gl.getUniformLocation(this.prog[this.now], name);
      return l;
    }
    /* view: { m  the ball's own axes → the scene's · sun · expose  how the finished picture is exposed · soil } */
    begin(view, time) {
      const e = this.engine,
        c = e.camera;
      this.view = view;
      this.time = time;
      this.px = e.canvas.height / 2 / Math.tan((c.fov * PI) / 360);
      this.grain = e.canvas.height / Math.max(1, innerHeight); // of the screen's pixels to one of the page's
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.activeTexture(gl.TEXTURE0);
    }
    use(name) {
      const gl = this.gl,
        v = this.view,
        e = this.engine;
      this.now = name;
      gl.useProgram(this.prog[name]);
      gl.uniformMatrix4fv(this.u('uView'), false, v.m);
      gl.uniformMatrix4fv(this.u('uVP'), false, e.vp);
      gl.uniform3fv(this.u('uEye'), e.camera.p);
      gl.uniform3fv(this.u('uSun'), v.sun);
      gl.uniform1f(this.u('uTime'), this.time);
      gl.uniform1f(this.u('uPx'), this.px);
      gl.uniform1f(this.u('uGrain'), this.grain);
      gl.uniform1f(this.u('uExpose'), v.expose);
      if (this.u('uSoil')) gl.uniform3fv(this.u('uSoil'), v.soil);
      if (this.u('uArt')) gl.uniform1i(this.u('uArt'), 1);
    }
    // A shape with room for instances. `floats` numbers to an instance, in fours. key: whose it is.
    set(key, make) {
      let s = this.sets.get(key);
      if (s) return s;
      const gl = this.gl,
        { v, stride, sizes, i, floats } = make();
      s = { vao: gl.createVertexArray(), n: i ? i.length : v.length / stride, inst: gl.createBuffer(), floats, room: 0, indexed: !!i };
      gl.bindVertexArray(s.vao);
      const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      let at = 0,
        loc = 0;
      for (const n of sizes) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc++, n, gl.FLOAT, false, stride * 4, at * 4);
        at += n;
      }
      if (i) {
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW);
      }
      if (floats) {
        gl.bindBuffer(gl.ARRAY_BUFFER, s.inst);
        for (let k = 0; k < floats / 4; k++) {
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, floats * 4, k * 16);
          gl.vertexAttribDivisor(loc++, 1);
        }
      }
      gl.bindVertexArray(null);
      this.sets.set(key, s);
      return s;
    }
    mesh(key, m, floats = BODY_FLOATS) {
      return this.set(key, () => ({ v: m.v, stride: 9, sizes: [3, 3, 3], i: m.i, floats }));
    }
    quads(key, box = [-1, 0, 1, 1]) {
      const [a, b, c, d] = box;
      return this.set(key, () => ({ v: new Float32Array([a, b, c, b, a, d, a, d, c, b, c, d]), stride: 2, sizes: [2], i: null, floats: CARD_FLOATS }));
    }
    fill(s, data, count) {
      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, s.inst);
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * s.floats), gl.DYNAMIC_DRAW);
    }
    draw(s, count = 1) {
      const gl = this.gl;
      gl.bindVertexArray(s.vao);
      if (s.indexed) {
        if (s.floats) gl.drawElementsInstanced(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0, count);
        else gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0);
      } else gl.drawArraysInstanced(gl.TRIANGLES, 0, s.n, count);
      this.engine.drawCalls++;
      this.engine.triangles += (s.n / 3) * count;
    }
    // list: [{ set, count, kind }]. The bodies, then the same bodies a little swollen and seen from inside: their outline.
    bodies(list, paws, line = 1.5) {
      const gl = this.gl;
      this.use('body');
      gl.uniform4fv(this.u('uPaw'), paws);
      gl.enable(gl.CULL_FACE);
      for (const pass of [0, 1]) {
        gl.cullFace(pass ? gl.FRONT : gl.BACK);
        gl.uniform1f(this.u('uLine'), pass ? line : 0);
        for (const b of list) {
          if (!b.count) continue;
          gl.uniform1f(this.u('uKind'), b.kind);
          if (b.tint) gl.uniform3fv(this.u('uTint'), b.tint);
          this.draw(b.set, b.count);
        }
      }
      gl.disable(gl.CULL_FACE);
    }
    end() {
      const gl = this.gl;
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.depthMask(true);
      gl.useProgram(this.engine.main);
    }
  }

  /* ---------- the ground: a ball small enough to walk round ---------- */
  const STEP = 40; // cells along the edge of each of the cube's faces that the ball is blown up from
  const AXES = [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
  ];
  // low soft swells, the same from every side
  const swell = n =>
    1.5 * Math.sin(3.3 * n[0] + 1.1) * Math.cos(2.9 * n[2] + 0.4) + 1.1 * Math.sin(5.1 * n[1] + 2.2 * n[0]) + 0.7 * Math.sin(8.3 * n[2] - 5.7 * n[1] + 1.9) * Math.cos(6.9 * n[0]);
  let ground = null; // the ball's corners, the same for every visit
  function groundMesh() {
    if (ground) return ground;
    const W = STEP + 1,
      V = [],
      I = [],
      tables = [];
    for (let f = 0; f < 6; f++) {
      const [w, u, v] = AXES[f >> 1],
        sign = f % 2 ? -1 : 1,
        table = new Float64Array(W * W),
        base = V.length / 6;
      tables.push(table);
      for (let j = 0; j < W; j++)
        for (let i = 0; i < W; i++) {
          const d = [];
          d[w] = sign;
          d[u] = Math.tan(((2 * i) / STEP - 1) * (PI / 4));
          d[v] = Math.tan(((2 * j) / STEP - 1) * (PI / 4));
          const n = M.norm(d),
            r = R + swell(n);
          table[j * W + i] = r;
          const a = M.norm(M.cross(Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], n)),
            b = M.cross(n, a),
            e = 0.012,
            slope = t => (swell(M.norm(M.add(n, M.mul(t, e)))) - swell(M.norm(M.sub(n, M.mul(t, e))))) / (2 * e * R);
          V.push(...M.mul(n, r), ...M.norm(M.sub(n, M.add(M.mul(a, slope(a)), M.mul(b, slope(b))))));
          if (i < STEP && j < STEP) {
            const o = base + j * W + i;
            sign > 0 ? I.push(o, o + 1, o + W, o + 1, o + W + 1, o + W) : I.push(o, o + W, o + 1, o + 1, o + W, o + W + 1);
          }
        }
    }
    return (ground = { v: new Float32Array(V), i: new Uint16Array(I), tables });
  }
  // the height of the ground in a direction, read off the same corners that are drawn
  function groundAt(x, y, z) {
    const ax = Math.abs(x),
      ay = Math.abs(y),
      az = Math.abs(z),
      w = ax >= ay && ax >= az ? 0 : ay >= az ? 1 : 2,
      k = w === 0 ? ax : w === 1 ? ay : az,
      neg = (w === 0 ? x : w === 1 ? y : z) < 0,
      p = (w === 0 ? y : w === 1 ? z : x) / k,
      q = (w === 0 ? z : w === 1 ? x : y) / k,
      gx = Math.max(0, Math.min(STEP - 1e-6, ((Math.atan(p) / (PI / 4) + 1) * STEP) / 2)),
      gz = Math.max(0, Math.min(STEP - 1e-6, ((Math.atan(q) / (PI / 4) + 1) * STEP) / 2)),
      i = gx | 0,
      j = gz | 0,
      fx = gx - i,
      fz = gz - j,
      T = ground.tables[2 * w + (neg ? 1 : 0)],
      a = j * (STEP + 1) + i,
      b = a + STEP + 1;
    return (fx + fz <= 1 ? T[a] + (T[a + 1] - T[a]) * fx + (T[b] - T[a]) * fz : T[b + 1] + (T[b] - T[b + 1]) * (1 - fx) + (T[a + 1] - T[b + 1]) * (1 - fz)) - R;
  }
  // Flying over a ball and turning the view with it is what Eden's round ground does already. Made when it is first needed.
  let Ball = null;
  const newBall = surface => {
    Ball ||= class extends K.SurfaceGlobe {
      buildMesh() {
        groundMesh();
      }
      floor(n) {
        return groundAt(n[0], n[1], n[2]);
      }
    };
    return new Ball(surface, R, swell);
  };

  /* ---------- the cats ----------
   * All of them, all over the ball, in flat arrays. Those within a stone's throw of the ship think, hop, push and climb on one
   * another; the rest stand in a buffer that the GPU already has and are kept busy by the shader. */
  const CROWD = 62000, // places tried; the lawns between them stay thinner
    CELL = 1.25, // for finding neighbours
    HALF = 27,
    CELLS = Math.ceil((HALF * 2) / CELL),
    TILE_N = 20; // cells along a cube face, for finding who is near the ship at all
  const SIT = 0,
    PET = 1,
    MELT = 2,
    DOZE = 3;
  function hash2(x, y, z) {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440670441)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise3(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z),
      f = t => t * t * (3 - 2 * t),
      u = f(x - i), v = f(y - j), w = f(z - k),
      l = (a, b, t) => a + (b - a) * t,
      c = (a, b, d) => hash2(i + a, j + b, k + d);
    return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w);
  }
  // the same hop that the shader gives those far off, so nobody jumps when the ship comes near
  const frac = x => x - Math.floor(x);
  function idle(s, t) {
    const T = 1.5 + frac(s * 7.13) * 2.6,
      c = t / T + s * 17,
      k = Math.floor(c),
      f = (c - k) * T;
    if (f > 0.84 || frac(k * 0.618 + s * 3.7) > 0.46) return 0;
    const h = frac(f / 0.42);
    return 4 * h * (1 - h) * (0.16 + frac(s * 3.3) * 0.2);
  }
  const FIELDS = ['ux', 'uy', 'uz', 'g', 'h', 'vh', 'vx', 'vy', 'vz', 'fx', 'fy', 'fz', 'size', 'seed', 'tall', 'rad', 'sq', 'sv', 'glad', 'blush', 'pet', 'love', 't', 'la', 'lc', 'lx', 'lz', 'nod', 'cant', 'lean', 'soil'];
  class Herd {
    constructor(low = false) {
      groundMesh();
      this.setQuality(low);
      const rng = M.rand(20260223),
        at = [],
        gold = PI * (3 - Math.sqrt(5)),
        gap = Math.sqrt((4 * PI) / CROWD);
      for (let i = 0; i < CROWD; i++) {
        const y = 1 - (2 * (i + 0.5)) / CROWD,
          r = Math.sqrt(1 - y * y),
          a = i * gold,
          j = () => (rng() - 0.5) * gap * 0.9,
          n = M.norm([Math.cos(a) * r + j(), y + j(), Math.sin(a) * r + j()]),
          thick = noise3(n[0] * 7 + 40, n[1] * 7 + 40, n[2] * 7 + 40) * 0.7 + noise3(n[0] * 17 + 9, n[1] * 17 + 9, n[2] * 17 + 9) * 0.3;
        if (rng() > 0.34 + 0.66 * smooth(0.36, 0.5, thick)) continue;
        at.push(n);
      }
      const n = (this.n = at.length);
      for (const k of FIELDS) this[k] = new Float32Array(n);
      this.kind = new Uint8Array(n);
      this.mode = new Uint8Array(n);
      this.live = new Uint8Array(n);
      this.on = new Int32Array(n).fill(-1);
      this.cell = new Int32Array(n);
      this.next = new Int32Array(n);
      this.prev = new Int32Array(n);
      this.link = new Int32Array(n);
      this.grid = new Int32Array(CELLS * CELLS);
      this.head = new Int32Array(6 * TILE_N * TILE_N).fill(-1);
      this.cards = new Float32Array(n * CARD_FLOATS);
      this.tiles = new Uint8Array(this.head.length);
      this.cardsDirty = true;
      this.act = [];
      this.heard = []; // what there is to hear: [kind, cat, loudness]
      this.rng = rng;
      this.time = 0;
      this.ripple = null; // joy, going round
      for (let i = 0; i < n; i++) {
        const u = at[i],
          face = rng() < 0.27,
          big = rng();
        this.ux[i] = u[0];
        this.uy[i] = u[1];
        this.uz[i] = u[2];
        this.g[i] = groundAt(u[0], u[1], u[2]);
        this.kind[i] = face ? 1 : 0;
        this.seed[i] = rng();
        const s = (this.size[i] = big > 0.965 ? 1.2 + rng() * 0.25 : big < 0.13 ? 0.42 + rng() * 0.14 : face ? 0.8 + rng() * 0.5 : 0.64 + rng() * 0.42);
        this.tall[i] = (face ? 0.5 : 1.52) * s;
        this.rad[i] = (face ? 0.44 : 0.55) * s;
        this.enter(i, this.tileOf(u[0], u[1], u[2]));
      }
      this.centers = new Float32Array(this.head.length * 3);
      for (let f = 0; f < 6; f++)
        for (let j = 0; j < TILE_N; j++)
          for (let i = 0; i < TILE_N; i++) {
            const [w, u, v] = AXES[f >> 1],
              d = [];
            d[w] = f % 2 ? -1 : 1;
            d[u] = Math.tan((((i + 0.5) / TILE_N) * 2 - 1) * (PI / 4));
            d[v] = Math.tan((((j + 0.5) / TILE_N) * 2 - 1) * (PI / 4));
            this.centers.set(M.norm(d), ((f * TILE_N + j) * TILE_N + i) * 3);
          }
    }
    tileOf(x, y, z) {
      const ax = Math.abs(x),
        ay = Math.abs(y),
        az = Math.abs(z),
        w = ax >= ay && ax >= az ? 0 : ay >= az ? 1 : 2,
        k = w === 0 ? ax : w === 1 ? ay : az,
        f = 2 * w + ((w === 0 ? x : w === 1 ? y : z) < 0 ? 1 : 0),
        c = q => Math.max(0, Math.min(TILE_N - 1, Math.floor(((Math.atan(q / k) / (PI / 4) + 1) * TILE_N) / 2)));
      return (f * TILE_N + c(w === 0 ? z : w === 1 ? x : y)) * TILE_N + c(w === 0 ? y : w === 1 ? z : x);
    }
    enter(i, c) {
      this.cell[i] = c;
      this.prev[i] = -1;
      this.next[i] = this.head[c];
      if (this.next[i] >= 0) this.prev[this.next[i]] = i;
      this.head[c] = i;
    }
    leave(i) {
      const p = this.prev[i],
        q = this.next[i];
      if (p >= 0) this.next[p] = q;
      else this.head[this.cell[i]] = q;
      if (q >= 0) this.prev[q] = p;
    }
    setQuality(low) {
      this.low = low;
      this.range = low ? 16 : 21;
    }
    // The shader still clips the exact horizon. Pack only tiles that could reach it,
    // in the original cat order, so coplanar tufts keep the same depth tie-break.
    // Tile corners are < 6 m from the centre. Allow another metre for camera drift
    // and half a metre of horizon growth before refreshing this buffer.
    farCards(E, crowd, up, angle) {
      const last = crowd.up;
      if (!this.cardsDirty && last && crowd.owner === this && angle <= crowd.angle + 0.5 / R &&
          M.dot(up, last) >= Math.cos(1 / R)) return crowd.count;
      const [x, y, z] = up, limit = Math.cos(angle + 8 / R),
        C = this.centers, tiles = this.tiles, c = this.cards;
      for (let j = 0, k = 0; j < tiles.length; j++, k += 3)
        tiles[j] = C[k] * x + C[k + 1] * y + C[k + 2] * z >= limit;
      let o = 0;
      for (let i = 0; i < this.n; i++) {
        if (this.live[i] || !tiles[this.cell[i]]) continue;
        const r = R + this.g[i];
        c[o++] = this.ux[i] * r;
        c[o++] = this.uy[i] * r;
        c[o++] = this.uz[i] * r;
        c[o++] = this.size[i];
        c[o++] = this.seed[i];
        c[o++] = this.kind[i];
        c[o++] = -9;
        c[o++] = this.love[i] > 0 ? 1 : 0;
      }
      crowd.count = o / CARD_FLOATS;
      E.fill(crowd, c, crowd.count);
      crowd.owner = this;
      crowd.up = up;
      crowd.angle = angle;
      this.cardsDirty = false;
      return crowd.count;
    }
    wake(i, U, X) {
      this.live[i] = 1;
      this.act.push(i);
      this.h[i] = idle(this.seed[i], this.time) * this.size[i];
      this.vh[i] = this.vx[i] = this.vy[i] = this.vz[i] = this.sq[i] = this.sv[i] = this.nod[i] = this.cant[i] = this.lean[i] = 0;
      this.glad[i] = this.blush[i] = this.love[i] > 0 ? 0.8 : 0;
      this.on[i] = -1;
      this.mode[i] = this.seed[i] > 0.95 && !(this.love[i] > 0) ? DOZE : SIT;
      this.t[i] = this.rng() * 1.6;
      // it is looking at the ship
      const d = this.ux[i] * U[0] + this.uy[i] * U[1] + this.uz[i] * U[2];
      let x = U[0] - this.ux[i] * d,
        y = U[1] - this.uy[i] * d,
        z = U[2] - this.uz[i] * d,
        l = Math.hypot(x, y, z);
      if (l < 1e-4) [x, y, z, l] = [X[0], X[1], X[2], 1];
      this.fx[i] = x / l;
      this.fy[i] = y / l;
      this.fz[i] = z / l;
      this.soil[i] = shadeOf(this.ux[i], this.uy[i], this.uz[i]);
      this.cardsDirty = true;
    }
    sleep(i) {
      this.live[i] = 0;
      this.h[i] = 0;
      this.cardsDirty = true;
    }
    // who is near enough to the ship to be alive to it
    muster({ U, X }) {
      const range = this.range,
        inner = Math.cos(range / R),
        outer = Math.cos((range + 2.5) / R),
        reach = Math.cos((range + 7) / R),
        C = this.centers;
      let w = 0;
      for (const i of this.act) {
        if (this.ux[i] * U[0] + this.uy[i] * U[1] + this.uz[i] * U[2] < outer) this.sleep(i);
        else this.act[w++] = i;
      }
      this.act.length = w;
      for (let c = 0; c < this.head.length; c++) {
        if (C[c * 3] * U[0] + C[c * 3 + 1] * U[1] + C[c * 3 + 2] * U[2] < reach) continue;
        for (let i = this.head[c]; i >= 0; i = this.next[i])
          if (!this.live[i] && this.ux[i] * U[0] + this.uy[i] * U[1] + this.uz[i] * U[2] > inner) this.wake(i, U, X);
      }
    }
    hop(i, dx, dz, speed, up) {
      const l = Math.hypot(dx, dz) || 1;
      this.lx[i] = (dx / l) * speed;
      this.lz[i] = (dz / l) * speed;
      this.vh[i] = up;
      this.sv[i] -= 1.6;
      this.on[i] = -1;
      this.heard.push(0, i);
    }
    // joy spreads from one of them through all the others
    cheer(i) {
      this.ripple = { n: [this.ux[i], this.uy[i], this.uz[i]], t: 0 };
    }
    /* W: { U, X, Z  the ship's up, right and back in the ball's own axes · alt  how high the eye is over the ground ·
     *      go: [a, c]  the ship's velocity along X and Z · lure: null | { a, c, warm }  what draws them } */
    step(dt, W) {
      const { U, X, Z } = W,
        A = this.act,
        n = A.length,
        { la, lc, lx, lz, g, h, vh, rad, tall, sq, sv, on, mode, grid, link } = this;
      this.time += dt;
      this.heard.length = 0;
      if (this.ripple && (this.ripple.t += dt) > 5) this.ripple = null;
      grid.fill(-1);
      for (let q = 0; q < n; q++) {
        const i = A[q],
          x = this.ux[i],
          y = this.uy[i],
          z = this.uz[i],
          k = R / (x * U[0] + y * U[1] + z * U[2]);
        la[i] = (x * X[0] + y * X[1] + z * X[2]) * k;
        lc[i] = (x * Z[0] + y * Z[1] + z * Z[2]) * k;
        lx[i] = this.vx[i] * X[0] + this.vy[i] * X[1] + this.vz[i] * X[2];
        lz[i] = this.vx[i] * Z[0] + this.vy[i] * Z[1] + this.vz[i] * Z[2];
        const c = this.slot(la[i], lc[i]);
        if (c >= 0) {
          link[i] = grid[c];
          grid[c] = i;
        }
      }
      for (let q = 0; q < n; q++) this.think(A[q], dt, W);
      const fall = 15 * dt;
      for (let q = 0; q < n; q++) {
        const i = A[q],
          held = mode[i] === PET;
        vh[i] -= fall;
        la[i] += lx[i] * dt;
        lc[i] += lz[i] * dt;
        h[i] += vh[i] * dt;
        const foot = g[i] + h[i],
          mine = foot + tall[i] * (1 - sq[i]);
        let best = 0,
          under = -1,
          px = 0,
          pz = 0;
        const gx = Math.floor((la[i] + HALF) / CELL),
          gz = Math.floor((lc[i] + HALF) / CELL);
        for (let cz = Math.max(0, gz - 1); cz <= Math.min(CELLS - 1, gz + 1); cz++)
          for (let cx = Math.max(0, gx - 1); cx <= Math.min(CELLS - 1, gx + 1); cx++)
            for (let j = grid[cz * CELLS + cx]; j >= 0; j = link[j]) {
              if (j === i) continue;
              const dx = la[i] - la[j],
                dz = lc[i] - lc[j],
                rr = rad[i] + rad[j],
                d2 = dx * dx + dz * dz;
              if (d2 > rr * rr) continue;
              const its = g[j] + h[j],
                top = its + tall[j] * (1 - sq[j]);
              if (foot > top - tall[j] * 0.42 && d2 < rr * rr * 0.62 && mode[j] !== PET) {
                if (top - g[i] > best && vh[i] < 1) {
                  best = top - g[i];
                  under = j;
                }
              } else if (foot < top - 0.08 && its < mine - 0.08) {
                const d = Math.sqrt(d2) || 0.01,
                  still = held ? 0.05 : mode[j] === PET ? 1 : 0.5,
                  k = ((rr - d) / d) * still * Math.min(1, dt * 14);
                px += dx * k;
                pz += dz * k;
              }
            }
        la[i] += px;
        lc[i] += pz;
        if (h[i] <= best + 0.01 && vh[i] <= 0) {
          if (vh[i] < -1.2) {
            sv[i] += Math.min(3.4, -vh[i] * 0.62);
            this.heard.push(1, i);
            if (under >= 0) sv[under] += 1.4;
          }
          h[i] = best;
          vh[i] = 0;
          on[i] = under;
          const k = Math.exp(-10 * dt);
          lx[i] *= k;
          lz[i] *= k;
          if (under >= 0) {
            // on somebody's head: carried along, and sliding off unless it sits square
            const dx = la[i] - la[under],
              dz = lc[i] - lc[under],
              d = Math.hypot(dx, dz);
            la[i] += lx[under] * dt;
            lc[i] += lz[under] * dt;
            if (d > 0.16) {
              lx[i] += (dx / d) * 5 * dt;
              lz[i] += (dz / d) * 5 * dt;
            } else if (d > 0.01) {
              la[i] -= dx * dt * 2;
              lc[i] -= dz * dt * 2;
            }
          }
        } else on[i] = -1;
      }
      // back onto the ball
      for (let q = 0; q < n; q++) {
        const i = A[q],
          a = la[i] / R,
          c = lc[i] / R;
        let x = U[0] + X[0] * a + Z[0] * c,
          y = U[1] + X[1] * a + Z[1] * c,
          z = U[2] + X[2] * a + Z[2] * c;
        const l = 1 / Math.hypot(x, y, z);
        x *= l;
        y *= l;
        z *= l;
        this.ux[i] = x;
        this.uy[i] = y;
        this.uz[i] = z;
        const was = g[i],
          now = groundAt(x, y, z);
        g[i] = now;
        if (h[i] > 0.02) h[i] = Math.max(0, h[i] + was - now);
        this.vx[i] = X[0] * lx[i] + Z[0] * lz[i];
        this.vy[i] = X[1] * lx[i] + Z[1] * lz[i];
        this.vz[i] = X[2] * lx[i] + Z[2] * lz[i];
        const t = this.tileOf(x, y, z);
        if (t !== this.cell[i]) {
          this.leave(i);
          this.enter(i, t);
        }
      }
    }
    slot(a, c) {
      const x = Math.floor((a + HALF) / CELL),
        z = Math.floor((c + HALF) / CELL);
      return x < 0 || z < 0 || x >= CELLS || z >= CELLS ? -1 : z * CELLS + x;
    }
    think(i, dt, W) {
      const { la, lc, lx, lz, h, vh, sq, sv, mode, t, seed, rng } = this,
        a = la[i],
        c = lc[i],
        dist = Math.hypot(a, c),
        grounded = vh[i] === 0 && (h[i] < 0.02 || this.on[i] >= 0),
        low = W.alt < 5;
      t[i] -= dt;
      if (this.love[i] > 0) this.love[i] -= dt;
      const loved = this.love[i] > 0;
      let flat = 0,
        glad = loved ? 0.8 : 0,
        blush = loved ? 0.6 : 0,
        // it looks up at the ship
        nod = -Math.atan2(W.alt - h[i] - this.tall[i] * 0.8, Math.max(1.2, dist)) * 0.75,
        cant = Math.sin(this.time * 0.7 + seed[i] * 60) * 0.1,
        lean = 0,
        la0 = -a,
        lc0 = -c,
        turn = 5;
      switch (mode[i]) {
        case PET: {
          const s = W.stroke;
          flat = s.press * (0.09 + 0.03 * Math.sin(this.time * 9 + seed[i] * 9));
          glad = 1;
          blush = 1;
          cant = -s.x * 0.24;
          lean = s.x * 0.05;
          nod = nod * 0.35 - 0.1 - s.y * 0.08;
          if (t[i] <= 0) {
            mode[i] = SIT;
            this.love[i] = Math.max(this.love[i], 20);
            t[i] = 0.3 + rng();
          }
          break;
        }
        case MELT:
          flat = 0.46 + 0.02 * Math.sin(this.time * 7 + seed[i] * 20);
          glad = 1;
          blush = 1;
          nod = -0.3;
          cant = 0;
          turn = 0;
          if (t[i] <= 0) {
            mode[i] = SIT;
            this.love[i] = 60;
            vh[i] = 5;
            sv[i] = -5;
            t[i] = 0.8;
            this.heard.push(2, i);
          }
          break;
        case DOZE:
          nod = 0.28;
          turn = 0;
          if ((low && dist < 5.5 && rng() < dt * 0.8) || this.on[i] >= 0) {
            mode[i] = SIT;
            t[i] = 0.4;
            vh[i] = 2.4;
            this.heard.push(3, i);
          }
          break;
        default: {
          if (this.ripple) {
            // the joy arrives: up, wherever it stands
            const r = this.ripple,
              d = R * Math.acos(Math.min(1, this.ux[i] * r.n[0] + this.uy[i] * r.n[1] + this.uz[i] * r.n[2]));
            if (grounded && r.t * WAVE > d && (r.t - dt) * WAVE <= d) {
              this.hop(i, 0, 0, 0, 5 + rng() * 1.6);
              t[i] = 0.5 + rng();
              break;
            }
          }
          const go = Math.hypot(W.go[0], W.go[1]);
          if (low && go > 5 && W.alt - this.tall[i] < 2.4) {
            // the ship is coming right at it: out of the way, to whichever side is nearer
            const along = (a * W.go[0] + c * W.go[1]) / go,
              side = (a * W.go[1] - c * W.go[0]) / go;
            if (along > -1 && along < 1.5 + go * 0.7 && Math.abs(side) < 2.7) {
              if (grounded) {
                const s = side < 0 ? -1 : 1;
                this.hop(i, (W.go[1] / go) * s + (W.go[0] / go) * 0.25, (-W.go[0] / go) * s + (W.go[1] / go) * 0.25, 5.5 + go * 0.08 + rng() * 1.5, 3.4 + rng() * 1.4);
                t[i] = 0.3 + rng() * 0.4;
              }
              glad = 1;
              break;
            }
          }
          const L = W.lure;
          if (h[i] > Math.max(3, W.alt + 0.7)) {
            // too high up the heap: down the back of it
            if (grounded) {
              const oa = L ? a - L.a + L.a * 0.5 : a,
                oc = L ? c - L.c + L.c * 0.5 : c;
              this.hop(i, oa + (rng() - 0.5) * 0.5, oc + (rng() - 0.5) * 0.5, 4.2 + rng(), 1.8 + rng());
              t[i] = 0.2 + rng() * 0.4;
            }
            break;
          }
          if (L) {
            const hx = L.a - a,
              hz = L.c - c,
              d = Math.hypot(hx, hz);
            if (d < L.warm) {
              // Somebody else is being stroked: everyone looks, and most want to be next. They gather beside and behind it,
              // the back rows on the heads of the front ones. Nobody stands between it and the ship.
              const D = Math.hypot(L.a, L.c) || 1,
                tx = L.a / D,
                tz = L.c / D,
                front = hx * tx + hz * tz, // how far on the ship's side of it
                side = (a - L.a) * tz - (c - L.c) * tx,
                s = side < 0 ? -1 : 1;
              la0 = hx;
              lc0 = hz;
              if (front > -0.25 && front < D + 1.2 && Math.abs(side) < 0.62 + this.rad[i] + Math.max(0, front) * 0.42) {
                lx[i] += tz * s * 26 * dt;
                lz[i] -= tx * s * 26 * dt;
                if (grounded && t[i] < 0.9) {
                  this.hop(i, tz * s - tx * 0.1, -tx * s - tz * 0.1, 4.2, 2.6 + rng() * 0.8);
                  t[i] = 0.9 + rng() * 0.3;
                }
                break;
              }
              if (t[i] <= 0 && grounded) {
                if (d > L.near && rng() < 0.92 - d * 0.05) {
                  const ahead = front > 0.2,
                    // from the ship's side it goes round to stand beside, from elsewhere straight there
                    gx = ahead ? L.a + tz * s * 1.35 - a : hx + (rng() - 0.5) * 0.8,
                    gz = ahead ? L.c - tx * s * 1.35 - c : hz + (rng() - 0.5) * 0.8,
                    climb = !ahead && d < 3.6 && h[i] + this.tall[i] * 2 < W.alt + 0.5 && rng() < (this.kind[i] ? 0.6 : 0.34);
                  this.hop(i, gx, gz, climb ? Math.min(2.3, 0.8 + d) : Math.min(3.3, 1.2 + d), climb ? 5.6 + rng() * 1.4 : 3 + rng() * 0.9);
                  t[i] = 0.25 + rng() * 0.55;
                } else t[i] = 0.2 + rng() * 0.8;
              }
              break;
            }
          }
          if (t[i] <= 0 && grounded) {
            const r = rng();
            if (loved && dist > 3.4) {
              const v = Math.min(8, 2.4 + dist * 0.4);
              this.hop(i, -a + (rng() - 0.5) * 2, -c + (rng() - 0.5) * 2, v, 3.2 + rng() * 0.8);
              t[i] = 0.05 + rng() * (dist > 7 ? 0.12 : 0.5);
            } else if (low && dist > 3.1 && dist < 16 && r < 0.34 + seed[i] * 0.25) {
              // closer, over the others if need be
              const climb = dist < 5.5 && dist > 3.4 && h[i] + this.tall[i] * 2 < W.alt + 0.4 && rng() < (this.kind[i] ? 0.5 : 0.2);
              this.hop(i, -a + (rng() - 0.5) * 3, -c + (rng() - 0.5) * 3, climb ? 1.9 : 2.3 + rng(), climb ? 5.4 + rng() * 1.2 : 3 + rng());
              t[i] = 0.3 + rng() * 1.3;
            } else if (r < 0.62) {
              const w = rng() * TAU;
              this.hop(i, Math.sin(w), Math.cos(w), 0.6 + rng() * 1.6, 2.4 + rng() * 1.5);
              t[i] = 0.4 + rng() * 1.8;
            } else t[i] = 0.3 + rng() * 1.9;
          }
          // now and then one of them looks somewhere else
          if (dist > 4 && dist < this.near - 2 && !loved && frac(seed[i] * 5.7 + Math.floor(this.time * 0.23 + seed[i] * 9) * 0.377) < 0.3) {
            const w = seed[i] * 40 + Math.floor(this.time * 0.23 + seed[i] * 9);
            la0 = Math.sin(w);
            lc0 = Math.cos(w);
            nod = 0;
          }
        }
      }
      // room for the ship: nobody sits on its nose, and nobody is under it when it comes down
      if (dist < 2.2 && mode[i] !== PET && h[i] + this.tall[i] > W.alt - 1.1) {
        const d = dist || 0.01,
          v = 16 + Math.hypot(W.go[0], W.go[1]) * 2.5;
        lx[i] += (a / d) * v * dt;
        lz[i] += (c / d) * v * dt;
      }
      sv[i] += (-240 * (sq[i] - flat) - 15 * sv[i]) * dt;
      sq[i] = Math.max(-0.2, Math.min(0.6, sq[i] + sv[i] * dt));
      const k = 1 - Math.exp(-9 * dt);
      this.glad[i] += (glad - this.glad[i]) * k;
      this.blush[i] += (blush - this.blush[i]) * k * 0.5;
      this.nod[i] += (Math.max(-0.62, Math.min(0.4, nod)) - this.nod[i]) * k;
      this.cant[i] += (cant - this.cant[i]) * k * (mode[i] === PET ? 1 : 0.4);
      this.lean[i] += (lean - this.lean[i]) * k;
      // turn towards what it looks at
      if (turn) {
        const { X, Z } = W,
          fa = this.fx[i] * X[0] + this.fy[i] * X[1] + this.fz[i] * X[2],
          fc = this.fx[i] * Z[0] + this.fy[i] * Z[1] + this.fz[i] * Z[2],
          have = Math.atan2(fa, fc),
          d = M.angle(have, Math.atan2(la0, lc0)),
          to = have + Math.max(-turn * dt, Math.min(turn * dt, d)),
          s = Math.sin(to),
          o = Math.cos(to);
        this.fx[i] = X[0] * s + Z[0] * o;
        this.fy[i] = X[1] * s + Z[1] * o;
        this.fz[i] = X[2] * s + Z[2] * o;
      }
    }
    // which face it makes: 0 open eyes, 2 closed (asleep, or a blink)
    eyes(i) {
      return this.mode[i] === DOZE ? 2 : this.mode[i] === SIT && this.glad[i] < 0.4 && frac(this.time * 0.21 + this.seed[i] * 7) < 0.028 ? 2 : 0;
    }
  }

  /* ---------- the picture ---------- */
  const SUN = M.norm([0.42, 0.74, 0.52]);
  const TINT = {
    // the ground: field, second field, patches, ponds of another colour, and what shade does to all of them
    ground: [0.36, 0.77, 0.45, 0.5, 0.85, 0.4, 1, 0.81, 0.33, 0.28, 0.72, 0.83, 0.68, 0.66, 0.9],
    soil: [0.42, 0.8, 0.45],
    sky: [0.24, 0.62, 0.97, 0.74, 0.91, 0.99, 1, 1, 1],
    glove: [1, 0.79, 0.2],
    cuff: [1, 0.36, 0.33],
    tube: [0.66, 0.72, 0.84],
  };
  const f32 = a => new Float32Array(a);
  // the ground's colour in a direction, as the shader has it; three bytes in one number
  const gl1 = {
    hash(x, y, z) {
      const f = v => v - Math.floor(v);
      x = f(x * 0.1031);
      y = f(y * 0.1031);
      z = f(z * 0.1031);
      const d = x * (z + 31.32) + y * (y + 31.32) + z * (x + 31.32);
      return f((x + d + y + d) * (z + d));
    },
    noise(x, y, z) {
      const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z),
        s = t => t * t * (3 - 2 * t),
        u = s(x - i), v = s(y - j), w = s(z - k),
        l = (a, b, t) => a + (b - a) * t,
        c = (a, b, d) => gl1.hash(i + a, j + b, k + d);
      return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w);
    },
    fbm: (x, y, z) => gl1.noise(x, y, z) * 0.55 + gl1.noise(x * 2.03, y * 2.03, z * 2.03) * 0.28 + gl1.noise(x * 4.1, y * 4.1, z * 4.1) * 0.17,
  };
  function soilAt(x, y, z) {
    const k = R * 0.021,
      a = gl1.fbm(x * k + 3.1, y * k, z * k + 7),
      b = gl1.fbm(x * k * 1.1 + 11, y * k * 1.1 + 5, z * k * 1.1 + 1),
      d = gl1.noise(x * R * 0.32, y * R * 0.32, z * R * 0.32) - 0.5,
      G = TINT.ground,
      out = [0, 0, 0];
    for (let q = 0; q < 3; q++) {
      let c = M.lerp(G[q], G[3 + q], smooth(0.44, 0.56, a + d * 0.07));
      c = M.lerp(c, G[6 + q], smooth(0.55, 0.62, b + d * 0.07));
      out[q] = M.lerp(c, G[9 + q], 1 - smooth(0.33, 0.4, b + d * 0.07));
    }
    return out;
  }
  const shadeOf = (x, y, z) => {
    const c = soilAt(x, y, z).map(v => Math.round(M.clamp(v, 0, 1) * 255));
    return c[0] + c[1] * 256 + c[2] * 65536;
  };
  const GROUND = f32(TINT.ground),
    SKY = f32(TINT.sky);
  // the ball's own axes → where a point lies in the scene
  const place = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
  const point = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z];
  // the ball itself, and the line round it
  const land = E => E.set('land', () => ({ v: groundMesh().v, stride: 6, sizes: [3, 3], i: ground.i, floats: 0 }));
  function drawLand(E, line) {
    const gl = E.gl,
      s = land(E);
    E.use('land');
    gl.uniform3fv(E.u('uGround'), GROUND);
    gl.uniform1f(E.u('uFade'), 1);
    gl.enable(gl.CULL_FACE);
    for (const pass of [0, 1]) {
      gl.cullFace(pass ? gl.FRONT : gl.BACK);
      gl.uniform1f(E.u('uLine'), pass ? line : 0);
      E.draw(s);
    }
    gl.disable(gl.CULL_FACE);
  }
  function drawCards(E, s, count, facing, lie, { fade = 1, lift = 1, ripple = null } = {}) {
    if (!count) return;
    const gl = E.gl;
    E.use('card');
    gl.uniform1f(E.u('uFade'), fade);
    gl.uniform1f(E.u('uLift'), lift);
    gl.uniform1f(E.u('uLie'), lie);
    gl.uniform4fv(E.u('uFacing'), facing);
    gl.uniform4fv(E.u('uRipple'), ripple || [0, 1, 0, 0]);
    E.draw(s, count);
  }
  const CARD_BOX = [-1, 0, 1, 1];

  /* What the ground looks like from the ship: gathers the cats near it into the bodies that are drawn, and draws it all. */
  class Picture {
    constructor(world) {
      this.world = world;
      this.room = 900;
      this.body = {};
      for (const k of ['whole0', 'whole1', 'whole2', 'face0', 'face1', 'face2']) this.body[k] = { data: f32(this.room * BODY_FLOATS), n: 0 };
      this.near = f32(this.room * CARD_FLOATS);
      this.shade = f32(this.room * CARD_FLOATS);
      this.nears = this.shades = 0;
      this.hearts = f32(96 * CARD_FLOATS);
      this.paws = new Float32Array(16);
    }
    get reach() {
      return this.world.game.engine.quality === 'low' ? [3.4, 6, 9] : [5.2, 9, 13];
    }
    gather(engine, m) {
      const H = this.world.herd,
        f = engine.frustum(),
        eye = engine.camera.p,
        reach = this.reach,
        kinds = ['whole', 'face'];
      for (const k in this.body) this.body[k].n = 0;
      this.nears = this.shades = 0;
      H.near = reach[2];
      for (const i of H.act) {
        const x = H.ux[i],
          y = H.uy[i],
          z = H.uz[i],
          r = R + H.g[i] + H.h[i],
          size = H.size[i],
          tall = H.tall[i],
          mid = r + tall * 0.5,
          c = place(m, x * mid, y * mid, z * mid),
          rad = tall * 0.75 + 0.3;
        let seen = true;
        for (let k = 0; k < 24 && seen; k += 4) seen = f[k] * c[0] + f[k + 1] * c[1] + f[k + 2] * c[2] + f[k + 3] > -rad;
        const d = Math.hypot(c[0] - eye[0], c[1] - eye[1], c[2] - eye[2]);
        if (d < 20 && this.shades < this.room && (seen || d < 6)) {
          const o = this.shades++ * CARD_FLOATS,
            g = R + H.g[i],
            up = Math.min(1, H.h[i] / 1.6);
          this.shade[o] = x * g;
          this.shade[o + 1] = y * g;
          this.shade[o + 2] = z * g;
          this.shade[o + 3] = H.rad[i] * (1.5 + H.sq[i]) * (1 - up * 0.35);
          this.shade[o + 4] = 0;
          this.shade[o + 5] = 0.62 * (1 - up * 0.6) * (1 - smooth(12, 20, d));
        }
        if (!seen) continue;
        if (d > reach[2] || H.act.length > 1600) {
          if (this.nears >= this.room) continue;
          const o = this.nears++ * CARD_FLOATS;
          this.near[o] = x * r;
          this.near[o + 1] = y * r;
          this.near[o + 2] = z * r;
          this.near[o + 3] = size;
          this.near[o + 4] = H.seed[i];
          this.near[o + 5] = H.kind[i];
          this.near[o + 6] = H.sq[i];
          this.near[o + 7] = H.glad[i];
          continue;
        }
        const b = this.body[kinds[H.kind[i]] + (d < reach[0] ? 0 : d < reach[1] ? 1 : 2)];
        if (b.n >= this.room) continue;
        const o = b.n++ * BODY_FLOATS,
          D = b.data;
        D[o] = x * r;
        D[o + 1] = y * r;
        D[o + 2] = z * r;
        D[o + 3] = size;
        D[o + 4] = x;
        D[o + 5] = y;
        D[o + 6] = z;
        D[o + 7] = H.seed[i];
        let fx = H.fx[i],
          fy = H.fy[i],
          fz = H.fz[i];
        const k = fx * x + fy * y + fz * z;
        fx -= x * k;
        fy -= y * k;
        fz -= z * k;
        const l = 1 / (Math.hypot(fx, fy, fz) || 1);
        D[o + 8] = fx * l;
        D[o + 9] = fy * l;
        D[o + 10] = fz * l;
        D[o + 11] = H.soil[i];
        D[o + 12] = H.sq[i];
        D[o + 13] = H.glad[i];
        D[o + 14] = H.eyes(i);
        D[o + 15] = H.blush[i];
        D[o + 16] = H.nod[i];
        D[o + 17] = 0;
        D[o + 18] = H.cant[i];
        D[o + 19] = H.lean[i];
      }
    }
    paint(engine) {
      const w = this.world,
        E = Easel.of(engine),
        gl = engine.gl,
        globe = w.globe,
        cam = engine.camera,
        m = globe.matrix,
        H = w.herd,
        expose = (engine.look || K.LOOK)[0];
      if (!E.ready()) return; // context lost after the frame's readiness check
      this.gather(engine, m);
      // the sun keeps its place in the sky, wherever on the ball the ship is: here it is always day
      const turn = M.compose([0, 0, 0], [0, globe.skyYaw, 0]),
        sun = [turn[0] * SUN[0] + turn[1] * SUN[1] + turn[2] * SUN[2], turn[4] * SUN[0] + turn[5] * SUN[1] + turn[6] * SUN[2], turn[8] * SUN[0] + turn[9] * SUN[1] + turn[10] * SUN[2]],
        soil = soilAt(...globe.frame(cam.p[0], cam.p[2]).up),
        line = 1.5;
      E.begin({ m, sun, expose, soil }, H.time);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      // the sky
      gl.disable(gl.DEPTH_TEST);
      E.use('sky');
      gl.uniform3fv(E.u('uSun'), SUN);
      gl.uniformMatrix4fv(E.u('uTurn'), false, M.mm(turn, M.compose([0, 0, 0], [cam.pitch, cam.yaw, cam.roll])));
      gl.uniform2f(E.u('uLens'), engine.canvas.width / engine.canvas.height, Math.tan((cam.fov * PI) / 360));
      gl.uniform3fv(E.u('uSky'), SKY);
      gl.bindVertexArray(engine.fsVao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
      drawLand(E, line);
      // the soft shade each of them stands in
      const blend = (on, solid) => {
        if (on) gl.enable(gl.BLEND);
        else gl.disable(gl.BLEND);
        // shade leaves the marks of whose body is where alone, a heart wipes them out
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, solid ? gl.ZERO : gl.ONE);
        gl.depthMask(!on);
      };
      if (this.shades) {
        const s = E.quads('flat', [-1, -1, 1, 1]);
        blend(true);
        E.use('flat');
        E.fill(s, this.shade, this.shades);
        E.draw(s, this.shades);
        blend(false);
      }
      // the cats near by, and the hand
      const { whole, face, hand } = model(),
        list = [];
      for (const [name, set, kind] of [
        ['whole', whole, 0],
        ['face', face, 1],
      ])
        for (let q = 0; q < 3; q++) {
          const b = this.body[name + q];
          if (!b.n) continue;
          const s = E.mesh(name + q, set[q]);
          E.fill(s, b.data, b.n);
          list.push({ set: s, count: b.n, kind });
        }
      E.bodies(list, w.vehicle?.paws(this.paws) || this.paws, line);
      w.vehicle?.drawHand(E, hand, line, expose, sun);
      E.view = { m, sun, expose, soil };
      // all the others
      const alt = Math.hypot(cam.p[0] - m[12], cam.p[1] - m[13], cam.p[2] - m[14]),
        U = M.norm(M.sub(cam.p, [m[12], m[13], m[14]])),
        up = [m[0] * U[0] + m[1] * U[1] + m[2] * U[2], m[4] * U[0] + m[5] * U[1] + m[6] * U[2], m[8] * U[0] + m[9] * U[1] + m[10] * U[2]],
        angle = Math.acos(Math.min(1, R / Math.max(R, alt))) + 0.27,
        facing = [...up, Math.cos(angle)],
        crowd = E.quads('crowd', CARD_BOX),
        count = H.farCards(E, crowd, up, angle);
      const ripple = H.ripple && [...H.ripple.n, H.ripple.t * WAVE];
      drawCards(E, crowd, count, facing, 0.5, { ripple });
      if (this.nears) {
        const s = E.quads('near', CARD_BOX);
        E.fill(s, this.near, this.nears);
        drawCards(E, s, this.nears, facing, 0.5);
      }
      const hearts = w.vehicle?.heartList(this.hearts) || 0;
      if (hearts) {
        const s = E.quads('hearts', [-1, -1, 1, 1]);
        blend(true, true);
        E.use('flat');
        E.fill(s, this.hearts, hearts);
        E.draw(s, hearts);
      }
      E.end();
    }
  }

  /* ---------- from space ----------
   * What lives here is far too small to be made out from the bridge: the ball is covered in white specks, and they swarm. */
  // Four sheets of specks lie over one another, and each slides round the ball about an axis of its own.
  const SHEETS = [
    [0.31, 0.9, 0.3, 0.011],
    [-0.72, 0.2, 0.66, -0.013],
    [0.55, -0.62, 0.56, 0.009],
    [0.1, 0.35, -0.93, -0.008],
  ].map(([x, y, z, v]) => ({ n: M.norm([x, y, z]), v }));
  const SPECK = 3.1, // how much room they take, in pixels of the page
    drift = f32(36);
  function slide(time) {
    SHEETS.forEach(({ n: [x, y, z], v }, i) => {
      const a = i * 1.7 + time * v,
        c = Math.cos(a),
        s = Math.sin(a),
        k = 1 - c;
      drift.set([c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k], i * 9);
    });
    return drift;
  }
  function paintOrbit(engine, time, node) {
    const E = Easel.of(engine);
    if (!E.ready()) return;
    const gl = engine.gl,
      eye = engine.camera.p,
      w = node.world,
      m = new Float32Array(16),
      k = 1 / (2 * R),
      fade = node.alpha;
    for (let i = 0; i < 12; i++) m[i] = w[i] * k;
    m[12] = w[12];
    m[13] = w[13];
    m[14] = w[14];
    m[15] = 1;
    const size = Math.hypot(m[4], m[5], m[6]),
      d = [eye[0] - m[12], eye[1] - m[13], eye[2] - m[14]],
      far = M.len(d) / size;
    if (far < R) return;
    const expose = (engine.look || K.LOOK)[0];
    E.begin({ m, sun: M.norm(engine.sun), expose, soil: TINT.soil }, time);
    if (fade < 0.995) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    } else gl.disable(gl.BLEND);
    gl.depthMask(true);
    const s = land(E);
    E.use('swarm');
    gl.uniform3fv(E.u('uGround'), GROUND);
    gl.uniform1f(E.u('uFade'), fade);
    gl.uniform1f(E.u('uSize'), SPECK);
    gl.uniformMatrix3fv(E.u('uDrift'), false, slide(time));
    gl.enable(gl.CULL_FACE);
    // the ball, and round its edge those that stand out against the dark
    for (const rim of [0, 1.7]) {
      gl.cullFace(rim ? gl.FRONT : gl.BACK);
      gl.uniform1f(E.u('uLine'), rim);
      E.draw(s);
    }
    E.end();
  }

  /* ---------- the ship ----------
   * It keeps its cockpit and loses its guns. In their place: one hand on a long arm. While the button is held (or a finger
   * rests on a cat) the hand strokes whoever is there, by itself; moving the mouse or the finger moves the hand. */
  const ARM = 8.2, // metres it reaches from the eye
    HAND = 0.84, // size of the hand
    JOY = 2.1, // seconds of stroking until a cat melts
    NONE = -1;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const ease = t => t * t * (3 - 2 * t);
  // where a hand can lie: the crown of the head, as an egg shape in the cat's own measure
  const CROWN = [
    { c: [0, 1.235, 0], r: [0.5, 0.335, 0.4], pivot: 0.92, whole: true, brow: 0.34, wide: 1 },
    { c: [0, 0.285, 0], r: [0.335, 0.245, 0.29], pivot: 0.16, whole: false, brow: 0.02, wide: 0.7 },
  ];
  const IDENTITY = M.id();
  class Petter extends K.Destroyer {
    constructor(game, planet) {
      super(game, planet);
      for (const arm of this.rig.arms) arm.visible = false;
      this.cat = NONE; // who is being stroked
      this.joy = 0;
      this.stroke = { x: 0, y: 0, press: 0 };
      this.rub = 0; // how briskly
      this.still = 9; // seconds since the player last moved the hand
      this.auto = 1;
      this.swing = 0;
      this.linger = 0; // a short press still gives a proper pat
      this.calling = 0;
      this.fingers = new Map();
      this.finger = null;
      this.held = false;
      this.after = 0;
      this.hearts = [];
      this.drop = 0;
      this.curl = 0;
      this.glove = null;
      this.from = null; // where the hand set out from, in the ship's own axes
      this.k = 1;
      this.goal = NONE;
      this.aimAt = NONE;
      this.aimFrame = 0;
      this.follow = 1;
    }
    // the ship's up, right and back in the ball's own axes
    frame() {
      const f = this.planet.globe.frame(this.p[0], this.p[2]);
      return { U: f.up, X: f.right, Z: f.back };
    }
    /* what the cats need to know of it */
    view() {
      const f = this.frame(),
        herd = this.planet.herd;
      f.alt = this.alt = this.p[1] - this.planet.globe.floor(f.U);
      f.go = [this.velocity[0], this.velocity[2]];
      f.stroke = this.stroke;
      f.lure = null;
      if (this.cat >= 0) f.lure = { a: herd.la[this.cat], c: herd.lc[this.cat], warm: 9, near: 0.75 };
      else if (this.calling > 0.3) {
        const d = M.dir(this.yaw, 0);
        f.lure = { a: d[0] * 3, c: d[2] * 3, warm: 15, near: 0.9 };
      }
      return f;
    }
    /* ---------- looking for a cat ---------- */
    // The direction from the eye through a point of the page, or straight ahead.
    ray(x, y) {
      const c = this.game.engine.camera,
        m = M.compose([0, 0, 0], [c.pitch, c.yaw, c.roll]);
      if (x === undefined) return [-m[8], -m[9], -m[10]];
      const t = Math.tan((c.fov * PI) / 360),
        a = ((x / innerWidth) * 2 - 1) * t * (innerWidth / innerHeight),
        b = (1 - (y / innerHeight) * 2) * t;
      return M.norm([m[0] * a + m[4] * b - m[8], m[1] * a + m[5] * b - m[9], m[2] * a + m[6] * b - m[10]]);
    }
    find(d, loose = 0.1, not = null) {
      const H = this.planet.herd,
        m = this.planet.globe.matrix,
        eye = this.game.engine.camera.p;
      let best = NONE,
        score = Infinity;
      for (const i of H.act) {
        if (H.mode[i] === MELT || (not && not(i))) continue;
        const face = H.kind[i] === 1,
          s = H.size[i],
          r = R + H.g[i] + H.h[i],
          q = 1 - H.sq[i];
        for (const [y, rad] of face ? [[0.27, 0.36]] : [[1.2, 0.46], [0.5, 0.36]]) {
          const e = r + y * s * q,
            p = place(m, H.ux[i] * e, H.uy[i] * e, H.uz[i] * e),
            v = M.sub(p, eye),
            l = M.len(v);
          if (l > ARM + rad * s || l < 0.6) continue;
          const cos = M.dot(v, d) / l,
            off = Math.max(0, Math.acos(M.clamp(cos, -1, 1)) - Math.atan((rad * s) / l));
          if (cos < 0 || off > loose) continue;
          const k = l + off * 60;
          if (k < score) {
            score = k;
            best = i;
          }
        }
      }
      return best;
    }
    begin(i) {
      if (i === this.cat) return;
      this.cat = i;
      this.joy = 0;
      this.after = 0;
      this.stroke.press = 0;
      this.calling = 0;
    }
    /* ---------- the hand at work: takes what it needs of the mouse or finger, and gives back what is left for the view ---------- */
    work(dt, input, dx, dy) {
      const H = this.planet.herd,
        audio = this.planet.sound,
        real = this.game.input;
      // on the way down nobody is touched yet
      if (this.game.descent > 0) {
        this.fingers.clear();
        this.finger = null;
        return [0, 0];
      }
      // fingers on the picture itself. One that stays put on a cat strokes it; one that sets off at once looks about.
      let turn = [0, 0];
      const seen = new Set();
      for (const c of real.contacts.values()) {
        if (c.role !== 'aim') continue;
        seen.add(c);
        let f = this.fingers.get(c);
        if (!f) {
          f = { t: 0, x: c.x0, y: c.y0, look: false, on: c.el === real.canvas };
          f.cat = f.on ? this.find(this.ray(f.x, f.y), 0.07) : NONE;
          this.fingers.set(c, f);
        }
        f.t += dt;
        const ox = c.x - f.x,
          oy = c.y - f.y,
          far = Math.hypot(ox, oy);
        if (f.on && !this.finger && !f.look) {
          if (far > 10 || c.travel2 > 100) f.look = true;
          else if (f.t > 0.17 && f.cat >= 0) {
            this.finger = f;
            this.begin(f.cat);
          }
        }
        // held out to one side, it goes on turning the view
        if (far > 28) {
          const v = Math.pow(M.clamp((far - 28) / 90, 0, 1), 1.3) * dt * (this.cat >= 0 ? 0.9 : 2.1);
          turn = [turn[0] + (ox / far) * v, turn[1] + (oy / far) * v * 0.6];
        }
      }
      // A missing contact can mean cancellation. Only an actual release can finish a pat.
      const fireUp = input.take('FireRelease');
      let fingerUp = false;
      for (const c of real.aimReleases || []) {
        const f = this.fingers.get(c);
        if (f && f === this.finger) {
          fingerUp = true;
          continue;
        }
        if (this.cat >= 0 || c.travel2 > 100 || f?.look || f?.t >= 0.4) continue;
        // A quick tap may begin and end between two updates.
        const i = f ? f.cat : this.find(this.ray(c.x0, c.y0), 0.07);
        if (i >= 0 && H.live[i]) {
          this.begin(i);
          this.linger = 0.95;
        }
      }
      for (const [c, f] of this.fingers) {
        if (seen.has(c)) continue;
        this.fingers.delete(c);
        if (this.finger === f) this.finger = null;
      }
      if (real.mobile) {
        dx *= 0.7;
        dy *= 0.7;
      }
      const press = input.fire || !!this.finger;
      if (press || (fireUp && !this.held)) this.linger = Math.max(this.linger, this.held ? 0.12 : 0.95);
      else if (this.held && !fireUp && !fingerUp) this.linger = 0;
      this.held = press;
      this.linger -= dt;
      const on = this.linger > 0;
      if (!on) {
        this.cat = NONE;
        this.calling = M.damp(this.calling, 0, 9, dt);
        this.auto = 1;
        return [dx + turn[0], dy + turn[1]];
      }
      // flown off, or gone from among those that are awake: the arm is not that long
      if (this.cat >= 0 && (!H.live[this.cat] || M.dist(this.crown(this.cat, 0, 0).p, this.game.engine.camera.p) > ARM + 1.2)) this.cat = NONE;
      if (this.cat < 0) {
        const i = this.find(this.ray(), 0.3);
        if (i >= 0) this.begin(i);
      }
      if (this.cat < 0) {
        // nobody within reach: it beckons
        this.calling = M.damp(this.calling, 1, 7, dt);
        return [dx + turn[0], dy + turn[1]];
      }
      const i = this.cat,
        s = this.stroke;
      // the hand follows the mouse or finger within the width of a head; past that, the view turns
      const moved = Math.hypot(dx, dy);
      if (moved > 0.0012) this.still = 0;
      else this.still += dt;
      this.auto = M.damp(this.auto, this.still > 0.4 ? 1 : 0, this.still > 0.4 ? 4 : 30, dt);
      const wx = s.x,
        wy = s.y,
        gain = 4.4;
      let x = s.x + dx * gain,
        y = s.y - dy * gain;
      const left = [x > 1 ? (x - 1) / gain : x < -1 ? (x + 1) / gain : 0, y > 1 ? -(y - 1) / gain : y < -1 ? -(y + 1) / gain : 0];
      x = M.clamp(x, -1, 1);
      y = M.clamp(y, -1, 1);
      this.swing += dt * (5.4 + this.joy * 0.6);
      const k = 1 - Math.exp(-10 * dt * this.auto);
      s.x = x + (Math.sin(this.swing) * 0.72 - x) * k;
      s.y = y + (Math.sin(this.swing * 0.5 + 0.6) * 0.3 - y) * k;
      if (Math.abs(s.x) < 0.98 && Math.abs(s.y) < 0.98) turn = [0, 0];
      const there = this.goal === i ? ease(this.k) : 0;
      this.rub = M.damp(this.rub, (Math.hypot(s.x - wx, s.y - wy) / Math.max(dt, 1e-3)) * there, 8, dt);
      if (there > 0.8) {
        if (H.mode[i] !== PET && H.mode[i] !== MELT) {
          H.mode[i] = PET;
          audio?.pat(this.at(i));
        }
        s.press = M.damp(s.press, 1, 9, dt);
        if (H.mode[i] === PET) {
          H.t[i] = 0.25;
          H.lx[i] = H.lz[i] = 0;
          H.vx[i] = H.vy[i] = H.vz[i] = 0;
          this.joy += dt * (0.62 + Math.min(1.1, this.rub * 0.16));
          if (!H.pet[i] && this.joy > 0.45) {
            H.pet[i] = 1;
            this.planet.count();
          }
          this.drop -= dt;
          if (this.drop <= 0) {
            this.drop = 0.42 - Math.min(0.2, this.joy * 0.06) + Math.random() * 0.2;
            this.heart(i, 0.11);
          }
          if (this.joy >= JOY) {
            // it cannot stand any more of it
            H.mode[i] = MELT;
            H.t[i] = 1.5;
            H.sv[i] += 6;
            H.love[i] = 60;
            this.after = 0;
            for (let n = 0; n < 9; n++) this.heart(i, 0.15, 1);
            H.cheer(i);
            audio?.melt(this.at(i));
          }
        } else {
          this.after += dt;
          this.joy = JOY;
          if (this.after > 0.75) {
            // on to the next one
            const next = this.find(this.ray(), 0.55, n => n === i || H.pet[n] || H.mode[n] === PET || Math.hypot(H.la[n] - H.la[i], H.lc[n] - H.lc[i]) > 4);
            if (next >= 0) this.begin(next);
            else if (H.mode[i] !== MELT) this.cat = NONE;
          }
        }
      }
      return [left[0] + turn[0], left[1] + turn[1]];
    }
    // to the left or right of the view, and how near: for the ear
    at(i) {
      const H = this.planet.herd,
        a = H.la[i],
        c = H.lc[i],
        d = Math.hypot(a, c) || 1,
        r = M.right(this.yaw);
      return { pan: M.clamp(((a * r[0] + c * r[2]) / d) * 0.8, -0.8, 0.8), near: 1 / (1 + Math.hypot(d, Math.max(0, (this.alt || 0) - H.h[i] - H.tall[i])) * 0.16), pitch: Math.pow(H.size[i] / 0.85, -0.55) * (H.kind[i] ? 1.12 : 1) };
    }
    update(dt, input) {
      let [dx, dy] = input.look();
      [dx, dy] = this.work(dt, input, dx, dy);
      this.yaw -= dx;
      this.pitch = M.clamp(this.pitch - dy, -1.35, 1.2);
      // the view stays with the one being stroked, unless the player turns it away
      this.follow = Math.hypot(dx, dy) > 1e-4 ? -0.6 : Math.min(1, this.follow + dt * 1.6);
      if (this.cat >= 0 && this.follow > 0) {
        const to = M.aim(this.game.engine.camera.p, this.crown(this.cat, 0, 0).p),
          k = (1 - Math.exp(-3 * dt)) * this.follow;
        this.yaw += M.angle(this.yaw, to.yaw) * k;
        this.pitch += (to.pitch - 0.05 - this.pitch) * k;
      }
      this.yaw += (input.keys.has('ArrowLeft') ? dt : 0) - (input.keys.has('ArrowRight') ? dt : 0);
      const world = this.planet,
        globe = world.globe,
        H = world.herd,
        a = input.axes(),
        flat = M.dir(this.yaw, 0),
        right = M.right(this.yaw);
      if (a.boost && !this.wasBoost && Math.hypot(a.x, a.y, a.z) > 0.1) this.game.audio.boost();
      this.wasBoost = a.boost;
      let hx = flat[0] * a.z + right[0] * a.x,
        hz = flat[2] * a.z + right[2] * a.x;
      const hl = Math.hypot(hx, hz);
      if (hl > 1) {
        hx /= hl;
        hz /= hl;
      }
      const floor0 = globe.floor(this.frame().U),
        alt = this.p[1] - floor0,
        high = M.clamp((alt - 6) / 60, 0, 1),
        top = (a.boost ? 27 : 10.5) * (1 + high * 0.9),
        climb = (a.boost ? 26 : 11) * (1 + high * 0.6);
      let wish = [hx * top, a.y * climb, hz * top],
        quick = hl > 0.05 ? (a.boost ? 5 : 6.5) : 5;
      if (hl < 0.05 && Math.abs(a.y) < 0.05) {
        if (this.cat >= 0) {
          // it leans in to the one it is stroking
          const da = H.la[this.cat],
            dc = H.lc[this.cat],
            d = Math.hypot(da, dc) || 1,
            // nearer to a small one
            far = 1.35 + 1.2 * (this.fit || 1),
            v = d > far ? Math.min(3.6, (d - far) * 2.4) : d < far - 0.4 ? -Math.min(1.6, (far - 0.4 - d) * 2.4) : 0,
            want = H.h[this.cat] + H.tall[this.cat] + 0.45 + 0.6 * (this.fit || 1);
          wish = [(da / d) * v, M.clamp((Math.max(want, world.config.hover + 0.1) - alt) * 2, -3.4, 3.4), (dc / d) * v];
          quick = 4;
        } else if (this.calling > 0.5 && alt > 3) wish = [0, -M.clamp((alt - 2.6) * 1.1, 0.4, 16), 0];
      }
      const eH = 1 - Math.exp(-quick * dt),
        eV = 1 - Math.exp(-6 * dt),
        before = this.velocity.slice();
      this.velocity[0] += (wish[0] - this.velocity[0]) * eH;
      this.velocity[2] += (wish[2] - this.velocity[2]) * eH;
      this.velocity[1] += (wish[1] - this.velocity[1]) * eV;
      globe.move(this, dt);
      const floor = globe.floor(this.frame().U),
        low = floor + world.config.hover,
        ceiling = floor + world.config.ceiling;
      if (this.p[1] < low) {
        this.p[1] = low;
        this.velocity[1] = Math.max(0, this.velocity[1]);
      }
      if (this.p[1] > ceiling) {
        this.p[1] = ceiling;
        this.velocity[1] = Math.min(0, this.velocity[1]);
      }
      const yr = (this.yaw - this.lastYaw) / Math.max(dt, 1e-3);
      this.lastYaw = this.yaw;
      this.yawRate = M.damp(this.yawRate, M.clamp(yr, -6, 6), 8, dt);
      const side = (this.velocity[0] * right[0] + this.velocity[2] * right[2]) / 30,
        gain = ((this.velocity[0] - before[0]) * flat[0] + (this.velocity[2] - before[2]) * flat[2]) / Math.max(dt, 1e-3);
      this.bank = M.damp(this.bank, M.clamp(-side * 0.16 - this.yawRate * 0.02, -0.12, 0.12), 5, dt);
      this.nose = M.damp(this.nose, M.clamp(-gain * 0.0017, -0.05, 0.05), 5, dt);
      this.bob += dt;
      if (input.take('KeyR')) {
        this.game.returnHome();
        return;
      }
      if (input.take('KeyQ') || input.take('KeyF') || input.take('KeyG'))
        this.game.ui.toast('쓰다듬기만 됩니다', '견인과 충격파는 이 행성에서 꺼져 있습니다.', 2.4);
      input.takeWheel();
      if (--this.aimFrame <= 0) {
        this.aimFrame = 4;
        this.aimAt = this.cat >= 0 ? this.cat : this.find(this.ray(), 0.02);
      }
      this.hud();
      const speed = M.len(this.velocity),
        breath = Math.sin(this.bob * 1.1) * 0.012 * M.clamp(1 - speed / 6, 0, 1);
      this.game.engine.camera = {
        p: M.add(this.p, [0, breath, 0]),
        yaw: this.yaw,
        pitch: this.pitch,
        roll: this.bank,
        fov: 74 + Math.min(speed / 40, 1) * 9,
      };
      globe.setView(this.game.engine.camera.p); // as it will be drawn: the hand is laid on by it
      this.rig.root.s = innerWidth < innerHeight ? [0.69, 0.85, 1] : [1, 1, 1];
      this.rig.root.r[0] = this.nose;
      this.rig.carry.visible = false;
      this.game.engine.impact = 0;
    }
    hud() {
      const ui = this.game.ui,
        world = this.planet,
        near = !this.game.descent && this.aimAt >= 0;
      ui.context(this.cat < 0 && near ? '꾹 눌러 쓰다듬기' : '', near);
      ui.prompt('', false);
      ui.setArea(world.areaLabel, world.regionName);
      ui.setStatus(this.cat >= 0 ? '쓰다듬는 중' : '파괴정 · TALON', `${Math.round(M.len(this.velocity))} m/s`);
    }
    /* ---------- where the hand is ---------- */
    // a point of the cat's crown, and the way it faces there
    crown(i, x, y) {
      const H = this.planet.herd,
        m = this.planet.globe.matrix,
        o = CROWN[H.kind[i]],
        q = H.sq[i],
        wide = 1 + q * (o.whole ? 0.22 : 0.5),
        d = M.norm([x * 0.5, 1, o.brow - y * 0.36]);
      let p = [o.c[0] + o.r[0] * d[0], o.c[1] + o.r[1] * d[1] - o.pivot, o.c[2] + o.r[2] * d[2]],
        n = M.norm([d[0] / o.r[0], d[1] / o.r[1], d[2] / o.r[2]]);
      // as the head is turned
      {
        const a = Math.sin(H.cant[i]),
          b = Math.cos(H.cant[i]),
          c = Math.sin(H.nod[i]),
          e = Math.cos(H.nod[i]),
          t = v => {
            const u = [b * v[0] - a * v[1], a * v[0] + b * v[1], v[2]];
            return [u[0], e * u[1] - c * u[2], c * u[1] + e * u[2]];
          };
        p = t(p);
        n = t(n);
      }
      p = [p[0] * wide, o.whole ? o.pivot * (1 - q * 1.45) + p[1] * (1 - q * 0.55) : (o.pivot + p[1]) * (1 - q), p[2] * wide];
      p[0] += H.lean[i] * p[1] * p[1] * 0.3;
      const r = R + H.g[i] + H.h[i],
        s = H.size[i],
        U = point(m, H.ux[i], H.uy[i], H.uz[i]);
      let F = point(m, H.fx[i], H.fy[i], H.fz[i]);
      F = M.norm(M.sub(F, M.mul(U, M.dot(F, U))));
      const X = M.cross(U, F),
        base = place(m, H.ux[i] * r, H.uy[i] * r, H.uz[i] * r),
        out = v => [X[0] * v[0] + U[0] * v[1] + F[0] * v[2], X[1] * v[0] + U[1] * v[1] + F[1] * v[2], X[2] * v[0] + U[2] * v[1] + F[2] * v[2]];
      return { p: M.add(base, M.mul(out(p), s)), n: M.norm(out(n)) };
    }
    // Called when the cats have moved, so that the hand lies on the head as it will be drawn.
    settle(dt) {
      const c = this.game.engine.camera,
        m = M.compose([0, 0, 0], [c.pitch, c.yaw, c.roll]),
        out = v => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]],
        inn = v => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[4] * v[0] + m[5] * v[1] + m[6] * v[2], m[8] * v[0] + m[9] * v[1] + m[10] * v[2]],
        half = Math.tan((c.fov * PI) / 360),
        wide = half * (innerWidth / innerHeight),
        t = this.bob;
      const goal = this.cat >= 0 ? this.cat : this.calling > 0.25 ? -2 : NONE;
      if (goal !== this.goal || !this.from) {
        const g = this.glove;
        this.from = g ? { p: inn(M.sub(g.p, c.p)), y: inn(g.y), z: inn(g.z) } : null;
        this.goal = goal;
        this.k = this.from ? 0 : 1;
      }
      this.k = Math.min(1, this.k + dt * (goal >= 0 ? 3.6 : 2.6));
      // the shoulder: out of sight, past the right edge of the picture
      const shoulder = M.add(c.p, out([wide * 1.1 + 0.16, goal >= 0 ? -0.16 : -0.62, -0.95]));
      let to;
      if (goal >= 0) {
        const s = this.stroke,
          spot = this.crown(goal, s.x, s.y),
          // laid across the brow, fingers away to the left, so that the face stays free
          ahead = M.norm(M.add(M.mul(M.right(c.yaw), -1), M.mul(M.dir(c.yaw, 0), 0.42 + s.y * 0.2)));
        const z = M.norm(M.sub(ahead, M.mul(spot.n, M.dot(ahead, spot.n))));
        // a smaller hand for a smaller head
        this.fit = M.clamp((CROWN[this.planet.herd.kind[goal]].wide * this.planet.herd.size[goal]) / 0.88, 0.52, 1.1);
        to = { p: M.add(M.add(spot.p, M.mul(spot.n, (0.125 * HAND - 0.04 * s.press) * this.fit)), M.mul(z, 0.04 * this.fit)), y: spot.n, z };
        this.curl = M.damp(this.curl, 0.62, 8, dt);
      } else if (goal === -2) {
        const wave = Math.sin(t * 9);
        to = { p: M.add(c.p, out([Math.min(0.5, wide * 0.9), -0.32 + wave * 0.02, -2.1])), y: M.norm(out([0.12 * wave, 0.86, 0.5])), z: M.norm(out([-0.25, 0.42, -0.9])) };
        this.curl = 0.35 + 0.75 * Math.max(0, wave);
      } else {
        const sway = Math.sin(t * 1.4) * 0.012,
          speed = Math.min(1, M.len(this.velocity) / 26);
        to = { p: M.add(c.p, out([Math.min(1.12, wide * 1.12), -0.86 + sway - speed * 0.05 - (this.game.descent > 0 ? 1.1 : 0), -1.75])), y: M.norm(out([-0.12, 1, 0.3])), z: M.norm(out([-0.42, 0.2, -1])) };
        this.curl = M.damp(this.curl, 0.5 + Math.sin(t * 1.4) * 0.08, 6, dt);
      }
      let g = to;
      if (this.k < 1 && this.from) {
        const e = ease(this.k),
          f = { p: M.add(c.p, out(this.from.p)), y: out(this.from.y), z: out(this.from.z) };
        g = { p: M.add(mix(f.p, to.p, e), [0, Math.sin(e * PI) * (goal >= 0 ? 0.32 : 0.1), 0]), y: M.norm(mix(f.y, to.y, e)), z: mix(f.z, to.z, e) };
      }
      g.z = M.norm(M.sub(g.z, M.mul(g.y, M.dot(g.z, g.y))));
      g.x = M.cross(g.y, g.z);
      g.shoulder = shoulder;
      this.grip = M.damp(this.grip || 1, goal >= 0 ? this.fit : 1, 9, dt);
      // At rest it is held close to the eye, and drawn small to look the same: nothing on the ground gets in its way there.
      g.scale = M.lerp(0.34, 1, goal === NONE ? 1 - ease(this.k) : Math.max(this.out || 0, ease(this.k)));
      this.out = goal === NONE ? 1 - ease(this.k) : Math.max(this.out || 0, ease(this.k));
      this.glove = g;
      this.fly(dt);
    }
    // round shapes in the hand that fur and ears give way to
    paws(out) {
      const g = this.glove;
      out.fill(0);
      if (!g || this.goal < 0 || this.k < 0.5) return out;
      const s = HAND * this.grip,
        put = (n, x, y, z, r) => {
          for (let k = 0; k < 3; k++) out[n * 4 + k] = g.p[k] + (g.x[k] * x + g.y[k] * y + g.z[k] * z) * s;
          out[n * 4 + 3] = r * s;
        };
      put(0, 0, 0.03, -0.02, 0.29);
      put(1, 0.04, 0.02, 0.28, 0.24);
      put(2, 0, -0.03, 0.5, 0.19);
      put(3, 0.36, -0.02, 0.02, 0.17);
      return out;
    }
    drawHand(E, hand, line, expose, sun) {
      const g = this.glove;
      if (!g) return;
      const f = g.scale,
        eye = this.game.engine.camera.p,
        close = v => M.add(eye, M.mul(M.sub(v, eye), f)),
        palm = close(g.p),
        size = HAND * this.grip,
        wrist = close(M.add(g.p, M.mul(g.z, -0.44 * size))),
        arm = M.sub(close(g.shoulder), wrist),
        len = M.len(arm),
        z = M.mul(arm, 1 / len),
        x = M.norm(M.cross(Math.abs(z[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], z)),
        y = M.cross(z, x),
        // each part has a number of its own, past those of the cats, so that there is a line where it touches another
        put = (id, key, mesh, p, size, up, fwd, sx, sy, sz, tint, curl = 0) => {
          const s = E.mesh(key, mesh);
          E.fill(s, f32([...p, size, ...up, id, ...fwd, 0, sx, sy, sz, 0, curl, 0, 0, 0]), 1);
          return { set: s, count: 1, kind: 2, tint: f32(tint) };
        };
      E.view = { m: IDENTITY, sun, expose, soil: TINT.soil };
      E.bodies(
        [
          put(30, 'glove', hand.glove, palm, size * f, g.y, g.z, 1, 1, 1, TINT.glove, this.curl),
          put(29, 'cuff', hand.cuff, palm, size * f, g.y, g.z, 1, 1, 1, TINT.cuff),
          // three lengths, each sliding into the next
          put(28, 'tube0', hand.tube, wrist, f, y, z, 0.036, 0.036, (len / f) * 0.42, TINT.tube),
          put(28, 'tube1', hand.tube, M.add(wrist, M.mul(z, len * 0.4)), f, y, z, 0.047, 0.047, (len / f) * 0.34, TINT.tube),
          put(28, 'tube2', hand.tube, M.add(wrist, M.mul(z, len * 0.72)), f, y, z, 0.058, 0.058, (len / f) * 0.32, TINT.tube),
        ],
        new Float32Array(16),
        line,
      );
    }
    /* ---------- hearts ---------- */
    heart(i, size, burst = 0) {
      if (this.hearts.length > 80) return;
      const { p, n } = this.crown(i, (Math.random() - 0.5) * 1.6, -0.6 + Math.random() * 0.6),
        m = this.planet.globe.matrix,
        d = M.sub(p, [m[12], m[13], m[14]]),
        inn = v => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[4] * v[0] + m[5] * v[1] + m[6] * v[2], m[8] * v[0] + m[9] * v[1] + m[10] * v[2]],
        a = Math.random() * TAU,
        v = burst ? 1.1 + Math.random() * 0.9 : 0.35;
      this.hearts.push({
        p: inn(d),
        v: inn(M.add(M.mul(n, burst ? 1.2 + Math.random() : 0.5), [Math.sin(a) * v, burst ? 0.8 : 0.3, Math.cos(a) * v])),
        t: 0,
        life: 1 + Math.random() * 0.5,
        size: size * (0.8 + Math.random() * 0.6),
        tilt: (Math.random() - 0.5) * 0.7,
        seed: Math.random() * 9,
      });
    }
    fly(dt) {
      let w = 0;
      for (const h of this.hearts) {
        h.t += dt;
        if (h.t > h.life) continue;
        const up = M.norm(h.p),
          k = Math.exp(-2.6 * dt);
        h.v = M.add(M.mul(h.v, k), M.mul(up, 1.5 * dt));
        h.p = M.add(h.p, M.mul(h.v, dt));
        this.hearts[w++] = h;
      }
      this.hearts.length = w;
    }
    heartList(out) {
      let n = 0;
      for (const h of this.hearts) {
        const o = n++ * CARD_FLOATS,
          q = h.t / h.life;
        out[o] = h.p[0];
        out[o + 1] = h.p[1];
        out[o + 2] = h.p[2];
        out[o + 3] = h.size * Math.min(1, h.t * 9, (1 - q) * 4) * (1 + 0.12 * Math.sin(h.t * 14 + h.seed));
        out[o + 4] = 1;
        out[o + 5] = 1;
        out[o + 6] = h.tilt + Math.sin(h.t * 3 + h.seed) * 0.16;
        out[o + 7] = 0;
      }
      return n;
    }
  }

  /* ---------- the voices ----------
   * Real cats: every call and the purr were recorded from living ones, and given to everybody (CC0) by the people named below.
   * They are all on one tape: a click that tells where it begins, the calls one after another, and a purr that goes round. */
  const TAPE = {
    mark: 0.06, // where the click is
    // where it starts, how long it is, how high the voice is (Hz), how slow and how fast it may run and still be a cat's,
    // and what it is good for: c calling out · a coming up to somebody · p being touched · b melting
    calls: [
      [0.13, 0.755, 889, 0.86, 1.06, 'cap'], // meow-1 — nathan-osman, freesound 686775
      [0.955, 0.77, 928, 0.86, 1.06, 'cb'], // New Cat Meow 1 — steffcaffrey, freesound 479272
      [1.795, 0.56, 1093, 0.84, 1.0, 'cap'], // Cute Kitten Meow — Breviceps, freesound 448084
      [2.425, 0.6, 832, 0.86, 1.15, 'cap'], // Kitten meows — Luke100000, freesound 476918
      [3.095, 0.59, 934, 0.86, 1.03, 'cap'], // the same
      [3.755, 0.68, 1132, 0.84, 1.1, 'c'], // Kitten Meowing — lolamadeus, freesound 196251
      [4.505, 0.76, 1104, 0.84, 1.0, 'cb'], // the same
      [5.335, 0.48, 1157, 0.84, 0.96, 'cap'], // Kitten mewing — XxTamisxx, freesound 735643
      [5.885, 0.71, 1114, 0.84, 0.94, 'cb'], // Kitten, Meow — Nicholas A. Judy, The Designer's Choice UCS Collection
      [6.665, 0.5992, 609, 0.92, 1.38, 'cap'], // Cat Meowing — qubodup, freesound 813113
      [7.3342, 0.4, 702, 0.88, 1.25, 'cap'], // Kitten — luisdigital, freesound 691890
      [7.8042, 0.45, 703, 0.88, 1.15, 'cap'], // Kitten — luisdigital, freesound 691892
      [8.3242, 1, 605, 0.9, 1.28, 'c'], // cat meow — tuberatanka, freesound 110011
      [9.3942, 0.72, 593, 0.9, 1.12, 'cb'], // cat meow short — skymary, freesound 412017
      [10.1842, 0.85, 490, 0.95, 1.25, 'cpb'], // Sugar — sokworks, freesound 866536
      [11.1042, 0.88, 434, 0.92, 1.18, 'cb'], // Sugar — sokworks, freesound 866535
      [12.0542, 0.67, 402, 0.9, 1.28, 'cab'], // Cat_Meow — Countrygirls13, freesound 763906
      [12.7942, 1.065, 538, 0.88, 1.1, 'b'], // Sugar — sokworks, freesound 866534
      [13.9292, 0.6495, 399, 0.95, 1.45, 'cp'], // One year old cat — Lukey1028, freesound 732520
    ],
    purr: [14.7287, 3.94], // three breaths — Cat purr, Joseph Sardin, bigsoundbank 0436
    sound:
      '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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//tIxGoDwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//tIxIwDwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
  };

  /* ---------- what it sounds like ---------- */
  const between = (a, b) => a + Math.random() * (b - a);
  let reel = null, // the tape, read: { buffer, lag }
    reading = null;
  // Read once, while the screen is still white. How late the click comes tells how much silence this browser puts in front.
  const readTape = () =>
    (reading ||= (async () => {
      const text = atob(TAPE.sound),
        bytes = new Uint8Array(text.length);
      for (let i = 0; i < bytes.length; i++) bytes[i] = text.charCodeAt(i);
      const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext,
        buffer = await new Promise((ok, no) => {
          new Off(1, 1, 44100).decodeAudioData(bytes.buffer, ok, no)?.catch?.(() => {});
        }),
        d = buffer.getChannelData(0);
      let at = 0;
      for (let i = 1, n = buffer.sampleRate * 0.2; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[at])) at = i;
      reel = { buffer, lag: at / buffer.sampleRate - TAPE.mark };
    })().catch(e => console.warn('PURR sound:', e?.message || e)));
  class Voice {
    static of(audio) {
      return audio ? (audio.catVoice ||= new Voice(audio)) : null;
    }
    constructor(audio) {
      this.a = audio;
      this.busy = 0;
      this.last = -9;
      this.nextCall = 1;
      this.lastStep = -9;
      this.past = {}; // the calls heard last, for each use
      this.lately = []; // and altogether
    }
    get ready() {
      const a = this.a;
      if (!a.live() || !reel) return false;
      if (this.ctx !== a.ctx) this.build();
      return true;
    }
    // the sounds that go on: the purr and the hand on the fur. They run all the time, at no loudness.
    build() {
      this.busy = 0;
      const a = this.a,
        c = (this.ctx = a.ctx),
        gain = (v = 0) => {
          const g = c.createGain();
          g.gain.value = v;
          return g;
        };
      const src = (this.purrSource = c.createBufferSource());
      src.buffer = reel.buffer;
      src.loop = true;
      src.loopStart = reel.lag + TAPE.purr[0];
      src.loopEnd = src.loopStart + TAPE.purr[1];
      this.purrGain = gain();
      src.connect(this.purrGain);
      this.purrGain.connect(a.master);
      src.start(0, src.loopStart);
      const fur = c.createBufferSource(),
        band = (this.furBand = c.createBiquadFilter());
      fur.buffer = a.noise;
      fur.loop = true;
      band.type = 'bandpass';
      band.frequency.value = 1100;
      band.Q.value = 0.8;
      this.furGain = gain();
      fur.connect(band);
      band.connect(this.furGain);
      this.furGain.connect(a.master);
      fur.start();
    }
    say(use, { pan = 0, near = 1, pitch = 1 } = {}, loud = 1) {
      if (!this.ready) return false;
      const c = this.ctx,
        now = c.currentTime,
        level = 1.7 * near * loud;
      if (this.busy >= 6 || now - this.last < 0.08 || level < 0.01) return false;
      // a voice for the size of this cat, lower when it melts, and rather none of those just heard
      const want = 780 * Math.pow(pitch, 1.15) * (use === 'b' ? 0.8 : 1) * between(0.93, 1.07),
        fit = TAPE.calls.filter(w => w[5].includes(use)),
        past = (this.past[use] ||= []);
      let call = null,
        least = Infinity;
      for (const w of fit) {
        const r = want / w[2],
          off = Math.abs(Math.log(r / M.clamp(r, w[3], w[4]))) + Math.random() * 0.2 + (past.includes(w) ? 0.4 : 0) + (this.lately.includes(w) ? 0.4 : 0);
        if (off < least) [call, least] = [w, off];
      }
      past.push(call);
      if (past.length > fit.length / 2) past.shift();
      this.lately.push(call);
      if (this.lately.length > 4) this.lately.shift();
      this.last = now;
      this.busy++;
      const s = c.createBufferSource(),
        air = c.createBiquadFilter(),
        g = c.createGain();
      s.buffer = reel.buffer;
      s.playbackRate.value = M.clamp(want / call[2], call[3], call[4]);
      air.type = 'lowpass'; // far away, less of the bright part arrives
      air.Q.value = 0.3;
      air.frequency.value = 1800 + 11000 * near;
      g.gain.value = level;
      s.connect(air);
      air.connect(g);
      g.connect(this.a.spot(pan, 1));
      s.onended = () => {
        this.busy--;
        for (const n of [s, air, g]) n.disconnect();
      };
      s.start(now, reel.lag + call[0], call[1]);
      return true;
    }
    pat(at) {
      if (!this.ready) return;
      this.a.noiseHit(0.1, 0.24 * at.near, 700, null, 'lowpass', 180);
      this.say('p', at, 0.75);
    }
    melt(at) {
      if (!this.ready) return;
      this.say('b', at, 1.1);
      // five drops going up
      [784, 988, 1175, 1568, 1976].forEach((f, i) => this.a.tone(f, 0.16, 0.034, f * 1.02, null, 'sine', 0.1 + i * 0.065));
    }
    tick(dt, world) {
      if (!this.ready) return;
      const ship = world.vehicle,
        H = world.herd,
        t = this.ctx.currentTime,
        cat = ship.cat,
        stroked = cat >= 0 && (H.mode[cat] === PET || H.mode[cat] === MELT),
        deep = stroked ? Math.min(1, 0.35 + ship.joy / JOY) : 0;
      this.a.ambience(dt, 0, 0, 'eden', 0.016);
      this.purrGain.gain.setTargetAtTime(deep * 0.5, t, stroked ? 0.25 : 0.5);
      if (stroked) this.purrSource.playbackRate.setTargetAtTime(M.clamp(ship.at(cat).pitch, 0.88, 1.18), t, 0.1);
      this.furGain.gain.setTargetAtTime(stroked ? Math.min(0.07, ship.rub * 0.014) : 0, t, 0.04);
      this.furBand.frequency.setTargetAtTime(800 + Math.min(6, ship.rub) * 160, t, 0.05);
      // what happens among them
      const heard = H.heard;
      for (let q = 0; q < heard.length; q += 2) {
        const kind = heard[q],
          at = ship.at(heard[q + 1]);
        if (kind > 1) this.say('a', at, 0.9);
        else if (at.near > 0.4 && t - this.lastStep > 0.09 && Math.random() < at.near) {
          // soft paws: hardly anything going up, a little more coming down
          this.lastStep = t;
          this.a.noiseHit(kind ? 0.07 : 0.045, (kind ? 0.16 : 0.05) * at.near, kind ? 520 : 420, null, 'lowpass', 150);
        }
      }
      // somebody always has something to say, less while one of them is purring
      this.nextCall -= dt;
      if (this.nextCall <= 0 && H.act.length) {
        this.nextCall = cat >= 0 ? between(0.8, 2.2) : between(0.45, 1.5);
        // now one close by, now one from somewhere back there
        let i = 0,
          d = Infinity;
        for (let n = Math.random() < 0.6 ? 4 : 1; n > 0; n--) {
          const j = H.act[(Math.random() * H.act.length) | 0],
            l = Math.hypot(H.la[j], H.lc[j]);
          if (l < d) [i, d] = [j, l];
        }
        // the one that calls stretches a little
        if (i !== cat && H.mode[i] !== DOZE && this.say('c', ship.at(i), cat >= 0 ? 0.5 : 0.75)) H.sv[i] -= 1.5;
      }
    }
    hush() {
      if (!this.ctx || this.ctx !== this.a.ctx) return;
      const t = this.ctx.currentTime;
      this.purrGain?.gain.setTargetAtTime(0, t, 0.06);
      this.furGain?.gain.setTargetAtTime(0, t, 0.03);
    }
  }

  /* ---------- the world ---------- */
  const ENV = {
    fog: [0.6, 0.8, 0.92],
    fogD: 0,
    ambient: 0.8,
    sun: SUN,
    sunK: 1,
    noShadows: true,
    tint: [0.4, 0.4, 0.4], // for the cockpit, which is lit as everywhere else
    skyTop: [0.13, 0.4, 0.72],
    skyHorizon: [0.62, 0.8, 0.92],
    skyCloud: [0.95, 0.96, 0.98],
    // Drawn like a picture book: the colours come out as they are written, lines stay clean, and nothing glows.
    look: [3.2, 1, 1],
    glow: 0,
    soft: 1,
    sharp: 1.5,
  };
  (K.SurfaceAtmospheres ||= {})[ID] = ENV;
  // white cats behind white letters: the readouts at the bottom get a ground of their own here
  if (!document.getElementById('purr-css')) {
    const st = document.createElement('style');
    st.id = 'purr-css';
    st.textContent =
      'body.purr #controlHint:not(:empty),body.purr #status{background:#06141aa3;border-radius:3px;padding:5px 11px}body.purr #status{margin-left:-11px}' +
      'body.purr #statusTitle,body.purr #controlHint{color:#dbe7e4}' +
      'body.purr.falling #touchFire,body.purr.falling #controlHint{visibility:hidden}';
    document.head.append(st);
  }
  // The seeded index stays with a cat as it moves. Keep the original total (older
  // saves had no identities) and encode sorted gaps in the save's small alphabet.
  // Each digit carries four bits and a continuation flag. 'w' extends a run.
  const petRow = /^pc[0-9a-z]{3}[0-9a-w]{1,11}$/;
  function rememberPets(flags) {
    let text = '', next = 0;
    const number = n => {
      while (n >= 16) {
        text += B36[16 + (n & 15)];
        n >>>= 4;
      }
      text += B36[n];
    };
    for (let i = 0; i < flags.length; i++) {
      if (!flags[i]) continue;
      number(i - next);
      let start = i;
      while (flags[i + 1]) i++;
      if (i - start > 2) {
        text += 'w';
        number(i - start);
      } else text += '0'.repeat(i - start);
      next = i + 1;
    }
    const rows = [];
    for (let j = 0; j < text.length; j += 11)
      rows.push('pc' + rows.length.toString(36).padStart(3, '0') + text.slice(j, j + 11));
    return rows;
  }
  function restorePets(flags, saved, total) {
    flags.fill(0);
    const rows = saved.filter(t => typeof t === 'string' && petRow.test(t)).sort();
    let next = 0, n = 0, shift = 0, run = false;
    for (let j = 0; j < rows.length; j++) {
      // A server copy can end early. Never interpret a later piece at the wrong offset.
      if (parseInt(rows[j].slice(2, 5), 36) !== j) break;
      for (const c of rows[j].slice(5)) {
        if (c === 'w') {
          if (shift || run || !next) return;
          run = true;
          continue;
        }
        const v = B36.indexOf(c);
        n |= (v & 15) << shift;
        if (v >= 16) {
          if ((shift += 4) > 12) return;
          continue;
        }
        const start = run ? next : next + n, end = run ? next + n : start + 1;
        if (end > flags.length || end <= start || end - start > total) return;
        flags.fill(1, start, end);
        total -= end - start;
        next = end;
        n = shift = 0;
        run = false;
      }
    }
  }
  let herd = null; // the cats stay where they were between one visit and the next
  class Purr extends K.Surface {
    constructor(game, def) {
      super(game, def, {
        seed: 20,
        rulerName: '없음',
        areaLabel: 'PURR / SURFACE',
        regionName: '고양이 서식지',
        afterLabel: '고양이 서식지',
        environment: ENV,
        noInfest: true,
        arrivalNote: '여기서는 쓰다듬기만 됩니다.',
        hover: 1.55,
        ceiling: 150,
        controls: {
          hint: '<kbd>W A S D</kbd> 수평 비행　<kbd>Space</kbd><kbd>C</kbd> 고도　좌클릭 꾹 · 쓰다듬기　마우스 · 손 움직이기　<kbd>Shift</kbd> 가속',
          fire: '쓰다듬기',
          fireNote: '꾹 누르기',
        },
      });
      this.gentle = true;
      this.number = def.number || def.name;
      const tokens = Array.isArray(this.state.destroyed) ? this.state.destroyed : [];
      const saved = tokens.find(t => typeof t === 'string' && /^pet-[0-9a-z]{1,8}$/.test(t));
      this.stroked = saved ? parseInt(saved.slice(4), 36) || 0 : 0;
      this.surfaceShown = false; // construction alone must not reveal this world in a save
      this.initialize();
      restorePets(this.herd.pet, tokens, this.stroked);
    }
    initialize() {
      const engine = this.game.engine;
      Easel.of(engine).ready();
      this.globe = this.root.globe = newBall(this);
      this.root.ownSky = true;
      const low = engine.quality === 'low';
      if (!herd) herd = new Herd(low);
      else herd.setQuality(low);
      this.herd = herd;
      for (const i of herd.act) herd.sleep(i);
      herd.act.length = 0;
      this.ruler = { kind: 'ruler', id: ID + '-ruler', node: this.root, head: this.root, p: [0, -4000, 0], radius: 0, hp: 0, maxHp: 1, alive: false, captured: true };
      const at = [-110, -30];
      this.spawn = { p: [at[0], this.floor(...at) + 2.7, at[1]], yaw: 0, pitch: -0.2 };
      this.vehicle = new Petter(this.game, this);
      this.vehicle.p = this.spawn.p.slice();
      this.vehicle.yaw = this.vehicle.lastYaw = this.spawn.yaw;
      this.vehicle.pitch = this.spawn.pitch;
      this.sound = Voice.of(this.game.audio);
      this.picture = new Picture(this);
      const painter = group(this.root);
      painter.paint = e => this.picture.paint(e);
      this.createFX();
      this.keepScale = engine.resolutionScale;
      document.body.classList.add('purr');
      return this;
    }
    // Shapes, shaders and voices are made ready while the screen is still white.
    async prepare() {
      // Decode alongside modelling and shader compilation. Only audio is optional.
      const voices = readTape();
      model();
      await Promise.race([voices, new Promise(r => setTimeout(r, 3000))]);
    }
    readyToDraw() {
      return Easel.of(this.game.engine).ready();
    }
    onSurfaceShown() {
      this.surfaceShown = true;
      this.keep();
    }
    height(x, z) {
      return this.floor(x, z);
    }
    floor(x, z) {
      return this.globe.floor(this.globe.frame(x, z).up);
    }
    raycast() {
      return null;
    }
    collide() {}
    infest() {}
    // The way down: from where the whole ball can be seen, to in among them.
    approach(ship, q) {
      const s = this.spawn,
        e = 1 - Math.pow(1 - q, 2.2);
      ship.p = [s.p[0], s.p[1] + 150 * (1 - e) * (1 - e * 0.35), s.p[2] + 80 * (1 - e)];
      ship.yaw = s.yaw;
      ship.pitch = M.lerp(-1.32, s.pitch, smooth(0.1, 1, q));
    }
    count() {
      this.stroked++;
      this.petRows = null;
    }
    update(dt, input) {
      this.time += dt;
      // On the way down there is nothing to read yet. Who lives here is to be seen first.
      const falling = this.game.descent > 0;
      if (!falling && !this.surfaceShown && !this.game.busy && this.game.drawn && !this.game.landing?.first && !document.hidden)
        this.onSurfaceShown();
      if (falling !== this.falling) {
        this.falling = falling;
        this.areaLabel = (falling ? this.number : 'PURR') + ' / SURFACE';
        this.regionName = falling ? '지표' : '고양이 서식지';
        document.body.classList.toggle('falling', falling);
      }
      this.vehicle.update(dt, input);
      if (this.game.mode !== 'planet' || this.disposed) return;
      const W = this.vehicle.view();
      const low = this.game.engine.quality === 'low';
      if (this.herd.low !== low) this.herd.setQuality(low);
      this.herd.muster(W);
      this.herd.step(dt, W);
      this.vehicle.settle(dt);
      this.sound?.tick(dt, this);
      this.game.ui.setSignal(falling ? null : this.stroked, '쓰다듬은 고양이');
    }
    keep() {
      const data = this.game.save.data;
      this.petRows ||= rememberPets(this.herd.pet);
      data.planetStates[ID] = { destroyed: ['pet-' + this.stroked.toString(36), ...this.petRows], visited: true };
      if (!data.visited.includes(ID)) data.visited.push(ID);
    }
    snapshot() {
      if (this.surfaceShown && !this.disposed) this.keep();
    }
    dispose() {
      if (this.disposed) return;
      this.sound?.hush();
      document.body.classList.remove('purr', 'falling');
      this.game.engine.resolutionScale = Math.max(this.game.engine.resolutionScale, this.keepScale || 0);
      super.dispose();
    }
  }
  K.Planets[ID] = Purr;
  (K.OrbitPainters ||= {})[ID] = paintOrbit;
})((window.KO ||= {}));
