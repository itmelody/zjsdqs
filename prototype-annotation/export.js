/* =========================================================================
   原型标注系统 · 导出模块
   - PNG：按画布数据用 Canvas 1:1 重绘（与编辑器 DOM 效果一致）
   - JSON：全量备份（目录 + 页面 + 图片资产）
   ========================================================================= */
(function () {
'use strict';

const FONT = '"PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif';

/* ---------------- 排版辅助 ---------------- */
function wrapLines(ctx, text, maxW, firstMaxW) {
  const lines = [];
  let first = true;
  const paras = String(text == null ? '' : text).split('\n');
  for (const para of paras) {
    let line = '', w = 0;
    const limit = first ? (firstMaxW != null ? firstMaxW : maxW) : maxW;
    for (const ch of para) {
      const cw = ctx.measureText(ch).width;
      if (w + cw > limit && line) {
        lines.push(line); line = ch; w = cw; first = false;
      } else {
        line += ch; w += cw;
      }
    }
    if (line || para === '') { lines.push(line); first = false; }
  }
  return lines;
}

function roundRectPath(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function setShadow(ctx, color, blur, oy) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetY = oy;
}
function clearShadow(ctx) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片载入失败'));
    img.src = src;
  });
}

/* ---------------- 各类型元素绘制 ---------------- */
const NOTE = { padX: 15, padY: 11, fs: 15.5, lh: 25.1, tagFs: 12.5, tagPadX: 8, tagGap: 7, tagH: 21.5 };
const CARD = { padX: 14, padY: 12, titFs: 15.5, fs: 14.5, lh: 23.2, circle: 26 };

function paintBanner(ctx, el) {
  const g = ctx.createLinearGradient(el.x, el.y, el.x + el.w * 0.78, el.y + el.h);
  g.addColorStop(0, '#0d3b8e');
  g.addColorStop(0.6, '#1677ff');
  g.addColorStop(1, '#3b96ff');
  ctx.fillStyle = g;
  ctx.fillRect(el.x, el.y, el.w, el.h);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 42px ' + FONT;
  try { ctx.letterSpacing = '2px'; } catch (err) { /* ignore */ }
  const titleMax = el.w - 56 - 56 - 620;
  let title = el.title || '';
  if (ctx.measureText(title).width > titleMax) {
    while (title.length > 2 && ctx.measureText(title + '…').width > titleMax) title = title.slice(0, -1);
    title += '…';
  }
  ctx.fillText(title, el.x + 56, el.y + el.h / 2 + 1);
  try { ctx.letterSpacing = '0px'; } catch (err) { /* ignore */ }

  const meta = el.meta || '';
  if (meta) {
    ctx.font = '400 16px ' + FONT;
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.fillText(meta, el.x + el.w - 56, el.y + el.h / 2 + 1);
    ctx.textAlign = 'left';
  }
}

function measureTag(ctx, tag) {
  ctx.font = '700 ' + NOTE.tagFs + 'px ' + FONT;
  return { w: ctx.measureText(tag).width + NOTE.tagPadX * 2, h: NOTE.tagH };
}

function paintNote(ctx, el, y) {
  const w = el.w;
  const padX = NOTE.padX, padY = NOTE.padY, fs = NOTE.fs, lh = NOTE.lh;
  ctx.font = '400 ' + fs + 'px ' + FONT;
  const tag = el.tag || '';
  const tagM = tag ? measureTag(ctx, tag) : { w: 0, h: 0 };
  const firstMax = w - padX * 2 - (tag ? tagM.w + NOTE.tagGap : 0);
  const lines = wrapLines(ctx, el.text || '', w - padX * 2, firstMax);
  const h = Math.round(padY * 2 + Math.max(tagM.h, lines.length * lh));

  /* 卡片底 */
  ctx.save();
  setShadow(ctx, 'rgba(180,140,0,.22)', 14, 4);
  roundRectPath(ctx, el.x + 0.75, y + 0.75, w - 1.5, h - 1.5, 8);
  ctx.fillStyle = '#fff8b8';
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, el.x + 0.75, y + 0.75, w - 1.5, h - 1.5, 8);
  ctx.strokeStyle = '#e8c93e';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  /* tag */
  ctx.textBaseline = 'middle';
  if (tag) {
    const tc = { blue: '#1677ff', green: '#52c41a', orange: '#ff6a00', warn: '#d4380d' }[el.tagColor || 'blue'] || '#1677ff';
    const ty = y + padY + (lh - tagM.h) / 2;
    roundRectPath(ctx, el.x + padX, ty, tagM.w, tagM.h, 4);
    ctx.fillStyle = tc;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 ' + NOTE.tagFs + 'px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(tag, el.x + padX + tagM.w / 2, ty + tagM.h / 2 + 0.5);
    ctx.textAlign = 'left';
  }

  /* 正文（首行让位 tag） */
  ctx.fillStyle = '#1c2430';
  ctx.font = '400 ' + fs + 'px ' + FONT;
  lines.forEach((line, i) => {
    const lx = el.x + padX + (i === 0 && tag ? tagM.w + NOTE.tagGap : 0);
    ctx.fillText(line, lx, y + padY + i * lh + lh / 2 + 0.5);
  });
  return h;
}

function paintCard(ctx, el, y) {
  const w = el.w;
  const padX = CARD.padX, padY = CARD.padY;
  const lines = (function () {
    ctx.font = '400 ' + CARD.fs + 'px ' + FONT;
    return wrapLines(ctx, el.text || '', w - padX * 2);
  })();
  const h = Math.round(padY * 2 + 4 + CARD.circle + 3 + Math.max(1, lines.length) * CARD.lh);

  ctx.save();
  setShadow(ctx, 'rgba(180,140,0,.22)', 14, 4);
  roundRectPath(ctx, el.x + 0.75, y + 0.75, w - 1.5, h - 1.5, 10);
  ctx.fillStyle = '#fff8b8';
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, el.x + 0.75, y + 0.75, w - 1.5, h - 1.5, 10);
  ctx.strokeStyle = '#e8c93e';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  /* 编号圆 */
  ctx.textBaseline = 'middle';
  const cx = el.x + padX + CARD.circle / 2;
  const cy = y + padY + 4 + CARD.circle / 2;
  ctx.beginPath();
  ctx.arc(cx, cy, CARD.circle / 2, 0, Math.PI * 2);
  ctx.fillStyle = '#ff6a00';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 15px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(el.no || '①', cx, cy + 0.5);
  ctx.textAlign = 'left';

  /* 标题 */
  ctx.fillStyle = '#1c2430';
  ctx.font = '700 ' + CARD.titFs + 'px ' + FONT;
  ctx.fillText(el.title || '', el.x + padX + CARD.circle + 8, cy);

  /* 正文 */
  ctx.fillStyle = '#4a5568';
  ctx.font = '400 ' + CARD.fs + 'px ' + FONT;
  const startY = y + padY + 4 + CARD.circle + 3;
  lines.forEach((line, i) => {
    ctx.fillText(line, el.x + padX, startY + i * CARD.lh + CARD.lh / 2 + 0.5);
  });
  return h;
}

function paintPlaceholder(ctx, el) {
  ctx.save();
  roundRectPath(ctx, el.x, el.y, el.w, el.h, 10);
  ctx.fillStyle = '#f7faff';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.setLineDash([12, 8]);
  roundRectPath(ctx, el.x + 1.5, el.y + 1.5, el.w - 3, el.h - 3, 9);
  ctx.strokeStyle = '#a9c4ee';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#3d5d8f';
  ctx.font = '600 20px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('双击上传系统页面截图', el.x + el.w / 2, el.y + el.h / 2 - 12);
  ctx.fillStyle = '#6f8cb8';
  ctx.font = '400 14px ' + FONT;
  ctx.fillText('支持 PNG / JPG，上传后可拖动、缩放', el.x + el.w / 2, el.y + el.h / 2 + 22);
  ctx.textAlign = 'left';
}

async function paintImage(ctx, el, Assets) {
  let src = el.src || null;
  if (!src && el.assetId && Assets) src = await Assets.get(el.assetId);
  if (!src) { paintPlaceholder(ctx, el); return; }
  let img;
  try { img = await loadImage(src); } catch (err) { paintPlaceholder(ctx, el); return; }

  if (el.frame !== false) {
    ctx.save();
    setShadow(ctx, 'rgba(13,59,142,.18)', 36, 10);
    roundRectPath(ctx, el.x, el.y, el.w, el.h, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  roundRectPath(ctx, el.x, el.y, el.w, el.h, 10);
  ctx.clip();
  const scale = Math.max(el.w / img.width, el.h / img.height);
  const sw = el.w / scale, sh = el.h / scale;
  const sx = (img.width - sw) / 2, sy = (img.height - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, el.x, el.y, el.w, el.h);
  ctx.restore();

  if (el.frame !== false) {
    roundRectPath(ctx, el.x + 1, el.y + 1, el.w - 2, el.h - 2, 9);
    ctx.strokeStyle = '#d4e3ff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function paintHalo(ctx, el) {
  if (el.filled) {
    roundRectPath(ctx, el.x, el.y, el.w, el.h, 10);
    ctx.fillStyle = 'rgba(22,119,255,.06)';
    ctx.fill();
  }
  ctx.save();
  setShadow(ctx, 'rgba(22,119,255,.25)', 6, 0);
  roundRectPath(ctx, el.x + 1.75, el.y + 1.75, el.w - 3.5, el.h - 3.5, 8);
  ctx.strokeStyle = '#1677ff';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();
}

function paintText(ctx, el) {
  const fs = el.fontSize || 16;
  ctx.font = (el.bold ? '700 ' : '400 ') + fs + 'px ' + FONT;
  ctx.fillStyle = el.color || '#1c2430';
  ctx.textBaseline = 'middle';
  const lh = fs * 1.6;
  const lines = wrapLines(ctx, el.text || '', el.w);
  const align = el.align || 'left';
  ctx.textAlign = align;
  const ax = align === 'center' ? el.x + el.w / 2 : align === 'right' ? el.x + el.w : el.x;
  lines.forEach((line, i) => {
    ctx.fillText(line, ax, el.y + i * lh + lh / 2 + 0.5);
  });
  ctx.textAlign = 'left';
}

function paintRect(ctx, el) {
  const r = el.radius != null ? el.radius : 8;
  roundRectPath(ctx, el.x + 0.5, el.y + 0.5, el.w - 1, el.h - 1, r);
  if (el.fill && el.fill !== 'transparent') {
    ctx.fillStyle = el.fill;
    ctx.fill();
  }
  if (el.stroke && el.stroke !== 'transparent') {
    ctx.strokeStyle = el.stroke;
    ctx.lineWidth = el.strokeWidth || 2;
    ctx.stroke();
  }
}

function paintArrow(ctx, el) {
  const mx = (el.x1 + el.x2) / 2;
  ctx.beginPath();
  ctx.moveTo(el.x1, el.y1);
  ctx.bezierCurveTo(mx, el.y1, mx, el.y2, el.x2, el.y2);
  ctx.strokeStyle = '#ff7a00';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  /* 箭头三角：控制点与终点同 y，方向由 mx → x2 决定 */
  const dir = el.x2 >= mx ? 0 : Math.PI;
  const a = dir;
  const size = 9, halfW = 3.5;
  const tipX = el.x2, tipY = el.y2;
  const bx = tipX - Math.cos(a) * size;
  const by = tipY - Math.sin(a) * size;
  const px = -Math.sin(a) * halfW;
  const py = Math.cos(a) * halfW;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(bx + px, by + py);
  ctx.lineTo(bx - px, by - py);
  ctx.closePath();
  ctx.fillStyle = '#ff7a00';
  ctx.fill();
}

/* ---------------- 导出 PNG ---------------- */
async function exportPng(page, Assets) {
  const canvas = document.createElement('canvas');
  canvas.width = page.board.w;
  canvas.height = page.board.h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = page.board.bg || '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  /* 依次绘制（文本类高度动态，按 y 排序保证稳定；箭头最后画以覆盖在上层） */
  const els = page.elements;
  const textTypes = ['note', 'linkcard'];
  const notes = [];
  for (const el of els) {
    if (el.type === 'banner') paintBanner(ctx, el);
    else if (el.type === 'image') await paintImage(ctx, el, Assets);
    else if (el.type === 'note') { const h = paintNote(ctx, el, el.y); notes.push({ el, h }); }
    else if (el.type === 'linkcard') { const h = paintCard(ctx, el, el.y); notes.push({ el, h }); }
    else if (el.type === 'halo') paintHalo(ctx, el);
    else if (el.type === 'text') paintText(ctx, el);
    else if (el.type === 'rect') paintRect(ctx, el);
  }
  for (const el of els) {
    if (el.type === 'arrow') paintArrow(ctx, el);
  }

  /* 下载 */
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('画布导出失败');
  const safeTitle = (page.title || '原型标注').replace(/[\\/:*?"<>|]/g, '_');
  const a = document.createElement('a');
  a.download = safeTitle + '-标注版.png';
  a.href = URL.createObjectURL(blob);
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  return true;
}

/* ---------------- JSON 备份 / 导入 ---------------- */
async function backup(data) {
  const app = window.PANNO_APP || {};
  const AssetsRef = app.Assets;
  const assets = {};
  const ids = new Set();
  Object.values(data.pages).forEach((p) => {
    (p.elements || []).forEach((el) => {
      if (el.type === 'image' && el.assetId) ids.add(el.assetId);
    });
  });
  for (const id of ids) {
    if (AssetsRef) {
      const d = await AssetsRef.get(id);
      if (d) assets[id] = d;
    }
  }
  const payload = {
    v: 1,
    app: 'prototype-annotation',
    exportedAt: new Date().toISOString(),
    tree: data.tree,
    pages: data.pages,
    assets
  };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const name = '原型标注备份-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + '.json';
  const a = document.createElement('a');
  a.download = name;
  a.href = URL.createObjectURL(blob);
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  const n = Object.keys(assets).length;
  if (window.PANNO_APP && window.PANNO_APP.toast) window.PANNO_APP.toast('备份已导出（含 ' + n + ' 张图片）');
  return true;
}

async function importFile(file) {
  const text = await file.text();
  let d;
  try { d = JSON.parse(text); } catch (err) { throw new Error('不是有效的 JSON 文件'); }
  if (!d || !Array.isArray(d.tree) || !d.pages || typeof d.pages !== 'object') throw new Error('备份格式不正确');
  return d;
}

async function applyImport(imported, Assets) {
  const assets = imported.assets || {};
  for (const id of Object.keys(assets)) {
    await Assets.put(id, assets[id]);
  }
  delete imported.assets;
  imported.v = 1;
  imported.savedAt = Date.now();
}

window.PANNO_EXPORT = { png: exportPng, backup, importFile, applyImport };

})();
