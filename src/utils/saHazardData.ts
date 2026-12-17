// ============================================================
// 安全评估隐患管理数据层：审核通过任务的隐患归集（共享）
// 权限口径（2026-12-16）：隐患归集本模块后由养护单位整改填报、可转发管理单位责任人；
// 编制人审核整改结果；本次先做安评机构各角色「只读查看」视角页面
// 数据源与编制页一致（stdqs-sa-compile4-{taskId}）；种子任务无本机数据时按同规则演示构建并写回，
// 保证隐患管理页与详情页数据一致（规则与 EditorResultEdit.buildSeedCompile 同步维护）
// ============================================================
import { useSaTasksStore, type SaTaskRow } from '@/stores/saTasks'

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
  status: string        // 状态（待整改 / 待审核 / 审核通过 / 审核驳回）
  fromExtra: boolean    // 是否检查范围外隐患
  reporter?: string     // 上报人员（报告编制人）
  reportTime?: string   // 上报时间（送审时间）
  fix?: HazardFix       // 整改填报内容（养护单位提交后携带）
  forwarded?: HazardForward  // 转发信息（养护单位转发至设施管理单位责任人后携带）
  planBased?: boolean        // 检查项整改期限为「按计划实施」（待养护单位确认整改时限）
  confirm?: HazardConfirm    // 整改时限确认结果（养护单位确认后携带）
  audit?: HazardAudit        // 最近一次审核结果（通过/驳回后携带，详情流程展示）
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

// localStorage 对象存储读取（内部工具；损坏/缺失时回退空对象）
function readStore<T extends object>(key: string): T {
  try {
    const raw = window.localStorage.getItem(key)
    const o = raw ? JSON.parse(raw) : null
    return o && typeof o === 'object' ? (o as T) : ({} as T)
  } catch { return {} as T }
}

// 整改结果持久化（键=HzRow.key，跨端共享：养护单位端填报、编制人端审核读取）
const HAZARD_FIX_KEY = 'stdqs-sa-hazard-fix-v1'
// 各 load 读取前统一确保演示种子就绪（ensureHazardDemoSeeds 为函数声明，模块内可提前调用）
export function loadHazardFixes(): Record<string, HazardFix> {
  ensureHazardDemoSeeds()
  return readStore<Record<string, HazardFix>>(HAZARD_FIX_KEY)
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
  lastFix?: HazardFix   // 驳回时的上次整改填报快照（重新填报时回显，保留整改过程记录；时间早于审核时间）
}
const HAZARD_AUDIT_KEY = 'stdqs-sa-hazard-audit-v1'
export function loadHazardAudits(): Record<string, HazardAudit> {
  ensureHazardDemoSeeds()
  return readStore<Record<string, HazardAudit>>(HAZARD_AUDIT_KEY)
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
// 合并审核结果：通过 → 状态审核通过（整改闭环）；驳回 → 未重新提交时状态已驳回；重新提交后回待审核
// （驳回流程记录始终保留在 audit 字段，整改详情填报页回显驳回意见供养护单位补正）
export function applyAudits(rows: HzRow[], audits: Record<string, HazardAudit>, fixes: Record<string, HazardFix>): HzRow[] {
  return rows.map(r => {
    const a = audits[r.key]
    if (!a) return r
    if (a.choice === '通过') return { ...r, status: '审核通过', audit: a }
    return { ...r, status: fixes[r.key] ? '待审核' : '审核驳回', audit: a }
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
  ensureHazardDemoSeeds()
  return readStore<Record<string, HazardForward>>(HAZARD_FORWARD_KEY)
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
  ensureHazardDemoSeeds()
  return readStore<Record<string, HazardConfirm>>(HAZARD_CONFIRM_KEY)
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

// 隐患督办标记（是否督办=是；政府端督办责令整改的操作入口待后续开发，演示期由种子预置一条督办数据）
export interface HazardSupervised { time: string }
const HAZARD_SUPERVISED_KEY = 'stdqs-sa-hazard-supervised-v1'
export function loadHazardSupervised(): Record<string, HazardSupervised> {
  ensureHazardDemoSeeds()
  return readStore<Record<string, HazardSupervised>>(HAZARD_SUPERVISED_KEY)
}
// 合并督办标记：有记录 → 是否督办=是
export function applySupervised(rows: HzRow[], sup: Record<string, HazardSupervised>): HzRow[] {
  return rows.map(r => (sup[r.key] ? { ...r, supervised: '是' } : r))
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
// 某隐患对应的转发责任人（唯一）：档案三级责任体系 facilityManageUnit/Person/Contact；
// 设施未登记档案时按同委托单位兜底取该单位任一档案的责任人（演示口径：每设施仍有唯一转发对象）
export function officerOfHazard(row: Pick<HzRow, 'subject' | 'unit' | 'unitName' | 'region'>): { name: string; unit: string; contact: string; orgPath: string } | null {
  let rec: ArchRecord | undefined
  if (row.unit === '安全管理') {
    // 安全管理评估主体：设施管理单位即委托单位，取该单位在档案中管养设施的责任人（单位唯一责任人）
    rec = allArchives().find(x => x.facilityManageUnit === row.unitName)
  } else {
    // 设施类评估主体：按设施名查对应档案库
    rec = archiveOfUnit(row.unit).find(x => x.name === row.subject)
    if (!rec) rec = allArchives().find(x => x.facilityManageUnit === row.unitName)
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
interface CompileState { enabled: Record<string, boolean>; subjects: SubjectRow[]; sheets: Record<string, SheetAnswer[]>; sheetEdited: Record<string, boolean>; sheetOff: Record<string, number[]>; hazards: Record<string, ExtraHazard[]>; risks: Record<string, RiskMark[]>; figures: string[][]; images: Record<string, string> }

// 与 EditorResultEdit 同步的口径
export const FACILITY_TYPE_ORDER = ['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道'] as const
const MAINTAINER_OF_UNIT: Record<string, string> = {
  '杭州市市政设施管理中心': '杭州路桥集团股份有限公司',
  '镇海区市政设施管理所': '宁波市政设施养护有限公司',
  '平阳县市政管理处': '温州昌盛市政养护有限公司',
  '义乌市市政设施管理中心': '义乌市市政工程有限公司',
  '定海区市政设施管理中心': '舟山市宏远养护工程有限公司',
  '安吉县市政管理处': '浙江安吉城市建设养护有限公司',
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
export const TYPE_OF: Record<string, string> = { 道路: '城市道路', 桥梁: '城市桥梁', 天桥: '人行天桥', 隧道: '城市隧道', 地道: '人行地道' }
export function typeOf(name: string): string {
  if (name.includes('地道') || name.includes('下穿通道')) return TYPE_OF.地道
  if (name.includes('天桥')) return TYPE_OF.天桥
  if (name.includes('隧道')) return TYPE_OF.隧道
  if (name.includes('桥')) return TYPE_OF.桥梁
  return TYPE_OF.道路
}
function bigCat(type: string): string { return type === '城市道路' ? '道路' : (type === '城市桥梁' || type === '人行天桥') ? '桥梁' : '隧道' }

// 检查表摘要（仅等级与描述，供种子构建；完整清单以 saChecklistData 为准）
import { SAFETY_MGMT_CHECKLIST, ROAD_CHECKLIST, BRIDGE_CHECKLIST, PEDESTRIAN_BRIDGE_CHECKLIST, TUNNEL_CHECKLIST, UNDERPASS_CHECKLIST, type ChecklistItem } from '@/utils/saChecklistData'
import { seedRiskMarksOf, seedAutoRiskMarksOf, type RiskMark } from '@/utils/saRiskSourceData'
import photoRoadCrack from '@/assets/sa-photos/photo-road-crack.jpg'
import photoBridgeJoint from '@/assets/sa-photos/photo-bridge-joint.jpg'
import photoTunnelLeak from '@/assets/sa-photos/photo-tunnel-leak.jpg'
import photoWarehouse from '@/assets/sa-photos/photo-warehouse.jpg'
// 附图演示资产（与 EditorResultEdit 附图一致：四类分布图按类型固定对应）
import figRoad from '@/assets/sa-figures/fig-road.svg'
import figBridge from '@/assets/sa-figures/fig-bridge.svg'
import figTunnel from '@/assets/sa-figures/fig-tunnel.svg'
import figKeyFacility from '@/assets/sa-figures/fig-key-facility.svg'
export const PHOTO_POOL: string[] = [photoRoadCrack, photoBridgeJoint, photoTunnelLeak, photoWarehouse]
export const FIGURE_NAMES = [
  '城市道路隐患分布图（格式支持jpg/png）',
  '城市桥梁（含人行天桥）隐患分布图',
  '城市隧道（含人行地道）隐患分布图',
  '重点设施平面布置图及隐患分布图',
]
export const FIGURE_POOL: string[] = [figRoad, figBridge, figTunnel, figKeyFacility]
const CHECKLIST_OF: Record<string, ChecklistItem[]> = {
  mgmt: SAFETY_MGMT_CHECKLIST, 城市道路: ROAD_CHECKLIST, 城市桥梁: BRIDGE_CHECKLIST, 人行天桥: PEDESTRIAN_BRIDGE_CHECKLIST, 城市隧道: TUNNEL_CHECKLIST, 人行地道: UNDERPASS_CHECKLIST,
}
export const SEED_HAZARD_TASK_IDS = [12, 13, 14] // 历史标记（隐患演示种子所属任务，仅注释用途）；编制种子改为按任务状态判定

// ============================================================
// 隐患/风险源演示密度口径（2026-12-16 用户确认）：以任务评估对象条数为基数
// 总隐患数 ≈ 90%、重大隐患数 ≈ 10%、重要风险源数 ≈ 15%；
// 锚点设施（余杭4设施）与安全管理主体保持精写种子（隐患管理演示种子键对齐），
// 其余设施主体按均匀铺开自动分配等级/检查项，非锚点设施自动生成通用风险源
// ============================================================
const TOTAL_RATIO = 0.9
const MAJOR_RATIO = 0.1
const RISK_RATIO = 0.15
const BIG_RATIO = 0.22 // 较大隐患约占（总预算-重大预算）的比例，其余为一般隐患
const ANCHOR_HOME_REGION = '杭州市余杭区'
// 安全管理主体检查项隐患（较大；隐患管理演示种子键对齐：资质证书 → 整改填报待审核）
export const MGMT_ANCHOR_DESC = '养护单位相应资质证书或安全生产许可证不在有效期内'
// 锚点设施检查项隐患（隐患管理演示种子键对齐：整改填报/转发/审核驳回/督办场景，不可变更）
const ANCHOR_HAZARDS: Record<string, string[]> = {
  '迎宾大道': ['不明原因开裂、塌陷、冒水', '出现较为严重的裂缝类病害'],
  '临平大桥': ['栏杆竖直构件间的最大净间距大于110mm', '泄水管直径过小导致桥面雨水不能及时排走而形成积水'],
  '世纪大道人行天桥': ['栏杆竖直构件间的最大净间距大于110mm', '栏杆构件存在松动错位等'],
  '临平山隧道': ['护坡或挡墙泄水孔堵塞，边沟淤塞，可能影响行车安全', '接缝处止水带外露，可能影响行车安全'],
}
// 锚点/安全管理主体范围外隐患（计入总隐患数：应急物资台账，演示隐患管理转发/整改填报链路）
const MGMT_EXTRA_HAZARD = { level: '一般隐患', desc: '应急物资台账与实物不符，部分防汛物资已超过保质期', advice: '建议一个月内完成应急物资盘点与补充，并建立季度核查机制' }

function levelOfDesc(sheetKey: string, desc: string): string | undefined {
  return (CHECKLIST_OF[sheetKey] || []).find(it => it.desc === desc)?.level
}

export interface SaDensityPlan {
  totalBudget: number                     // 总隐患数预算（90%）
  majorBudget: number                     // 重大隐患数预算（10%）
  riskBudget: number                      // 重要风险源数预算（15%）
  anchorDescs: Record<string, string[]>   // 主体名 → 精写检查项隐患 desc 列表（安全管理主体 + 锚点设施）
  assign: Record<string, string[]>        // 非锚点设施主体 uid → 检查项隐患等级列表（1~2 条，部分主体多条使数据更真实）
  riskSubjects: Record<string, number>    // 非锚点设施主体 uid → 自动生成风险源条数（1~2 条；锚点设施除外）
}

/** 事件条数均匀分给部分主体（人均约 1.6 条：多数主体 1 条、部分主体 2 条）：
 *  返回主体 → 条数，条数总和精确等于 total，主体在线路序上均匀铺开 */
function spreadQuota(pool: string[], total: number): Record<string, number> {
  const quota: Record<string, number> = {}
  if (!pool.length || total <= 0) return quota
  const nSub = Math.min(pool.length, Math.max(1, Math.ceil(total / 1.6)))
  const picked: string[] = []
  for (let i = 0; i < nSub; i++) picked.push(pool[Math.floor((i + 0.5) * pool.length / nSub)])
  const base = Math.floor(total / nSub)
  const extra = total - base * nSub
  // 余数均匀加给部分主体（位置错开），使这些主体多出第 2 条
  const bonus = new Set<number>()
  if (extra > 0) for (let k = 0; k < extra; k++) bonus.add(Math.floor((k + 0.5) * nSub / extra))
  picked.forEach((uid, i) => { quota[uid] = base + (bonus.has(i) ? 1 : 0) })
  return quota
}

/** 隐患/风险源密度分配计划（种子构建与一键填报共用，保证两端口径一致）：
 *  以评估对象条数为基数：总隐患≈90%、重大≈10%、风险源≈15%（总量精确）；
 *  非锚点设施按上速配额分配（部分主体 2 条，不再一主体一条）；
 *  重大/较大按理想分数位置插入一般隐患序列错峰，再连续分片给各主体，
 *  同一主体的多条隐患等级自然混排且检查项不重复 */
export function buildDensityPlan(task: SaTaskRow): SaDensityPlan {
  const targets = (task.targets || []).map(String)
  const n = targets.length
  const region = task.region || ''
  const maintainer = MAINTAINER_OF_UNIT[task.unitName] || task.unitName
  const sheetKeyOf = (uid: string) => uid.slice(0, uid.indexOf('||'))
  const subjOf = (uid: string) => uid.slice(uid.indexOf('||') + 2)
  // 精写锚点：安全管理主体始终 1 条检查项 + 1 条范围外；余杭锚点设施各 2 条
  const anchorDescs: Record<string, string[]> = { [maintainer]: [MGMT_ANCHOR_DESC] }
  if (region === ANCHOR_HOME_REGION) {
    targets.forEach(t => { const d = ANCHOR_HAZARDS[t]; if (d) anchorDescs[t] = [...d] })
  }
  const facilityUids = FACILITY_TYPE_ORDER.flatMap(k => targets.filter(t => typeOf(t) === k).map(t => `${k}||${t}`))
  let anchorHazardCount = 2 // 安全管理主体：检查项 1 条 + 范围外 1 条
  let anchorMajorCount = 0
  facilityUids.forEach(u => {
    const list = anchorDescs[subjOf(u)]
    if (!list) return
    anchorHazardCount += list.length
    list.forEach(desc => { if (levelOfDesc(sheetKeyOf(u), desc) === '重大隐患') anchorMajorCount++ })
  })
  const totalBudget = Math.max(anchorHazardCount, Math.round(n * TOTAL_RATIO))
  const majorBudget = Math.max(anchorMajorCount, Math.round(n * MAJOR_RATIO))
  const riskBudget = Math.round(n * RISK_RATIO)
  const genericTotal = Math.max(0, totalBudget - anchorHazardCount)
  const genericMajor = Math.max(0, Math.min(genericTotal, majorBudget - anchorMajorCount))
  const genericBig = Math.max(0, Math.min(genericTotal - genericMajor, Math.round(Math.max(0, totalBudget - majorBudget) * BIG_RATIO)))
  // 非锚点设施配额分摊（部分主体 2 条；主体均匀选点铺开，总量精确）
  const pool = facilityUids.filter(u => !anchorDescs[subjOf(u)])
  const quota = spreadQuota(pool, genericTotal)
  // 等级条目序列：一般铺底，重大/较大按理想分数位置插入（错峰，避免同级扎堆）
  const levelList: string[] = new Array(genericTotal).fill('一般隐患')
  const insertAt = (count: number, level: string, phase: number) => {
    if (count <= 0) return
    for (let i = 0; i < count; i++) {
      let idx = Math.min(genericTotal - 1, Math.floor((i + phase) * genericTotal / count))
      while (idx < genericTotal && levelList[idx] !== '一般隐患') idx++
      while (idx >= 0 && levelList[idx] !== '一般隐患') idx--
      if (idx >= 0) levelList[idx] = level
    }
  }
  insertAt(genericMajor, '重大隐患', 0.2)
  insertAt(genericBig, '较大隐患', 0.7)
  // 连续分片：各主体按线路序拿连续等级段（同主体内等级自然混排）
  const assign: Record<string, string[]> = {}
  let cur = 0
  Object.keys(quota).forEach(uid => {
    const q = quota[uid]
    assign[uid] = levelList.slice(cur, cur + q)
    cur += q
  })
  // 风险源：锚点设施精写标记计数后，缺口由非锚点设施均匀补足（自动生成通用标注）
  let anchorRiskCount = 0
  const riskPool: string[] = []
  facilityUids.forEach(u => {
    const c = seedRiskMarksOf(subjOf(u), region, sheetKeyOf(u)).length
    if (c) anchorRiskCount += c
    else riskPool.push(u)
  })
  const riskNeed = Math.max(0, riskBudget - anchorRiskCount)
  // 风险源配额分摊（部分主体 2 条，坐标与模板互不重叠）
  const riskSubjects = spreadQuota(riskPool, riskNeed)
  return { totalBudget, majorBudget, riskBudget, anchorDescs, assign, riskSubjects }
}

// 已提交阶段任务（编制内容已产生）：详情页/隐患归集均按此口径播种；待认领/编制中为未编制状态，保留空数据
export function taskSubmittedOnce(t: { status: string }): boolean {
  return ['待校核', '待审核', '审核通过', '驳回'].includes(t.status)
}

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

// 演示种子编制内容（密度口径见 buildDensityPlan：总隐患≈90%、重大≈10%、风险源≈15%，以评估对象条数为基数）
// 安全管理主体与锚点设施保留精写种子（隐患管理演示种子键对齐）；其余设施主体按计划均匀分配等级/检查项
export function buildSeedCompileFor(task: SaTaskRow): CompileState {
  const st: CompileState = { enabled: {}, subjects: [], sheets: {}, sheetEdited: {}, sheetOff: {}, hazards: {}, risks: {}, figures: [[], [], [], []], images: {} }
  const checkerSeeds = ['林建国', '孙志强', '马文斌', '韩雪梅']
  const plan = buildDensityPlan(task)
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
      // 标记检查项隐患（附演示照片映射）：锚点主体按精写 desc，其余按密度计划分配的等级轮换选项
      const markAt = (idx: number, phPool: number) => {
        const it = list[idx]
        const ph = nowStamp()
        st.images[ph] = PHOTO_POOL[phPool % 4]
        answers[idx] = { has: '是', note: SEED_NOTE(it), advice: SEED_ADVICE(it.level), photo: ph }
      }
      const anchorDescs = plan.anchorDescs[s.subject]
      if (anchorDescs?.length) {
        anchorDescs.forEach((desc, j) => {
          const idx = list.findIndex(it => it.desc === desc)
          if (idx >= 0) markAt(idx, si + j * 2)
        })
      } else {
        // 密度计划主体（1~2 条）：按等级列表逐条取候选轮换选项，同主体多条检查项不重复
        const levels = plan.assign[s.uid] || []
        const usedIdx = new Set<number>()
        levels.forEach((level, j) => {
          const cand = list.map((it, i) => ({ it, i })).filter(x => x.it.level === level && !usedIdx.has(x.i))
          if (!cand.length) return
          const c = cand[(si + task.id * 3 + j) % cand.length]
          usedIdx.add(c.i)
          markAt(c.i, si + j)
        })
      }
      st.sheets[s.uid] = answers
      st.sheetEdited[s.uid] = true
      st.sheetOff[s.uid] = []
      // 隐患：安全管理主体的范围外隐患（演示种子键 x0 对齐）
      if (s.sheetKey === 'mgmt') {
        const ph = nowStamp()
        st.images[ph] = PHOTO_POOL[3]
        st.hazards[s.uid] = [{ hid: ++hidSeq, ...MGMT_EXTRA_HAZARD, photo: ph }]
      }
      // 风险源：锚点设施精写标记；计划内非锚点设施自动生成通用标注（可多条，坐标/模板错开）
      if (s.evalType === '设施安全评估') {
        const marks = seedRiskMarksOf(s.subject, task.region || '', s.sheetKey)
        if (marks.length) st.risks[s.uid] = marks
        else if (plan.riskSubjects[s.uid]) {
          const ms = seedAutoRiskMarksOf(s.subject, task.region || '', s.sheetKey, plan.riskSubjects[s.uid])
          if (ms.length) st.risks[s.uid] = ms
        }
      }
      s.checkers = [checkerSeeds[si % checkerSeeds.length]]
      st.subjects.push(s)
      si++
    })
  })
  // 附图种子：每类分布图预置 2 份文件（与编制页附图口径一致，文件名登记 images 映射可预览）
  st.figures = FIGURE_NAMES.map((_, i) => Array.from({ length: 2 }, () => {
    const n = nowStamp()
    st.images[n] = FIGURE_POOL[i]
    return n
  }))
  return st
}

// 读取任务编制内容（无本机数据且已提交阶段任务 → 演示构建并写回，保证与详情页首次打开一致）
// 键版 compile4：密度口径升级（90%/10%/15%），旧版数据废弃重新播种
export function loadCompileOf(task: SaTaskRow): CompileState | null {
  try {
    const raw = window.localStorage.getItem(`stdqs-sa-compile4-${task.id}`)
    if (raw) {
      const o = JSON.parse(raw)
      if (o && Array.isArray(o.subjects)) {
        if (!o.hazards || typeof o.hazards !== 'object') o.hazards = {}
        if (!o.risks || typeof o.risks !== 'object') o.risks = {}
        // 旧版风险源（big/small 单值含 name 字段）归一化为多选数组口径
        Object.values(o.risks).forEach((list: unknown) => {
          if (!Array.isArray(list)) return
          list.forEach((m: any) => {
            if (!Array.isArray(m.big)) m.big = m.big ? [m.big] : []
            if (!Array.isArray(m.small)) m.small = m.small ? [m.small] : []
          })
        })
        if (!o.images || typeof o.images !== 'object') o.images = {}
        // 旧版数据修复：映射表曾缺平阳/定海/镇海/安吉，安全管理主体被存成委托单位名（列表「委托单位=评估主体」同名）。
        // 检测到该特征且现行映射已有对应养护单位时，就地改名并重键编制状态及五个隐患存储的关联键（不改隐患选择，未提交任务不动）
        if (taskSubmittedOnce(task)) {
          const expectMgmt = MAINTAINER_OF_UNIT[task.unitName]
          const mgmtRow = o.subjects.find(s => s.sheetKey === 'mgmt')
          if (expectMgmt && mgmtRow && mgmtRow.subject === task.unitName) {
            const oldUid = mgmtRow.uid
            const newUid = `mgmt||${expectMgmt}`
            const oldPrefix = `${task.id}|${task.unitName}|`
            const newPrefix = `${task.id}|${expectMgmt}|`
            mgmtRow.subject = expectMgmt
            mgmtRow.uid = newUid
            ;(['sheets', 'sheetEdited', 'sheetOff', 'hazards', 'risks', 'images'] as const).forEach(m => {
              const rec = (o as any)[m] as Record<string, unknown> | undefined
              if (rec && oldUid in rec) { rec[newUid] = rec[oldUid]; delete rec[oldUid] }
            })
            ;[HAZARD_FIX_KEY, HAZARD_FORWARD_KEY, HAZARD_AUDIT_KEY, HAZARD_CONFIRM_KEY, HAZARD_SUPERVISED_KEY].forEach(sk => {
              try {
                const rawStore = window.localStorage.getItem(sk)
                if (!rawStore) return
                const store = JSON.parse(rawStore) as Record<string, any>
                let changed = false
                Object.keys(store).forEach(kk => {
                  if (!kk.startsWith(oldPrefix)) return
                  if (store[kk]?.unit === task.unitName) store[kk].unit = expectMgmt
                  if (store[kk]?.lastFix?.unit === task.unitName) store[kk].lastFix.unit = expectMgmt
                  store[newPrefix + kk.slice(oldPrefix.length)] = store[kk]
                  delete store[kk]
                  changed = true
                })
                if (changed) window.localStorage.setItem(sk, JSON.stringify(store))
              } catch { /* 单库失败不影响其余 */ }
            })
            try { window.localStorage.setItem(`stdqs-sa-compile4-${task.id}`, JSON.stringify(o)) } catch { /* 忽略 */ }
          }
        }
        return o as CompileState
      }
    }
    if (taskSubmittedOnce(task)) {
      const seeded = buildSeedCompileFor(task)
      try { window.localStorage.setItem(`stdqs-sa-compile4-${task.id}`, JSON.stringify(seeded)) } catch { /* 忽略 */ }
      return seeded
    }
  } catch { /* 忽略 */ }
  return null
}

// 详情页编制数据兑底：已提交阶段任务无本机编制数据时按种子构建并写回（编制/校对/审核/养护/政府端详情统一入口）
// 政府端编辑评估对象后同步编制状态（编辑阶段任务）：设施类主体按新评估对象清单增删，
// 删除 → 移除主体行并清空其检查表答案/隐患/风险源/附图等关联内容；新增 → 追加主体行（默认未编制答案）。
// 安全管理主体（mgmt）不受影响；无本机编制状态的任务（尚未编制）跳过。
export function syncCompileTargets(task: SaTaskRow, nextTargets: string[]): void {
  try {
    const storeKey = `stdqs-sa-compile4-${task.id}`
    const raw = window.localStorage.getItem(storeKey)
    if (!raw) return
    const o = JSON.parse(raw)
    if (!o || !Array.isArray(o.subjects)) return
    const nextSet = new Set(nextTargets)
    const removedUids = new Set<string>()
    // 删除：评估对象已不在清单中的设施主体（uid = `${sheetKey}||${subject}`）
    o.subjects = (o.subjects as SubjectRow[]).filter(s => {
      if (s.sheetKey === 'mgmt') return true
      if (nextSet.has(s.subject)) return true
      removedUids.add(s.uid)
      return false
    })
    removedUids.forEach(uid => {
      delete o.sheets[uid]; delete o.sheetEdited[uid]; delete o.sheetOff[uid]
      delete o.hazards[uid]; delete o.risks[uid]; delete o.images[uid]
    })
    // 新增：清单中没有对应主体的设施 → 启用该类型并追加主体行 + 默认未编制答案（编制人端可见、待编制）
    const have = new Set((o.subjects as SubjectRow[]).filter(s => s.sheetKey !== 'mgmt').map(s => s.subject))
    let appended = false
    nextTargets.forEach(name => {
      if (have.has(name)) return
      const k = typeOf(name)
      o.enabled[k] = true
      const uid = `${k}||${name}`
      ;(o.subjects as SubjectRow[]).push({ uid, sheetKey: k, evalType: '设施安全评估', unit: k, sheetName: `${k}单元安全评估表`, subject: name, checkers: [], editor: task.editorName || '郑辉' })
      if (!o.sheets[uid]) o.sheets[uid] = (CHECKLIST_OF[k] || []).map(() => ({ has: '否', note: '', advice: '', photo: '' }))
      appended = true
    })
    if (removedUids.size || appended) {
      try { window.localStorage.setItem(storeKey, JSON.stringify(o)) } catch { /* 忽略 */ }
    }
  } catch { /* 忽略：解析失败不阻断任务保存 */ }
}

export function ensureDetailCompile(task: SaTaskRow | undefined): CompileState | null {
  if (!task || !taskSubmittedOnce(task)) return null
  return loadCompileOf(task)
}

// 风险源归集行（重要风险源管理列表）：任务上下文 + 主体信息 + 单条风险源标注
export interface RsRow {
  key: string
  taskId: number
  unitName: string        // 委托单位
  region: string          // 所属地区
  year: string            // 安全评估年份
  orgName: string         // 安评机构名称
  subject: string         // 评估主体（设施名）
  facilityType: string    // 设施类型（城市道路/城市桥梁/人行天桥/城市隧道/人行地道；地图查看用）
  unit: string            // 评估单元（编制页同口径：人行天桥归城市桥梁、人行地道归城市隧道）
  big: string[]           // 风险源大类（多选）
  small: string[]         // 风险源小类（多选）
  note: string            // 备注
  lng: number
  lat: number
}

function evalUnitOf(sheetKey: string): string {
  if (sheetKey === '人行天桥') return '城市桥梁'
  if (sheetKey === '人行地道') return '城市隧道'
  return sheetKey
}

// 风险源归集：与隐患管理同口径（审核通过任务），编制内容设施主体的全部风险源标注逐条展平
// 某主体的全部标注（同 uid 列表）随行附出，供详情弹窗地图查看使用
export function collectRiskSources(tasks: SaTaskRow[]): { rows: RsRow[]; marksOf: Record<string, RiskMark[]> } {
  const rows: RsRow[] = []
  const marksOf: Record<string, RiskMark[]> = {}
  tasks.filter(t => t.status === '审核通过').forEach(t => {
    const compile = loadCompileOf(t)
    if (!compile) return
    compile.subjects.forEach(s => {
      if (s.evalType !== '设施安全评估') return
      const marks = compile.risks[s.uid] || []
      if (!marks.length) return
      const marksKey = `${t.id}|${s.uid}`
      marksOf[marksKey] = marks
      marks.forEach(m => {
        rows.push({
          key: `${t.id}|${s.uid}|${m.id}`,
          taskId: t.id, unitName: t.unitName, region: t.region || '', year: t.year, orgName: t.orgName,
          subject: s.subject, facilityType: s.sheetKey, unit: evalUnitOf(s.sheetKey), big: m.big, small: m.small, note: m.note || '',
          lng: m.lng, lat: m.lat,
        })
      })
    })
  })
  return { rows, marksOf }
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

function rowOf(t: SaTaskRow, subject: string, sheetKey: string, level: string, desc: string, advice: string, photo: string, compile: CompileState, dl: { deadline: string; overdue: string; planBased?: boolean }, imgResolver: ((f: string) => string | undefined) | undefined, fromExtra: boolean): HzRow {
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

// ============================================================
// 演示种子：隐患整改填报/转发/确认/审核预置数据（任务14·余杭，与 buildSeedCompileFor 生成的隐患 key 对齐）
// 场景覆盖：审核通过闭环 / 待审核 / 转发管理单位后填报 / 政府督办 / 设置时限整改计划 / 按计划实施待确认
// 幂等：模块级标记防高频重入 + localStorage 标记仅首次写入（merge 不覆盖已有操作）；标记随 stdqs-sa-* 清理流程一并清除
// v2：每设施主体新增第2条隐患（可填报/可转发），种子扩充后标记升级，旧标清除后重新补齐
// v3：新增2条审核驳回演练数据（审核驳回状态+驳回意见）；通过条目补充审核意见；状态口径：待整改/待审核/审核通过/审核驳回
// v4：驳回记录携带上次整改填报快照（lastFix，重新填报回显）；新增「待我整改」快筛演示数据（三任务集中整改填报20条）
// ============================================================
const HAZARD_DEMO_SEED_FLAG = 'stdqs-sa-hazard-demo-seeded-v7'
let demoSeedTried = false
export function ensureHazardDemoSeeds(): void {
  if (demoSeedTried) return
  demoSeedTried = true
  try {
    // 旧版编制数据迁移先行（安全管理主体改名+关联隐患存储重键）：须在读取各隐患存储前完成，避免内存旧键回写覆盖迁移结果
    try {
      const ts = useSaTasksStore()
      ts.tasks.filter(t => t.status === '审核通过').forEach(t => { try { loadCompileOf(t) } catch { /* 单任务失败跳过 */ } })
    } catch { /* pinia 未就绪时由后续各处 loadCompileOf 调用兑底（均带迁移） */ }
    if (window.localStorage.getItem(HAZARD_DEMO_SEED_FLAG)) return
    const day = 86400000
    const stamp = (offsetDays: number, hm: string) => {
      const d = new Date(Date.now() - offsetDays * day)
      return `${fmt(d)} ${hm}`
    }
    const MAINT = '杭州市余杭市政养护有限公司'
    const MGMT = '余杭区市政设施管理中心'
    const k = (subject: string, desc: string, extra = '') => `14|${subject}|${extra}|${desc}`.slice(0, 120)

    // 整改填报：迎宾大道（审核通过）、临平山隧道（待审核）、资质证书（待审核）、应急物资（转发管理单位后填报→待审核）
    const fixes = readStore<Record<string, HazardFix>>(HAZARD_FIX_KEY)
    const put = (key: string, desc: string, photo: string, unit: string, days: number, hm: string) => {
      if (!fixes[key]) fixes[key] = { desc, photos: [photo], unit, submitTime: stamp(days, hm) }
    }
    put(k('迎宾大道', '不明原因开裂、塌陷、冒水'),
      '已对塌陷冒水段实施注浆处治并重铺沥青面层，处治后连续三天加密观测无新增变形，复检合格。',
      PHOTO_POOL[0], MAINT, 5, '10:24:57')
    put(k('临平山隧道', '护坡或挡墙泄水孔堵塞，边沟淤塞，可能影响行车安全'),
      '已完成洞口护坡泄水孔疏通与边沟清淤，同步设置挡墙截水沟，雨后复查排水通畅。',
      PHOTO_POOL[2], MAINT, 2, '15:41:23')
    put(k(MAINT, '养护单位相应资质证书或安全生产许可证不在有效期内'),
      '安全生产许可证已完成续期换证（有效期三年），已同步更新从业人员台账并报机构备案。',
      PHOTO_POOL[3], MAINT, 2, '09:18:46')
    put(k(MAINT, '应急物资台账与实物不符，部分防汛物资已超过保质期', 'x0'),
      '已完成防汛物资全面盘点，补充沙袋200只、抽水泵2台，超期物资全部更换并建立季度核查机制。',
      PHOTO_POOL[1], MGMT, 1, '14:36:12')

    // 转发：应急物资隐患由养护单位转发至设施管理单位责任人（档案联动）；
    // + 临平大桥泄水管隐患转发（未填报 → 演示政府端承接转发隐患的整改填报）
    const forwards = readStore<Record<string, HazardForward>>(HAZARD_FORWARD_KEY)
    const fwdKey = k(MAINT, '应急物资台账与实物不符，部分防汛物资已超过保质期', 'x0')
    if (!forwards[fwdKey]) {
      forwards[fwdKey] = {
        officer: '李强', contact: '0571-88500002', dept: MGMT,
        orgPath: orgPathOf(MGMT, '杭州市余杭区'), unit: MGMT, time: stamp(4, '11:05:38'),
      }
    }
    const bridgeOfficer = officerOfHazard({ subject: '临平大桥', unit: '城市桥梁', unitName: '余杭区市政设施管理中心', region: '杭州市余杭区' })
    if (bridgeOfficer) {
      const pipeKey = k('临平大桥', '泄水管直径过小导致桥面雨水不能及时排走而形成积水')
      if (!forwards[pipeKey]) {
        forwards[pipeKey] = {
          officer: bridgeOfficer.name, contact: bridgeOfficer.contact, dept: bridgeOfficer.unit,
          orgPath: bridgeOfficer.orgPath, unit: bridgeOfficer.unit, time: stamp(3, '09:52:17'),
        }
      }
    }

    // 确认时限（设置时限+整改计划）：临平大桥栏杆间距隐患（按计划实施第1条）→ 演示整改计划详情/整改填报链路
    const confirms = readStore<Record<string, HazardConfirm>>(HAZARD_CONFIRM_KEY)
    const railKey = k('临平大桥', '栏杆竖直构件间的最大净间距大于110mm')
    if (!confirms[railKey]) {
      confirms[railKey] = {
        choice: '设置时限',
        plan: {
          desc: '按2026年度栏杆专项整治计划实施：先行安装临时警示带与防坠网，同步委托原设计单位出具改造方案，分批更换不满足净距要求的栏杆竖杆，完成后组织专项验收销号。',
          files: [],
          days: 45,
          contact: '陈建国', contactPhone: '0571-88501002',
          resp: bridgeOfficer?.name || '沈国强', respPhone: bridgeOfficer?.contact || '0571-86220045',
          project: '2026年度余杭区道桥隧设施维修工程',
        },
        time: stamp(6, '10:18:44'),
      }
    }

    // 审核：迎宾大道整改结果审核通过（闭环演示）；天桥栏杆松动/隧道止水带被驳回（退回重新整改演示，详情可见驳回意见）
    // 驳回记录携带上次整改填报快照（lastFix）：提交时间早于审核驳回时间，重新填报时回显供补正
    const audits = readStore<Record<string, HazardAudit>>(HAZARD_AUDIT_KEY)
    // 驳回记录无条件覆盖写入：旧版浏览器残留的无 lastFix 驳回记录（v3 种子）在 flag 升级重建时强制刷新为带整改快照的新版演示数据
    const putAudit = (key: string, choice: '通过' | '驳回', note: string, days: number, hm: string, lastFix?: HazardFix) => {
      audits[key] = { choice, note, time: stamp(days, hm), lastFix }
    }
    putAudit(k('迎宾大道', '不明原因开裂、塌陷、冒水'), '通过', '已按要求完成注浆处治并重铺面层，复测无新增变形，同意该隐患销号。', 3, '16:52:09')
    putAudit(k('世纪大道人行天桥', '栏杆构件存在松动错位等'), '驳回', '仅更换了松动构件，未附紧固件扭矩复检记录，且整改照片未覆盖全桥两侧，请补充完整后重新提交。', 2, '14:05:33',
      { desc: '已更换天桥西侧松动栏杆构件并整体复紧，现场通行正常，附整改前后对比照片。', photos: [PHOTO_POOL[1]], unit: MAINT, submitTime: stamp(3, '09:36:45') })
    putAudit(k('临平山隧道', '接缝处止水带外露，可能影响行车安全'), '驳回', '整改照片仅体现止水带复位，未见接缝渗水处理效果及止水带材料合格证明，请按整改要求完善后重新提交。', 1, '10:47:21',
      { desc: '已对洞身接缝外露止水带进行复位固定，同步对接缝渗水部位封堵处理。', photos: [PHOTO_POOL[2]], unit: MAINT, submitTime: stamp(2, '15:20:12') })

    // 督办：临平山隧道泄水孔堵塞隐患督办中完成整改（待审核销号，演示「督办隐患」筛选与是否督办列）
    const supervised = readStore<Record<string, HazardSupervised>>(HAZARD_SUPERVISED_KEY)
    const supKey = k('临平山隧道', '护坡或挡墙泄水孔堵塞，边沟淤塞，可能影响行车安全')
    if (!supervised[supKey]) supervised[supKey] = { time: stamp(2, '10:12:36') }

    // 政府端「待我整改」快筛演示数据：平阳/定海/余杭三个审核通过任务各取部分隐患，
    // 由养护单位集中提交整改填报（无审核记录 → 状态=待审核）；
    // 勾选「待我整改」时这批被筛除，与未填报隐患形成明显筛选对比。
    // 时间逻辑：填报时间均为近三天（晚于各任务审核通过时间，早于当前），时间线自洽。
    try {
      const taskStore = useSaTasksStore()
      const PLAN: [number, number][] = [[3, 8], [6, 8], [14, 4]]
      const FIX_TPL = [
        '已按养护维修规范完成处置并现场复检合格，整改前后对比照片及过程资料已归档备查。',
        '已完成修复加固并复查合格，同步完善日常巡查记录，纳入近期巡查重点复核范围。',
        '已落实专项整治并复检合格，处置结果同步登记台账，后续按计划跟踪复核。',
      ]
      PLAN.forEach(([tid, need]) => {
        const t = taskStore.tasks.find(x => x.id === tid)
        if (!t || t.status !== '审核通过') return
        const compile = loadCompileOf(t)
        if (!compile) return
        const maintainer = maintainerOfUnit(t.unitName) || t.unitName
        // 归一化本任务旧版本播种的计划填报（历经多个种子版本会叠加）：先清除模板条目再重挑，任意浏览器收敛到与全新浏览器一致
        Object.keys(fixes).forEach(kk => {
          if (kk.startsWith(`${t.id}|`) && FIX_TPL.includes(fixes[kk]?.desc)) delete fixes[kk]
        })
        // 候选：检查项「是」隐患（与归集键同格式）；排除已有填报/转发/审核/确认记录，保留各专项演示场景
        const cands: string[] = []
        compile.subjects.forEach(s => {
          const list = CHECKLIST_OF[s.sheetKey] || []
          const answers = compile.sheets[s.uid] || []
          const off = new Set(compile.sheetOff[s.uid] || [])
          answers.forEach((a, i) => {
            if (off.has(i) || a.has !== '是' || !list[i]) return
            cands.push([t.id, s.subject, '', list[i].desc].join('|').slice(0, 120))
          })
        })
        const rest = cands.filter(p => !fixes[p] && !forwards[p] && !audits[p] && !confirms[p])
        const step = Math.max(1, Math.floor(rest.length / need))
        const picked: string[] = []
        for (let i = 0; i < rest.length && picked.length < need; i += step) picked.push(rest[i])
        picked.forEach((key, i) => {
          if (!fixes[key]) fixes[key] = { desc: FIX_TPL[i % FIX_TPL.length], photos: [PHOTO_POOL[i % 4]], unit: maintainer, submitTime: stamp(1 + (i % 3), '09:12:45') }
        })
      })
    } catch { /* pinia 未就绪或无任务数据时跳过，不影响既有种子 */ }

    window.localStorage.setItem(HAZARD_FIX_KEY, JSON.stringify(fixes))
    window.localStorage.setItem(HAZARD_FORWARD_KEY, JSON.stringify(forwards))
    window.localStorage.setItem(HAZARD_CONFIRM_KEY, JSON.stringify(confirms))
    window.localStorage.setItem(HAZARD_AUDIT_KEY, JSON.stringify(audits))
    window.localStorage.setItem(HAZARD_SUPERVISED_KEY, JSON.stringify(supervised))
    window.localStorage.setItem(HAZARD_DEMO_SEED_FLAG, '1')
  } catch { /* 存储异常时忽略，不影响页面运行 */ }
}
