// ============================================================
// 安全评估隐患管理数据层：审核通过任务的隐患归集（共享）
// 权限口径（2026-12-16）：隐患归集本模块后由养护单位整改填报、可转发管理单位责任人；
// 编制人审核整改结果；本次先做安评机构各角色「只读查看」视角页面
// 数据源与编制页一致（stdqs-sa-compile2-{taskId}）；种子任务无本机数据时按同规则演示构建并写回，
// 保证隐患管理页与详情页数据一致（规则与 EditorResultEdit.buildSeedCompile 同步维护）
// ============================================================
import type { SaTaskRow } from '@/stores/saTasks'

export interface HzRow {
  key: string
  taskId: number
  unitName: string      // 委托单位（发起单位）
  region: string        // 所属地区
  year: string          // 安全评估年份
  orgName: string       // 安评机构名称
  remark: string
  unit: string          // 评估单元（城市道路/城市桥梁…）
  subject: string       // 评估主体（设施名称/养护单位）
  facilityType: string  // 设施类型大类（道路/桥梁/隧道；安全主体归为「道路」类目下的管理单元）
  level: string         // 隐患等级
  desc: string          // 存在的隐患问题
  advice: string        // 整改意见与建议
  photo: string         // 附件照片文件名
  imgSrc?: string       // 预览图（演示资产映射）
  deadline: string      // 整改时限（YYYY-MM-DD）
  overdue: '是' | '否'  // 是否超期未整改
  status: string        // 状态（待整改 / 整改中 / 已整改 / 待审核 / 审核通过）
  fromExtra: boolean    // 是否检查范围外隐患
  reporter?: string     // 上报人员（报告编制人）
  reportTime?: string   // 上报时间（送审时间）
  fix?: HazardFix       // 整改填报内容（养护单位提交后携带）
  forwarded?: HazardForward  // 转发信息（养护单位转发至设施管理单位责任人后携带）
  planBased?: boolean        // 检查项整改期限为「按计划实施」（待养护单位确认整改时限）
  confirm?: HazardConfirm    // 整改时限确认结果（养护单位确认后携带）
  supervised: '是' | '否'      // 是否督办（政府端督办操作，当前默认否）
  overdueConfirm: '是' | '否'  // 是否超期未确认时限（转发后责任人未按期确认，当前默认否）
}

// 隐患整改填报（养护单位提交，编制人审核整改结果）
export interface HazardFix {
  desc: string       // 隐患整改描述
  photos: string[]   // 整改后照片（压缩 base64）
  unit: string       // 整改单位（养护单位名称）
  submitTime: string // 提交时间（YYYY-MM-DD HH:mm:ss）
}

// 整改结果持久化（键=HzRow.key，跨端共享：养护单位端填报、编制人端审核读取）
const HAZARD_FIX_KEY = 'stdqs-sa-hazard-fix-v1'
export function loadHazardFixes(): Record<string, HazardFix> {
  try {
    const raw = window.localStorage.getItem(HAZARD_FIX_KEY)
    const o = raw ? JSON.parse(raw) : null
    return o && typeof o === 'object' ? o : {}
  } catch { return {} }
}
export function saveHazardFix(key: string, fix: HazardFix): void {
  try {
    const all = loadHazardFixes()
    all[key] = fix
    window.localStorage.setItem(HAZARD_FIX_KEY, JSON.stringify(all))
  } catch { /* 存储满时忽略，不影响页面运行 */ }
}
// 合并整改状态：已提交整改结果的隐患 → 待审核（编制人审核整改结果后流转至审核通过/退回整改）
export function applyFixes(rows: HzRow[], fixes: Record<string, HazardFix>): HzRow[] {
  return rows.map(r => {
    const fix = fixes[r.key]
    return fix ? { ...r, status: '待审核', fix } : r
  })
}

// 隐患整改结果审核（报告编制人）：通过→审核通过；驳回→退回整改（删除整改填报，养护单位重新填报）
export interface HazardAudit {
  choice: '通过' | '驳回'
  note: string    // 意见反馈（驳回时必填：退回整改的说明）
  time: string
}
const HAZARD_AUDIT_KEY = 'stdqs-sa-hazard-audit-v1'
export function loadHazardAudits(): Record<string, HazardAudit> {
  try {
    const raw = window.localStorage.getItem(HAZARD_AUDIT_KEY)
    const o = raw ? JSON.parse(raw) : null
    return o && typeof o === 'object' ? o : {}
  } catch { return {} }
}
export function saveHazardAudit(key: string, audit: HazardAudit): void {
  try {
    const all = loadHazardAudits()
    all[key] = audit
    window.localStorage.setItem(HAZARD_AUDIT_KEY, JSON.stringify(all))
  } catch { /* 存储满时忽略 */ }
}
// 删除整改填报（审核驳回时退回：状态回待整改，养护单位可重新整改填报）
export function removeHazardFix(key: string): void {
  try {
    const all = loadHazardFixes()
    if (all[key]) {
      delete all[key]
      window.localStorage.setItem(HAZARD_FIX_KEY, JSON.stringify(all))
    }
  } catch { /* 忽略 */ }
}
// 合并审核结果：通过 → 状态审核通过（整改闭环）
export function applyAudits(rows: HzRow[], audits: Record<string, HazardAudit>): HzRow[] {
  return rows.map(r => {
    const a = audits[r.key]
    return a && a.choice === '通过' ? { ...r, status: '审核通过' } : r
  })
}

// 隐患转发（养护单位转发至该设施对应设施管理单位的责任人，责任人信息从档案管理三级责任体系联动带出）
export interface HazardForward {
  officer: string    // 责任人姓名（档案 facilityManagePerson）
  contact: string    // 责任人联系电话（档案 facilityManageContact）
  dept: string       // 责任人所在部门（档案 facilityManageUnit）
  orgPath: string    // 责任人完整组织路径
  unit: string       // 转发到的设施管理单位
  time: string       // 转发时间（YYYY-MM-DD HH:mm:ss）
}
const HAZARD_FORWARD_KEY = 'stdqs-sa-hazard-forward-v1'
export function loadHazardForwards(): Record<string, HazardForward> {
  try {
    const raw = window.localStorage.getItem(HAZARD_FORWARD_KEY)
    const o = raw ? JSON.parse(raw) : null
    return o && typeof o === 'object' ? o : {}
  } catch { return {} }
}
export function saveHazardForward(key: string, fwd: HazardForward): void {
  try {
    const all = loadHazardForwards()
    all[key] = fwd
    window.localStorage.setItem(HAZARD_FORWARD_KEY, JSON.stringify(all))
  } catch { /* 存储满时忽略 */ }
}
export function applyForwards(rows: HzRow[], forwards: Record<string, HazardForward>): HzRow[] {
  return rows.map(r => {
    const f = forwards[r.key]
    return f ? { ...r, forwarded: f } : r
  })
}

// 整改时限确认（检查项整改期限为「按计划实施」的隐患，养护单位确认时限：设置时限（附整改计划）/本次不确认/隐患转发）
export interface RectifyPlan {
  desc: string          // 整改计划（整治目标、措施与安排）
  files: string[]       // 附件文件名（支持计划的相关材料）
  days: number          // 整改时限（天，不超过3年）
  contact: string       // 联系人
  contactPhone: string  // 联系方式（对应联系人）
  resp: string          // 责任人
  respPhone: string     // 联系方式（对应责任人）
  project: string       // 关联工程项目（可空）
}
export interface HazardConfirm {
  choice: '本次不确认' | '隐患转发' | '设置时限'
  plan?: RectifyPlan
  time: string          // 确认时间（YYYY-MM-DD HH:mm:ss）
}
const HAZARD_CONFIRM_KEY = 'stdqs-sa-hazard-confirm-v1'
export function loadHazardConfirms(): Record<string, HazardConfirm> {
  try {
    const raw = window.localStorage.getItem(HAZARD_CONFIRM_KEY)
    const o = raw ? JSON.parse(raw) : null
    return o && typeof o === 'object' ? o : {}
  } catch { return {} }
}
export function saveHazardConfirms(items: Record<string, HazardConfirm>): void {
  try {
    const all = loadHazardConfirms()
    Object.assign(all, items)
    window.localStorage.setItem(HAZARD_CONFIRM_KEY, JSON.stringify(all))
  } catch { /* 存储满时忽略 */ }
}
// 合并确认结果：设置时限 → 整改时限按确认时间+天数重算（确认天数后不可修改）；其余选择保留原整改时限
export function applyConfirms(rows: HzRow[], confirms: Record<string, HazardConfirm>): HzRow[] {
  return rows.map(r => {
    const c = confirms[r.key]
    if (!c) return r
    if (c.choice === '设置时限' && c.plan) {
      const d = new Date(c.time.replace(/-/g, '/'))
      d.setDate(d.getDate() + c.plan.days)
      return { ...r, confirm: c, deadline: fmt(d), overdue: '否' }
    }
    return { ...r, confirm: c }
  })
}

// ===== 隐患转发责任人：与档案管理数据联动 =====
// 每座评估主体有唯一的设施管理单位责任人：设施类隐患按设施名查对应档案（道/桥/隧道）三级责任体系；
// 安全管理类隐患按委托单位（=设施管理单位）在档案中取该单位责任人。
import { mockBridges } from '@/utils/mockData'
import { mockRoads } from '@/utils/mockRoadData'
import { mockTunnels } from '@/utils/mockTunnelData'

interface ArchRecord { name: string; facilityManageUnit?: string; facilityManagePerson?: string; facilityManageContact?: string }
// 评估单元→档案库映射（城市桥梁含人行天桥；城市隧道含人行地道）
function archiveOfUnit(unit: string): ArchRecord[] {
  if (unit === '城市道路') return mockRoads as unknown as ArchRecord[]
  if (unit === '城市桥梁' || unit === '人行天桥') return mockBridges as unknown as ArchRecord[]
  return mockTunnels as unknown as ArchRecord[]
}
function allArchives(): ArchRecord[] {
  return [...(mockRoads as unknown as ArchRecord[]), ...(mockBridges as unknown as ArchRecord[]), ...(mockTunnels as unknown as ArchRecord[])]
}
// 责任人完整组织路径：设施管理单位原文（档案 facilityManageUnit 可能已是完整路径串「浙江省-省政府机构-省建设厅-城市建设处」）
// 短名单位则按区域拼出标准路径（浙江省-地（市）-xx市-县（市、区）-xx区-政府机构-单位-住房城乡建设部门）
function orgPathOf(unitName: string, region: string): string {
  if (unitName.includes('-')) return `${unitName}-住房城乡建设部门`
  const m = (region || '').match(/^(.+?市)(.+)$/)
  const city = m ? m[1] : '杭州市'
  const county = m ? m[2] : ''
  return `浙江省-地（市）-${city}-县（市、区）-${county}-政府机构-${unitName}-住房城乡建设部门`
}
// 短单位名（展示用）：完整路径串取末段
function shortUnitOf(unitName: string): string {
  return unitName.split('-').filter(Boolean).pop() || unitName
}
// 某隐患对应的转发责任人（唯一）：档案三级责任体系 facilityManageUnit/Person/Contact
export function officerOfHazard(row: Pick<HzRow, 'subject' | 'unit' | 'unitName' | 'region'>): { name: string; unit: string; contact: string; orgPath: string } | null {
  let rec: ArchRecord | undefined
  if (row.unit === '安全管理') {
    // 安全管理评估主体：设施管理单位即委托单位，取该单位在档案中管养设施的责任人（单位唯一责任人）
    rec = allArchives().find(x => x.facilityManageUnit === row.unitName)
  } else {
    // 设施类评估主体：按设施名查对应档案库
    rec = archiveOfUnit(row.unit).find(x => x.name === row.subject)
  }
  if (!rec || !rec.facilityManagePerson) return null
  const manageUnit = rec.facilityManageUnit || row.unitName
  return {
    name: rec.facilityManagePerson,
    unit: manageUnit,                           // 设施管理单位原文（可能为完整路径串）
    shortUnit: shortUnitOf(manageUnit),         // 展示用短名（完整路径取末段）
    contact: rec.facilityManageContact || '',
    orgPath: orgPathOf(manageUnit, row.region || ''),
  }
}

interface SheetAnswer { has: '' | '是' | '否'; note: string; advice: string; photo: string }
interface ExtraHazard { hid: number; level: string; desc: string; advice: string; photo: string }
interface SubjectRow { uid: string; sheetKey: string; evalType: string; unit: string; sheetName: string; subject: string; checkers: string[]; editor: string }
interface CompileState { enabled: Record<string, boolean>; subjects: SubjectRow[]; sheets: Record<string, SheetAnswer[]>; sheetEdited: Record<string, boolean>; sheetOff: Record<string, number[]>; hazards: Record<string, ExtraHazard[]>; figures: string[][]; images: Record<string, string> }

// 与 EditorResultEdit 同步的口径
const FACILITY_TYPE_ORDER = ['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道']
const MAINTAINER_OF_UNIT: Record<string, string> = {
  '杭州市市政设施管理中心': '杭州路桥集团股份有限公司',
  '义乌市市政设施管理中心': '义乌市市政工程有限公司',
  '湖州市南太湖新区滨湖街道办事处': '湖州南太湖市政养护有限公司',
  '嘉兴市市政设施管理中心': '嘉兴市桥梁养护公司',
  '温州市市政设施管理中心': '温州市市政工程有限公司',
  '余杭区市政设施管理中心': '杭州市余杭市政养护有限公司',
}
const SHEET_UNIT: Record<string, string> = { mgmt: '安全管理', 城市道路: '城市道路', 城市桥梁: '城市桥梁', 人行天桥: '人行天桥', 城市隧道: '城市隧道', 人行地道: '人行地道' }
// 委托单位（评估主体）→ 关联的设施养护单位（养护单位端按登录养护单位过滤可见数据）
export function maintainerOfUnit(unitName: string): string | undefined {
  return MAINTAINER_OF_UNIT[unitName]
}
const TYPE_OF: Record<string, string> = { 道路: '城市道路', 桥梁: '城市桥梁', 天桥: '人行天桥', 隧道: '城市隧道', 地道: '人行地道' }
function typeOf(name: string): string {
  if (name.includes('地道') || name.includes('下穿通道')) return TYPE_OF.地道
  if (name.includes('天桥')) return TYPE_OF.天桥
  if (name.includes('隧道')) return TYPE_OF.隧道
  if (name.includes('桥')) return TYPE_OF.桥梁
  return TYPE_OF.道路
}
function bigCat(type: string): string { return type === '城市道路' ? '道路' : (type === '城市桥梁' || type === '人行天桥') ? '桥梁' : '隧道' }

// 检查表摘要（仅等级与描述，供种子构建；完整清单以 saChecklistData 为准）
import { SAFETY_MGMT_CHECKLIST, ROAD_CHECKLIST, BRIDGE_CHECKLIST, PEDESTRIAN_BRIDGE_CHECKLIST, TUNNEL_CHECKLIST, UNDERPASS_CHECKLIST, type ChecklistItem } from '@/utils/saChecklistData'
import photoRoadCrack from '@/assets/sa-photos/photo-road-crack.jpg'
import photoBridgeJoint from '@/assets/sa-photos/photo-bridge-joint.jpg'
import photoTunnelLeak from '@/assets/sa-photos/photo-tunnel-leak.jpg'
import photoWarehouse from '@/assets/sa-photos/photo-warehouse.jpg'
const PHOTO_POOL: string[] = [photoRoadCrack, photoBridgeJoint, photoTunnelLeak, photoWarehouse]
const CHECKLIST_OF: Record<string, ChecklistItem[]> = {
  mgmt: SAFETY_MGMT_CHECKLIST, 城市道路: ROAD_CHECKLIST, 城市桥梁: BRIDGE_CHECKLIST, 人行天桥: PEDESTRIAN_BRIDGE_CHECKLIST, 城市隧道: TUNNEL_CHECKLIST, 人行地道: UNDERPASS_CHECKLIST,
}
export const SEED_HAZARD_TASK_IDS = [12, 13, 14] // 与 EditorResultEdit.SEED_COMPILE_TASK_IDS 同步

function fmt(d: Date): string { const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` }
function nowStamp(): string { const d = new Date(); const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}${Math.floor(1000 + Math.random() * 9000)}.png` }

const SEED_ADVICE = (level: string) => level === '重大隐患'
  ? '建议立即设置警示隔离措施并组织处置，15日内完成整改闭环，整改期间加密巡查频次。'
  : level === '较大隐患'
    ? '建议限期落实整改并同步完善台账记录，整改完成前加强跟踪复核。'
    : '建议列入本年度养护维修计划限期整改，整改完成前加强日常巡查。'
const SEED_NOTE = (it: ChecklistItem) => it.method.includes('现场')
  ? `经现场检查发现，${it.desc}，已拍照留档并当场告知管养单位。`
  : `经查阅台账资料核实，${it.desc}，已向管养单位现场反馈确认。`

// 演示种子编制内容（规则与 EditorResultEdit.buildSeedCompile 一致：mgmt 较大+范围外1条；首个设施主体重大；其余各1条一般）
export function buildSeedCompileFor(task: SaTaskRow): CompileState {
  const st: CompileState = { enabled: {}, subjects: [], sheets: {}, sheetEdited: {}, sheetOff: {}, hazards: {}, figures: [[], [], [], []], images: {} }
  const checkerSeeds = ['林建国', '孙志强', '马文斌', '韩雪梅']
  let hidSeq = 0
  const presentTypes = FACILITY_TYPE_ORDER.filter(ty => (task.targets || []).some(n => typeOf(n) === ty))
  const keys = ['mgmt', ...presentTypes]
  keys.forEach(k => { st.enabled[k] = true })
  let si = 0
  keys.forEach(k => {
    const subjects: SubjectRow[] = k === 'mgmt'
      ? [{ uid: `mgmt||${MAINTAINER_OF_UNIT[task.unitName] || task.unitName}`, sheetKey: 'mgmt', evalType: '安全管理评估', unit: '安全管理', sheetName: '安全管理评估表', subject: MAINTAINER_OF_UNIT[task.unitName] || task.unitName, checkers: [], editor: '郑辉' }]
      : (task.targets || []).filter(n => typeOf(n) === k).map(n => ({ uid: `${k}||${n}`, sheetKey: k, evalType: '设施安全评估', unit: k, sheetName: `${k}单元安全评估表`, subject: n, checkers: [], editor: '郑辉' }))
    subjects.forEach(s => {
      const list = CHECKLIST_OF[s.sheetKey] || []
      const answers: SheetAnswer[] = list.map(() => ({ has: '否', note: '', advice: '', photo: '' }))
      const level = si === 0 ? '较大隐患' : si === 1 ? '重大隐患' : '一般隐患'
      // 优先取整改期限为「按计划实施」的检查项（演示隐患整改时限确认链路：按计划实施→养护单位确认时限）
      const planIdx = list.findIndex(it => it.level === level && it.dl?.type === '按计划实施')
      const idx = planIdx >= 0 ? planIdx : list.findIndex(it => it.level === level)
      if (idx >= 0) {
        const it = list[idx]
        const ph = nowStamp()
        st.images[ph] = PHOTO_POOL[si % 4]
        answers[idx] = { has: '是', note: SEED_NOTE(it), advice: SEED_ADVICE(it.level), photo: ph }
      }
      st.sheets[s.uid] = answers
      st.sheetEdited[s.uid] = true
      st.sheetOff[s.uid] = []
      if (si === 0) {
        const ph = nowStamp()
        st.images[ph] = PHOTO_POOL[3]
        st.hazards[s.uid] = [{ hid: ++hidSeq, level: '一般隐患', desc: '应急物资台账与实物不符，部分防汛物资已超过保质期', advice: '建议一个月内完成应急物资盘点与补充，并建立季度核查机制', photo: ph }]
      }
      s.checkers = [checkerSeeds[si % checkerSeeds.length]]
      st.subjects.push(s)
      si++
    })
  })
  return st
}

// 读取任务编制内容（无本机数据且为种子任务 → 演示构建并写回，保证与详情页首次打开一致）
export function loadCompileOf(task: SaTaskRow): CompileState | null {
  try {
    const raw = window.localStorage.getItem(`stdqs-sa-compile2-${task.id}`)
    if (raw) {
      const o = JSON.parse(raw)
      if (o && Array.isArray(o.subjects)) {
        if (!o.hazards || typeof o.hazards !== 'object') o.hazards = {}
        if (!o.images || typeof o.images !== 'object') o.images = {}
        return o as CompileState
      }
    }
    if (SEED_HAZARD_TASK_IDS.includes(task.id)) {
      const seeded = buildSeedCompileFor(task)
      try { window.localStorage.setItem(`stdqs-sa-compile2-${task.id}`, JSON.stringify(seeded)) } catch { /* 忽略 */ }
      return seeded
    }
  } catch { /* 忽略 */ }
  return null
}

// 整改时限（根据检查项整改期限核定：按计划实施→待确认；自定义天数→当天+days；立即整改→+7天；无期限→按等级推算）
export function deadlineForItem(it?: { level: string; dl?: { type: string; days?: number } }): { deadline: string; overdue: '是' | '否'; planBased: boolean } {
  if (it?.dl?.type === '按计划实施') return { deadline: '按计划实施', overdue: '否', planBased: true }
  let days: number
  if (it?.dl?.type === '自定义天数' && it.dl.days) days = it.dl.days
  else if (it?.dl?.type === '立即整改') days = 7
  else days = it?.level === '重大隐患' ? 10 : it?.level === '较大隐患' ? 30 : 90
  const d = new Date(); d.setDate(d.getDate() + days)
  return { deadline: fmt(d), overdue: '否', planBased: false }
}
// 按等级推算（范围外隐患无检查项期限，演示口径沿用）
export function deadlineOf(level: string): { deadline: string; overdue: '是' | '否' } {
  const days = level === '重大隐患' ? 10 : level === '较大隐患' ? 30 : 90
  const d = new Date(); d.setDate(d.getDate() + days)
  return { deadline: fmt(d), overdue: '否' }
}

// 隐患归集：审核通过任务 → 编制内容展平（检查项「是」+ 检查范围外）
export function collectHazards(tasks: SaTaskRow[], imgResolver?: (fileName: string) => string | undefined): HzRow[] {
  const rows: HzRow[] = []
  tasks.filter(t => t.status === '审核通过').forEach(t => {
    const compile = loadCompileOf(t)
    if (!compile) return
    compile.subjects.forEach(s => {
      const list = CHECKLIST_OF[s.sheetKey] || []
      const answers = compile.sheets[s.uid] || []
      const off = new Set(compile.sheetOff[s.uid] || [])
      answers.forEach((a, i) => {
        if (off.has(i) || a.has !== '是') return
        const it = list[i] || { level: '一般隐患', desc: '' } as ChecklistItem
        const dl = deadlineForItem(it)
        rows.push(rowOf(t, s.subject, s.sheetKey, it.level, it.desc, a.advice || SEED_ADVICE(it.level), a.photo, compile, dl, imgResolver, false))
      })
      ;(compile.hazards[s.uid] || []).forEach(x => {
        const dl = deadlineOf(x.level)
        rows.push(rowOf(t, s.subject, s.sheetKey, x.level, x.desc, x.advice, x.photo, compile, dl, imgResolver, true))
      })
    })
  })
  return rows
}

function rowOf(t: SaTaskRow, subject: string, sheetKey: string, level: string, desc: string, advice: string, photo: string, compile: CompileState, dl: { deadline: string; overdue: '是' | '否'; planBased?: boolean }, imgResolver: ((f: string) => string | undefined) | undefined, fromExtra: boolean): HzRow {
  const unit = sheetKey === 'mgmt' ? '安全管理' : sheetKey
  const facilityType = sheetKey === 'mgmt' ? '安全管理' : bigCat(sheetKey)
  const img = photo && imgResolver ? imgResolver(photo) : undefined
  const uidOf = sheetKey + '||' + subject
  const extras = compile.hazards[uidOf] || []
  const extraIdx = extras.findIndex(x => x.desc === desc && x.level === level)
  const key = [t.id, subject, fromExtra ? 'x' + extraIdx : '', desc].join('|').slice(0, 120)
  return {
    key,
    taskId: t.id, unitName: t.unitName, region: t.region || '', year: t.year, orgName: t.orgName, remark: t.remark,
    unit, subject, facilityType, level, desc, advice, photo, imgSrc: img,
    deadline: dl.deadline, overdue: dl.overdue, status: '待整改', fromExtra,
    planBased: dl.planBased || false,
    supervised: '否', overdueConfirm: '否',
    reporter: t.editorName || '', reportTime: t.submitTime || '',
  }
}
