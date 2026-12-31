/* =========================================================
   movie.js — 程序化影片导出:720×1280 电影画布重演 8 章叙事
   MediaRecorder 直录 video/mp4(H.264),音轨来自 ArchiveMusic
   ========================================================= */

const MOVIE_SCRIPT = [
  { kicker: 'PROLOGUE · 1898', title: '90 英里', lines: ['美国与古巴军事百年档案', '一道海峡 · 两个世纪 · 一部编年史'] },
  { kicker: 'FILE 01 · 1898', title: '一声爆炸', lines: ['「缅因号」巡洋舰在哈瓦那港爆炸沉没', '266 名水兵丧生 · 四个月后对西班牙宣战', '战后古巴「名义独立」,美军全境占领'] },
  { kicker: 'FILE 02 · 1901', title: '插旗的年代', lines: ['普拉特修正案写进古巴宪法', '1898–1922 三度军事占领 · 合计约十一年', '1903 关塔那摩「永久租借」· 年租 $4085 至今未解约'] },
  { kicker: 'FILE 03 · 1959', title: '革命', lines: ['卡斯特罗进入哈瓦那', '土地改革征收美资糖田 · 炼油厂国有化', '中情局秘密训练流亡武装 · 1961 年断交'] },
  { kicker: 'FILE 04 · 1961', title: '猪湾', lines: ['1400 名「2506 旅」流亡武装凌晨登陆', '对岸约 2 万古巴军警与民兵', '72 小时全军覆没 · 1189 人被俘后赎回'] },
  { kicker: 'FILE 05 · 1962', title: '猫鼬行动', lines: ['猪湾之后一个月,秘密破坏启动 · 预算约 5000 万美元', '「北木」提案:伪造袭击制造开战借口', '高层拒绝 · 从未实施 · 1997 年解密'] },
  { kicker: 'FILE 06 · 1962.10', title: '十三天', lines: ['R-12 中程导弹部署在距佛州 145 公里处', '10·22 海上隔离 · 10·27 U-2 被击落', '13 天核悬崖边 · 0 枚导弹发射'] },
  { kicker: 'FILE 07 · 今天', title: '余波', lines: ['全面禁运 60+ 年 · 关塔那摩 117 km² 仍在', '2014 复交 · 2017 再度收紧', '海峡还是那 90 英里'] },
];

window.MovieRecorder = (function () {
  'use strict';

  const W = 720, H = 1280;
  const CH_SEC = 12;        /* 每章时长 */
  const INTRO_SEC = 6;      /* 片头 */
  const OUTRO_SEC = 7;      /* 片尾 */
  const total = INTRO_SEC + MOVIE_SCRIPT.length * CH_SEC + OUTRO_SEC;

  let canvas = null, c = null;
  let stream = null, recorder = null, chunks = [];
  let blob = null, rafId = 0, ivId = 0, t0 = 0, playing = false;
  let noise = null;

  function setup() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    canvas.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:4px;opacity:0.02;pointer-events:none;z-index:-1;';
    document.body.appendChild(canvas);
    c = canvas.getContext('2d');
    /* 预生成噪点纹理 */
    noise = document.createElement('canvas');
    noise.width = 144; noise.height = 256;
    const n = noise.getContext('2d');
    for (let i = 0; i < 2600; i++) {
      n.fillStyle = 'rgba(237,232,218,' + (Math.random() * 0.05).toFixed(3) + ')';
      n.fillRect(Math.random() * 144, Math.random() * 256, 1, 1);
    }
  }

  const SERIF = '"Noto Serif SC","Songti SC",SimSun,Georgia,serif';
  const SANS = '"PingFang SC","Microsoft YaHei",sans-serif';
  const INK = '#ede8da', INK2 = '#b3b0a3', MUT = '#7f7c72', RED = '#e05a52', AMB = '#d9a441';

  function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  function drawBase() {
    c.fillStyle = '#111318';
    c.fillRect(0, 0, W, H);
    c.drawImage(noise, 0, 0, W, H);
    /* 顶部胶带 */
    c.fillStyle = 'rgba(237,232,218,0.55)';
    c.font = '700 15px ' + SANS;
    c.textAlign = 'left';
    c.fillText('U.S.–CUBA · ARCHIVE', 46, 58);
    c.textAlign = 'right';
    c.fillText('DECLASSIFIED', W - 46, 58);
    c.strokeStyle = 'rgba(237,232,218,0.16)';
    c.beginPath(); c.moveTo(46, 76); c.lineTo(W - 46, 76); c.stroke();
  }

  function drawStamp(alpha) {
    c.save();
    c.globalAlpha = alpha;
    c.translate(W - 92, 190);
    c.rotate(0.14);
    c.strokeStyle = RED; c.fillStyle = RED;
    c.lineWidth = 3;
    c.strokeRect(-64, -26, 128, 52);
    c.font = '900 20px ' + SANS;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('已解密', 0, 0);
    c.restore();
  }

  function drawIntro(p) {
    const a = p < 0.12 ? p / 0.12 : (p > 0.9 ? (1 - p) / 0.1 : 1);
    c.save(); c.globalAlpha = Math.max(a, 0);
    drawStamp(0.85);
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.font = '900 150px ' + SERIF;
    c.fillText('90', W / 2, 560);
    c.fillStyle = RED;
    c.font = '900 52px ' + SERIF;
    c.fillText('英 里', W / 2, 636);
    c.fillStyle = INK2;
    c.font = '400 27px ' + SANS;
    c.fillText('一道海峡 · 两个世纪', W / 2, 760);
    c.fillText('一部军事干预编年史', W / 2, 806);
    c.fillStyle = MUT;
    c.font = '400 18px ' + SANS;
    c.fillText('UNITED STATES — CUBA · 1898 → TODAY', W / 2, 940);
    c.restore();
  }

  function drawChapter(idx, p) {
    const seg = MOVIE_SCRIPT[idx];
    const a = p < 0.07 ? p / 0.07 : (p > 0.93 ? (1 - p) / 0.07 : 1);
    const rise = (1 - ease(Math.min(p / 0.14, 1))) * 34;
    c.save();
    c.globalAlpha = Math.max(a, 0);
    /* 年份大数字水印 */
    c.fillStyle = 'rgba(237,232,218,0.06)';
    c.font = '900 240px ' + SERIF;
    c.textAlign = 'center';
    c.fillText(seg.kicker.match(/\d{4}/) ? seg.kicker.match(/\d{4}/)[0] : '·', W / 2, 520);
    drawStamp(p < 0.5 ? 0.8 : 0.4);
    c.textAlign = 'left';
    c.fillStyle = RED;
    c.font = '900 24px ' + SANS;
    c.fillText(seg.kicker, 66, 640 + rise);
    c.fillStyle = INK;
    c.font = '900 76px ' + SERIF;
    c.fillText(seg.title, 64, 738 + rise);
    c.fillStyle = RED;
    c.fillRect(66, 774 + rise, 88, 6);
    c.font = '400 30px ' + SANS;
    seg.lines.forEach((ln, i) => {
      const la = Math.max(0, Math.min((p - 0.1 - i * 0.11) / 0.12, 1));
      if (la <= 0) return;
      const y = 872 + rise + i * 56;
      c.globalAlpha = Math.max(a * la, 0);
      /* 未读暗字整行铺底 */
      c.fillStyle = 'rgba(179,176,163,0.38)';
      c.fillText(ln, 66, y);
      /* 朗读进度逐字点亮(速度 ×4) */
      const readN = Math.max(0, Math.min((p - 0.12 - i * 0.11) / 0.085, 1)) * ln.length;
      const n = Math.floor(readN);
      if (n > 0) {
        c.fillStyle = INK;
        c.fillText(ln.slice(0, n), 66, y);
      }
    });
    c.restore();
  }

  function drawOutro(p) {
    const a = Math.min(p / 0.15, 1);
    c.save();
    c.globalAlpha = Math.max(a, 0);
    c.textAlign = 'center';
    c.fillStyle = AMB;
    c.font = '900 26px ' + SANS;
    c.fillText('— END OF FILE —', W / 2, 520);
    c.fillStyle = INK;
    c.font = '400 26px ' + SERIF;
    c.fillText('「海峡还是那 90 英里。', W / 2, 640);
    c.fillText('变的是武器,不变的是距离。」', W / 2, 692);
    c.fillStyle = MUT;
    c.font = '400 17px ' + SANS;
    c.fillText('基于公开史料整理 · 历史科普叙事', W / 2, 830);
    c.fillText('部分数字为学界与官方通行口径', W / 2, 864);
    c.restore();
  }

  function drawProgress(t) {
    /* 底部 8 章圆点进度 */
    const idx = t < INTRO_SEC ? -1 : t >= INTRO_SEC + MOVIE_SCRIPT.length * CH_SEC ? 99 : Math.floor((t - INTRO_SEC) / CH_SEC);
    c.save();
    const y = H - 92, gap = 40, x0 = W / 2 - (MOVIE_SCRIPT.length - 1) * gap / 2;
    for (let i = 0; i < MOVIE_SCRIPT.length; i++) {
      const x = x0 + i * gap;
      c.beginPath();
      c.arc(x, y, i === idx ? 9 : 6, 0, Math.PI * 2);
      if (i === idx) { c.fillStyle = RED; c.fill(); }
      else { c.strokeStyle = 'rgba(237,232,218,0.3)'; c.lineWidth = 2; c.stroke(); }
    }
    /* 全片进度细线 */
    c.fillStyle = 'rgba(237,232,218,0.12)';
    c.fillRect(46, H - 56, W - 92, 3);
    c.fillStyle = RED;
    c.fillRect(46, H - 56, (W - 92) * Math.min(t / total, 1), 3);
    c.restore();
  }

  function draw(now) {
    const t = (now - t0) / 1000;
    drawBase();
    if (t < INTRO_SEC) {
      drawIntro(t / INTRO_SEC);
    } else if (t < INTRO_SEC + MOVIE_SCRIPT.length * CH_SEC) {
      const k = Math.floor((t - INTRO_SEC) / CH_SEC);
      const p = ((t - INTRO_SEC) % CH_SEC) / CH_SEC;
      drawChapter(Math.min(k, MOVIE_SCRIPT.length - 1), p);
      if (window.ArchiveMusic) ArchiveMusic.setIntensity(k >= 4 && k <= 6 ? 1 : 0);
    } else {
      drawOutro(Math.min((t - INTRO_SEC - MOVIE_SCRIPT.length * CH_SEC) / OUTRO_SEC, 1));
    }
    drawProgress(t);
    if (playing && t < total) rafId = requestAnimationFrame(draw);
    else if (playing) MovieRecorder.stop();
  }

  return {
    get duration() { return total; },
    start() {
      setup();
      if (playing) return 'already';
      blob = null; chunks = [];
      if (window.ArchiveMusic) { ArchiveMusic.setMuted(false); ArchiveMusic.start(); }
      const vTrack = canvas.captureStream(30).getVideoTracks()[0];
      const aStream = window.ArchiveMusic ? ArchiveMusic.getAudioStream() : null;
      const mixed = new MediaStream([vTrack].concat(aStream ? aStream.getAudioTracks() : []));
      const mime = 'video/mp4';
      recorder = new MediaRecorder(mixed, { mimeType: mime, videoBitsPerSecond: 2200000, audioBitsPerSecond: 128000 });
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => { blob = new Blob(chunks, { type: 'video/mp4' }); };
      recorder.start(1000);
      playing = true;
      t0 = performance.now();
      rafId = requestAnimationFrame(draw);
      /* 后台标签 rAF 节流兜底:250ms 最低 4fps */
      ivId = setInterval(() => { if (playing) draw(performance.now()); }, 250);
      return 'recording';
    },
    stop() {
      if (!playing) return 'idle';
      playing = false;
      cancelAnimationFrame(rafId);
      clearInterval(ivId);
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      if (window.ArchiveMusic) ArchiveMusic.stop();
      return 'stopping';
    },
    isPlaying() { return playing; },
    ready() { return !!(blob && blob.size); },
    size() { return blob ? blob.size : 0; },
    /* 分块导出 base64(避免一次性大字符串) */
    readChunk(offset, len) {
      if (!blob) return null;
      return new Promise((res) => {
        const fr = new FileReader();
        fr.onload = () => res({ b64: String(fr.result).split(',')[1] || '', done: offset + len >= blob.size });
        fr.onerror = () => res({ b64: '', done: true });
        fr.readAsDataURL(blob.slice(offset, offset + len));
      });
    },
  };
})();
