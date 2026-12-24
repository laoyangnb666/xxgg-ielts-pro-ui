---
name: 九分学长考雅机考平台 · 新版界面
description: 登机屏式题目榜——行按序排位、字段分段标注、变化原地保持高亮
colors:
  ink: "#12161c"
  ink-2: "#3d4652"
  ink-3: "#5d6773"
  ground: "#f2f4f7"
  panel: "#ffffff"
  line: "#e2e5ea"
  line-strong: "#cfd4db"
  alert: "#d8362b"
  alert-soft: "#fbeae8"
  rail: "#12161c"
  rail-edge: "#0a0d11"
  rail-fg: "#8b95a1"
  rail-fg-dim: "#4b545f"
  ink-hover: "#000000"
  arrow-soft: "#aab2bc"
  selection: "#d9dee6"
  sheet-ink: "#111111"
  sheet-muted: "#444444"
  sheet-bg-listening: "#fdf4f5"
  sheet-bg-reading: "#f2f3f6"
  sheet-band-listening: "#efc0ca"
  sheet-band-reading: "#cbd0d8"
typography:
  title-row:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "13.5px"
    fontWeight: 600
    lineHeight: 1.4
  body-secondary:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
  data-number:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.2
    fontFeature: "tabular-nums"
  label:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "10.5px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.1em"
  chip:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "9.5px"
    fontWeight: 600
    lineHeight: 1.4
  micro:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "9px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.04em"
  editor-title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  section-title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.3
rounded:
  micro: "2px"
  tag: "3px"
  status: "4px"
  control: "5px"
  item: "6px"
  option: "7px"
  panel: "8px"
  dialog: "10px"
spacing:
  row-x: "16px"
  row-y: "10px"
  data-col: "132px"
  section-top: "18px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
    rounded: "{rounded.control}"
    height: "26px"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.control}"
    height: "26px"
  list-row:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
  list-row-hover:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
  list-row-changed:
    backgroundColor: "{colors.alert-soft}"
    textColor: "{colors.ink}"
  status-cell:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink-3}"
    rounded: "{rounded.status}"
    size: "18px"
  status-cell-done:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
    rounded: "{rounded.status}"
    size: "18px"
  workshop-entry:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.item}"
    height: "36px"
  paper-sheet:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.sheet-ink}"
    rounded: "0px"
    width: "210mm"
---

# Design System: 九分学长考雅机考平台 · 新版界面

## Overview

**Creative North Star: "登机屏式题目榜"**

界面是一块按序排位的屏，不是一墙卡片。341 篇题目按集合 → Part → 题目排列，每行是固定列网格：状态格、中英标题、「我的 / 平均」两个带标签的分段字段、箭头。读数对齐到同一列，扫一眼就能比较自己与平均值的差距。

颜色只有三层：冷灰纸面底、墨黑主字与主操作、次级灰辅助字；唯一的彩色是告警红，它只在「正确率变化过的那一行」出现——这一行留在原位并保持高亮，直到你看过它。这是整套界面唯一被授权使用强调色的地方。

**Key Characteristics:**
- 固定列网格 + 发丝分隔线的单面板列表，行高约 47px
- 中英标题单行并排：英文加粗、中文弱化为次级灰
- 数字统一等宽对齐（`tabular-nums`）
- 单一强调色：告警红只标变化行，不用于装饰
- 深色导航轨 + 浅色双面板（集合侧栏 / 主区）；顶部窗口栏统一为冷白，不再沿用原厂暖米色
- 同世界扩展「试卷工坊」：覆盖在 `.ielts-main` 区域上的双栏工作面（我的试卷 / 组卷编辑），入口与「组卷做题」一起放在最左侧导航轨「科普」下方
- 导出物是纸：A4 雅思纸笔试卷在预览与打印里回到白纸黑字，使用独立的印刷排版（页框、页码、段落字母标号、考官用答题卡），不套用软件界面的灰底与圆角

## Colors

冷灰与墨黑构成全部界面，告警红是唯一特许的彩色。

### Primary
- **墨黑** (#12161c): 主文字、主操作按钮、已完成状态格、激活的导航轨项。它承担「确定的动作」与「已完成」。
- **冷灰纸面** (#f5f6f8): 应用画布、悬停行底色、次级面板底。
- **白面板** (#ffffff): 集合侧栏、主面板、列表行、弹层内容。

### Neutral
- **主字黑** (#12161c): 英文标题、我的正确率、主按钮文字。
- **次字灰** (#3d4652): 中文副标题、按钮文字、说明文本。
- **辅助灰** (#5d6773): 标签（我的 / 平均）、分组小标题、平均百分比、计数。白色上对比度 5.75:1。
- **发丝分隔线** (#e2e5ea): 列表行分隔、面板描边、分组标题延伸线。
- **强描边** (#cfd4db): 控件悬停描边、未完成状态格描边。
- **导航轨底** (#12161c) / **轨内图标** (#8b95a1): 左侧导航，激活项为白色文字配 14% 白色底。

### Paper (Exported Test Sheet)
导出试卷是「纸」，不是软件面板：白纸 (#ffffff) + 黑字 (#111111) + 次级灰 (#444444) + 发丝线 (#777777)。试题页四周有 1pt 黑色页框、页码居中置于框上；答题卡整页带纸色：听力浅粉底 (#fdf4f5) + 粉色识别带 (#efc0ca)，阅读浅灰底 (#f2f3f6) + 灰色识别带 (#cbd0d8)。纸色只属于答题卡这一张纸，不回流到应用界面。

### Named Rules
**The One Alert Rule.** 告警红 (#d8362b) 只用于「正确率变化过的行」以及词表答题的正确/错误语义，绝不做装饰性点缀。

**The Paper Is Not UI Rule.** 试题卷、答题卡与答案页只属于印刷文档：使用 A4 / 毫米 / pt 的独立排版与白纸黑字配色，不把软件界面的圆角、灰底或按钮带进纸里；答题卡纸带色是纸笔考试的真实识别色，不属于应用界面强调色。

## Typography

**Body Font:** system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif （应用原生字体栈，不额外引入字体。注意：该字体栈作为界面正文字体使用，不充当展示字体。）

**Character:** 系统无衬线 + 等宽数字。没有展示字号，层级只靠字重、字号、颜色三档拉开。

### Hierarchy
- **Title row** (600, 13.5px): 题目英文标题。单行，过长省略。
- **Body secondary** (400, 12px, #3d4652): 题目中文副标题；与英文标题同行并排。
- **Data number** (700, 12px / 600, 10.5px, `tabular-nums`): 「我的」正确率 12px 700；「平均」10.5px 600 辅助灰；计数 11–12.5px。
- **Label** (600–700, 9–10.5px): 「我的 / 平均」行内小标签（9px，字距 0.04em）；分组标题与侧栏小节标题（10.5–11px，字距 0.1em）。
- **Chip** (600, 9.5px): 试卷列表里的 `AI` / `DIY` 标签，浅灰底 #eef0f3，3px 圆角。
- **Editor title** (700, 17px, -0.01em): 试卷工坊右侧的试卷名称输入框，底部 1px 线随悬停/聚焦出现。
- **Paper type** (印刷文档专用): Arial 10.5pt 正文 / 9.5pt 说明 / 8pt 页眉页脚，行高 1.45；答题卡题号 8.5pt。纸面字号不参与界面字号梯度。

### Named Rules
**The Tabular Number Rule.** 所有正确率、篇数、计数与统计数字必须 `font-variant-numeric: tabular-nums`，保证跨行小数位对齐。

## Layout

三栏结构：左侧 64px 深色导航轨（应用原生宽度，固定）、集合侧栏（可拖拽缩放，默认约 240–280px）、主面板占据剩余宽度。窗口默认约 1004×644，为桌面固定窗口应用，不提供移动端布局。

- **窗口顶栏**：36px 高，原厂注入 `--wc-bg: #fbf6ed` 暖米色；新版统一为冷白 `#ffffff`、底部 1px `#e2e5ea` 分隔、标题与图标用 `#5d6773 / #3d4652`。
- **深色导航轨**：`亮点 / 听阅 / 写作 / 词表 / 科普`，其后一条 26px 发丝分隔线，下方是工具入口 `试卷工坊 / 组卷做题`（各 53.5px 高，与主入口同形：20px 线框图标 + 10px 标签；打开对应功能时整块浅白底高亮），底部保留 `计划（滚动文字）/ 设置`。集合侧栏底部原本的独立「组卷做题 / 试卷工坊」按钮已隐藏。
- **列表行**：grid，左侧 18px 状态格，中间弹性标题列，右侧 132px 数据列 + 箭头。行内边距 10px 16px，行间 1px 发丝线。
- **集合条目**：单行紧凑，26px 徽标 + 名称 + 右对齐计数；选中态为浅灰底 + 描边，不使用侧边色条。
- **分组标题**：`PART 1` 式小号大写标签 + 篇数 + 向右延伸的发丝横线，上距 18px。
- **顶栏**：Part 标签行（20px 间距，激活项 2px 墨黑下划线）+ 筛选 / 显示题型按钮。
- **试卷工坊覆盖层**：定位并贴合 `.ielts-main` 矩形（左缘紧贴集合侧栏，顶到内容区顶，盖住题目榜与顶栏；左导航轨与集合侧栏保留可见可点）。顶部 48px 白色标题条（「试卷工坊」+ 说明 + 关闭）；下方双栏：左 208px 白底「我的试卷」清单 + `+ 新建试卷`，右弹性组卷/导出区。编辑器内部由标题输入、模式页签（DIY / AI，激活项墨黑下划线）、科目分段（听力 / 阅读，两字按钮）、AI 条（难度 chips + 墨黑「AI 智能组卷」）、组件槽列表、底部操作条（状态/错误 + 删除/清空/仅保存/保存并导出预览）自上而下组成。默认 1004px 窗口下右区约 445px，底部操作条与槽行均不横向溢出；高度不足时只滚动 `.pro-bd-body`，标题与底栏固定。

## Elevation & Depth

默认完全扁平：面板靠 1px 描边与底色差分层，不投影、不位移。唯一的阴影属于临时浮层（版本切换窗口：`0 24px 48px -18px rgba(18,22,28,0.38)`），悬浮在遮罩之上。

### Shadow Vocabulary
- **Modal lift** (`0 24px 48px -18px rgba(18, 22, 28, 0.38)`): 仅用于设置里的版本切换窗口。
- **Paper preview lift** (`0 10px 26px -18px rgba(18, 22, 28, 0.42)`): 仅用于试卷工坊导出预览里的 A4 纸张，让纸与灰色画布分开；打印或下载的 HTML 中不存在阴影。
- **App-owned popovers**: 应用自带的操作菜单与弹层沿用其原有阴影，不覆写。

### Named Rules
**The Flat-by-Default Rule.** 列表行在静止、悬停、展开三种状态下都保持无阴影；层级只靠底色变化（白 → #f7f8fa → #f0f2f5）传递。试卷工坊的界面 chrome（清单、槽位、picker、AI 条、按钮）同样无阴影；唯一的纸面投影属于「屏幕上的纸张预览」，打印即消失。

## Shapes

圆角是克制的阶梯：标签 3px，状态格 4px，按钮/搜索框 5px，集合条目与输入 6px，面板 8px，弹窗 10px。状态格是 18px 方块而非圆形——方块的「格」是这套界面的最小签名形。进度条高 4–6px，两端 2–3px 圆角。所有分隔线为 1px。组件槽位是 6px 圆角的 1px 描边行，左侧 22px 墨黑方块序号（1–4 / 1–3）；模拟卷面上的题号、答案格与点线则是真方块与直线（0px 圆角）。

## Components

### Buttons
- **Shape:** 26px 高，5px 圆角，12px 600 字重。
- **Primary:** 墨黑底白字（`--pro-ink`），悬停转纯黑。用于「开始练习 / 登录 / 查看详情」。
- **Secondary:** 白底 + #cfd4db 描边 + 次字灰，悬停转 #f2f4f7 底。
- **Focus:** 2px 墨黑 outline，偏移 2px。

### Chips
- **Style:** 浅灰底 #eef0f3、次字灰文字、3px 圆角、10.5px 600。
- **State:** 标签（BETA / 篇数 / 题型）全部中性色，不使用原厂彩色标签。

### Cards / Containers
- **Corner Style:** 面板 8px，行 0。
- **Background:** 白面板 + 发丝边框。
- **Shadow Strategy:** 见 Elevation，默认无阴影。
- **Internal Padding:** 行 10px 16px；统计卡 18px 20px。
- **List:** 全部行包在一个 1px 描边圆角面板内，行间 1px 线，最后一行无线。

### Inputs / Fields
- **Style:** 搜索框浅灰底 #f7f8fa + 发丝描边，5px 圆角；悬停转白底。
- **Focus:** 2px 墨黑 outline。

### Navigation
- **Rail:** 深色 #12161c 竖轨，8px / 14% 白色激活底，图标 13px 描边 SVG；禁用项压到 #4b545f。
- **Sidebar:** 小节标题 10.5px 辅助灰字距 0.1em；集合条目单行网格，选中项 #eef0f3 底 + 发丝描边 + 墨黑徽标。
- **Tabs:** Part 标签 12.5px 600；激活项墨黑文字 + 2px 下划线。

### Signature Component — 变化行（Changed Row）
正确率与上次记录不同时，行获得 `pro-changed`：浅红底 #fbeae8、状态格描边转红、「我的」数值与进度条转红。它不改变行序、不跳位；鼠标移入或聚焦后高亮解除。变更记录存在 `localStorage['xxgg.ui.pro.acc']`，由 `ui-theme/boot.js` 在每次渲染后比对写入。

### Signature Component — 版本切换窗口
设置弹层里的「界面版本」入口打开一个 420px 宽模态：两个单选项「新版 / 原厂」，点击立即切换 `html.ielts-pro` 类并写入 `localStorage['xxgg.ui.pro']`。切到原厂后入口仍保留在设置里，以便切回。

### Signature Component — 试卷工坊（Paper Workshop）
入口位于最左侧导航轨「科普」下方：导航轨复制应用原生按钮的 Vue 作用域属性以继承 `.ielts-rail-btn` 样式，20px 线框图标（试卷 / 四格）+ 10px 标签，整块 53.5px 高、与主入口同宽同形；打开工坊时按钮加 `.is-open` 浅白高亮，点击可再次关闭。点击「组卷做题」直接触发原厂侧栏按钮（打开随机 / 自主组卷面板），面板打开时对应导航块保持高亮。点击后在 `.ielts-main` 之上打开覆盖层（`role="dialog"`，z-index 60），左导航轨与集合侧栏保持可见。

- **左侧「我的试卷」清单**：208px 白底 + 右发丝线；标题「我的试卷」+ 等宽数量；`+ 新建试卷` 按钮（与次级按钮同形）；每个试卷是 6px 圆角行：标题单行、次级行含 `AI` / `DIY` 9.5px chip + `听力 · 4 篇` + `MM-DD HH:mm` 等宽时间；激活项 `#eef0f3` 底 + 强描边，无侧边色条。空态说明与底部「试卷只保存在这台电脑上。」同为 11–12px 辅助灰。
- **右侧组卷编辑区**：顶部 17px 试卷名输入（下划线仅在悬停/聚焦出现）；其下 DIY / AI 两个页签（激活项墨黑文字 + 2px 下划线）与右对齐保存状态。科目标分段为两字按钮「听力 / 阅读」（激活项墨黑底白字，5px 圆角）+ 右侧等宽提示「Part 1–4 · 约 30 分钟 + 10 分钟涂卡 / Passage 1–3 · 60 分钟」。
- **AI 条**：浅灰底 #f7f8fa + 发丝描边 8px 圆角；难度 chips「基础 / 均衡 / 冲刺」（激活项墨黑底白字）+ 墨黑主按钮「AI 智能组卷」+ 11.5px 说明行「按平均正确率与题型分布…」。生成结果写入组件槽，每个槽都可再手动「更换」。
- **组件槽**：整组为一个 8px 圆角 1px 描边面板，每槽 1px 发丝分隔；行内左侧 26px 方形题号（空槽白底 + 发丝描边、已选墨黑底白字）、中英标题（13px 600 + 12px 400 次字灰，单行省略）、次级 meta「Part 2 · 集合名 · 平均 67.76%」（等宽数字）；右侧 5px 圆角小按钮「选择 / 更换」与 `×` 移除。空槽文案说明该位置；全空时显示引导句。
- **选题目录（行内展开）**：展开在槽位下方、浅灰底 #f7f8fa，顶部搜索框（搜索题目 / 中文名 / 集合名，自动聚焦），下方可滚动候选列表（每项白底、悬停 #f2f4f7，左为主副标题 + meta，右为等宽平均正确率与「平均 / 当前」小标签）；无匹配时显示「没有匹配「…」的题目，换个关键词试试。」。
- **底部操作条**：左为等宽状态「已选 n / m 个组件 · 约 n*10 题」或错误红字（仅错误语义用告警红），右依次为幽灵按钮「删除（3.2 秒内再点确认删除）/ 清空」、次级「仅保存」、墨黑主按钮「保存并导出预览」。未选组件时保存/导出按钮禁用（40–45% 不透明）。高度不足只滚动中部内容区。
- **导出预览**：顶部条左为「← 返回组卷」、中为「导出预览 + 试卷名」、右为「下载 HTML」与墨黑「打印 / 存为 PDF」；其下说明行写明 A4 纸笔顺序与打印对话框另存 PDF 的方法。预览画布为冷灰底 #f2f4f7，A4 纸按 `scroll.clientWidth` 自动缩放到 40–100%（`zoom`，以 794px 自然宽为基准），加载中显示 4px 墨黑滑块进度条，失败时给出原因 + 重试。屏幕预览里纸张可带纸面投影（见 Elevation），打印与下载的独立 HTML 中移除。

### Signature Component — 雅思纸笔试卷（Paper Sheet）
导出物按真实 IELTS 纸笔试卷版式重建（参考 British Council / IDP 纸笔样卷与 IELTS 官方 Practice Materials）：A4（210mm × 297mm），页面外留 7mm / 12mm / 9mm，内侧 1pt 黑色页框；试题页号码居中置于框上方（封面为第 1 页不显示号码，试题页从 2 起）；正文 Arial 10.5pt / 1.45，白纸黑字，分页 `break-after: page`。整体顺序：

1. **封面**：页框内顶部左侧 `Candidate Name` 横线、右侧 `Candidate Number` 方框；中间 `INTERNATIONAL ENGLISH LANGUAGE TESTING SYSTEM` 粗体 + 右侧代码 `0380/4 / 0381/4`；`Listening` / `Reading` 大标题；`PRACTICE TEST` + 试卷标题（斜体）与 `Approximately 30 minutes` / `1 hour`；`Additional materials: Answer sheet for Listening and Reading`；`Time` 行（听力注明 plus 10 minutes' transfer time）；`INSTRUCTIONS TO CANDIDATES` 与 `INFORMATION FOR CANDIDATES` 各一组无序号行文，关键句加粗（官方措辞）；页框底部（发丝线之下）听力含 `PRACTICE AUDIO` 列表（Part + 题目名 + 可点击「打开音频」，不裸露长 URL），随后是三段式品牌行与 `© 2026 九分学长考雅机考平台 · 试卷工坊 · 仅供练习使用，非官方考试材料`。
2. **试题卷**：无软件式页眉页脚，只有框上居中的页码。听力每页以 `PART n` 左对齐（粗体）+ `Questions X–Y` 右对齐（斜体）开头，附斜体部分说明；题组指导语沿用斜体；完成类题块放在 1pt 黑色描边方框内（表格 / 多行笔记 / 多空题），图片题用同样的图框（最大高 560px）；选择题 / 匹配题不加框，选项框 5 项以上自动两列；`TRUE / FALSE / NOT GIVEN` 与 `YES / NO / NOT GIVEN` 不印 A/B/C 字母。阅读以 `READING PASSAGE n` + 斜体建议用时开头，文章标题居中全大写，段落左侧为字母标号（A / B / C…，自动去除接口原文自带的 `(A)` 前缀）并两端对齐正文；题组以 `Questions X–Y` 粗体开头。跨页不加重复杂页眉，页码递增；分页按真实 DOM 高度（离屏 169.3mm 宽度测量 + 图片预载）装箱，版心约 990px，CAP 取 950px，不在题目中间截断。
3. **答题卡**：整页带纸色（听力浅粉 #fdf4f5 / 阅读浅灰 #f2f3f6），顶部框外标题 `Listening Answer Sheet` / `Reading Answer Sheet`。框内左右两侧是 3.4mm 黑色 OMR 定时块轨；顶部三段式品牌行 + 居中条 `IELTS Listening and Reading Answer Sheet`；考生信息区左列 `Centre number` 5 格、`Pencil must be used...` 提示、全大写姓名横线、`Candidate number` 6 格，听力下方是 `Test date` 日 / 月 / 年数字填涂格（阅读改为 First language code 3 格、Are you Female/Male、Module taken：Academic / General Training）；右列为 6×10 的 Candidate number 数字填涂格（每行带三角形引导）；中间是重复 `LISTENING` / `READING` 的彩色纸带（听力 #efc0ca / 阅读 #cbd0d8，上下 0.8pt 墨线）；下方两列各 20 行答题格（1–20 / 21–40），每行是题号格 + 大答题框 + `Marker use only` 栏（`✓ n ✗` 与两个小方格）；底部四个考官框 `Marker 2 Initials / Marker 1 Initials / Band Score / Listening/Reading Total`；框外版权行注明非官方练习答题卡。
4. **答案页（可选）**：仅当登录态接口返回 `rightAnswer` 时生成，框内标题 `Listening/Reading Answer Key` + 试卷名 + 4 列 `题号 + 答案` 网格；匿名数据不出现空答案页。

## Do's and Don'ts

### Do:
- **Do** 保持每行右侧 132px 固定数据列，「我的 / 平均」用 20px + 1fr + 34px 三列网格对齐。
- **Do** 让告警红只出现在变化行与词表对错语义上。
- **Do** 用底色深浅（白 / #f7f8fa / #f0f2f5 / #eef0f3）表达层级，而不是投影。
- **Do** 标题行单行化：英文 13.5px 600 + 中文 12px 400 次字灰，超长省略。
- **Do** 在 xl / 默认字号下都确认行高 47px 左右不挤压。
- **Do** 让试卷工坊继续长在同一个世界里：同一个 `.ielts-main` 矩形、同一套墨黑/冷灰/发丝线、同一个 26px 墨黑序号方块，不另开一套视觉语言。
- **Do** 导出时先量真实 DOM 高度再分页（图片预载完成后），保证每页 1123px 级别的 A4 纸高不被撑破、不把题目切断。
- **Do** 按真实雅思纸笔顺序生成：封面 → 试题卷（Part/Passage + 官方指导语）→ 答题卡（粉色听力 / 灰色阅读纸带 + ✓ / ✗ 考官栏）→ 有答案时才附答案页。

### Don't:
- **Don't** 把题目做成同尺寸的卡片墙或加回圆角浮起卡片。
- **Don't** 给正确率使用红/黄/绿三色语义；只有「变化」才有颜色。
- **Don't** 在集合选中项上用单侧色条或 inset 侧边阴影。
- **Don't** 覆写安装目录内的 `app.asar`（更新会整体替换它）；新版只以 `ui-theme/` 运行时注入存在。
- **Don't** 在注入层里改动原厂的主题色变量之外的东西——切回原厂必须与官方原样一致。
- **Don't** 在试卷工坊的界面 chrome 上使用投影，或把答题卡的纸带色带到应用界面里。
- **Don't** 在 AI 文案里写没有发生的筛选条件：AI 智能组卷实际按科目槽位 + 难度带（平均正确率）+ 题型覆盖（同类型重叠扣分）+ 阅读跨集合优先选题，文案与算法必须一致。