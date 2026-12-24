**English** | [简体中文](README.zh-CN.md)

# xxgg-ielts-pro-ui

「九分学长考雅机考平台」的**新版界面运行时注入主题 + 试卷工坊**。

一个非官方的社区 UI 改造项目：不改安装目录、不改 `app.asar`，通过 Chrome DevTools Protocol（CDP）在应用启动时注入样式与脚本；左侧有「界面版本」开关，随时切回原厂界面。

> **免责声明**
> 本项目是非官方社区项目，与「九分学长考雅机考平台」、British Council、IDP、Cambridge University Press & Assessment 及 IELTS 主办方均无任何关联。
> 本仓库**不包含**客户端本体、题库内容或官方考试材料，使用时需要本机已安装官方客户端。
> 导出试卷版式仅参考公开可见的纸笔考试排版用于练习，底部使用自有品牌行并标注「非官方练习卷 / 非官方练习答题卡」，不使用官方商标图形；IELTS 及相关商标归其权利人所有。

仓库地址：<https://github.com/laoyangnb666/xxgg-ielts-pro-ui>

```powershell
git clone https://github.com/laoyangnb666/xxgg-ielts-pro-ui.git
```

## 界面预览

| 新版界面 · 导航轨工具入口 | 试卷工坊 |
| --- | --- |
| ![新版界面](.impeccable/review/rail-final.png) | ![试卷工坊](.impeccable/review/workshop-builder-final.png) |

| 导出预览 | 纸笔式封面 |
| --- | --- |
| ![导出预览](.impeccable/review/workshop-export-final.png) | ![纸笔式封面](.impeccable/review/paper-cover.png) |

| 试题页（PART 1） | 答题卡（OMR） |
| --- | --- |
| ![试题页](.impeccable/review/paper-question.png) | ![答题卡](.impeccable/review/paper-sheet.png) |

| 阅读 Passage | 阅读 T/F/NG |
| --- | --- |
| ![阅读 Passage](.impeccable/review/paper-reading.png) | ![阅读 T/F/NG](.impeccable/review/paper-reading-tfng.png) |

更多过程截图见 [`.impeccable/review/`](.impeccable/review/)，设计说明见 [`DESIGN.md`](DESIGN.md)、[`PRODUCT.md`](PRODUCT.md)。

## 功能

### 新版界面

- 视觉方向「登机屏式题目榜」：冷白画布 + 白色面板 + 深色导航轨、发丝分隔线、等宽数字、墨黑主操作；告警红只用于正确率变化行与词表对错语义。
- 覆盖左侧全部导航视图：亮点、听阅、写作、词表、科普、设置；顶部窗口栏统一为冷白，设置浮层隐藏原厂彩色主题色，切回原厂界面则完全恢复官方原样。
- 窗口尺寸按 1004 左右宽度设计，窄窗口下不横向溢出。

### 试卷工坊

入口位于最左侧导航轨「科普」下方（与「组卷做题」并列）：

- **DIY 手动组卷**：听力 4 个 Part / 阅读 3 个 Passage，每个组件都能独立从应用自身的真实题库挑选，支持搜索题目、中文名、集合名；可只填部分组件。
- **AI 智能组卷**：按科目、难度（基础 / 均衡 / 冲刺）自动配卷；综合平均正确率、题型覆盖分布，阅读优先跨专辑；生成后每个组件仍可手动更换。
- **我的试卷**：保存、再编辑、二次确认删除；数据只存在本机 `localStorage['xxgg.ui.pro.papers']`。
- **导出**：按真实纸笔雅思版式生成 A4 试卷（屏幕预览自动缩放）：
  - 正式封面（Candidate Name / Candidate Number、IELTS 抬头、科目与时长、Instructions to Candidates、Information for Candidates、底部品牌行）；
  - 试题卷（黑框页面 + 居中页码、PART / READING PASSAGE 标题、斜体指导语、完成题块黑框、阅读段落字母标号、T/F/NG 不印选项字母）；
  - 答题卡（浅粉听力 / 浅灰阅读纸面、OMR 定时块轨、考生信息填涂格、重复 `LISTENING` / `READING` 色带、两列 1–40 答题格 + `Marker use only` 考官栏、底部 Marker / Band / Total 框）；
  - 登录态且接口返回答案时附答案页；
  - 支持下载独立 HTML，或通过「打印 / 存为 PDF」在系统打印对话框另存 PDF。

## 目录结构

```text
xxgg-ielts-pro-ui/
├── ui-theme/                  # 运行时注入层（核心源码，全部为纯文本）
│   ├── theme.css              # 新版界面主题样式
│   ├── workshop.css           # 试卷工坊覆盖层 / 导出预览 UI 样式
│   ├── boot.js                # 界面切换、版本窗口、正确率变化标记
│   ├── workshop.js            # 组卷逻辑 + 纸张排版 / 导出（PAPER_CSS 内嵌）
│   ├── injector.js            # CDP 注入器（守护 + 刷新后恢复）
│   ├── launch-new-ui.ps1      # 启动器（带调试端口拉起应用并启动注入器）
│   └── 启动新版界面.cmd        # ASCII 批处理包装，避免中文代码页问题
├── DESIGN.md                  # 设计系统文档（颜色 / 字体 / 组件 / 纸面规范）
├── PRODUCT.md                 # 产品说明与范围
├── .impeccable/               # 设计评审、sidecar 与过程截图
├── LICENSE                    # Apache-2.0
└── README.md
```

## 环境要求

- Windows 10 / 11（启动器使用 PowerShell 5 与 Windows 弹窗）
- [Node.js](https://nodejs.org/) **22 或更高**（注入器使用内置 `WebSocket`，无需安装任何 npm 依赖）
- 已安装「九分学长考雅机考平台」官方 Windows 客户端（目录名为 `xxgg-ielts`，可执行文件为 `九分学长考雅机考平台.exe`）

## 使用方法

### 1. 放置目录

推荐把本仓库和官方客户端放在同一个父目录：

```text
D:\9分雅思\
├── xxgg-ielts\                 # 官方客户端安装目录（仓库不包含）
└── xxgg-ielts-pro-ui\          # 本仓库
```

启动器会在以下位置寻找客户端（按顺序）：

1. 环境变量 `XXGG_APP_DIR` 指向的目录
2. `ui-theme\..\xxgg-ielts\`（把 `ui-theme` 单独复制到客户端同级时）
3. `ui-theme\..\..\xxgg-ielts\`（仓库放在客户端同级时，即上面的推荐布局）

若客户端装在别处，可设置环境变量 `XXGG_APP_DIR`，例如：

```powershell
$env:XXGG_APP_DIR = 'D:\Apps\xxgg-ielts'
```

### 2. 启动新版界面

直接双击 `ui-theme\启动新版界面.cmd`；或创建一个快捷方式（推荐，不闪控制台）：

```powershell
$repo = 'D:\9分雅思\xxgg-ielts-pro-ui'   # 改成你的实际路径
$wsh = New-Object -ComObject WScript.Shell
$lnk = $wsh.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) '九分学长考雅机考平台（新版界面）.lnk'))
$lnk.TargetPath = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$lnk.Arguments = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $repo + '\ui-theme\launch-new-ui.ps1"'
$lnk.WorkingDirectory = Join-Path $repo 'ui-theme'
$lnk.IconLocation = (Join-Path $repo '..\xxgg-ielts\九分学长考雅机考平台.exe') + ',0'
$lnk.Save()
```

启动器会：

1. 设置 `XXGG_LOCAL_CDP_PORT=9333`，带调试端口拉起客户端；
2. 启动 `injector.js`，通过 CDP 注入 `theme.css + workshop.css + boot.js + workshop.js`；
3. 若检测到官方客户端已经以普通方式打开，会弹窗询问是否关闭并重新以新版界面打开。

### 3. 切回原厂界面

应用左下角「设置」→「界面版本」→ 选择「原厂」，立即切回官方原样；再选「新版」切回来。偏好保存在 `localStorage['xxgg.ui.pro']`。

### 4. 使用试卷工坊

1. 点击最左侧导航轨「科普」下方的「试卷工坊」；
2. 选「听力 / 阅读」与「DIY 手动组卷」或「AI 智能组卷」；
3. 逐槽「选择 / 更换」题目，或选难度后点「AI 智能组卷」；
4. 「仅保存」或「保存并导出预览」；
5. 在导出预览里「下载 HTML」或「打印 / 存为 PDF」。

## 工作原理

- **运行时注入**：`launch-new-ui.ps1` 让官方客户端打开 CDP 端口 `9333`，`injector.js` 连接该端口，用 `Page.addScriptToEvaluateOnNewDocument` + `Runtime.evaluate` 注入全部样式和脚本；安装目录内文件一个都不改，官方更新不会覆盖本项目。
- **守护恢复**：注入器定时检查 `style / boot / ws` 状态，页面刷新或重载后自动重新应用；`boot.js` 在 `document-start` 阶段容错启动，等待 DOM 就绪后补挂样式与类名。
- **数据来源**：工坊直接调用应用自身已有的题库接口（`window.__APP_CONFIG__.practiceApiBaseUrl` 下的 `/practice/v1/albums`、`/practice/v1/albums/:id/units`、`/practice/v1/units/:id/exam`），匿名即可读取题目与平均正确率；若已登录，会沿用本机现有 `token` 请求头，登录态返回 `rightAnswer` 时才生成答案页。
- **本地存储**：`localStorage['xxgg.ui.pro']` 界面偏好、`xxgg.ui.pro.papers` 保存的试卷、`xxgg.ui.pro.comp.v1` 题库组件缓存（24 小时）。本项目自身不收集、不上传任何额外用户数据。
- **导出排版**：`workshop.js` 里的 `PAPER_CSS` 与 `buildPaperPages()` 把真实题目数据排成 A4 纸笔卷；分页时先用离屏容器测量每块真实高度（等图片预加载完成后）再按版心高度装箱，避免超页或把题目切断。

## 开发与调试

- 改 `theme.css` / `workshop.css` / `boot.js` / `workshop.js` 后，重新运行启动器即可让注入器读取最新文件；仅刷新页面不会重新读取磁盘源码（注入器启动时构建一次注入源）。
- 运行日志（均被 `.gitignore` 忽略，不会提交）：
  - `ui-theme\launcher.log`：启动器行为与失败原因；
  - `ui-theme\injector.log`：注入 / 重连 / 守护恢复记录。
- 常见问题：
  - **双击没反应或黑窗口停留**：确认 Node.js 已安装（`node -v` ≥ 22），并查看 `launcher.log` 最后几行；
  - **提示找不到应用**：检查目录布局，或设置 `XXGG_APP_DIR`；
  - **打开后是原厂界面**：可能客户端此前用官方快捷方式启动过，重新点新版快捷方式并在弹窗里选「是」；也可以在设置里检查界面版本；
  - **导出预览空白 / 失败**：确认网络可访问应用自身的题库接口，然后点「重试」。

## 第三方依赖与声明

- 本项目没有 npm 依赖，也没有打包步骤；只读取/操作本机已安装的官方客户端。
- 本项目不包含、不修改、不重新分发官方客户端的任何二进制文件或题库内容。
- 所有界面与导出模板均为独立实现；Apache-2.0 许可证仅覆盖本仓库内由本项目作者创作的内容，不授予任何第三方商标、题库或客户端本体的权利。

## 许可证

[Apache License 2.0](LICENSE)