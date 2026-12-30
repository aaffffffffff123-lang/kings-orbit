/* FIRST CONTACTS — application lifecycle and actual playable loop. */
(function (K) {
  'use strict';
  if (K.Reopening) return; // index.html is about to load the page again
  const M = K.M;
  // This is a tab-local, one-shot hint, never a saved preference. Old shared open/light
  // records have no owner and could equally well belong to a healthy tab.
  const TRIAL = 'kings-orbit-trial-v1';
  const trial = {
    take() {
      try {
        const note = JSON.parse(sessionStorage.getItem(TRIAL));
        sessionStorage.removeItem(TRIAL);
        // A newly opened window can receive a copy of the opener's sessionStorage.
        const navigation = performance.getEntriesByType?.('navigation')?.[0];
        if (navigation ? navigation.type !== 'reload' : performance.navigation?.type !== 1) return {};
        const age = Date.now() - note?.open;
        if (Number.isFinite(note?.open) && age >= 0 && age < 86400000) return note;
      } catch {}
      return {};
    },
    write(open, retry = false) {
      try {
        if (open) sessionStorage.setItem(TRIAL, JSON.stringify({ open, retry }));
        else sessionStorage.removeItem(TRIAL);
      } catch {}
    },
  };
  class Game {
    constructor() {
      this.started = false;
      this.paused = false;
      this.busy = false;
      this.mode = 'interior';
      this.time = 0;
      this.last = performance.now();
      this.saveElapsed = 0;
      this.descent = 0;
      this.planet = null;
      this.currentInteract = null;
      this.save = new K.SaveManager();
      this.settings = this.save.data.settings;
      const last = trial.take();
      this.gotStuck = !!last.open && this.automatic() && !last.retry;
      this.landing = null;
      this.trialBegin();
      const quality = last.retry || this.gotStuck ? 'low' : this.settings.quality;
      this.engine = new K.Engine(document.getElementById('world'), quality, this.automatic());
      this.input = new K.Input(this.engine.canvas);
      this.input.sensitivity = this.settings.sensitivity;
      this.audio = new K.AudioSystem();
      this.audio.volume = this.settings.volume;
      this.universe = new K.Universe(this.save);
      this.space = new K.Space(this);
      this.interior = new K.Interior(this);
      this.ui = new K.UI(this);
      this.spaceUI = new K.SpaceUI(this);
      this.cloud = new K.CloudSave(this);
      this.cloudUI = new K.CloudUI(this);
      this.input.onPause = () => {
        if (this.busy || this.ui.starting || this.contextLost || this.graphicsFailed) return;
        if (this.interior.labPose?.table) this.interior.leaveTable();
        else if (this.paused) this.ui.close();
        else this.ui.menu();
      };
      this.input.onBlur = () => {
        if (this.started && !this.paused && !this.busy) this.ui.menu();
      };
      // Phones drop the GPU context in the background. Wait for it to come back and rebuild, instead of failing.
      this.contextLost = false;
      this.graphicsFailed = false;
      this.drawn = false; // a picture has really come out since the graphics last (re)started
      this.everDrawn = false;
      this.firstPicture = null;
      this.shownAt = -Infinity;
      this.losses = [];
      this.engine.canvas.addEventListener('webglcontextlost', e => {
        e.preventDefault();
        if (this.contextLost || this.graphicsFailed) return;
        this.contextLost = true;
        this.drawn = false;
        this.firstPicture = null;
        if (this.landing) {
          this.landing.mark = null;
          this.landing.next = 0;
          this.landing.descentAt = null;
          this.landing.lag = 0;
        }
        this.resetPace();
        this.input.clear();
        this.audio.hold(true);
        document.exitPointerLock?.();
        this.countLoss();
        this.watchGraphics();
      });
      this.engine.canvas.addEventListener('webglcontextrestored', () => {
        if (!this.contextLost || this.graphicsFailed) return;
        try {
          this.engine.restore();
          // The notice stays until the new picture is there: see graphicsReady.
          this.contextLost = false;
          this.input.clear();
          this.last = performance.now();
          this.syncQuality();
        } catch (e) {
          this.failGraphics(new Error('그래픽 연결이 중단되었습니다. 다른 탭을 닫은 뒤 다시 시도해 주세요. 저장된 트로피는 유지됩니다.', { cause: e }));
        }
      });
      // Time spent in a background tab does not count against the recovery window.
      document.addEventListener('visibilitychange', () => {
        if (this.recovery) this.watchGraphics();
        this.resetPace();
        this.updateTrial();
        if (document.hidden) this.audio.hold(true);
        else {
          this.shownAt = performance.now();
          if (this.resizeGraphics() && this.drawn && !this.paused) this.audio.hold(false);
        }
      });
      window.addEventListener('resize', () => this.resizeGraphics());
      window.addEventListener('pagehide', () => {
        // Keep an already observed foreground stall for an automatic same-tab retry.
        if (!this.reopening && !(this.automatic() && this.stuck >= 8)) trial.write(0);
        this.persist();
      });
      window.addEventListener('pageshow', e => {
        if (e.persisted) {
          this.resetPace();
          this.updateTrial();
        }
      });
      window.addEventListener('beforeunload', () => this.persist());
      this.debugMode = new URLSearchParams(location.search).has('debug');
      this.frameTimes = [];
      this.fps = 0;
      this.pacing = { time: 0, frames: 0, round: 0, slow: 0, long: false };
      this.setEnvironment();
      this.ui.updateStartLabel();
      if (this.debugMode) this.setupDebug();
      // A stuck GPU raises no error. It only stops sending frames, so count the seconds without one on a separate timer.
      this.frames = this.framesSeen = this.stuck = 0;
      this.heartbeat = setInterval(() => this.beat(), 1000);
      this.ui.slowStart?.(false);
      requestAnimationFrame(t => this.frame(t));
    }
    beat() {
      if (document.hidden || this.graphicsFailed || this.stopped) return;
      if (this.frames !== this.framesSeen) {
        this.framesSeen = this.frames;
        this.stuck = 0;
        return;
      }
      this.stuck++;
      if (!this.everDrawn) {
        if (this.stuck === 25) this.ui.slowStart?.(true);
      } else if (this.stuck === 10) {
        document.exitPointerLock?.(); // the mouse must come free to press the button
        if (this.recovery) this.recovery.retry = true;
        this.ui.showGraphicsWait(true);
      }
    }
    // Nothing here waits for the GPU. However long it takes, the page stays alive and its notices and buttons work.
    graphicsReady() {
      if (this.contextLost || this.graphicsFailed) return false;
      const e = this.engine;
      try {
        if (e.prepare() === false || e.gl.isContextLost()) return false;
        if (!this.resizeGraphics()) return false;
        // A clear without the surface is neither a landing picture nor a restored picture.
        // Keep polling between frames, with the usual retry UI if the GPU stalls.
        if (this.mode === 'planet' && this.planet?.readyToDraw?.() === false) return false;
        if (this.drawn) return this.surfaceReady();
        if (!this.firstPicture) return true;
        if (this.firstPicture.target !== e.targetVersion) {
          // Resizing cleared the drawing buffer. Submit a fresh picture at the new size.
          e.dropMark(this.firstPicture);
          this.firstPicture = null;
          return true;
        }
        if (!e.reached(this.firstPicture)) return false;
      } catch (error) {
        if (!e.gl.isContextLost()) this.failGraphics(error);
        return false;
      }
      this.firstPicture = null;
      this.drawn = true;
      this.watchGraphics();
      if (!this.paused && !document.hidden) this.audio.hold(false);
      this.ui.redrawAtlas?.();
      if (!this.everDrawn) {
        this.everDrawn = true;
        this.ui.loading(true);
        if (this.gotStuck)
          this.ui.toast('저사양으로 시작했습니다.', '지난번에 화면이 멈춰 화면 품질을 낮췄습니다. 설정에서 바꿀 수 있습니다.', 9);
      }
      return true;
    }
    watchGraphics() {
      clearTimeout(this.graphicsNotice);
      clearTimeout(this.graphicsRetry);
      if (this.drawn || this.graphicsFailed || this.stopped) {
        this.recovery = null;
        this.ui.hideGraphicsWait();
        return;
      }
      // Keep one deadline across losses until a replacement picture is acknowledged.
      const now = performance.now();
      const r = this.recovery ||= { elapsed: 0, since: null, retry: !!this.ui.waitingForGraphics };
      if (r.since !== null) r.elapsed += Math.max(0, now - r.since);
      r.since = document.hidden ? null : now;
      if (document.hidden) {
        this.ui.hideGraphicsWait();
        return;
      }
      const show = retry => {
        if (this.recovery !== r || this.drawn || document.hidden || this.graphicsFailed || this.stopped) return;
        r.retry = r.retry || retry;
        this.ui.showGraphicsWait(r.retry);
      };
      if (r.retry || r.elapsed >= 8000) return show(true);
      if (r.elapsed >= 1500) show(false);
      else this.graphicsNotice = setTimeout(() => show(false), 1500 - r.elapsed);
      this.graphicsRetry = setTimeout(() => show(true), 8000 - r.elapsed);
    }
    automatic() {
      return !this.settings.qualityPicked && this.settings.quality === 'balanced';
    }
    countLoss() {
      const now = performance.now();
      if (document.hidden || now - this.shownAt < 3000) return;
      this.losses = this.losses.filter(t => now - t < 60000).concat(now);
      if (!this.automatic() || (this.everDrawn && this.losses.length < 2)) return;
      this.lighten();
    }
    lighten() {
      this.engine.quality = 'low';
      this.engine.resolutionScale = 1;
      this.syncQuality();
    }
    resetPace() {
      this.pacing = { time: 0, frames: 0, round: 0, slow: 0, long: false };
    }
    confirmQuality() {
      this.losses.length = 0;
      this.resetPace();
      if (!this.landing) this.trialDone();
    }
    updateTrial() {
      if (this.reopening) return;
      const stalled = this.automatic() && this.stuck >= 8;
      trial.write(this.trialFrames && (!document.hidden || stalled) ? this.trialAt : 0);
    }
    trialBegin(landing = false) {
      this.trialFrames = 90;
      this.trialAt = Date.now();
      if (landing) this.landing = { preparing: true, first: true, next: 0, mark: null, resolve: null };
      this.updateTrial();
    }
    trialDone() {
      if (!this.trialFrames && !this.landing) return;
      if (this.landing) {
        this.engine.dropMark(this.landing.mark);
        this.landing.resolve?.();
        this.landing = null;
      }
      this.trialFrames = 0;
      this.updateTrial();
    }
    waitForSurface() {
      const l = this.landing;
      if (l?.first) return new Promise(resolve => { l.resolve = resolve; });
    }
    // Observe the first surface, periodic progress, and the completed descent.
    // Only one fence is outstanding. Normal rendering never waits for it synchronously.
    surfaceReady() {
      const l = this.landing;
      if (!l || l.preparing) return true;
      if (this.mode !== 'planet') {
        this.trialDone();
        return true;
      }
      if (!l.mark) return true;
      if (l.mark.target !== this.engine.targetVersion) {
        this.engine.dropMark(l.mark);
        l.mark = null;
        l.next = 0;
        return true;
      }
      if (!this.engine.reached(l.mark)) {
        // Bound queued work if callbacks keep arriving but the graphics driver has stalled.
        if (this.planet?.gentle && (l.first || (this.descent > 0 && this.frames >= l.next))) return false;
        return !l.resolve && !l.final && performance.now() - l.sent < 400;
      }
      if (this.planet?.gentle) l.slow = performance.now() - l.sent > 100;
      l.mark = null;
      l.first = false;
      l.resolve?.();
      l.resolve = null;
      if (l.final && !this.paused && !document.hidden) this.trialDone();
      return true;
    }
    trackPicture() {
      if (!this.trialFrames || document.hidden || this.paused) return;
      const l = this.landing;
      if (!l) {
        if (this.trialFrames === 1) this.trialDone();
        else this.trialFrames--;
        return;
      }
      if (l.preparing) return; // still drawing the previous scene behind the transition
      if (this.trialFrames > 1) this.trialFrames--;
      const final = this.descent === 0 && this.trialFrames === 1;
      if (!l.mark && (l.first || final || this.frames >= l.next)) {
        l.final = final;
        l.sent = performance.now();
        l.next = this.frames + (this.planet?.gentle && this.descent > 0 && (l.first || l.slow) ? 3 : 15);
        l.mark = this.engine.mark();
      }
    }
    // Only the explicit low-quality restart can supersede a manual preference.
    reopen(safe = this.automatic() && (this.ui.waitingForGraphics || this.graphicsFailed)) {
      this.reopening = true;
      trial.write(safe ? Date.now() : 0, !!safe);
      location.reload();
    }
    failGraphics(error) {
      this.graphicsFailed = true;
      this.trialDone();
      this.paused = true;
      this.watchGraphics();
      this.audio.hold(true);
      this.ui.fatal(error);
      GameLocale.setText(document.querySelector('#fatal h2'), '게임 화면을 표시할 수 없습니다.');
    }
    syncQuality() {
      const select = document.getElementById('quality');
      if (select) select.value = this.engine.quality;
    }
    resizeGraphics() {
      if (this.contextLost || this.graphicsFailed) return false;
      const before = this.engine.quality;
      try {
        this.engine.resize();
        if (before !== this.engine.quality) this.syncQuality();
        return true;
      } catch (e) {
        // A lost context delivers its own event. Other failures must not silently kill the frame loop.
        if (!this.engine.gl.isContextLost()) this.failGraphics(e);
        return false;
      }
    }
    start() {
      if (this.started || this.graphicsFailed) return;
      this.started = true;
      this.paused = false;
      this.input.enabled = true;
      this.input.clear();
      this.audio.start();
      this.ui.start();
      this.interior.position = [0, 1.85, -5];
      this.interior.yaw = 0;
      this.interior.pitch = 0;
      this.ui.toast('NØMAD에 돌아왔습니다.', this.input.mobile
        ? '앉기를 누르면 모선을 조종합니다.'
        : 'E로 조종석에 앉기 · 마우스 고정이 안 되면 우클릭 드래그', 7);
      this.input.requestLock();
      if (!this.save.available)
        setTimeout(
          () => this.ui.toast('자동 저장을 사용할 수 없습니다.', '메뉴의 저장 내보내기를 사용하세요.', 6),
          7000,
        );
    }
    nearPlanet() {
      return (
        !this.universe.destroyed(this.space.target.id) &&
        this.universe.surfaceReady(this.space.target.id) &&
        this.space.distance() <= this.space.deployAltitude
      );
    }
    canDeploy() {
      return this.nearPlanet() && !this.space.auto && !this.space.weapons.inFlight(this.space.target.id);
    }
    flightAction() {
      if (this.mode !== 'space' || this.busy) return;
      if (this.canDeploy()) this.launch();
      else this.space.toggleAuto();
    }
    enterSpace() {
      if (this.busy) return;
      this.mode = 'space';
      this.ui.mode('space');
      this.input.clear();
      this.setEnvironment();
      this.audio.metal();
      this.ui.toast('조종 계통 연결', this.input.mobile
        ? '자동항해로 목적지에 접근하세요. 미사일을 누른 채 끌면 조준할 수 있습니다.'
        : 'M · 성도　/　T · 선택한 행성으로 항해　/　좌클릭 유지 · 미사일', 4);
    }
    enterInterior(where = 'bridge') {
      if (this.busy) return;
      // A manually piloted ship holds station when the pilot leaves the chair.
      if (!this.space.auto && (!this.space.warp || this.nearPlanet())) {
        this.space.velocity = [0, 0, 0];
        this.space.warp = false;
      }
      this.space.save();
      this.mode = 'interior';
      this.currentInteract = null;
      this.interior.spawn(where);
      this.ui.mode('interior');
      this.input.clear();
      this.setEnvironment();
      this.audio.stop();
    }
    interact() {
      if (!this.input.enabled) return;
      if (this.mode === 'space') this.enterInterior('bridge');
      else if (this.mode === 'interior') this.currentInteract?.action();
    }
    inspectTrophy(index) {
      this.ui.inspect(index);
    }
    setEnvironment() {
      const e = this.engine;
      K.applySkyPalette(e);
      e.atmosphere = 0;
      e.warp = 0;
      e.noShadows = false;
      e.tint = [1, 1, 1];
      e.sunK = 1;
      e.life.fill(0);
      e.wounds.fill(0);
      e.skyBasis = null;
      e.skyOffset = [0, 0, 0];
      e.shadowY = 0.048;
      e.look = null;
      e.glow = 1;
      e.soft = 0;
      e.sharp = 1;
      // How near the scene comes to the camera: outdoors nothing does, and a farther near plane keeps thin layers apart in the distance.
      e.near = this.mode === 'planet' ? 0.3 : this.mode === 'space' ? 1.2 : 0.06;
      if (this.mode === 'planet') {
        e.surface = 1;
        e.fog = [0.61, 0.75, 0.67];
        e.fogD = 0.0016;
        e.ambient = 0.65;
        e.sun = [-0.7, 0.85, 0.32];
        const env = this.planet?.environment;
        if (env) {
          e.fog = env.fog.slice();
          e.fogD = env.fogD;
          e.ambient = env.ambient;
          e.sun = env.sun.slice();
          e.noShadows = !!env.noShadows;
          if (env.shadowY) e.shadowY = env.shadowY;
          if (env.look) e.look = env.look;
          if (env.glow != null) e.glow = env.glow;
          if (env.soft) e.soft = env.soft;
          if (env.sharp) e.sharp = env.sharp;
          if (env.tint) e.tint = env.tint.slice();
          if (env.sunK != null) e.sunK = env.sunK;
          K.applySkyPalette(e, env);
        }
      } else {
        e.surface = 0;
        e.fog = [0.003, 0.008, 0.014];
        e.fogD = 0;
        e.ambient = this.mode === 'space' ? 0.32 : 0.37;
        e.sun = [-0.55, 0.6, 0.65];
      }
      e.impact = 0;
      // under a bright sky the readouts get a ground of their own
      document.body.classList.toggle('bright', !!e.look);
    }
    async launch(force = false) {
      if (this.busy) return;
      const def = this.space.target,
        id = def.id;
      if (this.universe.destroyed(id)) {
        this.ui.toast('이미 소멸한 행성입니다.', '상륙하거나 왕을 회수할 수 없습니다.');
        return;
      }
      if (!this.universe.surfaceReady(id)) {
        this.ui.toast(def.name + ' · 고체 지표 없음', '내려설 곳이 없습니다. 궤도 탐사와 모선 포격은 가능합니다.');
        return;
      }
      if (this.space.weapons.inFlight(id)) {
        this.ui.toast('포격 중에는 출격할 수 없습니다.', '발사한 미사일이 모두 도착한 뒤 다시 탑승하세요.');
        return;
      }
      if (!force && !this.nearPlanet()) {
        this.ui.toast(
          '모선이 아직 행성에서 멉니다.',
          '성도에서 창공까지 접근을 선택하거나 모선으로 구름층까지 비행하세요.',
          4,
        );
        return;
      }
      this.busy = true;
      this.space.auto = false;
      this.space.warp = false;
      this.space.velocity = [0, 0, 0];
      this.input.clear();
      this.input.enabled = false;
      this.audio.stop();
      try {
        await this.ui.transition(
          def.name.toUpperCase() + ' / ' + id.toUpperCase(),
          '구름 위의 모선에서 출격 · 지표로 강하',
          async () => {
            const Planet = await K.loadPlanet(id);
            this.trialBegin(true); // the heaviest moment after the first picture
            const landing = this.landing;
            this.activePlanetId = id;
            this.planet = new Planet(this, def);
            if (this.universe.landingTarget === id) this.planet.useSettlementApproach?.();
            await this.planet.prepare?.();
            if (this.landing !== landing) return; // graphics failure during preparation
            K.releaseSurvivors(this);
            this.mode = 'planet';
            landing.preparing = false;
            this.ui.mode('planet');
            this.setEnvironment();
            this.descent = 3.6;
            this.input.enabled = true;
          },
          true,
        );
      } catch (e) {
        if (this.landing) this.trialDone();
        this.ui.fatal(e);
      } finally {
        this.busy = false;
        this.input.enabled = true;
      }
    }
    async returnHome() {
      if (this.busy || this.mode !== 'planet') return;
      this.busy = true;
      this.input.enabled = false;
      this.input.clear();
      this.audio.stop();
      const wasNew = this.planet.newCapture,
        wasBarren = this.planet.barren,
        arrival = this.planet.config?.arrival || ['전시 복도에 새 머리가 도착했습니다.', '파괴정 뒤쪽 전시 복도에 새로 채워진 자리가 있습니다.'];
      try {
        await this.ui.transition('NØMAD', this.space.target.name + ' 상공 · 모선 귀환', () => {
          if (this.landing) this.trialDone();
          this.planet.snapshot();
          this.planet.dispose();
          this.planet = null;
          this.mode = 'interior';
          this.descent = 0;
          this.interior.spawn('hangar', wasNew);
          this.ui.mode('interior');
          this.setEnvironment();
          this.persist('checkpoint');
        });
        if (!wasBarren)
          this.ui.toast(
            wasNew ? arrival[0] : '다시, 고요. ',
            wasNew ? arrival[1] : '원할 때 다시 내려갈 수 있습니다.',
            7,
          );
      } catch (e) {
        this.ui.fatal(e);
      } finally {
        this.busy = false;
        this.input.clear();
        this.input.enabled = true;
      }
    }
    // A fault in one world's own code sends the craft back up to the ship instead of stopping the whole game.
    // The message stays on screen so it can be reported. A second fault soon after is let through as fatal.
    recover(e) {
      const now = performance.now();
      if (this.mode !== 'planet' || !this.planet || now - (this.lastRecover ?? -1e9) < 20000) return false;
      this.lastRecover = now;
      if (this.landing) this.trialDone();
      const planet = this.planet;
      this.planet = null;
      try {
        planet.snapshot();
      } catch {}
      try {
        planet.dispose();
      } catch {}
      try {
        document.exitPointerLock?.();
        this.busy = false;
        this.descent = 0;
        this.mode = 'interior';
        this.interior.spawn('hangar');
        this.ui.mode('interior');
        this.setEnvironment();
        this.audio.stop();
        this.input.clear();
        this.input.enabled = true;
        this.persist('checkpoint');
        this.ui.toast('문제가 생겨 모선으로 돌아왔습니다', '오류: ' + String(e?.message || e).slice(0, 140), 10);
        return true;
      } catch {
        return false;
      }
    }
    persist(reason = 'auto') {
      // The file import has committed the replacement. Old scene snapshots
      // from visibilitychange, beforeunload and pagehide must leave it intact.
      if (this.reloadingSave) return;
      this.space?.save();
      if (this.planet) this.planet.snapshot();
      this.save.data.settings = this.settings;
      this.save.write(reason);
    }
    frame(now) {
      const raw = Math.max(0, (now - this.last) / 1000);
      this.last = now;
      if (!this.graphicsReady()) {
        if (!this.graphicsFailed) requestAnimationFrame(t => this.frame(t));
        return;
      }
      if (this.stuck && this.drawn) {
        if (this.stuck >= 10) this.ui.hideGraphicsWait();
        this.stuck = 0;
      }
      let dt = Math.min(raw, 0.04);
      this.time += dt;
      try {
        if (this.landing && (this.paused || document.hidden)) {
          this.landing.descentAt = null;
          this.landing.lag = 0;
        }
        if (!this.paused) {
          if (!this.started) {
            this.interior.syncOutside();
            this.engine.camera = {
              p: [-0.8, 2.6, -11.5],
              yaw: -0.19 + Math.sin(this.time * 0.1) * 0.035,
              pitch: 0.035,
              roll: 0,
              fov: 78,
            };
          } else if (this.mode === 'interior') {
            this.space.update(dt, this.input, true);
            if (!this.busy) this.interior.update(dt, this.input);
            this.ui.setStatus(
              this.space.auto ? '자동항해 중 · 선내 보행' : this.space.warp ? '도약 중 · 선내 보행' : '선내 보행',
              'NØMAD',
            );
          } else if (this.mode === 'space') {
            if (!this.busy) this.space.update(dt, this.input);
          } else if (this.mode === 'planet' && this.planet) {
            this.space.weapons.update(dt, this.input, false);
            if (this.descent > 0) {
              // A slow GPU can deliver frames in bursts. Spread a visible PURR
              // delay over subsequent pictures, with at most three physics steps
              // per picture. Never catch up a hidden tab or a graphics restart.
              const hold = this.planet.gentle && (this.busy || document.hidden || !this.drawn || this.landing?.first);
              const landing = this.landing;
              if (this.planet.gentle && !hold && landing) {
                // GPU polls also advance this.last. Count from the last visible picture.
                const previous = landing.descentAt ?? (now - raw * 1000);
                landing.descentAt = now;
                const lag = previous > this.shownAt
                  ? Math.min(1.2, (landing.lag || 0) + Math.max(0, (now - previous) / 1000 - dt)) : 0;
                let extra = Math.min(lag, 0.08, Math.max(0, this.descent - dt));
                landing.lag = lag - extra;
                while (extra > 1e-6) {
                  const step = Math.min(extra, 0.04);
                  this.descent -= step;
                  this.planet.approach(this.planet.vehicle, 1 - this.descent / 3.6);
                  this.planet.update(step, this.input.idle);
                  extra -= step;
                }
              }
              if (!hold || this.descent > dt) this.descent = Math.max(0, this.descent - dt);
              const t = 1 - this.descent / 3.6,
                q = t * t * (3 - 2 * t);
              const v = this.planet.vehicle;
              const spawn = this.planet.spawn || { p: [0, 12, 175], yaw: 0, pitch: -0.055 };
              if (this.planet.approach) this.planet.approach(v, t);
              else {
                v.p = [spawn.p[0] + 25 * (1 - q), spawn.p[1] + 113 * (1 - q), spawn.p[2] + 125 * (1 - q)];
                v.yaw = spawn.yaw;
                v.pitch = M.lerp(-0.36, spawn.pitch, q);
              }
              this.planet.update(dt, this.descent > 0 ? this.input.idle : this.input);
              if (!this.descent && !this.planet.barren && this.ui.toastUntil < performance.now())
                this.ui.toast(this.space.target.name + ' · 강하 완료', this.planet.config.arrivalNote || '');
            } else if (!this.busy) this.planet.update(dt, this.input);
          }
          if (this.started && !this.busy) {
            const speed =
              this.mode === 'space'
                ? M.len(this.space.velocity)
                : this.mode === 'planet' && this.planet
                  ? M.len(this.planet.vehicle.velocity)
                  : 0;
            this.audio.tick(dt, speed, this.mode, this.mode === 'planet' && this.planet?.vehicle.firing);
          }
        }
        const root =
          this.mode === 'planet' && this.planet
            ? this.planet.root
            : this.mode === 'space'
              ? this.space.root
              : this.interior.root;
        const overlay =
          this.mode === 'planet' && this.planet
            ? this.planet.vehicle.rig.root
            : this.mode === 'space'
              ? this.space.cockpit
              : null;
        this.engine.render(root, this.time, overlay);
        if (this.drawn) {
          this.frames++;
          this.trackPicture();
        } else this.firstPicture = this.engine.mark();
        this.ui.update();
        if (this.started && !this.paused) this.labels();
        this.input.end();
        this.saveElapsed += dt;
        if (this.saveElapsed > 12) {
          this.saveElapsed = 0;
          this.persist();
        }
        this.frameTimes.push(raw);
        if (this.frameTimes.length > 60) this.frameTimes.shift();
        this.fps = 1 / (this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length || 0.016);
        if (!this.paused && !this.busy) this.pace(raw);
        if (this.debugMode) this.debugOverlay();
      } catch (e) {
        console.error(e);
        if (!this.recover(e)) {
          this.paused = this.stopped = true;
          this.trialDone();
          this.watchGraphics();
          this.audio.stop();
          this.ui.fatal(e);
          return;
        }
      }
      requestAnimationFrame(t => this.frame(t));
    }
    // Keep the picture moving. The resolution softens step by step. A device that crawls at the standard quality goes to low
    // within the first seconds instead, unless the player picked that quality.
    pace(raw) {
      if (document.hidden || !this.automatic()) return;
      const p = this.pacing,
        e = this.engine,
        early = p.round < 3,
        long = raw > 1;
      if (long && !p.long) p.time = p.frames = p.slow = 0; // back from another tab, or one heavy load
      else p.time += raw, p.frames++;
      p.long = long;
      if (p.time < (early ? 1.5 : 4)) return;
      const fps = p.frames / p.time;
      p.time = p.frames = 0;
      if (!p.round++) return; // the first round still pays for starting up
      if (e.quality === 'balanced' && !this.settings.qualityPicked && fps < 18) {
        if (++p.slow > 1) this.lighten();
        return;
      }
      p.slow = 0;
      if (early) return;
      const floor = e.quality === 'low' ? 0.7 : 0.62;
      if (e.quality !== 'high' && fps < 26 && e.resolutionScale > floor) {
        e.resolutionScale = Math.max(floor, e.resolutionScale - 0.12);
        this.resizeGraphics();
      }
    }
    labels() {
      if (this.mode === 'space') return this.spaceUI.frame();
      const root = document.getElementById('worldLabels');
      if (this.mode === 'planet' && this.planet?.labels) return this.planetLabels(root, this.planet.labels());
      if (this.mode !== 'interior' || this.interior.labPose) {
        if (root.childElementCount) root.innerHTML = '';
        return;
      }
      let items = [
        { id: 'bridge', p: [0, 4.6, -13], en: '01 / BRIDGE', ko: '조종실' },
        { id: 'hangar', p: [0, 4.9, 15], en: '02 / HANGAR', ko: '격납고' },
        { id: 'gallery', p: [0, 5.0, 27.1], en: '03 / ARCHIVE', ko: '전시 복도' },
        { id: 'lab', p: [0, 4.5, (this.interior.labStart || 40) - 1.6], en: '04 / LAB', ko: '실험실' },
      ];
      if (root.childElementCount !== items.length || !document.getElementById('lbl-lab')) {
        GameLocale.setHTML(root, items
          .map(i => `<div class="worldLabel" id="lbl-${i.id}">${i.en}<span>${i.ko}</span></div>`)
          .join(''));
      }
      for (const i of items) {
        const p = M.project(i.p, this.engine.vp, innerWidth, innerHeight);
        const el = document.getElementById('lbl-' + i.id);
        const dist = M.dist(this.engine.camera.p, i.p);
        el.style.display =
          p.front && dist < 34 && p.x > 50 && p.x < innerWidth - 50 && p.y > 85 && p.y < innerHeight - 100
            ? ''
            : 'none';
        el.style.left = p.x + 'px';
        el.style.top = p.y + 'px';
        el.style.opacity = M.clamp(1 - dist / 45, 0.15, 0.75);
      }
    }
    // Words fixed to a place in the world, seen only from near enough to read them.
    planetLabels(root, items) {
      const key = items.map(i => i.id).join('|');
      if (root.dataset.key !== key || (items.length && !document.getElementById('lbl-' + items[0].id))) {
        root.dataset.key = key;
        GameLocale.setHTML(root, items
          .map(i => `<div class="worldLabel ${i.cls || ''}" id="lbl-${i.id}">${i.en}<span>${i.ko}</span></div>`)
          .join(''));
      }
      for (const i of items) {
        const p = M.project(i.p, this.engine.vp, innerWidth, innerHeight);
        const el = document.getElementById('lbl-' + i.id);
        if (!el) continue;
        const dist = M.dist(this.engine.camera.p, i.p),
          far = i.range || 160;
        const show = p.front && dist < far && p.x > 30 && p.x < innerWidth - 30 && p.y > 60 && p.y < innerHeight - 80;
        el.style.display = show ? '' : 'none';
        if (!show) continue;
        el.style.left = p.x + 'px';
        el.style.top = p.y + 'px';
        el.style.opacity = M.clamp((1 - dist / far) * 1.6, 0, 0.95);
      }
    }
    setupDebug() {
      const g = this;
      window.__KO__ = {
        game: g,
        snapshot: () => ({
          mode: g.mode,
          started: g.started,
          paused: g.paused,
          busy: g.busy,
          position:
            g.mode === 'planet' ? g.planet?.vehicle.p : g.mode === 'space' ? g.space.position : g.interior.position,
          nearPlanet: g.nearPlanet(),
          distance: g.space.distance(),
          atmosphere: g.space.atmosphere(),
          autopilot: g.space.auto,
          target: g.space.target.id,
          worlds: g.universe.planets.length,
          annihilated: g.universe.countDestroyed(),
          missiles: g.space.weapons.missiles.length,
          burstCount: g.space.weapons.bursts.length,
          renderPosition: g.engine.camera.p,
          trophies: g.save.data.trophies.length,
          buildings: g.planet?.buildings.filter(x => x.alive).length,
          destroyed: g.planet?.destroyed.size,
          creatures: g.planet?.residents
            ? g.planet.residents.list.filter(x => x.alive).length
            : g.planet?.creatures.filter(x => x.alive).length,
          signal: g.planet?.residents?.signal() ?? null,
          corpses: g.planet?.residents?.corpses.length ?? 0,
          residentMode: g.planet?.residents?.mode,
          ruler: g.planet
            ? {
                hp: g.planet.ruler.hp,
                captured: g.planet.ruler.captured,
                grabbing: g.planet.vehicle.grab?.kind,
                tension: g.planet.vehicle.tension,
              }
            : null,
          geometries: Object.keys(g.engine.geometries).length,
          drawCalls: g.engine.drawCalls,
          triangles: g.engine.triangles,
          fps: Math.round(g.fps),
        }),
        goto: async mode => {
          if (!g.started) g.start();
          document.exitPointerLock?.();
          if (mode === 'planet') {
            await g.launch(true);
            g.descent = 0;
            g.planet.vehicle.p = (g.planet.spawn?.p || [0, 12, 175]).slice();
          } else if (mode === 'space') g.enterSpace();
          else g.enterInterior('bridge');
        },
        aim: p => {
          let v = g.mode === 'planet' ? g.planet.vehicle : g.mode === 'space' ? g.space : g.interior;
          const a = M.aim(v.p || v.position, p);
          v.yaw = a.yaw;
          v.pitch = a.pitch;
        },
        downloadSave: () => g.save.export(),
      };
      document.getElementById('debug').classList.remove('hidden');
    }
    debugOverlay() {
      const s = window.__KO__.snapshot();
      document.getElementById('debug').textContent =
        `${s.mode} / ${s.fps} FPS\n${s.drawCalls} draws / ${Math.round(s.triangles / 1000)}k tris\n${s.geometries} geometry buffers\nP ${s.position?.map(x => x.toFixed(1)).join(', ')}\n${s.destroyed ?? 0} buildings / ${s.trophies} trophies`;
    }
  }
  K.Game = Game;
  let game = null;
  function fatal(e) {
    console.error(e);
    trial.write(0); // it failed, it did not freeze
    if (K.showFatal) return K.showFatal(e);
    // core.js itself is missing, and this title page is too old to have noticed.
    document.getElementById('loading')?.classList.add('hidden');
    document.getElementById('fatal')?.classList.remove('hidden');
    const text = document.getElementById('fatalText');
    if (text) GameLocale.setText(text, '게임 파일을 제대로 받지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.');
  }
  // Some phone browsers run scripts of their own in every page. Only a promise of ours, broken before the first picture, stops the game.
  window.addEventListener('unhandledrejection', e => {
    if (!game?.everDrawn && /\/(core|main|globe|eden|settled|p\d+)\.js/.test(e.reason?.stack || '')) fatal(e.reason);
  });
  // A file named in manifest.js failed to load (release layout): index.html already says which. Do not start half a game.
  if (!K.LoadError)
    try {
      game = new Game();
    } catch (e) {
      fatal(e);
    }
})((window.KO ||= {}));
