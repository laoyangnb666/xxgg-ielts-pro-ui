---
version: 2
slug: "ui-theme-workshop"
primary_target: "ui-theme/workshop.js"
related_targets: ["ui-theme/workshop.css", "ui-theme/theme.css", "ui-theme/injector.js", "ui-theme/boot.js"]
---

# Surface brief — 试卷工坊（新版界面扩展）

## Scope

新版界面里的「试卷工坊」：从应用自身题库取题，DIY / AI 组一套试卷，保存在本机，并按真实纸笔雅思版式导出（屏幕预览 + 独立 HTML + 打印 / 存为 PDF）。
这是对已提交世界「登机屏式题目榜」的扩展，不是新世界；不涉及做题页 / 批改页，不修改 `app.asar`。
2026-12-23 第二轮修改：入口与「组卷做题」一起迁入最左侧导航轨「科普」下方；导出物按 British Council / IDP / Official IELTS Practice Materials 的真实纸笔卷重做；窗口顶栏与配色统一。

## Visitor mode

Operate。用户是来组卷、存卷、把卷子导出成可打印文件的备考学生或带练老师。

## Audience / job / action

- **备考学生（自学）**：想针对薄弱 Part / 题型自己拼一套卷子，或让 AI 按难度配一套，存下来反复用；导出成纸质版做整套模考。
- **老师 / 助教（带练）**：快速组一份卷子打印发给学生，或导出 HTML 留存。

**任务**：从左侧导航轨点「试卷工坊」→ 选科目 / 模式 → DIY 逐槽选题或 AI 自动配卷 → 保存 → 预览并下载 / 打印。
**证据**：真实题库 6 个专辑 / 744 个单元（听力 1 个专辑 340 篇，Part 1 90 篇；阅读 5 个专辑 404 篇）；平均正确率来自接口 `averageAccuracy`；保存的试卷存在 `localStorage['xxgg.ui.pro.papers']`，组件缓存 `xxgg.ui.pro.comp.v1`（24h）。

## Constraints

- 不得修改安装目录内任何文件；全部由 `ui-theme/injector.js` 运行时注入（`theme.css + workshop.css`、`boot.js + workshop.js`）。
- 视觉必须与新版界面同一世界：冷灰 `#f2f4f7`、白面板、墨黑 `#12161c`、发丝线 `#e2e5ea`、等宽数字，告警红只用于错误语义；窗口顶栏统一冷白；设置里不再混入原厂六套彩色主题色。
- 导航轨工具入口必须复制原生按钮的 Vue `data-v-*` 作用域属性，继承 54px 高 / 20px 线框图标 / 10px 标签的形态，不能成为浏览器默认按钮。
- 导出物按真实雅思纸笔考试版式：A4 黑框页面、框上居中页码、正式封面（Candidate Name/Number、IELTS 抬头、指令/须知）、PART/READING PASSAGE 排版、段落字母标号、题块黑框、OMR 风格两列答题卡（浅粉听力 / 浅灰阅读纸面）、有答案时才附答案页。
- 默认窗口约 1004×644：双栏（左 208px 我的试卷 + 右编辑区）在窄窗口下不能横向溢出。

## Chosen direction

**同一块屏上的装订台，导出成一份真考卷**：工坊入口长在导航轨里，与主入口同形；打开后接管 `.ielts-main`，仍是组件槽排位的编辑器。导出的那一秒界面退场：试卷有黑框、页码、考生栏与考官答题卡，像从考场发下来的那一份。

**Memorable moment**：在题目榜的导航轨点「试卷工坊」→ 选好组件 → 导出预览里看到正式封面、第 2 页 PART 1 的黑框笔记题、最后一张粉色听力答题卡与两列 40 格。

## Unresolved decisions

- 真实 `window.print()` 弹窗与打印到 PDF 依赖系统打印对话框；自动测试验证了导出预览 DOM、独立 HTML、每页 1123px A4 高与答案页逻辑。
- 答案页仅在登录态接口返回 `rightAnswer` 时出现，本次匿名态未做视觉截图。
- 阅读卷导出页数约 13 页（3 篇），沿用真实分页不压缩版式；后续若需更紧凑可调字号与图片上限。

## Direction contract

THESIS: 试卷工坊是同一条登机屏上的装订台——入口就在最左侧导航轨；导出的那一刻回到正式纸笔卷：黑框页、考生栏、段落字母标号、OMR 答题卡。
OWN-WORLD: 继承 ui-theme-theme-css.md：冷灰纸面底、墨白双面板、发丝线、墨黑方块序号、等宽数字；顶栏与设置浮层去暖色、去彩色；纸面有独立印刷配色，不回流界面。
STORY: 点导航轨「试卷工坊」→ 逐槽挑选或 AI 按难度/题型配好 → 保存 → 导出预览看到封面、试题卷与答题卡 → 下载 HTML 或打印成 PDF。
FIRST VIEWPORT: 左导航轨 7 项：亮点 / 听阅 / 写作 / 词表 / 科普 + 发丝分隔 + 试卷工坊 / 组卷做题；标题栏冷白；集合侧栏底部不再有重复按钮。
FORM: 继承已提交世界「登机屏式题目榜」（seed b21e09d5759f4491，见 `.impeccable/surfaces/ui-theme-theme-css.md`）；本扩展不重新 roll。
FINISH: 2026-12-23 第二轮 finish review 完成；证据见 `.impeccable/review/` 下 `rail-final.png`、`workshop-builder-final.png`、`workshop-export-final.png`、`paper-cover.png`、`paper-question.png`、`paper-sheet.png`、`paper-reading.png`、`paper-reading-tfng.png`、`settings-final.png`。