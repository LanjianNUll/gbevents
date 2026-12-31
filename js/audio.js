/* =========================================================
   audio.js — 程序化配乐(Web Audio 合成,零外部音频)
   档案悬疑纪录片风:低音铺底 + 心跳脉冲 + 五声氛围铃
   需在用户手势后调用 start()(浏览器 autoplay 政策)
   ========================================================= */

const ArchiveMusic = (function () {
  'use strict';

  let ctx = null;
  let master = null;
  let delaySend = null;
  let dest = null;
  let running = false;
  let muted = false;
  let hbTimer = 0;
  let bellTimer = 0;
  let intensity = 0; /* 0 平静 · 1 危机章节心跳加快 */

  const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25]; /* A 五声 */

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    /* 氛围铃回声总线 */
    delaySend = ctx.createDelay(1.5);
    delaySend.delayTime.value = 0.46;
    const fb = ctx.createGain(); fb.gain.value = 0.34;
    const wet = ctx.createGain(); wet.gain.value = 0.4;
    delaySend.connect(fb); fb.connect(delaySend);
    delaySend.connect(wet); wet.connect(master);

    buildDrone();
    return true;
  }

  /* 低音铺底:A1 双振荡微失谐 + E2 正弦 */
  function buildDrone() {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 300;
    lp.Q.value = 0.5;
    const out = ctx.createGain();
    out.gain.value = 0.16;
    [[55, 'sawtooth', 0.4], [55.7, 'sawtooth', 0.4], [82.5, 'sine', 0.5]].forEach((cfg) => {
      const o = ctx.createOscillator();
      o.type = cfg[1];
      o.frequency.value = cfg[0];
      const g = ctx.createGain();
      g.gain.value = cfg[2];
      o.connect(g); g.connect(lp);
      o.start();
    });
    lp.connect(out);
    out.connect(master);
  }

  /* 心跳脉冲:正弦 110→38Hz 俯冲 */
  function heartbeat() {
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.32);
  }

  /* 氛围铃:五声随机音 + 八度泛音,长衰减送回声 */
  function bell() {
    const t = ctx.currentTime;
    const f = SCALE[(Math.random() * SCALE.length) | 0] * (Math.random() < 0.3 ? 2 : 1);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    const o = ctx.createOscillator();
    o.type = 'sine'; o.frequency.value = f;
    const o2 = ctx.createOscillator();
    o2.type = 'sine'; o2.frequency.value = f * 2.01;
    const g2 = ctx.createGain(); g2.gain.value = 0.22;
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(master); g.connect(delaySend);
    o.start(t); o2.start(t);
    o.stop(t + 2.4); o2.stop(t + 2.4);
  }

  function hbLoop() {
    if (!running) return;
    heartbeat();
    hbTimer = setTimeout(hbLoop, intensity ? 820 : 1450);
  }
  function bellLoop() {
    if (!running) return;
    bell();
    bellTimer = setTimeout(bellLoop, 1800 + Math.random() * 2600);
  }

  function fade(to, ms) {
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t);
    master.gain.linearRampToValueAtTime(to, t + ms / 1000);
  }

  return {
    /* 必须由用户手势链路触发 */
    start() {
      if (muted) return;
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
      running = true;
      fade(0.5, 1600);
      clearTimeout(hbTimer); clearTimeout(bellTimer);
      hbLoop(); bellLoop();
    },
    stop() {
      if (!running) return;
      running = false;
      clearTimeout(hbTimer); clearTimeout(bellTimer);
      fade(0.0001, 700);
    },
    setMuted(m) {
      muted = m;
      if (m) this.stop();
    },
    setIntensity(v) { intensity = v; },
    isRunning() { return running; },
    isMuted() { return muted; },
    state() { return ctx ? ctx.state : 'none'; },
    /* 供影片导出:音频流(MediaStreamAudioDestinationNode) */
    getAudioStream() {
      if (!ensure()) return null;
      if (!dest) {
        dest = ctx.createMediaStreamDestination();
        master.connect(dest);
      }
      return dest.stream;
    },
  };
})();

/* classic script 顶层 const 不挂 window,显式导出供 main.js 判定与调用 */
window.ArchiveMusic = ArchiveMusic;
