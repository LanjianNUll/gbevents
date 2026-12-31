# gbevents — One Prompt → Interactive H5 Video

> **在 DSH For OortCloud Work 上,用一句话提示词生成交互式 H5 短片与带配乐 MP4。**
> 本仓库是完整的方法论示范:`PROMPT.md` 里是真实对话的全部提示词,演示主题「90 英里:美国与古巴军事百年」只是素材——换成任何主题都能套用同一套流程与模板。

**在线 Demo**:https://lanjiannull.github.io/gbevents/
**演示成片**:movie.mp4(125 秒,720×1280,带程序化配乐)

---

## 💡 一句话,一部片

把六轮对话的全部需求**总结成一句话**,直接发给 DSH For OortCloud Work:

```
用网页讲故事的形式做一个 h5:讲美国对古巴的军事行动史——要有
全屏档案册式的 3D 立体翻页转场、逐字打字机阅读效果、章节式自动
播放(配乐联动、危机章节心跳加速)、SVG 态势地图与 Chart.js 数
据图表、可拖拽的 Three.js 战区沙盘、Web Audio 程序化配乐,并把
成片导出为带声音的 MP4;大屏要居中放大适配桌面。
```

Agent 会自动完成:叙事大纲 → 数据与文案 → 可视化编码 → 交互引擎 → 本地预览与自检 → 迭代打磨 → MP4 导出。这句话不是一次写好的——它由 6 轮自然对话逐步涌现(原始逐轮记录见 [PROMPT.md](PROMPT.md)),这是刻意的设计:**你不需要预先想清楚全部需求,像聊天一样加轮次即可,最后再让 Agent 帮你把对话浓缩成一句话沉淀复用**。

**这就是本仓库想证明的事**:提示词即生产力。从一句话起步,越聊越准,聊完沉淀。

## 🧩 放映册模板(可复用)

demo 沉淀出一套可复用的「档案放映册」H5 模板:

| 能力 | 实现 |
| --- | --- |
| 全屏翻页 | 11 层 slide 叠放,`perspective` 3D 立体转场(上翻/沉底) |
| 逐字阅读 | 正文拆字、打字机节奏逐字点亮(130ms/字) |
| 自动放映 | 按字数计算停留时长,配乐联动,手动操作即暂停 |
| 程序化可视化 | SVG 态势地图 / 时间轴 / 条带图,零图片资源 |
| 图表 | Chart.js 对比图 |
| 3D 场景 | Three.js 沙盘(拖拽旋转、程序化几何) |
| 配乐 | Web Audio 合成:低音铺底 + 心跳脉冲 + 五声氛围铃 |
| 互动 | 决策卡、翻牌、计数动画 |
| MP4 导出 | 页面内电影画布 + MediaRecorder 直录 H.264/AAC |
| 响应式 | 竖屏 H5 优先,≥720px 居中放大适配桌面 |

## 🖥 关于 DSH For OortCloud Work

**工作任务的自动完成**:用自然语言描述目标,由 Agent 理解页面、规划步骤、操作现有 Web 系统并反馈结果——无需重建、迁移或改造旧系统,同时提供 70+ 个 OortCloud 服务场景。

- Windows 桌面版(自动更新):[官方下载页](https://workup.oortcloudsmart.com:2443/bus/apaas-web/oortcodexweb/download/index.html)
- macOS(M 系列)/ Windows 10 / 11 支持,Linux 与 HarmonyOS 即将推出

## 🚀 复现步骤

1. 安装 DSH For OortCloud Work(上方下载页)
2. 新建会话,把 [PROMPT.md](PROMPT.md) 第 1 轮的提示词发给 Agent
3. 按需追加后续轮次的提示词(或直接说「参照 PROMPT.md 迭代」)
4. 得到 H5 后,按本仓库结构提交到你的 GitHub 仓库,Settings → Pages 启用即可获得 github.io 地址

零构建、零图片资源;Chart.js / Three.js 走 CDN,断网自动降级。

## 📁 结构

```
index.html        # 11 层 slide + importmap + Three.js inline module
css/style.css     # 解密档案美学 + 3D 转场 + 逐字动效 + 大屏适配
js/data.js        # 章节数据与文案(换成你的主题只改这里)
js/visuals.js     # SVG 地图 / 时间轴 / 条带图
js/charts.js      # Chart.js 对比图
js/audio.js       # Web Audio 程序化配乐
js/main.js        # 放映册引擎:3D 转场 / 逐字 / 播放器
js/movie.js       # 电影画布与 MP4 录制
movie.mp4         # 演示成片(125s)
PROMPT.md         # 全部提示词与踩坑记录(核心)
```

## 📜 免责声明

demo 中的历史内容基于公开史料整理(美国国务院历史学家办公室公开文献、美国国家安全档案馆解密档案等),部分数字为学界与官方通行口径,存在不同说法;仅为展示提示词工程能力的历史科普叙事,不构成立场表达。

---
Made by [LanjianNUll](https://github.com/LanjianNUll) with DSH For OortCloud Work · 2026-12-31
