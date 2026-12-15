/* @surface {"id":"eden","name":"에덴","shortName":"EDEN","description":"정원 도시 · 황금 왕좌와 태양왕의 머리가 남아 있습니다.","rulerName":"태양왕 아우렐","trophyNote":"에덴의 일곱 번째 왕. 왕관은 여전히 머리에 붙어 있다.","species":"eden"} */
/* EDEN / 01: a tranquil garden-world, with a crown that can be taken.
 * Runs on the shared surface simulation. Building IDs and layout are unchanged from 0.1.x saves. */
(function (K) {
  'use strict';
  const { M, mesh, group } = K;
  const IVORY = '#cdd8bb',
    GOLD = '#bca05b',
    DARK = '#394e46';
  // A new Eden site has its own durable ID, local buildings and households.
  const SETTLEMENTS = [
    { id: 'tidewatch', name: '물때 마을', x: 0, z: 3550, altitude: 10, firstSlot: 101, lastSlot: 108 },
    { id: 'farlight', name: '먼불 마을', x: 17800, z: -900, firstSlot: 120 },
  ];

  // Far Light lies on the unmodified night-side slope. Its only road is a footpath.
  // Add it AFTER populate(): neither the list of legacy slots nor the seeded draw order can change.
  const TIMBER = '#493b37', BRASS = '#e19b56', LAMP = '#ffac48', BLUE = '#73ecde';
  const TAU = Math.PI * 2;
  class FarLight {
    constructor(eden, site) {
      this.e = eden;
      this.site = site;
      const saved = eden.state.farlight;
      this.answered = saved?.answered === true;
      this.circuit = saved?.circuit === true;
      this.alarmed = saved?.alarmed === true;
      this.watch = [];
      this.pumps = [];
      this.windows = [];
      this.lanterns = [];
      this.arc = this.phase = this.travel = 0;
      this.hold = 0;
      this.elapsed = 0;
      const first = eden.buildings.length;
      this.build();
      this.solids = eden.buildings.slice(first);
      eden.residents.buildGrid();
      this.assignWork();
      this.hud = typeof document === 'undefined' ? null : document.getElementById('edenBearing');
      if (this.hud) {
        this.arrow = this.hud.querySelector('i');
        this.label = this.hud.querySelector('span');
        this.value = this.hud.querySelector('b');
      }
    }
    point(dx, dz) {
      const x = this.site.x + dx, z = this.site.z + dz;
      return [x, this.e.height(x, z), z];
    }
    solid(id, x, z, w, h, style) {
      const b = this.e.building(this.site.id + '-' + id, this.point(x, z), w, h, style, style === 'beacon' ? 215 : 105);
      b.occ = b.cap = 0;
      // Bed the sill into the actual triangle under the uphill AND downhill edges.
      mesh(b.node, 'box', [0, -0.52, 0], [w, 2.1, w], '#465353');
      return b;
    }
    cottage(id, x, z, turn, roof) {
      const b = this.solid(id, x, z, 11, 7.35, 'cottage');
      const g = group(b.node);
      g.r[1] = turn;
      mesh(g, 'box', [0, 2.55, 0], [10, 4.2, 8.8], '#dfbe8c');
      mesh(g, 'box', [0, 0.86, 0], [10.3, 0.8, 9.1], TIMBER);
      mesh(g, 'box', [0, 5.1, 0], [10, 1.3, 5], TIMBER);
      mesh(g, 'box', [0, 6.05, 0], [10, 0.7, 2.2], TIMBER);
      for (const s of [-1, 1]) {
        mesh(g, 'box', [0, 5.47, s * 2.56], [11.7, 0.54, 6.15], roof).r[0] = s * 0.47;
        mesh(g, 'box', [s * 4.68, 2.42, 4.45], [0.36, 4.1, 0.35], TIMBER);
        mesh(g, 'box', [s * 3.1, 2.68, 4.44], [2.6, 1.95, 0.18], TIMBER);
        for (const t of [-1, 1])
          this.windows.push({ b, order: id, light: mesh(g, 'box', [s * 3.1 + t * 0.54, 2.68, 4.61], [0.92, 1.51, 0.17], LAMP, { em: 0.42 }) });
      }
      mesh(g, 'box', [0, 6.88, 0], [11.85, 0.35, 0.48], BRASS);
      mesh(g, 'box', [0, 2.15, 4.48], [2.3, 3.32, 0.25], TIMBER);
      mesh(g, 'box', [0, 3.96, 4.87], [3, 0.24, 1.4], roof);
      mesh(g, 'box', [0, 0.53, 4.98], [3, 0.31, 1.08], '#a69b7b');
      mesh(g, 'box', [3.4, 6.2, -2], [1.22, 3.4, 1.2], '#775544');
      mesh(g, 'box', [3.4, 7.92, -2], [1.52, 0.35, 1.48], TIMBER);
      this.e.finishBuilding(b);
    }
    pump(id, x, z, turn) {
      const b = this.solid(id, x, z, 12, 17.8, 'windpump');
      const g = group(b.node);
      g.r[1] = turn;
      mesh(g, 'taper', [0, 1.38, 0], [11.1, 1.8, 11.1], '#ab6745');
      mesh(g, 'lowCyl', [0, 2.3, 0], [8.5, 0.12, 8.5], '#379a9c', { em: 0.45 });
      mesh(g, 'frustum', [0, 7.24, 0], [4.8, 10.2, 4.8], '#ba9164');
      mesh(g, 'lowCone', [0, 13.15, 0], [4.7, 2.5, 4.7], '#327676');
      mesh(g, 'lowCyl', [0, 11.94, 1.45], [1, 3.5, 1], TIMBER).r[0] = Math.PI / 2;
      const wheel = group(g, [0, 11.94, 3.1]);
      for (let i = 0; i < 6; i++) {
        const blade = group(wheel);
        blade.r[2] = i * TAU / 6;
        mesh(blade, 'box', [0, 3.08, 0], [0.21, 6, 0.2], TIMBER);
        mesh(blade, 'box', [0.68, 4, 0], [1.35, 3.9, 0.12], '#ffe6ae', { em: 0.14 }).r[1] = 0.32;
        mesh(blade, 'box', [0.68, 5.55, 0], [1.4, 0.55, 0.18], '#cf5738').r[1] = 0.32;
      }
      mesh(wheel, 'lowSphere', [0, 0, 0.2], [1.8, 1.8, 1.5], LAMP, { em: 0.85 });
      this.pumps.push({ b: this.e.finishBuilding(b), wheel });
    }
    beacon() {
      const b = this.solid('watch', -37, -4, 12, 33, 'beacon');
      const g = b.node;
      mesh(g, 'frustum', [0, 4.5, 0], [11.6, 8.4, 11.6], '#bb6844');
      mesh(g, 'taper', [0, 16.6, 0], [6.6, 17, 6.6], '#e7d3a5');
      for (const y of [8.8, 16, 24.2, 29.8])
        mesh(g, 'cylinder', [0, y, 0], [y > 23 ? 10.5 : 7, 0.8, y > 23 ? 10.5 : 7], TIMBER);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8;
        mesh(g, 'lowCyl', [Math.sin(a) * 4.1, 27, Math.cos(a) * 4.1], [0.33, 5.6, 0.33], BRASS);
        mesh(g, 'box', [Math.sin(a) * 3.15, 12.4, Math.cos(a) * 3.15], [0.63, 3.1, 0.32], LAMP, { em: 0.65 }).r[1] = a;
      }
      mesh(g, 'cone', [0, 31.9, 0], [11.5, 4, 11.5], '#277274');
      mesh(g, 'lowSphere', [0, 34, 0], [1.25, 1.25, 1.25], BRASS);
      this.lens = mesh(g, 'cylinder', [0, 27.05, 0], [6.95, 4.9, 6.95], LAMP, { em: 1 });
      this.halo = mesh(g, 'lowSphere', [0, 27, 0], [14, 13, 14], LAMP, { em: 1, alpha: 0.12 });
      this.tower = this.e.finishBuilding(b);
    }
    build() {
      this.beacon();
      this.cottage(0, -36, -29, Math.PI / 2, '#397e78');
      this.cottage(1, -12, -31, 0, '#bb543b');
      this.cottage(2, -34, 25, Math.PI / 2, '#ae4f38');
      this.cottage(3, -10, 33, Math.PI, '#307873');
      this.cottage(4, 11, 37, Math.PI, '#9f4632');
      this.pump('east', 39, 3, -Math.PI / 2);
      this.pump('lower', 48, 34, Math.PI);
      // No flat plaza across the slope. Short, individually grounded pavers lead
      // from both cisterns to the houses. Keep the diagonal approach to the yard clear.
      const rng = M.rand(78124);
      const path = (x, z, dx, dz, count) => {
        for (let i = 0; i < count; i++) {
          const p = this.point(x + dx * i + rng() * 0.55, z + dz * i + rng() * 0.55);
          p[1] -= 0.08;
          mesh(this.e.root, 'hex', p, [2.7, 0.34, 2.5], i % 3 ? '#bda378' : '#928469').r[1] = rng();
        }
      };
      path(-24, -5, 2.95, 0.34, 19);
      path(-16, -22, 0.06, 2.9, 17);
      path(-10, 23, 2.9, 0, 21);
      path(28, 4, 0, 2.9, 6);
      // The yard answers in two sweeps of light, visible even with the sound muted.
      // Leave gaps at the doorsteps and where the families cross the lamp row.
      const lane = [-20, -15, -10.5, -2.5, 2, 6.5, 11, 15.5, 19.5, 27.5];
      for (const [i, x] of lane.entries()) {
        const g = group(this.e.root, this.point(x, -7.5 + i * 0.67));
        mesh(g, 'lowCyl', [0, 0.36, 0], [0.52, 1, 0.52], TIMBER);
        mesh(g, 'lowCone', [0, 1.64, 0], [1.34, 0.6, 1.34], '#82482e');
        const light = mesh(g, 'lowCyl', [0, 1.07, 0], [0.91, 0.7, 0.91], BLUE);
        const pool = mesh(g, 'lowDisc', [0, 0.065, 0], [4, 0.04, 4], BLUE, {type: 6, alpha: 0.09});
        this.lanterns.push({ p: g.p, light, pool });
      }
      // Tufts of wind-bent rushes on the downhill side, sparse beyond the last house.
      for (let i = 0; i < 38; i++) {
        const a = rng() * TAU, d = 55 + rng() * 43;
        const patch = group(this.e.root, this.point(d * Math.sin(a), d * Math.cos(a)));
        for (let j = 0; j < 4; j++)
          mesh(patch, 'lowCone', [rng() * 3, 0.5, rng() * 3], [0.53, 1.65 + rng(), 0.58],
            j === 0 ? '#d6a24e' : '#83a56c').r[2] = 0.25 + rng() * 0.36;
      }
    }
    assignWork() {
      // Source slots, never list indices. A missing passenger leaves a vacant job.
      // Each route runs along a clear lane, between a doorstep and its work station.
      const routes = [
        [-27, -16, -27, 2], [-24, -26, -23, -6],
        [-12, -22, 27, 0], [-24, 24, -26, 7],
        [-9, 23, 30, 9], [10, 26, 39, 25],
        [19, 22, 30, 3], [29, -4, 47, -7],
        [46, 24, 34, 13], [-5, 14, -8, -19],
      ];
      for (const r of this.e.residents.list) {
        const i = Number(r.sourceSlot) - this.site.firstSlot;
        if (r.child || !routes[i]) continue;
        const [x, z, u, v] = routes[i];
        for (const person of [r, r.kid]) {
          if (!person) continue;
          const offset = person.child ? 1.55 : 0;
          person.p = this.point(x + offset, z);
          person.node.p = person.p.slice();
          person.tx = person.p[0];
          person.tz = person.p[2];
          person.home = [person.tx, person.tz];
          person.noticeAt = 0;
          person.moving = false;
          person.duty = { i, stops: [[x + offset, z], [u + offset, v]], next: 1, wait: (i * 1.7) % 6 };
          this.watch.push(person);
        }
      }
    }
    think(r, dt, ship, crowd) {
      // The northern crowd's 'broken' or 'wary' flag cannot travel across the ocean.
      // Local danger, a parent in distress and planetary ruin still take precedence.
      if (r.grieve > 0 || r.fear > 0 || r.state === 'flee' || r.state === 'hide' || r.state === 'beg' ||
          crowd.mode === 'beg' || Math.hypot(r.p[0] - this.site.x, r.p[2] - this.site.z) > 130) return false;
      if (this.alarmed) {
        if (r.state === 'gather') crowd.begin(r, 'wander');
        // A saved local alarm need not imply a planet-wide casualty.
        if (crowd.mode !== 'first') return false;
        if (Math.hypot(ship.p[0] - r.p[0], ship.p[2] - r.p[2]) < 55 && ship.p[1] - r.p[1] < 45)
          return crowd.frighten(r, ship.p[0], ship.p[2], 6);
      }
      const job = r.duty;
      const watching = !this.alarmed && this.elapsed > 0.14 + (job.i % 5) * (this.answered ? 0.1 : 0.45) &&
        (this.elapsed < 11 || job.i === 0);
      if (watching) {
        if (r.state !== 'gather' && !r.child && job.i % 4 === 0) crowd.say(r, 'call', 0.93 + job.i * 0.025);
        r.state = 'gather';
        r.moving = false;
        r.speed = M.damp(r.speed, 0, 8, dt);
        crowd.face(r, ship.p[0], ship.p[2], dt, 3);
        return true;
      }
      r.state = 'wander';
      const child = r.child && r.parent?.alive && !r.parent.gone;
      if (job.wait > 0 && !child) {
        job.wait -= dt;
        r.moving = false;
        r.speed = M.damp(r.speed, 0, 9, dt);
        const focus = job.next ? job.stops[1] : job.stops[0];
        crowd.face(r, this.site.x + focus[0], this.site.z + focus[1], dt);
        return true;
      }
      const [x, z] = job.stops[job.next];
      r.tx = child ? r.parent.p[0] + 1.55 : this.site.x + x;
      r.tz = child ? r.parent.p[2] + 0.45 : this.site.z + z;
      const dx = r.tx - r.p[0], dz = r.tz - r.p[2];
      r.moving = Math.hypot(dx, dz) > (child ? 0.28 : 0.42);
      if (r.moving) crowd.move(r, dx, dz, child ? r.sp.jog : r.sp.walk * r.speedK, dt, 4);
      else {
        r.speed = M.damp(r.speed, 0, 8, dt);
        if (!child) {
          job.next = 1 - job.next;
          job.wait = 3 + job.i % 4;
        }
      }
      return true;
    }
    pose(r, q, t) {
      // Hand on a winding crank at the watch, two arms dipping at the cistern.
      if (r.state !== 'wander' || r.moving || r.child || r.duty.wait <= 0 || r.grieve > 0 ||
          this.alarmed || this.e.ruin) return false;
      const turn = Math.sin(t * 3 + r.phase);
      if (r.duty.i < 2) {
        q.aRx = -1.4 + turn * 0.48;
        q.eR = 0.8 + Math.cos(t * 3 + r.phase) * 0.55;
        q.hdp = -0.48;
      } else {
        q.tp = 0.26 + turn * 0.23;
        q.hdp = 0.29;
        q.aLx = q.aRx = -0.9 + turn * 0.33;
        q.eL = q.eR = 0.69;
      }
      return true;
    }
    // Angles are measured against the pilot's transported heading, never by
    // subtracting the north and south maps' x/z coordinates.
    guide(text, target, distance, progress = 0) {
      const el = this.hud;
      if (!el) return;
      el.hidden = !text;
      if (!text) return;
      const { arrow, label, value } = this;
      if (this.message !== text) {
        GameLocale.setText(label, text);
        this.message = text;
      }
      el.style.setProperty('--reply', Math.min(100, progress * 100) + '%');
      arrow.hidden = !target;
      if (target) {
        const ship = this.e.vehicle, frame = this.e.globe.frame(ship.p[0], ship.p[2]);
        const turn = Math.atan2(M.dot(frame.right, target), -M.dot(frame.back, target)) + ship.yaw;
        arrow.style.transform = 'rotate(' + turn + 'rad)';
        arrow.classList.toggle('aligned', Math.cos(turn) > 0.9998);
      }
      const number = distance == null ? '' : distance >= 1000 ? (distance / 1000).toFixed(1) + ' km' : Math.round(distance) + ' m';
      if (value.textContent !== number) value.textContent = number;
    }
    // A signed turn about the great circle through this mission's real landing site
    // and Far Light. A U-turn cancels progress. Crossing the antipode does not flip
    // the bearing. Never award a full circuit for a jump or for circling a pole.
    track(n, dt, fromLanding) {
      const { globe, landingNormal: start } = this.e;
      this.tangent ||= M.norm(M.sub(this.site.normal, M.mul(start, M.dot(this.site.normal, start))));
      const x = M.dot(n, start), y = M.dot(n, this.tangent), phase = Math.atan2(y, x);
      const step = globe.distance(this.prev || start, n);
      if (step > 82 * dt + 2 || Math.hypot(x, y) < 0.05) this.offCourse = true;
      this.travel += step;
      this.arc += M.angle(this.phase, phase);
      this.phase = phase;
      this.prev = n;
      if (this.e.awayFromLanding && fromLanding < 80) {
        const lap = !this.offCourse && this.passed && Math.abs(this.arc) > TAU - 0.05 &&
          this.travel > TAU * globe.radius - 160;
        if (lap) this.circuit = true;
        this.arc = phase;
        this.travel = fromLanding;
        this.passed = this.offCourse = false;
        return lap;
      }
      return false;
    }
    onward(n) {
      const heading = this.direction, a = this.phase, R = this.e.globe.radius;
      const left = (TAU - heading * a) % TAU;
      const next = a + heading * Math.min(left, 0.25);
      const target = M.add(M.mul(this.e.landingNormal, Math.cos(next)), M.mul(this.tangent, Math.sin(next)));
      const remaining = this.e.globe.distance(n, target) + Math.max(0, left - 0.25) * R;
      this.guide('일주 항로', target, remaining);
    }
    update(n, dt, fromLanding) {
      const e = this.e, g = e.game;
      const d = e.globe.distance(n, this.site.normal);
      // Ignore the scripted descent, which starts 125 m behind the actual landing.
      const lap = !g.descent && this.track(n, dt, fromLanding);
      const night = 1 - M.smooth(440, 1650, d);
      // The sun is well below this horizon. Let the existing star field through.
      if (night || this.night) {
        g.engine.surface = 1 - 0.83 * night;
        g.engine.fog = [0.61 - 0.5 * night, 0.75 - 0.58 * night, 0.67 - 0.46 * night];
        this.night = night;
      }
      if (d < 115 && !this.passed) {
        this.passed = true;
        this.direction = this.arc < 0 ? -1 : 1;
      }
      if (d > 650) {
        this.elapsed = this.hold = 0;
        if (this.passed && this.answered) this.onward(n);
        else if (fromLanding > 360 && (this.tower.alive || e.discoveries.has(this.site.id)))
          this.guide(e.discoveries.has(this.site.id) ? this.site.name : '두 번의 신호', this.site.normal, d);
        else this.guide('');
        return lap;
      }
      const local = this.watch.some(r => r.alive && !r.gone && Math.hypot(r.p[0] - this.site.x, r.p[2] - this.site.z) < 115);
      if (!this.alarmed && (this.watch.some(r => r.held || r.dead || r.gone || r.fear > 0 || r.thrown) ||
          this.solids.some(b => b.hp < b.maxHp))) this.alarmed = true;
      const calm = local && !this.alarmed && !e.ruin;
      const alt = e.vehicle.p[1] - e.globe.floor(n);
      const since = this.contact(dt, d, alt, calm);
      this.animate(d, calm, since);
      if (this.answered && this.passed && (d > 115 || since >= 8)) this.onward(n);
      else if (d >= 58) this.guide(e.discoveries.has(this.site.id) ? this.site.name : '두 번의 신호', this.site.normal, d);
      else if (!calm) this.guide('');
      else if (!this.answered && alt > 25) this.guide('고도 25m 아래로', null, alt);
      else if (!this.answered) this.guide('3초 정지해 응답', null, null, this.hold / 3);
      else this.guide('');
      return lap;
    }
    contact(dt, d, alt, calm) {
      const e = this.e, g = e.game, ship = e.vehicle;
      const near = calm && d < 58 && alt <= 25 && !ship.firing && !ship.grab && !ship.pulseCooldown;
      this.elapsed = near ? this.elapsed + dt : 0;
      const idle = near && M.len(ship.velocity) < 4;
      this.hold = idle ? this.hold + dt : 0;
      if (!this.answered && this.hold >= 3) {
        this.answered = true;
        this.replyAt = e.time;
        const family = this.watch.find(r => r.child && r.alive && r.parent?.alive);
        this.speaker = family;
        if (family) e.residents.say(family, 'call');
        g.ui.toast('먼불 마을 · 첫 교신', family ? '“엄마, 저 불도 우리가 켠 거야?”' : '“저 불도 우리가 켠 거야?”', 4);
      }
      const since = this.replyAt == null ? Infinity : e.time - this.replyAt;
      if (since >= 4 && since < 5 && !this.replied) {
        this.replied = true;
        if (calm && d < 115) {
          if (this.speaker?.parent?.alive) e.residents.say(this.speaker.parent, 'call', 0.87);
          g.ui.toast('먼불 마을', '“아니. 저건 처음 보는 불이야.”', 4);
        }
      }
      return since;
    }
    animate(d, calm, since) {
      const e = this.e, g = e.game;
      for (const [i, pump] of this.pumps.entries()) if (pump.b.alive)
        pump.wheel.r[2] = e.time * (0.58 + i * 0.11) + Math.sin(e.time * 0.67) * 0.17;
      const phase = e.time % 6, flash = phase < 0.36 || (phase >= 0.78 && phase < 1.14);
      const sending = this.tower.alive && flash;
      this.lens.em = sending ? 2.3 : this.answered ? 0.94 : 0.21;
      this.halo.alpha = sending ? 0.29 : 0.025;
      if (sending && !this.lit && d < 240 && g.audio.live())
        g.audio.tone(phase < 0.5 ? 392 : 523.25, 0.95, 0.058 * (1 - d / 240));
      this.lit = sending;
      if (calm && since >= 0 && since < 1.5) {
        const beat = since < 0.78 ? 1 : 2;
        if (this.beat !== beat) {
          this.beat = beat;
          if (g.audio.live()) g.audio.tone(beat === 1 ? 523.25 : 392, 1.1, 0.065);
        }
      }
      for (const [i, { light, pool }] of this.lanterns.entries()) {
        const delay = since - Math.abs(4 - i) * 0.115;
        const pulse = delay > 0 && (delay < 0.35 || (delay > 0.78 && delay < 1.13));
        light.em = calm && this.answered ? (pulse ? 2.4 : 0.8) : 0.03;
        pool.alpha = calm && this.answered ? (pulse ? 0.52 : 0.16) : 0.04;
      }
      for (const { light, b, order } of this.windows) if (b.alive)
        light.em = !calm ? 0.12 : this.answered && since > 0.9 + order * 0.38 ? 1.65 : 0.22;
    }
  }

  // 에덴인: long ears, big dark eyes, robes dyed in strong colors.
  K.defineSpecies('eden', {
    name: '에덴인',
    dims: {
      hipY: 1.15,
      hipX: 0.27,
      legLen: 1.12,
      shoulderX: 0.56,
      shoulderY: 1.0,
      neckY: 1.18,
      upperLen: 0.6,
      foreLen: 0.55,
      depth: 0.42,
      headTop: 1.05,
    },
    scale: [0.88, 1.08],
    child: 0.56,
    walk: 1.35,
    jog: 2.7,
    run: 6.6,
    radius: 1.35,
    voice: 'eden',
    blood: '#5a1621',
    scorch: '#1d1d1b',
    capColor: '#3a1d17',
    palettes: [
      { skin: '#e6ddbd', robe: '#e29d33', accent: '#f4e6b4', dark: '#3c4a44', eye: '#112c2b', mouth: '#5c1622', ear: '#e39b8f' },
      { skin: '#dae4c3', robe: '#23958a', accent: '#d9b456', dark: '#2f3f3b', eye: '#0f2526', mouth: '#5a1824', ear: '#df9c90' },
      { skin: '#ead7b9', robe: '#c9476a', accent: '#f2dba6', dark: '#3d3438', eye: '#1b2224', mouth: '#56131f', ear: '#e7a294' },
      { skin: '#dfe7c7', robe: '#f3ecd8', accent: '#3f9a8c', dark: '#41504a', eye: '#10292a', mouth: '#5f1a24', ear: '#dc988b' },
      { skin: '#e2d8b5', robe: '#3a63b6', accent: '#e8c871', dark: '#2c3550', eye: '#121f2b', mouth: '#561522', ear: '#e09d92' },
      { skin: '#d9e1bd', robe: '#6c9d35', accent: '#f1e2a6', dark: '#35432c', eye: '#14281f', mouth: '#58171f', ear: '#dd9a8c' },
    ],
    parts: [
      [1, 'lowCone', 'robe', [0, -0.42, 0], [1.42, 1.55, 1.2]],
      [1, 'lowCyl', 'accent', [0, 0.27, 0], [0.98, 0.2, 0.82]],
      [8, 'lowCyl', 'dark', [0, -0.55, 0], [0.22, 1.0, 0.22], [0, 0, 0], 0, 1],
      [9, 'lowCyl', 'dark', [0, -0.55, 0], [0.22, 1.0, 0.22], [0, 0, 0], 0, 1],
      [8, 'box', 'dark', [0, -1.07, 0.12], [0.27, 0.16, 0.5]],
      [9, 'box', 'dark', [0, -1.07, 0.12], [0.27, 0.16, 0.5]],
      [2, 'lowSphere', 'robe', [0, 0.62, 0], [1.08, 1.3, 0.82]],
      [2, 'lowCyl', 'accent', [0, 1.06, 0], [0.74, 0.17, 0.62], [0, 0, 0], 0, 1],
      [3, 'lowSphere', 'skin', [0, 0.52, 0], [1.08, 1.0, 0.96]],
      [3, 'lowCone', 'skin', [0.48, 0.98, -0.02], [0.3, 0.95, 0.22], [0, 0, -0.5]],
      [3, 'lowCone', 'skin', [-0.48, 0.98, -0.02], [0.3, 0.95, 0.22], [0, 0, 0.5]],
      [3, 'lowCone', 'ear', [0.5, 0.95, 0.07], [0.15, 0.62, 0.06], [0, 0, -0.5], 0, 2],
      [3, 'lowCone', 'ear', [-0.5, 0.95, 0.07], [0.15, 0.62, 0.06], [0, 0, 0.5], 0, 2],
      [3, 'tinySphere', 'eye', [0.24, 0.6, 0.42], [0.3, 0.38, 0.14], [0, 0, 0], 0, 1],
      [3, 'tinySphere', 'eye', [-0.24, 0.6, 0.42], [0.3, 0.38, 0.14], [0, 0, 0], 0, 1],
      [3, 'tinySphere', '#ffffff', [0.2, 0.69, 0.49], [0.08, 0.09, 0.04], [0, 0, 0], 0.5, 2],
      [3, 'tinySphere', '#ffffff', [-0.28, 0.69, 0.49], [0.08, 0.09, 0.04], [0, 0, 0], 0.5, 2],
      [3, 'tinySphere', 'mouth', [0, 0.27, 0.45], [0.28, 0.1, 0.08], [0, 0, 0], 0, 1, null, 'mouth', 3.2],
      [3, 'lowCyl', 'accent', [0, 0.93, 0], [0.86, 0.09, 0.8], [0, 0, 0], 0.15, 2],
      [4, 'lowCyl', 'robe', [0, -0.3, 0], [0.25, 0.62, 0.25]],
      [5, 'lowCyl', 'skin', [0, -0.26, 0], [0.17, 0.52, 0.17]],
      [5, 'tinySphere', 'skin', [0, -0.58, 0], [0.24, 0.27, 0.2], [0, 0, 0], 0, 1],
      [6, 'lowCyl', 'robe', [0, -0.3, 0], [0.25, 0.62, 0.25]],
      [7, 'lowCyl', 'skin', [0, -0.26, 0], [0.17, 0.52, 0.17]],
      [7, 'tinySphere', 'skin', [0, -0.58, 0], [0.24, 0.27, 0.2], [0, 0, 0], 0, 1],
    ],
  });
  class Eden extends K.Surface {
    constructor(game, def) {
      super(game, def, {
        seed: 20260817,
        globeRadius: 2100,
        rulerName: '태양왕 아우렐',
        areaLabel: 'EDEN / 01 · SURFACE',
        regionName: '태양왕의 정원',
        afterLabel: '왕이 없는 대지',
        rubble: IVORY,
        accent: GOLD,
        spark: '#e8e5ab',
        lifeColor: '#aecba5',
        scorch: '#263d37',
        stablePhase: true,
        spawn: { p: [0, 12, 175], yaw: 0, pitch: -0.055 },
        rulerBreak: ['왕좌 붕괴', '왕의 머리를 바라보고 Q로 견인하세요.'],
      });
      this.discoveries = new Set(Array.isArray(this.state.discoveries) ? this.state.discoveries : []);
      this.settlements = SETTLEMENTS.map(site => ({
        ...site,
        normal: K.SurfaceGlobe.normal(this.config.globeRadius, site.x, site.z),
      }));
      this.initialize();
      for (const site of this.settlements) {
        if (site.id === 'farlight') this.farLight = new FarLight(this, site);
        else this.addSettlement(site);
      }
      // IDs follow the original deterministic village generator and its v0-0 … v6-0 spires.
      const names = [
        '여울 마을',
        '달그늘 마을',
        '흰돌 마을',
        '솔바람 마을',
        '해오름 마을',
        '금빛고개 마을',
        '고요숲 마을',
      ];
      this.sites = this.villages.map(({ x, z }, i) => ({
        id: 'v' + i,
        name: names[i],
        normal: this.globe.frame(x, z).up,
      }));
      this.sites.push(...this.settlements);
      this.siteThreshold = Math.cos(115 / this.globe.radius);
    }
    addSettlement(site) {
      // Build after the original seeded city and crowd. No extra residents or occupied
      // capacity enter the saved planetary census. Only these local households move.
      for (let i = 0; i < 7; i++) {
        const angle = (2 * Math.PI * i) / 7;
        const x = site.x + 65 * Math.sin(angle),
          z = site.z + 65 * Math.cos(angle);
        const b = this.home(
          site.id + '-' + i,
          [x, this.height(x, z), z],
          i === 0 ? 11 : 14,
          i === 0 ? 35 : 13,
          i === 0 ? 'spire' : 'home',
        );
        b.cap = 0;
        b.occ = 0;
      }
      this.residents.buildGrid();
      for (const r of this.residents.list) {
        const slot = Number(r.sourceSlot);
        if (r.child || !Number.isInteger(slot) || slot < site.firstSlot || slot > site.lastSlot) continue;
        const angle = ((slot - site.firstSlot) * 2 * Math.PI) / (site.lastSlot - site.firstSlot + 1);
        const x = site.x + 27 * Math.sin(angle),
          z = site.z + 27 * Math.cos(angle);
        for (const [i, person] of [r, r.kid].entries()) {
          if (!person) continue;
          person.home = [x + i * 1.5, z];
          person.p = [person.home[0], this.height(person.home[0], z), z];
          person.node.p = person.p.slice();
          person.tx = person.p[0];
          person.tz = z;
          person.noticeAt = 0;
          person.moving = false;
        }
      }
    }
    // Original height field is also the site-selection contract for legacy village and resident IDs.
    siteHeight(x, z) {
      const r = Math.hypot(x, z),
        blend = M.smooth(290, 620, r);
      const ridge =
        Math.pow(
          Math.abs(Math.sin(x * 0.0041 + 1.3) * Math.cos(z * 0.0034) + 0.45 * Math.sin(x * 0.012 + z * 0.005)),
          2,
        ) * 165;
      return (Math.sin(x * 0.007) * Math.cos(z * 0.005) * 36 + Math.sin(x * 0.018 + z * 0.005) * 12 + ridge) * blend;
    }
    elevation(n) {
      // Continental-scale features depend only on unit XYZ, including the join between maps.
      const [x, y, z] = n;
      const continent =
        0.58 * Math.sin(3 * x + 1.1 * z) + 0.5 * Math.cos(4 * z - 1.8 * y) + 0.27 * Math.sin(7 * y + 3 * z);
      const fold = Math.sin(3.8 * z + 2.1 * x + 0.65 * Math.sin(4 * y));
      const ridge = 190 * Math.exp(-22 * fold * fold) * M.smooth(-0.18, 0.5, continent);
      const mainland = 82 * continent - 22 + ridge + 12 * Math.sin(14 * x + 4 * z) * Math.cos(11 * y - 7 * z);
      let relief = mainland;
      for (const site of this.settlements) {
        if (site.altitude == null) continue;
        const shore = this.config.globeRadius * M.dist(n, site.normal);
        if (shore < 245) relief = M.lerp(site.altitude, relief, M.smooth(75, 245, shore));
      }
      if (y < 0.3) return relief;
      const k = (2 * this.config.globeRadius) / (1 + y),
        hx = x * k,
        hz = z * k;
      return M.lerp(this.siteHeight(hx, hz), relief, M.smooth(1650, 2450, Math.hypot(hx, hz)));
    }
    height(x, z) {
      return this.globe.floor(K.SurfaceGlobe.normal(this.globe.radius, x, z));
    }
    makeTerrain() {
      this.globe = new K.SurfaceGlobe(this, this.config.globeRadius, (n) => this.elevation(n));
      this.root.globe = this.globe;
      // The moons belong to the sky over the capital; they are outside the terrain mesh.
      for (let i = 0; i < 3; i++) {
        const a = -0.7 + i * 0.23;
        const p = [Math.sin(a) * 1200, 340 + i * 110, -900 - i * 190];
        mesh(this.root, 'sphere', p, [210 - i * 30, 210 - i * 30, 210 - i * 30], i === 0 ? '#b6b7a4' : '#799d98');
      }
      const ring = mesh(this.root, 'ring', [-980, 590, -1750], [740, 740, 740], '#d6c496', { alpha: 0.4, type: 3 });
      ring.r = [0.7, 0, 0.6];
    }
    home(id, p, w, h, kind = 'home') {
      const b = this.building(id, p, w, h, kind, kind === 'spire' ? 220 : 105),
        node = b.node;
      b.radius = w * 0.7;
      if (kind === 'home') {
        mesh(node, 'cylinder', [0, h * 0.43, 0], [w, h * 0.86, w], IVORY);
        mesh(node, 'dome', [0, h * 0.83, 0], [w * 1.09, h * 0.48, w * 1.09], GOLD);
        mesh(node, 'cylinder', [0, 0.5, 0], [w * 1.24, 1, w * 1.24], DARK);
        mesh(node, 'cylinder', [0, h * 0.26, 0], [w * 1.015, 0.36, w * 1.015], '#8aaf9b');
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const win = mesh(
            node,
            'box',
            [Math.sin(a) * (w * 0.505), h * 0.55, Math.cos(a) * (w * 0.505)],
            [w * 0.2, h * 0.25, 0.12],
            '#36645f',
            { em: 0.15 },
          );
          win.r[1] = a;
          win.restEm = 0.15;
          b.glows.push(win);
        }
      } else if (kind === 'spire') {
        mesh(node, 'hex', [0, h * 0.45, 0], [w * 0.68, h * 0.9, w * 0.68], IVORY);
        mesh(node, 'hex', [0, 1, 0], [w * 1.5, 2, w * 1.5], DARK);
        mesh(node, 'cone', [0, h * 0.98, 0], [w * 0.83, h * 0.25, w * 0.83], GOLD);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const n = mesh(
            node,
            'box',
            [Math.sin(a) * w * 0.35, h * 0.5, Math.cos(a) * w * 0.35],
            [0.2, h * 0.75, 0.2],
            '#acd8b9',
            { em: 0.4 },
          );
          n.restEm = 0.4;
          b.glows.push(n);
        }
        const halo = mesh(node, 'torus', [0, h * 0.8, 0], [w * 0.95, w * 0.95, w * 0.95], GOLD);
        halo.r[0] = 0.25;
        mesh(node, 'sphere', [0, h * 1.11, 0], [1.5, 1.5, 1.5], '#f2e5a4', { em: 0.8 });
      } else {
        mesh(node, 'box', [0, h * 0.4, 0], [w, h * 0.8, w * 0.78], IVORY);
        mesh(node, 'box', [0, h * 0.82, 0], [w * 1.1, 0.7, w * 0.85], GOLD);
        for (let i = -1; i <= 1; i++)
          mesh(node, 'box', [i * w * 0.28, h * 0.42, -w * 0.405], [w * 0.13, h * 0.52, 0.15], '#3b6e63');
        mesh(node, 'dome', [0, h * 0.87, 0], [w * 0.56, h * 0.6, w * 0.56], GOLD);
      }
      return this.finishBuilding(b);
    }
    makeCity() {
      const rng = this.rng;
      mesh(this.root, 'cylinder', [0, 0.04, -100], [115, 0.3, 115], '#678679');
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const n = mesh(this.root, 'box', [Math.sin(a) * 57, 0.27, Math.cos(a) * 57 - 100], [3, 0.2, 2], GOLD);
        n.r[1] = a;
      }
      for (let ring = 0; ring < 3; ring++) {
        const count = ring === 0 ? 13 : ring === 1 ? 21 : 28;
        const radius = 83 + ring * 53;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + 0.16 * ring;
          const x = Math.sin(a) * radius,
            z = Math.cos(a) * radius - 55;
          if (Math.abs(x) < 16 && z > 50) continue;
          const w = 9 + rng() * 9,
            h = 9 + rng() * 19;
          this.home(`home-${ring}-${i}`, [x, this.height(x, z), z], w, h, i % 4 === 0 ? 'temple' : 'home');
        }
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8,
          x = Math.sin(a) * 65,
          z = Math.cos(a) * 65 - 100;
        this.home(`spire-${i}`, [x, 0, z], 10, 48 + (i % 3) * 7, 'spire');
      }
      // An inviting approach, with tactile objects before the city's center.
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const x = s * (26 + i * 2),
            z = 130 - i * 24;
          this.home(`approach-${s}-${i}`, [x, 0, z], 9, 13 + i * 4, 'home');
        }
      for (let z = 160; z > -60; z -= 9) {
        mesh(this.root, 'box', [0, 0.08, z], [14, 0.13, 7], '#6d8b79');
        for (const s of [-1, 1]) mesh(this.root, 'box', [s * 7.2, 0.17, z], [0.22, 0.15, 6.4], '#b7bc83');
      }
      for (let i = 0; i < 25; i++) {
        const x = (rng() - 0.5) * 440,
          z = (rng() - 0.5) * 350;
        this.prop(
          [x, 0.4, z],
          g => {
            mesh(g, 'hex', [0, 1.1, 0], [2, 2.2, 2], GOLD);
            mesh(g, 'sphere', [0, 2.4, 0], [2.4, 2.4, 2.4], '#739b87');
          },
          1.8,
        );
      }
      // villages out past the ridges, where the garden city never reached: a spire in the middle of each
      this.outskirts({
        n: 7,
        seed: 7101,
        rMin: 560,
        rMax: 1500,
        plinth: '#4f6c62',
        build: (id, x, z, rng, i) =>
          i === 0
            ? this.home(id, [x, this.height(x, z), z], 9, 34 + rng() * 12, 'spire')
            : this.home(id, [x, this.height(x, z), z], 8 + rng() * 8, 8 + rng() * 14, i % 4 === 1 ? 'temple' : 'home'),
      });
    }
    makeRuler() {
      const base = group(this.root, [0, 0, -100]);
      mesh(base, 'cylinder', [0, 2, 0], [28, 4, 28], DARK);
      mesh(base, 'cylinder', [0, 4.2, 0], [23, 0.5, 23], GOLD);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        mesh(base, 'box', [Math.sin(a) * 11, 7, Math.cos(a) * 11], [2, 6, 2], IVORY);
      }
      const halo = mesh(base, 'torus', [0, 22, 6], [22, 22, 22], GOLD);
      halo.r[0] = Math.PI / 2;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const n = mesh(base, 'cone', [Math.sin(a) * 17, 22 + Math.cos(a) * 17, 6], [1.5, 6, 1.5], GOLD);
        n.r = [0, 0, -a];
      }
      const body = group(base);
      mesh(body, 'sphere', [0, 11.5, 0], [10, 15, 7], '#456f68');
      mesh(body, 'cone', [0, 9, 0.2], [18, 13, 11], GOLD);
      mesh(body, 'sphere', [0, 14.5, -2.7], [7, 8, 2], '#94bca5');
      for (const s of [-1, 1]) {
        const arm = mesh(body, 'cylinder', [s * 6.3, 11, -1], [2, 10, 2], '#6d9a85');
        arm.r[2] = s * 0.26;
        mesh(body, 'sphere', [s * 7.2, 7, -1.5], [3.8, 3, 3.8], '#85ad97');
        mesh(body, 'box', [s * 3.2, 5.2, -4], [3.5, 2.8, 6], GOLD);
      }
      // The crown sits on a pivot so the shared ruler animation sways it without turning it around.
      const pivot = group(base, [0, 18, 0]);
      const crown = K.Models.head(pivot, [0, 0, 0], 4.5);
      crown.r[1] = Math.PI; // face the approach (+Z)
      this.setupRuler(base, body, pivot, halo, 18, 370, 10);
    }
    makeCreatures() {
      // 0.1.x placed 66 creatures here; their random draws are kept so the trees stay where they were.
      for (let i = 0; i < 66; i++) {
        this.rng();
        this.rng();
        this.rng();
        if (this.ruinFrac > 0) this.rng();
        this.rng();
      }
    }
    residentSpec() {
      return {
        species: 'eden',
        count: 560,
        think: (r, dt, t, ship, crowd) => r.duty && this.farLight.think(r, dt, ship, crowd),
        pose: (r, q, t) => r.duty && this.farLight.pose(r, q, t),
        maxR: 1560,
        villages: this.villages,
        seed: 2081,
        center: [0, -40],
        radius: 235,
        minR: 18,
        road: { x: 9, z0: -60, z1: 165 },
        throne: [0, -100],
        throneR: 17,
        occupancy: b => 4 + b.w * b.h * 0.13,
      };
    }
    makeScenery() {
      const rng = this.rng;
      for (let i = 0; i < 130; i++) {
        const a = rng() * Math.PI * 2,
          r = 245 + rng() * 300,
          x = Math.sin(a) * r,
          z = Math.cos(a) * r,
          h = 10 + rng() * 28;
        const node = group(this.root, [x, this.height(x, z), z]);
        mesh(node, 'cylinder', [0, h * 0.5, 0], [1.1, h, 1.1], '#405b52');
        const cap = mesh(node, 'dome', [0, h, 0], [11 + rng() * 16, 8, 11 + rng() * 16], '#829e83');
        cap.r[2] = (rng() - 0.5) * 0.25;
        mesh(node, 'dome', [1, h * 0.73, 0], [10, 4, 10], '#557e72');
      }
      // Distant suspended monoliths invite a detour without fake landable planets.
      for (let i = 0; i < 8; i++) {
        const a = i * 0.8 + 1,
          x = Math.sin(a) * 570,
          z = Math.cos(a) * 570;
        const g = group(this.root, [x, 85 + (i % 3) * 17, z]);
        mesh(g, 'hex', [0, 0, 0], [22, 60, 22], '#5c8478');
        mesh(g, 'cone', [0, -38, 0], [22, 25, 22], '#4b6e66').r[2] = Math.PI;
        mesh(g, 'torus', [0, 0, 0], [24, 24, 24], GOLD);
      }
      // the parkland goes on further now: more of the parasol trees, and a second ring of monoliths far out
      const r2 = M.rand(7202);
      for (let i = 0; i < 300; i++) {
        const a = r2() * Math.PI * 2,
          r = 600 + Math.sqrt(r2()) * 1900,
          x = Math.sin(a) * r,
          z = Math.cos(a) * r;
        if (this.villages.some(v => Math.hypot(v.x - x, v.z - z) < 90)) continue;
        const h = 10 + r2() * 30,
          node = group(this.root, [x, this.height(x, z), z]);
        mesh(node, 'lowCyl', [0, h * 0.5, 0], [1.1, h, 1.1], '#405b52');
        mesh(node, 'lowDome', [0, h, 0], [11 + r2() * 16, 8, 11 + r2() * 16], r2() < 0.5 ? '#829e83' : '#6f9a7c');
      }
      for (let i = 0; i < 10; i++) {
        const a = i * 0.63 + 0.3,
          x = Math.sin(a) * 1650,
          z = Math.cos(a) * 1650;
        const g = group(this.root, [x, this.height(x, z) + 110 + (i % 3) * 30, z]);
        mesh(g, 'hex', [0, 0, 0], [26, 70, 26], '#5c8478');
        mesh(g, 'cone', [0, -45, 0], [26, 30, 26], '#4b6e66').r[2] = Math.PI;
        mesh(g, 'torus', [0, 0, 0], [28, 28, 28], GOLD);
      }
    }
    onCollapse() {
      if (this.stats.buildings === 1)
        this.game.ui.toast('붙잡아 뜯어낼 수도 있습니다.', 'Q로 견인한 뒤 뒤로 비행하세요. F는 근접 충격파입니다.', 5);
    }
    snapshot() {
      super.snapshot();
      if (this.disposed) return;
      const save = this.game.save.data.planetStates[this.id];
      save.discoveries = [...this.discoveries];
      const { answered, circuit, watch, solids } = this.farLight;
      // A scare lasts this sortie. Losses and destroyed homes survive a relaunch.
      const alarmed = this.state.farlight?.alarmed === true ||
        watch.some(r => r.dead || r.gone) || solids.some(b => !b.alive && !this.ruin);
      if (answered || alarmed || circuit) save.farlight = { answered, alarmed, circuit };
    }
    dispose() {
      this.farLight.guide('');
      super.dispose();
    }
    updateWorld(dt = 0) {
      const p = this.vehicle.p,
        normal = K.SurfaceGlobe.normal(this.globe.radius, p[0], p[2]);
      const site = this.sites.find(s => M.dot(normal, s.normal) > this.siteThreshold);
      // A mission may instead descend on a selected village. Use the actual mission spawn.
      this.landingNormal ||= K.SurfaceGlobe.normal(this.globe.radius, this.spawn.p[0], this.spawn.p[2]);
      const fromLanding = this.globe.distance(normal, this.landingNormal);
      const lap = this.farLight.update(normal, dt, fromLanding);
      if (fromLanding > 600) this.awayFromLanding = true;
      else if (this.awayFromLanding && fromLanding < 80) {
        this.awayFromLanding = false;
        if (lap) this.game.ui.toast('에덴 일주 완료', '먼불 마을을 지나 착륙 지점으로 돌아왔습니다.');
        else this.game.ui.toast('착륙 지점 복귀', '이번 출격을 시작한 곳입니다.');
      }
      const bed = this.elevation(normal);
      if (site) this.regionName = site.name;
      else if (normal[1] > 0.985) this.regionName = this.ruler.captured ? this.afterLabel : '태양왕의 정원';
      else if (bed < this.globe.seaLevel) this.regionName = '에덴 대양';
      else this.regionName = bed > 90 ? '에덴 산맥' : '에덴 고원';
      if (site && !this.discoveries.has(site.id)) {
        this.discoveries.add(site.id);
        const hint = site === this.farLight.site && !this.ruin && !this.farLight.alarmed && this.farLight.watch.length;
        this.game.ui.toast('거주지 발견 · ' + site.name, hint
          ? '마당 상공 25m 이내에서 3초간 멈춰 보세요.'
          : '에덴 지표 탐사 기록에 추가했습니다.');
      }
      const found = this.sites.filter(s => this.discoveries.has(s.id)).length;
      this.areaLabel = 'EDEN / 01 · ' + found + '/' + this.sites.length + (this.farLight.circuit ? ' ⟳' : '');
      this.game.ui.setArea(this.areaLabel, this.regionName);
      if (this.ruler.alive && this.ruler.hp > 0) this.ruler.halo.r[2] = Math.sin(this.time * 0.15) * 0.025;
    }
  }
  K.Planets.eden = Eden;
})((window.KO ||= {}));
