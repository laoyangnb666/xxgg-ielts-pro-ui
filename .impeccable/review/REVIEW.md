disposition: ship

# Finish Review — 九分学长考雅机考平台 · 新版界面（2026-12-23，inline 执行）

证据清单：`.impeccable/review/desktop.png`（1004×644，用户真实窗口）、`expanded.png`、`settings.png`、`modal.png`、`factory.png`。桌面固定窗口应用，不提供移动端出货视口，`mobile.png` 未纳入评审。

## persistence

PASS。`PRODUCT.md` 存在且事实已按新版本对齐（0.9.24-rc.4，`electron-updater` 自动更新会覆盖 `app.asar`；大字号设置仅作用于做题页）。`DESIGN.md` 与 `.impeccable/design.json` 在本次评审后写入。code-led 构建，无 comp 轮次，不存在 `.impeccable/build/state.json`。方向契约 FORM 带种子引用 `seed: b21e09d5759f4491`，已由同一 machine 的 roll 产出（`.impeccable/questions/roll.json` / `seeds/b21e09d5759f4491.json`）。

## fidelity

对方向契约逐项：

| 元素 | 判定 | 证据 |
|---|---|---|
| THESIS：题目榜 = 按序排位的屏 | match | `desktop.png` 单面板列表，行序固定，无卡片墙 |
| 固定列网格：状态格 / 中英标题 / 我的 / 平均 / 箭头 | match | `desktop.png` 读数对齐到同一列，无溢出（审计：`cardOverflow: 0`，`titleClipped: false`） |
| 「我的 / 平均」分段字段 | match | 10.5–12px 等宽数字 + 9px 小标签；对比度：我的 18.15:1，平均 5.75:1 |
| 变化行保持高亮（记忆点） | match | `changed.png`：4 行浅红底 #fbeae8、状态格红描边、我的数值与进度条转红；行不跳位；悬停/聚焦解除 |
| OWN-WORLD 冷灰底 #f5f6f8 | match | 画布统一 #f5f6f8，去掉原厂主题渐变 |
| OWN-WORLD 墨黑 #12161c | match | 文字 / 主按钮 / 完成状态格 / 激活导航 |
| 单一强调色只用于变化 | acceptable adaptation | 告警红 #d8362b 仅出现在变化行与词表对错语义（语义状态，不是装饰） |
| 深色导航轨 + 单行紧凑集合列表 | match | `desktop.png`，选中态为浅灰底 + 描边，无侧边色条 |
| TYPE：系统无衬线 + 等宽数字 | match（adaptation） | 沿用应用原生字体栈，未引入展示字体；`tabular-nums` 已补齐 |
| MATERIAL：扁平 CSS | match | 世界本身是屏幕 / 纸面数据，无材质承诺 |
| 设置弹层入口「界面版本」 | match | `settings.png`：入口带状态「新版 / 原厂」 |
| 版本切换窗口 | match | `modal.png`：420×315，单选项，点击即时切换 |
| 原厂界面保留 | match | `factory.png`：暖沙主题、原厂卡片与主题色完整保留 |

遗留说明：`expanded.png` 中「去登录」浮层是应用自带的操作菜单（`.ielts-card-menu-layer`，锚定在行右侧箭头下方），不是本次注入引入的错位；原厂同样行为。

## ceiling

- 世界原生装置已用：深色控制台导航轨、固定列网格、发丝分隔线、分段小标签、单一告警红。
- 未用（可接受）：行内的微交互动效（如变化行出现时的局部过渡）——Operate 场景下克制优先，且应用原生展开动画仍在。
- 结论：reached（在 Operate 模式的克制范围内）。

## material_fixes

无。收尾期间补了两处工艺项并已复验：`tabular-nums` 补齐（列表 / 侧栏计数 / 标签计数 / 统计），`--accent` 变量按应用主题类同等具体度覆写后亮点与词表视图的漏色已修复。

## keep

保留「行不跳位、变化原位高亮」这一唯一彩色动作，以及 47px 行的固定列网格；任何后续调整不得把正确率改回红黄绿语义色，也不得把列表改回浮起卡片。

---

## Verdict Pass

- 收尾补丁（tabular-nums、accent 覆写）在 `desktop.png` / `settings.png` / `modal.png` 中可见生效 → resolved。
- 新增回归：无。
- 说明：本次 Finish Review 在无独立子代理的条件下按 degraded 角色 inline 执行（角色文件：`reference/degraded/finish-reviewer.md`）。

disposition: ship

---

# Finish Review — 试卷工坊扩展（2026-12-23，inline 执行，角色：`reference/degraded/finish-reviewer.md`）

证据清单：`.impeccable/review/workshop-diy.png`（DIY 空态 + Part 1 选题目录展开，搜索框聚焦）、`workshop-ai.png`（AI 均衡组卷 4 个组件）、`workshop-export.png`（导出预览：封面 + 工具栏 + 已保存 2 份试卷）、`workshop-page2.png`（试题卷 Part 2 题目页）、`workshop-sheet.png`（答题卡页：粉色纸带 + 40 格 + ✓/✗ 栏）。全部为 1008×648 Electron 真实窗口截图（用户默认视口）；桌面固定窗口应用，不提供移动端出货视口。补充运行时读数：`segW 97/97`、`subjRowW 390/390`、`footerW 445/445`、`slotRows 388/388 ×4`、`pickerCount 90`（听力 P1）、`focusOk true`；Electron 导出 `qTotal 40`、`pages 8`、每页 `1122px`、`zoom 0.501259`、`paperW 398`、`hdOverflow 445/445`、答题卡 `ansItems 40`、`mkCount 80`、`bandBg rgb(251,233,236)`、4 列网格；Chrome（真实 100% 纸张像素）复验听力 8 页全部 1123px、阅读 13 页全部 1123px，阅读答题卡纸带 `rgb(236,238,242)`。

## persistence

PASS。`PRODUCT.md` 已补试卷工坊能力、数据来源与纸笔版式依据；`DESIGN.md` 已补工坊布局 / 色彩 / 字体 / 投影 / 形状 / 组件与规则；`.impeccable/design.json` 同步组件与叙事；新增本 surface brief `.impeccable/surfaces/ui-theme-workshop.md`。本扩展沿用已提交世界 seed `b21e09d5759f4491`，无 comp 轮次，无 `.impeccable/build/state.json`。`app.asar` 未改动，导出与工坊均在运行时注入文件内。

## fidelity

| 元素 | 判定 | 证据 |
|---|---|---|
| THESIS：同一块屏上的装订台，不另开世界 | match | `workshop-diy.png` / `workshop-ai.png`：覆盖层贴合 `.ielts-main`，左导航轨与集合侧栏保持原样 |
| 入口位置：侧栏固定操作区、组卷做题上方 | match | `workshop-diy.png`：墨黑方形图标 + 白底发丝描边行 + 灰箭头 |
| 双栏结构：左 208px 我的试卷 / 右编辑区 | match | `workshop-ai.png`：左清单含 `+ 新建试卷`、AI chip、卷数、等宽时间；空态与「只保存在这台电脑上」说明齐备 |
| 科目分段：听力 / 阅读两字按钮，不挤压 | match | `segW 97/97`、`subjRowW 390/390`，hint 单行省略 |
| 组件槽：墨黑方块序号 + 中英标题 + 发丝分隔面板 | match | `workshop-diy.png` 空槽白底描边序号；`workshop-ai.png` 已选槽墨黑序号，4 行 `388/388` |
| DIY 行内选题目录：搜索、候选、空态、自动聚焦 | match | `workshop-diy.png`：90 个候选，焦点在搜索框；搜索空态此前 Chrome 验证「没有匹配「...」的题目」 |
| AI 条：难度 chips + 墨黑主按钮 + 说明与算法一致 | match（收尾修复） | `workshop-ai.png`：4 组件平均 65.46–70.8；算法已加入题型覆盖（同类型重叠扣分），文案「按平均正确率与题型分布」为真 |
| 底部操作条：状态 / 错误红 / 禁用态 / 删除确认 | match | `workshop-diy.png` 未选组件时「仅保存 / 保存并导出预览」明显禁用；`footerW 445/445` 无溢出 |
| 导出预览：A4 纸 + 自动缩放 + 工具条 | match | `workshop-export.png`：`hdOverflow 445/445`、`scrollW 430/430`、`zoom 0.501`、`paperW 398`；Electron 每页 1122px、Chrome 听力 8 页 / 阅读 13 页每页 1123px，均无超页 |
| 封面：Listening/Reading Practice Test + 元信息 + 考生块 + 官方指令 | match | `workshop-export.png`：4 格元信息、4/5/6 格号码框、7 条 Instructions to Candidates |
| 封面音频清单：不裸露长 URL | match（收尾修复） | `workshop-export.png`：Part + 题目名 + 可点击「打开音频」，原先 4 行挤成一团的长 URL 已移除 |
| 试题卷：页眉页脚、Part / Passage 标题、Questions 区间、续页、题型指导语 | match | `workshop-page2.png`：Part 2 Saving Energy / Questions 11–20 / 11–16 单选、A–C 选项缩进、`Audio · Part 1` 链接；阅读题此前 Chrome 13 页验证 |
| 答题卡：粉 / 灰纸带、考生块、提示、40 格 4 列、✓/✗ 栏 | match（收尾修复） | `workshop-sheet.png`：`bandBg rgb(251,233,236)`、`ansItems 40`、`mkCount 80`；调整行距后 8 页全部 1122px，不再超页 |
| TYPE（界面）：系统无衬线 + 等宽数字 | match | 工坊内计数、平均正确率、时间、状态均为 `tabular-nums`；墨黑主按钮与次级按钮沿用 5px 圆角 |
| TYPE（纸面）：Arial 10.5pt / 1.45，印刷字号梯度 | match | 导出纸张独立印刷排版，不混用界面字体阶梯 |
| MATERIAL：扁平 CSS，纸面唯一投影 | match | 工坊 chrome 无阴影；`workshop-export.png` 只给纸张预览投影，打印/CSS 中移除 |
| GROUND：冷灰 #f5f6f8 / 白面板 | match | 与题目榜画布一致，无原厂暖沙底色漏入；纸面为纯白 #fff |
| 原厂 UI 与切回 | match | 入口与覆盖层限定于 `html.ielts-pro`；未改 `app.asar` 与主题系统 |

## ceiling

- 世界原生装置已用：墨黑方块序号、发丝分隔面板、等宽数字、固定操作条、上下文行内展开目录；导出端把「纸」做成真正的 A4 文档而非卡片预览。
- 未用（可接受）：工坊内没有额外动效，Operate 场景下保持克制；加载进度条是唯一动效。
- 结论：reached。

## material_fixes

无。收尾期间修复并复验四处：
1. **Truth**：AI 文案原称「按平均正确率与题型分布」但算法只用平均正确率 → 在 `aiCompose` 中实现题型覆盖加权并更新 DESIGN.md 规则，复验 4 槽题型分布合理。
2. **Fidelity/Craft**：封面 AUDIO FILES 原裸露超长音频 URL、打印成多行挤压 → 改为「Part + 题目名 + 打开音频」链接行，复验 `workshop-export.png`。
3. **Fidelity/Layout**：增大答题卡行距后首版一度出现 1147px 超页页 → 回调为 50px 行高 / 14px 行距，复验 Electron 全部页面 1122px 且纸面更饱满（`workshop-sheet.png`）。
4. **Fidelity/Layout**：Chrome 100% 像素下发现含「(continued)」的续页可到 1127px（Electron 缩放掩盖了 4px 溢出）→ `packBlocks` 区分首页 CAP 960 与续页 CAP_CONT 926，复验 Chrome 听力 8 页 / 阅读 13 页全部 1123px、Electron 全部 1122px。

## keep

保留「同一世界里的双栏装订台 + 离开屏幕即回到 A4 纸笔试卷」的边界：工坊 chrome 不用投影、不用纸带色；导出的纸不套用界面圆角灰底；AI 文案必须与算法一致；分页必须实测不超 A4。

## Verdict Pass

- 收尾修复 4 项在最新截图中可见生效 → resolved。
- 新增回归：无（答题卡超页与续页 4px 溢出在复验中均已消失）。
- 仍开放且不阻塞：真实 `window.print()` 系统对话框与匿名态无 `rightAnswer` 的答案页视觉未截图；阅读卷导出页数偏多属版式取舍。它们不改变世界一致性与纸笔格式准确性。

disposition: ship

---

# Finish Review — 纸笔版式重做 / 导航轨整合 / 配色统一（2026-12-23 第二轮，inline 执行）

证据：`.impeccable/review/rail-final.png`（导航轨含「试卷工坊 / 组卷做题」+ 冷白顶栏）、`workshop-builder-final.png`（导航轨高亮 + 工坊覆盖层）、`workshop-export-final.png`（导出预览，直接缩放看到封面）、`settings-final.png`（设置浮层去掉原厂彩色主题色）、`paper-cover.png`、`paper-question.png`、`paper-sheet.png`（听力 100% A4 纸：封面 / 第 2 页 / 粉色 OMR 答题卡）、`paper-reading.png`、`paper-reading-tfng.png`（阅读 Passage 段落字母标号 / T-F-NG 无字母选项）。外部版式依据：British Council / IDP 纸笔样卷与《Official IELTS Practice Materials 2》（第 5–6、15–18、82–84 页扫描）、Cambridge IELTS 16 官方真题内页（2026-12-23 联网核对）。

## fidelity

| 元素 | 判定 | 证据 |
|---|---|---|
| 导航轨工具入口：科普下方、与主入口同形 | match | `rail-final.png`：`试卷工坊 / 组卷做题` 各 53.5px 高、与原生按钮同为 flex column + 22px 图标 + 10px 标签；复制原生 Vue `data-v-*` 作用域属性后使用原生样式，不再是浏览器默认灰按钮；打开时 `.is-open` 整块高亮 |
| 集合侧栏去重 | match | `.ielts-sb-fixed-actions` 隐藏；`rail-final.png` 侧栏底部干净，列表区域完整 |
| 窗口顶栏配色 | match | 顶栏由原厂 `#fbf6ed` 暖米色改为 `#ffffff` + `#e2e5ea` 发丝线，图标 `#3d4652`，与冷灰画布一致（`getComputedStyle` 实测 `rgb(255,255,255)`） |
| 设置浮层去彩色 | match | `settings-final.png`：隐藏原厂六套彩色主题色点，只留 `界面版本 / 登录注册 / 检查更新 / 用户条款` |
| 导出物封面像真考卷 | match | `paper-cover.png`：Candidate Name 横线 + Candidate Number 方框、`INTERNATIONAL ENGLISH LANGUAGE TESTING SYSTEM` 单行 + 0380/4 0381/4、Listening、PRACTICE TEST + 试卷名、Approximately 30 minutes、Additional materials 缩进、Time 行、INSTRUCTIONS / INFORMATION 两段无序号行文、底部三段品牌行 + 版权行 |
| 试题页版式 | match | `paper-question.png`：黑框、框上居中页码 2、`PART 1` + 斜体 `Questions 1–10`、斜体指导语、完成题块 1pt 黑框、题号 + 点线空；去掉旧版软件式页眉页脚与续页长标题 |
| 阅读页版式 | match | `paper-reading.png`：`READING PASSAGE 1` + 斜体用时建议、居中全大写标题、左侧 A/B/C 段落字母（自动去除接口原文 `(A)` 重复）、两端对齐正文；`paper-reading-tfng.png`：`TRUE / FALSE / NOT GIVEN` 不印 A/B/C 字母 |
| 答题卡版式 | match | `paper-sheet.png`：浅粉听力纸面 + `#efc0ca` 重复 LISTENING 色带、左右 OMR 定时块轨、品牌行 + `IELTS Listening and Reading Answer Sheet` 条、Centre/Candidate number 格 + 姓名线 + Test date 填涂格、右侧 6×10 数字填涂格、两列 20 行（1–20 / 21–40）、每行 `Marker use only ✓ n ✗`、底部四个考官框；阅读为浅灰纸面 + 灰色带 + 语种 / 性别 / Module 栏 |
| 纸面尺寸与分页 | match | Chrome 100% 像素复验：听力 8 页（封面 + 6 题页 + 答题卡）全 1123px；阅读 13 页全 1123px；Electron 预览 8/13 页全 1123px；`pp-frame` 框内 1040px 左右无溢出 |
| 配色一致性 | match | `impeccable detect` 对 `theme.css` / `workshop.css` 均返回 `[]`；五视图扫描无调色板外颜色；`--pro-ground` 调为 `#f2f4f7` 增强白面板与画布层级 |

## material_fixes

第二轮发现并修复：
1. **Fidelity**：导出物原为通用现代讲义风（无页框、自造页眉页脚、四列答题卡）→ 全部重做为官方纸笔样式（3 项内容块、A4 黑框页与页码、OMR 答题卡）。
2. **Fidelity/Content**：阅读题 `TRUE/FALSE/NOT GIVEN` 误印 A/B/C 选项字母；接口段落原文自带 `(A)` 与左侧字母重复 → 均已按判定去除。
3. **Fidelity/Layout**：答题卡行高 31px 后仍在 A4 内；封面标题因 padding 折行、Candidate Number 折行、Additional materials 错位 → 调整字号与列宽后复验 `paper-cover.png`。
4. **Craft/Navigation**：新导航轨按钮未复制 Vue scoped 属性，呈浏览器默认灰按钮（display:block/outset 边框、高度 43px）→ 克隆原生按钮结构后与主入口 54px 同形。
5. **Craft/Color**：窗口顶栏暖米色残留、设置浮层混入原厂彩色主题色点 → 统一冷白顶栏并隐藏六色主题区。
6. **Latent bug**：`boot.js` 在 document-start 注入时顶层 `apply` 抛错导致 `window.__IELTS_PRO__` 未挂载，刷新页面后新版界面永久丢失；`injector.js` 守护重跑整段脚本又被启动锁挡住 → 拆分容错启动并在守护中调用 `apply` 恢复；实测 `location.reload()` 后 `ielts-pro / boot / ws / style` 全部恢复。

## keep

保留：顶部冷白 + 深色导航轨 + 白面板的层次；导航轨工具入口与主入口同形且高亮明确；试卷纸张独立的印刷配色/黑框/OMR 答题卡不回染界面；设置里界面版本切换保留。

## Verdict Pass

- 六项修复均在最新截图与实测数值中生效；`impeccable detect` 两个 CSS 文件均 `[]`。
- 仍开放且不阻塞：真实 `window.print()` 系统对话框、登录态答案页视觉；阅读卷分页较长属真实版式取舍；非官方练习卷未使用 British Council / IDP / Cambridge 商标图形，底部用自有品牌行。

disposition: ship