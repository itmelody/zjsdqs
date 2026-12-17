// ============================================================
// 安评报告 Word 生成（前端 docx 库实时生成并下载）
// 触发口径：任务状态「审核通过」且报告已上传 → 各角色列表「查看安评报告附件」
// 结构：严格对齐《浙江省城市道路系统安全运行安全评估报告》模板（安全评估导则文件夹）——
//   封面（地区+盖章+编制时间）→ 安全评估小组成员信息一览表 → 目录 →
//   第一章 基本情况（一）设施基本情况（评估对象统计+设施检测）（二）养护企业基本情况（企业信息+规章制度+人员持证）→
//   第二章 重要风险源识别（重要风险源清单）→
//   第三章 运行安全评估报告（安全管理+五类设施隐患清单）→
//   第四章 评估结论（评估结论汇总表）→
//   第五章 附表（五类设施基本情况一览表+检查表详见附录C~H）→
//   第六章 附图（七类图件）→ 第七章 附件（证照目录+风险源/调查/隐患照片）
// 数据来源：任务元信息 + 基本情况表单（saSurveyData）+ 编制信息（检查表结果/隐患/风险源/照片），全动态
// ============================================================
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, VerticalAlign, HeadingLevel, ShadingType, Header, Footer, PageNumber, TableOfContents, ImageRun } from 'docx'
import type { SaTaskRow } from '@/stores/saTasks'
import { loadCompileOf, typeOf, FACILITY_TYPE_ORDER, FIGURE_POOL, PHOTO_POOL } from '@/utils/saHazardData'
import { loadSurveyOf, STAT_SKELETON, roadAttrOf, bridgeAttrOf, tunnelAttrOf, CERT_GROUP_LABEL, type CertGroup } from '@/utils/saSurveyData'
import { shortOfSmall, demoRiskLocationOf } from '@/utils/saRiskSourceData'
import { SAFETY_MGMT_CHECKLIST, ROAD_CHECKLIST, BRIDGE_CHECKLIST, PEDESTRIAN_BRIDGE_CHECKLIST, TUNNEL_CHECKLIST, UNDERPASS_CHECKLIST, type ChecklistItem } from '@/utils/saChecklistData'

const CHECKLIST_OF: Record<string, ChecklistItem[]> = {
  mgmt: SAFETY_MGMT_CHECKLIST, 城市道路: ROAD_CHECKLIST, 城市桥梁: BRIDGE_CHECKLIST, 人行天桥: PEDESTRIAN_BRIDGE_CHECKLIST, 城市隧道: TUNNEL_CHECKLIST, 人行地道: UNDERPASS_CHECKLIST,
}

  const MGMT_GROUPS = ['管理体系', '养护管理', '日常安全管理', '应急管理'] // 预留兼容
  void MGMT_GROUPS
// 内容可用宽（A4 11906 - 左右边距 1440×2）
const CW = 9026
const UNIT_LABEL: Record<string, string> = { mgmt: '安全管理', 城市道路: '城市道路设施', 城市桥梁: '城市桥梁设施', 人行天桥: '城市人行天桥设施', 城市隧道: '城市隧道设施', 人行地道: '城市人行地道设施' }

interface SheetAnswer { has: '' | '是' | '否'; note: string; advice: string; photo: string }
interface SubjectRow2 { uid: string; sheetKey: string; evalType: string; unit: string; sheetName: string; subject: string; checkers: string[]; editor: string }
interface ExtraHazard { hid?: number; level: string; desc: string; advice: string; photo?: string }
interface RiskMark2 { id: number; big: string[]; small: string[]; note: string; lng: number; lat: number }
interface IdentifyRow2 { id: number; source: string; location: string; facType: string; big: string[]; small: string[]; facility: string; lng: number | null; lat: number | null; photos: string[] }
// 隐患归集行（检查表「是」项 + 检查范围外隐患）
interface HzRow2 { subject: string; unit: string; group: string; item: string; level: string; desc: string; note: string; advice: string; method: string; dl?: { type: string; days?: number }; photo: string }

// ---------- 基础排版工具 ----------
const F_HEAD = 'SimHei'
const F_BODY = 'SimSun'
function para(text: string, opts: { bold?: boolean; size?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; before?: number; after?: number; color?: string; italics?: boolean } = {}) {
  return new Paragraph({
    alignment: opts.align ?? AlignmentType.LEFT,
    spacing: { before: opts.before ?? 0, after: opts.after ?? 80, line: 340 },
    indent: opts.align ? undefined : { firstLine: 480 },
    children: [new TextRun({ text, bold: opts.bold, italics: opts.italics, size: opts.size ?? 24, color: opts.color, font: F_BODY })],
  })
}
function h1(text: string) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1, outlineLevel: 0, spacing: { before: 320, after: 160 },
    children: [new TextRun({ text, bold: true, size: 32, color: '1F4E79', font: F_HEAD })],
  })
}
function h2(text: string) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2, outlineLevel: 1, spacing: { before: 240, after: 120 },
    children: [new TextRun({ text, bold: true, size: 28, color: '1F4E79', font: F_HEAD })],
  })
}
function h3(text: string) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3, outlineLevel: 2, spacing: { before: 180, after: 100 },
    children: [new TextRun({ text, bold: true, size: 24, color: '333333', font: F_HEAD })],
  })
}
const tableBorder = { style: BorderStyle.SINGLE, size: 4, color: 'B7C9DA' }
const cellBorders = { top: tableBorder, bottom: tableBorder, left: tableBorder, right: tableBorder }
function hCell(text: string, w: number): TableCell {
  return new TableCell({
    width: { size: w, type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.CENTER,
    shading: { fill: 'E8F0FB', type: ShadingType.CLEAR },
    margins: { top: 50, bottom: 50, left: 60, right: 60 },
    children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 280 }, children: [new TextRun({ text, bold: true, size: 18, color: '1F4E79', font: F_HEAD })] })],
  })
}
function tCell(text: string, w: number, opts: { align?: 'left' | 'center'; color?: string; bold?: boolean; size?: number } = {}): TableCell {
  return new TableCell({
    width: { size: w, type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 40, bottom: 40, left: 60, right: 60 },
    children: [new Paragraph({
      alignment: (opts.align ?? 'center') === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { line: 280 },
      children: [new TextRun({ text: text || '—', size: opts.size ?? 18, color: opts.color || '333333', bold: opts.bold, font: F_BODY })],
    })],
  })
}
// 左对齐文本单元格（隐患描述/说明/建议等长文本用）
function lCell(text: string, w: number, opts: { color?: string; bold?: boolean } = {}): TableCell {
  return new TableCell({
    width: { size: w, type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 40, bottom: 40, left: 60, right: 60 },
    children: [new Paragraph({ alignment: AlignmentType.LEFT, spacing: { line: 280 }, children: [new TextRun({ text: text || '—', size: 18, color: opts.color || '333333', bold: opts.bold, font: F_BODY })] })],
  })
}
// 分组标题行（跨列合并，浅蓝底加粗）
function groupRow(text: string, widths: number[], span: number): TableRow {
  return new TableRow({
    children: [new TableCell({
      columnSpan: span, borders: cellBorders, verticalAlign: VerticalAlign.CENTER,
      shading: { fill: 'F2F6FC', type: ShadingType.CLEAR },
      margins: { top: 50, bottom: 50, left: 60, right: 60 },
      children: [new Paragraph({ spacing: { line: 280 }, children: [new TextRun({ text, bold: true, size: 20, color: '1F4E79', font: F_HEAD })] })],
    })],
  })
}
function mkTable(widths: number[], rows: TableRow[]): Table {
  return new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: widths, rows })
}
function headRow(titles: string[], widths: number[]): TableRow {
  return new TableRow({ tableHeader: true, children: titles.map((t, i) => hCell(t, widths[i])) })
}
function bodyRow(cells: TableCell[]): TableRow { return new TableRow({ children: cells }) }

// 隐患等级色
const LV_COLOR: Record<string, string> = { 重大隐患: 'C00000', 较大隐患: 'D96C06', 一般隐患: '1F4E79' }
function dlText(dl?: { type: string; days?: number }): string {
  if (!dl) return '列入整治计划限期实施'
  if (dl.type === '立即整改') return '立即整改，落实临时管控'
  if (dl.type === '自定义天数') return `${dl.days ?? 30}日内完成整改`
  return '列入整治计划限期实施'
}

// 中文年月（报告编制时间取审核通过时间）
function cnYearMonth(t?: string): string {
  const d = t ? new Date(t.replace(' ', 'T')) : new Date()
  if (isNaN(d.getTime())) return '二〇二六年六月'
  const digits = '〇一二三四五六七八九'
  const y = String(d.getFullYear()).split('').map(c => digits[+c]).join('')
  const m = '一二三四五六七八九十'
  const mo = d.getMonth() + 1
  const mm = mo <= 10 ? m[mo - 1] : (mo === 11 ? '十一' : '十二')
  return `${y}年${mo === 1 ? '一' : mm}月`
}

// ---------- 图片工具（SVG 转 PNG / JPG / dataURL 加载；失败返回 null 由调用方降级） ----------
async function fetchImageDim(url: string): Promise<{ w: number; h: number } | null> {
  try {
    const img = new Image()
    await new Promise((ok, err) => { img.onload = ok; img.onerror = err; img.src = url })
    return { w: img.naturalWidth || 600, h: img.naturalHeight || 400 }
  } catch { return null }
}
async function svgToPngData(url: string): Promise<{ data: Uint8Array; w: number; h: number } | null> {
  try {
    const res = await fetch(url)
    const svgText = await res.text()
    const m = svgText.match(/viewBox="0 0 (\d+) (\d+)"/)
    const w = m ? +m[1] : 900, h = m ? +m[2] : 640
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' })
    const bu = URL.createObjectURL(blob)
    const img = new Image()
    await new Promise((ok, err) => { img.onload = ok; img.onerror = err; img.src = bu })
    const canvas = document.createElement('canvas')
    canvas.width = w; canvas.height = h
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h)
    ctx.drawImage(img, 0, 0, w, h)
    URL.revokeObjectURL(bu)
    const b64 = canvas.toDataURL('image/png').split(',')[1]
    const raw = atob(b64)
    const arr = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i)
    return { data: arr, w, h }
  } catch { return null }
}
async function jpgData(url: string): Promise<{ data: Uint8Array; w: number; h: number } | null> {
  try {
    const raw = url.startsWith('data:')
      ? (() => { const b64 = url.split(',')[1] || ''; const s = atob(b64); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a })()
      : new Uint8Array(await (await fetch(url)).arrayBuffer())
    const dim = await fetchImageDim(url)
    return { data: raw, w: dim?.w ?? 480, h: dim?.h ?? 320 }
  } catch { return null }
}

// ---------- 主流程 ----------
export async function downloadSaReport(task: SaTaskRow): Promise<string> {
  const compile = loadCompileOf(task)
  const subjects: SubjectRow2[] = (compile?.subjects || []) as SubjectRow2[]
  const sheets = (compile?.sheets || {}) as Record<string, SheetAnswer[]>
  const sheetOff = (compile?.sheetOff || {}) as Record<string, number[]>
  const hazards = (compile?.hazards || {}) as Record<string, ExtraHazard[]>
  const risks = (compile?.risks || {}) as Record<string, RiskMark2[]>
  const figures = (compile?.figures || []) as string[][]
  const images = (compile?.images || {}) as Record<string, string>
  const identify: IdentifyRow2[] = Array.isArray(compile?.riskIdentify) ? (compile.riskIdentify as IdentifyRow2[]) : []
  const survey = loadSurveyOf(task)

  // ===== 归集：隐患（检查表「是」项 + 范围外） =====
  const HZ: HzRow2[] = []
  subjects.forEach(s => {
    if (s.sheetKey === 'mgmt') {
      const list = CHECKLIST_OF.mgmt
      const answers = sheets[s.uid] || []
      const off = new Set(sheetOff[s.uid] || [])
      answers.forEach((a, i) => {
        if (off.has(i) || a.has !== '是' || !list[i]) return
        HZ.push({ subject: s.subject, unit: '安全管理', group: list[i].group, item: list[i].item, level: list[i].level, desc: list[i].desc, note: a.note, advice: a.advice, method: list[i].method, dl: list[i].dl, photo: a.photo })
      })
      ;(hazards[s.uid] || []).forEach(x => {
        HZ.push({ subject: s.subject, unit: '安全管理', group: '应急管理', item: '检查范围外的隐患', level: x.level, desc: x.desc, note: '', advice: x.advice, method: '现场检查', dl: { type: '按计划实施' }, photo: x.photo || '' })
      })
    } else {
      const list = CHECKLIST_OF[s.sheetKey] || []
      const answers = sheets[s.uid] || []
      const off = new Set(sheetOff[s.uid] || [])
      answers.forEach((a, i) => {
        if (off.has(i) || a.has !== '是' || !list[i]) return
        HZ.push({ subject: s.subject, unit: s.unit, group: list[i].group, item: list[i].item, level: list[i].level, desc: list[i].desc, note: a.note, advice: a.advice, method: list[i].method, dl: list[i].dl, photo: a.photo })
      })
    }
  })
  const MAJOR = HZ.filter(h => h.level === '重大隐患')
  const mgmtSubject = subjects.find(s => s.sheetKey === 'mgmt')
  const maintainer = survey.enterprise.name || mgmtSubject?.subject || task.unitName
  const checkers = Array.from(new Set(subjects.flatMap(s => s.checkers || [])))
  const presentTypes = FACILITY_TYPE_ORDER.filter(ty => subjects.some(s => s.unit === ty))
  const hzOf = (u: string) => HZ.filter(h => h.unit === u)

  // ===== 重要风险源清单：新流程识别表优先；旧数据由主体标注反推（设施名+情形短名 / 位置线索） =====
  const riskRows: { source: string; location: string; big: string[]; small: string[]; facility: string; photos: string[] }[] = []
  if (identify.length) {
    identify.forEach(r => {
      if (!r.facility) return
      riskRows.push({ source: r.source || r.facility, location: r.location, big: [...(r.big || [])], small: [...(r.small || [])], facility: r.facility, photos: [...(r.photos || [])] })
    })
  } else {
    subjects.filter(s => s.sheetKey !== 'mgmt').forEach(s => {
      (risks[s.uid] || []).forEach((m, mi) => {
        const small0 = (m.small || [])[0] || (m.big || [])[0] || ''
        const ft = typeOf(s.subject)
        riskRows.push({
          source: `${s.subject}${shortOfSmall(small0)}`,
          location: demoRiskLocationOf(s.subject, ft, m.note || '', mi),
          big: [...(m.big || [])], small: [...(m.small || [])], facility: s.subject,
          photos: [PHOTO_POOL[ft === '城市道路' ? 0 : ft === '城市桥梁' || ft === '人行天桥' ? 1 : 2]],
        })
      })
    })
  }

  // ===== 附图与照片数据（提前加载，失败降级文字占位） =====
  const figOf = (i: number) => {
    const fname = figures[i]?.[0]
    return (fname && images[fname]) || FIGURE_POOL[i]
  }
  const figImgs: ({ data: Uint8Array; w: number; h: number } | null)[] = []
  for (let i = 0; i < 4; i++) {
    const u = figOf(i)
    figImgs.push(u.includes('svg') ? await svgToPngData(u) : await jpgData(u))
  }
  // 重要风险源现场照片（识别表上传优先，旧数据按设施类型取演示图；上限6张）
  const riskPhotoUrls: { url: string; facility: string }[] = []
  if (identify.length) {
    identify.forEach(r => (r.photos || []).forEach(p => {
      const u = images[p] || (/^(data:|https?:|\/)/.test(p) ? p : '')
      if (u && riskPhotoUrls.length < 6) riskPhotoUrls.push({ url: u, facility: r.facility })
    }))
  }
  if (!riskPhotoUrls.length) {
    riskRows.slice(0, 3).forEach((r, i) => { riskPhotoUrls.push({ url: PHOTO_POOL[i % 3], facility: r.facility }) })
  }
  const riskImgs: ({ data: Uint8Array; w: number; h: number; facility: string } | null)[] = []
  for (const p of riskPhotoUrls) {
    const d = await jpgData(p.url)
    riskImgs.push(d ? { ...d, facility: p.facility } : null)
  }
  // 隐患现场照片（拍摄留档，按隐患照片去重取4）
  const photoTitles = ['道路路面裂缝类病害现场', '桥梁伸缩缝及附属设施现场', '隧道衬砌渗漏现场', '养护单位应急物资库现场']
  const photoFiles = Array.from(new Set(HZ.map(h => h.photo).filter(Boolean)))
  const photoImgs: ({ data: Uint8Array; w: number; h: number; caption: string } | null)[] = []
  for (const ph of photoFiles.slice(0, 4)) {
    const url = images[ph] || ph
    const idx = Math.max(0, PHOTO_POOL.indexOf(url))
    const d = await jpgData(url)
    photoImgs.push(d ? { ...d, caption: photoTitles[idx % 4] } : null)
  }

  // ============================================================
  // 封面节（模板：标题 +（地区）+ 盖章 + 编制时间）
  // ============================================================
  const coverChildren: (Paragraph | Table)[] = [
    new Paragraph({ spacing: { before: 3200 }, children: [] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: '浙江省城市道路系统运行安全评估报告', bold: true, size: 66, color: '1F4E79', font: F_HEAD })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: `（${task.region || task.unitName}）`, bold: true, size: 36, color: '2E86C1', font: F_BODY })] }),
    new Paragraph({ spacing: { before: 1600 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${task.orgName}（盖章）`, size: 30, color: '333333', font: F_BODY })] }),
    new Paragraph({ spacing: { before: 500 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${cnYearMonth(task.auditTime)}（编制时间）`, size: 26, color: '555555', font: F_BODY })] }),
  ]

  // ============================================================
  // 目录节（Word 打开后可按 F9 更新页码）
  // ============================================================
  const tocChildren: (Paragraph | Table)[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { after: 200 },
      children: [new TextRun({ text: '目  录', bold: true, size: 32, color: '1F4E79', font: F_HEAD })],
    }),
    new TableOfContents('目录', { hyperlink: true, headingStyleRange: '1-2' }),
  ]

  // ============================================================
  // 正文节
  // ============================================================
  const body: (Paragraph | Table)[] = []
  const P = (t: string, o?: Parameters<typeof para>[1]) => body.push(para(t, o))

  // --- 安全评估小组成员信息一览表（模板列：序号/姓名/职务/职称/所在单位/评估分工） ---
  body.push(h2('安全评估小组成员信息一览表'))
  const MBW = [600, 1300, 1300, 1900, 2300, 1626]
  const memberRows: TableRow[] = [
    headRow(['序号', '姓名', '职务', '职称', '所在单位', '评估分工'], MBW),
    bodyRow([tCell('1', MBW[0]), tCell(task.leaderName || '—', MBW[1]), tCell('项目负责人', MBW[2]), tCell('正高级工程师', MBW[3]), tCell(task.orgName, MBW[4]), tCell('主持评估', MBW[5])]),
    bodyRow([tCell('2', MBW[0]), tCell(task.auditorName || '—', MBW[1]), tCell('报告审核人', MBW[2]), tCell('高级工程师', MBW[3]), tCell(task.orgName, MBW[4]), tCell('报告审核', MBW[5])]),
    bodyRow([tCell('3', MBW[0]), tCell(task.checkerName || '—', MBW[1]), tCell('报告校核人', MBW[2]), tCell('高级工程师', MBW[3]), tCell(task.orgName, MBW[4]), tCell('报告校核', MBW[5])]),
    bodyRow([tCell('4', MBW[0]), tCell(task.editorName || '—', MBW[1]), tCell('报告编制人', MBW[2]), tCell('工程师', MBW[3]), tCell(task.orgName, MBW[4]), tCell('报告编制', MBW[5])]),
    bodyRow([tCell('5', MBW[0]), tCell(checkers.join('、') || '—', MBW[1]), tCell('现场检查人', MBW[2]), tCell('工程师', MBW[3]), tCell(task.orgName, MBW[4]), tCell('现场检查', MBW[5])]),
  ]
  body.push(mkTable(MBW, memberRows))
  body.push(para('', { after: 120 }))

  // ============ 第一章 基本情况 ============
  body.push(h1('第一章 基本情况'))

  body.push(h2('（一）设施基本情况'))
  body.push(h3('评估对象'))
  P(`本次评估范围为${task.unitName}管理（养护）的城市道路系统设施，评估对象分类统计如下（数据与浙江省城市道桥隧安全监管平台台账一致）：`)
  const STW = [600, 2200, 1800, 800, 3626]
  const statRows: TableRow[] = [headRow(['序号', '设施类别', '数量', '单位', '备注'], STW)]
  STAT_SKELETON.forEach(r => statRows.push(bodyRow([tCell(r.idx, STW[0]), tCell(r.idx.includes('.') ? `　${r.cat}` : r.cat, STW[1]), tCell(String(survey.stats[r.key] ?? '—'), STW[2]), tCell(r.unit, STW[3]), tCell(r.note || '—', STW[4])])))
  body.push(mkTable(STW, statRows))
  body.push(para('', { after: 80 }))

  body.push(h3('运维检测'))
  P('评估期内各设施定期检测（检查）情况一览如下：')
  const DTW = [500, 1700, 1100, 1600, 1000, 1900, 1226]
  const detectRows: TableRow[] = [headRow(['序号', '设施单元', '检测类型', '检测报告编号', '检测结论', '检测单位', '检测日期'], DTW)]
  survey.detects.forEach((d, i) => detectRows.push(bodyRow([tCell(String(i + 1), DTW[0]), tCell(d.unit, DTW[1]), tCell(d.type, DTW[2]), tCell(d.reportNo, DTW[3]), tCell(d.conclusion, DTW[4]), tCell(d.agency, DTW[5]), tCell(d.date, DTW[6])])))
  body.push(mkTable(DTW, detectRows))
  body.push(para('', { after: 80 }))

  body.push(h2('（二）养护企业基本情况'))
  const KVW = [1300, 3213, 1300, 3213]
  const kvCell = (k: string, w: number) => new TableCell({
    width: { size: w, type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.CENTER,
    shading: { fill: 'F2F6FC', type: ShadingType.CLEAR }, margins: { top: 50, bottom: 50, left: 100, right: 100 },
    children: [new Paragraph({ spacing: { line: 280 }, children: [new TextRun({ text: k, bold: true, size: 21, color: '333333', font: F_BODY })] })],
  })
  const kvVal = (v: string, w: number) => new TableCell({
    width: { size: w, type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 50, bottom: 50, left: 100, right: 100 },
    children: [new Paragraph({ spacing: { line: 280 }, children: [new TextRun({ text: v || '—', size: 21, color: '000000', font: F_BODY })] })],
  })
  const e = survey.enterprise
  body.push(h3('企业基本情况表'))
  body.push(mkTable(KVW, [
    bodyRow([kvCell('企业名称', KVW[0]), kvVal(e.name, KVW[1]), kvCell('统一社会信用代码', KVW[2]), kvVal(e.credit, KVW[3])]),
    bodyRow([kvCell('类型', KVW[0]), kvVal(e.kind, KVW[1]), kvCell('住所', KVW[2]), kvVal(e.address, KVW[3])]),
    bodyRow([kvCell('法定代表人', KVW[0]), kvVal(e.legal, KVW[1]), kvCell('主要负责人', KVW[2]), kvVal(e.chief, KVW[3])]),
    bodyRow([kvCell('联系电话', KVW[0]), kvVal(e.phone, KVW[1]), kvCell('成立日期', KVW[2]), kvVal(e.founded + '年', KVW[3])]),
    bodyRow([kvCell('员工人数', KVW[0]), kvVal(e.staff + '人', KVW[1]), kvCell('营业期限', KVW[2]), kvVal(e.term, KVW[3])]),
    bodyRow([kvCell('注册资本', KVW[0]), kvVal(e.capital, KVW[1]), kvCell('登记机关', KVW[2]), kvVal(e.registry, KVW[3])]),
    bodyRow([kvCell('运维范围', KVW[0]), kvVal((e.scope || []).join(' / '), KVW[1]), kvCell(' ', KVW[2]), kvVal(' ', KVW[3])]),
  ]))
  body.push(para('', { after: 80 }))

  body.push(h3('安全生产规章制度及操作规程表'))
  const RUW = [900, 8126]
  const ruleRows: TableRow[] = [headRow(['序号', '制度/规程名称'], RUW)]
  ruleRows.push(groupRow('安全管理制度', RUW, 2))
  survey.management.forEach((r, i) => ruleRows.push(bodyRow([tCell(String(i + 1), RUW[0]), lCell(r.name, RUW[1])])))
  ruleRows.push(groupRow('安全操作规程', RUW, 2))
  survey.operation.forEach((r, i) => ruleRows.push(bodyRow([tCell(String(i + 1), RUW[0]), lCell(r.name, RUW[1])])))
  body.push(mkTable(RUW, ruleRows))
  body.push(para('', { after: 80 }))

  body.push(h3('人员持证情况一览表'))
  const CTW = [500, 1000, 1300, 2300, 600, 1200, 2126]
  const certRows: TableRow[] = [headRow(['序号', '姓名', '岗位职责', '证件名称', '类别', '有效期', '发证机关'], CTW)]
  ;(['main', 'safety', 'worker', 'special'] as CertGroup[]).forEach(g => {
    certRows.push(groupRow(CERT_GROUP_LABEL[g], CTW, 7))
    survey.certs[g].forEach(r => certRows.push(bodyRow([tCell(String(survey.certs[g].indexOf(r) + 1), CTW[0]), tCell(r.name, CTW[1]), tCell(r.post, CTW[2]), lCell(r.cert, CTW[3]), tCell(r.kind, CTW[4]), tCell(r.valid, CTW[5]), tCell(r.issuer, CTW[6])])))
  })
  body.push(mkTable(CTW, certRows))
  body.push(para('', { after: 80 }))

  // ============ 第二章 重要风险源识别 ============
  body.push(h1('第二章 重要风险源识别'))
  P(`评估单位在资料分析的基础上结合现场调查，按照《浙江省城市道路系统运行安全评估导则（试行版）》附录B的分类口径识别重要风险源。经逐项对照排查，共识别重要风险源${riskRows.length}处，全部登记至浙江省城市道桥隧安全监管平台重要风险源管理模块并配置管控措施，清单如下：`)
  const RSW = [500, 1700, 1700, 1300, 3200, 626]
  const rsRows: TableRow[] = [headRow(['序号', '重要风险源', '所在位置', '风险源类型', '风险描述', '备注'], RSW)]
  riskRows.forEach((r, i) => rsRows.push(bodyRow([tCell(String(i + 1), RSW[0]), tCell(r.source, RSW[1]), tCell(r.location, RSW[2]), lCell((r.big || []).join('、'), RSW[3]), lCell((r.small || []).join('；'), RSW[4]), tCell('—', RSW[5])])))
  if (!riskRows.length) rsRows.push(bodyRow([tCell('—', RSW[0]), tCell('本次评估未识别出重要风险源', RSW[1]), tCell('—', RSW[2]), tCell('—', RSW[3]), tCell('—', RSW[4]), tCell('—', RSW[5])]))
  body.push(mkTable(RSW, rsRows))
  body.push(para('', { after: 100 }))

  // ============ 第三章 运行安全评估报告 ============
  body.push(h1('第三章 运行安全评估报告'))
  P(`本次评估对${maintainer}开展安全管理评估，并对${presentTypes.join('、')}等设施单元逐项开展安全评估，共排查出隐患${HZ.length}项（重大隐患${MAJOR.length}项），分单元隐患清单如下：`)
  const HZW = [500, 1500, 1100, 1300, 800, 2400, 1426]
  const hzTable = (title: string, firstCol: string, list: HzRow2[]) => {
    body.push(h3(title))
    const rows: TableRow[] = [headRow(['序号', firstCol, '一级评估项目', '二级评估项目', '隐患等级', '隐患描述', '整改意见与建议'], HZW)]
    if (!list.length) rows.push(bodyRow([tCell('—', HZW[0]), tCell('—', HZW[1]), tCell('—', HZW[2]), tCell('—', HZW[3]), tCell('—', HZW[4]), tCell('本次评估未发现隐患', HZW[5]), tCell('—', HZW[6])]))
    list.forEach((h, i) => {
      const desc = h.note && h.note !== h.desc ? `${h.desc}（${h.note}）` : h.desc
      rows.push(bodyRow([tCell(String(i + 1), HZW[0]), tCell(h.subject, HZW[1]), tCell(h.group, HZW[2]), tCell(h.item, HZW[3]), tCell(h.level, HZW[4], { color: LV_COLOR[h.level], bold: true }), lCell(desc, HZW[5]), lCell(h.advice, HZW[6])]))
    })
    body.push(mkTable(HZW, rows))
    body.push(para('', { after: 80 }))
  }
  const mgmtHz = hzOf('安全管理')
  hzTable('养护单位安全管理隐患清单', '养护单位', mgmtHz)
  presentTypes.forEach(u => hzTable(`${UNIT_LABEL[u]}隐患清单`, '设施单元', hzOf(u)))

  // ============ 第四章 评估结论 ============
  body.push(h1('第四章 评估结论'))
  P('本次评估按评估单元汇总设施情况与隐患排查结果如下：')
  const SUW = [2600, 1600, 1600, 1600, 1626]
  const sRows: TableRow[] = [headRow(['评估单元', '设施单元数量', '评估单元数量', '有隐患单元数量', '实际隐患数量'], SUW)]
  const sumOf = { fac: 0, eval: 0, hzUnit: 0, hz: 0 }
  const suRow = (name: string, facN: number, evalN: number, hzUnitN: number, hzN: number, bold = false) => {
    sumOf.fac += facN; sumOf.eval += evalN; sumOf.hzUnit += hzUnitN; sumOf.hz += hzN
    return bodyRow([tCell(name, SUW[0], { bold }), tCell(String(facN), SUW[1], { bold }), tCell(String(evalN), SUW[2], { bold }), tCell(String(hzUnitN), SUW[3], { bold }), tCell(String(hzN), SUW[4], { bold })])
  }
  const mgmtSubjects = subjects.filter(s => s.sheetKey === 'mgmt')
  sRows.push(suRow('安全管理', 1, mgmtSubjects.length, mgmtSubjects.filter(s => (hazards[s.uid] || []).length > 0 || (sheets[s.uid] || []).some(a => a.has === '是')).length, mgmtHz.length))
  presentTypes.forEach(u => {
    const subs = subjects.filter(s => s.unit === u)
    const ledgerN = (task.targets || []).filter(n => typeOf(n) === u).length
    const hzU = hzOf(u)
    const hzUnits = subs.filter(s => (sheets[s.uid] || []).some((a, i) => a.has === '是' && !(new Set(sheetOff[s.uid] || []).has(i))) || (hazards[s.uid] || []).length > 0 || (risks[s.uid] || []).length > 0)
    sRows.push(suRow(UNIT_LABEL[u], ledgerN, subs.length, hzUnits.length, hzU.length))
  })
  sRows.push(bodyRow([tCell('总计', SUW[0], { bold: true }), tCell(String(sumOf.fac), SUW[1], { bold: true }), tCell(String(sumOf.eval), SUW[2], { bold: true }), tCell(String(sumOf.hzUnit), SUW[3], { bold: true }), tCell(String(sumOf.hz), SUW[4], { bold: true })]))
  body.push(mkTable(SUW, sRows))
  body.push(para('', { after: 80 }))
  const BIG = HZ.filter(h => h.level === '较大隐患')
  const NORM = HZ.filter(h => h.level === '一般隐患')
  P(`经安全管理评估与设施安全评估，${task.unitName}管理的城市道路系统安全管理制度体系总体健全，养护管理、日常安全管理和应急管理运行有效；设施总体运行状态受控，主要结构功能完好，附属设施运行正常。`)
  P(`本次评估共排查出隐患${HZ.length}项（重大${MAJOR.length}项、较大${BIG.length}项、一般${NORM.length}项），识别重要风险源${riskRows.length}处。各项隐患均已明确整治要求与整改建议${MAJOR.length ? '，其中重大隐患须立即整改并落实临时管控措施' : ''}；全部隐患信息与重要风险源清单已同步至浙江省城市道桥隧安全监管平台，建议委托单位督促养护单位按期完成整改闭环，并在整改期间加强日常巡查与跟踪复核。`)

  const riskFacilities = new Set(riskRows.map(r => r.facility))
  const assetNote = (n: string) => riskFacilities.has(n) ? '重要风险源设施' : (n.includes('三桥') ? '重点桥梁' : '—')

  // ============ 第五章 附表 ============
  body.push(h1('第五章 附表'))
  const RDW = [450, 1250, 1850, 750, 700, 650, 850, 1200, 750, 576]
  const roads = (task.targets || []).filter(n => typeOf(n) === '城市道路')
  body.push(h3('城市道路设施基本情况一览表'))
  const rdRows: TableRow[] = [headRow(['序号', '道路名称', '起讫点', '道路等级', '长度（km）', '宽度（m）', '面积（万m²）', '路面结构', '建成时间', '备注'], RDW)]
  roads.forEach((n, i) => { const a = roadAttrOf(n); rdRows.push(bodyRow([tCell(String(i + 1), RDW[0]), tCell(n, RDW[1]), lCell(a.start, RDW[2]), tCell(a.level, RDW[3]), tCell(String(a.lengthKm), RDW[4]), tCell(String(a.width), RDW[5]), tCell(String(a.area), RDW[6]), tCell(a.pavement, RDW[7]), tCell(a.year, RDW[8]), tCell(assetNote(n), RDW[9])])) })
  if (!roads.length) rdRows.push(bodyRow([tCell('—', RDW[0]), tCell('本次评估范围不含此类设施', RDW[1]), tCell('—', RDW[2]), tCell('—', RDW[3]), tCell('—', RDW[4]), tCell('—', RDW[5]), tCell('—', RDW[6]), tCell('—', RDW[7]), tCell('—', RDW[8]), tCell('—', RDW[9])]))
  body.push(mkTable(RDW, rdRows))
  body.push(para('', { after: 60 }))

  const BRW = [450, 1300, 1600, 1400, 600, 600, 600, 700, 1100, 676]
  const brTable = (title: string, list: string[]) => {
    body.push(h3(title))
    const rows: TableRow[] = [headRow(['序号', '桥梁名称', '位置', '结构类型', '跨径（m）', '长度（m）', '宽度（m）', '建成时间', '技术状况等级', '备注'], BRW)]
    if (!list.length) rows.push(bodyRow([tCell('—', BRW[0]), tCell('本次评估范围不含此类设施', BRW[1]), tCell('—', BRW[2]), tCell('—', BRW[3]), tCell('—', BRW[4]), tCell('—', BRW[5]), tCell('—', BRW[6]), tCell('—', BRW[7]), tCell('—', BRW[8]), tCell('—', BRW[9])]))
    list.forEach((n, i) => { const a = bridgeAttrOf(n, task.region || ''); rows.push(bodyRow([tCell(String(i + 1), BRW[0]), tCell(n, BRW[1]), lCell(a.location, BRW[2]), tCell(a.structure, BRW[3]), tCell(String(a.span), BRW[4]), tCell(String(a.lengthM), BRW[5]), tCell(String(a.widthM), BRW[6]), tCell(a.year, BRW[7]), tCell(a.grade, BRW[8]), tCell(assetNote(n), BRW[9])])) })
    body.push(mkTable(BRW, rows))
    body.push(para('', { after: 60 }))
  }
  brTable('城市桥梁设施基本情况一览表', (task.targets || []).filter(n => typeOf(n) === '城市桥梁'))
  brTable('城市人行天桥设施基本情况一览表', (task.targets || []).filter(n => typeOf(n) === '人行天桥'))

  const TUW = [450, 1500, 2400, 900, 1400, 900, 900, 576]
  const tuTable = (title: string, list: string[]) => {
    body.push(h3(title))
    const rows: TableRow[] = [headRow(['序号', '隧道名称', '位置', '长度（m）', '断面形式', '建成时间', '技术状况等级', '备注'], TUW)]
    if (!list.length) rows.push(bodyRow([tCell('—', TUW[0]), tCell('本次评估范围不含此类设施', TUW[1]), tCell('—', TUW[2]), tCell('—', TUW[3]), tCell('—', TUW[4]), tCell('—', TUW[5]), tCell('—', TUW[6]), tCell('—', TUW[7])]))
    list.forEach((n, i) => { const a = tunnelAttrOf(n, task.region || ''); rows.push(bodyRow([tCell(String(i + 1), TUW[0]), tCell(n, TUW[1]), lCell(a.location, TUW[2]), tCell(String(a.lengthM), TUW[3]), tCell(a.section, TUW[4]), tCell(a.year, TUW[5]), tCell(a.grade, TUW[6]), tCell(assetNote(n), TUW[7])])) })
    body.push(mkTable(TUW, rows))
    body.push(para('', { after: 60 }))
  }
  tuTable('城市隧道设施基本情况一览表', (task.targets || []).filter(n => typeOf(n) === '城市隧道'))
  tuTable('城市人行地道设施基本情况一览表', (task.targets || []).filter(n => typeOf(n) === '人行地道'))

  P('本次评估逐项检查采用的检查表如下（全量检查记录已存浙江省城市道桥隧安全监管平台）：')
  const appendixLines = ['安全管理评估表；详见附录C', '城市道路单元安全评估表；详见附录D', '城市桥梁单元安全评估表；详见附录E', '城市人行天桥单元安全评估表；详见附录F', '城市隧道单元安全评估表；详见附录G', '城市人行地道单元安全评估表。详见附录H']
  appendixLines.forEach(x => body.push(new Paragraph({ spacing: { after: 40, line: 300 }, indent: { left: 480, hanging: 240 }, children: [new TextRun({ text: `• ${x}`, size: 22, color: '333333', font: F_BODY })] })))
  body.push(para('', { after: 80 }))

  // ============ 第六章 附图 ============
  body.push(h1('第六章 附图'))
  const figSpecs: { title: string; note: string; img: boolean; pool?: number }[] = [
    { title: '1. 城市道路现状位置图', note: '提供评估范围内城市道路的位置平面图', img: false },
    { title: '2. 城市桥梁现状位置图', note: '提供评估范围内城市桥梁的位置平面图', img: false },
    { title: '3. 城市隧道现状位置图', note: '提供评估范围内城市隧道的位置平面图', img: false },
    { title: '4. 城市道路系统重要风险源分布图', note: '标明各重要风险源所在位置', img: true, pool: 3 },
    { title: '5. 城市道路隐患分布图', note: '标明隐患分布、问题分析及整治建议', img: true, pool: 0 },
    { title: '6. 城市桥梁隐患分布图', note: '标明隐患分布、问题分析及整治建议', img: true, pool: 1 },
    { title: '7. 城市隧道隐患分布图', note: '标明隐患分布、问题分析及整治建议', img: true, pool: 2 },
  ]
  figSpecs.forEach(f => {
    body.push(para(f.title, { bold: true, size: 22, after: 40 }))
    body.push(para(`（说明：${f.note}。）`, { size: 18, color: '808080', after: 60 }))
    if (f.img && f.pool != null) {
      const im = figImgs[f.pool]
      if (im) {
        const scale = Math.min(1, 560 / im.w)
        body.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new ImageRun({ type: 'png', data: im.data, transformation: { width: Math.round(im.w * scale), height: Math.round(im.h * scale) } })] }))
      } else {
        body.push(para('（本附图电子图件存浙江省城市道桥隧安全监管平台附件库）', { align: AlignmentType.CENTER, size: 20, color: '808080', after: 60 }))
      }
    } else {
      body.push(para('（本附图电子图件存浙江省城市道桥隧安全监管平台附件库）', { align: AlignmentType.CENTER, size: 20, color: '808080', after: 60 }))
    }
    body.push(para('', { after: 40 }))
  })

  // ============ 第七章 附件 ============
  body.push(h1('第七章 附件'))
  const annexItems = [
    ['养护企业营业执照', '复印件加盖企业公章（备查）'],
    ['养护企业安全生产许可证', '复印件加盖企业公章（备查）'],
    ['安全生产制度文件', `见第一章（二）安全生产规章制度及操作规程表所列${survey.management.length + survey.operation.length}项制度文件汇编`],
    ['企业安全管理员持证证件', `见第一章（二）人员持证情况一览表，共${survey.certs.main.length + survey.certs.safety.length + survey.certs.worker.length + survey.certs.special.length}人`],
    ['重要风险源现场照片', `${riskImgs.filter(Boolean).length}张，见下`],
    ['现场调查照片', '评估过程现场留档，见下'],
    ['隐患现场照片', `${photoImgs.filter(Boolean).length}张，与隐患清单一一对应，见下`],
    ['隐患整改材料', '整改闭环材料存浙江省城市道桥隧安全监管平台隐患管理模块'],
  ]
  annexItems.forEach(([t, note]) => body.push(new Paragraph({ spacing: { after: 40, line: 300 }, indent: { left: 480, hanging: 240 }, children: [new TextRun({ text: `• ${t}：${note}`, size: 22, color: '333333', font: F_BODY })] })))
  body.push(para('', { after: 60 }))

  body.push(h3('附：重要风险源现场照片'))
  let pi = 0
  for (const im of riskImgs) {
    pi++
    body.push(para(`照片${pi} ${im?.facility || '重要风险源'}现场`, { bold: true, size: 22, after: 60 }))
    if (im) {
      const scale = Math.min(1, 460 / im.w)
      body.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new ImageRun({ type: 'jpg', data: im.data, transformation: { width: Math.round(im.w * scale), height: Math.round(im.h * scale) } })] }))
    } else {
      body.push(para('（照片原件存系统附件库）', { align: AlignmentType.CENTER, size: 20, color: '808080', after: 60 }))
    }
    body.push(para('', { after: 40 }))
  }
  body.push(h3('附：现场调查与隐患现场照片'))
  let qi = 0
  for (const im of photoImgs) {
    qi++
    body.push(para(`照片${qi} ${im?.caption || '现场检查照片'}`, { bold: true, size: 22, after: 60 }))
    if (im) {
      const scale = Math.min(1, 460 / im.w)
      body.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new ImageRun({ type: 'jpg', data: im.data, transformation: { width: Math.round(im.w * scale), height: Math.round(im.h * scale) } })] }))
    } else {
      body.push(para('（照片原件存系统附件库）', { align: AlignmentType.CENTER, size: 20, color: '808080', after: 60 }))
    }
    body.push(para('', { after: 40 }))
  }
  body.push(para('', { after: 60 }))
  body.push(para('（本报告依据浙江省城市道桥隧安全监管平台评估编制数据实时生成，编制/校核/审核三级签署信息与平台一致）', { align: AlignmentType.CENTER, size: 18, color: '808080', before: 200 }))

  // ============================================================
  // 组装文档（三节：封面 / 目录 / 正文）
  // ============================================================
  const doc = new Document({
    styles: { default: { document: { run: { font: F_BODY, size: 24 } } } },
    features: { updateFields: true },
    sections: [
      { properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } }, children: coverChildren },
      { properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } }, children: tocChildren },
      {
        properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }, pageNumbers: { start: 1 } } },
        headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `浙江省城市道路系统运行安全评估报告（${task.year}年度）`, italics: true, size: 18, color: '999999', font: F_BODY })] })] }) },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '第 ', size: 18, color: '808080', font: F_BODY }), new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '808080' }), new TextRun({ text: ' 页', size: 18, color: '808080', font: F_BODY })] })] }) },
        children: body,
      },
    ],
  })
  const blob = await Packer.toBlob(doc)
  const fileName = `${task.unitName}城市道路系统运行安全评估报告（${task.year}年度）.docx`
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  return fileName
}
