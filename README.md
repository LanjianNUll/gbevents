# 90 英里 · 美国与古巴军事百年档案 H5

> 一部全屏立体翻页 + 逐字阅读的移动端历史叙事 H5。从 1898「缅因号」爆炸到 1962 导弹危机十三天,再到今天的禁运与关塔那摩——一道 90 英里的海峡,两个世纪的恩怨。

**在线观看**:https://lanjiannull.github.io/gbevents/

![cover](https://img.shields.io/badge/style-解密档案红-e05a52) ![tech](https://img.shields.io/badge/stack-HTML+CSS+JS+Three.js-blue) ![video](https://img.shields.io/badge/MP4-125s 带配乐-green)

## ✨ 特性

| 特性 | 说明 |
| --- | --- |
| 🎞 全屏放映册 | 11 层全屏 slide,告别长页滚动 |
| 🧊 3D 立体转场 | perspective 翻页:离开屏上翻虚化,新屏从深处升起 |
| 📖 逐字阅读 | 正文按打字机节奏逐字点亮(130ms/字) |
| 🗺 程序化可视化 | 3 张 SVG 态势地图、条带图、时间轴,零图片资源 |
| 🎛 Chart.js 对比图 | 猪湾兵力、1962 美苏核弹头库存 |
| 🌍 Three.js 沙盘 | 720p 可拖拽加勒比 3D 战区(射程圈/隔离线/要点立柱) |
| 🎵 Web Audio 配乐 | 程序化合成:低音铺底+心跳脉冲(危机章节加速)+五声氛围铃 |
| 🤔 互动决策 | 「你是 1962 年的白宫」三选项,对比历史走向 |
| 🎥 MP4 导出 | 页面内程序化电影画布直录 H.264+AAC(125s 带配乐) |
| 📱→🖥 响应式 | 竖屏 H5 优先,≥720px 自动居中放大适配桌面 |

## 📖 章节

1. **1898 缅因号** — 一声爆炸,一场战争(REMEMBER THE MAINE)
2. **1901–1922 插旗的年代** — 普拉特修正案 · 三次军事占领 · 关塔那摩租借
3. **1959 革命** — 卡斯特罗进哈瓦那 · 断交
4. **1961 猪湾** — 1400 人登陆 · 72 小时溃败
5. **1961–62 猫鼬与北木** — 伪造袭击提案 · 从未实施
6. **1962 十三天** — 核悬崖边 · 海上隔离 · 零枚导弹发射
7. **今天 余波** — 60+ 年禁运 · 未结算

## 🚀 本地运行

```bash
python -m http.server 8942
# 打开 http://127.0.0.1:8942/
```

零构建、零图片资源;Chart.js / Three.js 走 jsDelivr CDN,断网时自动降级为文字提示。

## 🎬 影片导出(内置)

页面内 `MovieRecorder.start()` 启动程序化电影画布(720×1280),`MediaRecorder` 直录 `video/mp4`(H.264+AAC),音轨来自 Web Audio `MediaStreamDestination`。见 `js/movie.js`。

## 📁 结构

```
index.html        # 11 层 slide 结构 + importmap + Three.js inline module
css/style.css     # 解密档案美学:炭黑纸纹 + 机密红章 + 3D 转场 + 逐字动效
js/data.js        # 章节数据与文案
js/visuals.js     # SVG 地图 / 时间轴 / 条带图
js/charts.js      # Chart.js 对比图
js/audio.js       # Web Audio 程序化配乐
js/main.js        # 放映册引擎:3D 转场 / 逐字 / 播放器
js/movie.js       # 电影画布与 MP4 录制
movie.mp4         # 125s 带配乐成片
PROMPT.md         # 本项目全部提示词(人机共创记录)
```

## 📜 史料来源

美国国务院历史学家办公室公开文献 · 美国国家安全档案馆解密档案(1997 公开的 Northwoods 文件等)· 联合国文件与主流媒体历史报道。部分数字(1962 核弹头库存、禁运损失、猪湾伤亡)为学界与官方通行口径,存在不同说法。本页为历史科普叙事,不构成立场表达。

---
Made by [LanjianNUll](https://github.com/LanjianNUll) · 2026-12-31
