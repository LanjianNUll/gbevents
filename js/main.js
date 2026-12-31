/* =========================================================
   main.js — v2 放映册引擎:全屏 slide + 3D 立体转场
   逐字阅读(260ms/字) · 章节式播放 · 配乐联动
   ========================================================= */

(function () {
  'use strict';

  /* ---------- 1. 渲染静态可视化 ---------- */
  renderVisuals();
  renderCharts();

  const slides = Array.from(document.querySelectorAll('.slide'));
  const dotsBox = document.getElementById('dots');
  const yearNow = document.getElementById('yearNow');
  const progressBar = document.getElementById('progressBar');
  const playBtn = document.getElementById('playBtn');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const TRANSITION_MS = 1150;
  const CH_MS = 130;          /* 逐字间隔:打字机速度(普通朗读的 2 倍) */
  const EXTRA_MS = 7000;      /* 每屏标题/组件额外展示时间 */

  /* ---------- 2. 章节圆点 ---------- */
  slides.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'dot' + (i === 0 ? ' on' : '');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', '第' + i + '屏 ' + (s.dataset.title || ''));
    b.addEventListener('click', () => go(i));
    dotsBox.appendChild(b);
  });
  const dots = Array.from(dotsBox.children);

  /* ---------- 3. 逐字拆分 ---------- */
  function charify(slide) {
    slide.querySelectorAll('.readme').forEach((p) => {
      if (p.dataset.chified) return;
      const text = p.textContent;
      p.textContent = '';
      let i = 0;
      for (const ch of text) {
        const sp = document.createElement('span');
        sp.className = 'ch';
        sp.style.setProperty('--i', i++);
        sp.textContent = ch;
        p.appendChild(sp);
      }
      p.dataset.chified = '1';
    });
  }
  slides.forEach(charify);

  /* ---------- 4. 激活屏效果:逐字点亮 / 计数 / 条带 ---------- */
  function countUp(elm) {
    const target = parseInt(elm.dataset.count, 10);
    const suffix = elm.dataset.suffix || '';
    const dur = 1300, t0 = performance.now();
    (function step(now) {
      const p = Math.min((now - t0) / dur, 1);
      elm.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  function litChars(slide) {
    if (slide._litTimers) slide._litTimers.forEach(clearTimeout);
    slide._litTimers = [];
    const chars = slide.querySelectorAll('.readme .ch');
    chars.forEach((c) => c.classList.remove('lit'));
    chars.forEach((c, i) => {
      slide._litTimers.push(setTimeout(() => c.classList.add('lit'), i * CH_MS));
    });
  }
  function activateSlide(slide) {
    litChars(slide);
    slide.querySelectorAll('.num[data-count]').forEach(countUp);
    slide.querySelectorAll('.band-fill').forEach((f, i) =>
      setTimeout(() => f.classList.add('on'), 300 + i * 260));
  }
  document.querySelectorAll('#bands').forEach((b) => b && b.querySelectorAll('.band-fill'));

  /* ---------- 5. 3D 翻页引擎 ---------- */
  let cur = 0, busy = false, playTimer = 0, playing = false;

  function dwellOf(i) {
    const body = slides[i].querySelector('.readme');
    const chars = body ? body.querySelectorAll('.ch').length : 0;
    return Math.max(12000, chars * CH_MS + EXTRA_MS);
  }
  function scheduleNext() {
    clearTimeout(playTimer);
    if (!playing) return;
    playTimer = setTimeout(() => {
      if (cur >= slides.length - 1) { stopPlay(true); return; }
      go(cur + 1, 1);
    }, dwellOf(cur));
  }

  function go(n, dir) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (busy || n === cur) return;
    busy = true;
    dir = dir || (n > cur ? 1 : -1);

    const from = slides[cur];
    const to = slides[n];

    /* 离开屏:向前翻 = 翻向上方(above),向后翻 = 沉向下方(below) */
    from.classList.remove('active');
    from.classList.add(dir > 0 ? 'above' : 'below');
    /* 进入屏:从相反的预备位归位 */
    to.classList.remove('below', 'above');
    to.classList.add('active');

    cur = n;
    dots.forEach((d, j) => d.classList.toggle('on', j === cur));
    yearNow.textContent = slides[cur].dataset.year || '';
    yearNow.classList.remove('tick');
    void yearNow.offsetWidth;
    yearNow.classList.add('tick');
    progressBar.style.width = ((cur / (slides.length - 1)) * 100).toFixed(1) + '%';

    if (window.ArchiveMusic) ArchiveMusic.setIntensity(cur >= 5 && cur <= 8 ? 1 : 0);

    setTimeout(() => {
      slides.forEach((s, j) => {
        if (j !== cur) s.classList.remove('above', 'below');
        if (j < cur) s.classList.add('above');
        else if (j > cur) s.classList.add('below');
      });
      /* 重新触发逐字与计数 */
      to.classList.remove('read');
      void to.offsetWidth;
      to.classList.add('read');
      activateSlide(to);
      busy = false;
      if (playing) scheduleNext();
    }, TRANSITION_MS + 60);
  }

  /* 初始第一屏进入阅读态 */
  requestAnimationFrame(() => {
    slides[0].classList.add('read');
    activateSlide(slides[0]);
  });

  /* ---------- 6. 播放 / 暂停 ---------- */
  function startPlay() {
    if (playing) return;
    playing = true;
    playBtn.textContent = '⏸';
    playBtn.classList.add('playing');
    if (window.ArchiveMusic) { ArchiveMusic.setMuted(false); ArchiveMusic.start(); }
    if (cur >= slides.length - 1) go(0, -1);
    else scheduleNext();
  }
  function stopPlay(ended) {
    playing = false;
    clearTimeout(playTimer);
    playBtn.textContent = ended ? '⟲' : '▶';
    playBtn.classList.remove('playing');
    if (window.ArchiveMusic) ArchiveMusic.stop();
    if (ended) { playBtn.title = '重播'; }
  }
  playBtn.addEventListener('click', () => { playing ? stopPlay(false) : startPlay(); });
  prevBtn.addEventListener('click', () => go(cur - 1, -1));
  nextBtn.addEventListener('click', () => go(cur + 1, 1));

  /* ---------- 7. 手势与键盘 ---------- */
  let touchY = 0, touchX = 0;
  const deck = document.getElementById('deck');
  deck.addEventListener('touchstart', (e) => {
    touchY = e.touches[0].clientY;
    touchX = e.touches[0].clientX;
  }, { passive: true });
  deck.addEventListener('touchend', (e) => {
    const dy = e.changedTouches[0].clientY - touchY;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx)) go(cur + (dy < 0 ? 1 : -1), dy < 0 ? 1 : -1);
    else if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (e.target.closest('button, input, textarea, select')) return;
    if (e.code === 'Space') { e.preventDefault(); playing ? stopPlay(false) : startPlay(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') go(cur + 1, 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') go(cur - 1, -1);
  });

  /* ---------- 8. 决策互动 ---------- */
  const decList = document.getElementById('decList');
  const decResult = document.getElementById('decResult');
  if (decList && typeof DECISIONS !== 'undefined') {
    DECISIONS.forEach((d) => {
      const btn = document.createElement('button');
      btn.className = 'dec-btn';
      btn.type = 'button';
      btn.innerHTML = '<span class="key">' + d.key + '</span>' + d.tag;
      btn.addEventListener('click', () => {
        decList.querySelectorAll('.dec-btn').forEach((b) => b.classList.remove('picked'));
        btn.classList.add('picked');
        if (d.real) btn.classList.add('real');
        decResult.hidden = false;
        decResult.innerHTML = d.real
          ? '<b>↩ 你与历史的选择一致。</b>' + d.result
          : '<b>历史没有走这条路。</b>' + d.result;
      });
      decList.appendChild(btn);
    });
  }

  /* ---------- 9. 配乐开关 ---------- */
  const musicBtn = document.getElementById('musicBtn');
  if (musicBtn && window.ArchiveMusic) {
    musicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (ArchiveMusic.isRunning()) {
        ArchiveMusic.setMuted(true);
        musicBtn.classList.remove('on');
      } else {
        ArchiveMusic.setMuted(false);
        ArchiveMusic.start();
        musicBtn.classList.add('on');
      }
    });
  }

  /* ---------- 10. 加载兜底 ---------- */
  if (typeof Chart === 'undefined') {
    document.querySelectorAll('.chartbox').forEach((box) => {
      box.innerHTML = '<p class="chart-note">图表资源未能加载(CDN 不可达),不影响正文阅读。</p>';
      box.style.height = 'auto';
    });
  }
  setTimeout(() => {
    const s3 = document.getElementById('scene3d');
    if (s3 && !window.__SCENE3D_OK && !s3.querySelector('canvas')) {
      s3.innerHTML = '<p class="scene3d-fallback">3D 场景未能加载(网络受限),不影响正文阅读。</p>';
    }
  }, 4000);
})();
