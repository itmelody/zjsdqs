// ============================================================
// 安全评估双端共享 Store（pinia + localStorage 持久化）
// 政府端（监管）与企业端（安全评估单位）通过本 store 联动：
// 任务下达→接单→四阶段作业→成果提交→审核备案→隐患督办整改
// ============================================================
import { defineStore } from 'pinia'
import type { FacilityType } from '@/utils/saChecklistData'

export type TaskStatus =
  | '待接收' | '已接单' | '前期准备' | '安全管理评估' | '设施安全评估'
  | '报告编制' | '待校核' | '待内审' | '已提交待审核' | '已退回' | '已备案'

export type HazardRectifyStatus = '待确认时限' | '整改中' | '待机构审核' | '已销号'

/** 评估对象（受评单位）发起的安评授权：受评单位生成授权码交评估机构，机构凭码新建评估任务（参照燃气安评模式） */
export type AuthStatus = '待使用' | '编制中' | '已完成' | '已作废'

export interface SaAuth {
  id: string
  code: string        // 授权码
  year: string        // 评估年度
  targetUnit: string  // 受评设施管理单位
  region: string
  status: AuthStatus
  authTime: string    // 授权时间
  usedTime?: string   // 机构使用时间
  taskId?: string
  reportName?: string // 任务备案后可查看报告附件
}

export interface TaskStage {
  key: 'prepare' | 'mgmt' | 'facility' | 'report'
  label: string
  time: string
  done: boolean
}

export interface TaskScope {
  type: FacilityType
  facilityCount: number   // 设施总数
  unitTotal: number       // 应评单元数（风险源单元必评 + 抽样30%）
  riskUnitCount: number   // 其中风险源单元数
  evaluated: number       // 已评估单元数
}

export interface SaTask {
  id: string
  name: string
  region: string
  /** 评估对象：设施管理单位（养护单位），安全管理评估与报告第1、2章的受评主体 */
  targetUnit: string
  org: string
  leader: string
  periodStart: string
  periodEnd: string
  status: TaskStatus
  stages: TaskStage[]
  scope: TaskScope[]
  /** 报告签署人员（报告编制→校核→审核→项目负责人） */
  staff?: SaTaskStaff
  /** 报告流转记录 */
  flow?: SaFlowNode[]
  acceptTime?: string
  submitTime?: string
  auditStatus?: '通过并备案' | '退回补充' | null
  auditOpinion?: string
  auditTime?: string
  remark?: string
}

export type SaRole = '项目负责人' | '报告编制' | '报告校核' | '报告审核' | '现场检查'

export interface SaTaskStaff {
  leader: string    // 项目负责人
  author: string[]  // 报告编制
  checker: string   // 报告校核
  auditor: string   // 报告审核
}

export interface SaFlowNode {
  step: '提交校核' | '校核通过' | '校核驳回' | '内审通过' | '内审驳回' | '重新提交校核' | '提交主管部门' | '省级备案' | '省级退回'
  user: string
  time: string
  note?: string
}

/** 评估机构从业人员（与机构人员管理-安全评估单位从业人员一致，供任务选人） */
export interface SaStaff {
  id: number
  unitName: string
  name: string
  roles: SaRole[]
  title: string        // 职称（专业+等级）
  qualification: string // 职业资格
  phone: string
}

export interface SaUnitEval {
  id: string
  taskId: string
  facilityType: FacilityType
  facilityName: string
  unitName: string
  isRiskUnit: boolean
  status: '待填报' | '已填报'
  answers: Record<string, '是' | '否' | '不涉及'>  // key: `${group}|${item}|${desc}`
  hazardCount: number
  fillTime?: string
  evaluator?: string
}

export interface SaHazard {
  id: string
  taskId: string
  facilityType: FacilityType
  facilityName: string
  unitName: string
  checkItem: string
  level: '重大隐患' | '较大隐患' | '一般隐患'
  desc: string
  suggestion: string
  status: HazardRectifyStatus
  foundTime: string
  deadline: string
  rectifyUnit: string
  rectifyNote: string
  rectifyFiles?: string[]            // 整改照片（受评单位上传）
  rectifyTime?: string
  auditOpinion?: string              // 评估机构审核意见（驳回理由/通过备注）
  deadlineConfirmed?: boolean        // 受评单位是否已确认整改时限
}

export interface SaRiskSource {
  id: string
  taskId: string
  facilityType: FacilityType
  facilityName: string
  sourceType: string
  reason: string
}

// 安全管理评估（附录C）填报记录
export interface SaMgmtEval {
  taskId: string
  answers: Record<string, '是' | '否'>
  done: boolean
  evaluator?: string
  fillTime?: string
}

const STORAGE_KEY = 'dqs-sa-store-v3'

function deadlineAfter90(): string {
  const d = new Date()
  d.setDate(d.getDate() + 90)
  return d.toISOString().slice(0, 10)
}

// ---------------- 演示数据种子 ----------------
const STAGE_FULL = (times: [string, string, string, string] = ['', '', '', '']): TaskStage[] => [
  { key: 'prepare', label: '前期准备', time: times[0], done: !!times[0] },
  { key: 'mgmt', label: '安全管理评估', time: times[1], done: !!times[1] },
  { key: 'facility', label: '设施安全评估', time: times[2], done: !!times[2] },
  { key: 'report', label: '报告编制', time: times[3], done: !!times[3] },
]

function seedTasks(): SaTask[] {
  return [
    {
      id: 'SA2026-001', name: '2026年杭州市城市道路系统运行安全评估',
      region: '杭州市', targetUnit: '杭州市市政养护有限公司', org: '浙江省安全评估有限公司', leader: '吴刚',
      periodStart: '2026-05-10', periodEnd: '2026-09-30', status: '设施安全评估',
      stages: STAGE_FULL(['2026-05-14', '2026-06-20', '', '']),
      scope: [
        { type: '城市道路', facilityCount: 1240, unitTotal: 118, riskUnitCount: 9, evaluated: 72 },
        { type: '城市桥梁', facilityCount: 486, unitTotal: 56, riskUnitCount: 6, evaluated: 31 },
        { type: '人行天桥', facilityCount: 85, unitTotal: 18, riskUnitCount: 2, evaluated: 9 },
        { type: '城市隧道', facilityCount: 42, unitTotal: 14, riskUnitCount: 3, evaluated: 5 },
        { type: '人行地道', facilityCount: 38, unitTotal: 9, riskUnitCount: 1, evaluated: 3 },
      ],
      acceptTime: '2026-05-12', remark: '西湖区、拱墅区段优先评估',
    },
    {
      id: 'SA2026-002', name: '2026年宁波市城市道路系统运行安全评估',
      region: '宁波市', targetUnit: '宁波市市政设施养护所', org: '宁波市桥梁安全评估中心', leader: '冯明',
      periodStart: '2026-03-01', periodEnd: '2026-08-15', status: '待内审',
      staff: { leader: '冯明', author: ['何丽'], checker: '徐浩', auditor: '钱国栋' },
      flow: [
        { step: '提交校核', user: '何丽', time: '2026-07-18', note: '全部检查表编制完成，申请校核' },
        { step: '校核通过', user: '徐浩', time: '2026-07-20', note: '单元划分与抽样比例符合导则要求，同意提交审核' },
      ],
      stages: STAGE_FULL(['2026-03-04', '2026-04-10', '2026-06-28', '2026-07-20']),
      scope: [
        { type: '城市道路', facilityCount: 980, unitTotal: 92, riskUnitCount: 7, evaluated: 92 },
        { type: '城市桥梁', facilityCount: 392, unitTotal: 48, riskUnitCount: 5, evaluated: 48 },
        { type: '人行天桥', facilityCount: 67, unitTotal: 15, riskUnitCount: 2, evaluated: 15 },
        { type: '城市隧道', facilityCount: 31, unitTotal: 11, riskUnitCount: 2, evaluated: 11 },
        { type: '人行地道', facilityCount: 29, unitTotal: 8, riskUnitCount: 1, evaluated: 8 },
      ],
      acceptTime: '2026-03-02',
    },
    // 温州任务不预置：由受评单位（温州市市政设施建设管理有限公司）发起安评授权，评估机构凭授权码新建
    {
      id: 'SA2026-004', name: '2026年湖州市城市道路系统运行安全评估',
      region: '湖州市', targetUnit: '湖州市城市养护有限公司', org: '宁波市桥梁安全评估中心', leader: '何丽',
      periodStart: '2026-06-01', periodEnd: '2026-11-30', status: '待校核',
      staff: { leader: '冯明', author: ['何丽'], checker: '徐浩', auditor: '钱国栋' },
      flow: [
        { step: '提交校核', user: '何丽', time: '2026-09-20', note: '报告按附录大纲编制完成，申请校核' },
      ],
      stages: STAGE_FULL(['2026-06-03', '2026-07-02', '2026-09-15', '']),
      scope: [
        { type: '城市道路', facilityCount: 520, unitTotal: 51, riskUnitCount: 5, evaluated: 51 },
        { type: '城市桥梁', facilityCount: 188, unitTotal: 26, riskUnitCount: 3, evaluated: 26 },
        { type: '人行天桥', facilityCount: 34, unitTotal: 8, riskUnitCount: 1, evaluated: 8 },
        { type: '城市隧道', facilityCount: 17, unitTotal: 6, riskUnitCount: 1, evaluated: 6 },
        { type: '人行地道', facilityCount: 14, unitTotal: 4, riskUnitCount: 1, evaluated: 4 },
      ],
      acceptTime: '2026-05-30',
    },
    {
      id: 'SA2025-011', name: '2025年绍兴市城市道路系统运行安全评估',
      region: '绍兴市', targetUnit: '绍兴市市政设施管理有限公司', org: '浙江省安全评估有限公司', leader: '吴刚',
      periodStart: '2025-04-01', periodEnd: '2025-10-31', status: '已备案',
      staff: { leader: '吴刚', author: ['郑辉', '林建国'], checker: '陈立新', auditor: '周国安' },
      flow: [
        { step: '提交校核', user: '郑辉', time: '2025-09-20' },
        { step: '校核通过', user: '陈立新', time: '2025-09-24' },
        { step: '内审通过', user: '周国安', time: '2025-09-28' },
        { step: '提交主管部门', user: '吴刚', time: '2025-10-15' },
        { step: '省级备案', user: '省建设厅', time: '2025-11-08', note: '评估程序符合导则要求，风险源识别与抽样比例合规，报告结论明确，同意备案。' },
      ],
      stages: STAGE_FULL(['2025-04-03', '2025-05-12', '2025-08-20', '2025-09-25']),
      scope: [
        { type: '城市道路', facilityCount: 610, unitTotal: 62, riskUnitCount: 6, evaluated: 62 },
        { type: '城市桥梁', facilityCount: 205, unitTotal: 28, riskUnitCount: 3, evaluated: 28 },
        { type: '人行天桥', facilityCount: 40, unitTotal: 9, riskUnitCount: 1, evaluated: 9 },
        { type: '城市隧道', facilityCount: 15, unitTotal: 5, riskUnitCount: 1, evaluated: 5 },
        { type: '人行地道', facilityCount: 12, unitTotal: 3, riskUnitCount: 1, evaluated: 3 },
      ],
      acceptTime: '2025-04-02', submitTime: '2025-10-15', auditStatus: '通过并备案', auditTime: '2025-11-08',
      auditOpinion: '评估程序符合导则要求，风险源识别与抽样比例合规，报告结论明确，同意备案。',
    },
    {
      id: 'SA2025-009', name: '2025年嘉兴市城市道路系统运行安全评估',
      region: '嘉兴市', targetUnit: '嘉兴市市政园林有限公司', org: '宁波市桥梁安全评估中心', leader: '冯明',
      periodStart: '2025-02-10', periodEnd: '2025-09-30', status: '已备案',
      staff: { leader: '冯明', author: ['何丽'], checker: '徐浩', auditor: '钱国栋' },
      flow: [
        { step: '提交校核', user: '何丽', time: '2025-09-02' },
        { step: '校核通过', user: '徐浩', time: '2025-09-05' },
        { step: '内审通过', user: '钱国栋', time: '2025-09-08' },
        { step: '提交主管部门', user: '冯明', time: '2025-09-12' },
        { step: '省级备案', user: '省建设厅', time: '2025-10-10', note: '同意备案，其中1项重大隐患已按期完成整治销号。' },
      ],
      stages: STAGE_FULL(['2025-02-12', '2025-03-20', '2025-07-08', '2025-08-30']),
      scope: [
        { type: '城市道路', facilityCount: 575, unitTotal: 58, riskUnitCount: 6, evaluated: 58 },
        { type: '城市桥梁', facilityCount: 176, unitTotal: 24, riskUnitCount: 2, evaluated: 24 },
        { type: '人行天桥', facilityCount: 28, unitTotal: 7, riskUnitCount: 1, evaluated: 7 },
        { type: '城市隧道', facilityCount: 12, unitTotal: 4, riskUnitCount: 1, evaluated: 4 },
        { type: '人行地道', facilityCount: 10, unitTotal: 3, riskUnitCount: 1, evaluated: 3 },
      ],
      acceptTime: '2025-02-11', submitTime: '2025-09-12', auditStatus: '通过并备案', auditTime: '2025-10-10',
      auditOpinion: '同意备案，其中1项重大隐患已按期完成整治销号。',
    },
  ]
}

function seedUnitEvals(): SaUnitEval[] {
  const mk = (i: Partial<SaUnitEval> & { id: string; taskId: string; facilityType: FacilityType; facilityName: string; unitName: string }): SaUnitEval => ({
    isRiskUnit: false, status: '待填报', answers: {}, hazardCount: 0, ...i,
  })
  return [
    mk({ id: 'UE-0001', taskId: 'SA2026-001', facilityType: '城市道路', facilityName: '文一西路（绕城高速-荆长大道）', unitName: 'CJ-01 文一西路K12+300~K13+100段', isRiskUnit: true, status: '已填报', hazardCount: 2, fillTime: '2026-07-05', evaluator: '郑辉' }),
    mk({ id: 'UE-0002', taskId: 'SA2026-001', facilityType: '城市桥梁', facilityName: '复兴大桥', unitName: 'QJ-03 复兴大桥主桥及引桥', isRiskUnit: true, status: '已填报', hazardCount: 2, fillTime: '2026-07-18', evaluator: '郑辉' }),
    mk({ id: 'UE-0003', taskId: 'SA2026-001', facilityType: '城市隧道', facilityName: '西湖大道隧道', unitName: 'SD-02 西湖大道隧道出口段', isRiskUnit: true, status: '已填报', hazardCount: 1, fillTime: '2026-08-02', evaluator: '郑辉' }),
    mk({ id: 'UE-0004', taskId: 'SA2026-001', facilityType: '城市道路', facilityName: '莫干山路（环城北路-萍水街）', unitName: 'CJ-15 莫干山路K3+200~K4+000段' }),
    mk({ id: 'UE-0005', taskId: 'SA2026-001', facilityType: '人行天桥', facilityName: '环城北路天桥', unitName: 'TQ-01 环城北路天桥主体' }),
    mk({ id: 'UE-0006', taskId: 'SA2026-001', facilityType: '人行地道', facilityName: '庆春路地下通道', unitName: 'DD-01 庆春路地下通道' }),
    mk({ id: 'UE-0101', taskId: 'SA2026-002', facilityType: '城市桥梁', facilityName: '甬江大桥', unitName: 'QJ-01 甬江大桥主桥', isRiskUnit: true, status: '已填报', hazardCount: 3, fillTime: '2026-05-16', evaluator: '何丽' }),
    mk({ id: 'UE-0102', taskId: 'SA2026-002', facilityType: '城市道路', facilityName: '中山路（望京路-世纪大道）', unitName: 'CJ-02 中山路K7+000~K8+200段', status: '已填报', hazardCount: 1, fillTime: '2026-05-28', evaluator: '何丽' }),
    mk({ id: 'UE-0103', taskId: 'SA2026-002', facilityType: '人行地道', facilityName: '天一广场地下通道', unitName: 'DD-01 天一广场地下通道', status: '已填报', hazardCount: 0, fillTime: '2026-06-15', evaluator: '何丽' }),
    mk({ id: 'UE-0201', taskId: 'SA2026-004', facilityType: '城市隧道', facilityName: '太湖南下穿通道', unitName: 'SD-01 太湖南下穿通道', isRiskUnit: true, status: '已填报', hazardCount: 2, fillTime: '2026-08-26', evaluator: '何丽' }),
    mk({ id: 'UE-0202', taskId: 'SA2026-004', facilityType: '城市道路', facilityName: '二环东路（三环北路-湖东大道）', unitName: 'CJ-04 二环东路K9+100~K10+300段', status: '已填报', hazardCount: 2, fillTime: '2026-08-12', evaluator: '何丽' }),
  ]
}

function seedHazards(): SaHazard[] {
  const mk = (i: Partial<SaHazard> & { id: string; taskId: string; facilityType: FacilityType; facilityName: string; unitName: string; level: SaHazard['level']; desc: string }): SaHazard => ({
    checkItem: '', suggestion: '按养护技术标准限期维修整治，纳入日常巡查重点跟踪', status: '待确认时限',
    foundTime: '2026-07-05', deadline: '2026-10-05', rectifyUnit: '属地养护单位', rectifyNote: '', ...i,
  })
  return [
    mk({ id: 'HZ-0001', taskId: 'SA2026-001', facilityType: '城市道路', facilityName: '文一西路（绕城高速-荆长大道）', unitName: 'CJ-01 文一西路K12+300~K13+100段', checkItem: '路基', level: '重大隐患', desc: 'K12+760 处路基出现异常沉陷，疑似地下病害体Ⅲ级', suggestion: '立即组织地质雷达复测，限速通行并设置警示，一周内提交处治方案', status: '整改中', foundTime: '2026-07-05', deadline: '2026-09-05', rectifyUnit: '杭州市市政养护有限公司', rectifyNote: '雷达复测完成，注浆处治方案已评审，现场围挡已落实' }),
    mk({ id: 'HZ-0002', taskId: 'SA2026-001', facilityType: '城市道路', facilityName: '文一西路（绕城高速-荆长大道）', unitName: 'CJ-01 文一西路K12+300~K13+100段', checkItem: '照明设施', level: '较大隐患', desc: 'K13+020 灯杆基础松动、杆体倾斜约15°', status: '待机构审核', foundTime: '2026-07-05', deadline: '2026-08-20', rectifyUnit: '杭州市市政养护有限公司', rectifyNote: '已更换基础螺栓并校正杆体，等待复核', rectifyTime: '2026-08-25' }),
    mk({ id: 'HZ-0003', taskId: 'SA2026-001', facilityType: '城市桥梁', facilityName: '复兴大桥', unitName: 'QJ-03 复兴大桥主桥及引桥', checkItem: '桥面系', level: '较大隐患', desc: '北引桥3#墩处伸缩缝型钢断裂翘起约4cm', suggestion: '限期更换该伸缩缝单元，期间加强夜间巡查', status: '整改中', foundTime: '2026-07-18', deadline: '2026-10-18', rectifyUnit: '杭州市市政养护有限公司', rectifyNote: '伸缩缝构件已订货，计划9月中旬夜间封闭施工更换' }),
    mk({ id: 'HZ-0004', taskId: 'SA2026-001', facilityType: '城市桥梁', facilityName: '复兴大桥', unitName: 'QJ-03 复兴大桥主桥及引桥', checkItem: '其他附属设施', level: '一般隐患', desc: '主桥桥名牌褪色模糊，限载牌局部破损', suggestion: '限期更新标志标牌', status: '已销号', foundTime: '2026-07-18', deadline: '2026-08-18', rectifyUnit: '杭州市市政养护有限公司', rectifyNote: '已更换桥名牌与限载牌', rectifyTime: '2026-08-02' }),
    mk({ id: 'HZ-0005', taskId: 'SA2026-001', facilityType: '城市隧道', facilityName: '西湖大道隧道', unitName: 'SD-02 西湖大道隧道出口段', checkItem: '机电设施', level: '较大隐患', desc: '出口段2台射流风机运行异响，预埋连接件锈蚀', suggestion: '停用检修风机并复紧预埋件，检测合格后恢复运行', status: '待确认时限', foundTime: '2026-08-02', deadline: '2026-11-02' }),
    mk({ id: 'HZ-0101', taskId: 'SA2026-002', facilityType: '城市桥梁', facilityName: '甬江大桥', unitName: 'QJ-01 甬江大桥主桥', checkItem: '上部结构', level: '重大隐患', desc: '主梁 12# 墩顶负弯矩区裂缝宽度 0.28mm，超过 CJJ99 表5.3.2 限值', suggestion: '立即委托专业机构进行结构验算，采取限载措施并实施加固', status: '整改中', foundTime: '2026-05-16', deadline: '2026-11-16', rectifyUnit: '宁波市市政设施养护所', rectifyNote: '已完成结构验算，限载15t措施已实施，加固方案评审通过，10月进场' }),
    mk({ id: 'HZ-0102', taskId: 'SA2026-002', facilityType: '城市桥梁', facilityName: '甬江大桥', unitName: 'QJ-01 甬江大桥主桥', checkItem: '下部结构', level: '较大隐患', desc: '6# 墩支座剪切变形超限、局部脱空', status: '待机构审核', foundTime: '2026-05-16', deadline: '2026-09-16', rectifyUnit: '宁波市市政设施养护所', rectifyNote: '已完成支座更换，待第三方检测复核', rectifyTime: '2026-09-08' }),
    mk({ id: 'HZ-0103', taskId: 'SA2026-002', facilityType: '城市桥梁', facilityName: '甬江大桥', unitName: 'QJ-01 甬江大桥主桥', checkItem: '场所环境', level: '一般隐患', desc: '桥下空间堆放施工杂物，占用消防通道', status: '已销号', foundTime: '2026-05-16', deadline: '2026-06-16', rectifyUnit: '宁波市市政设施养护所', rectifyNote: '杂物已清理完毕', rectifyTime: '2026-05-30' }),
    mk({ id: 'HZ-0104', taskId: 'SA2026-002', facilityType: '城市道路', facilityName: '中山路（望京路-世纪大道）', unitName: 'CJ-02 中山路K7+000~K8+200段', checkItem: '路面', level: '较大隐患', desc: 'K7+850 沥青路面结构强度评价不足，车辙深度超标', suggestion: '纳入年度大中修计划，铣刨重铺结构层', status: '整改中', foundTime: '2026-05-28', deadline: '2026-12-31', rectifyUnit: '宁波市市政设施养护所', rectifyNote: '已列入2027年大中修项目库，过渡期加强巡查' }),
    mk({ id: 'HZ-0201', taskId: 'SA2026-004', facilityType: '城市隧道', facilityName: '太湖南下穿通道', unitName: 'SD-01 太湖南下穿通道', checkItem: '机电设施', level: '重大隐患', desc: '下穿段 3 处积水标识不清晰，1# 泵站水泵运行故障，雨水期积水风险高', suggestion: '限期修复水泵机组、更新积水标识，接入省厅积水监测系统', status: '待确认时限', foundTime: '2026-08-26', deadline: '2026-11-26' }),
    mk({ id: 'HZ-0202', taskId: 'SA2026-004', facilityType: '城市隧道', facilityName: '太湖南下穿通道', unitName: 'SD-01 太湖南下穿通道', checkItem: '土建设施', level: '较大隐患', desc: '出口段侧墙内装饰板局部变形、两处松动', status: '待确认时限', foundTime: '2026-08-26', deadline: '2026-12-26' }),
    mk({ id: 'HZ-0203', taskId: 'SA2026-004', facilityType: '城市道路', facilityName: '二环东路（三环北路-湖东大道）', unitName: 'CJ-04 二环东路K9+100~K10+300段', checkItem: '其他附属设施', level: '一般隐患', desc: 'K9+600 检查井盖松动、不配套', status: '已销号', foundTime: '2026-08-12', deadline: '2026-09-12', rectifyUnit: '湖州市城市养护有限公司', rectifyNote: '已换装防沉降井盖', rectifyTime: '2026-08-20' }),
    mk({ id: 'HZ-1101', taskId: 'SA2025-011', facilityType: '城市桥梁', facilityName: '绍兴解放大道跨线桥', unitName: 'QJ-01 解放大道跨线桥', checkItem: '上部结构', level: '重大隐患', desc: '独柱墩抗倾覆性能不足（匝道段）', suggestion: '增设墩柱盖梁挡块与限位装置，按方案实施加固', status: '已销号', foundTime: '2025-06-12', deadline: '2025-10-31', rectifyUnit: '绍兴市市政设施管理有限公司', rectifyNote: '抗倾覆加固工程完工并经第三方检测合格', rectifyTime: '2025-10-22' }),
    mk({ id: 'HZ-1102', taskId: 'SA2025-011', facilityType: '城市道路', facilityName: '胜利西路（府山桥-二环西路）', unitName: 'CJ-03 胜利西路K5+400~K6+100段', checkItem: '场所环境', level: '较大隐患', desc: '路侧高边坡（土质＞20m）坡面冲刷局部滑塌', suggestion: '实施挂网喷播防护并完善截排水系统', status: '已销号', foundTime: '2025-05-12', deadline: '2025-09-30', rectifyUnit: '绍兴市市政设施管理有限公司', rectifyNote: '边坡防护工程完工验收', rectifyTime: '2025-09-15' }),
    mk({ id: 'HZ-0901', taskId: 'SA2025-009', facilityType: '人行天桥', facilityName: '中山路八佰伴天桥', unitName: 'TQ-01 八佰伴天桥主体', checkItem: '桥面系', level: '较大隐患', desc: '桥面铺装防滑能力不足，雨季行人滑倒风险大', suggestion: '加铺防滑磨耗层', status: '已销号', foundTime: '2025-04-18', deadline: '2025-08-31', rectifyUnit: '嘉兴市市政园林有限公司', rectifyNote: '防滑层加铺完成', rectifyTime: '2025-07-06' }),
  ]
}

function seedMgmtEvals(): SaMgmtEval[] {
  return [
    { taskId: 'SA2025-011', answers: {}, done: true, evaluator: '郑辉', fillTime: '2025-05-10' },
    { taskId: 'SA2025-009', answers: {}, done: true, evaluator: '何丽', fillTime: '2025-03-18' },
    { taskId: 'SA2026-002', answers: {}, done: true, evaluator: '何丽', fillTime: '2026-04-08' },
    { taskId: 'SA2026-004', answers: {}, done: true, evaluator: '何丽', fillTime: '2026-07-01' },
  ]
}

// 评估机构人员库（与机构人员管理-安全评估单位从业人员一致；角色权限：报告编制/校核/审核/项目负责人/现场检查）
function seedStaffPool(): SaStaff[] {
  return [
    { id: 1, unitName: '浙江省安全评估有限公司', name: '周国安', roles: ['报告审核'], title: '道路桥梁与隧道工程·正高级工程师', qualification: '注册土木工程师（道路工程）', phone: '13800004010' },
    { id: 2, unitName: '浙江省安全评估有限公司', name: '吴刚', roles: ['项目负责人', '报告审核'], title: '桥梁工程·高级工程师', qualification: '一级注册结构工程师', phone: '13800004011' },
    { id: 3, unitName: '浙江省安全评估有限公司', name: '陈立新', roles: ['报告校核'], title: '隧道工程·高级工程师', qualification: '注册土木工程师（隧道工程）', phone: '13800004012' },
    { id: 4, unitName: '浙江省安全评估有限公司', name: '郑辉', roles: ['报告编制', '现场检查'], title: '道路工程·工程师', qualification: '二级注册结构工程师', phone: '13800004013' },
    { id: 5, unitName: '浙江省安全评估有限公司', name: '林建国', roles: ['现场检查', '报告编制'], title: '桥梁工程·工程师', qualification: '公路水运检测师（桥梁）', phone: '13800004014' },
    { id: 6, unitName: '宁波市桥梁安全评估中心', name: '钱国栋', roles: ['报告审核', '项目负责人'], title: '桥梁工程·正高级工程师', qualification: '一级注册结构工程师', phone: '13800005010' },
    { id: 7, unitName: '宁波市桥梁安全评估中心', name: '冯明', roles: ['项目负责人'], title: '道路工程·高级工程师', qualification: '注册土木工程师（道路工程）', phone: '13800005011' },
    { id: 8, unitName: '宁波市桥梁安全评估中心', name: '徐浩', roles: ['报告校核'], title: '隧道工程·高级工程师', qualification: '注册土木工程师（隧道工程）', phone: '13800005012' },
    { id: 9, unitName: '宁波市桥梁安全评估中心', name: '何丽', roles: ['报告编制', '现场检查'], title: '桥梁工程·工程师', qualification: '公路水运检测师（桥梁）', phone: '13800005013' },
  ]
}

// ---- 授权码种子（受评单位发起，关联既有任务；温州AU-004留给授权码流程实测） ----
function seedAuths(): SaAuth[] {
  return [
    { id: 'AU-001', code: 'SA26-HZ0417', year: '2026', targetUnit: '杭州市市政养护有限公司', region: '杭州市', status: '编制中', authTime: '2026-04-20', usedTime: '2026-05-12', taskId: 'SA2026-001' },
    { id: 'AU-002', code: 'SA26-NB0385', year: '2026', targetUnit: '宁波市市政设施养护所', region: '宁波市', status: '编制中', authTime: '2026-02-25', usedTime: '2026-03-02', taskId: 'SA2026-002' },
    { id: 'AU-003', code: 'SA26-HU0892', year: '2026', targetUnit: '湖州市城市养护有限公司', region: '湖州市', status: '编制中', authTime: '2026-05-26', usedTime: '2026-05-30', taskId: 'SA2026-004' },
    { id: 'AU-004', code: 'SA26-WZ1359', year: '2026', targetUnit: '温州市市政设施建设管理有限公司', region: '温州市', status: '待使用', authTime: '2026-12-10' },
    { id: 'AU-005', code: 'SA25-SX0741', year: '2025', targetUnit: '绍兴市市政设施管理有限公司', region: '绍兴市', status: '已完成', authTime: '2025-03-28', usedTime: '2025-04-02', taskId: 'SA2025-011', reportName: '《2025年绍兴市城市道路系统运行安全评估报告》' },
    { id: 'AU-006', code: 'SA25-JX0516', year: '2025', targetUnit: '嘉兴市市政园林有限公司', region: '嘉兴市', status: '已完成', authTime: '2025-02-06', usedTime: '2025-02-11', taskId: 'SA2025-009', reportName: '《2025年嘉兴市城市道路系统运行安全评估报告》' },
    { id: 'AU-007', code: 'SA26-JH2220', year: '2026', targetUnit: '金华市市政工程有限公司', region: '金华市', status: '已作废', authTime: '2026-08-01' },
  ]
}

function seedRiskSources(): SaRiskSource[] {
  return [
    { id: 'RS-0001', taskId: 'SA2026-001', facilityType: '城市道路', facilityName: '文一西路（绕城高速-荆长大道）', sourceType: '施工影响范围道路', reason: '邻近地铁 5 号线盾构区间，处于地铁等地下施工影响范围' },
    { id: 'RS-0002', taskId: 'SA2026-001', facilityType: '城市道路', facilityName: '之浦路（留和路-绕城）', sourceType: '不良地质区域道路', reason: '地下管线渗漏风险区，历史水淹记录 2 次' },
    { id: 'RS-0003', taskId: 'SA2026-001', facilityType: '城市桥梁', facilityName: '复兴大桥', sourceType: '重点结构桥梁', reason: '单跨跨径 156m＞150m，Ⅲ类养护 C 级' },
    { id: 'RS-0004', taskId: 'SA2026-001', facilityType: '城市隧道', facilityName: '西湖大道隧道', sourceType: '技术状况差的隧道', reason: '服役 18 年，衬砌曾两次实施加固，B 段技术状况 D 级' },
    { id: 'RS-0005', taskId: 'SA2026-001', facilityType: '人行地道', facilityName: '庆春路地下通道', sourceType: '使用功能差的隧道', reason: '汛期排水不畅易积水致涝' },
    { id: 'RS-0101', taskId: 'SA2026-002', facilityType: '城市桥梁', facilityName: '甬江大桥', sourceType: '技术状况差的桥梁', reason: '服役 31 年且主梁曾加固，Ⅱ类养护 C 级' },
    { id: 'RS-0102', taskId: 'SA2026-002', facilityType: '城市隧道', facilityName: '常洪隧道', sourceType: '受外部环境影响的隧道', reason: '穿越甬江，河床冲刷风险较大，季节水位变化大' },
    { id: 'RS-1101', taskId: 'SA2025-011', facilityType: '城市桥梁', facilityName: '绍兴解放大道跨线桥', sourceType: '重点结构桥梁', reason: '独柱墩匝道，曲线匝道段' },
    { id: 'RS-1102', taskId: 'SA2025-011', facilityType: '城市道路', facilityName: '胜利西路（府山桥-二环西路）', sourceType: '风险较大边坡', reason: '路侧高边坡（土质＞20m），坡面冲刷局部滑塌' },
    { id: 'RS-0901', taskId: 'SA2025-009', facilityType: '城市道路', facilityName: '中山路（环城东路-东方路）', sourceType: '不良地质区域道路', reason: '地下管线渗漏风险区' },
  ]
}

// ---------------- store ----------------
interface SaState {
  auths: SaAuth[]
  tasks: SaTask[]
  unitEvals: SaUnitEval[]
  hazards: SaHazard[]
  riskSources: SaRiskSource[]
  mgmtEvals: SaMgmtEval[]
  staffPool: SaStaff[]
}

export const STATUS_ORDER: TaskStatus[] = ['已接单', '前期准备', '安全管理评估', '设施安全评估', '报告编制', '待校核', '待内审', '已提交待审核', '已退回', '已备案']

let persistUnsubscribe: (() => void) | null = null

export function initSaPersist() {
  if (persistUnsubscribe) return
  const store = useSaStore()
  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify({
    auths: store.auths, tasks: store.tasks, unitEvals: store.unitEvals,
    hazards: store.hazards, riskSources: store.riskSources, mgmtEvals: store.mgmtEvals, staffPool: store.staffPool,
  }))
  persistUnsubscribe = store.$subscribe(() => save())
  save()
}

export const useSaStore = defineStore('saAssessment', {
  state: (): SaState => loadState(),
  getters: {
    taskById: (s) => (id: string) => s.tasks.find((t) => t.id === id),
    authsOfUnit: (s) => (targetUnit: string) => s.auths.filter((a) => a.targetUnit === targetUnit),
    myHazards: (s) => (taskId: string) => s.hazards.filter((h) => h.taskId === taskId),
    unitsOfTask: (s) => (taskId: string) => s.unitEvals.filter((u) => u.taskId === taskId),
    hazardsOfTask: (s) => (taskId: string) => s.hazards.filter((h) => h.taskId === taskId),
    riskSourcesOfTask: (s) => (taskId: string) => s.riskSources.filter((r) => r.taskId === taskId),
    mgmtEvalOfTask: (s) => (taskId: string) => s.mgmtEvals.find((m) => m.taskId === taskId),
    staffPoolOf: (s) => (unitName: string) => s.staffPool.filter((p) => p.unitName === unitName),
    staffByRole: (s) => (unitName: string, role: SaRole) => s.staffPool.filter((p) => p.unitName === unitName && p.roles.includes(role)),
  },
  actions: {
    // ---- 企业端动作 ----
    acceptTask(id: string) {
      const t = this.tasks.find((x) => x.id === id)
      if (t && t.status === '待接收') {
        t.status = '已接单'
        t.acceptTime = new Date().toISOString().slice(0, 10)
      }
    },
    beginPrepare(id: string) {
      const t = this.tasks.find((x) => x.id === id)
      if (t && t.status === '已接单') {
        t.status = '前期准备'
        const st = t.stages.find((s) => s.key === 'prepare')
        if (st && !st.done) { st.done = true; st.time = new Date().toISOString().slice(0, 10) }
      }
    },
    startPhase(id: string, phase: '安全管理评估' | '设施安全评估' | '报告编制') {
      const t = this.tasks.find((x) => x.id === id)
      if (!t) return
      const map: Record<typeof phase, TaskStage['key']> = { 安全管理评估: 'mgmt', 设施安全评估: 'facility', 报告编制: 'report' }
      const st = t.stages.find((s) => s.key === map[phase])
      if (st && !st.done) { st.done = true; st.time = new Date().toISOString().slice(0, 10) }
      t.status = phase
    },
    saveUnitEval(unitId: string, answers: Record<string, '是' | '否' | '不涉及'>, hazardCount: number) {
      const u = this.unitEvals.find((x) => x.id === unitId)
      if (!u) return
      u.answers = { ...answers }
      u.hazardCount = hazardCount
      const wasPending = u.status === '待填报'
      u.status = '已填报'
      u.fillTime = new Date().toISOString().slice(0, 10)
      if (!u.evaluator) u.evaluator = '郑辉'
      if (wasPending) {
        const t = this.tasks.find((x) => x.id === u.taskId)
        const sc = t?.scope.find((x) => x.type === u.facilityType)
        if (sc && sc.evaluated < sc.unitTotal) sc.evaluated += 1
      }
    },
    addHazard(h: Omit<SaHazard, 'id' | 'foundTime' | 'status'> & Partial<SaHazard>) {
      this.hazards.push({
        ...h,
        status: h.status || '待确认时限',
        foundTime: h.foundTime || new Date().toISOString().slice(0, 10),
        id: `HZ-X${String(Date.now()).slice(-6)}`,
      } as SaHazard)
    },
    addUnitEval(u: Pick<SaUnitEval, 'taskId' | 'facilityType' | 'facilityName' | 'unitName' | 'isRiskUnit'>) {
      this.unitEvals.push({
        ...u, id: `UE-X${String(Date.now()).slice(-6)}`, status: '待填报', answers: {}, hazardCount: 0,
      })
    },
    addRiskSource( r: Omit<SaRiskSource, 'id'> ) {
      this.riskSources.push({ ...r, id: `RS-X${String(Date.now()).slice(-6)}` })
    },
    // 单元评估表保存时，同步登记“是（隐患）”条目（幂等：先清空该单元自动登记项再重建）
    syncUnitHazards(taskId: string, unitName: string, facilityType: FacilityType, facilityName: string, yesItems: { checkItem: string; level: SaHazard['level']; desc: string }[]) {
      this.hazards = this.hazards.filter(
        (h) => !(h.taskId === taskId && h.unitName === unitName && h.id.startsWith('HZ-X')),
      )
      yesItems.forEach((it) => {
        this.addHazard({
          taskId, facilityType, facilityName, unitName,
          checkItem: it.checkItem, level: it.level, desc: it.desc,
          suggestion: '按养护技术标准限期维修整治，纳入日常巡查重点跟踪',
          deadline: deadlineAfter90(), rectifyUnit: this.tasks.find((t) => t.id === taskId)?.targetUnit || '属地养护单位', rectifyNote: '',
        })
      })
    },
    delRiskSource(id: string) {
      this.riskSources = this.riskSources.filter((r) => r.id !== id)
    },
    saveMgmtEval(taskId: string, answers: Record<string, '是' | '否'>) {
      const rec = this.mgmtEvals.find((m) => m.taskId === taskId)
      const today = new Date().toISOString().slice(0, 10)
      if (rec) {
        rec.answers = { ...answers }
        rec.done = true
        rec.fillTime = today
        if (!rec.evaluator) rec.evaluator = '郑辉'
      } else {
        this.mgmtEvals.push({ taskId, answers: { ...answers }, done: true, evaluator: '郑辉', fillTime: today })
      }
    },
    // ---- 报告编制→校核→审核 三级流转（参照燃气安评系统） ----
    /** 编制完成提交校核：须选定项目负责人/校核人/审核人（退回任务修改后重新走流转） */
    submitForCheck(id: string, staff: SaTaskStaff) {
      const t = this.tasks.find((x) => x.id === id)
      if (!t || (t.status !== '报告编制' && t.status !== '已退回')) return
      t.staff = staff
      t.status = '待校核'
      const re = !t.flow ? false : t.flow.some((f) => f.step === '校核驳回' || f.step === '内审驳回')
      ;(t.flow = t.flow || []).push({
        step: re ? '重新提交校核' : '提交校核',
        user: staff.author[0] || '编制人员',
        time: new Date().toISOString().slice(0, 10),
      })
    },
    /** 校核通过 → 待内审 */
    passCheck(id: string, note = '') {
      const t = this.tasks.find((x) => x.id === id)
      if (!t || t.status !== '待校核' || !t.staff) return
      t.status = '待内审'
      t.flow!.push({ step: '校核通过', user: t.staff.checker, time: new Date().toISOString().slice(0, 10), note })
    },
    /** 内审通过 → 提交主管部门 */
    passInternalAudit(id: string, note = '') {
      const t = this.tasks.find((x) => x.id === id)
      if (!t || t.status !== '待内审' || !t.staff) return
      t.status = '已提交待审核'
      t.submitTime = new Date().toISOString().slice(0, 10)
      t.auditStatus = null
      t.auditOpinion = ''
      t.flow!.push({ step: '内审通过', user: t.staff.auditor, time: t.submitTime, note })
      t.flow!.push({ step: '提交主管部门', user: t.staff.leader, time: t.submitTime })
    },
    /** 校核/内审驳回 → 回到报告编制 */
    rejectFlow(id: string, step: '校核驳回' | '内审驳回', note: string) {
      const t = this.tasks.find((x) => x.id === id)
      if (!t || !t.staff) return
      if (step === '校核驳回' && t.status !== '待校核') return
      if (step === '内审驳回' && t.status !== '待内审') return
      t.status = '报告编制'
      t.flow!.push({ step, user: step === '校核驳回' ? t.staff.checker : t.staff.auditor, time: new Date().toISOString().slice(0, 10), note })
    },
    // ---- 政府端动作 ----
    auditTask(id: string, pass: boolean, opinion: string) {
      const t = this.tasks.find((x) => x.id === id)
      if (!t || t.status !== '已提交待审核') return
      t.auditOpinion = opinion
      t.auditTime = new Date().toISOString().slice(0, 10)
      if (pass) {
        t.status = '已备案'
        t.auditStatus = '通过并备案'
        ;(t.flow = t.flow || []).push({ step: '省级备案', user: '省建设厅', time: t.auditTime, note: opinion })
        const a = this.auths.find((x) => x.taskId === id)
        if (a && a.status === '编制中') { a.status = '已完成'; a.reportName = `《${t.name.replace('运行安全评估', '运行安全评估报告')}》` }
      } else {
        t.status = '已退回'
        t.auditStatus = '退回补充'
        ;(t.flow = t.flow || []).push({ step: '省级退回', user: '省建设厅', time: t.auditTime, note: opinion })
      }
    },
    // ---- 授权码（受评单位 → 评估机构） ----
    /** 受评单位新增安评授权，生成授权码 */
    createAuth(targetUnit: string, region: string, year: string): SaAuth {
      const code = `SA${year.slice(2)}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
      const auth: SaAuth = {
        id: `AU-${String(this.auths.length + 1).padStart(3, '0')}`,
        code, year, targetUnit, region, status: '待使用', authTime: new Date().toISOString().slice(0, 10),
      }
      this.auths.push(auth)
      return auth
    },
    /** 机构未使用前可作废 */
    voidAuth(id: string) {
      const a = this.auths.find((x) => x.id === id)
      if (a && a.status === '待使用') a.status = '已作废'
    },
    /** 评估机构（有编制权限的人员）凭授权码新建评估任务 */
    useAuth(code: string, org: string): { ok: boolean; task?: SaTask; msg?: string } {
      const a = this.auths.find((x) => x.code === code.trim())
      if (!a) return { ok: false, msg: '授权码不存在，请向受评单位获取' }
      if (a.status === '已作废') return { ok: false, msg: '该授权已作废' }
      if (a.status !== '待使用') return { ok: false, msg: `该授权已被使用（任务 ${a.taskId}）` }
      const n = this.tasks.length + 1
      const id = `SA${a.year.slice(2)}-${String(n).padStart(3, '0')}`
      const scope: TaskScope[] = (['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道'] as FacilityType[]).map(
        (type) => ({ type, facilityCount: 0, unitTotal: 0, riskUnitCount: 0, evaluated: 0 }),
      )
      const task: SaTask = {
        id, name: `${a.year}年${a.region}城市道路系统运行安全评估`,
        region: a.region, targetUnit: a.targetUnit, org, leader: '',
        periodStart: new Date().toISOString().slice(0, 10),
        periodEnd: `${a.year}-12-31`, status: '已接单',
        stages: [
          { key: 'prepare', label: '前期准备', time: '', done: false },
          { key: 'mgmt', label: '安全管理评估', time: '', done: false },
          { key: 'facility', label: '设施安全评估', time: '', done: false },
          { key: 'report', label: '报告编制', time: '', done: false },
        ],
        scope,
        acceptTime: new Date().toISOString().slice(0, 10),
      }
      this.tasks.push(task)
      a.status = '编制中'
      a.usedTime = task.acceptTime
      a.taskId = id
      return { ok: true, task }
    },
    // ---- 隐患整改闭环（受评单位确认时限→整改填报→评估机构审核） ----
    /** 受评单位确认整改时限（本次不确认时 date=null 保持待确认） */
    confirmDeadline(id: string, date: string | null) {
      const h = this.hazards.find((x) => x.id === id)
      if (!h || h.status !== '待确认时限') return
      if (!date) return
      h.deadline = date
      h.status = '整改中'
      h.deadlineConfirmed = true
    },
    /** 受评单位整改填报（描述+照片）→ 待机构审核 */
    submitRectify(id: string, note: string, files: string[] = []) {
      const h = this.hazards.find((x) => x.id === id)
      if (!h || h.status !== '整改中') return
      h.rectifyNote = note
      h.rectifyFiles = files
      h.rectifyTime = new Date().toISOString().slice(0, 10)
      h.status = '待机构审核'
    },
    /** 评估机构审核整改结果：通过销号 / 驳回重改 */
    auditRectify(id: string, pass: boolean, opinion: string) {
      const h = this.hazards.find((x) => x.id === id)
      if (!h || h.status !== '待机构审核') return
      h.auditOpinion = opinion
      h.status = pass ? '已销号' : '整改中'
    },
    // ---- 汇总工具 ----
    hazardSummary(taskId: string) {
      const list = this.hazards.filter((h) => h.taskId === taskId)
      return {
        major: list.filter((h) => h.level === '重大隐患').length,
        large: list.filter((h) => h.level === '较大隐患').length,
        general: list.filter((h) => h.level === '一般隐患').length,
        rectified: list.filter((h) => h.status === '已销号').length,
        total: list.length,
      }
    },
    resetDemo() {
      localStorage.removeItem(STORAGE_KEY)
      const s = freshState()
      this.$patch(s)
    },
  },
})

function freshState(): SaState {
  return {
    auths: seedAuths(), tasks: seedTasks(), unitEvals: seedUnitEvals(),
    hazards: seedHazards(), riskSources: seedRiskSources(), mgmtEvals: seedMgmtEvals(), staffPool: seedStaffPool(),
  }
}

function loadState(): SaState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as SaState
      if (parsed && Array.isArray(parsed.tasks) && parsed.tasks.length) {
        if (!Array.isArray(parsed.mgmtEvals)) parsed.mgmtEvals = []
        if (!Array.isArray(parsed.auths)) parsed.auths = []
        if (!Array.isArray(parsed.staffPool)) parsed.staffPool = []
        return parsed
      }
    }
  } catch { /* 数据损坏时回退种子 */ }
  return freshState()
}
