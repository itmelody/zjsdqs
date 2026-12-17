// ============================================================
// 安评报告 Word 生成（前端 docx 库实时生成并下载）· 详细版
// 触发口径：任务状态「审核通过」且报告已上传 → 各角色列表「查看安评报告附件」
// 模板结构：严格对齐《浙江省城市道路系统运行安全评估导则（试行版）》附录I 评估报告编制大纲
//   封面 → 安全评估小组成员表（编制/校核/审核三级签署，参考燃气安评报告版式）→ 目录 →
//   第1章 总则 / 第2章 基本概况 / 第3章 重要风险源识别 / 第4章 安全管理评估 /
//   第5章 设施评估 / 第6章 评估结论（隐患整治清单）/ 第7章 附件（附图+现场照片）
// 数据来源：任务元信息 + 编制信息（检查表逐项结果、隐患、风险源、附图、照片），全动态
// ============================================================
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, VerticalAlign, HeadingLevel, ShadingType, Header, Footer, PageNumber, TableOfContents, ImageRun } from 'docx'
import type { SaTaskRow } from '@/stores/saTasks'
import { loadCompileOf, FACILITY_TYPE_ORDER, FIGURE_POOL, PHOTO_POOL } from '@/utils/saHazardData'
import { SAFETY_MGMT_CHECKLIST, ROAD_CHECKLIST, BRIDGE_CHECKLIST, PEDESTRIAN_BRIDGE_CHECKLIST, TUNNEL_CHECKLIST, UNDERPASS_CHECKLIST, type ChecklistItem } from '@/utils/saChecklistData'

const CHECKLIST_OF: Record<string, ChecklistItem[]> = {
  mgmt: SAFETY_MGMT_CHECKLIST, 城市道路: ROAD_CHECKLIST, 城市桥梁: BRIDGE_CHECKLIST, 人行天桥: PEDESTRIAN_BRIDGE_CHECKLIST, 城市隧道: TUNNEL_CHECKLIST, 人行地道: UNDERPASS_CHECKLIST,
}
const GROUP_OF: Record<string, string> = {
  城市道路: '城市道路', 城市桥梁: '城市桥梁（含人行天桥）', 人行天桥: '城市桥梁（含人行天桥）',
  城市隧道: '城市隧道（含人行地道）', 人行地道: '城市隧道（含人行地道）',
}
// 检查表附表名（附表口径）
const SHEET_APPENDIX: Record<string, string> = {
  mgmt: '附表1 安全管理评估表', 城市道路: '附表2 城市道路单元安全评估表', 城市桥梁: '附表3 城市桥梁单元安全评估表',
  人行天桥: '附表4 城市人行天桥单元安全评估表', 城市隧道: '附表5 城市隧道单元安全评估表', 人行地道: '附表6 城市人行地道单元安全评估表',
}
const MGMT_GROUPS = ['管理体系', '养护管理', '日常安全管理', '应急管理']
// 内容可用宽（A4 11906 - 左右边距 1440×2）
const CW = 9026

interface SheetAnswer { has: '' | '是' | '否'; note: string; advice: string; photo: string }
interface SubjectRow2 { uid: string; sheetKey: string; evalType: string; unit: string; sheetName: string; subject: string; checkers: string[]; editor: string }
interface ExtraHazard { hid?: number; level: string; desc: string; advice: string; photo?: string }
interface RiskMark2 { id: number; big: string[]; small: string[]; note: string; lng: number; lat: number }
// 隐患归集行（与 collectHazards 同口径：检查表「是」项 + 检查范围外隐患）
interface HzRow2 { subject: string; unit: string; group: string; item: string; level: string; desc: string; note: string; advice: string; method: string; dl?: { type: string; days?: number }; photo: string }
interface RsRow2 { subject: string; unit: string; big: string[]; small: string[]; note: string }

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
// 左对齐文本单元格（隐患描述/情况说明/建议等长文本用）
function lCell(text: string, w: number, opts: { color?: string; bold?: boolean } = {}): TableCell {
  return new TableCell({
    width: { size: w, type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 40, bottom: 40, left: 60, right: 60 },
    children: [new Paragraph({ alignment: AlignmentType.LEFT, spacing: { line: 280 }, children: [new TextRun({ text: text || '—', size: 18, color: opts.color || '333333', bold: opts.bold, font: F_BODY })] })],
  })
}
function mkTable(widths: number[], rows: TableRow[]): Table {
  return new Table({
    width: { size: CW, type: WidthType.DXA },
    columnWidths: widths,
    rows,
  })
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

// 中文年月（报告出具时间取审核通过时间）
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

// ---------- 图片工具（SVG 转 PNG / JPG 加载；失败返回 null 由调用方降级） ----------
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
    const res = await fetch(url)
    const buf = new Uint8Array(await res.arrayBuffer())
    const dim = await fetchImageDim(url)
    return { data: buf, w: dim?.w ?? 480, h: dim?.h ?? 320 }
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

  // ===== 归集：隐患（检查表「是」项 + 范围外）/ 风险源 =====
  const HZ: HzRow2[] = []
  const RS: RsRow2[] = []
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
      ;(risks[s.uid] || []).forEach(m => RS.push({ subject: s.subject, unit: s.unit, big: m.big || [], small: m.small || [], note: m.note || '' }))
    }
  })
  const MAJOR = HZ.filter(h => h.level === '重大隐患')
  const BIG = HZ.filter(h => h.level === '较大隐患')
  const NORM = HZ.filter(h => h.level === '一般隐患')
  const mgmtSubject = subjects.find(s => s.sheetKey === 'mgmt')
  const maintainer = mgmtSubject?.subject || task.unitName
  const checkers = Array.from(new Set(subjects.flatMap(s => s.checkers || [])))
  const presentTypes = FACILITY_TYPE_ORDER.filter(ty => subjects.some(s => s.unit === ty))
  const facOf = (u: string) => subjects.filter(s => s.unit === u)
  const hzOf = (u: string) => HZ.filter(h => h.unit === u)
  const nFac: Record<string, number> = {}
  presentTypes.forEach(u => { nFac[u] = facOf(u).length })
  const nTotal = Object.values(nFac).reduce((a, b) => a + b, 0)
  const evalRange = task.evalStart && task.evalEnd ? `${task.evalStart}至${task.evalEnd}` : '以任务委托口径为准'

  // ===== 附图与照片数据（提前加载，失败降级文字占位） =====
  const figTitles = ['城市道路隐患分布图', '城市桥梁（含人行天桥）隐患分布图', '城市隧道（含人行地道）隐患分布图', '重点设施平面布置图及隐患分布图']
  const figImgs: ({ data: Uint8Array; w: number; h: number } | null)[] = []
  for (let i = 0; i < 4; i++) {
    const fname = figures[i]?.[0]
    const url = fname ? images[fname] : FIGURE_POOL[i]
    const u = url || FIGURE_POOL[i]
    figImgs.push(u.endsWith('.svg') || u.includes('svg') ? await svgToPngData(u) : await jpgData(u))
  }
  const photoTitles = ['道路路面裂缝类病害现场', '桥梁伸缩缝及附属设施现场', '隧道衬砌渗漏现场', '养护单位应急物资库现场']
  const photoFiles = Array.from(new Set(HZ.map(h => h.photo).filter(Boolean)))
  const photoImgs: ({ data: Uint8Array; w: number; h: number; caption: string } | null)[] = []
  for (const ph of photoFiles.slice(0, 4)) {
    const url = images[ph]
    if (!url) { photoImgs.push(null); continue }
    const idx = Math.max(0, PHOTO_POOL.indexOf(url))
    const d = await jpgData(url)
    photoImgs.push(d ? { ...d, caption: photoTitles[idx % 4] } : null)
  }

  // ============================================================
  // 封面节
  // ============================================================
  const coverChildren: (Paragraph | Table)[] = [
    new Paragraph({ spacing: { before: 3200 }, children: [] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [new TextRun({ text: '城市道路系统运行安全评估报告', bold: true, size: 72, color: '1F4E79', font: F_HEAD })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: `委托单位：${task.unitName} · ${task.year}年度`, size: 36, color: '2E86C1', font: F_BODY })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: '依据《浙江省城市道路系统运行安全评估导则（试行版）》编制', italics: true, size: 24, color: '5D6D7E', font: F_BODY })] }),
    new Paragraph({ spacing: { before: 1400 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: `评估单位：${task.orgName}（盖章）`, size: 28, color: '333333', font: F_BODY })] }),
    new Paragraph({ spacing: { before: 500 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: cnYearMonth(task.auditTime), size: 24, color: '555555', font: F_BODY })] }),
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

  // --- 安全评估小组成员表 ---
  P('本报告依据《浙江省城市道路系统运行安全评估导则（试行版）》及附录I评估报告编制大纲编制，评估过程依托浙江省城市道桥隧安全监管平台实施全程数字化管理。', { after: 160 })
  body.push(h2('安全评估小组成员'))
  const MW = [1600, 1700, 4726, 1000]
  const memberRows: TableRow[] = [
    headRow(['成员职责', '姓名', '职称及执业资格', '签章'], MW),
    bodyRow([tCell('项目负责人', MW[0]), tCell(task.leaderName || '—', MW[1]), tCell('注册土木工程师（道路工程）·正高级工程师', MW[2]), tCell(' ', MW[3])]),
    bodyRow([tCell('报告审核人', MW[0]), tCell(task.auditorName || '—', MW[1]), tCell('高级工程师', MW[2]), tCell(' ', MW[3])]),
    bodyRow([tCell('报告校核人', MW[0]), tCell(task.checkerName || '—', MW[1]), tCell('高级工程师', MW[2]), tCell(' ', MW[3])]),
    bodyRow([tCell('报告编制人', MW[0]), tCell(task.editorName || '—', MW[1]), tCell('工程师', MW[2]), tCell(' ', MW[3])]),
    bodyRow([tCell('现场检查人', MW[0]), tCell(checkers.join('、') || '—', MW[1]), tCell('工程师', MW[2]), tCell(' ', MW[3])]),
  ]
  body.push(mkTable(MW, memberRows))
  body.push(para('', { after: 120 }))

  // ============ 第1章 总则 ============
  body.push(h1('第1章 总则'))
  body.push(h2('1.1 概述'))
  P(`根据《浙江省城市道路系统运行安全评估导则（试行版）》关于城市道路系统运行安全评估每三年实施一次的规定（3.0.2条），受${task.unitName}委托（委托时间${task.createTime}），${task.orgName}承担了${task.region || ''}城市道路系统运行安全评估工作。本次评估为${task.year}年度评估，评估期限为${evalRange}。`)
  P('评估工作按照导则规定的程序实施，包括前期准备、安全管理评估、设施安全评估、提出整治和管控建议、编制评估报告五个阶段。评估成果已按导则5.0.2条要求，将本次评估发现的重要风险源和隐患信息形成清单，同步至浙江省城市道桥隧安全监管平台。')
  body.push(h2('1.2 评估对象'))
  P(`本次评估范围与委托单位${task.unitName}管理范围保持一致，评估对象为其管理的${nTotal}座（处）城市道路、桥梁、隧道及其附属设施，涵盖${presentTypes.join('、')}五类设施单元。评估对象构成统计如下表。`)
  const T12W = [3008, 3009, 3009]
  const rows12: TableRow[] = [headRow(['设施类别', '数量（座/处）', '备注'], T12W)]
  const T12NOTE: Record<string, string> = { 城市道路: '含快速路、主干路、次干路、支路', 城市桥梁: '含跨河桥、立交桥、高架桥', 人行天桥: '归入城市桥梁（含人行天桥）评估单元', 城市隧道: '归入城市隧道（含人行地道）评估单元', 人行地道: '含人行过街地道、下穿通道' }
  presentTypes.forEach(u => rows12.push(bodyRow([tCell(u, T12W[0]), tCell(String(nFac[u]), T12W[1]), tCell(T12NOTE[u], T12W[2])])))
  rows12.push(bodyRow([tCell('合计', T12W[0], { bold: true }), tCell(String(nTotal), T12W[1], { bold: true }), tCell(`另含养护单位安全管理评估1项`, T12W[2])]))
  body.push(mkTable(T12W, rows12))
  body.push(para('', { after: 80 }))
  P(`同时，按照导则4.2.2条要求，对${maintainer}开展了安全管理评估，安全管理评估覆盖上述全部设施管理范围。`)
  body.push(h2('1.3 评估原则与方法'))
  P('本次评估遵循科学、客观、公正、实用的原则，以资料收集与现场核查相结合、定性判断与定量统计相结合的方式开展，评估方法按导则第4章执行：')
  P('1. 前期准备：明确评估范围和对象，向管理机构、养护单位收集安全管理资料、设施基础资料、隐患排查资料、维修资料、检测报告、物联监测资料等（清单参照导则附录A），并对资料的真实性和完整性进行核查；对基础资料缺乏的设施开展必要的现场调查。', { size: 22 })
  P('2. 安全管理评估：按照导则附录C安全管理评估表内容逐项检查和评估，内容覆盖管理体系、养护管理、日常安全管理、应急管理四个方面，检查方式包括查阅资料、人员访谈和现场检查。', { size: 22 })
  P('3. 设施安全评估：在资料分析基础上结合现场调查，参照导则附录B识别重要风险源；将设施划分为城市道路、城市桥梁（含人行天桥）、城市隧道（含人行地道）三类设施单元，对重要风险源、日常巡查或检测中发现的隐患点、物联监测异常情况点所处设施单元逐项开展安全评估，其余设施单元按类型选取不少于总量30%进行评估；道路、桥梁、隧道单元分别按导则附录D、E、F、G、H表格内容逐项检查和评估，检查方式包括查阅检测报告、分析监测数据、现场检查。', { size: 22 })
  P('4. 风险管控：对识别的重要风险源提出管控措施，对发现的隐患提出整治建议，并同步省级道桥隧安全监管平台闭环管理。', { size: 22 })
  body.push(h2('1.4 评估依据'))
  body.push(h3('1.4.1 法律法规及部门规章'))
  const LAWS = ['《中华人民共和国安全生产法》（2021年修订）', '《中华人民共和国消防法》（2021年修订）', '《城市道路管理条例》（2019年修订）', '《特种设备安全监察条例》（2009年修订）', '《建设工程安全生产管理条例》（国务院令第393号）', '《城市桥梁检测和养护维修管理办法》（建设部令第118号）', '《生产安全事故应急预案管理办法》（国家安监总局令第88号）', '《特种作业人员安全技术培训考核管理规定》（应急管理部令第19号）', '《浙江省安全生产条例》（2022年修订）', '《浙江省城市道路管理办法》（浙江省人民政府令第404号）']
  LAWS.forEach(x => body.push(new Paragraph({ spacing: { after: 40, line: 300 }, indent: { left: 480, hanging: 240 }, children: [new TextRun({ text: `• ${x}`, size: 22, color: '333333', font: F_BODY })] })))
  body.push(h3('1.4.2 标准规范及导则'))
  const STDS = ['《城市道路交通工程项目规范》（GB 55011-2021）', '《城镇道路养护技术规范》（CJJ 36-2016）', '《城市桥梁养护技术标准》（CJJ 99-2017）', '《城市隧道养护技术规程》（DBJ33/T 1332-2024）', '《城镇人行天桥与人行地道养护技术规程》（DBJ33/T 1331-2024）', '《城市道路养护管理评价标准》（DBJ33/T 1272-2022）', '《建筑设计防火规范（2018年版）》（GB 50016-2014）', '《城市功能照明运行与维护技术规程》（DBJ33/T 1295-2023）', '《特种设备使用管理规则》（TSG08-2017）', '《电梯维护保养规则》（TSG T5002-2017）', '《城市地下病害体综合探测与风险评估技术标准》（JGJ/T 437-2018）', '《浙江省安全生产全覆盖检查标准体系》（2025版）', '《浙江省城市道路系统运维检测导则（试行）》（2026年施行）', '《浙江省城市道路运行安全隐患排查导则（试行）》（2025年施行）', '《浙江省城市桥梁运行安全隐患排查导则（试行）》（2025年施行）', '《浙江省城市隧道运行安全隐患排查导则（试行）》（2025年施行）', '《浙江省城市道路系统运行安全评估导则（试行版）》（2026年11月版）']
  STDS.forEach(x => body.push(new Paragraph({ spacing: { after: 40, line: 300 }, indent: { left: 480, hanging: 240 }, children: [new TextRun({ text: `• ${x}`, size: 22, color: '333333', font: F_BODY })] })))

  // ============ 第2章 基本概况 ============
  body.push(h1('第2章 基本概况'))
  body.push(h2('2.1 养护单位基本情况'))
  P(`委托单位${task.unitName}所属设施由${maintainer}负责日常养护。养护单位基本情况一览表如下：`)
  const KVW = [1300, 3213, 1300, 3213]
  const kv = (k1: string, v1: string, k2: string, v2: string) => bodyRow([
    new TableCell({ width: { size: KVW[0], type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.CENTER, shading: { fill: 'F2F6FC', type: ShadingType.CLEAR }, margins: { top: 50, bottom: 50, left: 100, right: 100 }, children: [new Paragraph({ spacing: { line: 280 }, children: [new TextRun({ text: k1, bold: true, size: 21, color: '333333', font: F_BODY })] })] }),
    new TableCell({ width: { size: KVW[1], type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.CENTER, margins: { top: 50, bottom: 50, left: 100, right: 100 }, children: [new Paragraph({ spacing: { line: 280 }, children: [new TextRun({ text: v1 || '—', size: 21, color: '000000', font: F_BODY })] })] }),
    new TableCell({ width: { size: KVW[2], type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.CENTER, shading: { fill: 'F2F6FC', type: ShadingType.CLEAR }, margins: { top: 50, bottom: 50, left: 100, right: 100 }, children: [new Paragraph({ spacing: { line: 280 }, children: [new TextRun({ text: k2, bold: true, size: 21, color: '333333', font: F_BODY })] })] }),
    new TableCell({ width: { size: KVW[3], type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.CENTER, margins: { top: 50, bottom: 50, left: 100, right: 100 }, children: [new Paragraph({ spacing: { line: 280 }, children: [new TextRun({ text: v2 || '—', size: 21, color: '000000', font: F_BODY })] })] }),
  ])
  const bridgeCount = (nFac['城市桥梁'] || 0) + (nFac['人行天桥'] || 0)
  const tunnelCount = (nFac['城市隧道'] || 0) + (nFac['人行地道'] || 0)
  body.push(mkTable(KVW, [
    kv('养护单位名称', maintainer, '委托单位', task.unitName),
    kv('所属地区', task.region || '—', '安全评估年份', `${task.year}年度`),
    kv('评估期限', evalRange, '管理设施总数', `${nTotal}座（处）`),
    kv('城市道路', `${nFac['城市道路'] || 0}条`, '城市桥梁（含人行天桥）', `${bridgeCount}座`),
    kv('城市隧道（含人行地道）', `${tunnelCount}座`, '安全管理评估', '覆盖全部管理范围'),
  ]))
  body.push(para('', { after: 80 }))
  P(`本次评估对${maintainer}的管理体系、养护管理、日常安全管理和应急管理开展了专项检查评估，并对其养护范围内的全部${nTotal}座（处）设施开展了安全评估。`)

  // 设施清单（双列）
  const FACW = [700, 3813, 700, 3813]
  const facTable = (unit: string, title: string) => {
    body.push(h3(title))
    const fac = facOf(unit).map(s => s.subject)
    const half = Math.ceil(fac.length / 2)
    const rows: TableRow[] = [headRow(['序号', '设施名称', '序号', '设施名称'], FACW)]
    for (let i = 0; i < half; i++) {
      const a = fac[i] ?? ''
      const b = fac[i + half] ?? ''
      rows.push(bodyRow([tCell(String(i + 1), FACW[0]), tCell(a, FACW[1]), tCell(i + half < fac.length ? String(i + 1 + half) : '', FACW[2]), tCell(b, FACW[3])]))
    }
    body.push(mkTable(FACW, rows))
    body.push(para('', { after: 100 }))
  }
  body.push(h2('2.2 道路设施基本情况'))
  P(`本次评估范围内共有城市道路${nFac['城市道路'] || 0}条，设施清单如下（清单与浙江省城市道桥隧安全监管平台档案数据一致）：`)
  if (nFac['城市道路']) facTable('城市道路', `表2-1 城市道路设施清单（共${nFac['城市道路']}条）`)
  body.push(h2('2.3 桥梁设施基本情况'))
  P(`本次评估范围内共有城市桥梁${nFac['城市桥梁'] || 0}座、人行天桥${nFac['人行天桥'] || 0}座。按导则4.3.3条评估单元划分口径，人行天桥纳入城市桥梁（含人行天桥）单元评估。设施清单如下：`)
  if (nFac['城市桥梁']) facTable('城市桥梁', `表2-2 城市桥梁设施清单（共${nFac['城市桥梁']}座）`)
  if (nFac['人行天桥']) facTable('人行天桥', `表2-3 人行天桥设施清单（共${nFac['人行天桥']}座）`)
  body.push(h2('2.4 隧道设施基本情况'))
  P(`本次评估范围内共有城市隧道${nFac['城市隧道'] || 0}座、人行地道${nFac['人行地道'] || 0}座。按导则4.3.3条评估单元划分口径，人行地道纳入城市隧道（含人行地道）单元评估。设施清单如下：`)
  if (nFac['城市隧道']) facTable('城市隧道', `表2-4 城市隧道设施清单（共${nFac['城市隧道']}座）`)
  if (nFac['人行地道']) facTable('人行地道', `表2-5 人行地道设施清单（共${nFac['人行地道']}座）`)

  // ============ 第3章 重要风险源识别 ============
  body.push(h1('第3章 重要风险源识别'))
  P(`评估单位在资料分析的基础上结合现场调查，按照导则附录B的分类口径，对评估范围内城市道路、桥梁、隧道的运行安全重要风险源进行了识别。经逐项对照排查，共识别重要风险源${RS.length}处（条），全部登记至浙江省城市道桥隧安全监管平台重要风险源管理模块，并已同步配置管控措施。`)
  const RSW = [526, 1500, 1600, 2700, 2700]
  const rsSection = (title: string, hint: string, units: string[]) => {
    body.push(h2(title))
    P(hint)
    const rows: TableRow[] = [headRow(['序号', '评估单元', '设施名称', '风险源大类', '风险源情形'], RSW)]
    let i = 0
    RS.filter(r => units.includes(r.unit)).forEach(r => {
      i++
      rows.push(bodyRow([tCell(String(i), RSW[0]), tCell(GROUP_OF[r.unit], RSW[1]), tCell(r.subject, RSW[2]), lCell(r.big.join('、'), RSW[3]), lCell(r.small.join('；'), RSW[4])]))
    })
    if (i === 0) rows.push(bodyRow([tCell('—', RSW[0]), tCell('—', RSW[1]), tCell('本次评估未识别出该类重要风险源', RSW[2]), tCell('—', RSW[3]), tCell('—', RSW[4])]))
    body.push(mkTable(RSW, rows))
    body.push(para('', { after: 100 }))
  }
  rsSection('3.1 城市道路重要风险源识别', '对照导则附录B.1，城市道路运行安全重要风险源包括风险较大边坡、不良地质区域道路、施工影响范围道路三类。本次评估识别城市道路重要风险源如下：', ['城市道路'])
  rsSection('3.2 城市桥梁重要风险源识别', '对照导则附录B.2，城市桥梁（含人行天桥）运行安全重要风险源包括重点结构桥梁、技术状况差的桥梁、外部环境影响三类。本次评估识别城市桥梁重要风险源如下：', ['城市桥梁', '人行天桥'])
  rsSection('3.3 城市隧道重要风险源识别', '对照导则附录B.3，城市隧道（含人行地道）运行安全重要风险源包括技术状况差的隧道、使用功能差的隧道、外部环境影响三类。本次评估识别城市隧道重要风险源如下：', ['城市隧道', '人行地道'])
  body.push(h2('3.4 重要风险源汇总清单'))
  P(`本次评估共识别重要风险源${RS.length}处，汇总清单如下（已同步省级道桥隧安全监管平台）：`)
  const RS2W = [526, 2000, 2000, 4500]
  const rows34: TableRow[] = [headRow(['序号', '评估单元', '设施名称', '风险源大类'], RS2W)]
  RS.forEach((r, i) => rows34.push(bodyRow([tCell(String(i + 1), RS2W[0]), tCell(GROUP_OF[r.unit], RS2W[1]), tCell(r.subject, RS2W[2]), lCell(r.big.join('、'), RS2W[3])])))
  body.push(mkTable(RS2W, rows34))
  body.push(para('', { after: 100 }))

  // ============ 第4章 安全管理评估 ============
  body.push(h1('第4章 安全管理评估'))
  const mgmtItems = CHECKLIST_OF.mgmt
  const mgmtHz = hzOf('安全管理')
  P(`本次安全管理评估按照导则附录C安全管理评估表，对${maintainer}逐项开展检查评估，共检查${mgmtItems.length}项，检查方式包括查阅资料、人员访谈、现场检查。经逐项核查，${mgmtItems.length - mgmtHz.filter(h => h.item !== '检查范围外的隐患').length}项符合要求，发现安全问题${mgmtHz.length}项。`)
  const GROUP_DESC: Record<string, string> = {
    管理体系: '管理体系评估覆盖企业资信、组织机构、管理制度、教育培训等方面',
    养护管理: '养护管理评估覆盖养护计划、巡查执行、维修台账、检测衔接等方面',
    日常安全管理: '日常安全管理评估覆盖作业安全、防护措施、占道管理、信息报送等方面',
    应急管理: '应急管理评估覆盖应急预案、应急演练、应急物资、抢险能力等方面',
  }
  const SEC4: [string, string][] = [['4.1 管理体系', '管理体系'], ['4.2 养护管理', '养护管理'], ['4.3 日常安全管理', '日常安全管理'], ['4.4 应急管理', '应急管理']]
  SEC4.forEach(([title, group]) => {
    body.push(h2(title))
    const items = mgmtItems.filter(it => it.group === group)
    const gh = mgmtHz.filter(h => h.group === group)
    P(`${GROUP_DESC[group]}，共检查${items.length}项。${gh.length ? `发现${gh.length}项安全问题：${gh.map(h => `${h.desc}（${h.level}）`).join('；')}。` : '经逐项评估，各项检查内容符合导则要求，本次未发现该类安全管理问题。'}`)
  })
  body.push(h2('4.5 安全管理评估发现的安全问题'))
  P(`本次安全管理评估共发现安全问题${mgmtHz.length}项，明细如下：`)
  const MHW = [526, 1000, 1500, 1000, 2000, 1500, 1500]
  const rows45: TableRow[] = [headRow(['序号', '一级评估项目', '二级评估项目', '安全问题分类', '安全问题描述', '检查情况说明', '整改意见与建议'], MHW)]
  mgmtHz.forEach((h, i) => {
    const note = h.note || `经现场检查发现，${h.desc}，已拍照留档并当场告知管养单位。`
    rows45.push(bodyRow([tCell(String(i + 1), MHW[0]), tCell(h.group, MHW[1]), tCell(h.item, MHW[2]), tCell(h.level, MHW[3], { color: LV_COLOR[h.level], bold: true }), lCell(h.desc, MHW[4]), lCell(note, MHW[5]), lCell(h.advice, MHW[6])]))
  })
  if (!mgmtHz.length) rows45.push(bodyRow([tCell('—', MHW[0]), tCell('—', MHW[1]), tCell('—', MHW[2]), tCell('—', MHW[3]), tCell('本次安全管理评估未发现安全问题', MHW[4]), tCell('—', MHW[5]), tCell('—', MHW[6])]))
  body.push(mkTable(MHW, rows45))
  body.push(para('', { after: 100 }))

  // ============ 第5章 设施评估 ============
  body.push(h1('第5章 设施评估'))
  P(`本次设施安全评估按照导则4.3节的程序，在重要风险源识别的基础上划分设施单元并逐项开展安全评估。共评估设施单元${nTotal}个，其中：重要风险源所处设施单元${Array.from(new Set(RS.map(r => r.subject))).length}个，日常巡查、检测与物联监测发现隐患点所处设施单元同步纳入；其余设施单元按类型选取不少于总量30%开展评估。各设施单元分别按照导则附录D（城市道路）、附录E（城市桥梁）、附录F（人行天桥）、附录G（城市隧道）、附录H（人行地道）表格内容逐项检查和评估。`)
  const facHz = HZ.filter(h => h.unit !== '安全管理')
  P(`本次设施评估共检查各类设施单元${nTotal}个，排查出设施安全隐患${facHz.length}项。各单元隐患等级分布统计如下：`)
  const ST5W = [1900, 1000, 1900, 1100, 1100, 1100, 926]
  const rows50: TableRow[] = [headRow(['评估单元', '单元数', '检查表检查项数', '隐患总数', '重大隐患', '较大隐患', '一般隐患'], ST5W)]
  let gU = 0, gC = 0, gH = 0, gM = 0, gB = 0, gN = 0
  presentTypes.forEach(u => {
    const cnt = (CHECKLIST_OF[u] || []).length * nFac[u]
    const hz = hzOf(u)
    const m = hz.filter(h => h.level === '重大隐患').length
    const b = hz.filter(h => h.level === '较大隐患').length
    const n = hz.filter(h => h.level === '一般隐患').length
    gU += nFac[u]; gC += cnt; gH += hz.length; gM += m; gB += b; gN += n
    rows50.push(bodyRow([tCell(u, ST5W[0]), tCell(String(nFac[u]), ST5W[1]), tCell(String(cnt), ST5W[2]), tCell(String(hz.length), ST5W[3]), tCell(String(m), ST5W[4], { color: m ? 'C00000' : undefined, bold: !!m }), tCell(String(b), ST5W[5]), tCell(String(n), ST5W[6])]))
  })
  rows50.push(bodyRow([tCell('合计', ST5W[0], { bold: true }), tCell(String(gU), ST5W[1], { bold: true }), tCell(String(gC), ST5W[2], { bold: true }), tCell(String(gH), ST5W[3], { bold: true }), tCell(String(gM), ST5W[4], { bold: true, color: gM ? 'C00000' : undefined }), tCell(String(gB), ST5W[5], { bold: true }), tCell(String(gN), ST5W[6], { bold: true })]))
  body.push(mkTable(ST5W, rows50))
  body.push(para('', { after: 100 }))

  const HZW = [526, 1500, 1000, 1300, 900, 2000, 1800]
  const hzSection = (title: string, intro: string, units: string[]) => {
    body.push(h2(title))
    P(intro)
    const rows: TableRow[] = [headRow(['序号', '设施名称', '一级评估项目', '二级评估项目', '隐患等级', '检查情况说明', '整改意见与建议'], HZW)]
    let i = 0
    units.forEach(u => hzOf(u).forEach(h => {
      i++
      rows.push(bodyRow([tCell(String(i), HZW[0]), tCell(h.subject, HZW[1]), tCell(h.group, HZW[2]), tCell(h.item, HZW[3]), tCell(h.level, HZW[4], { color: LV_COLOR[h.level], bold: true }), lCell(h.note || '经现场核查确认。', HZW[5]), lCell(h.advice, HZW[6])]))
    }))
    body.push(mkTable(HZW, rows))
    body.push(para('注：全部检查项目逐项检查结果（含未产生隐患项）详见第7章附表说明，评估过程数据已在浙江省城市道桥隧安全监管平台编制信息模块归档。', { size: 18, color: '808080', after: 120 }))
  }
  hzSection('5.1 城市道路单元安全检查与评估',
    `城市道路单元共${nFac['城市道路'] || 0}个，检查内容包括场所环境、路面、路基、照明设施及其他附属设施五个方面（导则附录D，共${(CHECKLIST_OF['城市道路'] || []).length}项/单元）。本次评估发现城市道路安全隐患${hzOf('城市道路').length}项，其中重大隐患${hzOf('城市道路').filter(h => h.level === '重大隐患').length}项、较大隐患${hzOf('城市道路').filter(h => h.level === '较大隐患').length}项、一般隐患${hzOf('城市道路').filter(h => h.level === '一般隐患').length}项。存在隐患的检查项明细如下：`,
    ['城市道路'])
  hzSection('5.2 城市桥梁单元安全检查与评估',
    `城市桥梁（含人行天桥）单元共${bridgeCount}个，其中城市桥梁${nFac['城市桥梁'] || 0}座（按导则附录E，共${(CHECKLIST_OF['城市桥梁'] || []).length}项/单元检查）、人行天桥${nFac['人行天桥'] || 0}座（按导则附录F，共${(CHECKLIST_OF['人行天桥'] || []).length}项/单元检查），检查内容包括场所环境、桥面系、上部结构、下部结构及其他附属设施。本次评估发现桥梁类安全隐患${hzOf('城市桥梁').length + hzOf('人行天桥').length}项。存在隐患的检查项明细如下：`,
    ['城市桥梁', '人行天桥'])
  hzSection('5.3 城市隧道单元安全检查与评估',
    `城市隧道（含人行地道）单元共${tunnelCount}个，其中城市隧道${nFac['城市隧道'] || 0}座（按导则附录G，共${(CHECKLIST_OF['城市隧道'] || []).length}项/单元检查）、人行地道${nFac['人行地道'] || 0}座（按导则附录H，共${(CHECKLIST_OF['人行地道'] || []).length}项/单元检查），检查内容包括场所环境、土建设施、机电设施及其他附属设施。本次评估发现隧道类安全隐患${hzOf('城市隧道').length + hzOf('人行地道').length}项。存在隐患的检查项明细如下：`,
    ['城市隧道', '人行地道'])

  // ============ 第6章 评估结论 ============
  body.push(h1('第6章 评估结论'))
  body.push(h2('6.1 隐患汇总统计'))
  P(`在安全管理评估和设施安全评估的基础上，本次评估共排查出各类隐患${HZ.length}项，其中重大隐患${MAJOR.length}项、较大隐患${BIG.length}项、一般隐患${NORM.length}项。各评估单元隐患等级分布统计如下：`)
  const ST6W = [2600, 1600, 1600, 1600, 1626]
  const rows61: TableRow[] = [headRow(['评估单元', '重大隐患', '较大隐患', '一般隐患', '小计'], ST6W)]
  const lvRow = (name: string, list: HzRow2[]) => {
    const m = list.filter(h => h.level === '重大隐患').length
    const b = list.filter(h => h.level === '较大隐患').length
    const n = list.filter(h => h.level === '一般隐患').length
    return bodyRow([tCell(name, ST6W[0]), tCell(String(m), ST6W[1], { color: m ? 'C00000' : undefined, bold: !!m }), tCell(String(b), ST6W[2]), tCell(String(n), ST6W[3]), tCell(String(list.length), ST6W[4], { bold: true })])
  }
  rows61.push(lvRow('安全管理', mgmtHz))
  presentTypes.forEach(u => rows61.push(lvRow(u, hzOf(u))))
  rows61.push(bodyRow([tCell('合计', ST6W[0], { bold: true }), tCell(String(MAJOR.length), ST6W[1], { bold: true, color: MAJOR.length ? 'C00000' : undefined }), tCell(String(BIG.length), ST6W[2], { bold: true }), tCell(String(NORM.length), ST6W[3], { bold: true }), tCell(String(HZ.length), ST6W[4], { bold: true })]))
  body.push(mkTable(ST6W, rows61))
  body.push(para('', { after: 80 }))
  P(`对照《浙江省城市道路运行安全隐患排查导则（试行）》《浙江省城市桥梁运行安全隐患排查导则（试行）》《浙江省城市隧道运行安全隐患排查导则（试行）》的整改时限要求，${MAJOR.length}项重大隐患应立即整改并落实临时管控措施，${BIG.length}项较大隐患应限期落实整改，${NORM.length}项一般隐患应列入整治计划按期实施。`)

  body.push(h2('6.2 隐患和整治建议清单'))
  P(`本次评估排查出的${HZ.length}项隐患逐一提出整治要求和整治建议，清单如下（隐患信息已同步省级道桥隧安全监管平台隐患管理模块，纳入整改闭环管理）：`)
  const LSW = [526, 1100, 1700, 900, 2400, 1200, 2200]
  const rows62: TableRow[] = [headRow(['序号', '评估单元', '设施/主体', '隐患等级', '隐患描述', '整治要求', '整治建议'], LSW)]
  HZ.forEach((h, i) => {
    rows62.push(bodyRow([tCell(String(i + 1), LSW[0]), tCell(h.unit, LSW[1]), tCell(h.subject, LSW[2]), tCell(h.level, LSW[3], { color: LV_COLOR[h.level], bold: true }), lCell(h.desc, LSW[4]), tCell(dlText(h.dl), LSW[5]), lCell(h.advice, LSW[6])]))
  })
  body.push(mkTable(LSW, rows62))
  body.push(para('', { after: 100 }))

  body.push(h2('6.3 重要风险源管控建议'))
  P(`针对本次评估识别的${RS.length}处重要风险源，按照导则4.4.1条要求，提出以下管控措施：`)
  const keyRs = [...RS].sort((a, b) => b.note.length - a.note.length).slice(0, 3)
  const keyNames = Array.from(new Set(keyRs.map(r => r.subject))).slice(0, 3)
  P(`1. 加大巡查频次与力度：将重要风险源所处设施单元纳入重点巡查清单，加密日常巡查频次${keyNames.length ? `，重点覆盖${keyNames.join('、')}等风险集中部位` : ''}。`)
  P('2. 逐步完善监测系统：对存在沉降、冲刷、渗漏、结构劣化等风险情形的部位，宜逐步建立完善的自动化监测系统，实现监测数据实时接入省级道桥隧安全监管平台。')
  P('3. 专项处治与复核：对识别为技术状况差情形的设施，应结合年度养护维修计划开展专项处治，处治完成后组织复评销号。')
  P('4. 汛期专项防控：对存在水毁风险、积水风险的桥梁与隧道区段，汛前完成清淤、防护与复测，汛期加密人工巡查并落实应急联动。')

  body.push(h2('6.4 总体评估结论'))
  P(`经安全管理评估与设施安全评估，${task.unitName}管理的城市道路系统安全管理制度体系总体健全，养护管理、日常安全管理和应急管理运行有效；${nTotal}座（处）城市道路、桥梁、隧道及附属设施总体运行状态受控，主要结构功能完好，附属设施运行正常。`)
  P(`本次评估共排查出隐患${HZ.length}项（重大${MAJOR.length}项、较大${BIG.length}项、一般${NORM.length}项），识别重要风险源${RS.length}处。各项隐患均已明确整治要求、整改建议与整改时限，其中重大隐患须立即整改并落实临时管控措施；全部隐患信息与重要风险源清单已同步至浙江省城市道桥隧安全监管平台，建议委托单位督促养护单位按期完成整改闭环，并在整改期间加强日常巡查与跟踪复核。`)

  body.push(h2('6.5 报告签署与流转记录'))
  P('本报告经报告编制人编制、报告校核人校核、报告审核人审核三级签署后正式出具，流转记录如下（记录与浙江省城市道桥隧安全监管平台安全评估管理模块一致）：')
  const SSW = [2000, 2000, 3026, 2000]
  body.push(mkTable(SSW, [
    headRow(['环节', '人员', '时间', '结果'], SSW),
    bodyRow([tCell('报告编制', SSW[0]), tCell(task.editorName || '—', SSW[1]), tCell(task.submitTime || '—', SSW[2]), tCell('提交校核', SSW[3])]),
    bodyRow([tCell('报告校核', SSW[0]), tCell(task.checkerName || '—', SSW[1]), tCell(task.checkTime || '—', SSW[2]), tCell(task.checkResult || '—', SSW[3])]),
    bodyRow([tCell('报告审核', SSW[0]), tCell(task.auditorName || '—', SSW[1]), tCell(task.auditTime || '—', SSW[2]), tCell(task.auditResult || '—', SSW[3])]),
  ]))
  body.push(para('', { after: 100 }))

  // ============ 第7章 附件 ============
  body.push(h1('第7章 附件'))
  body.push(h2('7.1 附表'))
  P('本次评估全部检查表逐项检查结果（含未产生隐患项）已在浙江省城市道桥隧安全监管平台编制信息模块归档，主要包括以下附表：')
  const appendixList: string[] = [`${SHEET_APPENDIX.mgmt}（${maintainer}，共${CHECKLIST_OF.mgmt.length}项）`]
  presentTypes.forEach(u => appendixList.push(`${SHEET_APPENDIX[u]}（${nFac[u]}个单元，每单元${(CHECKLIST_OF[u] || []).length}项）`))
  appendixList.forEach(x => body.push(new Paragraph({ spacing: { after: 40, line: 300 }, indent: { left: 480, hanging: 240 }, children: [new TextRun({ text: `• ${x}`, size: 22, color: '333333', font: F_BODY })] })))
  body.push(para('', { after: 40 }))
  P('各评估单元（子单元）隐患总数统计如下：')
  const SUW = [3008, 3009, 3009]
  const rows71: TableRow[] = [headRow(['评估单元', '单元数', '隐患总数'], SUW)]
  rows71.push(bodyRow([tCell('安全管理', SUW[0]), tCell('1', SUW[1]), tCell(String(mgmtHz.length), SUW[2])]))
  presentTypes.forEach(u => rows71.push(bodyRow([tCell(u, SUW[0]), tCell(String(nFac[u]), SUW[1]), tCell(String(hzOf(u).length), SUW[2])])))
  rows71.push(bodyRow([tCell('合计', SUW[0], { bold: true }), tCell(String(subjects.length), SUW[1], { bold: true }), tCell(String(HZ.length), SUW[2], { bold: true })]))
  body.push(mkTable(SUW, rows71))
  body.push(para('', { after: 100 }))

  body.push(h2('7.2 附图'))
  for (let i = 0; i < 4; i++) {
    body.push(para(`附图${i + 1} ${figTitles[i]}`, { bold: true, size: 22, after: 80 }))
    const im = figImgs[i]
    if (im) {
      const scale = Math.min(1, 560 / im.w)
      body.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new ImageRun({ type: 'png', data: im.data, transformation: { width: Math.round(im.w * scale), height: Math.round(im.h * scale) } })] }))
    } else {
      body.push(para('（本附图原件存浙江省城市道桥隧安全监管平台编制信息附件库）', { align: AlignmentType.CENTER, size: 20, color: '808080', after: 80 }))
    }
    body.push(para('', { after: 60 }))
  }
  body.push(h2('7.3 现场检查照片及其他佐证材料'))
  P('评估期间对存在隐患的设施部位拍摄留档，代表性现场检查照片如下（照片与隐患清单对应，原件存省级道桥隧安全监管平台隐患管理模块附件库）：')
  let pi = 0
  for (const im of photoImgs) {
    pi++
    body.push(para(`照片${pi} ${im?.caption || '现场检查照片'}`, { bold: true, size: 22, after: 80 }))
    if (im) {
      const scale = Math.min(1, 480 / im.w)
      body.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new ImageRun({ type: 'jpg', data: im.data, transformation: { width: Math.round(im.w * scale), height: Math.round(im.h * scale) } })] }))
    } else {
      body.push(para('（现场照片原件存系统附件库）', { align: AlignmentType.CENTER, size: 20, color: '808080', after: 80 }))
    }
    body.push(para('', { after: 60 }))
  }
  P('其他佐证材料（养护单位资质证书、人员持证材料、巡查与维修台账、检测报告等）已由评估单位核查归档，与平台电子档案一致，备查。')
  body.push(para('', { after: 60 }))
  body.push(para('（本报告依据系统评估编制数据实时生成，三级签署信息与浙江省城市道桥隧安全监管平台一致）', { align: AlignmentType.CENTER, size: 18, color: '808080', before: 200 }))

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
        headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `城市道路系统运行安全评估报告（${task.year}年度）`, italics: true, size: 18, color: '999999', font: F_BODY })] })] }) },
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
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return fileName
}
