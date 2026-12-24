**English** | [简体中文](README.zh-CN.md)

# xxgg-ielts-pro-ui

A **runtime-injected modern UI theme and Paper Workshop** for the *九分学长考雅机考平台* (xxgg IELTS practice) Electron desktop app.

This is an unofficial community UI makeover. It never modifies the installation directory or `app.asar`. Instead, it injects CSS and JavaScript into the running app via Chrome DevTools Protocol (CDP) at launch. A built-in **Interface Version** switch lets you return to the stock UI at any time.

> **Disclaimer**
> This is an unofficial community project. It is not affiliated with 九分学长考雅机考平台, British Council, IDP, Cambridge University Press & Assessment, or the IELTS test owners.
> This repository does **not** include the desktop app itself, question-bank content, or official exam materials. You need the official app installed locally to use it.
> The exported test layout only borrows the publicly visible paper-based test structure for practice. It uses our own brand footer and is marked "Unofficial practice paper / Unofficial practice answer sheet"; no official logo artwork is used. IELTS and related trademarks belong to their respective owners.

Repository: <https://github.com/laoyangnb666/xxgg-ielts-pro-ui>

```powershell
git clone https://github.com/laoyangnb666/xxgg-ielts-pro-ui.git
```

## Screenshots

| New UI · rail tool entries | Paper Workshop |
| --- | --- |
| ![New UI](.impeccable/review/rail-final.png) | ![Paper Workshop](.impeccable/review/workshop-builder-final.png) |

| Export preview | Paper-style cover |
| --- | --- |
| ![Export preview](.impeccable/review/workshop-export-final.png) | ![Paper-style cover](.impeccable/review/paper-cover.png) |

| Question page (PART 1) | Answer sheet (OMR) |
| --- | --- |
| ![Question page](.impeccable/review/paper-question.png) | ![Answer sheet](.impeccable/review/paper-sheet.png) |

| Reading Passage | Reading T/F/NG |
| --- | --- |
| ![Reading Passage](.impeccable/review/paper-reading.png) | ![Reading T/F/NG](.impeccable/review/paper-reading-tfng.png) |

More process screenshots live in [`.impeccable/review/`](.impeccable/review/). Design notes are in [`DESIGN.md`](DESIGN.md) and [`PRODUCT.md`](PRODUCT.md) (currently written in Chinese; translation contributions are welcome).

## Features

### Modern UI

- Visual direction: a "departure-board question list" — cool-white canvas, white panels, a dark navigation rail, hairline separators, tabular numerals, and ink-black primary actions. Alert red is reserved for accuracy-change rows and right/wrong semantics in the vocabulary view.
- Covers every left-navigation view: Highlights, Listening & Reading, Writing, Vocabulary, Science, and Settings. The top window bar is unified to cool white; color-theme swatches of the stock UI are hidden inside Settings. Switching back to the stock UI fully restores the original look.
- Designed for windows around 1004px wide; no horizontal overflow at narrow widths.

### Paper Workshop

Open it from the far-left navigation rail, below **科普 (Science)**, next to **组卷做题 (Mix Practice)**:

- **DIY paper builder** — 4 Listening Parts or 3 Reading Passages. Each slot is picked independently from the app's real question bank, with search across English titles, Chinese titles, and collection names. Partial papers are allowed.
- **AI paper composer** — choose Listening / Reading and a difficulty level (Foundation / Balanced / Sprint). It balances average accuracy, question-type coverage, and cross-collection variety for Reading. Every generated slot can still be replaced manually.
- **My papers** — save, re-open, edit, and delete with a second-click confirmation. Papers are stored locally in `localStorage['xxgg.ui.pro.papers']`.
- **Export** — generates an A4 paper-based IELTS-style test with an auto-scaled screen preview:
  - Formal cover: Candidate Name / Candidate Number fields, IELTS heading block, subject and duration, *Instructions to Candidates*, *Information for Candidates*, and a custom brand footer.
  - Question paper: 1pt black page frame with a centered page number above it, `PART n` / `READING PASSAGE n` headings, italic instructions, boxed completion tasks, lettered Reading paragraphs (A/B/C…), and True/False/Not Given options without A/B/C letter prefixes.
  - Answer sheet: pale pink Listening / pale grey Reading paper, OMR timing tracks, candidate-number shading grids, repeated `LISTENING` / `READING` colour bands, a two-column 1–40 answer grid with `Marker use only` columns, and Marker / Band / Total boxes at the bottom.
  - An optional answer key page when the user is logged in and the API returns `rightAnswer`.
  - Export as a standalone HTML file, or use **Print / Save as PDF** in the system print dialog.

## Repository layout

```text
xxgg-ielts-pro-ui/
├── ui-theme/                  # Runtime injection layer (plain text source)
│   ├── theme.css              # Modern UI theme styles
│   ├── workshop.css           # Paper Workshop overlay / preview styles
│   ├── boot.js                # UI switching, version dialog, accuracy-change marker
│   ├── workshop.js            # Paper builder logic + paper layout / export (PAPER_CSS inline)
│   ├── injector.js            # CDP injector (watchdog + recovery after reload)
│   ├── launch-new-ui.ps1      # Launcher (starts app with debug port + starts injector)
│   └── 启动新版界面.cmd        # ASCII batch wrapper avoiding codepage issues
├── DESIGN.md                  # Design system documentation
├── PRODUCT.md                 # Product notes and scope
├── .impeccable/               # Design review, sidecar and screenshots
├── LICENSE                    # Apache-2.0
└── README.md
```

## Requirements

- Windows 10 / 11 (the launcher uses Windows PowerShell 5 and Windows message dialogs)
- [Node.js](https://nodejs.org/) **22 or newer** (the injector uses the built-in `WebSocket`; there are no npm dependencies)
- The official *九分学长考雅机考平台* Windows desktop app (directory `xxgg-ielts`, executable `九分学长考雅机考平台.exe`)

## Getting started

### 1. Place the directories

Recommended layout — keep this repository and the official app under the same parent folder:

```text
D:\9分雅思\
├── xxgg-ielts\                 # Official app directory (not included in this repo)
└── xxgg-ielts-pro-ui\          # This repository
```

The launcher looks for the app in this order:

1. The directory specified by the `XXGG_APP_DIR` environment variable
2. `ui-theme\..\xxgg-ielts\` (when only `ui-theme` is copied next to the app)
3. `ui-theme\..\..\xxgg-ielts\` (repo placed next to the app, as in the recommended layout above)

If the app is installed elsewhere, set `XXGG_APP_DIR`, for example:

```powershell
$env:XXGG_APP_DIR = 'D:\Apps\xxgg-ielts'
```

### 2. Launch the modern UI

Double-click `ui-theme\启动新版界面.cmd`, or create a desktop shortcut (recommended; no console window flash):

```powershell
$repo = 'D:\9分雅思\xxgg-ielts-pro-ui'   # change to your actual path
$wsh = New-Object -ComObject WScript.Shell
$lnk = $wsh.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) '九分学长考雅机考平台（新版界面）.lnk'))
$lnk.TargetPath = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$lnk.Arguments = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $repo + '\ui-theme\launch-new-ui.ps1"'
$lnk.WorkingDirectory = Join-Path $repo 'ui-theme'
$lnk.IconLocation = (Join-Path $repo '..\xxgg-ielts\九分学长考雅机考平台.exe') + ',0'
$lnk.Save()
```

What the launcher does:

1. Sets `XXGG_LOCAL_CDP_PORT=9333` and starts the app with the debugging port enabled.
2. Starts `injector.js`, which injects `theme.css + workshop.css + boot.js + workshop.js` through CDP.
3. If the app is already running from the stock shortcut, asks whether to close it and relaunch in modern UI mode.

### 3. Switch back to the stock UI

In the app: **Settings → Interface Version → 原厂 (Stock)**. The stock appearance is restored immediately. Choose **新版 (Modern)** to switch back. The preference is stored in `localStorage['xxgg.ui.pro']`.

### 4. Use the Paper Workshop

1. Click **试卷工坊 (Paper Workshop)** in the far-left rail, below **科普**.
2. Pick **Listening / Reading** and **DIY Manual Builder** or **AI Composer**.
3. Use **Select / Replace** on each slot, or choose a difficulty and click **AI 智能组卷 (AI Compose)**.
4. Click **Save only** or **Save & Preview Export**.
5. In the export preview, use **Download HTML** or **Print / Save as PDF**.

## How it works

- **Runtime injection** — `launch-new-ui.ps1` opens CDP port `9333` on the official app. `injector.js` connects and injects all styles and scripts with `Page.addScriptToEvaluateOnNewDocument` + `Runtime.evaluate`. Nothing inside the installation directory is touched, so official app updates do not wipe the project.
- **Watchdog recovery** — the injector periodically checks `style / boot / ws` state and re-applies the UI after page reloads. `boot.js` is fault-tolerant during `document-start` and re-attaches styles and classes once the DOM is ready.
- **Data source** — the workshop calls the app's own existing question-bank API (`/practice/v1/albums`, `/practice/v1/albums/:id/units`, `/practice/v1/units/:id/exam` under `window.__APP_CONFIG__.practiceApiBaseUrl`). Titles and average accuracy are readable anonymously; if the user is logged in, the request reuses the existing local `token` header and an answer key is generated only when `rightAnswer` is returned.
- **Local storage** — `localStorage['xxgg.ui.pro']` (UI preference), `xxgg.ui.pro.papers` (saved papers), and `xxgg.ui.pro.comp.v1` (24-hour component catalog cache). The project itself does not collect or upload any additional user data.
- **Export layout** — `PAPER_CSS` and `buildPaperPages()` in `workshop.js` typeset the real question data into A4 papers. Blocks are measured in an off-screen container after images preload, then packed to fit the frame height, avoiding page overflow or split questions.

## Development & troubleshooting

- After editing `theme.css` / `workshop.css` / `boot.js` / `workshop.js`, relaunch via the launcher so the injector loads the new files from disk. A plain page reload does not re-read the source files (the injector builds the injection bundle once at startup).
- Logs (ignored by `.gitignore`, never committed):
  - `ui-theme\launcher.log` — launcher actions and failure details
  - `ui-theme\injector.log` — injection, reconnects, and watchdog recovery
- Common issues:
  - **Nothing happens, or a console window stays open** — make sure Node.js is installed (`node -v` ≥ 22) and check the last lines of `launcher.log`.
  - **"App not found"** — check the directory layout above, or set `XXGG_APP_DIR`.
  - **The stock UI shows up** — the app may already have been started from the stock shortcut. Run the modern shortcut again and confirm **Yes** in the dialog; or check the Interface Version entry in Settings.
  - **Blank / failed export preview** — make sure the app's own question-bank API is reachable and click **Retry**.

## Third-party dependencies & notices

- There are no npm dependencies and no build step. At runtime the project only reads/operates the locally installed official app.
- This repository does not contain, modify, or redistribute any binary files or question-bank content from the official app.
- All UI and export templates are independently implemented. The Apache-2.0 license covers only the content created by this project's authors and does not grant any rights to third-party trademarks, question-bank content, or the app itself.

## License

[Apache License 2.0](LICENSE)