/* 新版界面 · 注入器
   通过 Chrome DevTools Protocol 把 theme.css + boot.js 注入正在运行的应用页面。
   不修改安装目录内任何文件 —— 应用更新不会覆盖这里的内容。 */
const fs = require('fs');
const http = require('http');
const path = require('path');

const PORT = Number(process.argv[2] || 9333);
const DIR = __dirname;
const CSS_PATH = path.join(DIR, 'theme.css');
const WS_CSS_PATH = path.join(DIR, 'workshop.css');
const BOOT_PATH = path.join(DIR, 'boot.js');
const WS_JS_PATH = path.join(DIR, 'workshop.js');
const LOG_PATH = path.join(DIR, 'injector.log');

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  try { fs.appendFileSync(LOG_PATH, line + '\n'); } catch (e) { /* 忽略 */ }
  if (process.env.PRO_DEBUG) console.log(line);
}

function getJson(p) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host: '127.0.0.1', port: PORT, path: p, timeout: 4000 }, res => {
      let b = '';
      res.on('data', d => (b += d));
      res.on('end', () => { try { resolve(JSON.parse(b)); } catch (e) { reject(e); } });
    });
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
    req.on('error', reject);
  });
}

function buildSource() {
  const css = fs.readFileSync(CSS_PATH, 'utf8') + '\n' + fs.readFileSync(WS_CSS_PATH, 'utf8');
  const boot = fs.readFileSync(BOOT_PATH, 'utf8') + '\n' + fs.readFileSync(WS_JS_PATH, 'utf8');
  return `window.__PRO_CSS__ = ${JSON.stringify(css)};\n${boot}`;
}

async function findPage() {
  const targets = await getJson('/json/list');
  const pages = targets.filter(t => t.type === 'page' && t.webSocketDebuggerUrl);
  if (!pages.length) return null;
  return pages.find(t => /app\.asar|index\.html/i.test(t.url)) || pages[0];
}

function connect(page) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    let id = 0;
    const pending = new Map();
    ws.addEventListener('open', () => {
      const send = (method, params) => new Promise((res, rej) => {
        const mid = ++id;
        pending.set(mid, { res, rej });
        ws.send(JSON.stringify({ id: mid, method, params: params || {} }));
      });
      resolve({ ws, send });
    });
    ws.addEventListener('message', ev => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) p.rej(new Error(JSON.stringify(msg.error))); else p.res(msg.result);
      }
    });
    ws.addEventListener('error', () => reject(new Error('ws error')));
    ws.addEventListener('close', () => {
      for (const p of pending.values()) p.rej(new Error('closed'));
      pending.clear();
      if (typeof onClose === 'function') onClose();
    });
    let onClose = null;
    ws.__setOnClose = fn => { onClose = fn; };
  });
}

async function main() {
  const source = buildSource();
  const deadline = Date.now() + 60000;
  let page = null;
  while (Date.now() < deadline && !page) {
    try { page = await findPage(); } catch (e) { /* 应用还没起来 */ }
    if (!page) await new Promise(r => setTimeout(r, 700));
  }
  if (!page) { log('未找到应用页面，退出'); process.exit(3); }

  const { ws, send } = await connect(page);
  ws.__setOnClose(() => { log('连接断开，应用可能已关闭'); process.exit(0); });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source });
  await send('Runtime.evaluate', { expression: source, returnByValue: true });
  log('已注入新版界面：' + page.url);

  /* 守护：样式或脚本被页面重置（如页面刷新 / 热重载）时补回 */
  setInterval(async () => {
    try {
      const r = await send('Runtime.evaluate', {
        expression: 'JSON.stringify({booted: !!window.__IELTS_PRO_BOOTED__, ws: !!window.__IELTS_PRO_WS_BOOTED__, style: !!document.getElementById("ielts-pro-theme"), on: document.documentElement.classList.contains("ielts-pro"), pref: (function(){try{return localStorage.getItem("xxgg.ui.pro")}catch(e){return "1"}})()})',
        returnByValue: true
      });
      const st = JSON.parse(r.result.value || '{}');
      const wantOn = st.pref !== '0';
      if (!st.booted) {
        await send('Runtime.evaluate', { expression: buildSource(), returnByValue: true });
        log('检测到脚本缺失，已重新注入');
      } else if (!st.style || (wantOn !== !!st.on)) {
        /* 脚本已启动但样式/类被重置：直接调用页面侧 apply，不要重跑带启动锁的整段脚本 */
        await send('Runtime.evaluate', {
          expression: `try { if (window.__IELTS_PRO__) { window.__IELTS_PRO__.apply(${wantOn ? 'true' : 'false'}); } } catch (e) {}`,
          returnByValue: true
        });
        log('检测到界面被重置，已重新应用' + (wantOn ? '新版界面' : '原厂界面'));
      } else if (!st.ws) {
        await send('Runtime.evaluate', { expression: buildSource(), returnByValue: true });
      }
    } catch (e) { /* 连接已断开，由 close 事件处理 */ }
  }, 1500);
}

main().catch(e => { log('注入失败：' + e.message); process.exit(1); });
