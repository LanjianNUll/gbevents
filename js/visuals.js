/* =========================================================
   visuals.js — SVG 地图 / 事件时间轴 / 占领条带图 / 统计网格
   全部程序化生成,零外部图片资源
   ========================================================= */

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs) {
  const n = document.createElementNS(SVG_NS, tag);
  if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}

/* 古巴岛轮廓(简化示意多边形) */
const CUBA_PATH = 'M40,150 L90,118 L150,96 L215,84 L278,80 L318,88 L330,102 '
  + 'L312,116 L270,124 L224,126 L178,138 L132,150 L96,164 L64,170 Z';

/* ------- 序章地图:古巴 + 佛州 + 90英里海峡 ------- */
function buildMapIntro(container) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = el('svg', { viewBox: '0 0 360 240', 'aria-hidden': 'true' });
  const mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };

  svg.appendChild(mk('rect', { x: 0, y: 0, width: 360, height: 240, fill: 'transparent' }));

  // 佛罗里达(顶部陆地)
  svg.appendChild(mk('path', {
    d: 'M148,26 L196,20 L240,30 L268,48 L258,58 L216,50 L172,56 L150,44 Z',
    class: 'map-land',
  }));
  const fl = mk('text', { x: 244, y: 34, class: 'map-label', 'text-anchor': 'middle' });
  fl.textContent = '美国·佛罗里达';
  svg.appendChild(fl);

  // 古巴岛
  svg.appendChild(mk('path', { d: CUBA_PATH, class: 'map-land' }));
  const cu = mk('text', { x: 185, y: 112, class: 'map-label', 'text-anchor': 'middle' });
  cu.textContent = '古巴';
  svg.appendChild(cu);

  // 90 英里海峡(虚线)
  svg.appendChild(mk('path', { d: 'M236,58 C230,84 236,96 246,104', class: 'map-strait', fill: 'none' }));
  const st = mk('text', { x: 286, y: 78, class: 'map-label-hi', 'text-anchor': 'middle' });
  st.textContent = '≈145 km';
  svg.appendChild(st);

  // 哈瓦那
  svg.appendChild(mk('circle', { cx: 128, cy: 138, r: 3, class: 'map-site' }));
  const hv = mk('text', { x: 118, y: 152, class: 'map-label', 'text-anchor': 'middle' });
  hv.textContent = '哈瓦那';
  svg.appendChild(hv);

  // 基韦斯特
  svg.appendChild(mk('circle', { cx: 238, cy: 60, r: 2.5, fill: '#ede8da' }));
  const kw = mk('text', { x: 252, y: 64, class: 'map-label', 'text-anchor': 'start' });
  kw.textContent = '基韦斯特';
  svg.appendChild(kw);

  container.appendChild(svg);
}

/* ------- 1903 关塔那摩地图:古巴东南角红点 ------- */
function buildMapGitmo(container) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = el('svg', { viewBox: '0 0 360 150', 'aria-hidden': 'true' });
  const mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };

  svg.appendChild(mk('path', {
    d: 'M20,90 L70,60 L130,44 L200,40 L260,44 L306,60 L318,74 L296,86 L250,92 L196,98 L140,104 L86,108 L48,104 Z',
    class: 'map-land',
  }));
  const cu = mk('text', { x: 150, y: 78, class: 'map-label', 'text-anchor': 'middle' });
  cu.textContent = '古巴岛(东南角)';
  svg.appendChild(cu);

  // 关塔那摩湾
  svg.appendChild(mk('circle', { cx: 288, cy: 74, r: 6, class: 'map-site' }));
  svg.appendChild(mk('circle', { cx: 288, cy: 74, r: 12, class: 'map-ring pulse' }));
  const gt = mk('text', { x: 288, y: 116, class: 'map-label-hi', 'text-anchor': 'middle' });
  gt.textContent = '关塔那摩湾 · 117 km²';
  svg.appendChild(gt);

  // 与海地的相对位置提示
  const ht = mk('text', { x: 336, y: 40, class: 'map-label', 'text-anchor': 'middle' });
  ht.textContent = '→ 海地';
  svg.appendChild(ht);

  container.appendChild(svg);
}

/* ------- 危机地图:导弹射程覆盖圈 + 隔离线 ------- */
function buildMapCrisis(container) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = el('svg', { viewBox: '0 0 360 220', 'aria-hidden': 'true' });
  const mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };

  // 美国(顶部)
  svg.appendChild(mk('path', { d: 'M110,24 L168,16 L232,20 L286,36 L272,50 L214,44 L152,48 L120,40 Z', class: 'map-land' }));
  const fl = mk('text', { x: 250, y: 30, class: 'map-label', 'text-anchor': 'middle' });
  fl.textContent = '美国本土';
  svg.appendChild(fl);

  // 古巴
  svg.appendChild(mk('path', {
    d: 'M60,120 L110,92 L176,80 L240,76 L282,84 L294,98 L276,112 L232,120 L186,132 L140,144 L104,158 L72,164 Z',
    class: 'map-land',
  }));
  const cu = mk('text', { x: 178, y: 108, class: 'map-label', 'text-anchor': 'middle' });
  cu.textContent = '古巴';
  svg.appendChild(cu);

  // 导弹阵地(San Cristóbal)
  svg.appendChild(mk('circle', { cx: 118, cy: 140, r: 3.5, class: 'map-site' }));
  svg.appendChild(mk('circle', { cx: 118, cy: 140, r: 10, class: 'map-ring pulse' }));
  // 射程 2000km 覆盖圈(示意)
  svg.appendChild(mk('circle', { cx: 118, cy: 140, r: 74, class: 'map-zone' }));
  const rng = mk('text', { x: 118, y: 74, class: 'map-label-hi', 'text-anchor': 'middle' });
  rng.textContent = 'R-12 射程 2000 km';
  svg.appendChild(rng);

  // 隔离线(海上弧线)
  svg.appendChild(mk('path', { d: 'M70,54 C40,90 48,140 86,186', class: 'map-strait', fill: 'none' }));
  const q = mk('text', { x: 44, y: 122, class: 'map-label-hi', 'text-anchor': 'middle', transform: 'rotate(-78 44 122)' });
  q.textContent = '海上隔离线';
  svg.appendChild(q);

  // 华盛顿方向
  const dc = mk('circle', { cx: 200, cy: 32, r: 2.5, fill: '#ede8da' });
  svg.appendChild(dc);
  const dct = mk('text', { x: 200, y: 14, class: 'map-label', 'text-anchor': 'middle' });
  dct.textContent = '华盛顿';
  svg.appendChild(dct);

  container.appendChild(svg);
}

const MAP_BUILDERS = { intro: buildMapIntro, gitmo: buildMapGitmo, crisis: buildMapCrisis };

/* ------- 事件时间轴(标题字段兼容 t/h 两种命名) ------- */
function buildTimeline(container, events) {
  events.forEach((ev) => {
    const item = document.createElement('div');
    item.className = 'tl-item' + (ev.danger ? ' danger' : '');
    item.innerHTML =
      '<span class="tl-date">' + ev.d + '</span>' +
      '<span class="tl-title">' + (ev.t || ev.h || '') + '</span>' +
      '<p class="tl-sub">' + ev.s + '</p>';
    container.appendChild(item);
  });
}

/* ------- 三次占领条带图 ------- */
function buildBands(container) {
  const span = OCC_AXIS.to - OCC_AXIS.from;
  OCCUPATIONS.forEach((o) => {
    const row = document.createElement('div');
    row.className = 'band-row';
    const years = o.to - o.from;
    const left = ((o.from - OCC_AXIS.from) / span) * 100;
    const width = (years / span) * 100;
    row.innerHTML =
      '<div class="band-label"><b>' + o.name + '</b><span>' + o.from + '–' + o.to + ' · ' + years + '年</span></div>' +
      '<div class="band-track"><div class="band-fill" style="left:' + left.toFixed(1) + '%;width:' + width.toFixed(1) + '%"></div></div>' +
      '<p class="chart-note" style="margin-top:4px">' + o.why + '</p>';
    container.appendChild(row);
  });
  const axis = document.createElement('div');
  axis.className = 'axis';
  axis.innerHTML = OCC_AXIS.ticks.map((t) => '<span>' + t + '</span>').join('');
  container.appendChild(axis);
}

/* ------- 统计网格(猪湾 / 尾声) ------- */
function buildStatGrid(container, items) {
  items.forEach((it) => {
    const d = document.createElement('div');
    d.className = 'stat';
    d.innerHTML =
      '<b>' + it.n + (it.suffix || '') + '</b>' +
      '<i>' + it.label + '</i>' +
      (it.sub ? '<small>' + it.sub + '</small>' : '');
    container.appendChild(d);
  });
}

function renderVisuals() {
  document.querySelectorAll('[data-map]').forEach((box) => {
    const fn = MAP_BUILDERS[box.dataset.map];
    if (fn) fn(box);
  });
  [['tlMaine', MAINE_EVENTS], ['tlRev', REV_EVENTS], ['tlCrisis', CRISIS_DAYS]].forEach((pair) => {
    const box = document.getElementById(pair[0]);
    if (box) buildTimeline(box, pair[1]);
  });
  const bands = document.getElementById('bands');
  if (bands) buildBands(bands);
  const pig = document.getElementById('pigStats');
  if (pig) buildStatGrid(pig, PIG_STATS);
  const end = document.getElementById('endStats');
  if (end) buildStatGrid(end, END_STATS);
}
