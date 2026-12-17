// ============================================================
// 评估对象基本情况（对齐《浙江省城市道路系统安全运行安全评估报告》模板第一章「基本情况」）
// 1) 评估对象基本情况一览表：道/桥/隧分类数量统计（1.x 道路等级细分、2.x 桥跨径分级、4.x 隧道长度分级）
// 2) 设施检测基本情况一览表：档案检测记录（桥梁/隧道/道路 mock detectRecords）+ 确定性演示补充
// 3) 养护企业基本情况：企业登记信息 / 安全管理制度与操作规程 / 四类人员持证
// 表单页（编制/查看）与安评报告生成共源，保证页面所见即报告所得
// 属性口径：档案优先（mock 桥梁/道路/隧道 + 台账年表），未收录设施按名称哈希确定性生成（刷新不变）
// ============================================================
import { typeOf, maintainerOfUnit } from '@/utils/saHazardData'
import { mockBridges } from '@/utils/mockData'
import { mockRoads } from '@/utils/mockRoadData'
import { mockTunnels } from '@/utils/mockTunnelData'
import type { SaTaskRow } from '@/stores/saTasks'

function hashOf(name: string): number {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 131 + name.charCodeAt(i)) >>> 0
  return h
}

// ===== 台账年表（建成年份/技术状况等级：原表单页台账，移此供报告附表同源使用） =====
// 等级口径：道路 A~D 级、桥梁/天桥 Ⅰ~Ⅳ 类、隧道/地道 1~4 类
export const LEDGER_INFO: Record<string, { year: string; grade: string }> = {
  '天目山路人行天桥': { year: '2009', grade: 'Ⅱ类' },
  '古墩路跨线桥': { year: '2005', grade: 'Ⅱ类' },
  '钱塘江三桥（西兴大桥）': { year: '1997', grade: 'Ⅲ类' },
  '甬江大桥': { year: '1992', grade: 'Ⅲ类' },
  '招宝山隧道': { year: '2002', grade: '2类' },
  '昆鳌大道（火车站大道-吉祥路）改造工程': { year: '2021', grade: 'A级' },
  '鳌江隧道': { year: '2018', grade: '2类' },
  '义乌江大桥': { year: '2010', grade: 'Ⅱ类' },
  '城北路下穿隧道': { year: '2015', grade: '2类' },
  '昌洲大道（文化路-东皋路）改建工程': { year: '2019', grade: 'A级' },
  '定海东方桥': { year: '2003', grade: 'Ⅱ类' },
  '递铺路（天荒坪路-玉华路）改造工程': { year: '2020', grade: 'A级' },
  '递铺港桥': { year: '2006', grade: 'Ⅱ类' },
  '禹山坞隧道': { year: '2011', grade: '2类' },
  '宿渎港路': { year: '2012', grade: 'B级' },
  '大船湾路': { year: '2014', grade: 'B级' },
  '中环南路': { year: '2018', grade: 'A级' },
  '中环南路人行天桥': { year: '2013', grade: 'Ⅱ类' },
  '勤俭大桥': { year: '2001', grade: 'Ⅱ类' },
  '南湖大道下穿通道': { year: '2016', grade: '2类' },
  '锦绣路': { year: '2017', grade: 'B级' },
  '瓯江大桥': { year: '1997', grade: 'Ⅲ类' },
  '府东路隧道': { year: '2015', grade: '2类' },
  '车站大道人行过街地道': { year: '2019', grade: '2类' },
  '迎宾大道': { year: '2016', grade: 'A级' },
  '世纪大道人行天桥': { year: '2012', grade: 'Ⅱ类' },
  '临平山隧道': { year: '2014', grade: '2类' },
  '临平大桥': { year: '1999', grade: 'Ⅱ类' },
}

// ===== 设施属性（第五章附表列） =====
const CROSS_STREETS = ['环城西路', '中山北路', '解放路', '体育场路', '延安路', '秋涛路', '文一路', '莫干山路', '环城北路', '凤起路']
const PAVE_POOL = ['沥青混凝土', '水泥混凝土', '沥青玛蹄脂碎石（SMA）']
const BRIDGE_STRUCT_POOL = ['预应力混凝土连续箱梁', '混凝土简支T梁', '钢结构箱梁', '下承式钢管混凝土系杆拱', '预应力混凝土空心板梁']
const SECTION_POOL = ['单洞双车道', '双洞双向四车道', '矩形框架断面', '马蹄形断面']
const DETECT_AGENCY_POOL = ['杭州市市政工程检测中心', '浙江交科检测科技有限公司', '浙江中大工程检测有限公司', '杭州市城建设计研究院检测所']

function ledgerGradeOf(name: string, type: string, h: number): string {
  const hit = LEDGER_INFO[name]
  if (hit) return hit.grade
  if (type === '城市道路') return 'ABCD'.charAt(h % 4) + '级'
  if (type === '城市隧道' || type === '人行地道') return String(1 + (h % 4)) + '类'
  return ['Ⅰ类', 'Ⅱ类', 'Ⅲ类', 'Ⅲ类'][h % 4]
}
function ledgerYearOf(name: string, h: number): string {
  return LEDGER_INFO[name]?.year || String(1993 + (h % 29))
}

/** 道路属性（道路等级/起讫点/长度km/宽度m/面积万㎡/路面结构/建成时间/技术状况等级） */
export function roadAttrOf(name: string): { level: string; start: string; lengthKm: number; width: number; area: number; pavement: string; year: string; grade: string } {
  const mock = mockRoads.find(r => r.name === name)
  const h = hashOf(name)
  const feature = mock?.level || (
    /快速|高架|环线|环城/.test(name) ? '快速路'
      : /街|巷|支路/.test(name) ? '支路'
        : ['主干路', '次干路', '主干路', '次干路'][(h >>> 3) % 4]
  )
  const lengthKm = mock?.roadLength ? +(mock.roadLength / 1000).toFixed(1) : +(0.8 + (h % 53) / 10).toFixed(1)
  const width = mock?.roadWidthTotal || 24 + (h % 27)
  const crossA = CROSS_STREETS[h % CROSS_STREETS.length]
  const crossB = CROSS_STREETS[(h >>> 4) % CROSS_STREETS.length] || '环城西路'
  const dir = '东南西北'.charAt((h >>> 6) % 4)
  return {
    level: feature,
    start: `${dir}起${crossA}路口，${'东南西北'.charAt((h >>> 7) % 4)}至${crossB}路口`,
    lengthKm,
    width,
    area: +(lengthKm * width / 10).toFixed(2),
    pavement: PAVE_POOL[h % PAVE_POOL.length],
    year: mock?.buildTime ? mock.buildTime.slice(0, 4) : ledgerYearOf(name, h),
    grade: ledgerGradeOf(name, '城市道路', h),
  }
}

/** 桥梁/天桥属性（位置/结构类型/跨径m/长度m/宽度m/建成时间/技术状况等级） */
export function bridgeAttrOf(name: string, region = ''): { location: string; structure: string; span: number; lengthM: number; widthM: number; year: string; grade: string } {
  const mock = mockBridges.find(b => b.name === name)
  const h = hashOf(name)
  const span = 18 + (h % 152)                       // 18~170m：小/中/大桥为主，少量特大桥
  const cross = CROSS_STREETS[(h >>> 5) % CROSS_STREETS.length]
  return {
    location: (mock as any)?.bridgeLocation || `${region}跨${cross}沿线`,
    structure: (mock as any)?.structureType || BRIDGE_STRUCT_POOL[h % BRIDGE_STRUCT_POOL.length],
    span,
    lengthM: span + 16 + (h % 30),
    widthM: 12 + (h % 22),
    year: (mock as any)?.buildTime ? String(mock.buildTime).slice(0, 4) : ledgerYearOf(name, h),
    grade: ledgerGradeOf(name, '城市桥梁', h),
  }
}

/** 隧道/地道属性（位置/长度m/断面形式/建成时间/技术状况等级） */
export function tunnelAttrOf(name: string, region = ''): { location: string; lengthM: number; section: string; year: string; grade: string } {
  const mock = mockTunnels.find(t => t.name === name)
  const h = hashOf(name)
  const loc = (mock as any)?.tunnelLocation || ''
  const location = loc && !loc.includes('LINESTRING') ? loc : `${region}${name}段`
  return {
    location,
    lengthM: 320 + (h % 2600),
    section: SECTION_POOL[h % SECTION_POOL.length],
    year: mock?.buildTime ? String(mock.buildTime).slice(0, 4) : ledgerYearOf(name, h),
    grade: ledgerGradeOf(name, '城市隧道', h),
  }
}

// ===== （一）评估对象基本情况一览表：分类统计行骨架 =====
export interface StatRow { key: string; idx: string; cat: string; unit: string; note: string }
export const STAT_SKELETON: StatRow[] = [
  { key: 'road', idx: '1', cat: '城市道路', unit: 'km', note: '' },
  { key: 'road-express', idx: '1.1', cat: '快速路', unit: 'km', note: '' },
  { key: 'road-trunk', idx: '1.2', cat: '主干路', unit: 'km', note: '' },
  { key: 'road-sub', idx: '1.3', cat: '次干路', unit: 'km', note: '' },
  { key: 'road-branch', idx: '1.4', cat: '支路', unit: 'km', note: '' },
  { key: 'bridge', idx: '2', cat: '城市桥梁', unit: '座', note: '不含人行天桥' },
  { key: 'bridge-xlarge', idx: '2.1', cat: '特大桥', unit: '座', note: '' },
  { key: 'bridge-large', idx: '2.2', cat: '大桥', unit: '座', note: '' },
  { key: 'bridge-mid', idx: '2.3', cat: '中桥', unit: '座', note: '' },
  { key: 'bridge-small', idx: '2.4', cat: '小桥', unit: '座', note: '' },
  { key: 'pedbridge', idx: '3', cat: '人行天桥', unit: '座', note: '' },
  { key: 'tunnel', idx: '4', cat: '城市隧道', unit: '座', note: '不含人行地道' },
  { key: 'tunnel-xlong', idx: '4.1', cat: '特长隧道', unit: '座', note: '' },
  { key: 'tunnel-long', idx: '4.2', cat: '长隧道', unit: '座', note: '' },
  { key: 'tunnel-mid', idx: '4.3', cat: '中隧道', unit: '座', note: '' },
  { key: 'tunnel-short', idx: '4.4', cat: '短隧道', unit: '座', note: '' },
  { key: 'underpass', idx: '5', cat: '人行地道', unit: '座', note: '' },
]

/** 统计默认值（数量按行键）：道路按等级汇总长度（km），桥梁按跨径分级，隧道按长度分级 */
export function defaultStatsOf(targets: string[]): Record<string, string> {
  const st: Record<string, string> = {}
  STAT_SKELETON.forEach(r => { st[r.key] = '0' })
  const km = (n: number) => n.toFixed(1)
  let roadKm = 0
  const roadSub: Record<string, number> = { 'road-express': 0, 'road-trunk': 0, 'road-sub': 0, 'road-branch': 0 }
  const bridgeSub: Record<string, number> = { 'bridge-xlarge': 0, 'bridge-large': 0, 'bridge-mid': 0, 'bridge-small': 0 }
  const tunnelSub: Record<string, number> = { 'tunnel-xlong': 0, 'tunnel-long': 0, 'tunnel-mid': 0, 'tunnel-short': 0 }
  targets.forEach(name => {
    const t = typeOf(name)
    if (t === '城市道路') {
      const a = roadAttrOf(name)
      roadSub[a.level === '快速路' ? 'road-express' : a.level === '主干路' ? 'road-trunk' : a.level === '次干路' ? 'road-sub' : 'road-branch'] += a.lengthKm
      roadKm += a.lengthKm
    } else if (t === '城市桥梁') {
      const s = bridgeAttrOf(name).span
      bridgeSub[s >= 150 ? 'bridge-xlarge' : s >= 40 ? 'bridge-large' : s >= 20 ? 'bridge-mid' : 'bridge-small']++
    } else if (t === '人行天桥') {
      st.pedbridge = String(+st.pedbridge + 1)
    } else if (t === '城市隧道') {
      const l = tunnelAttrOf(name).lengthM
      tunnelSub[l >= 3000 ? 'tunnel-xlong' : l >= 1000 ? 'tunnel-long' : l >= 500 ? 'tunnel-mid' : 'tunnel-short']++
    } else {
      st.underpass = String(+st.underpass + 1)
    }
  })
  st.road = km(roadKm)
  Object.keys(roadSub).forEach(k => { st[k] = km(roadSub[k]) })
  ;(['城市桥梁', '人行天桥', '城市隧道', '人行地道'] as const).forEach(t => {
    const n = targets.filter(x => typeOf(x) === t).length
    st[t === '城市桥梁' ? 'bridge' : t === '人行天桥' ? 'pedbridge' : t === '城市隧道' ? 'tunnel' : 'underpass'] = String(n)
  })
  Object.keys(bridgeSub).forEach(k => { st[k] = String(bridgeSub[k]) })
  Object.keys(tunnelSub).forEach(k => { st[k] = String(tunnelSub[k]) })
  return st
}

// ===== （一）设施检测基本情况一览表 =====
export interface DetectRow { id: number; unit: string; type: string; reportNo: string; conclusion: string; agency: string; date: string }
let detectSeq = Date.now()
export const nextDetectId = () => ++detectSeq

/** 检测行默认值：档案检测记录优先（桥梁/隧道/道路 mock），再确定性补足至设施数的 1/3（上限 14 行） */
export function defaultDetectsOf(targets: string[], region = ''): DetectRow[] {
  const rows: DetectRow[] = []
  const push = (unit: string, type: string, conclusion: string, date: string, h: number) => {
    rows.push({
      id: nextDetectId(), unit, type,
      reportNo: `ZJC-${String(date).slice(0, 4)}-${String(1000 + rows.length + 1).slice(1)}`,
      conclusion, agency: DETECT_AGENCY_POOL[h % DETECT_AGENCY_POOL.length], date,
    })
  }
  targets.forEach(name => {
    const t = typeOf(name)
    const h = hashOf(`${name}@detect`)
    // 单字母评定（A~E）转「技术状况评定X级」，合格等文本原样
    const concl = (raw: string) => /^[A-E]$/.test(String(raw).trim()) ? `技术状况评定${String(raw).trim()}级` : String(raw || '合格')
    if (t === '城市桥梁' || t === '人行天桥') {
      const b = mockBridges.find(x => x.name === name)
      const recs = ((b as any)?.detectRecords || []) as { checkTime?: string; detectType?: string; evalLevel?: string }[]
      const latest = [...recs].sort((a, c) => String(c.checkTime || '').localeCompare(String(a.checkTime || '')))[0]
      if (latest) { push(name, latest.detectType || '常规检测', concl(latest.evalLevel || '合格'), String(latest.checkTime || ''), h); return }
    }
    if (t === '城市隧道' || t === '人行地道') {
      const tn = mockTunnels.find(x => x.name === name)
      const recs = ((tn as any)?.detectRecords || []) as { checkTime?: string; detectType?: string; evalLevel?: string }[]
      const latest = [...recs].sort((a, c) => String(c.checkTime || '').localeCompare(String(a.checkTime || '')))[0]
      if (latest) { push(name, latest.detectType || '常规定期检测', concl(latest.evalLevel || '合格'), String(latest.checkTime || ''), h); return }
    }
    if (t === '城市道路') {
      const r = mockRoads.find(x => x.name === name)
      const recs = ((r as any)?.detectRecords || []) as { checkTime?: string; type?: string; evalGrade?: string }[]
      const latest = [...recs].sort((a, c) => String(c.checkTime || '').localeCompare(String(a.checkTime || '')))[0]
      if (latest) { push(name, latest.type || '常规检测', String(latest.evalGrade || '合格') + '级', String(latest.checkTime || ''), h); return }
    }
  })
  // 演示补充：未命中档案的设施轮换补检测行（至设施数 1/3，上限 14）
  const want = Math.min(14, Math.max(4, Math.floor(targets.length / 3)))
  const pool = ['常规检测', '结构定期检测', '常规定期检测', '专项检测']
  const concl = ['合格', '合格', 'B级', '合格']
  for (let i = rows.length; i < want && i < targets.length; i++) {
    const name = targets[(i * 5 + 3) % targets.length]
    if (rows.some(r => r.unit === name)) continue
    const h = hashOf(`${name}@det2`)
    const y = 2026 - (h % 2), m = 1 + (h % 12), d = 1 + (h % 27)
    push(name, pool[h % pool.length], concl[h % concl.length], `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, h)
  }
  return rows
}

// ===== （二）养护企业基本情况 =====
export interface EnterpriseInfo { name: string; credit: string; kind: string; address: string; legal: string; chief: string; phone: string; founded: string; staff: string; term: string; capital: string; registry: string; scope: string[] }

export function defaultEnterpriseOf(task: SaTaskRow): EnterpriseInfo {
  const maintainer = maintainerOfUnit(task.unitName) || task.unitName
  const h = hashOf(maintainer)
  const region = task.region || ''
  const city = region.replace(/[市区县]+$/, '') || '杭州'
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXY'
  const credit = `9133${String(1000 + (h % 9000)).slice(1)}${letters[h % 20]}${letters[(h >>> 5) % 20]}K${String((h % 90) + 10)}L${String((h >>> 9) % 90 + 10)}W`
  const scope: string[] = []
  const types = new Set((task.targets || []).map(n => typeOf(n)))
  ;[['城市道路', '城市道路'], ['城市桥梁', '城市桥梁'], ['城市隧道', '城市隧道']].forEach(([need, label]) => {
    if (types.has(need) && !scope.includes(label)) scope.push(label)
  })
  return {
    name: maintainer,
    credit,
    kind: ['有限责任公司（国有控股）', '有限责任公司', '其他有限责任公司'][h % 3],
    address: `${region.slice(0, 3)}${['文三路', '解放路', '人民路', '环城北路', '中河路', '望江路'][(h >>> 3) % 6]}${100 + (h % 600)}号`,
    legal: ['周志明', '李国华', '王建林', '陈永强', '赵友根', '楼伟国'][(h >>> 6) % 6],
    chief: ['徐建军', '马雪良', '吴明华', '郑国平', '孙立群', '沈卫东'][(h >>> 8) % 6],
    phone: `0571-8${String(600000 + (h % 399999))}`,
    founded: String(1993 + (h % 22)),
    staff: String(60 + (h % 320)),
    term: '长期',
    capital: `${500 + (h % 4500)}万元`,
    registry: `${city.slice(0, city.indexOf('市') + 1)}市场监督管理局`,
    scope: scope.length ? scope : ['城市道路', '城市桥梁', '城市隧道'],
  }
}

export interface RuleRow { id: number; name: string }
let ruleSeq = Date.now()
export const nextRuleId = () => ++ruleSeq

/** 安全生产规章制度（安全管理制度组） */
export function defaultManagementRules(): RuleRow[] {
  return ['安全生产责任制度', '安全教育培训制度', '隐患排查治理制度', '设施巡查检查制度', '养护作业安全管理制度', '有限空间作业安全管理制度', '应急值守与信息报送制度', '安全技术交底制度'].map(name => ({ id: nextRuleId(), name }))
}
/** 安全操作规程组 */
export function defaultOperationRules(): RuleRow[] {
  return ['道路开挖与修复作业安全操作规程', '桥面系养护作业安全操作规程', '高处（天桥检修）作业安全操作规程', '隧道机电设施检修安全操作规程', '起重吊装作业安全操作规程', '临时用电作业安全操作规程'].map(name => ({ id: nextRuleId(), name }))
}

export interface CertRow { id: number; name: string; post: string; cert: string; kind: string; valid: string; issuer: string }
let certSeq = Date.now()
export const nextCertId = () => ++certSeq

export type CertGroup = 'main' | 'safety' | 'worker' | 'special'
export const CERT_GROUP_LABEL: Record<CertGroup, string> = { main: '一、企业主要负责人', safety: '二、安全管理人员', worker: '三、养护作业人员', special: '四、特种作业人员' }

/** 人员持证（四类岗位分组演示数据） */
export function defaultCertsOf(task: SaTaskRow): Record<CertGroup, CertRow[]> {
  const maintainer = maintainerOfUnit(task.unitName) || task.unitName
  const h = hashOf(maintainer)
  const issuerPool = ['浙江省应急管理厅', '杭州市城乡建设委员会', '浙江省住房和城乡建设厅']
  const mk = (name: string, post: string, cert: string, kind: string, valid: string, issuer: string): CertRow => ({ id: nextCertId(), name, post, cert, kind, valid, issuer })
  return {
    main: [mk(['周志明', '李国华', '王建林'][(h >>> 4) % 3], '企业主要负责人（经理）', '主要负责人安全生产考核合格证', 'A类', `202${6 + (h % 3)}-06-30`, issuerPool[0])],
    safety: [
      mk(['徐建军', '马雪良', '吴明华'][(h >>> 5) % 3], '安全总监', '安全生产管理人员考核合格证', 'C类', `202${7 + (h % 2)}-03-31`, issuerPool[0]),
      mk(['郑国平', '孙立群', '沈卫东'][(h >>> 7) % 3], '专职安全员', '安全生产管理人员考核合格证', 'C类', `2027-09-30`, issuerPool[0]),
    ],
    worker: [
      mk(['罗建刚', '钱学军', '顾伟明', '章建强', '范卫东'][(h >>> 9) % 5], '巡查班组长', '市政设施巡查员岗位证书', '巡查', '2027-06-30', issuerPool[1]),
      mk(['李秀英', '陈玉芳', '孙美娟', '周丽华', '吴雪梅'][(h >>> 10) % 5], '桥隧养护工', '桥隧养护作业培训证书', '桥隧养护', '2026-12-31', issuerPool[1]),
      mk(['陈志强', '施建华', '楼建军', '袁国清', '蒋伟民'][(h >>> 11) % 5], '机电养护工', '低压电工作业证', '特种作业', '2027-03-15', issuerPool[0]),
      mk(['董建平', '何卫林', '虞建良', '华国强', '蔡建明'][(h >>> 12) % 5], '道路养护工', '公路养护工职业资格证书', '道路养护', '2028-01-20', issuerPool[2]),
    ],
    special: [
      mk(['陈志强', '施建华', '楼建军', '袁国清', '蒋伟民'][(h >>> 13) % 5], '电工', '低压电工作业操作证', '特种作业', '2027-03-15', issuerPool[0]),
      mk(['董建平', '何卫林', '虞建良', '华国强', '蔡建明'][(h >>> 14) % 5], '高处作业', '高处作业操作证', '登高架设', '2027-11-08', issuerPool[0]),
      mk(['罗建刚', '钱学军', '顾伟明', '章建强', '范卫东'][(h >>> 15) % 5], '起重机司机', '起重机械作业操作证', '起重机械', '2028-05-26', issuerPool[0]),
    ],
  }
}

// ===== 表单状态（v2 键持久化：编制/暂存后各端查看与报告生成共用） =====
export interface SurveyState {
  stats: Record<string, string>
  detects: DetectRow[]
  enterprise: EnterpriseInfo
  management: RuleRow[]
  operation: RuleRow[]
  certs: Record<CertGroup, CertRow[]>
}

export const SURVEY_KEY = (taskId: number) => `stdqs-sa-survey2-${taskId}`

export function defaultSurveyOf(task: SaTaskRow): SurveyState {
  return {
    stats: defaultStatsOf(task.targets || []),
    detects: defaultDetectsOf(task.targets || [], task.region || ''),
    enterprise: defaultEnterpriseOf(task),
    management: defaultManagementRules(),
    operation: defaultOperationRules(),
    certs: defaultCertsOf(task),
  }
}

/** 读取某任务的表单数据：已保存优先，未保存取默认值（报告与查看端同源；不写回存储） */
export function loadSurveyOf(task: SaTaskRow): SurveyState {
  const def = defaultSurveyOf(task)
  try {
    const raw = window.localStorage.getItem(SURVEY_KEY(task.id))
    if (!raw) return def
    const o = JSON.parse(raw)
    return {
      stats: o?.stats && typeof o.stats === 'object' ? { ...def.stats, ...o.stats } : def.stats,
      detects: Array.isArray(o?.detects) && o.detects.length ? o.detects : def.detects,
      enterprise: o?.enterprise && typeof o.enterprise === 'object' ? { ...def.enterprise, ...o.enterprise } : def.enterprise,
      management: Array.isArray(o?.management) && o.management.length ? o.management : def.management,
      operation: Array.isArray(o?.operation) && o.operation.length ? o.operation : def.operation,
      certs: o?.certs && typeof o.certs === 'object'
        ? { main: o.certs.main || def.certs.main, safety: o.certs.safety || def.certs.safety, worker: o.certs.worker || def.certs.worker, special: o.certs.special || def.certs.special }
        : def.certs,
    }
  } catch { return def }
}
