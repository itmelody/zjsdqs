/**
 * 页面评论共享服务（道桥隧监管系统 · 说明/评论多人共享）
 * - 数据模型：页面评论锚点 mark（含完整评论串）+ 页面级 key
 *   mark 结构与前端 PcMark 一致：{ id, pagePath, pageTitle, belongModal?, x, y, resolved, createdAt, updatedAt, comments: [] }
 * - REST API（均返回 JSON）：
 *   GET  /api/comment-marks            → 全部锚点（跨页面，供说明列表聚合）
 *   GET  /api/comment-marks?path=/x    → 指定页面锚点
 *   POST /api/comment-marks            → 新增锚点 { mark }
 *   PUT  /api/comment-marks/:id        → 整体更新锚点（回复/状态/拖动定位，前端提交完整对象）
 *   DELETE /api/comment-marks/:id      → 删除锚点
 *   GET  /api/comment-settings         → 共享设置（如已录入的需求编码列表）
 *   PUT  /api/comment-settings         → 保存设置（浅合并，白名单字段校验，SSE 广播 settings 事件）
 * - SSE：GET /api/comment-events → 任一客户端增删改后推送 { action, id, path } 给所有在线客户端
 * - 附件：评论截图/文件图片以前端 base64 内嵌在 mark.comments 内（无独立附件上传）
 * - 存储：JSON 文件（server-comment/data/marks.json），与项目管理系统同款模式，兼容 Node 16，无原生依赖
 * - 启动：node index.js （默认端口 5280，PORT 环境变量可覆盖）
 */
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const DB_FILE = path.join(DATA_DIR, 'marks.json')
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json')
fs.mkdirSync(DATA_DIR, { recursive: true })

const PORT = Number(process.env.PORT || 5280)
const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '64mb' })) // 评论可含 base64 截图

/* ============ 存储 ============ */
function readAll() {
  try {
    const arr = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}
function writeAll(rows) {
  // 原子写：先写临时文件再 rename，避免并发写坏
  const tmp = DB_FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2))
  fs.renameSync(tmp, DB_FILE)
}

/* ============ 共享设置（说明列表·设置页） ============ */
function readSettings() {
  try {
    const obj = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'))
    return obj && typeof obj === 'object' ? obj : {}
  } catch {
    return {}
  }
}
function writeSettings(obj) {
  const tmp = SETTINGS_FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2))
  fs.renameSync(tmp, SETTINGS_FILE)
}
// 白名单字段：只接受已知结构，其余丢弃（防止脏数据入文件）
function sanitizeSettings(body) {
  const out = {}
  if (body && Array.isArray(body.linkedReqCodes)) {
    out.linkedReqCodes = [...new Set(body.linkedReqCodes.filter((c) => typeof c === 'string'))]
  }
  return out
}

/* ============ SSE ============ */
let sseClients = []
function broadcast(event) {
  const payload = `data: ${JSON.stringify({ ...event, t: Date.now() })}\n\n`
  for (const c of sseClients) {
    try { c.write(payload) } catch { /* 断开的连接由 heartbeat 清理 */ }
  }
}
setInterval(() => {
  sseClients = sseClients.filter((c) => {
    try { c.write(': ping\n\n'); return true } catch { return false }
  })
}, 15000)

/* ============ 校验 ============ */
function validateMark(m) {
  if (!m || typeof m !== 'object') return 'mark 格式错误'
  if (!m.id || typeof m.id !== 'string') return '缺少 id'
  if (typeof m.x !== 'number' || typeof m.y !== 'number') return '坐标错误'
  if (!Array.isArray(m.comments)) return 'comments 应为数组'
  for (const c of m.comments) {
    if (!c || typeof c !== 'object' || typeof c.text !== 'string') return '评论格式错误'
    // base64 截图体积保护（单条 < 8MB）
    const imgBytes = (c.images || []).reduce((s, i) => s + (typeof i === 'string' ? i.length : 0), 0)
    if (imgBytes > 8 * 1024 * 1024) return '单条评论图片过大'
  }
  return null
}

/* ============ 路由 ============ */
app.get('/api/comment-marks', (req, res) => {
  const { path: p } = req.query
  const rows = readAll()
  res.json(p ? rows.filter((m) => m.pagePath === p) : rows)
})

app.post('/api/comment-marks', (req, res) => {
  const m = req.body && req.body.mark ? req.body.mark : req.body
  const err = validateMark(m)
  if (err) return res.status(400).json({ error: err })
  const rows = readAll()
  if (rows.some((r) => r.id === m.id)) return res.status(409).json({ error: '锚点已存在' })
  m.updatedAt = Date.now()
  if (!m.createdAt) m.createdAt = m.updatedAt
  rows.push(m)
  writeAll(rows)
  broadcast({ action: 'create', id: m.id, path: m.pagePath })
  res.status(201).json(m)
})

app.put('/api/comment-marks/:id', (req, res) => {
  const m = req.body && req.body.mark ? req.body.mark : req.body
  const err = validateMark(m)
  if (err) return res.status(400).json({ error: err })
  if (m.id !== req.params.id) return res.status(400).json({ error: 'id 不一致' })
  const rows = readAll()
  const idx = rows.findIndex((r) => r.id === m.id)
  if (idx < 0) return res.status(404).json({ error: '锚点不存在' })
  m.updatedAt = Date.now()
  rows[idx] = m
  writeAll(rows)
  broadcast({ action: 'update', id: m.id, path: m.pagePath })
  res.json(m)
})

app.delete('/api/comment-marks/:id', (req, res) => {
  const rows = readAll()
  const idx = rows.findIndex((r) => r.id === req.params.id)
  if (idx < 0) return res.status(404).json({ error: '锚点不存在' })
  const [removed] = rows.splice(idx, 1)
  writeAll(rows)
  broadcast({ action: 'delete', id: removed.id, path: removed.pagePath })
  res.json({ ok: true })
})

/* ============ 共享设置路由 ============ */
app.get('/api/comment-settings', (_req, res) => {
  res.json(readSettings())
})

app.put('/api/comment-settings', (req, res) => {
  const clean = sanitizeSettings(req.body || {})
  const next = { ...readSettings(), ...clean, updatedAt: Date.now() }
  writeSettings(next)
  broadcast({ action: 'settings' })
  res.json(next)
})

app.get('/api/comment-events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no', // nginx 反代不缓冲
  })
  res.write('retry: 5000\n\n')
  res.write(': connected\n\n')
  sseClients.push(res)
  req.on('close', () => { sseClients = sseClients.filter((c) => c !== res) })
})

// 附件直链：/api/comment-files/:markId/:commentId/:idx → 返回该附件的 data URL 内容（供 PDF iframe / Office Online 预览）
// 附件以 base64 内嵌在 mark.comments[].files[].blob，此接口将其还原为可访问的文件响应
// 缓存策略：附件可能被删除后重新上传（同 URL 内容已换），禁止 max-age 强缓存——否则浏览器 24h 内一直拿旧版；
// 改用 no-cache + ETag（内容 md5）协商：内容没变 304 省流量，变了立刻拿新版
app.get('/api/comment-files/:markId/:commentId/:idx', (req, res) => {
  const { markId, commentId, idx } = req.params
  const rows = readAll()
  const m = rows.find((r) => r.id === markId)
  if (!m) return res.status(404).json({ error: '锚点不存在' })
  const c = (m.comments || []).find((x) => x.id === commentId)
  if (!c) return res.status(404).json({ error: '评论不存在' })
  const f = (c.files || [])[Number(idx)]
  if (!f || !f.blob || !String(f.blob).startsWith('data:')) return res.status(404).json({ error: '附件不存在或已失效' })
  const dataUrl = String(f.blob)
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
  const buf = Buffer.from(base64, 'base64')
  const etag = '"' + crypto.createHash('md5').update(buf).digest('hex') + '"'
  if (req.headers['if-none-match'] === etag) {
    return res.writeHead(304, { ETag: etag, 'Cache-Control': 'no-cache' }).end()
  }
  res.writeHead(200, {
    'Content-Type': f.type || 'application/octet-stream',
    'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(f.name)}`,
    'Content-Length': buf.length,
    'Cache-Control': 'no-cache',
    ETag: etag,
  })
  res.end(buf)
})

// 健康检查
app.get('/api/comment-health', (_req, res) => res.json({ ok: true, count: readAll().length }))

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[comment-server] listening on :${PORT}, marks=${readAll().length}`)
})
