// ============================================================
// 重要风险源数据层
// 1) 风险源配置字典：大类/小类严格对齐《浙江省城市道路系统运行安全评估导则（试行版）-202611》附录B原文；
//    政府端「安全评估配置管理-重要风险源配置」维护（localStorage），编制端地图标注表单下拉引用（按设施类型过滤）
// 2) 设施线路走向坐标：按设施名+所在地区确定性生成（同一设施刷新不变），供地图折线展示与风险源点定位
// 3) 重要风险源自动判定（编制端前置识别预填）：桥梁/隧道档案条件口径
// ============================================================
import { mockBridges } from '@/utils/mockData'
import { mockTunnels } from '@/utils/mockTunnelData'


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

/** 大类是否适用某评估单元（单元口径；无 types 配置时视为全部适用） */
export function evalUnitOfCategory(c: RiskCategory, unit: string): boolean {
  return !c.types?.length || c.types.includes(unit)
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

// ============================================================
// 附录B 小类 → 风险情形短名（演示数据构建「重要风险源」名称用：
// 「设施名+情形短名」口径，对齐评估报告模板示例「xx路高边坡」）
// ============================================================
const SHORT_OF_SMALL: Record<string, string> = {
  // B.1 道路
  '高边坡：高度大于30m的岩质边坡、高度大于20m的土质边坡': '高边坡',
  '采用锚固（加固）工程等防护措施的路堑边坡': '锚固路堑边坡',
  '出现较大裂缝等病害的路堤边坡': '裂缝路堤边坡',
  '建设期或营运期坡面或支挡结构曾发生过较大规模变形的边坡': '变形边坡',
  '地下水发育、边坡线外地质灾害发育或存在其它不利因素对道路或边坡构成较高风险的路段': '地质高风险路段',
  '地质条件薄弱区域及管线渗漏风险区道路': '管线渗漏风险路段',
  '超5m深基坑施工影响范围道路': '深基坑施工影响段',
  '地铁等地下施工影响范围道路': '地下施工影响段',
  // B.2 桥梁
  '单跨跨径大于150m的桥梁': '大跨径段',
  '悬索桥、斜拉桥': '缆索承重段',
  '系杆拱桥、圬工拱桥、肋拱桥、双曲拱桥、刚架拱桥': '拱桥结构段',
  '曲线匝道段和独柱墩段等': '独柱墩匝道段',
  '采用新材料、新结构的桥梁': '新结构段',
  'Ⅱ类养护、Ⅲ类养护被认定为C级或D级的城市桥梁': '养护等级C/D级',
  '服役年限超过30年且存在明显病害或主要承重结构加固过的桥梁': '服役超30年段',
  '设计荷载低于现行荷载标准的桥梁': '荷载标准偏低段',
  '重载交通桥梁：规划特殊车辆（大件运输）通行的桥梁、重载交通通行量大的桥梁等': '重载交通段',
  '撞击高风险桥梁：存在车辆撞击记录、净空尺度不满足航道规划尺度或抗撞性能不满足、存在非通航孔撞击风险、存在下穿通道的桥梁、存在漂浮物撞击风险的桥梁（如浮木等）': '撞击高风险段',
  '水毁风险区桥梁：存在历史水毁记录桥梁、河道变迁风险桥梁、边岸再造风险地区桥梁、山洪易发地区桥梁、泄洪区桥梁、冲刷风险较大桥梁、季节水位变化较大桥梁、扩大基础桥梁': '冲刷风险段',
  '地质灾害风险区桥梁：沿线存在边坡崩塌等记录、桥梁两侧护坡技术状况等级低、桥梁两侧边坡存在崩塌等风险': '地质灾害风险段',
  '沉降风险区桥梁：采空区、桥梁沉降异常地区、高填方区域': '沉降风险段',
  // B.3 隧道
  '技术状况评定为D、E级的区段': '评定D/E级区段',
  '曾经存在重大结构病害的区段，包括隧道洞口、洞门、衬砌、路面等土建结构存在危及行人行车安全的裂缝、漏水、衬砌起层剥落、路面和仰拱隆沉等现象': '衬砌病害区段',
  '服役年限久、多次实施衬砌加固、结构体系经过改造的区段': '服役久加固区段',
  '通风不畅的中、长、特长隧道': '通风不畅区段',
  '存在火灾隐患的隧道': '火灾隐患区段',
  '排水不畅易积水致涝的区段': '积水致涝区段',
  '岩溶、断裂带、地裂缝、偏压、软土、膨胀性土、湿陷性土等不良地质作用区段': '不良地质区段',
  '穿越河流、湖泊等地表水体及地下水压力较大的区段': '临水高压区段',
  '保护区内有外部作业活动的区段': '外部作业影响区段',
  '处于滑坡及地面塌陷地质灾害易发区段': '地质灾害易发区段',
  '受海水、盐碱地下水侵蚀，衬砌钢筋、混凝土耐久性快速劣化区段': '耐久性劣化区段',
}

/** 小类原文 → 风险情形短名（未收录时超长文本回退「风险源段」，短文本原样返回） */
export function shortOfSmall(small: string): string {
  return SHORT_OF_SMALL[small] || (small && small.length <= 12 ? small : '风险源段')
}

/** 演示「所在位置」文案：优先解析风险备注中的位置线索（桩号 K0+960 / 3号墩 / 北洞口 / 西侧梯道），
 *  无线索时按设施类型确定性生成区段位置（同一设施+序号刷新不变，不同设施各不相同） */
export function demoRiskLocationOf(subject: string, facilityType: string, note: string, salt = 0): string {
  const km = note.match(/K\d\+\d{3}/)
  if (km) return `${km[0]}区段`
  const dun = note.match(/\d+号墩/)
  if (dun) return `${dun[0]}及相邻跨`
  const dk = note.match(/[东南西北]洞口/)
  if (dk) return `${dk[0]}区段`
  const td = note.match(/[东南西北]侧梯道/)
  if (td) return `${td[0]}段`
  const g = riskGroupOf(facilityType)
  const h = hashOf(`${subject}@loc@${salt}`)
  if (g === '城市道路') {
    return `K${h % 5}+${String(80 + (h * 7) % 900).padStart(3, '0')}段（${['东半幅', '西半幅', '南半幅', '北半幅', '中幅'][h % 5]}）`
  }
  if (g === '城市桥梁') return `${(h % 9) + 1}号墩及相邻跨`
  return `K${h % 3}+${String(30 + (h * 3) % 950).padStart(3, '0')}区段`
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
// home 限定锚点施設所在地区（同名设施在其他地区不复用余杭背景的精写备注）
const RISK_SEEDS: Record<string, { home: string; marks: { big: string[]; small: string[]; note: string; t: number }[] }> = {
  '迎宾大道': { home: '杭州市余杭区', marks: [
    { big: ['施工影响范围道路', '不良地质区域道路'], small: ['地铁等地下施工影响范围道路', '地质条件薄弱区域及管线渗漏风险区道路'], note: '地铁3号线二期区间沿迎宾大道东侧平行下穿，地表沉降监测点已加密布设；DN1200雨水主管服役超15年，近三年沿线有2次路面沉陷修复记录', t: 0.32 },
    { big: ['不良地质区域道路'], small: ['地质条件薄弱区域及管线渗漏风险区道路'], note: '雨水主管渗漏风险区段：DN1200雨水主管服役超15年，近三年沿线有2次路面沉陷修复记录', t: 0.68 },
  ] },
  '临平大桥': { home: '杭州市余杭区', marks: [
    { big: ['外部环境影响'], small: ['撞击高风险桥梁：存在车辆撞击记录、净空尺度不满足航道规划尺度或抗撞性能不满足、存在非通航孔撞击风险、存在下穿通道的桥梁、存在漂浮物撞击风险的桥梁（如浮木等）', '水毁风险区桥梁：存在历史水毁记录桥梁、河道变迁风险桥梁、边岸再造风险地区桥梁、山洪易发地区桥梁、泄洪区桥梁、冲刷风险较大桥梁、季节水位变化较大桥梁、扩大基础桥梁'], note: '主通航孔桥墩2019年曾发生货船擦碰，已增设防撞护舷并纳入年度复测；汛期水位变幅约2.8米，3号墩扩大基础冲刷深度接近警戒值', t: 0.38 },
    { big: ['外部环境影响'], small: ['水毁风险区桥梁：存在历史水毁记录桥梁、河道变迁风险桥梁、边岸再造风险地区桥梁、山洪易发地区桥梁、泄洪区桥梁、冲刷风险较大桥梁、季节水位变化较大桥梁、扩大基础桥梁'], note: '汛期冲刷风险区段：水位变幅约2.8米，3号墩扩大基础冲刷深度接近警戒值', t: 0.74 },
  ] },
  '世纪大道人行天桥': { home: '杭州市余杭区', marks: [
    { big: ['重点结构桥梁'], small: ['曲线匝道段和独柱墩段等'], note: '西侧梯道为独柱墩结构，评估期内加密健康监测频次', t: 0.5 },
  ] },
  '临平山隧道': { home: '杭州市余杭区', marks: [
    { big: ['技术状况差的隧道'], small: ['技术状况评定为D、E级的区段'], note: 'K0+960区段衬砌局部评定为D级，雨季渗漏伴白色析出物，已列入年度加固计划', t: 0.36 },
    { big: ['使用功能差的隧道'], small: ['排水不畅易积水致涝的区段'], note: '北洞口低洼积水区段：横截沟排水能力不足，短时强降雨易形成路面积水', t: 0.82 },
  ] },
}

/** 生成某设施的演示风险源标注（仅锚点设施且所在地区匹配时返回；坐标取设施线路走向上的确定性点位） */
export function seedRiskMarksOf(subject: string, region: string, facilityType: string): RiskMark[] {
  const seed = RISK_SEEDS[subject]
  if (!seed || seed.home !== region || !seed.marks.length) return []
  const route = facilityRouteOf(subject, region, facilityType)
  return seed.marks.map((sd, i) => {
    const [lng, lat] = pointOnRoute(route, sd.t)
    return { id: 1000 + i, big: [...sd.big], small: [...sd.small], note: sd.note, lng, lat }
  })
}

// ============================================================
// 通用自动风险源（演示密度补充）：非锚点设施按设施大类确定性生成 1 条标注
// 大类/小类均为附录B原文；模板按设施名哈希选用，坐标/线上位置确定性生成（刷新不变）
// 模板为函数：备注中的数值（管径/服役年数/坡高/墩号/降雨强度等）按设施名哈希注入，避免不同设施文案雷同
// ============================================================
type AutoTpl = (h: number) => { big: string; small: string; note: string }
const AUTO_RISK_TEMPLATES: Record<string, AutoTpl[]> = {
  城市道路: [
    (h) => ({ big: '不良地质区域道路', small: '地质条件薄弱区域及管线渗漏风险区道路', note: `沿线地质条件薄弱，DN${[600, 800, 1000, 1200][h % 4]}雨水主管服役超${12 + h % 8}年，与${['燃气', '给水', '污水'][h % 3]}管交叉部位存在管线渗漏风险，已列入年度管线普查计划，建议汛前完成复测加密` }),
    (h) => ({ big: '风险较大边坡', small: '出现较大裂缝等病害的路堤边坡', note: `坡高约${6 + h % 8}米路堤边坡坡面存在纵向裂缝（缝宽约${3 + h % 8}毫米），雨季存在扩展趋势，已设置警示标志并纳入加密观测` }),
    (h) => ({ big: '施工影响范围道路', small: '超5m深基坑施工影响范围道路', note: `邻侧地块深基坑（开挖深度${9 + h % 6}米）进入降排水阶段，影响范围路段累计沉降${8 + h % 7}毫米、接近预警阈值，已按专项方案加密监测频次` }),
  ],
  城市桥梁: [
    (h) => { const yr = 1985 + h % 14; return { big: '技术状况差的桥梁', small: '服役年限超过30年且存在明显病害或主要承重结构加固过的桥梁', note: `建成于${yr}年（服役超30年），主梁跨中曾实施粘贴钢板加固，年度定期检测列为重点关注对象` } },
    (h) => ({ big: '外部环境影响', small: '水毁风险区桥梁：存在历史水毁记录桥梁、河道变迁风险桥梁、边岸再造风险地区桥梁、山洪易发地区桥梁、泄洪区桥梁、冲刷风险较大桥梁、季节水位变化较大桥梁、扩大基础桥梁', note: `汛期河道水位变幅约${2 + h % 2}.${h % 9}米，${(h % 8) + 1}号墩墩前冲刷深度接近警戒值，已纳入汛前专项检测与防护评估` }),
    (h) => ({ big: '重点结构桥梁', small: '曲线匝道段和独柱墩段等', note: `引桥第${(h % 3) + 1}联匝道为曲线独柱墩结构，已列入独柱墩抗倾覆专项复核与改造计划` }),
  ],
  城市隧道: [
    (h) => ({ big: '技术状况差的隧道', small: '曾经存在重大结构病害的区段，包括隧道洞口、洞门、衬砌、路面等土建结构存在危及行人行车安全的裂缝、漏水、衬砌起层剥落、路面和仰拱隆沉等现象', note: `洞身局部区段曾出现衬砌渗漏与起层剥落，服役期累计处置${2 + h % 4}处，处治后纳入年度复查，雨季加密人工巡查` }),
    (h) => ({ big: '使用功能差的隧道', small: '排水不畅易积水致涝的区段', note: `洞口低洼段横截沟排水能力不足，短时强降雨（${35 + h % 40}毫米/小时）易形成路面积水，已列入汛前清淤扩容改造计划` }),
    (h) => ({ big: '外部环境影响', small: '穿越河流、湖泊等地表水体及地下水压力较大的区段', note: `下穿河道段外水压力较大，结构渗漏监测数据较基准值偏高${20 + h % 30}%，已列入年度加固改造计划` }),
  ],
}

/** 生成某设施的通用演示风险源（count 条，默认 1；模板按设施名+地区哈希轮转取用互不重复，
 *  多条时线上位置均匀错开且都在线路中段）；备注数值按同一哈希注入，同模板不同设施文案不同 */
export function seedAutoRiskMarksOf(subject: string, region: string, facilityType: string, count = 1): RiskMark[] {
  const g = riskGroupOf(facilityType)
  const pool = AUTO_RISK_TEMPLATES[g] || AUTO_RISK_TEMPLATES['城市道路']
  const h = hashOf(`${subject}@auto@${region}`)
  const n = Math.max(1, Math.min(count, pool.length))
  const route = facilityRouteOf(subject, region, facilityType)
  const marks: RiskMark[] = []
  for (let i = 0; i < n; i++) {
    // 模板轮转（步长 2 与模板数 3 互质，同主体多条不重样）；模板函数注入设施专属数值
    const tpl = pool[(h + i * 2) % pool.length](h)
    // 线上位置：均分中段区间并加哈希微扰，多条互不重叠（t∈0.22~0.78）
    const t = 0.22 + (i + 0.5) / n * 0.56 + (((h >>> (6 + i * 4)) % 50) / 1000 - 0.025)
    const [lng, lat] = pointOnRoute(route, Math.min(0.92, Math.max(0.08, t)))
    marks.push({ id: 1000 + i, big: [tpl.big], small: [tpl.small], note: tpl.note, lng, lat })
  }
  return marks
}

// ============================================================
// 重要风险源自动判定（编制端前置识别预填；对齐附录B「技术状况差的桥梁/隧道」）
//   桥梁：Ⅱ类养护、Ⅲ类养护被认定为C级或D级，或服役年限超过30年
//   隧道：技术状况评定为D、E级，或服役年限超过30年
//   数据源：桥梁/隧道基础信息档案（与档案管理页同源可核验）
// ============================================================
export interface AutoRiskRow {
  facility: string        // 设施名称
  source: string          // 重要风险源（预填「设施名+风险情形短名」，如「xx桥服役超30年段」）
  location: string        // 所在位置（预填档案位置）
  big: string             // 风险源大类
  small: string           // 风险源小类
  reason: string          // 判定依据（提示展示用）
}

function yearsSince(buildTime?: string): number {
  if (!buildTime) return 0
  const y = Number(String(buildTime).slice(0, 4))
  return Number.isFinite(y) && y > 1900 ? new Date().getFullYear() - y : 0
}

/** 评估对象清单 → 自动判定的预填风险源行（档案条件命中；每命中一条口径生成一行） */
export function autoRiskRowsOf(targets: string[], region: string): AutoRiskRow[] {
  const rows: AutoRiskRow[] = []
  targets.forEach(name => {
    const isTunnel = name.includes('隧道') || name.includes('地道') || name.includes('下穿')
    const isBridge = !isTunnel && name.includes('桥')
    if (isBridge) {
      const b = mockBridges.find(x => x.name === name)
      if (!b) return
      const recs = ((b as any).detectRecords || []) as { checkTime?: string; rectType?: string }[]
      const latest = [...recs].sort((a, c) => String(c.checkTime || '').localeCompare(String(a.checkTime || '')))[0]
      const level = String(b.evalLevel || '').toUpperCase()
      if (['Ⅱ类养护', 'Ⅲ类养护'].includes(latest?.rectType || '') && ['C', 'D'].includes(level)) {
        rows.push({ facility: name, source: `${name}${shortOfSmall('Ⅱ类养护、Ⅲ类养护被认定为C级或D级的城市桥梁')}`, location: (b as any).bridgeLocation || region, big: '技术状况差的桥梁', small: 'Ⅱ类养护、Ⅲ类养护被认定为C级或D级的城市桥梁', reason: `${latest!.rectType}被认定为${level}级` })
      }
      if (yearsSince(b.buildTime) > 30) {
        rows.push({ facility: name, source: `${name}${shortOfSmall('服役年限超过30年且存在明显病害或主要承重结构加固过的桥梁')}`, location: (b as any).bridgeLocation || region, big: '技术状况差的桥梁', small: '服役年限超过30年且存在明显病害或主要承重结构加固过的桥梁', reason: `服役年限超过30年（${String(b.buildTime).slice(0, 4)}年建成）` })
      }
    } else if (isTunnel) {
      const t = mockTunnels.find(x => x.name === name)
      if (!t) return
      const level = String(t.evalLevel || '').toUpperCase()
      if (['D', 'E'].includes(level)) {
        rows.push({ facility: name, source: `${name}${shortOfSmall('技术状况评定为D、E级的区段')}`, location: t.tunnelLocation || region, big: '技术状况差的隧道', small: '技术状况评定为D、E级的区段', reason: `技术状况评定为${level}级` })
      }
      if (yearsSince(t.buildTime) > 30) {
        rows.push({ facility: name, source: `${name}${shortOfSmall('服役年限久、多次实施衬砌加固、结构体系经过改造的区段')}`, location: t.tunnelLocation || region, big: '技术状况差的隧道', small: '服役年限久、多次实施衬砌加固、结构体系经过改造的区段', reason: `服役年限超过30年（${String(t.buildTime).slice(0, 4)}年建成）` })
      }
    }
  })
  return rows
}
