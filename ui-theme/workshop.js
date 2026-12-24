/* =============================================================
   试卷工坊 · 页面侧脚本（运行时注入，不修改安装目录）
   功能：
     1) DIY 手动组卷：按 Part / Passage 从真实题库挑选组件
     2) AI 智能组卷：按平均正确率与题型分布自动配卷
     3) 我的试卷：本机保存、随时再编辑
     4) 导出：按雅思纸笔考试版式生成 A4 试卷（试题卷 + 答题卡 + 答案）
   数据来源：应用自身的线上接口（/practice/v1/albums、/albums/:id/units、/units/:id/exam）
   ============================================================= */
(function () {
  if (window.__IELTS_PRO_WS_BOOTED__) return;
  window.__IELTS_PRO_WS_BOOTED__ = true;

  var CLS = 'ielts-pro';
  var KEY_PAPERS = 'xxgg.ui.pro.papers';
  var KEY_CACHE = 'xxgg.ui.pro.comp.v1';
  var ROOT_ID = 'pro-ws-root';
  var PRINT_ID = 'pro-print-root';

  /* ---------------- 基础工具 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtDate(ts, withYear) {
    var d = new Date(ts || Date.now());
    var y = d.getFullYear(), m = pad2(d.getMonth() + 1), day = pad2(d.getDate());
    var hm = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    return (withYear ? y + '-' : '') + m + '-' + day + ' ' + hm;
  }
  function fmtAvg(a) {
    if (typeof a !== 'number' || isNaN(a)) return '—';
    return (Math.round(a * 100) / 100) + '%';
  }
  function parseJson(s) {
    try { return typeof s === 'string' ? JSON.parse(s) : (s || null); } catch (e) { return null; }
  }
  function readJSON(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function isPro() { return document.documentElement.classList.contains(CLS); }
  function $(sel, root) { return (root || document).querySelector(sel); }

  /* ---------------- 状态 ---------------- */
  var S = {
    open: false,
    ready: false, loading: false, loadError: '',
    albums: [], units: [], unitMap: {},
    papers: readJSON(KEY_PAPERS, []),
    curId: null,
    mode: 'diy',            // diy | ai
    subject: 'listening',   // listening | reading
    difficulty: 'balanced', // easy | balanced | hard
    title: '',
    slots: [],
    pickerSlot: null,
    pickerQuery: '',
    aiNote: '',
    error: '',
    confirmDelete: false,
    view: 'builder',        // builder | export
    exporting: false, exportError: '',
    pagesHtml: '', standaloneHtml: '', paperForExport: null,
    focusSearch: false
  };
  if (!Array.isArray(S.papers)) S.papers = [];

  var QT = {
    'fill-in-the-blank': '填空',
    'matching': '匹配',
    'single-choice': '单选',
    'multiple-choice': '多选',
    'short-answer': '简答',
    'sentence-completion': '完成句子',
    'summary-completion': '摘要填空',
    'note-completion': '笔记填空',
    'table-completion': '表格填空',
    'diagram-labelling': '图示标注',
    'classification': '分类',
    'true-false-not-given': '判断',
    'map': '地图',
    'map-labeling': '地图标注',
    'map-labelling': '地图标注',
    'plan': '平面图',
    'plan-labelling': '平面图标注',
    'diagram': '图示',
    'flow-chart': '流程图',
    'flowchart': '流程图',
    'flow-chart-completion': '流程图',
    'table': '表格'
  };
  function qtLabel(qtypes) {
    if (!Array.isArray(qtypes) || !qtypes.length) return '';
    var out = [];
    qtypes.forEach(function (t) { var x = QT[t] || t; if (x && out.indexOf(x) < 0) out.push(x); });
    return out.join(' / ');
  }

  /* ---------------- 数据 ---------------- */
  function apiBase() {
    var cfg = window.__APP_CONFIG__ || {};
    return String(cfg.practiceApiBaseUrl || 'https://www.9fnnn.com/api').replace(/\/+$/, '');
  }
  function apiGet(path) {
    var headers = { 'Content-Type': 'application/json' };
    try { headers.token = localStorage.getItem('token') || ''; } catch (e) { headers.token = ''; }
    return fetch(apiBase() + path, { headers: headers }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (j) {
      if (j && j.code != null && String(j.code) !== '200') {
        throw new Error(j.msg || j.message || ('接口错误 ' + j.code));
      }
      return j ? j.data : null;
    });
  }

  function buildUnitMap() {
    S.unitMap = {};
    S.units.forEach(function (u) { S.unitMap[u.id] = u; });
  }

  function normalizeUnit(u, album) {
    var p0 = (u.parts && u.parts[0]) || {};
    return {
      id: String(u.id),
      channel: album.channel,
      slot: String(u.mixedSlot || ''),
      partNo: u.partNo || '',
      title: u.title || '',
      titleZh: u.titleZh || '',
      albumId: String(album.id),
      albumTitle: album.title || '',
      avg: typeof u.averageAccuracy === 'number' ? u.averageAccuracy : null,
      qtypes: (p0.questionTypes || []).map(function (q) { return q.type; }).filter(Boolean),
      partId: String(p0.partId || p0.id || '')
    };
  }

  function loadCatalog(force) {
    if (S.loading) return;
    if (!force) {
      var cache = null;
      try { cache = JSON.parse(localStorage.getItem(KEY_CACHE) || 'null'); } catch (e) { cache = null; }
      if (cache && cache.ts && Date.now() - cache.ts < 24 * 3600 * 1000 &&
          Array.isArray(cache.units) && cache.units.length) {
        S.albums = cache.albums || [];
        S.units = cache.units;
        buildUnitMap();
        S.ready = true; S.loading = false; S.loadError = '';
        renderIfOpen();
        return;
      }
    }
    S.loading = true; S.loadError = '';
    renderIfOpen();
    apiGet('/practice/v1/albums').then(function (d) {
      var list = (d && d.list) || [];
      var albums = list.map(function (a) {
        return { id: String(a.id), title: a.title || '', channel: a.channel === 'reading' ? 'reading' : 'listening' };
      });
      return Promise.all(albums.map(function (a) {
        return apiGet('/practice/v1/albums/' + a.id + '/units').then(function (ud) {
          var us = (ud && ud.list) || [];
          return us.map(function (u) { return normalizeUnit(u, a); });
        });
      })).then(function (groups) {
        var units = [];
        groups.forEach(function (g) { g.forEach(function (u) { units.push(u); }); });
        S.albums = albums; S.units = units;
        buildUnitMap();
        S.ready = true; S.loading = false; S.loadError = '';
        try {
          localStorage.setItem(KEY_CACHE, JSON.stringify({ ts: Date.now(), albums: albums, units: units }));
        } catch (e) { /* 缓存写不下不影响使用 */ }
        renderIfOpen();
      });
    }).catch(function (err) {
      S.loading = false;
      S.ready = false;
      S.loadError = (err && err.message) ? err.message : '读取题库失败';
      renderIfOpen();
    });
  }

  /* ---------------- 试卷状态操作 ---------------- */
  function defaultTitle(subject) {
    return subject === 'reading' ? '自定义阅读试卷' : '自定义听力试卷';
  }
  function freshSlots(subject) {
    if (subject === 'reading') {
      return [1, 2, 3].map(function (n) { return { slot: 'P' + n, label: 'Passage ' + n, unit: null }; });
    }
    return [1, 2, 3, 4].map(function (n) { return { slot: 'P' + n, label: 'Part ' + n, unit: null }; });
  }
  function setNewPaper(subject) {
    S.curId = null;
    S.subject = subject === 'reading' ? 'reading' : 'listening';
    S.mode = 'diy';
    S.difficulty = 'balanced';
    S.title = defaultTitle(S.subject);
    S.slots = freshSlots(S.subject);
    S.pickerSlot = null; S.pickerQuery = '';
    S.aiNote = ''; S.error = ''; S.confirmDelete = false;
    S.view = 'builder'; S.exporting = false; S.exportError = '';
    S.pagesHtml = ''; S.standaloneHtml = ''; S.paperForExport = null;
  }
  function findPaper(id) {
    for (var i = 0; i < S.papers.length; i++) if (S.papers[i].id === id) return S.papers[i];
    return null;
  }
  function loadPaper(paper) {
    S.curId = paper.id;
    S.subject = paper.subject === 'reading' ? 'reading' : 'listening';
    S.title = paper.title || defaultTitle(S.subject);
    S.mode = paper.mode === 'ai' ? 'ai' : 'diy';
    S.difficulty = paper.difficulty || 'balanced';
    var base = freshSlots(S.subject);
    base.forEach(function (sl) {
      var saved = null;
      (paper.slots || []).forEach(function (x) { if (x.slot === sl.slot) saved = x; });
      if (!saved) return;
      var live = S.unitMap[saved.unitId];
      sl.unit = {
        id: saved.unitId,
        channel: S.subject,
        slot: sl.slot,
        partNo: saved.label || '',
        title: (live && live.title) || saved.title || '',
        titleZh: (live && live.titleZh) || saved.titleZh || '',
        albumId: saved.albumId || (live && live.albumId) || '',
        albumTitle: saved.albumTitle || (live && live.albumTitle) || '',
        avg: typeof saved.avg === 'number' ? saved.avg : (live && typeof live.avg === 'number' ? live.avg : null),
        qtypes: (live && live.qtypes && live.qtypes.length) ? live.qtypes : (saved.qtypes || [])
      };
    });
    S.slots = base;
    S.pickerSlot = null; S.pickerQuery = '';
    S.aiNote = ''; S.error = ''; S.confirmDelete = false;
    S.view = 'builder'; S.exporting = false; S.exportError = '';
    S.pagesHtml = ''; S.standaloneHtml = ''; S.paperForExport = null;
  }
  function filledCount() {
    var n = 0;
    S.slots.forEach(function (s) { if (s.unit) n++; });
    return n;
  }
  function savePaper() {
    var filled = S.slots.filter(function (s) { return s.unit; });
    if (!filled.length) {
      S.error = '至少选择一个组件再保存';
      return false;
    }
    var title = String(S.title || '').trim() || defaultTitle(S.subject);
    S.title = title;
    var now = Date.now();
    var rec = {
      id: S.curId || ('p' + now.toString(36) + Math.floor(Math.random() * 46656).toString(36)),
      title: title,
      subject: S.subject,
      mode: S.mode,
      difficulty: S.difficulty,
      createdAt: now,
      updatedAt: now,
      slots: filled.map(function (s) {
        return {
          slot: s.slot, label: s.label,
          unitId: s.unit.id,
          title: s.unit.title, titleZh: s.unit.titleZh,
          albumId: s.unit.albumId, albumTitle: s.unit.albumTitle,
          avg: typeof s.unit.avg === 'number' ? s.unit.avg : null,
          qtypes: s.unit.qtypes || []
        };
      })
    };
    var idx = -1;
    for (var i = 0; i < S.papers.length; i++) if (S.papers[i].id === rec.id) { idx = i; break; }
    if (idx >= 0) {
      rec.createdAt = S.papers[idx].createdAt || now;
      S.papers[idx] = rec;
    } else {
      S.papers.unshift(rec);
    }
    S.curId = rec.id;
    S.error = '';
    S.confirmDelete = false;
    if (!writeJSON(KEY_PAPERS, S.papers)) {
      S.error = '本机存储写入失败，试卷可能无法保留';
      return false;
    }
    return true;
  }
  function deleteCurrent() {
    if (!S.curId) return;
    S.papers = S.papers.filter(function (p) { return p.id !== S.curId; });
    writeJSON(KEY_PAPERS, S.papers);
    var subj = S.subject;
    setNewPaper(subj);
    render();
  }

  /* ---------------- AI 智能组卷（按平均正确率与题型分布） ---------------- */
  function aiCompose() {
    if (!S.ready) { S.error = '题库还没读取完成，请稍候'; renderIfOpen(); return; }
    var fresh = freshSlots(S.subject);
    var used = {}, usedAlbums = {}, usedTypes = {};
    var band = S.difficulty === 'easy' ? 74 : (S.difficulty === 'hard' ? 62 : 69);
    var picked = 0;
    fresh.forEach(function (sl) {
      var pool = S.units.filter(function (u) {
        return u.channel === S.subject && u.slot === sl.slot && !used[u.id];
      });
      if (!pool.length) return;
      var ranked = pool.filter(function (u) { return typeof u.avg === 'number'; });
      var base = ranked.length ? ranked : pool;
      var cand = base.filter(function (u) {
        if (typeof u.avg !== 'number') return S.difficulty === 'balanced';
        if (S.difficulty === 'easy') return u.avg >= 72;
        if (S.difficulty === 'hard') return u.avg <= 64;
        return u.avg >= 60 && u.avg <= 78;
      });
      if (!cand.length) cand = base;
      if (S.subject === 'reading') {
        var acrossAlbums = cand.filter(function (u) { return !usedAlbums[u.albumId]; });
        if (acrossAlbums.length) cand = acrossAlbums;
      }
      var scored = cand.map(function (u) {
        var d = typeof u.avg === 'number' ? Math.abs(u.avg - band) : 14;
        var types = Array.isArray(u.qtypes) ? u.qtypes : [];
        var overlap = 0;
        types.forEach(function (t) { if (usedTypes[t]) overlap++; });
        var novelty = types.length ? (types.length - overlap) / types.length : 0;
        return { u: u, s: d + Math.random() * 16 - novelty * 6 };
      });
      scored.sort(function (a, b) { return a.s - b.s; });
      var take = Math.max(1, Math.min(scored.length, Math.ceil(scored.length * 0.18)));
      var pick = scored[Math.floor(Math.random() * take)].u;
      used[pick.id] = true;
      usedAlbums[pick.albumId] = true;
      (pick.qtypes || []).forEach(function (t) { usedTypes[t] = true; });
      sl.unit = pick;
      picked++;
    });
    S.slots = fresh;
    S.mode = 'ai';
    S.pickerSlot = null; S.pickerQuery = '';
    S.error = '';
    var dn = S.difficulty === 'easy' ? '基础' : (S.difficulty === 'hard' ? '冲刺' : '均衡');
    S.aiNote = 'AI 已选 ' + picked + ' 个组件（' + dn + '难度 · 按平均正确率与题型分布）。每个组件都可点「更换」手动替换。';
    render();
  }

  /* ---------------- 入口与覆盖层 ---------------- */
  function ensureRoot() {
    var root = document.getElementById(ROOT_ID);
    if (root) return root;
    root = document.createElement('div');
    root.id = ROOT_ID;
    root.className = 'pro-ws';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', '试卷工坊');
    root.innerHTML =
      '<div class="pro-ws-hd">' +
      '<h2 class="pro-ws-hd-title">试卷工坊</h2>' +
      '<span class="pro-ws-hd-sub">从题库选题，拼成一份纸质版雅思试卷</span>' +
      '<button type="button" class="pro-ws-close" data-act="close" aria-label="关闭试卷工坊" title="关闭">' +
      '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>' +
      '</button></div>' +
      '<div class="pro-ws-body"></div>';
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    return root;
  }

  function positionRoot() {
    var root = document.getElementById(ROOT_ID);
    var main = $('.ielts-main');
    if (!root || !main) return;
    var r = main.getBoundingClientRect();
    if (r.width < 50 || r.height < 50) return;
    root.style.left = r.left + 'px';
    root.style.top = r.top + 'px';
    root.style.width = r.width + 'px';
    root.style.height = r.height + 'px';
  }

  function openWorkshop() {
    if (!isPro()) return;
    ensureRoot();
    S.open = true;
    var root = document.getElementById(ROOT_ID);
    root.classList.add('open');
    positionRoot();
    if (!S.slots || !S.slots.length) setNewPaper(S.subject || 'listening');
    if (!S.ready && !S.loading) loadCatalog(false);
    render();
    syncRail();
  }
  function closeWorkshop() {
    S.open = false;
    var root = document.getElementById(ROOT_ID);
    if (root) root.classList.remove('open');
    syncRail();
  }
  function renderIfOpen() {
    if (S.open && isPro()) render();
  }

  function syncRail() {
    var wsBtn = document.querySelector('.pro-rail-ws');
    if (wsBtn) {
      wsBtn.classList.toggle('is-open', !!S.open);
      wsBtn.setAttribute('aria-expanded', S.open ? 'true' : 'false');
    }
    var mixBtn = document.querySelector('.pro-rail-mix');
    if (mixBtn) mixBtn.classList.toggle('is-open', !!document.querySelector('.ielts-mix'));
  }

  function ensureEntry() {
    if (!isPro()) return;
    var nav = document.querySelector('.ielts-rail-nav');
    if (!nav) return;
    if (!nav.querySelector('.pro-rail-ws')) {
      var sep = document.createElement('div');
      sep.className = 'pro-rail-sep';
      sep.setAttribute('aria-hidden', 'true');

      /* 复制原导航按钮的 Vue 作用域属性（data-v-*），否则 scoped CSS 不生效，按钮会变成浏览器默认样式 */
      var ref = nav.querySelector('.ielts-rail-btn');
      var makeBtn = function (cls, title, label, svg) {
        var b = ref ? ref.cloneNode(true) : document.createElement('button');
        b.className = 'ielts-rail-btn pro-rail-btn ' + cls;
        b.type = 'button';
        b.title = title;
        b.setAttribute('aria-label', label);
        b.removeAttribute('aria-current');
        b.removeAttribute('aria-expanded');
        b.removeAttribute('aria-disabled');
        b.removeAttribute('tabindex');
        var ico = b.querySelector('.ico');
        if (ico) ico.innerHTML = svg;
        var lblEl = b.querySelector('span:last-child');
        if (lblEl) lblEl.textContent = label;
        return b;
      };

      var wsBtn = makeBtn('pro-rail-ws', '试卷工坊：DIY / AI 组卷 · 导出纸质版', '试卷工坊',
        '<svg width="20" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M5.6 3.2h7.2l3.8 3.9v11.7H5.6z"></path><path d="M12.8 3.2v3.9h3.8"></path>' +
        '<path d="M8.4 11.2h5.2M8.4 14.4h3.6"></path></svg>');
      wsBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (S.open) closeWorkshop(); else openWorkshop();
      });

      var mixBtn = makeBtn('pro-rail-mix', '组卷做题：智能拼出一套练习', '组卷做题',
        '<svg width="20" height="20" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M3 3.5h5v5H3z"></path><path d="M10 3.5h5v5h-5z"></path>' +
        '<path d="M3 10.5h5v5H3z"></path><path d="M10 10.5h5v5h-5z"></path></svg>');
      mixBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (S.open) closeWorkshop();
        var orig = document.querySelector('.ielts-sb-mix-btn');
        if (orig) orig.click();
        setTimeout(syncRail, 60);
      });

      nav.appendChild(sep);
      nav.appendChild(wsBtn);
      nav.appendChild(mixBtn);
    }
    syncRail();
  }

  /* ---------------- 渲染 ---------------- */
  function render() {
    if (!S.open) return;
    var root = ensureRoot();
    var body = root.querySelector('.pro-ws-body');
    if (!body) return;
    var keep = {};
    var oldBody = body.querySelector('.pro-bd-body');
    if (oldBody) keep.bd = oldBody.scrollTop;
    var oldExp = body.querySelector('.pro-exp-scroll');
    if (oldExp) keep.exp = oldExp.scrollTop;

    body.innerHTML = '<aside class="pro-ws-list">' + renderList() + '</aside>' +
      '<div class="pro-ws-main">' + (S.view === 'export' ? renderExport() : renderBuilder()) + '</div>';

    var nb = body.querySelector('.pro-bd-body');
    if (nb && keep.bd) nb.scrollTop = keep.bd;
    var ne = body.querySelector('.pro-exp-scroll');
    if (ne && keep.exp) ne.scrollTop = keep.exp;
    if (S.view === 'export' && !S.exporting && !S.exportError) {
      requestAnimationFrame(function () { fitZoom(); });
    }
    if (S.focusSearch) {
      S.focusSearch = false;
      setTimeout(function () {
        var inp = document.getElementById('pro-pick-search');
        if (inp) inp.focus();
      }, 0);
    }
  }

  function renderList() {
    var html = '<div class="pro-ws-list-hd"><h3>我的试卷</h3><span>' + S.papers.length + '</span></div>';
    html += '<button type="button" class="pro-ws-new" data-act="new">' +
      '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 2v8M2 6h8"></path></svg>' +
      '新建试卷</button>';
    html += '<div class="pro-ws-list-scroll">';
    if (!S.papers.length) {
      html += '<div class="pro-ws-list-empty">还没有试卷。在右侧选好组件并保存，第一份试卷就会出现在这里。</div>';
    } else {
      S.papers.forEach(function (p) {
        var subj = p.subject === 'reading' ? '阅读' : '听力';
        var cnt = (p.slots || []).length;
        var active = p.id === S.curId;
        html += '<button type="button" class="pro-ws-paper' + (active ? ' is-active' : '') + '" data-act="paper" data-id="' + esc(p.id) + '">' +
          '<span class="pro-ws-paper-title">' + esc(p.title) + '</span>' +
          '<span class="pro-ws-paper-meta"><span class="pro-ws-chip">' + (p.mode === 'ai' ? 'AI' : 'DIY') + '</span>' +
          '<span>' + subj + ' · ' + cnt + ' 篇</span><span>' + fmtDate(p.updatedAt || p.createdAt) + '</span></span>' +
          '</button>';
      });
    }
    html += '</div>';
    html += '<div class="pro-ws-list-ft">试卷只保存在这台电脑上。</div>';
    return html;
  }

  function renderBuilder() {
    if (!S.ready) {
      if (S.loading || !S.loadError) {
        return '<div class="pro-bd"><div class="pro-loading"><span class="pro-bar" aria-hidden="true"></span>正在读取题库…</div></div>';
      }
      return '<div class="pro-bd"><div class="pro-bd-body"><div class="pro-error">读取题库失败' +
        (S.loadError ? '：' + esc(S.loadError) : '') +
        '<button type="button" class="pro-btn" data-act="retry">重试</button></div></div></div>';
    }

    var isL = S.subject === 'listening';
    var html = '<div class="pro-bd">';

    /* 标题与模式标签 */
    var savedMeta = '未保存';
    var cur = S.curId ? findPaper(S.curId) : null;
    if (cur) savedMeta = '已保存 · ' + fmtDate(cur.updatedAt || cur.createdAt);

    html += '<div class="pro-bd-head">' +
      '<input id="pro-title-input" class="pro-bd-title" type="text" value="' + esc(S.title) + '" placeholder="试卷名称" aria-label="试卷名称" spellcheck="false">' +
      '<div class="pro-bd-tabs">' +
      '<button type="button" class="pro-tab' + (S.mode === 'diy' ? ' is-on' : '') + '" data-act="mode" data-arg="diy">DIY 手动组卷</button>' +
      '<button type="button" class="pro-tab' + (S.mode === 'ai' ? ' is-on' : '') + '" data-act="mode" data-arg="ai">AI 智能组卷</button>' +
      '<span class="pro-bd-saved">' + savedMeta + '</span>' +
      '</div></div>';

    html += '<div class="pro-bd-body">';

    /* 科目 */
    html += '<p class="pro-field-label">科目</p>' +
      '<div class="pro-subj-row">' +
      '<div class="pro-seg" role="group" aria-label="科目">' +
      '<button type="button" class="' + (isL ? 'is-on' : '') + '" data-act="subj" data-arg="listening">听力</button>' +
      '<button type="button" class="' + (!isL ? 'is-on' : '') + '" data-act="subj" data-arg="reading">阅读</button>' +
      '</div>' +
      '<span class="pro-subj-hint">' + (isL ? 'Part 1–4 · 约 30 分钟 + 10 分钟涂卡' : 'Passage 1–3 · 60 分钟') + '</span>' +
      '</div>';

    /* AI 条 */
    if (S.mode === 'ai') {
      var diffs = [['easy', '基础'], ['balanced', '均衡'], ['hard', '冲刺']];
      html += '<div class="pro-ai">' +
        '<div class="pro-ai-diff"><span class="pro-field-label">难度</span><div class="pro-ai-chips">' +
        diffs.map(function (d) {
          return '<button type="button" class="pro-chip' + (S.difficulty === d[0] ? ' is-on' : '') + '" data-act="diff" data-arg="' + d[0] + '">' + d[1] + '</button>';
        }).join('') +
        '</div></div>' +
        '<button type="button" class="pro-ai-run" data-act="ai">' +
        '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.8l1.5 4.4 4.7 1.3-4.7 1.3L8 13.2l-1.5-4.4-4.7-1.3 4.7-1.3z"></path></svg>' +
        'AI 智能组卷</button>' +
        '<p class="pro-ai-note">' + (S.aiNote || '按平均正确率与题型分布，从题库里为每个组件挑一篇；生成后可逐个更换。') + '</p>' +
        '</div>';
    }

    /* 组件槽 */
    html += '<p class="pro-field-label">组件（按卷面顺序）</p>';
    html += '<div class="pro-slots">';
    S.slots.forEach(function (sl, idx) {
      html += renderSlot(sl, idx);
    });
    html += '</div>';
    if (!filledCount()) {
      html += '<div class="pro-bd-empty">' + (S.mode === 'ai'
        ? '选好难度后点「AI 智能组卷」，会自动填入每个组件。'
        : '点每个组件右侧的「选择」，从题库里挑一篇；可以只保留部分组件。') + '</div>';
    }

    html += '</div>'; /* /pro-bd-body */

    /* 底部操作 */
    var filled = filledCount();
    var total = S.slots.length;
    var sum = filled === 0 ? '还没有选择组件' : ('已选 ' + filled + ' / ' + total + ' 个组件' + (isL ? ' · 约 ' + filled * 10 + ' 题' : ''));
    html += '<div class="pro-bd-ft">' +
      '<div class="pro-sum">' + sum +
      (S.error ? ' · <span class="err">' + esc(S.error) + '</span>' : '') +
      '</div>' +
      (cur ? '<button type="button" class="pro-btn pro-btn-ghost' + (S.confirmDelete ? ' is-danger' : '') + '" data-act="delete">' + (S.confirmDelete ? '确认删除？' : '删除') + '</button>' : '') +
      (filled > 0 ? '<button type="button" class="pro-btn pro-btn-ghost" data-act="clearall">清空</button>' : '') +
      '<button type="button" class="pro-btn" data-act="save"' + (filled ? '' : ' disabled') + '>仅保存</button>' +
      '<button type="button" class="pro-btn pro-btn-pri" data-act="save-export"' + (filled ? '' : ' disabled') + '>保存并导出预览</button>' +
      '</div>';

    html += '</div>'; /* /pro-bd */
    return html;
  }

  function renderSlot(sl, idx) {
    var u = sl.unit;
    var open = S.pickerSlot === sl.slot;
    var html = '<div class="pro-slot' + (u ? ' has-unit' : ' is-empty') + '" data-slot="' + sl.slot + '">';
    html += '<div class="pro-slot-row">' +
      '<span class="pro-slot-no">' + (idx + 1) + '</span>';
    if (u) {
      var meta = [sl.label, u.albumTitle || '题库', '平均 ' + fmtAvg(u.avg)];
      html += '<div class="pro-slot-info">' +
        '<div class="pro-slot-title"><span>' + esc(u.title || '未命名题目') + '</span>' + (u.titleZh ? '<span class="zh">' + esc(u.titleZh) + '</span>' : '') + '</div>' +
        '<div class="pro-slot-meta">' + esc(meta.filter(Boolean).join(' · ')) + '</div>' +
        '</div>';
    } else {
      html += '<div class="pro-slot-info">' +
        '<div class="pro-slot-title">未选择题目</div>' +
        '<div class="pro-slot-meta">' + sl.label + ' · 从题库选一篇放入这个位置</div>' +
        '</div>';
    }
    html += '<div class="pro-slot-actions">' +
      '<button type="button" class="pro-mini' + (open ? ' is-open' : '') + '" data-act="pick" data-arg="' + sl.slot + '" aria-expanded="' + (open ? 'true' : 'false') + '">' + (u ? '更换' : '选择') + '</button>' +
      (u ? '<button type="button" class="pro-mini pro-mini-icon" data-act="clear" data-arg="' + sl.slot + '" aria-label="移除这个组件" title="移除">×</button>' : '') +
      '</div>' +
      '</div>';
    if (open) {
      html += '<div class="pro-picker">' +
        '<input id="pro-pick-search" class="pro-picker-search" type="search" placeholder="搜索题目、中文名或集合名" value="' + esc(S.pickerQuery) + '" aria-label="搜索题目" spellcheck="false">' +
        '<div class="pro-picker-list" id="pro-pick-list">' + pickerListHtml(sl.slot) + '</div>' +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function candidatesFor(slot) {
    var out = S.units.filter(function (u) { return u.channel === S.subject && u.slot === slot; });
    var q = String(S.pickerQuery || '').trim().toLowerCase();
    if (q) {
      out = out.filter(function (u) {
        return (u.title || '').toLowerCase().indexOf(q) >= 0 ||
          (u.titleZh || '').toLowerCase().indexOf(q) >= 0 ||
          (u.albumTitle || '').toLowerCase().indexOf(q) >= 0;
      });
    }
    return out;
  }

  function pickerListHtml(slot) {
    if (!S.ready) return '<div class="pro-pick-empty">题库还在读取，请稍候…</div>';
    var cands = candidatesFor(slot);
    var sl = null;
    S.slots.forEach(function (x) { if (x.slot === slot) sl = x; });
    var currentId = sl && sl.unit ? sl.unit.id : '';
    if (!cands.length) {
      return '<div class="pro-pick-empty">' + (S.pickerQuery ? '没有匹配「' + esc(S.pickerQuery) + '」的题目，换个关键词试试。' : '这个位置暂时没有可用题目。') + '</div>';
    }
    var html = '';
    cands.forEach(function (u) {
      var meta = [u.albumTitle, u.partNo || sl && sl.label, '平均 ' + fmtAvg(u.avg)];
      var qt = qtLabel(u.qtypes);
      if (qt) meta.push(qt);
      html += '<button type="button" class="pro-pick" data-act="choose" data-slot="' + esc(slot) + '" data-id="' + esc(u.id) + '"' + (u.id === currentId ? ' aria-current="true"' : '') + '>' +
        '<span class="pro-pick-main">' +
        '<span class="pro-pick-title"><span>' + esc(u.title || '未命名题目') + '</span>' + (u.titleZh ? '<span class="zh">' + esc(u.titleZh) + '</span>' : '') + '</span>' +
        '<span class="pro-pick-meta">' + esc(meta.filter(Boolean).join(' · ')) + '</span>' +
        '</span>' +
        '<span class="pro-pick-avg">' + fmtAvg(u.avg) + '<small>' + (u.id === currentId ? '当前' : '平均') + '</small></span>' +
        '</button>';
    });
    return html;
  }

  function updatePickerList() {
    var el = document.getElementById('pro-pick-list');
    if (!el || !S.pickerSlot) return;
    el.innerHTML = pickerListHtml(S.pickerSlot);
  }

  function renderExport() {
    var paper = S.paperForExport || (S.curId ? findPaper(S.curId) : null);
    var title = paper ? paper.title : S.title;
    var ready = !!S.pagesHtml && !S.exporting && !S.exportError;
    var html = '<div class="pro-exp">';
    html += '<div class="pro-exp-hd">' +
      '<button type="button" class="pro-btn pro-btn-ghost" data-act="back">← 返回组卷</button>' +
      '<div class="pro-exp-title">导出预览<small>' + esc(title || '') + '</small></div>' +
      '<button type="button" class="pro-btn" data-act="dlhtml"' + (ready ? '' : ' disabled') + '>下载 HTML</button>' +
      '<button type="button" class="pro-btn pro-btn-pri" data-act="print"' + (ready ? '' : ' disabled') + '>打印 / 存为 PDF</button>' +
      '</div>';
    html += '<div class="pro-exp-note">A4 雅思纸笔版式：试卷封面 → 试题卷（Part / Passage）→ 答题卡（听力粉色 / 阅读灰色）→ 答案页（登录且有答案时）。点「打印 / 存为 PDF」后，在打印对话框里选择「另存为 PDF」即可。</div>';
    html += '<div class="pro-exp-scroll">';
    if (S.exporting) {
      html += '<div class="pro-exp-state"><span class="pro-loading"><span class="pro-bar" aria-hidden="true"></span>正在读取试题内容并排版…</span></div>';
    } else if (S.exportError) {
      html += '<div class="pro-exp-state">试题内容读取失败：' + esc(S.exportError) +
        '<br><button type="button" class="pro-btn" data-act="retry">重试</button></div>';
    } else if (S.pagesHtml) {
      html += '<div class="pro-exp-canvas"><div class="pro-paper-doc" id="pro-exp-doc">' + S.pagesHtml + '</div></div>';
    } else {
      html += '<div class="pro-exp-state">还没有可预览的内容。</div>';
    }
    html += '</div></div>';
    return html;
  }

  function fitZoom() {
    var scroll = document.querySelector('.pro-exp-scroll');
    var doc = document.getElementById('pro-exp-doc');
    if (!scroll || !doc) return;
    var avail = scroll.clientWidth - 32;
    if (avail <= 0) return;
    var natural = 794; /* 210mm ≈ 794px @96dpi */
    var z = Math.min(1, Math.max(0.4, avail / natural));
    doc.style.zoom = z;
  }

  /* ---------------- 事件 ---------------- */
  function slotOf(slot) {
    for (var i = 0; i < S.slots.length; i++) if (S.slots[i].slot === slot) return S.slots[i];
    return null;
  }

  function onClick(ev) {
    var t = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    var arg = t.getAttribute('data-arg');

    if (act === 'close') { closeWorkshop(); return; }
    if (act === 'new') { setNewPaper(S.subject); render(); return; }
    if (act === 'paper') {
      var p = findPaper(t.getAttribute('data-id'));
      if (p) { loadPaper(p); render(); }
      return;
    }
    if (act === 'mode') {
      S.mode = arg === 'ai' ? 'ai' : 'diy';
      S.pickerSlot = null; S.error = '';
      render();
      return;
    }
    if (act === 'subj') {
      var subj = arg === 'reading' ? 'reading' : 'listening';
      if (subj === S.subject) return;
      var oldDefault = defaultTitle(S.subject);
      S.subject = subj;
      S.slots = freshSlots(subj);
      if (!S.title || S.title === oldDefault) S.title = defaultTitle(subj);
      S.pickerSlot = null; S.pickerQuery = '';
      S.aiNote = ''; S.error = ''; S.confirmDelete = false;
      render();
      return;
    }
    if (act === 'diff') { S.difficulty = arg === 'easy' || arg === 'hard' ? arg : 'balanced'; render(); return; }
    if (act === 'ai') { aiCompose(); return; }
    if (act === 'pick') {
      if (S.pickerSlot === arg) {
        S.pickerSlot = null;
      } else {
        S.pickerSlot = arg; S.pickerQuery = ''; S.focusSearch = true;
      }
      render();
      return;
    }
    if (act === 'choose') {
      var sl = slotOf(t.getAttribute('data-slot'));
      var u = S.unitMap[t.getAttribute('data-id')];
      if (sl && u) {
        sl.unit = u;
        S.pickerSlot = null; S.pickerQuery = ''; S.error = '';
        render();
      }
      return;
    }
    if (act === 'clear') {
      var s2 = slotOf(arg);
      if (s2) { s2.unit = null; S.error = ''; render(); }
      return;
    }
    if (act === 'clearall') {
      S.slots = freshSlots(S.subject);
      S.pickerSlot = null; S.pickerQuery = ''; S.aiNote = ''; S.error = '';
      render();
      return;
    }
    if (act === 'save') {
      savePaper();
      render();
      return;
    }
    if (act === 'save-export') {
      if (!savePaper()) { render(); return; }
      startExport();
      return;
    }
    if (act === 'delete') {
      if (!S.curId) return;
      if (!S.confirmDelete) {
        S.confirmDelete = true;
        render();
        var idAtClick = S.curId;
        setTimeout(function () {
          if (S.confirmDelete && S.curId === idAtClick) { S.confirmDelete = false; renderIfOpen(); }
        }, 3200);
      } else {
        deleteCurrent();
      }
      return;
    }
    if (act === 'back') {
      S.view = 'builder';
      S.error = '';
      render();
      return;
    }
    if (act === 'retry') {
      if (S.view === 'export') startExport(); else loadCatalog(true);
      return;
    }
    if (act === 'dlhtml') { downloadHtml(); return; }
    if (act === 'print') { doPrint(); return; }
  }

  function onInput(ev) {
    var t = ev.target;
    if (t.id === 'pro-title-input') {
      S.title = t.value;
      if (S.error) { S.error = ''; }
      return;
    }
    if (t.id === 'pro-pick-search') {
      S.pickerQuery = t.value;
      updatePickerList();
      return;
    }
  }

  /* ---------------- 导出 ---------------- */
  function startExport() {
    var paper = S.curId ? findPaper(S.curId) : null;
    if (!paper) return;
    S.paperForExport = paper;
    S.view = 'export';
    S.exporting = true;
    S.exportError = '';
    S.pagesHtml = '';
    S.standaloneHtml = '';
    render();

    var jobs = (paper.slots || []).map(function (slot) {
      return apiGet('/practice/v1/units/' + slot.unitId + '/exam');
    });
    Promise.all(jobs).then(function (exams) {
      return buildPaperPages(paper, exams);
    }).then(function (built) {
      if (S.paperForExport && S.paperForExport.id === paper.id) {
        S.pagesHtml = built.html;
        S.standaloneHtml = wrapStandalone(paper, built.html);
        S.exporting = false;
        S.exportError = '';
        paper.qTotal = built.total;
        for (var i = 0; i < S.papers.length; i++) if (S.papers[i].id === paper.id) S.papers[i] = paper;
        writeJSON(KEY_PAPERS, S.papers);
        if (S.view === 'export') render();
      }
    }).catch(function (err) {
      if (S.paperForExport && S.paperForExport.id === paper.id) {
        S.exporting = false;
        S.exportError = (err && err.message) ? err.message : '网络错误';
        if (S.view === 'export') render();
      }
    });
  }

  function downloadHtml() {
    if (!S.standaloneHtml || !S.paperForExport) return;
    var name = String(S.paperForExport.title || 'ielts-practice').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'ielts-practice';
    var blob = new Blob([S.standaloneHtml], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name + '-IELTS-Practice.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  function doPrint() {
    if (!S.pagesHtml) return;
    var root = document.getElementById(PRINT_ID);
    if (!root) {
      root = document.createElement('div');
      root.id = PRINT_ID;
      root.className = 'pro-paper-doc';
      document.body.appendChild(root);
    }
    root.innerHTML = S.pagesHtml;
    setTimeout(function () {
      try { window.print(); } catch (e) { /* 某些环境禁止打印，下载 HTML 仍可用 */ }
    }, 60);
  }

  /* ---------------- 纸张版式（雅思纸笔格式） ---------------- */
  var PAPER_CSS = `.pp-page{width:210mm;min-height:297mm;padding:7mm 12mm 9mm;box-sizing:border-box;background:#fff;color:#111;
  font-family:Arial,"Helvetica Neue","Microsoft YaHei","PingFang SC",sans-serif;font-size:10.5pt;line-height:1.45;
  position:relative;display:flex;flex-direction:column;box-shadow:0 10px 26px -18px rgba(18,22,28,.42);
  break-after:page;page-break-after:always;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pp-page:last-child{break-after:auto;page-break-after:auto}
.pp-pageno{flex:0 0 auto;height:15px;line-height:15px;font-size:9pt;text-align:center;letter-spacing:.02em;margin-bottom:1.5mm}
.pp-frame{flex:1 1 auto;min-height:0;border:1pt solid #111;padding:6.5mm 8mm;display:flex;flex-direction:column;position:relative;box-sizing:border-box}

/* 封面 */
.pp-cover .pp-frame{padding:7mm 9mm 6mm}
.pp-cov-top{display:grid;grid-template-columns:1fr 106px;align-items:end;gap:12px;margin-bottom:7mm}
.pp-cov-name{display:flex;align-items:flex-end;gap:6px;font-size:10.5pt;min-height:28px}
.pp-cov-name i{flex:1;height:20px;border-bottom:1pt solid #111;display:block}
.pp-cov-cn{display:flex;flex-direction:column;gap:2px;font-size:8.5pt;line-height:1.1;white-space:nowrap}
.pp-cov-cn-box{border:1pt solid #111;height:32px}
.pp-cov-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;margin-bottom:8mm}
.pp-cov-intl{flex:1;text-align:center;font-size:12.2pt;font-weight:700;letter-spacing:.01em;line-height:1.2;padding:3mm 0 0}
.pp-cov-codes{font-size:13pt;font-weight:700;line-height:1.18;min-width:52px}
.pp-cov-mod h1{font-size:19pt;line-height:1.1;margin:0;font-weight:700;letter-spacing:.01em}
.pp-cov-mat{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin-top:2.5mm}
.pp-cov-mat b{display:block;font-size:10.5pt;font-weight:700;letter-spacing:.01em}
.pp-cov-paper-title{display:block;font-size:10pt;font-style:italic;margin-top:1mm;color:#222}
.pp-cov-dur{font-size:10.5pt;white-space:nowrap;padding-top:1px}
.pp-cov-extra{font-size:9.5pt;margin-top:2mm;line-height:1.4}
.pp-cov-extra span{display:block}
.pp-cov-extra em{display:block;font-style:normal;padding-left:22mm}
.pp-cov-time{display:grid;grid-template-columns:28mm 1fr;font-size:10.5pt;margin:8mm 0 8mm}
.pp-cov-time b{font-weight:700}
.pp-cov-h3{font-size:10.5pt;font-weight:700;letter-spacing:.01em;margin:0 0 1.4mm}
.pp-cov-lines p{margin:0 0 1.7mm;font-size:10pt;line-height:1.38}
.pp-cov-lines p b{font-weight:700}
.pp-cov-sec{margin-bottom:7mm}
.pp-cov-bottom{margin-top:auto;padding-top:3.5mm;border-top:.8pt solid #111}
.pp-cov-audio{font-size:8.5pt}
.pp-cov-audio h3{font-size:8pt;letter-spacing:.06em;margin:0 0 1.5mm;font-weight:700}
.pp-audio-row{display:flex;align-items:baseline;gap:8px;margin:2px 0;color:#222}
.pp-audio-row b{flex:0 0 16mm}
.pp-audio-row span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pp-audio-row a{flex:0 0 auto;color:#111;text-decoration:underline;white-space:nowrap}
.pp-cov-brand{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:4mm}
.pp-brand{display:flex;align-items:center;gap:7px}
.pp-brand-dots{display:grid;grid-template-columns:repeat(2,7px);gap:2px;width:16px;flex:0 0 16px}
.pp-brand-dots i{display:block;width:7px;height:7px;background:#111;border-radius:50%}
.pp-brand b{display:block;font-size:11pt;font-weight:700;letter-spacing:.01em;line-height:1.05}
.pp-brand small{display:block;font-size:7pt;color:#333;line-height:1.2;margin-top:1px}
.pp-brand--mid b{font-size:9.5pt;letter-spacing:.08em}
.pp-brand--right{text-align:right}
.pp-brand--right b{font-size:9.5pt;letter-spacing:.04em}
.pp-cov-copy{font-size:6.8pt;color:#333;margin-top:3mm;line-height:1.3}

/* 试题卷 */
.pp-blk{display:flow-root}
.pp-part-hd{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 1.2mm}
.pp-part-hd h2{font-size:13pt;font-weight:700;letter-spacing:.01em;margin:0}
.pp-part-hd .pp-part-qr{font-size:11pt;font-style:italic}
.pp-part-desc{font-size:10.5pt;font-style:italic;margin:0 0 3mm;line-height:1.4}
.pp-read-hd{display:block;margin-bottom:1.5mm}
.pp-read-hd h2{font-size:12.5pt}
.pp-read-hd p{font-size:10pt;font-style:italic;margin:1.8mm 0 0;line-height:1.42}
.pp-passage-title{font-size:12.5pt;font-weight:700;text-align:center;letter-spacing:.02em;margin:5mm 0 4mm;text-transform:uppercase;line-height:1.3}
.pp-passage-row{display:grid;grid-template-columns:9mm 1fr;margin:0 0 2.8mm;break-inside:avoid;page-break-inside:avoid}
.pp-passage-row .letter{font-size:10.5pt;font-weight:700;line-height:1.48}
.pp-passage-row p{margin:0;text-align:justify;font-size:10.5pt;line-height:1.48}
.pp-grange{font-size:11pt;font-weight:700;margin:3mm 0 1.2mm}
.pp-gdesc{font-size:10.5pt;font-style:italic;margin:0 0 1.4mm;line-height:1.42}
.pp-gdesc p{margin:0 0 1mm}
.pp-gtitle{font-size:11pt;font-weight:700;text-align:center;margin:2.5mm 0 1.5mm}
.pp-gcontent{margin:1.5mm 0 2.5mm}
.pp-gbox{border:1pt solid #111;padding:3mm 4mm;margin:2.5mm 0 3.5mm;break-inside:avoid;page-break-inside:avoid}
.pp-gbox.pp-fig{padding:2mm;text-align:center}
.pp-gcontent table{width:100%!important;border-collapse:collapse;margin:1.5mm 0!important;line-height:1.45!important}
.pp-gcontent td{padding:2px 5px!important;vertical-align:top!important;font-size:10.5pt;line-height:1.45!important}
.pp-gcontent table[style]{line-height:1.45!important}
.pp-gcontent img{display:block;max-width:100%;max-height:560px;width:auto;height:auto;margin:1mm auto}
.pp-gcontent ul,.pp-gcontent ol{margin:1mm 0;padding-left:18px}
.pp-blank{display:inline-flex;align-items:baseline;gap:4px;margin:0 2px;white-space:nowrap}
.pp-blank i{font-style:normal;font-weight:400;font-size:10pt}
.pp-blank u{display:inline-block;min-width:68px;border-bottom:.8pt dotted #111;text-decoration:none}
.pp-optbox{margin:2.5mm auto 3.5mm;padding:2.5mm 5mm;border:1pt solid #111;max-width:150mm;break-inside:avoid;page-break-inside:avoid;font-size:10.5pt}
.pp-optbox ul{list-style:none;margin:0;padding:0}
.pp-optbox.cols2 ul{columns:2;column-gap:16px}
.pp-optbox li{display:flex;gap:6px;margin:1.2px 0;break-inside:avoid}
.pp-optbox li b{min-width:15px;flex-shrink:0;font-weight:400}
.pp-optbox li i{font-style:normal;min-width:18px;flex-shrink:0}
.pp-q{margin:0 0 4.5pt;break-inside:avoid;page-break-inside:avoid;font-size:10.5pt;line-height:1.45}
.pp-q-line{display:flex;gap:6px;align-items:baseline}
.pp-qn{font-weight:700;min-width:16px;white-space:nowrap}
.pp-qtext{flex:1}
.pp-q--stem .pp-qtext{flex:0 1 auto}
.pp-stem-line{display:inline-block;flex:1;min-width:48px;border-bottom:.8pt dotted #111;margin-left:8px;transform:translateY(-4px)}
.pp-opts{margin:1mm 0 0 8mm}
.pp-opts--plain{margin-left:6.5mm}
.pp-opts--plain .pp-opt{margin-bottom:0.5mm}
.pp-opt{display:flex;gap:6px;margin-bottom:1.2mm}
.pp-opt b{min-width:13px;flex-shrink:0;font-weight:700}
.pp-stem-line{display:inline-block;flex:1;min-width:48px;border-bottom:.8pt dotted #111;margin-left:8px;transform:translateY(-4px)}
.pp-measure{position:fixed;left:-9999px;top:0;width:169.3mm;visibility:hidden;pointer-events:none;
  font-family:Arial,"Helvetica Neue","Microsoft YaHei","PingFang SC",sans-serif;font-size:10.5pt;line-height:1.45;color:#111}

/* 答题卡 */
.pp-page.pp-sheet{padding:5mm 10mm 5mm;background:#fdf4f5}
.pp-page.pp-sheet.is-reading{background:#f2f3f6}
.pp-sheet-title{flex:0 0 auto;font-size:12pt;font-weight:700;letter-spacing:.01em;margin:0 0 1.5mm;line-height:1.2}
.pp-sheet-frame{flex:1 1 auto;min-height:0;border:1.1pt solid #111;padding:4mm 7.5mm 3.5mm 8.5mm;display:flex;flex-direction:column;position:relative;box-sizing:border-box;background:transparent}
.pp-otrack{position:absolute;top:3mm;bottom:3mm;width:3.4mm;background:repeating-linear-gradient(to bottom,#111 0 2.4mm,transparent 2.4mm 3.9mm);pointer-events:none}
.pp-otrack--l{left:1.7mm}
.pp-otrack--r{right:1.7mm}
.pp-obrands{display:flex;justify-content:space-between;align-items:center;gap:10px;padding-bottom:2mm;margin-bottom:2mm;border-bottom:1pt solid #111}
.pp-obrand{display:flex;align-items:center;gap:5px}
.pp-obrand .dots{display:grid;grid-template-columns:repeat(2,6px);gap:1.5px;width:13.5px;flex:0 0 13.5px}
.pp-obrand .dots i{display:block;width:6px;height:6px;border-radius:50%;background:#111}
.pp-obrand b{display:block;font-size:8.5pt;line-height:1.05;letter-spacing:.01em}
.pp-obrand small{display:block;font-size:6.2pt;color:#333;line-height:1.2;margin-top:1px}
.pp-obrand--mid b{font-size:8pt;letter-spacing:.08em}
.pp-obrand--right{text-align:right}
.pp-ostrip{border:.6pt solid #111;text-align:center;font-size:9.5pt;font-weight:700;letter-spacing:.02em;padding:1.2mm 0;margin-bottom:2.5mm;background:rgba(255,255,255,.55)}
.pp-oms{display:grid;grid-template-columns:minmax(0,1fr) 72mm;gap:0 5mm;margin-bottom:2.5mm}
.pp-oms-left{min-width:0}
.pp-ofield{display:flex;align-items:center;gap:5px;font-size:8pt;margin-bottom:1.2mm;line-height:1.2}
.pp-ofield .lbl{white-space:nowrap}
.pp-digitboxes{display:inline-flex;gap:2px}
.pp-digitboxes i{display:block;width:13px;height:15px;border:.7pt solid #111;background:rgba(255,255,255,.5)}
.pp-dnote{font-size:7pt;color:#222;margin:0 0 1.2mm;line-height:1.25}
.pp-dname{font-size:7.5pt;line-height:1.25;margin:0 0 1.2mm}
.pp-dname .ln{display:block;height:14px;border-bottom:.7pt solid #111;margin-top:1px}
.pp-ddate{font-size:6.8pt;line-height:1.3;margin-top:1mm}
.pp-ddate .dhead{margin-bottom:0.8mm}
.pp-ddate-row{display:flex;align-items:center;gap:2px;margin-bottom:1px}
.pp-ddate-row b{flex:0 0 12px;font-weight:700;font-size:6.5pt}
.pp-ddate-digits{display:flex;flex-wrap:wrap;gap:1px 0}
.pp-ddate-digits span{display:inline-block;width:11px;height:10px;line-height:10px;text-align:center;border:.35pt solid #666;font-size:5.6pt;font-style:normal;letter-spacing:-.03em}
.pp-dmodule{font-size:7.5pt;display:flex;align-items:center;gap:12px;margin-top:1.5mm}
.pp-cbox{display:inline-block;width:10px;height:10px;border:.8pt solid #111;vertical-align:-1px;margin-right:3px;background:rgba(255,255,255,.6)}
.pp-shadegrid{border:.6pt solid #111;padding:1.5mm 2mm;font-size:6.4pt;background:rgba(255,255,255,.35)}
.pp-shadegrid .sg-title{font-size:6.8pt;margin-bottom:1mm;color:#222}
.pp-sg-row{display:flex;align-items:center;gap:1px;margin-bottom:1px}
.pp-sg-row .tri{flex:0 0 9px;width:9px;height:9px;background:#333;clip-path:polygon(0 0,100% 50%,0 100%);margin-right:2px}
.pp-sg-row i{display:inline-block;width:12.4px;height:10px;line-height:10px;text-align:center;border:.35pt solid #555;font-style:normal;font-size:6pt;letter-spacing:-.02em}
.pp-oband{display:flex;justify-content:space-around;align-items:center;background:#efc0ca;border-top:.8pt solid #111;border-bottom:.8pt solid #111;font-size:10pt;font-weight:700;letter-spacing:.06em;padding:1.3mm 0;margin:1.5mm 0 0;text-transform:uppercase}
.pp-page.pp-sheet.is-reading .pp-oband{background:#cbd0d8}
.pp-omodule{font-size:7.8pt;display:flex;align-items:center;gap:14px;margin:1.6mm 0 0}
.pp-ans-cols{display:grid;grid-template-columns:1fr 1fr;gap:0 7mm;margin-top:1.5mm}
.pp-ans-col{display:flex;flex-direction:column;min-width:0}
.pp-ans-colhd{display:grid;grid-template-columns:20px 1fr 46px;align-items:end;height:15px;font-size:6pt;color:#222;padding-bottom:1.5px}
.pp-ans-colhd span:last-child{text-align:right;font-size:5.3pt;white-space:nowrap}
.pp-arow{display:grid;grid-template-columns:20px 1fr 46px;height:31px;border:.6pt solid #111;border-top:0;background:rgba(255,255,255,.35)}
.pp-ans-col .pp-arow:first-of-type{border-top:.6pt solid #111}
.pp-arow .n{display:flex;align-items:center;justify-content:center;border-right:.5pt solid #666;font-size:8pt;font-weight:700;background:rgba(0,0,0,.045)}
.pp-arow .box{border-right:.5pt solid #666;position:relative}
.pp-arow .box::after{content:"";position:absolute;left:4px;right:4px;bottom:5px;border-bottom:.4pt solid #999}
.pp-arow .mk{display:flex;flex-direction:column;justify-content:center;gap:2px;padding:2px 4px}
.pp-arow .mk-top{display:flex;justify-content:space-between;color:#222;font-size:5.8pt;line-height:1}
.pp-arow .mk-boxes{display:flex;gap:3px}
.pp-arow .mk-boxes i{display:block;width:12px;height:8px;border:.4pt solid #666;background:rgba(255,255,255,.5)}
.pp-oft{display:flex;gap:3mm;margin-top:2mm}
.pp-oft-box{flex:1;border:.8pt solid #111;padding:1mm 2mm 1.2mm;font-size:6.4pt;line-height:1.15;background:rgba(255,255,255,.45)}
.pp-oft-box small{display:block;margin-bottom:1.3mm;letter-spacing:.01em}
.pp-oft-box span{display:block;height:10px;border-top:.5pt solid #666}
.pp-ocopy{flex:0 0 auto;font-size:6.5pt;color:#333;margin-top:1.5mm;display:flex;justify-content:space-between;gap:12px}

/* 答案页（可选，仅登录态接口返回答案时出现） */
.pp-key-page .pp-frame{padding:7mm 9mm}
.pp-key-hd{font-size:13pt;font-weight:700;margin:0 0 2mm}
.pp-key-sub{font-size:9pt;color:#333;margin:0 0 5mm}
.pp-keygrid{display:grid;grid-template-columns:repeat(4,1fr);gap:5px 14px;font-size:10.5pt}
.pp-keyitem{display:flex;gap:8px;border-bottom:.5pt dotted #777;padding:2.5px 0}
.pp-keyitem b{min-width:18px;font-weight:700}`;

  function transformContentHtml(html, map) {
    var div = document.createElement('div');
    div.innerHTML = html || '';
    div.querySelectorAll('script,style,iframe,object,embed').forEach(function (n) { n.remove(); });
    div.querySelectorAll('img').forEach(function (img) { img.removeAttribute('width'); img.removeAttribute('height'); });
    div.querySelectorAll('input').forEach(function (inp) {
      var ph = String(inp.getAttribute('placeholder') || '').trim();
      var n = map[ph];
      if (n == null) { inp.remove(); return; }
      var span = document.createElement('span');
      span.className = 'pp-blank';
      span.innerHTML = '<i>' + n + '</i><u></u>';
      inp.replaceWith(span);
    });
    return div.innerHTML;
  }

  function optionText(o) { return String((o && (o.optionContent || o.option)) || '').trim(); }

  function renderOptionsBox(g) {
    var opts = (g.options && g.options.length) ? g.options : ((g.questions && g.questions[0] && g.questions[0].options) || []);
    if (!opts.length) return '';
    if (!opts.some(function (o) { return optionText(o) !== ''; })) return '';
    var plain = String(g.contentHtml || '').replace(/<[^>]+>/g, ' ');
    var represented = opts.filter(function (o) { var t = optionText(o); return t && plain.indexOf(t) >= 0; }).length;
    if (represented >= opts.length) return '';
    var items = opts.map(function (o, i) {
      var num = o.optionNum || String.fromCharCode(65 + i);
      var isRoman = /^[ivxlcdm]+$/i.test(num);
      return '<li>' + (isRoman ? '<i>' + esc(num) + '</i>' : '<b>' + esc(num) + '</b>') + '<span>' + esc(optionText(o)) + '</span></li>';
    }).join('');
    return '<div class="pp-optbox' + (opts.length > 5 ? ' cols2' : '') + '"><ul>' + items + '</ul></div>';
  }

  function renderChoiceQuestions(g, map) {
    var out = '';
    var qs = (g.questions || []).filter(function (q) {
      return q && q.question != null && String(q.question).trim() !== '' && map[String(q.qNumber)] != null;
    });
    var i = 0;
    while (i < qs.length) {
      var q = qs[i];
      var stem = String(q.question).trim();
      var opts = (q.options && q.options.length) ? q.options : (g.options || []);
      var sig = opts.map(function (o) { return (o.optionNum || '') + '|' + optionText(o); }).join('~');
      var nums = [map[String(q.qNumber)]];
      var j = i + 1;
      while (j < qs.length) {
        var q2 = qs[j];
        var opts2 = (q2.options && q2.options.length) ? q2.options : (g.options || []);
        var sig2 = opts2.map(function (o) { return (o.optionNum || '') + '|' + optionText(o); }).join('~');
        if (String(q2.question).trim() === stem && sig2 === sig) {
          nums.push(map[String(q2.qNumber)]);
          j++;
        } else break;
      }
      /* 「Choose TWO」类题目：同一题干与选项只印一次，编号并列（11 & 12） */
      var label = nums.length > 1 ? nums.join(' & ') : String(nums[0]);
      out += '<div class="pp-q"><div class="pp-q-line"><span class="pp-qn">' + label + '</span>' +
        '<span class="pp-qtext">' + esc(q.question) + '</span></div>';
      if (opts.length) {
        var plainOpts = opts.every(function (o) { return /^(TRUE|FALSE|NOT GIVEN|YES|NO)$/i.test(optionText(o).trim()); });
        out += '<div class="pp-opts' + (plainOpts ? ' pp-opts--plain' : '') + '">' + opts.map(function (o, oi) {
          if (plainOpts) return '<div class="pp-opt"><span>' + esc(optionText(o)) + '</span></div>';
          return '<div class="pp-opt"><b>' + esc(o.optionNum || String.fromCharCode(65 + oi)) + '</b><span>' + esc(optionText(o)) + '</span></div>';
        }).join('') + '</div>';
      }
      out += '</div>';
      i = j;
    }
    return out;
  }

  /* 题干预置、答案写在行尾横线（地图标注、地点匹配等题型） */
  function renderStemBlanks(g, map) {
    var out = '';
    (g.questions || []).forEach(function (q) {
      if (!q || q.question == null || String(q.question).trim() === '') return;
      var n = map[String(q.qNumber)];
      if (n == null) return;
      out += '<div class="pp-q pp-q--stem"><div class="pp-q-line"><span class="pp-qn">' + n + '</span>' +
        '<span class="pp-qtext">' + esc(q.question) + '</span><span class="pp-stem-line"></span></div></div>';
    });
    return out;
  }

  function collectImageSrcs(parts) {
    var found = {}, out = [];
    function add(src) {
      if (!src) return;
      src = String(src).trim();
      if (!src || found[src]) return;
      found[src] = 1; out.push(src);
    }
    (parts || []).forEach(function (part) {
      (part.groups || []).forEach(function (g) {
        if (g.imageUrl) add(g.imageUrl);
        var re = /<img[^>]+src=["']([^"']+)["']/gi, m;
        while ((m = re.exec(String(g.contentHtml || '')))) add(m[1]);
      });
    });
    return out;
  }

  function preloadImages(srcs) {
    return Promise.all(srcs.map(function (src) {
      return new Promise(function (resolve) {
        var img = new Image();
        var done = false;
        var fin = function () { if (done) return; done = true; resolve(); };
        img.onload = fin;
        img.onerror = fin;
        setTimeout(fin, 5000);
        img.src = src;
      });
    }));
  }

  function shouldBoxContent(g, ch, hasBlanks) {
    if (!hasBlanks) return false;
    if (/<table/i.test(ch) || /<(?:ul|ol|div)\b/i.test(ch) || /<br/i.test(ch)) return true;
    if ((ch.match(/pp-blank/g) || []).length >= 2) return true;
    return false;
  }

  function renderGroupBlock(g, map, overall) {
    var out = '';
    var nums = (g.questions || []).map(function (q) { return map[String(q.qNumber)]; }).filter(function (n) { return n != null; });
    if (nums.length) {
      var lo = Math.min.apply(null, nums), hi = Math.max.apply(null, nums);
      var sameAsPart = overall && lo === overall.start && hi === overall.end;
      if (!sameAsPart) {
        out += '<div class="pp-grange">' + (lo === hi ? ('Question ' + lo) : ('Questions ' + lo + '–' + hi)) + '</div>';
      }
    }
    var desc = g.description || g.typeDescription || '';
    if (desc) out += '<div class="pp-gdesc">' + desc + '</div>';
    if (g.type === 'map' && nums.length) {
      var qopts = (g.questions && g.questions[0] && g.questions[0].options) || [];
      var lastLetter = qopts.length ? (qopts[qopts.length - 1].optionNum || String.fromCharCode(65 + qopts.length - 1)) : '';
      out += '<div class="pp-gdesc">Write the correct letter' + (lastLetter ? ', A–' + lastLetter + ',' : '') +
        ' next to Questions ' + Math.min.apply(null, nums) + '–' + Math.max.apply(null, nums) + '.</div>';
    }
    var titleHtml = '';
    [g.title, g.title1, g.title2].forEach(function (t) {
      if (t) titleHtml += '<div class="pp-gtitle">' + esc(t) + '</div>';
    });
    if (g.imageUrl) {
      out += '<div class="pp-gcontent pp-gbox pp-fig"><img src="' + esc(g.imageUrl) + '" alt=""></div>';
    }
    var hasContent = !!g.contentHtml && String(g.contentHtml).trim() !== '';
    if (hasContent) {
      var ch = transformContentHtml(g.contentHtml, map);
      var hasBlanks = ch.indexOf('pp-blank') >= 0;
      var hasStems = (g.questions || []).some(function (q) { return q && q.question != null && String(q.question).trim() !== ''; });
      var boxed = shouldBoxContent(g, ch, hasBlanks);
      if (boxed) {
        out += '<div class="pp-gcontent pp-gbox">' + titleHtml + ch + '</div>';
      } else {
        out += titleHtml;
        out += '<div class="pp-gcontent">' + ch + '</div>';
      }
      if (hasBlanks) {
        if (g.type !== 'single-choice') out += renderOptionsBox(g);
        else out += renderChoiceQuestions(g, map);
      } else if (hasStems) {
        out += renderOptionsBox(g);
        out += renderStemBlanks(g, map);
      } else if (g.type !== 'single-choice') {
        out += renderOptionsBox(g);
      }
    } else {
      if (titleHtml) out += titleHtml;
      var qopts = (g.questions && g.questions[0] && g.questions[0].options) || g.options || [];
      var hasOptText = qopts.some(function (o) { return optionText(o) !== ''; });
      var hasStemQ = (g.questions || []).some(function (q) { return q && q.question != null && String(q.question).trim() !== ''; });
      if (g.type === 'map' || (!hasOptText && hasStemQ && qopts.length)) {
        out += renderStemBlanks(g, map);
      } else {
        out += renderChoiceQuestions(g, map);
      }
    }
    return out;
  }

  /* 用离屏容器按 A4 版心宽度量出每个块的真实高度，再按可用高度分页 */
  function measureBlocks(blocks) {
    var holder = document.createElement('div');
    holder.className = 'pp-measure';
    var els = [];
    blocks.forEach(function (b) {
      var el = document.createElement('div');
      el.className = 'pp-blk';
      el.innerHTML = b.html;
      holder.appendChild(el);
      els.push(el);
    });
    document.body.appendChild(holder);
    var heights = els.map(function (el) { return el.offsetHeight; });
    document.body.removeChild(holder);
    return heights;
  }
  function packBlocks(blocks) {
    if (!blocks.length) return [[]];
    var heights = measureBlocks(blocks);
    var CAP = 950; /* 页框内版心可用高度（px）：实测版心约 990px，留约 40px 安全余量 */
    var CAP_CONT = 950;
    var pages = [[]];
    var used = 0;
    blocks.forEach(function (b, i) {
      var h = heights[i];
      var cap = CAP;
      if (used > 0 && used + h > cap) { pages.push([]); used = 0; }
      pages[pages.length - 1].push(b.html);
      used += h;
    });
    return pages;
  }

  function coverInstructions(isL) {
    if (isL) {
      return [
        'Do not open this question paper until you are told to do so.',
        '<b>Write your name and candidate number in the spaces at the top of this page.</b>',
        'Listen to the instructions for each part of the paper carefully.',
        'Answer all the questions.',
        'While you are listening, write your answers on the question paper.',
        'You will have 10 minutes at the end of the test to copy your answers onto the separate answer sheet. Use a pencil.',
        'At the end of the test, hand in this question paper.'
      ];
    }
    return [
      'Do not open this question paper until you are told to do so.',
      '<b>Write your name and candidate number in the spaces at the top of this page.</b>',
      'Read the instructions for each part of the paper carefully.',
      'Answer all the questions.',
      'Write your answers on the answer sheet. Use a pencil.',
      'You must complete the answer sheet within the time limit.',
      'At the end of the test, hand in this question paper and your answer sheet.'
    ];
  }

  function candidateInfo(isL) {
    if (isL) {
      return [
        'There are <b>four</b> parts to the test.',
        'You will hear each part <b>once only</b>.',
        'There are <b>40</b> questions.',
        'Each question carries <b>one mark</b>.',
        'For each part of the test, there will be time for you to look through the questions and time for you to check your answers.'
      ];
    }
    return [
      'There are <b>three</b> passages in the test.',
      'There are <b>40</b> questions.',
      'Each question carries <b>one mark</b>.',
      'You should spend about 20 minutes on each passage.',
      'You are advised to spend no more than 20 minutes on any one passage.'
    ];
  }

  /* 封面：对照正式纸笔试卷封面（考生信息 / IELTS 抬头 / 科目与时长 / 指令 / 考生须知） */
  function buildCoverHtml(paper, slots, total, isL, today) {
    var modeLabel = isL ? 'Listening' : 'Reading';
    var dur = isL ? 'Approximately 30 minutes' : '1 hour';
    var timeText = isL ? "Approximately 30 minutes (plus 10 minutes' transfer time)" : '1 hour';
    var html = '<section class="pp-page pp-cover">';
    html += '<div class="pp-frame">';
    html += '<div class="pp-cov-top">' +
      '<div class="pp-cov-name"><span>Candidate Name</span><i></i></div>' +
      '<div class="pp-cov-cn"><span>Candidate Number</span><span class="pp-cov-cn-box"></span></div>' +
      '</div>';
    html += '<div class="pp-cov-head">' +
      '<div class="pp-cov-intl">INTERNATIONAL ENGLISH LANGUAGE TESTING SYSTEM</div>' +
      '<div class="pp-cov-codes">0380/4<br>0381/4</div>' +
      '</div>';
    html += '<div class="pp-cov-mod"><h1>' + modeLabel + '</h1></div>';
    html += '<div class="pp-cov-mat">' +
      '<div><b>PRACTICE TEST</b><span class="pp-cov-paper-title">' + esc(paper.title) + '</span></div>' +
      '<div class="pp-cov-dur">' + dur + '</div>' +
      '</div>';
    html += '<div class="pp-cov-extra"><span>Additional materials:</span><em>Answer sheet for Listening and Reading</em></div>';
    html += '<div class="pp-cov-time"><b>Time</b><span>' + timeText + '</span></div>';
    html += '<div class="pp-cov-sec"><h3 class="pp-cov-h3">INSTRUCTIONS TO CANDIDATES</h3><div class="pp-cov-lines">' +
      coverInstructions(isL).map(function (li) { return '<p>' + li + '</p>'; }).join('') +
      '</div></div>';
    html += '<div class="pp-cov-sec"><h3 class="pp-cov-h3">INFORMATION FOR CANDIDATES</h3><div class="pp-cov-lines">' +
      candidateInfo(isL).map(function (li) { return '<p>' + li + '</p>'; }).join('') +
      '</div></div>';

    html += '<div class="pp-cov-bottom">';
    if (isL) {
      var audioRows = '';
      slots.forEach(function (sl, i) {
        var url = sl.part.audioUrl || sl.part.exAudioUrl || '';
        if (url) {
          var at = sl.snap.title || sl.part.title || '';
          audioRows += '<div class="pp-audio-row"><b>Part ' + (i + 1) + '</b>' +
            '<span>' + esc(at) + '</span><a href="' + esc(url) + '">打开音频</a></div>';
        }
      });
      if (audioRows) html += '<div class="pp-cov-audio"><h3>PRACTICE AUDIO</h3>' + audioRows + '</div>';
    }
    html += '<div class="pp-cov-brand">' +
      '<div class="pp-brand"><span class="pp-brand-dots"><i></i><i></i><i></i><i></i></span>' +
      '<span><b>9FEN</b><small>九分学长考雅</small></span></div>' +
      '<div class="pp-brand pp-brand--mid"><span class="pp-brand-dots"><i></i><i></i><i></i><i></i></span>' +
      '<span><b>IELTS PRACTICE</b><small>机考练习平台</small></span></div>' +
      '<div class="pp-brand pp-brand--right"><span><b>PRACTICE MATERIALS</b><small>非官方练习卷</small></span></div>' +
      '</div>';
    html += '<div class="pp-cov-copy">© 2026 九分学长考雅机考平台 · 试卷工坊 · 仅供练习使用，非官方考试材料 · 生成于 ' + esc(today) + '</div>';
    html += '</div>';
    html += '</div></section>';
    return html;
  }

  /* 答题卡：对照纸笔雅思 Listening / Reading Answer Sheet（考生信息 / 填涂格 / 色带 / 40 格 / 考官栏） */
  function buildAnswerSheetHtml(paper, total, isL) {
    var boxes = function (n) {
      var s = '';
      for (var i = 0; i < n; i++) s += '<i></i>';
      return '<span class="pp-digitboxes">' + s + '</span>';
    };
    var digitRow = function (from, to) {
      var s = '';
      for (var i = from; i <= to; i++) s += '<span>' + pad2(i) + '</span>';
      return '<span class="pp-ddate-digits">' + s + '</span>';
    };
    var subj = isL ? 'Listening' : 'Reading';
    var band = '';
    for (var b = 0; b < 6; b++) band += '<span>' + subj + '</span>';
    var shadeRows = '';
    for (var r = 0; r < 6; r++) {
      shadeRows += '<div class="pp-sg-row"><span class="tri"></span>';
      for (var d = 0; d <= 9; d++) shadeRows += '<i>' + d + '</i>';
      shadeRows += '</div>';
    }
    var ansRow = function (n) {
      return '<div class="pp-arow"><span class="n">' + n + '</span><span class="box"></span>' +
        '<span class="mk"><span class="mk-top"><b>✓</b><i>' + n + '</i><b>✗</b></span>' +
        '<span class="mk-boxes"><i></i><i></i></span></span></div>';
    };
    var leftRows = '', rightRows = '';
    for (var i = 1; i <= 20; i++) leftRows += ansRow(i);
    for (var j = 21; j <= 40; j++) rightRows += ansRow(j);

    var html = '<section class="pp-page pp-sheet' + (isL ? '' : ' is-reading') + '">';
    html += '<div class="pp-sheet-title">' + subj + ' Answer Sheet</div>';
    html += '<div class="pp-sheet-frame">';
    html += '<span class="pp-otrack pp-otrack--l" aria-hidden="true"></span><span class="pp-otrack pp-otrack--r" aria-hidden="true"></span>';
    html += '<div class="pp-obrands">' +
      '<div class="pp-obrand"><span class="dots"><i></i><i></i><i></i><i></i></span><span><b>9FEN</b><small>九分学长考雅</small></span></div>' +
      '<div class="pp-obrand pp-obrand--mid"><span><b>IELTS PRACTICE</b><small>机考练习平台</small></span></div>' +
      '<div class="pp-obrand pp-obrand--right"><span><b>PRACTICE MATERIALS</b><small>非官方练习答题卡</small></span></div>' +
      '</div>';
    html += '<div class="pp-ostrip">IELTS Listening and Reading Answer Sheet</div>';
    html += '<div class="pp-oms"><div class="pp-oms-left">';
    html += '<div class="pp-ofield"><span class="lbl">Centre number:</span>' + boxes(5) + '</div>';
    html += '<p class="pp-dnote">Pencil must be used to complete this sheet.</p>';
    html += '<div class="pp-dname">Please write your full name in CAPITAL letters on the line below:<span class="ln"></span></div>';
    html += '<div class="pp-ofield"><span class="lbl">Candidate number:</span>' + boxes(6) + '</div>';
    if (isL) {
      html += '<div class="pp-ddate"><div class="dhead">Test date (shade ONE box for the day, ONE box for the month and ONE box for the year):</div>' +
        '<div class="pp-ddate-row"><b>Day:</b>' + digitRow(1, 31) + '</div>' +
        '<div class="pp-ddate-row"><b>Month:</b>' + digitRow(1, 12) + '</div>' +
        '<div class="pp-ddate-row"><b>Year:</b>' + digitRow(21, 30) + '</div>' +
        '</div>';
    } else {
      html += '<div class="pp-ofield"><span class="lbl">First language code (three digits):</span>' + boxes(3) + '</div>';
      html += '<div class="pp-dmodule">Are you: <span>Female <i class="pp-cbox"></i></span><span>Male <i class="pp-cbox"></i></span></div>';
      html += '<div class="pp-dmodule"><b>Module taken (shade one box):</b> <span>Academic <i class="pp-cbox"></i></span><span>General Training <i class="pp-cbox"></i></span></div>';
    }
    html += '</div><div class="pp-oms-right">';
    html += '<div class="pp-shadegrid"><div class="sg-title">Shade one box for each digit of the number above:</div>' + shadeRows + '</div>';
    html += '</div></div>'; /* /pp-oms */

    html += '<div class="pp-oband">' + band + '</div>';
    if (!isL) {
      html += '<div class="pp-omodule"><b>Module taken (shade one box):</b> <span><i class="pp-cbox"></i> Academic</span><span><i class="pp-cbox"></i> General Training</span></div>';
    }
    html += '<div class="pp-ans-cols">' +
      '<div class="pp-ans-col"><div class="pp-ans-colhd"><span></span><span></span><span>Marker use only</span></div>' + leftRows + '</div>' +
      '<div class="pp-ans-col"><div class="pp-ans-colhd"><span></span><span></span><span>Marker use only</span></div>' + rightRows + '</div>' +
      '</div>';
    html += '<div class="pp-oft">' +
      '<div class="pp-oft-box"><small>Marker 2 Initials</small><span></span></div>' +
      '<div class="pp-oft-box"><small>Marker 1 Initials</small><span></span></div>' +
      '<div class="pp-oft-box"><small>Band Score</small><span></span></div>' +
      '<div class="pp-oft-box"><small>' + subj + ' Total</small><span></span></div>' +
      '</div>';
    html += '</div>'; /* /pp-sheet-frame */
    html += '<div class="pp-ocopy"><span>© 2026 九分学长考雅机考平台 · 练习用答题卡（非官方）</span><span>' + esc(paper.title) + '</span></div>';
    html += '</section>';
    return html;
  }

  function paraLetter(idx) {
    if (idx < 26) return String.fromCharCode(65 + idx);
    return String.fromCharCode(65 + Math.floor(idx / 26) - 1) + String.fromCharCode(65 + (idx % 26));
  }

  async function buildPaperPages(paper, exams) {
    var isL = paper.subject !== 'reading';
    var modeLabel = isL ? 'Listening' : 'Reading';
    var slots = (paper.slots || []).map(function (snap, i) {
      var exam = exams[i] || {};
      var part = (exam.parts && exam.parts[0]) || {};
      var qNums = [];
      (part.groups || []).forEach(function (g) {
        (g.questions || []).forEach(function (q) {
          if (q && q.qNumber != null && String(q.qNumber) !== '') {
            var v = String(q.qNumber);
            if (qNums.indexOf(v) < 0) qNums.push(v);
          }
        });
      });
      qNums.sort(function (a, b) { return parseFloat(a) - parseFloat(b); });
      return { snap: snap, part: part, orig: qNums };
    });

    var next = 1;
    slots.forEach(function (sl) {
      sl.map = {};
      sl.start = next;
      sl.orig.forEach(function (o) { sl.map[o] = next++; });
      sl.end = next - 1;
    });
    var total = next - 1;

    /* 等试卷里的图片就绪后再量高，避免分页时把图片算成 0 高 */
    await preloadImages(collectImageSrcs(slots.map(function (sl) { return sl.part; })));

    var html = '';
    var today = fmtDate(Date.now(), true);

    /* ---------- 封面（第 1 页） ---------- */
    html += buildCoverHtml(paper, slots, total, isL, today);

    /* ---------- 试题卷（第 2 页起，与正式试卷一致的页框与页码） ---------- */
    var pageNo = 2;
    slots.forEach(function (sl, si) {
      var blocks = [];
      var partNo = si + 1;
      if (isL) {
        blocks.push({ html: '<div class="pp-part-hd"><h2>PART ' + partNo + '</h2>' +
          (sl.end >= sl.start ? '<span class="pp-part-qr">Questions ' + sl.start + '–' + sl.end + '</span>' : '') + '</div>' });
        if (sl.part.description) blocks.push({ html: '<div class="pp-part-desc">' + esc(String(sl.part.description).replace(/<[^>]+>/g, '')) + '</div>' });
      } else {
        blocks.push({ html: '<div class="pp-part-hd pp-read-hd"><h2>READING PASSAGE ' + partNo + '</h2>' +
          '<p>You should spend about 20 minutes on Questions ' + sl.start + '–' + sl.end +
          ', which are based on Reading Passage ' + partNo + '.</p></div>' });
        var aj = parseJson(sl.part.articleJson) || {};
        if (aj.title) blocks.push({ html: '<div class="pp-passage-title">' + esc(aj.title) + '</div>' });
        var letterIdx = 0;
        (aj.segments || []).forEach(function (seg) {
          var txt = '';
          if (Array.isArray(seg.sentences)) {
            txt = seg.sentences.map(function (s) { return s && s.text ? s.text : ''; }).join(' ');
          } else if (seg.text) {
            txt = seg.text;
          }
          txt = txt.replace(/\s+/g, ' ').trim();
          if (txt) {
            /* 接口原文可能自带 (A)(B)... 段落标号：取原文标号，避免与左侧栏重复显示 */
            var pm = txt.match(/^\(([A-Z])\)\s*/);
            var ownLetter = pm ? pm[1] : null;
            if (pm) txt = txt.slice(pm[0].length);
            blocks.push({ html: '<div class="pp-passage-row"><span class="letter">' + (ownLetter || paraLetter(letterIdx)) + '</span><p>' + esc(txt) + '</p></div>' });
            letterIdx++;
          }
        });
      }
      (sl.part.groups || []).forEach(function (g) {
        var gh = renderGroupBlock(g, sl.map, { start: sl.start, end: sl.end });
        if (gh) blocks.push({ html: gh });
      });

      var chunks = packBlocks(blocks);
      chunks.forEach(function (chunk) {
        html += '<section class="pp-page">';
        html += '<div class="pp-pageno">' + pageNo + '</div>';
        pageNo++;
        html += '<div class="pp-frame">' + chunk.join('') + '</div>';
        html += '</section>';
      });
    });

    /* ---------- 答题卡 ---------- */
    if (total > 0) {
      html += buildAnswerSheetHtml(paper, total, isL);
    }

    /* ---------- 答案（仅登录且接口返回答案时） ---------- */
    var answers = [];
    slots.forEach(function (sl) {
      (sl.part.groups || []).forEach(function (g) {
        (g.questions || []).forEach(function (q) {
          if (q && q.rightAnswer != null && String(q.rightAnswer).trim() !== '') {
            var nn = sl.map[String(q.qNumber)];
            if (nn != null) answers.push({ n: nn, a: String(q.rightAnswer).trim() });
          }
        });
      });
    });
    if (answers.length) {
      answers.sort(function (a, b) { return a.n - b.n; });
      html += '<section class="pp-page pp-key-page"><div class="pp-frame">';
      html += '<h2 class="pp-key-hd">' + modeLabel + ' Answer Key</h2>';
      html += '<p class="pp-key-sub">' + esc(paper.title) + ' · 共 ' + total + ' 题</p>';
      html += '<div class="pp-keygrid">' + answers.map(function (x) {
        return '<div class="pp-keyitem"><b>' + x.n + '</b><span>' + esc(x.a) + '</span></div>';
      }).join('') + '</div>';
      html += '</div></section>';
    }

    return { html: html, total: total };
  }

  function wrapStandalone(paper, pagesHtml) {
    var title = esc(paper.title + ' · IELTS Practice Test');
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + title + '</title>\n<style>\n' + PAPER_CSS +
      '\nhtml,body{margin:0;padding:0;background:#fff}\n' +
      '.pp-doc{display:flex;flex-direction:column;align-items:center;padding:0;margin:0}\n' +
      '.pp-page{box-shadow:none}\n' +
      '@media print{@page{size:A4;margin:0}.pp-doc{display:block}.pp-page{margin:0}}\n' +
      '</style>\n</head>\n<body>\n<div class="pp-doc">\n' + pagesHtml + '\n</div>\n</body>\n</html>\n';
  }

  /* ---------------- 样式与守护 ---------------- */
  function ensurePaperStyle() {
    if (document.getElementById('pro-paper-css')) return;
    var host = document.head || document.documentElement;
    if (!host) return;
    var el = document.createElement('style');
    el.id = 'pro-paper-css';
    el.textContent = PAPER_CSS;
    host.appendChild(el);
  }

  /* 点击侧栏/导航即关闭工坊，避免覆盖层挡住正常浏览 */
  document.addEventListener('click', function (ev) {
    if (!S.open) return;
    var t = ev.target;
    if (!(t instanceof Element)) return;
    if (t.closest('#' + ROOT_ID)) return;
    if (t.closest('.pro-rail-ws')) return;
    if (t.closest('.ielts-rail') || t.closest('.ielts-sb')) closeWorkshop();
  }, false);

  document.addEventListener('keydown', function (ev) {
    if (!S.open) return;
    if (ev.key === 'Escape') {
      if (S.pickerSlot) {
        S.pickerSlot = null;
        render();
      } else {
        closeWorkshop();
      }
    }
  }, false);

  window.addEventListener('resize', function () {
    if (S.open) { positionRoot(); if (S.view === 'export') fitZoom(); }
  });

  window.addEventListener('hashchange', function () {
    if (S.open) closeWorkshop();
  });

  var scheduled = false;
  function bootTick() {
    scheduled = false;
    if (!isPro()) {
      if (S.open) closeWorkshop();
      return;
    }
    ensurePaperStyle();
    ensureEntry();
    syncRail();
    if (S.open) positionRoot();
  }
  function scheduleTick() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(bootTick, 60);
  }

  /* 调试/测试接口（先挂载，保证 document-start 注入异常时守护仍可恢复） */
  window.__IELTS_PRO_WS__ = {
    open: openWorkshop,
    close: closeWorkshop,
    state: S,
    render: render,
    loadCatalog: loadCatalog,
    savePaper: savePaper,
    startExport: startExport
  };

  window.__IELTS_PRO_WS_TICK__ = function () {
    scheduleTick();
  };

  function initWs() {
    try { ensurePaperStyle(); } catch (e) { /* head 尚未就绪，bootTick 会补 */ }
    try {
      if (document.documentElement && !document.documentElement.__proWsMoStarted) {
        document.documentElement.__proWsMoStarted = true;
        var mo = new MutationObserver(function (mutations) {
          /* 类名变化不触发全量扫描（避免频繁），其余插入/删除才检查入口 */
          for (var i = 0; i < mutations.length; i++) {
            var m = mutations[i];
            if (m.type === 'attributes') {
              if (m.attributeName === 'class') { scheduleTick(); }
              continue;
            }
            if (m.addedNodes && m.addedNodes.length) { scheduleTick(); return; }
            if (m.removedNodes && m.removedNodes.length) { scheduleTick(); return; }
          }
        });
        mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      }
    } catch (e) { }
    scheduleTick();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWs);
  } else {
    initWs();
  }
  window.addEventListener('load', function () { initWs(); });
  setTimeout(initWs, 600);
})();