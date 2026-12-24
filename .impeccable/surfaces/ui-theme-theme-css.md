---
version: 1
slug: "ui-theme-theme-css"
primary_target: "ui-theme/theme.css"
related_targets: []
---

# Surface brief — 九分学长考雅机考平台 · 新版界面（运行时注入主题）

## Scope

覆盖应用左侧全部导航视图（亮点、听阅、写作、词表、科普、统计、设置弹层）的**浏览类界面**。做题页与批改页不在范围内，保持原厂。

交付形态：安装在应用目录之外的运行时注入主题（CSS + 页面脚本 + 启动器），不修改 `app.asar`。

## Visitor mode

Operate。用户是来完成任务的人：找到题目、看懂自己的正确率、开始练习。

## Audience / job / action

- **备考学生（自学）**：长时间刷题，要快速扫读 341 篇的题目榜，盯「我的正确率 vs 平均正确率」的差距，反复重做。
- **老师 / 助教（带练）**：投屏讲解，要状态一眼可辨、字号够大、能快速指到具体题目。

**任务**：在集合 → Part → 题目三级结构里定位题目，读懂完成状态与两个正确率，然后开始练习或查看上次结果。

**内容与证据**：真实题库数据（D家听全年高频 341 篇，Part 1 共 90 篇，*Activity Holidays / 阳光户外度假* 我的 90% / 平均 54.88%），真实统计（听力共做 80 题、我的 69%、平均 64%）。不得编造用户数、付费或提分数据。

## Constraints

- 不得修改安装目录内任何文件；`app.asar` 会被 `electron-updater` 整体替换。
- 原厂 UI 完整保留，两套界面在设置里平权；新版默认生效。
- 用户实际开启大字号（`xxgg.exam.textScale = xl`），所有密度决策必须在 xl 字号下成立。
- 应用自带 6 套主题色，注入层不得破坏它。
- 界面语言为中文。

## Chosen direction

**登机屏式题目榜**：题目榜是一块按序排位的屏，每行是固定列网格，「我的 / 平均」是登机牌上的分段字段；数据变化的那一行原地保持高亮。

**Memorable moment**：正确率变化的那一行不消失、不跳位，它留在原位并保持高亮，直到你看过它。

## Unresolved decisions

- ~~是否把「变化行保持高亮」接到真实的正确率变化上~~ —— 已接上：`ui-theme/boot.js` 每次渲染后比对 `localStorage['xxgg.ui.pro.acc']` 里记录的「我的」正确率，值变化即给该行加 `pro-changed`，行不跳位，鼠标移入或聚焦后解除。
- ~~亮点视图的轮播在新版下的具体密度~~ —— 已按真实内容确认：沿用应用原生轮播布局，只把指示点与 CTA 收敛到墨黑单强调色。
- 平台为桌面 Electron 固定窗口（默认 1004×644），不提供移动端布局；窄视口截图不作为出货视口。

## Direction contract

THESIS: 题目榜是一块登机屏——行按序排位、字段分段标注、变化原地保持高亮；它拒绝把 341 篇题目做成同尺寸卡片的题库墙。

OWN-WORLD: 冷灰纸面底 `#f5f6f8`、墨黑 `#12161c`、单一告警红 `#d8362b`、次级灰 `#7a8592`；分段字段带小号标签，等宽数字，固定列网格，发丝分隔线；整屏只有一种强调色，只在「变化」时出现。

STORY: 学生打开题库，一眼看到自己的正确率与平均值的差距在哪一行；老师投屏时，全班能同时看到哪一行被高亮、哪一行还没做。

FIRST VIEWPORT: 左导航（深色控制台）+ 集合列表（单行紧凑）+ 主区题目榜；题目榜每行自左至右为状态点、中英标题、我的正确率、平均正确率、箭头，列对齐到固定网格；主操作（开始练习）在行展开后出现在右侧原位。

FORM: 登机牌与登机屏，dealt challenger 3（verdict: wins），seed: b21e09d5759f4491

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
