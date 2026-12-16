// ============================================================
// 安评报告 Word 生成（前端 docx 库实时生成并下载）
// 触发口径：任务状态「审核通过」且报告已上传 → 各角色列表「查看安评报告附件」
// 内容：封面标题 → 项目概况 → 评估对象清单 → 隐患汇总与清单 → 三级签署
// ============================================================
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, VerticalAlign, HeadingLevel, ShadingType } from 'docx'
import type { SaTaskRow } from '@/stores/saTasks'
import { loadCompileOf } from '@/utils/saHazardData'
import { SAFETY_MGMT_CHECKLIST, ROAD_CHECKLIST, BRIDGE_CHECKLIST, PEDESTRIAN_BRIDGE_CHECKLIST, TUNNEL_CHECKLIST, UNDERPASS_CHECKLIST, type ChecklistItem } from '@/utils/saChecklistData'
const CHECKLIST_OF: Record<string, ChecklistItem[]> = {
  mgmt: SAFETY_MGMT_CHECKLIST, 城市道路: ROAD_CHECKLIST, 城市桥梁: BRIDGE_CHECKLIST, 人行天桥: PEDESTRIAN_BRIDGE_CHECKLIST, 城市隧道: TUNNEL_CHECKLIST, 人行地道: UNDERPASS_CHECKLIST,
}

interface SheetAnswer { has: '' | '是' | '否'; note: string; advice: string; photo: string }
interface SubjectRow2 { uid: string; sheetKey: string; evalType: string; unit: string; sheetName: string; subject: string; checkers: string[]; editor: string }

const TYPE_OF: Record<string, string> = { 道路: '城市道路', 桥梁: '城市桥梁', 天桥: '人行天桥', 隧道: '城市隧道', 地道: '人行地道' }
function typeOf(name: string): string {
  if (name.includes('地道') || name.includes('下穿通道')) return TYPE_OF.地道
  if (name.includes('天桥')) return TYPE_OF.天桥
  if (name.includes('隧道')) return TYPE_OF.隧道
  if (name.includes('桥')) return TYPE_OF.桥梁
  return TYPE_OF.道路
}
const TYPE_ORDER = ['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道']

// 无边框段落工具
function para(text: string, opts: { bold?: boolean; size?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; spacingBefore?: number; spacingAfter?: number; color?: string } = {}) {
  return new Paragraph({
    alignment: opts.align ?? AlignmentType.LEFT,
    spacing: { before: opts.spacingBefore ?? 0, after: opts.spacingAfter ?? 60 },
    children: [new TextRun({ text, bold: opts.bold, size: opts.size ?? 21, color: opts.color, font: 'SimSun' })],
  })
}
// 键值对单元行（2组/行）
function kvRow(pairs: [string, string][], colWidth: number): TableRow {
  const cell = (label: string, value: string, w: number, isLabel = true) => new TableCell({
    width: { size: w, type: WidthType.PERCENTAGE },
    verticalAlign: VerticalAlign.CENTER,
    shading: isLabel ? { type: ShadingType.CLEAR, fill: 'F2F6FC' } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({ children: [new TextRun({ text: isLabel ? label : value, bold: isLabel, size: 21, font: 'SimSun', color: isLabel ? '333333' : '000000' })] })],
  })
  const cells: TableCell[] = []
  pairs.forEach(([k, v]) => { cells.push(cell(k, k, colWidth / (pairs.length * 2))); cells.push(cell(k, v || '—', colWidth / (pairs.length * 2), false)) })
  return new TableRow({ children: cells })
}
// 通用表头行
function headRow(titles: string[]): TableRow {
  return new TableRow({
    tableHeader: true,
    children: titles.map(t => new TableCell({
      verticalAlign: VerticalAlign.CENTER,
      shading: { type: ShadingType.CLEAR, fill: 'E8F0FB' },
      margins: { top: 60, bottom: 60, left: 80, right: 80 },
      children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: t, bold: true, size: 18, font: 'SimHei', color: '1F4E79' })] })],
    })),
  })
}
function bodyCell(text: string, align: 'left' | 'center' = 'left', color?: string, bold?: boolean): TableCell {
  return new TableCell({
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 50, bottom: 50, left: 80, right: 80 },
    children: [new Paragraph({ alignment: align === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT, children: [new TextRun({ text: text || '—', size: 18, font: 'SimSun', color: color || '333333', bold })] })],
  })
}

// 生成并下载安评报告 docx（返回文件名，失败抛错由调用方提示）
export async function downloadSaReport(task: SaTaskRow): Promise<string> {
  const compile = loadCompileOf(task)

  // 隐患清单（复用归集逻辑数据结构：检查表「是」项 + 范围外）
  interface HzLite { subject: string; unit: string; level: string; desc: string; advice: string }
  const hzList: HzLite[] = []
  let majorCount = 0
  if (compile) {
    compile.subjects.forEach((s: SubjectRow2) => {
      const list = CHECKLIST_OF[s.sheetKey] || []
      const answers: SheetAnswer[] = compile.sheets[s.uid] || []
      const off = new Set(compile.sheetOff[s.uid] || [])
      answers.forEach((a, i) => {
        if (off.has(i) || a.has !== '是') return
        const lv = list[i]?.level || '一般隐患'
        if (lv === '重大隐患') majorCount++
        hzList.push({ subject: s.subject, unit: s.unit === '安全管理' ? '安全管理' : s.unit, level: lv, desc: list[i]?.desc || '', advice: a.advice || '' })
      })
      ;(compile.hazards[s.uid] || []).forEach(x => {
        if (x.level === '重大隐患') majorCount++
        hzList.push({ subject: s.subject, unit: s.unit, level: x.level, desc: x.desc, advice: x.advice })
      })
    })
  }

  const targetTypes = TYPE_ORDER.filter(ty => (task.targets || []).some((n: string) => typeOf(n) === ty))
  const children: (Paragraph | Table)[] = []

  // ===== 封面标题区 =====
  children.push(para('浙江省城市道路桥梁隧道安全评估报告', { bold: true, size: 40, align: AlignmentType.CENTER, spacingBefore: 240, spacingAfter: 40, color: '1F4E79' }))
  children.push(para(`${task.year}年度 · ${task.unitName}`, { bold: true, size: 26, align: AlignmentType.CENTER, spacingAfter: 240, color: '333333' }))

  // ===== 一、项目概况 =====
  children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 120 }, children: [new TextRun({ text: '一、项目概况', bold: true, size: 28, font: 'SimHei', color: '1F4E79' })] }))
  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      kvRow([['委托单位', task.unitName], ['所属地区', task.region || '—']], 100),
      kvRow([['安评机构名称', task.orgName], ['安全评估年份', `${task.year}年`]], 100),
      kvRow([['项目负责人', task.leaderName || '—'], ['报告编制人', task.editorName || '—']], 100),
      kvRow([['报告校对人', task.checkerName || '—'], ['报告审核人', task.auditorName || '—']], 100),
      kvRow([['评估期限', `${task.evalStart || '—'} 至 ${task.evalEnd || '—'}`], ['评估对象', `${task.targets.length}座（${targetTypes.join('、')}）`]], 100),
      kvRow([['送审时间', task.submitTime || '—'], ['备注', task.remark || '—']], 100),
    ],
  }))

  // ===== 二、评估对象清单 =====
  children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, children: [new TextRun({ text: '二、评估对象清单', bold: true, size: 28, font: 'SimHei', color: '1F4E79' })] }))
  const catMap = new Map<string, string[]>()
  ;(task.targets || []).forEach((n: string) => {
    const ty = typeOf(n)
    if (!catMap.has(ty)) catMap.set(ty, [])
    catMap.get(ty)!.push(n)
  })
  TYPE_ORDER.filter(ty => catMap.has(ty)).forEach(ty => {
    children.push(para(`${ty}（${catMap.get(ty)!.length}座）：${catMap.get(ty)!.join('、')}`, { spacingAfter: 80 }))
  })

  // ===== 三、评估结论与隐患汇总 =====
  children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, children: [new TextRun({ text: '三、评估结论与隐患汇总', bold: true, size: 28, font: 'SimHei', color: '1F4E79' })] }))
  const bg = compile ? `本次评估对${task.unitName}管理的${task.targets.length}座城市道桥隧设施开展了安全评估，共排查出隐患${hzList.length}项，其中重大隐患${majorCount}项、较大及一般隐患${hzList.length - majorCount}项。` : `本次评估对${task.unitName}管理的${task.targets.length}座城市道桥隧设施开展了安全评估（明细数据以系统编制归档为准）。`
  children.push(para(bg + `经评估，各类设施总体运行状态受控。针对排查出的隐患，已逐项提出整改意见与建议，建议委托单位督促养护单位按整改时限完成闭环整改，并在整改期间加强日常巡查与跟踪复核。`, { spacingAfter: 120 }))
  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({ children: [
        bodyCell('总隐患数', 'center', '333333', true),
        bodyCell(String(hzList.length), 'center', 'C00000', true),
        bodyCell('其中重大隐患数', 'center', '333333', true),
        bodyCell(String(majorCount), 'center', 'C00000', true),
      ] }),
    ],
  }))

  // ===== 四、隐患清单 =====
  if (hzList.length) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, children: [new TextRun({ text: '四、隐患清单', bold: true, size: 28, font: 'SimHei', color: '1F4E79' })] }))
    children.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        headRow(['序号', '评估主体', '评估单元', '隐患等级', '存在的隐患问题', '整改意见与建议']),
        ...hzList.map((h, i) => new TableRow({
          children: [
            bodyCell(String(i + 1), 'center'),
            bodyCell(h.subject),
            bodyCell(h.unit, 'center'),
            bodyCell(h.level, 'center', h.level === '重大隐患' ? 'C00000' : h.level === '较大隐患' ? 'D96C06' : '1F4E79', true),
            bodyCell(h.desc),
            bodyCell(h.advice),
          ],
        })),
      ],
    }))
  }

  // ===== 五、签署 =====
  children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 320, after: 120 }, children: [new TextRun({ text: '五、签署', bold: true, size: 28, font: 'SimHei', color: '1F4E79' })] }))
  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      headRow(['环节', '人员', '时间', '结果']),
      new TableRow({ children: [bodyCell('报告编制', 'center'), bodyCell(task.editorName || '—', 'center'), bodyCell(task.submitTime || '—', 'center'), bodyCell('—', 'center')] }),
      new TableRow({ children: [bodyCell('报告校对', 'center'), bodyCell(task.checkerName || '—', 'center'), bodyCell(task.checkTime || '—', 'center'), bodyCell(task.checkResult || '—', 'center')] }),
      new TableRow({ children: [bodyCell('报告审核', 'center'), bodyCell(task.auditorName || '—', 'center'), bodyCell(task.auditTime || '—', 'center'), bodyCell(task.auditResult || '—', 'center')] }),
    ],
  }))
  children.push(para('', { spacingAfter: 60 }))
  children.push(para('（本报告依据系统评估编制数据生成）', { align: AlignmentType.CENTER, size: 18, color: '808080', spacingBefore: 160 }))

  const doc = new Document({
    styles: { default: { document: { run: { font: 'SimSun', size: 21 } } } },
    sections: [{ properties: {}, children }],
  })
  const blob = await Packer.toBlob(doc)
  const fileName = `${task.unitName}城市道桥隧安全评估报告（${task.year}年度）.docx`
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
