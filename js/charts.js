/* =========================================================
   charts.js — Chart.js 对比图(兵力 / 核弹头)
   CDN 失败时降级为文本标注,不阻塞叙事
   ========================================================= */

const CHART_FONT = {
  family: "-apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif",
  size: 11,
};

const CHART_BASE = {
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { enabled: false } },
  scales: {
    x: {
      display: false,
      beginAtZero: true,
    },
    y: {
      grid: { display: false },
      ticks: { color: '#b3b0a3', font: { ...CHART_FONT, size: 12 } },
    },
  },
};

function valueLabels(chart, values) {
  const meta = chart.getDatasetMeta(0);
  values.forEach((v, i) => {
    const bar = meta.data[i];
    if (!bar) return;
    chart.ctx.font = '700 13px Georgia, serif';
    chart.ctx.fillStyle = '#ede8da';
    chart.ctx.textAlign = 'right';
    chart.ctx.textBaseline = 'middle';
    chart.ctx.fillText(Number(v).toLocaleString('zh-CN'), bar.x - 6, (bar.y + bar.base) / 2);
  });
}

function makeBar(canvasId, labels, values, colors, xMax) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || typeof Chart === 'undefined') return null;
  return new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: colors,
        borderWidth: 0,
        borderRadius: 3,
        barThickness: 34,
      }],
    },
    options: {
      ...CHART_BASE,
      scales: {
        ...CHART_BASE.scales,
        x: { display: false, beginAtZero: true, max: xMax },
      },
      animation: { duration: 900, easing: 'easeOutQuart' },
      plugins: {
        ...CHART_BASE.plugins,
        afterDraw: (chart) => valueLabels(chart, values),
      },
    },
  });
}

function renderCharts() {
  makeBar('chartPig', PIG_FORCE.labels, PIG_FORCE.values, ['rgba(224,90,82,0.9)', 'rgba(124,138,107,0.85)'], 22000);
  makeBar('chartNuke', NUKE_DATA.labels, NUKE_DATA.values, ['rgba(224,90,82,0.9)', 'rgba(217,164,65,0.85)'], 4000);
  document.getElementById('pigNote').textContent = PIG_FORCE.note;
  document.getElementById('nukeNote').textContent = NUKE_DATA.note;
}
