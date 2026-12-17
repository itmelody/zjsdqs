/* =========================================================================
   原型标注系统 · 核心逻辑
   ========================================================================= */
/* global PANNO_SEED, PANNO_EXPORT */
(function () {
'use strict';

/* ---------------- 基础工具 ---------------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
let _uid = 0;
const uid = (p) => (p || 'e') + '_' + Date.now().toString(36) + (_uid++).toString(36);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function debounce(fn, ms) { let t; return function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(() => fn.apply(c, a), ms); }; }
function pad2(n) { return String(n).padStart(2, '0'); }
function todayStr() { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function nowTimeStr() { const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
const CIRCLE_NOS = ['①','②','③','④','⑤','⑥','⑦','⑧','⑨','⑩','⑪','⑫','⑬','⑭','⑮','⑯','⑰','⑱','⑲','⑳'];

const TYPE_NAMES = {
  banner: '横幅', note: '规则便签', linkcard: '联动卡', text: '文字',
  image: '图片', halo: '圈选框', rect: '矩形', arrow: '箭头'
};

/* ---------------- 全局状态 ---------------- */
const S = {
  data: null,
  currentPageId: null,
  mode: 'edit',
  tool: 'select',
  zoom: 0.45,
  sel: [],
  editingText: false,
  undo: {}, redo: {},
  search: ''
};

/* ---------------- 资产存储（IndexedDB，失败时 localStorage 兜底） ---------------- */
const LS_ASSETS_KEY = 'panno.assets';
const Assets = {
  mem: new Map(),
  dbp: null,
  opening: null,
  open() {
    if (this.opening) return this.opening;
    this.opening = new Promise((resolve) => {
      try {
        const req = indexedDB.open('panno-assets', 1);
        req.onupgradeneeded = (e) => { e.target.result.createObjectStore('assets'); };
        req.onsuccess = (e) => { this.dbp = e.target.result; resolve(true); };
        req.onerror = () => resolve(false);
      } catch (err) { resolve(false); }
    });
    return this.opening;
  },
  _lsAll() {
    try { return JSON.parse(localStorage.getItem(LS_ASSETS_KEY) || '{}'); } catch (err) { return {}; }
  },
  _lsPut(id, dataUrl) {
    try {
      const all = this._lsAll();
      all[id] = dataUrl;
      localStorage.setItem(LS_ASSETS_KEY, JSON.stringify(all));
      return true;
    } catch (err) { return false; }
  },
  async put(id, dataUrl) {
    this.mem.set(id, dataUrl);
    if (!this.dbp) await this.open();
    if (this.dbp) {
      const ok = await new Promise((resolve) => {
        try {
          const tx = this.dbp.transaction('assets', 'readwrite');
          tx.objectStore('assets').put(dataUrl, id);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (err) { resolve(false); }
      });
      if (ok) return true;
    }
    return this._lsPut(id, dataUrl);
  },
  async get(id) {
    if (this.mem.has(id)) return this.mem.get(id);
    if (!this.dbp) await this.open();
    if (this.dbp) {
      const v = await new Promise((resolve) => {
        try {
          const tx = this.dbp.transaction('assets', 'readonly');
          const rq = tx.objectStore('assets').get(id);
          rq.onsuccess = () => resolve(rq.result || null);
          rq.onerror = () => resolve(null);
        } catch (err) { resolve(null); }
      });
      if (v) { this.mem.set(id, v); return v; }
    }
    const all = this._lsAll();
    if (all[id]) { this.mem.set(id, all[id]); return all[id]; }
    return null;
  },
  clearLS() {
    try { localStorage.removeItem(LS_ASSETS_KEY); } catch (err) { /* ignore */ }
  }
};

/* ---------------- 数据加载 / 保存 ---------------- */
const LS_KEY = 'panno.v1';

function loadData() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.v === 1 && Array.isArray(d.tree) && d.pages && Object.keys(d.pages).length) return d;
    }
  } catch (err) { /* ignore */ }
  return window.PANNO_SEED();
}

let saveTimer = null;
function saveSoon() {
  setSaveState('saving');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 450);
}
function saveNow() {
  try {
    S.data.savedAt = Date.now();
    localStorage.setItem(LS_KEY, JSON.stringify(S.data));
    setSaveState('saved');
  } catch (err) {
    setSaveState('error');
    toast('保存失败：本地存储空间不足，建议导出备份后精简图片');
  }
}
function setSaveState(state) {
  const dot = $('#saveDot'), txt = $('#saveText');
  if (!dot) return;
  dot.className = 'dot' + (state === 'saved' ? ' saved' : state === 'saving' ? ' saving' : '');
  txt.textContent = state === 'saved' ? ('已保存 ' + nowTimeStr()) : state === 'saving' ? '保存中…' : '保存异常';
}

/* ---------------- Toast ---------------- */
function toast(msg) {
  let root = $('#toastRoot');
  if (!root) { root = document.createElement('div'); root.id = 'toastRoot'; document.body.appendChild(root); }
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; setTimeout(() => el.remove(), 260); }, 2000);
}

/* ---------------- 数据查询工具 ---------------- */
function getPage(id) { return id ? S.data.pages[id] : null; }
function curPage() { return getPage(S.currentPageId); }
function getEl(eid) { const p = curPage(); return p ? p.elements.find(e => e.id === eid) : null; }

function walkTree(nodes, fn, parent) {
  for (const n of nodes) {
    if (fn(n, parent) === false) return false;
    if (n.type === 'folder' && n.children) {
      if (walkTree(n.children, fn, n) === false) return false;
    }
  }
  return true;
}
function findNode(id, nodes) {
  nodes = nodes || S.data.tree; let found = null;
  walkTree(nodes, (n) => { if (n.id === id) { found = n; return false; } });
  return found;
}
function findParentArray(nodeId, nodes) {
  nodes = nodes || S.data.tree;
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === nodeId) return { arr: nodes, index: i };
    if (nodes[i].type === 'folder' && nodes[i].children) {
      const r = findParentArray(nodeId, nodes[i].children);
      if (r) return r;
    }
  }
  return null;
}
function countPages(node) {
  if (node.type === 'page') return 1;
  return (node.children || []).reduce((s, c) => s + countPages(c), 0);
}
function totalPages(nodes) { return (nodes || S.data.tree).reduce((s, n) => s + countPages(n), 0); }
function firstPageId(nodes) {
  nodes = nodes || S.data.tree;
  for (const n of nodes) {
    if (n.type === 'page') return n.pageId;
    const r = firstPageId(n.children || []);
    if (r) return r;
  }
  return null;
}
function findPageTrail(pageId) {
  const trail = [];
  let hit = false;
  (function rec(nodes, path) {
    for (const n of nodes) {
      if (hit) return;
      if (n.type === 'page') {
        if (n.pageId === pageId) { trail.push(...path, n); hit = true; return; }
      } else {
        rec(n.children || [], path.concat(n));
        if (hit) return;
      }
    }
  })(S.data.tree, []);
  return trail;
}
function nodeOpen(node) { return node.open !== false; }
function setNodeOpen(id, open) { const n = findNode(id); if (n) { n.open = open; } }

/* ---------------- 目录树渲染 ---------------- */
function renderTree() {
  const root = $('#tree');
  const q = S.search.trim().toLowerCase();
  root.innerHTML = '';

  function pageMatch(node) {
    const p = getPage(node.pageId);
    return p && p.title.toLowerCase().includes(q);
  }
  function filterNodes(nodes) {
    const out = [];
    for (const n of nodes) {
      if (n.type === 'page') {
        if (!q || pageMatch(n)) out.push(n);
      } else {
        const kids = filterNodes(n.children || []);
        const selfHit = q && n.name.toLowerCase().includes(q);
        if (!q || selfHit || kids.length) {
          out.push(Object.assign({}, n, {
            children: selfHit ? (n.children || []) : kids,
            open: q ? true : n.open
          }));
        }
      }
    }
    return out;
  }

  const shown = q ? filterNodes(S.data.tree) : S.data.tree;
  let pageCount = 0;
  const countShown = (nodes) => nodes.forEach(n => { if (n.type === 'page') pageCount++; else countShown(n.children || []); });
  countShown(shown);

  const activeId = S.currentPageId;

  function build(nodes, depth, parentUl) {
    for (const n of nodes) {
      const li = document.createElement('li');
      li.className = 'node';
      li.dataset.id = n.id;
      if (n.type === 'page') li.dataset.pageId = n.pageId;

      const row = document.createElement('div');
      row.className = 'row';
      row.dataset.id = n.id;
      row.dataset.type = n.type;
      row.draggable = true;
      row.style.paddingLeft = (6 + depth * 14) + 'px';
      if (n.type === 'page' && n.pageId === activeId) row.classList.add('active');

      const isOpen = n.type === 'folder' && nodeOpen(n);
      const caret = document.createElement('span');
      caret.className = 'caret' + (n.type === 'page' ? ' leaf' : (isOpen ? '' : ' closed'));
      caret.innerHTML = '<svg viewBox="0 0 12 12" width="10" height="10"><path d="M3 2.5 8 6l-5 3.5z" fill="currentColor"/></svg>';
      row.appendChild(caret);

      const ico = document.createElement('span');
      ico.className = 'node-ico';
      if (n.type === 'folder') {
        ico.innerHTML = '<svg viewBox="0 0 16 16" width="15" height="15"><path d="M2 4.2c0-.7.5-1.2 1.2-1.2h3l1.4 1.6h5.2c.7 0 1.2.5 1.2 1.2v6.4c0 .7-.5 1.2-1.2 1.2H3.2c-.7 0-1.2-.5-1.2-1.2V4.2z" fill="currentColor" opacity=".85"/></svg>';
      } else {
        ico.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M4 1.8h5.2L13 5.6v8.6H4V1.8z" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linejoin="round"/><path d="M9 2v3.8h3.8" stroke="currentColor" stroke-width="1.2" fill="none"/></svg>';
      }
      row.appendChild(ico);

      const name = document.createElement('span');
      name.className = 'name';
      name.textContent = n.type === 'page' ? ((getPage(n.pageId) && getPage(n.pageId).title) || '未命名页面') : n.name;
      const pg = n.type === 'page' ? getPage(n.pageId) : null;
      if (pg && pg.remark) name.title = pg.remark;
      row.appendChild(name);

      if (n.type === 'folder') {
        const cnt = document.createElement('span');
        cnt.className = 'count';
        cnt.textContent = countPages(n);
        row.appendChild(cnt);
      }

      const acts = document.createElement('span');
      acts.className = 'row-actions';
      acts.innerHTML =
        (n.type === 'folder' ? '<button class="mini-btn" data-act="add" title="新增子项"><svg viewBox="0 0 14 14" width="12" height="12"><path d="M7 2.5v9M2.5 7h9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>' : '') +
        '<button class="mini-btn" data-act="rename" title="重命名"><svg viewBox="0 0 14 14" width="12" height="12"><path d="m8.8 2.6 2.6 2.6-6.2 6.2-2.9.3.3-2.9 6.2-6.2z" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linejoin="round"/></svg></button>' +
        '<button class="mini-btn del" data-act="del" title="删除"><svg viewBox="0 0 14 14" width="12" height="12"><path d="M2.5 3.8h9M5.6 3.4V2.2h2.8v1.2M3.8 3.8l.5 8h5.4l.5-8" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
      row.appendChild(acts);

      li.appendChild(row);

      if (n.type === 'folder') {
        const ul = document.createElement('ul');
        if (!isOpen) ul.style.display = 'none';
        build(n.children || [], depth + 1, ul);
        li.appendChild(ul);
      }
      parentUl.appendChild(li);
    }
  }

  build(shown, 0, root);
  $('#statCount').textContent = pageCount;
  $('#statLabel').textContent = q ? '命中' : '全部';
  $('#treeEmpty').hidden = pageCount > 0 || !q;
  renderCrumbs();
}

function renderCrumbs() {
  const box = $('#crumbs');
  if (!S.currentPageId) { box.innerHTML = '<span class="c-cur">原型标注系统</span>'; return; }
  const trail = findPageTrail(S.currentPageId);
  if (!trail.length) { box.innerHTML = ''; return; }
  const parents = trail.slice(0, -1);
  if (!parents.length) { box.innerHTML = '<span>原型标注系统</span>'; return; }
  const parts = [];
  parents.forEach((n, i) => {
    const label = n.type === 'folder' ? n.name : ((getPage(n.pageId) || {}).title || '');
    parts.push('<span title="' + esc(label) + '">' + esc(label) + '</span>');
    parts.push('<span class="c-sep">/</span>');
  });
  box.innerHTML = parts.join('');
}

/* ---------------- 顶栏渲染 ---------------- */
const PRIORITY_CLASS = { '高': 'p-high', '中': 'p-mid', '低': 'p-low' };
const STATUS_CLASS = { '交付': 's-delivered', '进行中': 's-doing', '草稿': 's-draft' };

function renderTopbar() {
  const p = curPage();
  $('#topTitleWrap').hidden = !p;
  $('#topActions').hidden = !p;
  if (!p) { renderCrumbs(); return; }
  const ti = $('#pageTitleInput');
  if (document.activeElement !== ti) ti.value = p.title;
  const bp = $('#badgePriority'), bs = $('#badgeStatus'), bd = $('#badgeDate');
  bp.textContent = '优先级 ' + p.priority;
  bp.className = 'badge-btn ' + (PRIORITY_CLASS[p.priority] || '');
  bs.textContent = p.status;
  bs.className = 'badge-btn ' + (STATUS_CLASS[p.status] || '');
  bd.textContent = p.date;
  renderCrumbs();
}

/* ---------------- 画布与缩放 ---------------- */
function applyZoom() {
  const stage = $('#canvasStage'), wrap = $('#stageWrap');
  const p = curPage();
  if (!p) { stage.style.display = 'none'; return; }
  stage.style.display = '';
  stage.style.width = p.board.w + 'px';
  stage.style.height = p.board.h + 'px';
  stage.style.background = p.board.bg || '#fff';
  stage.style.transform = 'scale(' + S.zoom + ')';
  wrap.style.width = (p.board.w * S.zoom) + 'px';
  wrap.style.height = (p.board.h * S.zoom) + 'px';
  const vp = $('#canvasViewport');
  if (S.mode === 'preview') {
    const free = vp.clientHeight - p.board.h * S.zoom;
    wrap.style.marginTop = (free > 80 ? Math.round(free / 2) : 34) + 'px';
  } else {
    wrap.style.marginTop = '34px';
  }
  $('#zoomVal').textContent = Math.round(S.zoom * 100) + '%';
}

function fitZoom() {
  const vp = $('#canvasViewport');
  const p = curPage();
  if (!p) return;
  S.zoom = Math.max(0.08, Math.min(1.2, (vp.clientWidth - 56) / p.board.w));
  S.fitZoomValue = S.zoom;
  applyZoom();
}
function setZoom(z) {
  S.zoom = Math.max(0.08, Math.min(2.5, z));
  applyZoom();
}
function stagePoint(e) {
  const r = $('#canvasStage').getBoundingClientRect();
  return { x: (e.clientX - r.left) / S.zoom, y: (e.clientY - r.top) / S.zoom };
}

function viewportCenterPoint() {
  const p = curPage();
  const vp = $('#canvasViewport');
  const vpRect = vp.getBoundingClientRect();
  const stageRect = $('#canvasStage').getBoundingClientRect();
  let x = (vpRect.left + vp.clientWidth / 2 - stageRect.left) / S.zoom;
  let y = (vpRect.top + vp.clientHeight / 2 - stageRect.top) / S.zoom;
  x = Math.max(120, Math.min((p ? p.board.w : 2850) - 120, x));
  y = Math.max(120, Math.min((p ? p.board.h : 800) - 80, y));
  return { x, y };
}

/* ---------------- 元素渲染 ---------------- */
const HANDLE_DIRS = {
  nw: [0, 0], n: [0.5, 0], ne: [1, 0], w: [0, 0.5], e: [1, 0.5], sw: [0, 1], s: [0.5, 1], se: [1, 1]
};
const AUTO_HEIGHT_TYPES = ['note', 'linkcard', 'text'];

function renderElements() {
  const p = curPage();
  const layer = $('#elLayer');
  layer.innerHTML = '';
  if (!p) return;

  p.elements.forEach((el, idx) => {
    if (el.type === 'arrow') return;
    const div = document.createElement('div');
    div.className = 'el el-' + el.type;
    div.dataset.eid = el.id;
    div.style.left = el.x + 'px';
    div.style.top = el.y + 'px';
    div.style.width = el.w + 'px';
    if (el.h != null && !AUTO_HEIGHT_TYPES.includes(el.type)) div.style.height = el.h + 'px';
    div.style.zIndex = idx + 1;

    if (el.type === 'banner') {
      div.innerHTML = '<div class="b-title">' + esc(el.title) + '</div><div class="b-meta">' + esc(el.meta) + '</div>';
    } else if (el.type === 'note') {
      div.innerHTML = '<span class="nk ' + esc(el.tagColor || 'blue') + '">' + esc(el.tag) + '</span><span class="note-text">' + esc(el.text) + '</span>';
    } else if (el.type === 'linkcard') {
      div.innerHTML = '<div class="lk-tit"><span class="lk-no">' + esc(el.no) + '</span><span class="lk-title-txt">' + esc(el.title) + '</span></div><div class="lk-rule">' + esc(el.text) + '</div>';
    } else if (el.type === 'text') {
      div.style.fontSize = (el.fontSize || 16) + 'px';
      div.style.color = el.color || '#1c2430';
      div.style.fontWeight = el.bold ? '700' : '400';
      div.style.textAlign = el.align || 'left';
      div.style.lineHeight = '1.6';
      div.textContent = el.text || '';
    } else if (el.type === 'image') {
      if (el.frame !== false) div.classList.add('framed');
      const ph = (!el.assetId && !el.src);
      if (ph) {
        div.innerHTML = '<div class="img-placeholder"><span class="ph-main">双击上传系统页面截图</span><span class="ph-sub">支持 PNG / JPG，上传后可拖动、缩放</span></div>';
      } else {
        const img = document.createElement('img');
        img.draggable = false;
        img.alt = '';
        if (el.src) img.src = el.src;
        else {
          Assets.get(el.assetId).then((url) => {
            if (url) img.src = url;
          });
        }
        div.appendChild(img);
      }
    } else if (el.type === 'halo') {
      if (el.filled) div.classList.add('filled');
    } else if (el.type === 'rect') {
      div.style.background = el.fill || 'transparent';
      div.style.border = (el.strokeWidth || 2) + 'px solid ' + (el.stroke || '#1677ff');
      div.style.borderRadius = (el.radius != null ? el.radius : 8) + 'px';
    }
    layer.appendChild(div);
  });

  renderArrows();
  renderSel();
}

function arrowPath(el) {
  const mx = (el.x1 + el.x2) / 2;
  return 'M ' + el.x1 + ' ' + el.y1 + ' C ' + mx + ' ' + el.y1 + ', ' + mx + ' ' + el.y2 + ', ' + el.x2 + ' ' + el.y2;
}

function renderArrows() {
  const p = curPage();
  const svg = $('#arrowLayer');
  svg.innerHTML = '';
  if (!p) return;
  svg.setAttribute('width', p.board.w);
  svg.setAttribute('height', p.board.h);
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  defs.innerHTML = '<marker id="arHead" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0, 9 3.5, 0 7" fill="#ff7a00"/></marker>';
  svg.appendChild(defs);

  p.elements.forEach((el, idx) => {
    if (el.type !== 'arrow') return;
    const d = arrowPath(el);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', d);
    line.setAttribute('stroke', '#ff7a00');
    line.setAttribute('stroke-width', '2.4');
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke-linejoin', 'round');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('marker-end', 'url(#arHead)');
    line.dataset.eid = el.id;
    line.style.pointerEvents = 'none';
    svg.appendChild(line);

    const hit = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    hit.setAttribute('d', d);
    hit.setAttribute('stroke', 'rgba(0,0,0,0)');
    hit.setAttribute('stroke-width', '14');
    hit.setAttribute('fill', 'none');
    hit.dataset.eid = el.id;
    hit.setAttribute('class', 'arrow-hit');
    hit.style.pointerEvents = 'visibleStroke';
    hit.style.cursor = 'move';
    svg.appendChild(hit);
  });
}

/* ---------------- 选择框渲染 ---------------- */
function renderSel() {
  const layer = $('#selLayer');
  layer.innerHTML = '';
  const p = curPage();
  if (!p || S.mode === 'preview') return;
  const z = S.zoom;
  S.sel.forEach((eid) => {
    const el = getEl(eid);
    if (!el) return;

    if (el.type === 'arrow') {
      [[el.x1, el.y1], [el.x2, el.y2]].forEach((pt, i) => {
        const h = document.createElement('div');
        h.className = 'arrow-handle';
        h.dataset.eid = eid;
        h.dataset.end = i === 0 ? 'a' : 'b';
        h.style.left = pt[0] + 'px';
        h.style.top = pt[1] + 'px';
        h.style.transform = 'translate(-50%,-50%) scale(' + (1 / z) + ')';
        layer.appendChild(h);
      });
      return;
    }

    const div = $('#elLayer').querySelector('[data-eid="' + eid + '"]');
    if (!div) return;
    const box = { x: div.offsetLeft, y: div.offsetTop, w: div.offsetWidth, h: div.offsetHeight };

    const sb = document.createElement('div');
    sb.className = 'sel-box';
    sb.style.left = box.x + 'px';
    sb.style.top = box.y + 'px';
    sb.style.width = box.w + 'px';
    sb.style.height = box.h + 'px';

    const onlyW = AUTO_HEIGHT_TYPES.includes(el.type) || el.type === 'banner';
    const dirs = onlyW ? ['w', 'e'] : ['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se'];
    dirs.forEach((dir) => {
      const hp = document.createElement('div');
      hp.className = 'handle h-' + dir;
      hp.dataset.eid = eid;
      hp.dataset.dir = dir;
      hp.style.left = (HANDLE_DIRS[dir][0] * 100) + '%';
      hp.style.top = (HANDLE_DIRS[dir][1] * 100) + '%';
      hp.style.margin = '0';
      hp.style.transform = 'translate(-50%,-50%) scale(' + (1 / z) + ')';
      sb.appendChild(hp);
    });
    layer.appendChild(sb);
  });
}

/* ---------------- 打开页面 ---------------- */
function openPage(pageId, opts) {
  opts = opts || {};
  if (!S.data.pages[pageId]) return;
  if (S.currentPageId && S.currentPageId !== pageId) saveNow();
  S.currentPageId = pageId;
  S.sel = [];
  S.mode = S.mode === 'preview' ? 'preview' : 'edit';
  try { localStorage.setItem('panno.last', pageId); } catch (err) { /* ignore */ }
  if (!S.undo[pageId]) { S.undo[pageId] = []; S.redo[pageId] = []; }
  renderTree();
  renderTopbar();
  renderEditor();
  if (opts.fit !== false) fitZoom();
  const vp = $('#canvasViewport');
  vp.scrollTop = 0;
  const wrap = $('#stageWrap');
  wrap.style.marginTop = '34px';
}

function renderEditor() {
  const p = curPage();
  const area = $('#editorArea');
  const empty = $('#emptyState');
  if (!p) {
    $('#stageWrap').style.display = 'none';
    empty.hidden = false;
    $('#inspector').style.display = '';
    renderInspector();
    return;
  }
  $('#stageWrap').style.display = '';
  empty.hidden = true;
  area.classList.toggle('preview-mode', S.mode === 'preview');
  applyZoom();
  renderElements();
  renderInspector();
  $('#statusInfo').textContent = p.elements.filter(e => e.type !== 'arrow').length + ' 个元素 · 画板 ' + p.board.w + ' × ' + p.board.h;
}

/* ---------------- 页面属性 & 元素属性面板 ---------------- */
function renderInspector() {
  const head = $('#inspHead'), body = $('#inspBody');
  const p = curPage();
  if (!p) {
    head.textContent = '属性';
    body.innerHTML = '<div class="insp-empty">未打开页面<br>选择左侧目录中的页面开始编辑</div>';
    return;
  }
  if (S.mode === 'preview') {
    head.textContent = '预览';
    body.innerHTML = '<div class="mode-note">当前为预览模式，仅查看页面效果。<br>切换到「编辑」后可修改元素与文字。</div>';
    return;
  }

  if (S.sel.length === 1) {
    const el = getEl(S.sel[0]);
    if (!el) { S.sel = []; return renderInspector(); }
    head.textContent = TYPE_NAMES[el.type] || '元素';
    body.innerHTML = buildElInspector(el);
    bindElInspector(el);
    return;
  }
  if (S.sel.length > 1) {
    head.textContent = '批量操作';
    body.innerHTML = '<div class="insp-group"><div class="insp-hint">已选中 ' + S.sel.length + ' 个元素</div></div>' +
      '<div class="btn-row"><button class="btn block" data-bind="dup">复制</button><button class="btn danger block" data-bind="del">删除</button></div>';
    body.querySelector('[data-bind="dup"]').onclick = () => duplicateSel();
    body.querySelector('[data-bind="del"]').onclick = () => deleteSel();
    return;
  }

  head.textContent = '页面属性';
  body.innerHTML = buildPageInspector(p);
  bindPageInspector(p);
}

function buildPageInspector(p) {
  const layers = p.elements.map((el, i) => {
    const short = (s, n) => (s || '').replace(/\s+/g, '').slice(0, n || 9);
    const label = el.type === 'note' ? ('便签 · ' + (el.tag || '') + ' · ' + short(el.text))
      : el.type === 'linkcard' ? ('联动卡 · ' + (el.no || '') + ' ' + short(el.title))
      : el.type === 'banner' ? ('横幅 · ' + short(el.title, 10))
      : el.type === 'text' ? ('文字 · ' + short(el.text))
      : el.type === 'image' ? '图片'
      : el.type === 'halo' ? '圈选框'
      : el.type === 'rect' ? '矩形'
      : '箭头';
    return '<div class="layer-item" data-eid="' + el.id + '"><span class="ly-type">' + (i + 1) + '</span><span class="ly-name">' + esc(label) + '</span></div>';
  }).join('');

  return '' +
    '<div class="insp-group"><div class="insp-group-title">基本信息</div>' +
    '<div class="insp-row"><label>标题</label><div class="fld"><input type="text" data-p="title" value="' + esc(p.title) + '"></div></div>' +
    '<div class="insp-row"><label>备注</label><div class="fld"><textarea data-p="remark" rows="2" placeholder="页面备注（显示在目录悬浮提示）">' + esc(p.remark || '') + '</textarea></div></div>' +
    '<div class="insp-row"><label>日期</label><div class="fld"><input type="text" data-p="date" value="' + esc(p.date) + '"></div></div>' +
    '<div class="insp-row"><label>优先级</label><div class="fld"><select data-p="priority"><option' + (p.priority === '高' ? ' selected' : '') + '>高</option><option' + (p.priority === '中' ? ' selected' : '') + '>中</option><option' + (p.priority === '低' ? ' selected' : '') + '>低</option></select></div></div>' +
    '<div class="insp-row"><label>状态</label><div class="fld"><select data-p="status"><option' + (p.status === '交付' ? ' selected' : '') + '>交付</option><option' + (p.status === '进行中' ? ' selected' : '') + '>进行中</option><option' + (p.status === '草稿' ? ' selected' : '') + '>草稿</option></select></div></div>' +
    '</div>' +
    '<div class="insp-group"><div class="insp-group-title">画板</div>' +
    '<div class="insp-row"><label>宽度</label><div class="fld"><input type="number" data-p="bw" value="' + p.board.w + '"></div><label>高度</label><div class="fld"><input type="number" data-p="bh" value="' + p.board.h + '"></div></div>' +
    '<div class="btn-row" style="margin-top:2px"><button class="btn block" data-p-act="tighten">按内容收紧高度</button></div>' +
    '</div>' +
    '<div class="insp-group"><div class="insp-group-title">图层（点击选中）</div><div class="layer-list">' + (layers || '<div class="insp-hint">暂无元素</div>') + '</div></div>' +
    '<div class="insp-hint">提示：单击选中元素，拖动移动，拖角缩放；双击文字类元素直接编辑文字。</div>';
}

function bindPageInspector(p) {
  const body = $('#inspBody');
  const bindField = (sel, key, transform, after) => {
    const f = body.querySelector(sel);
    if (!f) return;
    f.addEventListener('change', () => {
      let v = f.value;
      if (transform) v = transform(v);
      p[key] = v;
      saveSoon();
      renderTopbar();
      if (after) after();
    });
  };
  bindField('[data-p="title"]', 'title', null, () => { renderTree(); });
  bindField('[data-p="remark"]', 'remark', null, () => { renderTree(); });
  bindField('[data-p="date"]', 'date', null, renderTopbar);
  bindField('[data-p="priority"]', 'priority', null, renderTopbar);
  bindField('[data-p="status"]', 'status', null, renderTopbar);
  const bw = body.querySelector('[data-p="bw"]');
  if (bw) bw.addEventListener('change', () => {
    p.board.w = Math.max(400, parseInt(bw.value, 10) || 2850);
    renderEditor(); saveSoon();
  });
  const bh = body.querySelector('[data-p="bh"]');
  if (bh) bh.addEventListener('change', () => {
    p.board.h = Math.max(300, parseInt(bh.value, 10) || 800);
    renderEditor(); saveSoon();
  });
  body.querySelectorAll('.layer-item').forEach((it) => {
    it.addEventListener('click', () => {
      S.sel = [it.dataset.eid];
      renderSel(); renderInspector();
    });
  });
  const tight = body.querySelector('[data-p-act="tighten"]');
  if (tight) tight.onclick = tightenBoardHeight;
}

function tightenBoardHeight() {
  const p = curPage();
  if (!p) return;
  let maxBottom = 120;
  p.elements.forEach((el) => {
    if (el.type === 'arrow') {
      maxBottom = Math.max(maxBottom, el.y1, el.y2);
      return;
    }
    if (AUTO_HEIGHT_TYPES.includes(el.type)) {
      const div = $('#elLayer').querySelector('[data-eid="' + el.id + '"]');
      maxBottom = Math.max(maxBottom, el.y + (div ? div.offsetHeight : 100));
    } else {
      maxBottom = Math.max(maxBottom, el.y + (el.h || 0));
    }
  });
  p.board.h = Math.max(300, Math.round(maxBottom + 40));
  renderEditor();
  fitZoom();
  saveSoon();
  toast('画板高度已按内容收紧');
}

function buildElInspector(el) {
  const g = (title, inner) => '<div class="insp-group"><div class="insp-group-title">' + title + '</div>' + inner + '</div>';
  let html = '';
  if (el.type === 'arrow') {
    html += g('箭头端点',
      '<div class="insp-row"><label>起点X</label><div class="fld"><input type="number" data-e="x1" value="' + Math.round(el.x1) + '"></div><label>起点Y</label><div class="fld"><input type="number" data-e="y1" value="' + Math.round(el.y1) + '"></div></div>' +
      '<div class="insp-row"><label>终点X</label><div class="fld"><input type="number" data-e="x2" value="' + Math.round(el.x2) + '"></div><label>终点Y</label><div class="fld"><input type="number" data-e="y2" value="' + Math.round(el.y2) + '"></div></div>' +
      '<div class="insp-hint">也可直接拖动箭头主体移动、拖两端圆点调整方向</div>');
  } else {
    html += g('位置与尺寸',
      '<div class="insp-row"><label>X</label><div class="fld"><input type="number" data-e="x" value="' + Math.round(el.x) + '"></div><label>Y</label><div class="fld"><input type="number" data-e="y" value="' + Math.round(el.y) + '"></div></div>' +
      '<div class="insp-row"><label>宽度</label><div class="fld"><input type="number" data-e="w" value="' + Math.round(el.w) + '"></div>' +
      '<label>高度</label><div class="fld">' + (AUTO_HEIGHT_TYPES.includes(el.type) ? '<input type="text" value="自动" disabled>' : '<input type="number" data-e="h" value="' + Math.round(el.h || 0) + '">') + '</div>' +
      '</div>' +
      (AUTO_HEIGHT_TYPES.includes(el.type) ? '<div class="insp-hint">高度由文字内容自动撑开</div>' : ''));
  }

  if (el.type === 'banner') {
    html += g('横幅内容',
      '<div class="insp-row"><label>标题</label><div class="fld"><input type="text" data-e="title" value="' + esc(el.title) + '"></div></div>' +
      '<div class="insp-row"><label>右侧</label><div class="fld"><input type="text" data-e="meta" value="' + esc(el.meta) + '"></div></div>');
  }
  if (el.type === 'note') {
    html += g('便签内容',
      '<div class="insp-row"><label>标签</label><div class="fld"><input type="text" data-e="tag" value="' + esc(el.tag) + '"></div></div>' +
      '<div class="insp-row"><label>标签色</label><div class="fld"><div class="tag-swatches">' +
      ['blue', 'green', 'orange', 'warn'].map(c => '<span class="swatch ' + c + (el.tagColor === c || (!el.tagColor && c === 'blue') ? ' on' : '') + '" data-color="' + c + '"></span>').join('') +
      '</div></div></div>' +
      '<div class="insp-row" style="align-items:flex-start"><label>正文</label><div class="fld"><textarea data-e="text" rows="5">' + esc(el.text) + '</textarea></div></div>');
  }
  if (el.type === 'linkcard') {
    html += g('联动卡内容',
      '<div class="insp-row"><label>编号</label><div class="fld"><input type="text" data-e="no" value="' + esc(el.no) + '"></div><label>标题</label><div class="fld"><input type="text" data-e="title" value="' + esc(el.title) + '"></div></div>' +
      '<div class="insp-row" style="align-items:flex-start"><label>正文</label><div class="fld"><textarea data-e="text" rows="5">' + esc(el.text) + '</textarea></div></div>');
  }
  if (el.type === 'text') {
    html += g('文字内容',
      '<div class="insp-row" style="align-items:flex-start"><label>内容</label><div class="fld"><textarea data-e="text" rows="3">' + esc(el.text) + '</textarea></div></div>' +
      '<div class="insp-row"><label>字号</label><div class="fld"><input type="number" data-e="fontSize" value="' + (el.fontSize || 16) + '"></div><label>加粗</label><div class="fld"><select data-e="bold"><option value="0"' + (!el.bold ? ' selected' : '') + '>常规</option><option value="1"' + (el.bold ? ' selected' : '') + '>加粗</option></select></div></div>' +
      '<div class="insp-row"><label>颜色</label><div class="fld"><select data-e="color">' +
      ['#1c2430', '#c0342b', '#0d47a1', '#4a5568'].map(c => '<option value="' + c + '"' + (el.color === c ? ' selected' : '') + '>' + ({ '#1c2430': '正文黑', '#c0342b': '强调红', '#0d47a1': '信息蓝', '#4a5568': '辅助灰' }[c]) + '</option>').join('') +
      '</select></div><label>对齐</label><div class="fld"><select data-e="align"><option value="left"' + (el.align === 'left' ? ' selected' : '') + '>左</option><option value="center"' + (el.align === 'center' ? ' selected' : '') + '>中</option><option value="right"' + (el.align === 'right' ? ' selected' : '') + '>右</option></select></div></div>');
  }
  if (el.type === 'image') {
    html += g('图片',
      '<div class="btn-row"><button class="btn block" data-bind="upload">' + (el.assetId || el.src ? '替换图片' : '上传图片') + '</button>' +
      ((el.assetId || el.src) ? '<button class="btn danger" data-bind="clearImg">移除</button>' : '') + '</div>' +
      '<div class="insp-row" style="margin-top:8px"><label>边框</label><div class="fld"><select data-e="frame"><option value="1"' + (el.frame !== false ? ' selected' : '') + '>带边框卡片</option><option value="0"' + (el.frame === false ? ' selected' : '') + '>无边框</option></select></div></div>');
  }
  if (el.type === 'halo') {
    html += g('圈选框',
      '<div class="insp-row"><label>填充</label><div class="fld"><select data-e="filled"><option value="0"' + (!el.filled ? ' selected' : '') + '>无填充</option><option value="1"' + (el.filled ? ' selected' : '') + '>淡蓝填充</option></select></div></div>');
  }
  if (el.type === 'rect') {
    html += g('矩形样式',
      '<div class="insp-row"><label>填充</label><div class="fld"><select data-e="fill">' +
      [['transparent', '透明'], ['rgba(22,119,255,.06)', '淡蓝'], ['#ffffff', '白色'], ['#fff8b8', '米黄']].map(o => '<option value="' + o[0] + '"' + (el.fill === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') +
      '</select></div><label>圆角</label><div class="fld"><input type="number" data-e="radius" value="' + (el.radius != null ? el.radius : 8) + '"></div></div>');
  }

  html += g('层级与操作',
    '<div class="btn-row">' +
    '<button class="btn" data-bind="top">置顶</button><button class="btn" data-bind="up">上移</button><button class="btn" data-bind="down">下移</button><button class="btn" data-bind="bottom">置底</button>' +
    '</div><div class="btn-row" style="margin-top:6px">' +
    '<button class="btn block" data-bind="dup">复制</button><button class="btn danger block" data-bind="del">删除</button></div>');
  return html;
}

function bindElInspector(el) {
  const body = $('#inspBody');
  body.querySelectorAll('[data-e]').forEach((f) => {
    f.addEventListener('change', () => {
      const key = f.dataset.e;
      let v = f.value;
      if (['x', 'y', 'w', 'h', 'x1', 'y1', 'x2', 'y2', 'fontSize', 'radius'].includes(key)) v = parseFloat(v) || 0;
      if (key === 'bold' || key === 'filled' || key === 'frame') v = v === '1';
      if (key === 'frame') { v = v === '1'; }
      const patch = {}; patch[key] = v;
      pushUndo();
      Object.assign(el, patch);
      const div = $('#elLayer').querySelector('[data-eid="' + el.id + '"]');
      if (div && el.type === 'note') {
        renderElements(); renderSel();
      } else if (div && el.type === 'linkcard') {
        renderElements(); renderSel();
      } else {
        renderElements(); renderSel();
      }
      saveSoon();
      $('#inspHead').textContent = TYPE_NAMES[el.type] || '元素';
    });
  });

  body.querySelectorAll('.swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      pushUndo();
      el.tagColor = sw.dataset.color;
      renderEditor(); saveSoon();
    });
  });

  const on = (sel, fn) => { const b = body.querySelector(sel); if (b) b.onclick = fn; };
  on('[data-bind="upload"]', () => pickImageFor(el));
  on('[data-bind="clearImg"]', () => { pushUndo(); el.assetId = null; el.src = null; renderEditor(); saveSoon(); });
  on('[data-bind="del"]', () => deleteSel());
  on('[data-bind="dup"]', () => duplicateSel());
  on('[data-bind="top"]', () => moveLayer(el, 'top'));
  on('[data-bind="up"]', () => moveLayer(el, 'up'));
  on('[data-bind="down"]', () => moveLayer(el, 'down'));
  on('[data-bind="bottom"]', () => moveLayer(el, 'bottom'));
}

/* ---------------- 元素增删改 ---------------- */
function addEl(el) {
  const p = curPage();
  if (!p) return;
  el.id = el.id || uid('el');
  p.elements.push(el);
  S.sel = [el.id];
  renderEditor();
  saveSoon();
  return el;
}
function deleteSel() {
  const p = curPage();
  if (!p || !S.sel.length) return;
  pushUndo();
  p.elements = p.elements.filter(e => !S.sel.includes(e.id));
  S.sel = [];
  renderEditor(); saveSoon();
  toast('已删除');
}
function duplicateSel() {
  const p = curPage();
  if (!p || !S.sel.length) return;
  pushUndo();
  const newIds = [];
  S.sel.forEach((eid) => {
    const el = getEl(eid);
    if (!el) return;
    const copy = JSON.parse(JSON.stringify(el));
    copy.id = uid('el');
    if (copy.type === 'arrow') { copy.x1 += 20; copy.y1 += 20; copy.x2 += 20; copy.y2 += 20; }
    else { copy.x += 20; copy.y += 20; }
    p.elements.push(copy);
    newIds.push(copy.id);
  });
  S.sel = newIds;
  renderEditor(); saveSoon();
}
function moveLayer(el, dir) {
  const p = curPage();
  const i = p.elements.indexOf(el);
  if (i < 0) return;
  pushUndo();
  p.elements.splice(i, 1);
  if (dir === 'top') p.elements.push(el);
  if (dir === 'bottom') p.elements.unshift(el);
  if (dir === 'up') p.elements.splice(Math.min(p.elements.length, i + 1), 0, el);
  if (dir === 'down') p.elements.splice(Math.max(0, i - 1), 0, el);
  renderEditor(); saveSoon();
}

/* ---------------- 撤销 / 重做 ---------------- */
function snapshot() {
  const p = curPage();
  return p ? JSON.stringify(p.elements) : '';
}
function pushUndo() {
  const pid = S.currentPageId;
  if (!pid) return;
  if (!S.undo[pid]) S.undo[pid] = [];
  S.undo[pid].push(snapshot());
  if (S.undo[pid].length > 80) S.undo[pid].shift();
  S.redo[pid] = [];
}
function undo() {
  const pid = S.currentPageId;
  if (!pid || !(S.undo[pid] || []).length) { toast('没有可撤销的操作'); return; }
  S.redo[pid].push(snapshot());
  const state = S.undo[pid].pop();
  curPage().elements = JSON.parse(state);
  S.sel = [];
  renderEditor(); saveSoon();
}
function redo() {
  const pid = S.currentPageId;
  if (!pid || !(S.redo[pid] || []).length) { toast('没有可重做的操作'); return; }
  S.undo[pid].push(snapshot());
  curPage().elements = JSON.parse(S.redo[pid].pop());
  S.sel = [];
  renderEditor(); saveSoon();
}

/* ---------------- 图片上传 ---------------- */
let pendingImageTarget = null;

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });
}
function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
async function compressImage(file) {
  const dataUrl = await fileToDataUrl(file);
  const img = await loadImg(dataUrl);
  const MAX = 2400;
  let w = img.naturalWidth, h = img.naturalHeight;
  if (w > MAX) { h = Math.round(h * MAX / w); w = MAX; }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return { dataUrl: c.toDataURL('image/jpeg', 0.92), w, h };
}

function pickImageFor(el) {
  pendingImageTarget = el;
  const inp = $('#fileImage');
  inp.value = '';
  inp.click();
}
function pickImageAt(pt) {
  pendingImageTarget = { __newAt: pt };
  const inp = $('#fileImage');
  inp.value = '';
  inp.click();
}

async function handleImageFile(file) {
  if (!file) return;
  try {
    const { dataUrl, w, h } = await compressImage(file);
    const target = pendingImageTarget;
    pendingImageTarget = null;
    if (!target) return;

    if (target.__newAt) {
      const pt = target.__newAt;
      const maxW = 1044;
      let dispW = w, dispH = h;
      if (dispW > maxW) { dispH = Math.round(h * maxW / w); dispW = maxW; }
      const aid = 'img_' + uid('a');
      const saved = await Assets.put(aid, dataUrl);
      if (!saved) toast('本地存储空间不足，图片仅在本次会话有效，请及时导出 JSON 备份');
      pushUndo();
      const el = { type: 'image', x: Math.round(pt.x - dispW / 2), y: Math.round(pt.y - 40), w: dispW, h: dispH, assetId: aid, src: null, frame: true };
      addEl(el);
      setTool('select');
      saveSoon();
      toast('图片已上传，可拖动缩放定位');
      return;
    }

    const aid = 'img_' + uid('a');
    const saved = await Assets.put(aid, dataUrl);
    if (!saved) toast('本地存储空间不足，图片仅在本次会话有效，请及时导出 JSON 备份');
    pushUndo();
    target.assetId = aid;
    target.src = null;
    if (target.type === 'image' && (!target.w || !target.h)) { target.w = 1044; target.h = 640; }
    renderEditor(); saveSoon();
    toast('图片已上传');
  } catch (err) {
    toast('图片读取失败，请重试');
  }
}

/* ---------------- 工具条 ---------------- */
function setTool(tool) {
  S.tool = tool;
  $$('.tool-btn[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
  const vp = $('#canvasViewport');
  vp.style.cursor = tool === 'select' ? '' : tool === 'text' ? 'text' : 'crosshair';
}

/* ---------------- 画布交互：选择 / 拖动 / 缩放 / 箭头 ---------------- */
let drag = null;

function beginDocDrag(onMove, onEnd) {
  const move = (ev) => onMove(ev);
  const up = (ev) => {
    document.removeEventListener('mousemove', move);
    document.removeEventListener('mouseup', up);
    document.body.classList.remove('dragging');
    if (onEnd) onEnd(ev);
  };
  document.addEventListener('mousemove', move);
  document.addEventListener('mouseup', up);
  document.body.classList.add('dragging');
}

function onStageMouseDown(e) {
  if (S.mode !== 'edit' || !curPage() || e.button !== 0) return;
  const targetEl = e.target.closest('.el');
  const pt = stagePoint(e);

  if (S.tool !== 'select') {
    e.preventDefault();
    if (S.tool === 'arrow') { startArrowCreate(pt); return; }
    placeToolElement(pt);
    return;
  }

  if (targetEl) {
    const eid = targetEl.dataset.eid;
    if (e.shiftKey) toggleSel(eid);
    else if (!S.sel.includes(eid)) S.sel = [eid];
    renderSel(); renderInspector();
    startMove(e);
    e.preventDefault();
  } else {
    S.sel = [];
    renderSel(); renderInspector();
  }
}

function toggleSel(eid) {
  if (S.sel.includes(eid)) S.sel = S.sel.filter(x => x !== eid);
  else S.sel.push(eid);
}

function startMove(e) {
  const startClient = { x: e.clientX, y: e.clientY };
  const ids = S.sel.slice();
  const orig = ids.map((id) => {
    const el = getEl(id);
    if (!el) return null;
    return { el, x: el.x, y: el.y, x1: el.x1, y1: el.y1, x2: el.x2, y2: el.y2 };
  }).filter(Boolean);
  let moved = false;

  beginDocDrag((ev) => {
    const dx = (ev.clientX - startClient.x) / S.zoom;
    const dy = (ev.clientY - startClient.y) / S.zoom;
    if (!moved) {
      if (Math.abs(dx) + Math.abs(dy) < 2) return;
      moved = true;
      pushUndo();
    }
    orig.forEach((o) => {
      if (o.el.type === 'arrow') {
        o.el.x1 = Math.round(o.x1 + dx); o.el.y1 = Math.round(o.y1 + dy);
        o.el.x2 = Math.round(o.x2 + dx); o.el.y2 = Math.round(o.y2 + dy);
        return;
      }
      o.el.x = Math.round(o.x + dx);
      o.el.y = Math.round(o.y + dy);
      const div = $('#elLayer').querySelector('[data-eid="' + o.el.id + '"]');
      if (div) { div.style.left = o.el.x + 'px'; div.style.top = o.el.y + 'px'; }
    });
    renderArrows();
    renderSel();
  }, () => {
    if (moved) { saveSoon(); renderInspector(); }
  });
}

function startResize(e, eid, dir) {
  const el = getEl(eid);
  if (!el) return;
  e.stopPropagation(); e.preventDefault();
  const startClient = { x: e.clientX, y: e.clientY };
  const orig = { x: el.x, y: el.y, w: el.w, h: el.h || 0 };
  let pushed = false;

  beginDocDrag((ev) => {
    if (!pushed) { pushUndo(); pushed = true; }
    const dx = (ev.clientX - startClient.x) / S.zoom;
    const dy = (ev.clientY - startClient.y) / S.zoom;
    let x = orig.x, y = orig.y, w = orig.w, h = orig.h;
    if (dir.includes('e')) w = Math.max(40, orig.w + dx);
    if (dir.includes('s')) h = Math.max(30, orig.h + dy);
    if (dir.includes('w')) { w = Math.max(40, orig.w - dx); x = orig.x + (orig.w - w); }
    if (dir.includes('n')) { h = Math.max(30, orig.h - dy); y = orig.y + (orig.h - h); }
    el.x = Math.round(x); el.y = Math.round(y); el.w = Math.round(w);
    if (el.h != null && !AUTO_HEIGHT_TYPES.includes(el.type)) el.h = Math.round(h);
    const div = $('#elLayer').querySelector('[data-eid="' + el.id + '"]');
    if (div) {
      div.style.left = el.x + 'px'; div.style.top = el.y + 'px'; div.style.width = el.w + 'px';
      if (el.h != null && !AUTO_HEIGHT_TYPES.includes(el.type)) div.style.height = el.h + 'px';
    }
    renderSel();
  }, () => {
    if (pushed) { saveSoon(); renderInspector(); }
  });
}

function startArrowMove(e, eid) {
  const el = getEl(eid);
  if (!el) return;
  const startClient = { x: e.clientX, y: e.clientY };
  const orig = { x1: el.x1, y1: el.y1, x2: el.x2, y2: el.y2 };
  let pushed = false;
  beginDocDrag((ev) => {
    if (!pushed) { pushUndo(); pushed = true; }
    const dx = (ev.clientX - startClient.x) / S.zoom;
    const dy = (ev.clientY - startClient.y) / S.zoom;
    el.x1 = Math.round(orig.x1 + dx); el.y1 = Math.round(orig.y1 + dy);
    el.x2 = Math.round(orig.x2 + dx); el.y2 = Math.round(orig.y2 + dy);
    renderArrows(); renderSel();
  }, () => { if (pushed) { saveSoon(); renderInspector(); } });
}

function startArrowEnd(e, eid, end) {
  const el = getEl(eid);
  if (!el) return;
  e.stopPropagation(); e.preventDefault();
  let pushed = false;
  beginDocDrag((ev) => {
    if (!pushed) { pushUndo(); pushed = true; }
    const pt = stagePoint(ev);
    if (end === 'a') { el.x1 = Math.round(pt.x); el.y1 = Math.round(pt.y); }
    else { el.x2 = Math.round(pt.x); el.y2 = Math.round(pt.y); }
    renderArrows(); renderSel();
  }, () => { if (pushed) { saveSoon(); renderInspector(); } });
}

function startArrowCreate(pt) {
  const p = curPage();
  pushUndo();
  const el = { id: uid('el'), type: 'arrow', x1: Math.round(pt.x), y1: Math.round(pt.y), x2: Math.round(pt.x), y2: Math.round(pt.y) };
  p.elements.push(el);
  S.sel = [el.id];
  let moved = false;
  renderArrows(); renderSel();
  beginDocDrag((ev) => {
    moved = true;
    const pt2 = stagePoint(ev);
    el.x2 = Math.round(pt2.x); el.y2 = Math.round(pt2.y);
    renderArrows(); renderSel();
  }, () => {
    const len = Math.abs(el.x2 - el.x1) + Math.abs(el.y2 - el.y1);
    if (!moved || len < 14) {
      p.elements = p.elements.filter(x => x.id !== el.id);
      S.sel = [];
    } else {
      saveSoon();
    }
    setTool('select');
    renderEditor();
  });
}

/* ---------------- 工具放置 ---------------- */
function placeToolElement(pt) {
  const t = S.tool;
  const p = curPage();
  pushUndo();
  let el = null;
  if (t === 'note') {
    el = { type: 'note', x: Math.round(pt.x - 280), y: Math.round(pt.y - 30), w: 560, tag: '规则', tagColor: 'blue', text: '双击编辑规则说明文字' };
  } else if (t === 'linkcard') {
    const n = p.elements.filter(x => x.type === 'linkcard').length + 1;
    el = { type: 'linkcard', x: Math.round(pt.x - 590), y: Math.round(pt.y - 40), w: 1180, no: CIRCLE_NOS[(n - 1) % CIRCLE_NOS.length], title: '联动说明', text: '双击编辑联动 / 验收口径文字' };
  } else if (t === 'halo') {
    el = { type: 'halo', x: Math.round(pt.x - 120), y: Math.round(pt.y - 60), w: 240, h: 120, filled: false };
  } else if (t === 'rect') {
    el = { type: 'rect', x: Math.round(pt.x - 150), y: Math.round(pt.y - 80), w: 300, h: 160, fill: 'rgba(22,119,255,.06)', stroke: '#1677ff', strokeWidth: 2, radius: 8 };
  } else if (t === 'text') {
    el = { type: 'text', x: Math.round(pt.x - 150), y: Math.round(pt.y - 16), w: 300, text: '双击编辑文字', fontSize: 16, color: '#1c2430', bold: false, align: 'left' };
  } else if (t === 'banner') {
    el = { type: 'banner', x: 0, y: 0, w: p.board.w, h: 92, title: '新横幅标题', meta: '说明信息 ｜ 优先级 高' };
  } else if (t === 'image') {
    setTool('select');
    pickImageAt(pt);
    return;
  }
  if (el) {
    addEl(el);
    setTool('select');
    if (el.type === 'text') {
      requestAnimationFrame(() => openTextEditor(el));
    }
  }
}

/* ---------------- 文本编辑浮层 ---------------- */
function openTextEditor(el) {
  if (S.mode !== 'edit') return;
  const p = curPage();
  const div = $('#elLayer').querySelector('[data-eid="' + el.id + '"]');
  if (!div) return;
  const r = div.getBoundingClientRect();
  const z = S.zoom;

  const CONFS = {
    note: { field: 'text', fs: 15.5, lh: 1.62, pad: [11, 15], bg: '#fff8b8', color: '#1c2430', weight: 400 },
    linkcard: { field: 'text', fs: 14.5, lh: 1.6, pad: [12, 14], bg: '#fff8b8', color: '#4a5568', weight: 400 },
    text: { field: 'text', fs: el.fontSize || 16, lh: 1.6, pad: [0, 0], bg: '#ffffff', color: el.color || '#1c2430', weight: el.bold ? 700 : 400 }
  };
  const conf = CONFS[el.type];
  if (!conf) return;

  const ta = document.createElement('textarea');
  ta.id = 'textEditor';
  ta.style.left = r.left + 'px';
  ta.style.top = r.top + 'px';
  ta.style.width = Math.max(r.width, 80) + 'px';
  ta.style.height = Math.max(r.height, 30) + 'px';
  ta.style.fontSize = (conf.fs * z) + 'px';
  ta.style.lineHeight = String(conf.lh);
  ta.style.padding = (conf.pad[0] * z) + 'px ' + (conf.pad[1] * z) + 'px';
  ta.style.background = conf.bg;
  ta.style.color = conf.color;
  ta.style.fontWeight = String(conf.weight);
  ta.style.borderRadius = '3px';
  ta.value = el[conf.field] || '';

  S.editingText = true;
  document.body.appendChild(ta);
  ta.focus();
  if (el.type === 'text') ta.select();

  let done = false;
  const finish = (commit) => {
    if (done) return;
    done = true;
    if (commit) {
      pushUndo();
      el[conf.field] = ta.value;
      toast('文字已更新');
    }
    ta.remove();
    S.editingText = false;
    renderEditor();
    saveSoon();
  };
  ta.addEventListener('blur', () => finish(true));
  ta.addEventListener('keydown', (ev) => {
    ev.stopPropagation();
    if (ev.key === 'Escape') { ev.preventDefault(); finish(false); }
    if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); finish(true); }
  });
}

function onStageDblClick(e) {
  if (S.mode !== 'edit' || !curPage()) return;
  const targetEl = e.target.closest('.el');
  if (!targetEl) return;
  const el = getEl(targetEl.dataset.eid);
  if (!el) return;
  if (el.type === 'image') {
    pickImageFor(el);
  } else if (el.type === 'banner') {
    S.sel = [el.id];
    renderSel(); renderInspector();
    const f = $('#inspBody').querySelector('[data-e="title"]');
    if (f) { f.focus(); f.select(); }
  } else if (el.type === 'note' || el.type === 'linkcard' || el.type === 'text') {
    openTextEditor(el);
  }
}

/* ---------------- 目录树交互 ---------------- */
function startRename(node) {
  if (!node) return;
  const li = $('#tree').querySelector('li.node[data-id="' + node.id + '"]');
  if (!li) return;
  const nameSpan = li.querySelector('.row > .name');
  if (!nameSpan) return;
  const cur = node.type === 'page' ? ((getPage(node.pageId) || {}).title || '') : node.name;
  const input = document.createElement('input');
  input.className = 'rename';
  input.value = cur;
  nameSpan.replaceWith(input);
  input.focus();
  input.select();
  let done = false;
  const commit = (ok) => {
    if (done) return;
    done = true;
    const v = input.value.trim();
    if (ok && v) {
      if (node.type === 'page') {
        const pg = getPage(node.pageId);
        if (pg) pg.title = v;
      } else {
        node.name = v;
      }
      saveSoon();
      if (node.type === 'page' && node.pageId === S.currentPageId) renderTopbar();
    }
    renderTree();
  };
  input.addEventListener('blur', () => commit(true));
  input.addEventListener('keydown', (ev) => {
    ev.stopPropagation();
    if (ev.key === 'Enter') { ev.preventDefault(); commit(true); }
    if (ev.key === 'Escape') { ev.preventDefault(); commit(false); }
  });
}

function handleTreeAction(node, act) {
  if (act === 'rename') { startRename(node); return; }
  if (act === 'add') {
    const btn = $('#tree').querySelector('li.node[data-id="' + node.id + '"] .mini-btn[data-act="add"]');
    const r = btn ? btn.getBoundingClientRect() : { left: 200, bottom: 100 };
    showFloatMenu([
      { label: '新增子分组', onClick: () => openNewGroup(node) },
      { label: '新增页面', onClick: () => openNewPage(node.id) }
    ], r.left, r.bottom + 4);
    return;
  }
  if (act === 'del') {
    const label = node.type === 'page' ? ((getPage(node.pageId) || {}).title || '未命名') : node.name;
    const pages = node.type === 'page' ? 0 : countPages(node);
    confirmDialog('删除确认',
      '确定删除「' + label + '」' + (pages ? '及其下 ' + pages + ' 个页面' : '') + '？删除后不可恢复。',
      () => {
        const loc = findParentArray(node.id);
        if (loc) loc.arr.splice(loc.index, 1);
        const collect = (n) => {
          if (n.type === 'page') delete S.data.pages[n.pageId];
          else (n.children || []).forEach(collect);
        };
        collect(node);
        if (!S.data.pages[S.currentPageId]) {
          S.currentPageId = null;
          const pid = firstPageId();
          if (pid) openPage(pid); else { renderTree(); renderEditor(); renderTopbar(); }
        } else {
          renderTree();
        }
        saveSoon();
        toast('已删除');
      });
  }
}

let dragNodeId = null;
function isDescendant(node, id) {
  if (node.id === id) return true;
  if (node.type !== 'folder') return false;
  return (node.children || []).some(c => isDescendant(c, id));
}

/* ---------------- 弹窗系统 ---------------- */
function openModal(opts) {
  const root = $('#modalRoot');
  root.hidden = false;
  $('#modalTitle').textContent = opts.title || '';
  $('#modalBody').innerHTML = opts.body || '';
  const foot = $('#modalFoot');
  foot.innerHTML = '';
  (opts.buttons || []).forEach((b) => {
    const btn = document.createElement('button');
    btn.className = 'btn' + (b.primary ? ' primary' : '') + (b.danger ? ' danger' : '');
    btn.textContent = b.label;
    btn.onclick = () => b.onClick();
    foot.appendChild(btn);
  });
  if (opts.onMount) opts.onMount($('#modalBody'));
}
function closeModal() { $('#modalRoot').hidden = true; }

function confirmDialog(title, msg, onOk) {
  openModal({
    title,
    body: '<div style="font-size:13px;line-height:1.8;color:#3a4557">' + esc(msg) + '</div>',
    buttons: [
      { label: '取消', onClick: closeModal },
      { label: '确定', primary: true, onClick: () => { closeModal(); onOk(); } }
    ]
  });
}

/* ---------------- 新建需求分组 / 新增页面 ---------------- */
function openNewGroup(parentFolder) {
  openModal({
    title: '新增需求分组',
    body: '<div class="form-row"><label>分组名称</label><input type="text" id="ngName" value="' + esc(todayStr() + ' 需求') + '"></div>' +
      '<div class="form-row"><label>上级</label><input type="text" value="' + esc(parentFolder ? parentFolder.name : '根目录（新建需求）') + '" disabled></div>' +
      '<div class="form-row"><div class="hint">需求分组一般以日期命名，例如「2026-12-17 安全评估模块需求」；根级分组会按日期自动排序（最新的在最上）。</div></div>',
    buttons: [
      { label: '取消', onClick: closeModal },
      { label: '创建', primary: true, onClick: () => {
        const name = $('#ngName').value.trim();
        if (!name) { toast('请输入分组名称'); return; }
        const node = { id: uid('tn'), type: 'folder', name, open: true, children: [] };
        if (parentFolder) { parentFolder.children.push(node); parentFolder.open = true; }
        else { S.data.tree.unshift(node); sortRootsByDate(); }
        closeModal();
        renderTree(); saveSoon();
        toast('分组已创建');
      } }
    ],
    onMount: () => { const i = $('#ngName'); if (i) { i.focus(); i.select(); } }
  });
}

function sortRootsByDate() {
  const dateOf = (n) => { const m = n.name && n.name.match(/(\d{4}-\d{2}-\d{2})/); return m ? m[1] : ''; };
  S.data.tree.sort((a, b) => {
    const da = dateOf(a), db = dateOf(b);
    if (!da && !db) return 0;
    if (!da) return 1;
    if (!db) return -1;
    return da < db ? 1 : da > db ? -1 : 0;
  });
}

function collectFolders() {
  const out = [];
  walkTree(S.data.tree, (n) => {
    if (n.type === 'folder') out.push(n);
  });
  return out;
}
function openNewPage(folderId) {
  const folders = [];
  walkTree(S.data.tree, (n, parent) => {
    if (n.type === 'folder') folders.push({ node: n, parent: parent });
  });
  const options = folders.map((f, i) => {
    let depth = 0;
    (function count(nodes, d) {
      for (const x of nodes) {
        if (x.id === f.node.id) { depth = d; return; }
        if (x.type === 'folder') count(x.children || [], d + 1);
      }
    })(S.data.tree, 0);
    return { id: f.node.id, label: new Array(depth + 1).join('　') + (depth > 0 ? '└ ' : '') + f.node.name };
  });
  const defaultFolder = folderId || (function () {
    const trail = S.currentPageId ? findPageTrail(S.currentPageId) : [];
    for (let i = trail.length - 1; i >= 0; i--) if (trail[i].type === 'folder') return trail[i].id;
    return options[0] ? options[0].id : '';
  })();

  openModal({
    title: '新增页面',
    body:
      '<div class="form-row"><label>页面名称</label><input type="text" id="npName" value="新页面"></div>' +
      '<div class="form-row"><label>所属分组</label><select id="npFolder">' +
      options.map(o => '<option value="' + o.id + '"' + (o.id === defaultFolder ? ' selected' : '') + '>' + esc(o.label) + '</option>').join('') +
      '</select></div>' +
      '<div class="form-row"><label>页面模板</label><div class="tpl-cards">' +
      '<div class="tpl-card on" data-tpl="std"><b>标准标注图</b><span>横幅 + 截图占位 + 便签 + 联动卡 + 箭头</span></div>' +
      '<div class="tpl-card" data-tpl="blank"><b>空白画板</b><span>2850 × 860 白色画板，自行添加元素</span></div>' +
      '</div></div>' +
      '<div class="form-row form-row-2"><div><label>优先级</label><select id="npPriority"><option>高</option><option>中</option><option>低</option></select></div>' +
      '<div><label>状态</label><select id="npStatus"><option>交付</option><option>进行中</option><option>草稿</option></select></div></div>',
    buttons: [
      { label: '取消', onClick: closeModal },
      { label: '创建页面', primary: true, onClick: () => {
        const name = $('#npName').value.trim();
        if (!name) { toast('请输入页面名称'); return; }
        const fid = $('#npFolder').value;
        const tpl = $('#modalBody').querySelector('.tpl-card.on').dataset.tpl;
        const priority = $('#npPriority').value;
        const status = $('#npStatus').value;
        const page = makePageTemplate(name, tpl, { date: todayStr(), priority, status });
        S.data.pages[page.id] = page;
        const folder = findNode(fid);
        const node = { id: uid('tn'), type: 'page', pageId: page.id };
        if (folder) { folder.children.push(node); folder.open = true; }
        else S.data.tree.push(node);
        closeModal();
        renderTree();
        openPage(page.id);
        saveSoon();
        toast('页面已创建');
      } }
    ],
    onMount: (body) => {
      body.querySelectorAll('.tpl-card').forEach((c) => {
        c.addEventListener('click', () => {
          body.querySelectorAll('.tpl-card').forEach(x => x.classList.remove('on'));
          c.classList.add('on');
        });
      });
      const i = $('#npName'); if (i) { i.focus(); i.select(); }
    }
  });
}

function makePageTemplate(title, tpl, meta) {
  const page = {
    id: uid('pg'),
    title,
    date: meta.date || todayStr(),
    priority: meta.priority || '高',
    status: meta.status || '交付',
    remark: '',
    board: { w: 2850, h: 860, bg: '#ffffff' },
    elements: []
  };
  if (tpl === 'std') {
    page.elements = [
      { id: uid('el'), type: 'banner', x: 0, y: 0, w: 2850, h: 92, title: title + ' · 开发需求全景图', meta: '模块说明 ｜ 优先级 ' + page.priority + ' ｜ ' + page.status + ' ' + page.date },
      { id: uid('el'), type: 'image', x: 596, y: 128, w: 1044, h: 640, assetId: null, src: null, frame: true },
      { id: uid('el'), type: 'note', x: 12, y: 140, w: 560, tag: '规则', tagColor: 'orange', text: '在此填写页面规则说明。双击文字即可编辑；点击上方工具栏的「圈选框」「箭头」可在截图上标注。' },
      { id: uid('el'), type: 'linkcard', x: 1660, y: 140, w: 1180, no: '①', title: '联动说明', text: '在此填写联动逻辑 / 验收口径。双击文字即可编辑。' },
      { id: uid('el'), type: 'arrow', x1: 572, y1: 210, x2: 596, y2: 260 },
      { id: uid('el'), type: 'arrow', x1: 1660, y1: 210, x2: 1640, y2: 280 }
    ];
  }
  return page;
}

/* ---------------- 页面设置 ---------------- */
function openPageSettings() {
  const p = curPage();
  if (!p) return;
  openModal({
    title: '页面设置',
    body:
      '<div class="form-row"><label>页面标题</label><input type="text" id="psTitle" value="' + esc(p.title) + '"></div>' +
      '<div class="form-row"><label>页面备注</label><textarea id="psRemark" rows="2" placeholder="显示在目录悬浮提示">' + esc(p.remark || '') + '</textarea></div>' +
      '<div class="form-row form-row-2"><div><label>日期</label><input type="text" id="psDate" value="' + esc(p.date) + '"></div>' +
      '<div><label>优先级</label><select id="psPriority">' + ['高', '中', '低'].map(v => '<option' + (p.priority === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></div>' +
      '<div><label>状态</label><select id="psStatus">' + ['交付', '进行中', '草稿'].map(v => '<option' + (p.status === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></div></div>' +
      '<div class="form-row form-row-2"><div><label>画板宽度</label><input type="number" id="psW" value="' + p.board.w + '"></div>' +
      '<div><label>画板高度</label><input type="number" id="psH" value="' + p.board.h + '"></div></div>',
    buttons: [
      { label: '取消', onClick: closeModal },
      { label: '保存', primary: true, onClick: () => {
        const title = $('#psTitle').value.trim();
        if (!title) { toast('标题不能为空'); return; }
        p.title = title;
        p.remark = $('#psRemark').value.trim();
        p.date = $('#psDate').value.trim() || p.date;
        p.priority = $('#psPriority').value;
        p.status = $('#psStatus').value;
        p.board.w = Math.max(400, parseInt($('#psW').value, 10) || 2850);
        p.board.h = Math.max(300, parseInt($('#psH').value, 10) || 860);
        closeModal();
        renderTree(); renderTopbar(); renderEditor(); fitZoom();
        saveSoon();
        toast('页面设置已保存');
      } }
    ],
    onMount: () => { const i = $('#psTitle'); if (i) { i.focus(); i.select(); } }
  });
}

/* ---------------- 浮动菜单 ---------------- */
function showFloatMenu(items, x, y) {
  const menu = $('#floatMenu');
  menu.innerHTML = '';
  items.forEach((it) => {
    const b = document.createElement('button');
    b.textContent = it.label;
    if (it.danger) b.className = 'danger';
    b.onclick = () => { menu.hidden = true; it.onClick(); };
    menu.appendChild(b);
  });
  menu.hidden = false;
  const mw = menu.offsetWidth || 190;
  menu.style.left = Math.max(8, Math.min(x, window.innerWidth - mw - 10)) + 'px';
  menu.style.top = Math.min(y, window.innerHeight - menu.offsetHeight - 10) + 'px';
}
function hideFloatMenu() { $('#floatMenu').hidden = true; }

/* ---------------- 导出按钮（PNG 由 export.js 提供） ---------------- */
async function doExportPng() {
  const p = curPage();
  if (!p) return;
  const btn = $('#btnExportPng');
  const old = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = '导出中…';
  try {
    await window.PANNO_EXPORT.png(p, Assets);
    toast('PNG 已导出');
  } catch (err) {
    console.error(err);
    toast('导出失败：' + (err && err.message ? err.message : '未知错误'));
  }
  btn.disabled = false;
  btn.innerHTML = old;
}

/* ---------------- 键盘快捷键 ---------------- */
function onKeyDown(e) {
  if (!$('#modalRoot').hidden) {
    if (e.key === 'Escape') closeModal();
    return;
  }
  const tag = (document.activeElement || {}).tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (S.editingText) return;
  const meta = e.metaKey || e.ctrlKey;

  if (meta && (e.key === 'z' || e.key === 'Z')) {
    e.preventDefault();
    if (e.shiftKey) redo(); else undo();
    return;
  }
  if (meta && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); redo(); return; }
  if (meta && (e.key === 'd' || e.key === 'D')) { e.preventDefault(); duplicateSel(); return; }
  if (meta && (e.key === 's' || e.key === 'S')) { e.preventDefault(); saveNow(); toast('已保存'); return; }

  if (e.key === 'Escape') { S.sel = []; renderSel(); renderInspector(); setTool('select'); return; }

  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (S.sel.length) { e.preventDefault(); deleteSel(); }
    return;
  }

  const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (DIRS[e.key] && S.sel.length) {
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    const dx = DIRS[e.key][0] * step, dy = DIRS[e.key][1] * step;
    pushUndo();
    S.sel.forEach((id) => {
      const el = getEl(id);
      if (!el) return;
      if (el.type === 'arrow') { el.x1 += dx; el.y1 += dy; el.x2 += dx; el.y2 += dy; }
      else { el.x += dx; el.y += dy; }
    });
    renderElements(); saveSoon();
    return;
  }

  if (!meta) {
    const TOOL_KEYS = { v: 'select', t: 'text', i: 'image', n: 'note', l: 'linkcard', c: 'halo', r: 'rect', a: 'arrow', b: 'banner' };
    const k = e.key.toLowerCase();
    if (TOOL_KEYS[k]) setTool(TOOL_KEYS[k]);
  }
}

/* ---------------- 初始化绑定 ---------------- */
function bindAll() {
  /* 侧栏折叠 */
  $('#btnCollapseSide').onclick = () => {
    $('#sidebar').classList.add('collapsed');
    $('#btnExpandSide').hidden = false;
  };
  $('#btnExpandSide').onclick = () => {
    $('#sidebar').classList.remove('collapsed');
    $('#btnExpandSide').hidden = true;
  };

  /* 搜索 */
  $('#treeSearch').addEventListener('input', (e) => {
    S.search = e.target.value;
    renderTree();
  });
  $('#btnFilter').onclick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    showFloatMenu([
      { label: '全部页面与分组', onClick: () => { S.search = ''; $('#treeSearch').value = ''; renderTree(); } },
      { label: '展开全部', onClick: () => { walkTree(S.data.tree, n => { if (n.type === 'folder') n.open = true; }); renderTree(); saveSoon(); } },
      { label: '收起全部', onClick: () => { walkTree(S.data.tree, n => { if (n.type === 'folder') n.open = false; }); renderTree(); saveSoon(); } }
    ], r.left - 140, r.bottom + 4);
  };

  /* 新增需求 */
  $('#btnAddReq').onclick = () => openNewGroup(null);
  $('#btnEmptyAddReq').onclick = () => openNewGroup(null);
  $('#btnEmptyAddPage').onclick = () => openNewPage(null);

  /* 树事件 */
  const treeBox = $('#tree');
  let treeClickTimer = null;
  treeBox.addEventListener('click', (e) => {
    const row = e.target.closest('.row');
    if (!row) return;
    const node = findNode(row.dataset.id);
    if (!node) return;
    const actBtn = e.target.closest('.mini-btn');
    if (actBtn) { e.stopPropagation(); handleTreeAction(node, actBtn.dataset.act); return; }
    if (e.target.closest('.caret') && node.type === 'folder') {
      clearTimeout(treeClickTimer);
      node.open = !nodeOpen(node);
      renderTree(); saveSoon();
      return;
    }
    clearTimeout(treeClickTimer);
    if (node.type === 'folder') {
      treeClickTimer = setTimeout(() => {
        node.open = !nodeOpen(node);
        renderTree(); saveSoon();
      }, 230);
    } else {
      treeClickTimer = setTimeout(() => openPage(node.pageId), 230);
    }
  });
  treeBox.addEventListener('dblclick', (e) => {
    clearTimeout(treeClickTimer);
    const name = e.target.closest('.name');
    if (!name) return;
    const row = e.target.closest('.row');
    startRename(findNode(row.dataset.id));
  });
  treeBox.addEventListener('dragstart', (e) => {
    const row = e.target.closest('.row');
    if (!row) return;
    dragNodeId = row.dataset.id;
    try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragNodeId); } catch (err) { /* ignore */ }
  });
  treeBox.addEventListener('dragover', (e) => {
    const row = e.target.closest('.row');
    if (!row || !dragNodeId) return;
    const dragN = findNode(dragNodeId);
    const targetN = findNode(row.dataset.id);
    if (!dragN || !targetN || dragN.id === targetN.id) return;
    if (targetN.type === 'folder' && isDescendant(dragN, targetN.id)) return;
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'move'; } catch (err) { /* ignore */ }
    $$('#tree .row').forEach(r => r.classList.remove('drop-into', 'drop-after'));
    row.classList.add(targetN.type === 'folder' ? 'drop-into' : 'drop-after');
  });
  treeBox.addEventListener('dragleave', (e) => {
    const row = e.target.closest('.row');
    if (row) row.classList.remove('drop-into', 'drop-after');
  });
  treeBox.addEventListener('drop', (e) => {
    e.preventDefault();
    $$('#tree .row').forEach(r => r.classList.remove('drop-into', 'drop-after'));
    const row = e.target.closest('.row');
    if (!row || !dragNodeId) return;
    const dragN = findNode(dragNodeId);
    const targetN = findNode(row.dataset.id);
    dragNodeId = null;
    if (!dragN || !targetN || dragN.id === targetN.id) return;
    if (targetN.type === 'folder' && isDescendant(dragN, targetN.id)) return;
    const loc = findParentArray(dragN.id);
    if (!loc) return;
    loc.arr.splice(loc.index, 1);
    if (targetN.type === 'folder') {
      targetN.children = targetN.children || [];
      targetN.children.push(dragN);
      targetN.open = true;
    } else {
      const tloc = findParentArray(targetN.id);
      if (tloc) tloc.arr.splice(tloc.index + 1, 0, dragN);
    }
    renderTree(); saveSoon();
    toast('目录已调整');
  });
  treeBox.addEventListener('dragend', () => {
    dragNodeId = null;
    $$('#tree .row').forEach(r => r.classList.remove('drop-into', 'drop-after'));
  });

  /* 工具条 */
  $$('.tool-btn[data-tool]').forEach((b) => {
    b.addEventListener('click', () => setTool(b.dataset.tool));
  });
  $('#btnUndo').onclick = undo;
  $('#btnRedo').onclick = redo;

  /* 画布 */
  $('#canvasStage').addEventListener('mousedown', onStageMouseDown);
  $('#canvasStage').addEventListener('dblclick', onStageDblClick);
  $('#arrowLayer').addEventListener('mousedown', (e) => {
    if (S.mode !== 'edit') return;
    if (S.tool !== 'select') return;
    const hit = e.target.closest('.arrow-hit');
    if (!hit) return;
    e.preventDefault(); e.stopPropagation();
    const eid = hit.dataset.eid;
    if (!S.sel.includes(eid)) S.sel = [eid];
    renderSel(); renderInspector();
    startArrowMove(e, eid);
  });
  $('#selLayer').addEventListener('mousedown', (e) => {
    const h = e.target.closest('.handle');
    if (h) { startResize(e, h.dataset.eid, h.dataset.dir); return; }
    const ah = e.target.closest('.arrow-handle');
    if (ah) { startArrowEnd(e, ah.dataset.eid, ah.dataset.end); }
  });

  /* 缩放 */
  $('#btnZoomIn').onclick = () => setZoom(S.zoom * 1.15);
  $('#btnZoomOut').onclick = () => setZoom(S.zoom / 1.15);
  $('#zoomVal').onclick = () => setZoom(1);
  $('#btnFit').onclick = fitZoom;
  $('#canvasViewport').addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      setZoom(S.zoom * (e.deltaY > 0 ? 0.9 : 1.11));
    }
  }, { passive: false });

  /* 模式切换 */
  $$('#modeSeg button').forEach((b) => {
    b.onclick = () => {
      S.mode = b.dataset.mode;
      $$('#modeSeg button').forEach(x => x.classList.toggle('active', x === b));
      S.sel = [];
      renderEditor();
      if (S.mode === 'preview') fitZoom();
    };
  });

  /* 徽章 */
  $('#badgePriority').onclick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    showFloatMenu(['高', '中', '低'].map(v => ({
      label: '优先级 ' + v,
      onClick: () => { const p = curPage(); if (p) { p.priority = v; renderTopbar(); renderInspector(); saveSoon(); } }
    })), r.left, r.bottom + 4);
  };
  $('#badgeStatus').onclick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    showFloatMenu(['交付', '进行中', '草稿'].map(v => ({
      label: v,
      onClick: () => { const p = curPage(); if (p) { p.status = v; renderTopbar(); renderInspector(); saveSoon(); } }
    })), r.left, r.bottom + 4);
  };
  $('#badgeDate').onclick = () => openPageSettings();

  /* 标题输入 */
  const ti = $('#pageTitleInput');
  ti.addEventListener('change', () => {
    const p = curPage();
    if (!p) return;
    const v = ti.value.trim();
    if (v) { p.title = v; renderTree(); renderTopbar(); saveSoon(); }
  });
  ti.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') ti.blur();
  });

  /* 导出 PNG */
  $('#btnExportPng').onclick = doExportPng;

  /* 更多菜单 */
  $('#btnMore').onclick = (e) => {
    e.stopPropagation();
    const m = $('#moreMenu');
    m.hidden = !m.hidden;
  };
  $('#moreMenu').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    $('#moreMenu').hidden = true;
    if (act === 'pageSettings') openPageSettings();
    if (act === 'exportJson') window.PANNO_EXPORT.backup(S.data);
    if (act === 'importJson') { const f = $('#fileJson'); f.value = ''; f.click(); }
    if (act === 'resetDemo') {
      confirmDialog('重置为演示数据', '将清空当前全部页面与图片，恢复为预置的道桥隧安全评估模块演示数据。确定继续？', async () => {
        localStorage.removeItem(LS_KEY);
        localStorage.removeItem('panno.last');
        Assets.clearLS();
        try { if (Assets.dbp) { const tx = Assets.dbp.transaction('assets', 'readwrite'); tx.objectStore('assets').clear(); } } catch (err) { /* ignore */ }
        Assets.mem.clear();
        location.reload();
      });
    }
  });

  /* 点击空白关闭菜单 */
  document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('#floatMenu') && !e.target.closest('.badge-btn')) hideFloatMenu();
    if (!e.target.closest('#moreMenu') && !e.target.closest('#btnMore')) $('#moreMenu').hidden = true;
  });

  /* 模态关闭 */
  $('#modalMask').onclick = closeModal;
  $('#modalClose').onclick = closeModal;

  /* 文件选择 */
  $('#fileImage').addEventListener('change', () => {
    const f = $('#fileImage').files[0];
    if (f) handleImageFile(f);
    $('#fileImage').value = '';
  });

  /* 粘贴图片（Ctrl+V）：选中图片则替换，否则放到视口中央 */
  document.addEventListener('paste', async (e) => {
    if (S.mode !== 'edit' || !curPage()) return;
    const tag = (document.activeElement || {}).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const it of items) {
      if (it.type && it.type.indexOf('image/') === 0) {
        e.preventDefault();
        const file = it.getAsFile();
        if (!file) return;
        const selEl = S.sel.length === 1 ? getEl(S.sel[0]) : null;
        if (selEl && selEl.type === 'image') {
          pendingImageTarget = selEl;
        } else {
          pendingImageTarget = { __newAt: viewportCenterPoint() };
        }
        await handleImageFile(file);
        return;
      }
    }
  });

  /* 拖入图片文件到画布 */
  const cvp = $('#canvasViewport');
  cvp.addEventListener('dragover', (e) => {
    if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  });
  cvp.addEventListener('drop', async (e) => {
    if (S.mode !== 'edit' || !curPage()) return;
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f || !f.type || f.type.indexOf('image/') !== 0) return;
    e.preventDefault();
    pendingImageTarget = { __newAt: stagePoint(e) };
    await handleImageFile(f);
  });

  $('#fileJson').addEventListener('change', async () => {
    const f = $('#fileJson').files[0];
    if (!f) return;
    $('#fileJson').value = '';
    try {
      const imported = await window.PANNO_EXPORT.importFile(f);
      const n = Object.keys(imported.pages || {}).length;
      confirmDialog('导入数据备份', '导入将覆盖当前全部目录与页面（备份共 ' + n + ' 个页面）。确定继续？', async () => {
        await window.PANNO_EXPORT.applyImport(imported, Assets);
        S.data = imported;
        S.undo = {}; S.redo = {};
        S.currentPageId = null;
        S.sel = [];
        S.mode = 'edit';
        $$('#modeSeg button').forEach(x => x.classList.toggle('active', x.dataset.mode === 'edit'));
        localStorage.setItem(LS_KEY, JSON.stringify(S.data));
        const pid = firstPageId();
        renderTree();
        if (pid) openPage(pid); else { renderEditor(); renderTopbar(); }
        toast('导入完成');
      });
    } catch (err) {
      console.error(err);
      toast('导入失败：' + (err && err.message ? err.message : '文件格式不正确'));
    }
  });

  /* 全局键盘 */
  document.addEventListener('keydown', onKeyDown);

  /* 窗口尺寸变化时，若当前处于适应窗口状态则重新适配 */
  window.addEventListener('resize', debounce(() => {
    if (typeof S.fitZoomValue === 'number' && Math.abs(S.zoom - S.fitZoomValue) < 0.04) fitZoom();
  }, 200));
}

/* ---------------- 启动 ---------------- */
function init() {
  S.data = loadData();
  Assets.open();
  bindAll();
  renderTree();
  let pid = null;
  try { pid = localStorage.getItem('panno.last'); } catch (err) { /* ignore */ }
  if (!pid || !S.data.pages[pid]) pid = firstPageId();
  if (pid) {
    S.mode = 'edit';
    openPage(pid);
  } else {
    renderEditor(); renderTopbar();
  }
  setSaveState('saved');
  window.PANNO_APP = { S, Assets, getPage, curPage, openPage, renderTree, renderEditor, renderTopbar, saveSoon, pushUndo, toast, openNewPage, openNewGroup, makePageTemplate, loadData };
}

document.readyState === 'loading'
  ? document.addEventListener('DOMContentLoaded', init)
  : init();

})();
