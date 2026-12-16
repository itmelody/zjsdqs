// ============================================================
// 重要风险源数据层
// 1) 风险源配置字典：大类/小类严格对齐《浙江省城市道路系统运行安全评估导则（试行版）-202611》附录B原文；
//    政府端「安全评估配置管理-重要风险源配置」维护（localStorage），编制端地图标注表单下拉引用（按设施类型过滤）
// 2) 设施线路走向坐标：按设施名+所在地区确定性生成（同一设施刷新不变），供地图折线展示与风险源点定位
// ============================================================

/** 大类适用的设施类型（评估单元分组口径，导则4.3.3：人行天桥归桥梁、人行地道归隧道） */
export const RISK_FACILITY_GROUPS = ['城市道路', '城市桥梁', '城市隧道']

export interface RiskCategory { big: string; small: string[]; types: string[] }

const RISK_CONFIG_KEY = 'stdqs-sa-risk-config-v2'

/** 设施类型 → 评估单元组（附录B按道路/桥梁/隧道三组划分） */
export function riskGroupOf(facilityType: string): string {
  if (facilityType === '人行天桥') return '城市桥梁'
  if (facilityType === '人行地道') return '城市隧道'
  return facilityType
}

// 默认配置：附录B 重要风险源原文（B.1 道路 / B.2 桥梁 / B.3 隧道）
export const DEFAULT_RISK_CATEGORIES: RiskCategory[] = [
  { big: '风险较大边坡', types: ['城市道路'], small: [
    '高边坡：高度大于30m的岩质边坡、高度大于20m的土质边坡',
    '采用锚固（加固）工程等防护措施的路堑边坡',
    '出现较大裂缝等病害的路堤边坡',
    '建设期或营运期坡面或支挡结构曾发生过较大规模变形的边坡',
  ] },
  { big: '不良地质区域道路', types: ['城市道路'], small: [
    '地下水发育、边坡线外地质灾害发育或存在其它不利因素对道路或边坡构成较高风险的路段',
    '地质条件薄弱区域及管线渗漏风险区道路',
  ] },
  { big: '施工影响范围道路', types: ['城市道路'], small: [
    '超5m深基坑施工影响范围道路',
    '地铁等地下施工影响范围道路',
  ] },
  { big: '重点结构桥梁', types: ['城市桥梁'], small: [
    '单跨跨径大于150m的桥梁',
    '悬索桥、斜拉桥',
    '系杆拱桥、圬工拱桥、肋拱桥、双曲拱桥、刚架拱桥',
    '曲线匝道段和独柱墩段等',
    '采用新材料、新结构的桥梁',
  ] },
  { big: '技术状况差的桥梁', types: ['城市桥梁'], small: [
    'Ⅱ类养护、Ⅲ类养护被认定为C级或D级的城市桥梁',
    '服役年限超过30年且存在明显病害或主要承重结构加固过的桥梁',
    '设计荷载低于现行荷载标准的桥梁',
  ] },
  { big: '外部环境影响', types: ['城市桥梁'], small: [
    '重载交通桥梁：规划特殊车辆（大件运输）通行的桥梁、重载交通通行量大的桥梁等',
    '撞击高风险桥梁：存在车辆撞击记录、净空尺度不满足航道规划尺度或抗撞性能不满足、存在非通航孔撞击风险、存在下穿通道的桥梁、存在漂浮物撞击风险的桥梁（如浮木等）',
    '水毁风险区桥梁：存在历史水毁记录桥梁、河道变迁风险桥梁、边岸再造风险地区桥梁、山洪易发地区桥梁、泄洪区桥梁、冲刷风险较大桥梁、季节水位变化较大桥梁、扩大基础桥梁',
    '地质灾害风险区桥梁：沿线存在边坡崩塌等记录、桥梁两侧护坡技术状况等级低、桥梁两侧边坡存在崩塌等风险',
    '沉降风险区桥梁：采空区、桥梁沉降异常地区、高填方区域',
  ] },
  { big: '技术状况差的隧道', types: ['城市隧道'], small: [
    '技术状况评定为D、E级的区段',
    '曾经存在重大结构病害的区段，包括隧道洞口、洞门、衬砌、路面等土建结构存在危及行人行车安全的裂缝、漏水、衬砌起层剥落、路面和仰拱隆沉等现象',
    '服役年限久、多次实施衬砌加固、结构体系经过改造的区段',
  ] },
  { big: '使用功能差的隧道', types: ['城市隧道'], small: [
    '通风不畅的中、长、特长隧道',
    '存在火灾隐患的隧道',
    '排水不畅易积水致涝的区段',
  ] },
  { big: '外部环境影响', types: ['城市隧道'], small: [
    '岩溶、断裂带、地裂缝、偏压、软土、膨胀性土、湿陷性土等不良地质作用区段',
    '穿越河流、湖泊等地表水体及地下水压力较大的区段',
    '保护区内有外部作业活动的区段',
    '处于滑坡及地面塌陷地质灾害易发区段',
    '受海水、盐碱地下水侵蚀，衬砌钢筋、混凝土耐久性快速劣化区段',
  ] },
]

export function loadRiskConfig(): RiskCategory[] {
  try {
    const raw = window.localStorage.getItem(RISK_CONFIG_KEY)
    if (raw) {
      const o = JSON.parse(raw)
      if (Array.isArray(o) && o.length && o.every((c: RiskCategory) => c && typeof c.big === 'string' && Array.isArray(c.small))) {
        // 兼容无 types 字段的旧数据：按大类名回填默认适用类型
        return o.map((c: RiskCategory) => ({ big: c.big, small: [...c.small], types: c.types?.length ? [...c.types] : (DEFAULT_RISK_CATEGORIES.find(d => d.big === c.big)?.types ?? [...RISK_FACILITY_GROUPS]) }))
      }
    }
  } catch { /* 忽略 */ }
  return DEFAULT_RISK_CATEGORIES.map(c => ({ big: c.big, small: [...c.small], types: [...c.types] }))
}

/** 按设施类型过滤可用大类（编制端地图标注表单下拉） */
export function riskCategoriesFor(facilityType: string): RiskCategory[] {
  const g = riskGroupOf(facilityType)
  return loadRiskConfig().filter(c => !c.types?.length || c.types.includes(g))
}

export function saveRiskConfig(list: RiskCategory[]): void {
  try { window.localStorage.setItem(RISK_CONFIG_KEY, JSON.stringify(list)) } catch { /* 忽略 */ }
}

// ============================================================
// 设施线路走向（折线坐标，GCJ-02）：按委托单位所在地区取中心，按设施名哈希确定性生成
// 道路类为长走向（0.05~0.08°），桥/隧/地道为短线（0.012~0.03°），形态带自然弧度
// ============================================================
const REGION_CENTER: Record<string, [number, number]> = {
  '杭州市': [120.155, 30.274],
  '杭州市余杭区': [120.301, 30.419],
  '宁波市镇海区': [121.717, 29.949],
  '温州市平阳县': [120.566, 27.661],
  '温州市鹿城区': [120.699, 28.001],
  '舟山市定海区': [122.107, 30.012],
  '湖州市安吉县': [119.683, 30.638],
  '湖州市': [120.087, 30.894],
  '嘉兴市南湖区': [120.758, 30.752],
  '金华市义乌市': [120.075, 29.306],
}

function hashOf(name: string): number {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 131 + name.charCodeAt(i)) >>> 0
  return h
}

export type LngLat = [number, number]

/** 设施线路走向折线（6 个节点）；typeOf 由调用方传（城市道路/城市桥梁/人行天桥/城市隧道/人行地道）
 *  人行天桥/人行地道为超短线（供点位标注），道路长线、桥/隧短线带弧度 */
export function facilityRouteOf(subject: string, region: string, facilityType: string): LngLat[] {
  const h = hashOf(`${subject}@${region}`)
  const center = REGION_CENTER[region] || REGION_CENTER['杭州市']
  const rand = (k: number): number => {
    const x = Math.sin((h % 1000) * 12.9898 + k * 78.233) * 43758.5453
    return x - Math.floor(x)  // [0,1)
  }
  const isRoad = facilityType === '城市道路'
  const isTiny = facilityType === '人行天桥' || facilityType === '人行地道'
  const len = isRoad ? 0.05 + rand(1) * 0.03 : isTiny ? 0.008 + rand(1) * 0.008 : 0.012 + rand(1) * 0.018
  const dir = rand(2) * Math.PI * 2                        // 总走向角
  const cx = center[0] + (rand(3) - 0.5) * 0.05            // 区域内散布
  const cy = center[1] + (rand(4) - 0.5) * 0.04
  const pts: LngLat[] = []
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    // 基础走向 + 正弦摆动（自然弧度）+ 端部收拢
    const arc = Math.sin(t * Math.PI) * (0.25 + rand(5) * 0.35)
    const ang = dir + (t - 0.5) * arc
    const off = (t - 0.5) * len
    pts.push([cx + off * Math.cos(ang) * 0.85, cy + off * Math.sin(ang) * 1.15])
  }
  return pts
}

/** 线上取点（t∈[0,1] 线性插值），供种子风险源定位 */
export function pointOnRoute(route: LngLat[], t: number): LngLat {
  const segs = route.length - 1
  const ft = Math.min(Math.max(t, 0), 1) * segs
  const i = Math.min(Math.floor(ft), segs - 1)
  const k = ft - i
  return [route[i][0] + (route[i + 1][0] - route[i][0]) * k, route[i][1] + (route[i + 1][1] - route[i][1]) * k]
}

// ============================================================
// 重要风险源标注（编制端地图右击添加；随编制状态按任务持久化，各端详情页只读查看）
// 大类/小类均为多选（附录B字典）；地图标签显示大类名称
// ============================================================
export interface RiskMark { id: number; big: string[]; small: string[]; note: string; lng: number; lat: number }

// 锚点设施演示风险源种子（大类/小类为附录B原文；t 为设施线路走向上的相对位置 0~1，坐标确定性生成）
const RISK_SEEDS: Record<string, { big: string[]; small: string[]; note: string; t: number }[]> = {
  '迎宾大道': [
    { big: ['施工影响范围道路', '不良地质区域道路'], small: ['地铁等地下施工影响范围道路', '地质条件薄弱区域及管线渗漏风险区道路'], note: '地铁3号线二期区间沿迎宾大道东侧平行下穿，地表沉降监测点已加密布设；DN1200雨水主管服役超15年，近三年沿线有2次路面沉陷修复记录', t: 0.32 },
    { big: ['不良地质区域道路'], small: ['地质条件薄弱区域及管线渗漏风险区道路'], note: '雨水主管渗漏风险区段：DN1200雨水主管服役超15年，近三年沿线有2次路面沉陷修复记录', t: 0.68 },
  ],
  '临平大桥': [
    { big: ['外部环境影响'], small: ['撞击高风险桥梁：存在车辆撞击记录、净空尺度不满足航道规划尺度或抗撞性能不满足、存在非通航孔撞击风险、存在下穿通道的桥梁、存在漂浮物撞击风险的桥梁（如浮木等）', '水毁风险区桥梁：存在历史水毁记录桥梁、河道变迁风险桥梁、边岸再造风险地区桥梁、山洪易发地区桥梁、泄洪区桥梁、冲刷风险较大桥梁、季节水位变化较大桥梁、扩大基础桥梁'], note: '主通航孔桥墩2019年曾发生货船擦碰，已增设防撞护舷并纳入年度复测；汛期水位变幅约2.8米，3号墩扩大基础冲刷深度接近警戒值', t: 0.38 },
    { big: ['外部环境影响'], small: ['水毁风险区桥梁：存在历史水毁记录桥梁、河道变迁风险桥梁、边岸再造风险地区桥梁、山洪易发地区桥梁、泄洪区桥梁、冲刷风险较大桥梁、季节水位变化较大桥梁、扩大基础桥梁'], note: '汛期冲刷风险区段：水位变幅约2.8米，3号墩扩大基础冲刷深度接近警戒值', t: 0.74 },
  ],
  '世纪大道人行天桥': [
    { big: ['重点结构桥梁'], small: ['曲线匝道段和独柱墩段等'], note: '西侧梯道为独柱墩结构，评估期内加密健康监测频次', t: 0.5 },
  ],
  '临平山隧道': [
    { big: ['技术状况差的隧道'], small: ['技术状况评定为D、E级的区段'], note: 'K0+960区段衬砌局部评定为D级，雨季渗漏伴白色析出物，已列入年度加固计划', t: 0.36 },
    { big: ['使用功能差的隧道'], small: ['排水不畅易积水致涝的区段'], note: '北洞口低洼积水区段：横截沟排水能力不足，短时强降雨易形成路面积水', t: 0.82 },
  ],
}

/** 生成某设施的演示风险源标注（非锚点设施返回空；坐标取设施线路走向上的确定性点位） */
export function seedRiskMarksOf(subject: string, region: string, facilityType: string): RiskMark[] {
  const seeds = RISK_SEEDS[subject]
  if (!seeds || !seeds.length) return []
  const route = facilityRouteOf(subject, region, facilityType)
  return seeds.map((sd, i) => {
    const [lng, lat] = pointOnRoute(route, sd.t)
    return { id: 1000 + i, big: [...sd.big], small: [...sd.small], note: sd.note, lng, lat }
  })
}
