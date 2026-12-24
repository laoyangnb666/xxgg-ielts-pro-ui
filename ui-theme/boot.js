/* 新版界面 · 页面侧脚本（由 injector 通过 CDP 注入，不修改安装目录）
   职责：切换 html.ielts-pro、注入样式、在设置弹层加入口、提供版本切换窗口、标记正确率变化行 */
(function () {
  if (window.__IELTS_PRO_BOOTED__) return;
  window.__IELTS_PRO_BOOTED__ = true;

  var KEY = 'xxgg.ui.pro';
  var KEY_ACC = 'xxgg.ui.pro.acc';
  var CLS = 'ielts-pro';
  var STYLE_ID = 'ielts-pro-theme';

  function readPref() {
    try {
      var v = localStorage.getItem(KEY);
      return v === null ? '1' : v;
    } catch (e) { return '1'; }
  }
  function writePref(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* 忽略 */ }
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var css = window.__PRO_CSS__ || '';
    if (!css) return;
    var el = document.createElement('style');
    el.id = STYLE_ID;
    el.textContent = css;
    (document.head || document.documentElement).appendChild(el);
  }

  function apply(on) {
    var root = document.documentElement;
    if (on) root.classList.add(CLS); else root.classList.remove(CLS);
    ensureStyle();
    updateEntryState();
    if (on) scanAcc(); else clearChanged();
  }

  /* ---------- 正确率变化检测：变化过的行原地保持高亮，直到被看过 ---------- */
  var accMap = (function () {
    try { return JSON.parse(localStorage.getItem(KEY_ACC) || '{}') || {}; } catch (e) { return {}; }
  })();
  var saveTimer = null;

  function saveAcc() {
    if (saveTimer) return;
    saveTimer = setTimeout(function () {
      saveTimer = null;
      try {
        var keys = Object.keys(accMap);
        if (keys.length > 3000) {
          keys.slice(0, keys.length - 3000).forEach(function (k) { delete accMap[k]; });
        }
        localStorage.setItem(KEY_ACC, JSON.stringify(accMap));
      } catch (e) { /* 忽略 */ }
    }, 1200);
  }

  function rowKey(card) {
    var en = card.querySelector('.ielts-card-en');
    var zh = card.querySelector('.ielts-card-zh-inline');
    if (!en) return null;
    return (en.textContent || '').trim() + '|' + ((zh && zh.textContent) || '').trim();
  }

  function scanAcc() {
    if (!document.documentElement.classList.contains(CLS)) return;
    var cards = document.querySelectorAll('.ielts-card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var key = rowKey(card);
      if (!key) continue;
      var num = card.querySelector('.ielts-acc-mine .ielts-acc-num');
      if (!num) continue;
      var val = (num.textContent || '').trim();
      if (!val || val === '—') continue;
      if (Object.prototype.hasOwnProperty.call(accMap, key)) {
        if (accMap[key] !== val) {
          card.classList.add('pro-changed');
          bindSeen(card);
        }
      }
      accMap[key] = val;
    }
    saveAcc();
  }

  function bindSeen(card) {
    if (card.__proSeenBound) return;
    card.__proSeenBound = true;
    var clear = function () { card.classList.remove('pro-changed'); };
    card.addEventListener('pointerenter', clear, { once: true });
    card.addEventListener('focusin', clear, { once: true });
  }

  function clearChanged() {
    var marked = document.querySelectorAll('.ielts-card.pro-changed');
    for (var i = 0; i < marked.length; i++) marked[i].classList.remove('pro-changed');
  }

  /* ---------- 设置弹层入口 ---------- */
  function updateEntryState() {
    var entry = document.querySelector('.pro-ui-entry-state');
    if (entry) entry.textContent = document.documentElement.classList.contains(CLS) ? '新版' : '原厂';
  }

  function ensureEntry() {
    var pop = document.querySelector('.ielts-rail-pop');
    if (!pop || pop.querySelector('.pro-ui-entry')) return;
    var anchor = pop.querySelector('.ielts-rail-pop-theme') || pop.firstElementChild;

    var sep = document.createElement('div');
    sep.className = 'ielts-sb-acct-pop-sep';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ielts-sb-acct-pop-item pro-ui-entry';
    btn.setAttribute('role', 'menuitem');
    btn.innerHTML =
      '<span class="ico" aria-hidden="true">' +
      '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="1.8" y="2.8" width="12.4" height="10.4" rx="1.6"></rect><path d="M1.8 6.2h12.4"></path></svg>' +
      '</span><span class="label">界面版本</span><span class="pro-ui-entry-state"></span>';
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      openModal();
    });

    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(sep, anchor.nextSibling);
      anchor.parentNode.insertBefore(btn, sep.nextSibling);
    } else {
      pop.appendChild(btn);
    }
    updateEntryState();
  }

  /* ---------- 版本切换窗口 ---------- */
  function closeModal() {
    var bd = document.querySelector('.pro-modal-backdrop');
    if (bd && bd.parentNode) bd.parentNode.removeChild(bd);
    document.removeEventListener('keydown', onKey, true);
  }
  function onKey(ev) { if (ev.key === 'Escape') closeModal(); }

  function openModal() {
    closeModal();
    var on = document.documentElement.classList.contains(CLS);

    var bd = document.createElement('div');
    bd.className = 'pro-modal-backdrop';
    bd.addEventListener('click', function (ev) { if (ev.target === bd) closeModal(); });

    var modal = document.createElement('div');
    modal.className = 'pro-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', '界面版本');
    modal.innerHTML =
      '<div class="pro-modal-hd"><h2>界面版本</h2>' +
      '<button type="button" class="pro-modal-close" aria-label="关闭">×</button></div>' +
      '<div class="pro-modal-bd">' +
      '<p>两套界面随时切换，题库数据与做题记录不受影响。</p>' +
      '<button type="button" class="pro-opt" data-v="1"><span class="pro-opt-dot"></span>' +
      '<span class="pro-opt-text"><b>新版</b><span>登机屏式题目榜：行按序排位，我的 / 平均分段标注，正确率变化过的行原地保持高亮。</span></span></button>' +
      '<button type="button" class="pro-opt" data-v="0"><span class="pro-opt-dot"></span>' +
      '<span class="pro-opt-text"><b>原厂</b><span>应用自带的界面与主题色，保持官方原样。</span></span></button>' +
      '</div>' +
      '<div class="pro-modal-ft">新版由启动器注入生效；直接从桌面图标打开应用时显示原厂界面。</div>';

    bd.appendChild(modal);
    document.body.appendChild(bd);

    var opts = modal.querySelectorAll('.pro-opt');
    for (var i = 0; i < opts.length; i++) {
      (function (opt) {
        var v = opt.getAttribute('data-v');
        if ((v === '1') === on) opt.classList.add('is-on');
        opt.addEventListener('click', function () {
          writePref(v);
          apply(v === '1');
          closeModal();
        });
      })(opts[i]);
    }
    modal.querySelector('.pro-modal-close').addEventListener('click', closeModal);
    document.addEventListener('keydown', onKey, true);
  }

  /* ---------- 启动与守护（document-start 阶段文档可能尚未就绪，必须容错） ---------- */
  window.__IELTS_PRO__ = {
    apply: apply,
    openModal: openModal,
    scan: scanAcc,
    isOn: function () { return document.documentElement && document.documentElement.classList.contains(CLS); }
  };

  function bootApply() {
    try {
      apply(readPref() === '1');
      ensureEntry();
    } catch (e) { /* 文档尚未就绪，稍后再试 */ }
  }
  function startObserver() {
    if (!document.documentElement) return;
    if (document.documentElement.__proMoStarted) return;
    document.documentElement.__proMoStarted = true;
    var mo = new MutationObserver(function () {
      ensureEntry();
      if (document.documentElement.classList.contains(CLS)) scanAcc();
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { bootApply(); startObserver(); });
  } else {
    bootApply();
    startObserver();
  }
  window.addEventListener('load', function () { setTimeout(bootApply, 60); });
  setTimeout(bootApply, 300);
  setTimeout(bootApply, 800);
})();
