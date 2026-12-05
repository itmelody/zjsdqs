// 检测管理模块 mock 数据：检测评价（道路/桥梁/隧道）+ 隐患整改
// 对齐生产环境 https://zjrxcs.jst.zj.gov.cn/roadBridgeTunnel/#/dqs/jcgl
import type { RoadItem } from '@/types/road'
import { mockRoads } from './mockRoadData'
import type { TunnelItem } from '@/types/tunnel'
import { mockTunnels } from './mockTunnelData'
import { mockBridges } from './mockData'

// ---------- 类型定义 ----------

export interface RoadInspectionEvalItem {
  key: string
  name: string // 检测名称
  roadName: string // 道路名称
  region: string
  detectDate: string
  detectUnit: string
  leader: string
  detectType: string // 常规检测 | 结构检测 | 特殊检测
  cycleValue: number
  cycleUnit: string
  report?: string
  pqi: string
  evalLevel: string
  // 六大评价指标
  pci: string
  pciLevel: string
  pciConclusion: string
  iri: string
  rqi: string
  rqiLevel: string
  rqiConclusion: string
  deflection: string
  strengthLevel: string
  strengthConclusion: string
  skid: string
  skidLevel: string
  skidConclusion: string
  rdi: string
  rdiLevel: string
  rdiConclusion: string
  fci: string
  fciLevel: string
  fciConclusion: string
}

export interface BridgeInspectionEvalItem {
  key: string
  name: string
  bridgeName: string
  region: string
  detectDate: string
  detectUnit: string
  leader: string
  detectType: string
  maintainGrade: string // 养护类别 Ⅰ~Ⅴ类养护
  cycleValue: number
  cycleUnit: string
  report?: string
  bci: string
  evalLevel: string
  // 三部位 BCI/BSI 指标
  deckBci: string
  deckBciLevel: string
  deckBsi: string
  deckBsiLevel: string
  deckConclusion: string
  superBci: string
  superBciLevel: string
  superBsi: string
  superBsiLevel: string
  superConclusion: string
  subBci: string
  subBciLevel: string
  subBsi: string
  subBsiLevel: string
  subConclusion: string
  // Ⅰ类养护：合格/不合格
  overallLevel: string
}

export interface TunnelInspectionEvalItem {
  key: string
  name: string
  tunnelName: string
  region: string
  detectDate: string
  detectUnit: string
  leader: string
  detectType: string
  cycleValue: number
  cycleUnit: string
  report?: string
  evalLevel: string
  jgci: string
  jgciLevel: string
  jgciConclusion: string
  jdci: string
  jdciLevel: string
  jdciConclusion: string
  attachConclusion: string
}

export interface RiskRectifyItem {
  key: string
  sourceKey?: string // 来源检测评价 key（联动生成/匹配用）
  detectName: string
  facilityName: string // 道路/桥梁/隧道名称
  region: string
  detectDate: string
  detectType: string
  detectUnit: string
  leader: string
  cycleValue: number
  cycleUnit: string
  evalLevel: string // 道路/桥梁/隧道评价等级
  maintainGrade?: string // 桥梁才有
  pqi?: string // 道路才有
  bci?: string // 桥梁才有
  report?: string // 定期检测报告
  mainProblem: string
  foundDate: string
  measure: string
  nextMeasure: string
  planDate: string
  rectifyType: string // 维修整治 | 拆除或完全封控
  rectifyStatus: string // 已完成 | 未完成
  rectifyDate: string // 整改销号日期
  afterLevel: string // 整改后评级
  closeApply?: string // 销号申请附件
  afterReport?: string // 整改后评级报告附件
}

// ---------- mock 数据 ----------

const emptyRoadEval = (): Omit<RoadInspectionEvalItem, 'key' | 'name' | 'roadName' | 'region' | 'detectDate' | 'detectUnit' | 'leader' | 'detectType' | 'cycleValue' | 'cycleUnit'> => ({
  pqi: '', evalLevel: '',
  pci: '', pciLevel: '', pciConclusion: '',
  iri: '', rqi: '', rqiLevel: '', rqiConclusion: '',
  deflection: '', strengthLevel: '', strengthConclusion: '',
  skid: '', skidLevel: '', skidConclusion: '',
  rdi: '', rdiLevel: '', rdiConclusion: '',
  fci: '', fciLevel: '', fciConclusion: '',
})

export const roadInspectionEvalList: RoadInspectionEvalItem[] = [
  {
    key: 'dl-1', name: '2026年度常规检测', roadName: '测试道路-同顺街', region: '杭州市余杭区',
    detectDate: '2026-09-10', detectUnit: '浙江中岩工程技术研究有限公司', leader: '王雨晴',
    detectType: '常规检测', cycleValue: 1, cycleUnit: '年', report: 'road-report-1.pdf',
    ...emptyRoadEval(),
    pqi: '82.5', evalLevel: 'B',
    pci: '85.2', pciLevel: 'B', pciConclusion: '路面轻度纵横向裂缝，局部轻微坑槽，整体状况良好',
    iri: '2.8', rqi: '86.0', rqiLevel: 'A', rqiConclusion: '平整度良好，行驶质量优',
    deflection: '0.32', strengthLevel: '足够', strengthConclusion: '结构强度满足设计荷载要求',
    skid: '65', skidLevel: 'B', skidConclusion: '抗滑性能满足要求，雨季注意观察',
    rdi: '4.2', rdiLevel: 'B', rdiConclusion: '车辙深度轻微，不影响行车安全',
    fci: '88.0', fciLevel: 'A', fciConclusion: '人行道完好，无破损',
  },
  {
    key: 'dl-2', name: '2026年度常规检测', roadName: '运河新城一号支路（金昌路-谢村路）', region: '杭州市拱墅区',
    detectDate: '2026-09-10', detectUnit: '浙江中岩工程技术研究有限公司', leader: '王雨晴',
    detectType: '常规检测', cycleValue: 1, cycleUnit: '年', report: 'road-report-1.pdf',
    ...emptyRoadEval(),
    pqi: '72.8', evalLevel: 'C',
    pci: '68.5', pciLevel: 'C', pciConclusion: '路面多处龟裂、坑槽，破损面积较大，建议中修',
    iri: '4.1', rqi: '72.0', rqiLevel: 'C', rqiConclusion: '平整度一般，行驶舒适性下降',
    deflection: '0.55', strengthLevel: '临界', strengthConclusion: '部分路段弯沉值接近临界，需加强观测',
    skid: '48', skidLevel: 'C', skidConclusion: '抗滑性能不足，建议重新罩面',
    rdi: '9.8', rdiLevel: 'C', rdiConclusion: '车辙明显，建议铣刨重铺',
    fci: '75.0', fciLevel: 'B', fciConclusion: '人行道局部砖块松动',
  },
  {
    key: 'dl-3', name: '结构专项检测', roadName: '缙云县大桥北路三里灯具市场段道路拓宽改造工程', region: '丽水市缙云县',
    detectDate: '2026-08-05', detectUnit: '浙江省地球物理技术应用研究所有限公司', leader: '汤健',
    detectType: '结构检测', cycleValue: 2, cycleUnit: '年', report: 'road-report-2.pdf',
    ...emptyRoadEval(),
    pqi: '78.6', evalLevel: 'B',
    pci: '76.4', pciLevel: 'B', pciConclusion: '路面中度裂缝，部分修补不良',
    iri: '3.5', rqi: '80.2', rqiLevel: 'B', rqiConclusion: '平整度尚可',
    deflection: '0.41', strengthLevel: '足够', strengthConclusion: '基层结构稳定',
    skid: '58', skidLevel: 'B', skidConclusion: '抗滑能力合格',
    rdi: '6.5', rdiLevel: 'B', rdiConclusion: '轻中度车辙',
    fci: '82.0', fciLevel: 'A', fciConclusion: '人行道状况良好',
  },
  {
    key: 'dl-4', name: '灾后特殊检测', roadName: '骆驼街道马家桥及三五路（马家桥至南一路段）改造工程', region: '宁波市镇海区',
    detectDate: '2026-06-15', detectUnit: '浙江亿桥工程技术研究有限公司', leader: '张琦峰',
    detectType: '特殊检测', cycleValue: 1, cycleUnit: '年', report: 'road-report-3.pdf',
    ...emptyRoadEval(),
    pqi: '65.3', evalLevel: 'D',
    pci: '60.1', pciLevel: 'D', pciConclusion: '路面严重破损，龟裂网裂密集，需大中修',
    iri: '5.2', rqi: '62.0', rqiLevel: 'D', rqiConclusion: '平整度差，行车颠簸明显',
    deflection: '0.68', strengthLevel: '不足', strengthConclusion: '结构强度不足，建议加固处理',
    skid: '42', skidLevel: 'D', skidConclusion: '抗滑性能严重不足，存在安全隐患',
    rdi: '15.6', rdiLevel: 'D', rdiConclusion: '车辙严重，积水风险高',
    fci: '61.0', fciLevel: 'C', fciConclusion: '人行道多处破损塌陷',
  },
  {
    key: 'dl-5', name: '2026年度经常性检查', roadName: '嘉兴电厂一号进场路改造提升工程', region: '嘉兴市嘉兴港区',
    detectDate: '2026-10-18', detectUnit: '中南安全环境技术研究院股份有限公司', leader: '李明',
    detectType: '常规检测', cycleValue: 1, cycleUnit: '年', report: 'road-report-4.pdf',
    ...emptyRoadEval(),
    pqi: '90.1', evalLevel: 'A',
    pci: '91.5', pciLevel: 'A', pciConclusion: '路面基本无破损，状况优良',
    iri: '1.9', rqi: '92.0', rqiLevel: 'A', rqiConclusion: '平整度优',
    deflection: '0.25', strengthLevel: '足够', strengthConclusion: '结构状况良好',
    skid: '72', skidLevel: 'A', skidConclusion: '抗滑性能优良',
    rdi: '2.1', rdiLevel: 'A', rdiConclusion: '无明显车辙',
    fci: '94.0', fciLevel: 'A', fciConclusion: '人行道完好',
  },
  {
    key: 'dl-6', name: '亚运保障专项检测', roadName: '绍兴市解放大道（站前大道至镜水路段）', region: '绍兴市越城区',
    detectDate: '2026-07-22', detectUnit: '浙江中技建设工程检测有限公司', leader: '陈国华',
    detectType: '常规检测', cycleValue: 1, cycleUnit: '年',
    ...emptyRoadEval(),
  },
  {
    key: 'dl-7', name: '灾后特殊检测', roadName: '同三路（连山路段）', region: '宁波市北仑区',
    detectDate: '2026-06-15', detectUnit: '浙江亿桥工程技术研究有限公司', leader: '张琦峰',
    detectType: '特殊检测', cycleValue: 1, cycleUnit: '年', report: 'road-report-5.pdf',
    ...emptyRoadEval(),
    pqi: '60.2', evalLevel: 'D',
    pci: '58.3', pciLevel: 'D', pciConclusion: '路面大范围龟裂网裂，沉陷明显，结构损毁严重',
    iri: '6.0', rqi: '58.0', rqiLevel: 'D', rqiConclusion: '平整度极差，车辆通行颠簸剧烈',
    deflection: '0.75', strengthLevel: '不足', strengthConclusion: '路基路面结构严重损坏，已不具备设计通行能力',
    skid: '38', skidLevel: 'D', skidConclusion: '抗滑性能严重不足',
    rdi: '18.4', rdiLevel: 'D', rdiConclusion: '车辙深度严重超标，积水风险极高',
    fci: '55.0', fciLevel: 'D', fciConclusion: '人行道大面积塌陷破损',
  },
  {
    key: 'dl-8', name: '2026年度常规检测', roadName: '它山堰路2', region: '宁波市鄞州区',
    detectDate: '2026-10-21', detectUnit: '中城交发工程咨询集团有限公司', leader: '邹延祥',
    detectType: '常规检测', cycleValue: 1, cycleUnit: '年', report: 'road-report-6.pdf',
    ...emptyRoadEval(),
    pqi: '63.5', evalLevel: 'D',
    pci: '61.2', pciLevel: 'D', pciConclusion: '路面坑槽连片，裂缝密度大，破损严重',
    iri: '5.0', rqi: '60.5', rqiLevel: 'D', rqiConclusion: '平整度差，行驶质量低',
    deflection: '0.65', strengthLevel: '不足', strengthConclusion: '弯沉值普遍超限，结构承载力不足',
    skid: '45', skidLevel: 'C', skidConclusion: '抗滑性能不足，雨季事故风险高',
    rdi: '12.8', rdiLevel: 'C', rdiConclusion: '车辙较深，需铣刨处理',
    fci: '70.0', fciLevel: 'C', fciConclusion: '人行道多处开裂翘起',
  },
]

const emptyBridgeEval = (): Omit<BridgeInspectionEvalItem, 'key' | 'name' | 'bridgeName' | 'region' | 'detectDate' | 'detectUnit' | 'leader' | 'detectType' | 'maintainGrade' | 'cycleValue' | 'cycleUnit' | 'overallLevel'> => ({
  bci: '', evalLevel: '',
  deckBci: '', deckBciLevel: '', deckBsi: '', deckBsiLevel: '', deckConclusion: '',
  superBci: '', superBciLevel: '', superBsi: '', superBsiLevel: '', superConclusion: '',
  subBci: '', subBciLevel: '', subBsi: '', subBsiLevel: '', subConclusion: '',
})

export const bridgeInspectionEvalList: BridgeInspectionEvalItem[] = [
  {
    key: 'ql-1', name: '复兴大桥定期检测', bridgeName: '测试-复兴大桥', region: '杭州市市辖区',
    detectDate: '2026-06-22', detectUnit: '浙江中岩工程技术研究有限公司', leader: '邹延祥',
    detectType: '常规检测', maintainGrade: 'Ⅱ类养护', cycleValue: 1, cycleUnit: '年',
    report: 'bridge-report-1.pdf', overallLevel: '',
    ...emptyBridgeEval(),
    bci: '88.6', evalLevel: 'B',
    deckBci: '85.2', deckBciLevel: 'B', deckBsi: '86.0', deckBsiLevel: 'B', deckConclusion: '桥面铺装局部裂缝，伸缩缝轻微渗水，排水孔部分堵塞',
    superBci: '90.1', superBciLevel: 'A', superBsi: '91.0', superBsiLevel: 'A', superConclusion: '主梁结构完好，未发现明显裂缝与变形',
    subBci: '87.5', subBciLevel: 'B', subBsi: '88.0', subBsiLevel: 'B', subConclusion: '桥墩表面轻度蜂窝麻面，支座状况正常',
  },
  {
    key: 'ql-2', name: '甬江大桥结构检测', bridgeName: '甬江大桥', region: '宁波市镇海区',
    detectDate: '2026-08-01', detectUnit: '浙江省地球物理技术应用研究所有限公司', leader: '江根明',
    detectType: '结构检测', maintainGrade: 'Ⅰ类养护', cycleValue: 1, cycleUnit: '年',
    report: 'bridge-report-2.pdf', overallLevel: '合格',
    ...emptyBridgeEval(),
    bci: '92.8', evalLevel: 'A',
    deckBci: '91.0', deckBciLevel: 'A', deckBsi: '90.5', deckBsiLevel: 'A', deckConclusion: '桥面系状况优良，线性顺畅',
    superBci: '94.2', superBciLevel: 'A', superBsi: '93.8', superBsiLevel: 'A', superConclusion: '上部结构状况优良，吊杆索力正常',
    subBci: '92.5', subBciLevel: 'A', subBsi: '91.2', subBsiLevel: 'A', subConclusion: '下部结构完好，无冲刷迹象',
  },
  {
    key: 'ql-3', name: '金角大桥定期检测', bridgeName: '金角大桥', region: '金华市兰溪市',
    detectDate: '2026-07-10', detectUnit: '浙江亿桥工程技术研究有限公司', leader: '汤健',
    detectType: '常规检测', maintainGrade: 'Ⅲ类养护', cycleValue: 2, cycleUnit: '年',
    report: 'bridge-report-3.pdf', overallLevel: '',
    ...emptyBridgeEval(),
    bci: '76.4', evalLevel: 'C',
    deckBci: '72.1', deckBciLevel: 'C', deckBsi: '73.5', deckBsiLevel: 'C', deckConclusion: '桥面铺装多处破损，坑槽面积超标，需及时修复',
    superBci: '80.2', superBciLevel: 'B', superBsi: '79.0', superBsiLevel: 'B', superConclusion: '梁底局部裂缝，宽度在规范允许范围内',
    subBci: '74.8', subBciLevel: 'C', subBsi: '75.2', subBsiLevel: 'C', subConclusion: '桥台砌体局部风化剥落，建议维修',
  },
  {
    key: 'ql-4', name: '杨北北门桥特殊检测', bridgeName: '杨北北门桥', region: '温州市平阳县',
    detectDate: '2025-11-15', detectUnit: '中南安全环境技术研究院股份有限公司', leader: '张琦峰',
    detectType: '特殊检测', maintainGrade: 'Ⅰ类养护', cycleValue: 1, cycleUnit: '年',
    report: 'bridge-report-4.pdf', overallLevel: '不合格',
    ...emptyBridgeEval(),
    bci: '54.2', evalLevel: 'E',
    deckBci: '50.3', deckBciLevel: 'E', deckBsi: '51.0', deckBsiLevel: 'E', deckConclusion: '桥面铺装严重破损，伸缩缝失效漏水',
    superBci: '56.8', superBciLevel: 'D', superBsi: '55.2', superBsiLevel: 'E', superConclusion: '主梁多处受力裂缝超限，需限载并加固',
    subBci: '53.5', subBciLevel: 'E', subBsi: '54.0', subBsiLevel: 'E', subConclusion: '基础冲刷严重，桥墩倾斜趋势明显，需立即处治',
  },
  {
    key: 'ql-5', name: '留石快速路立交检测', bridgeName: '留石快速路(储鑫路至丰庆路)', region: '杭州市市辖区',
    detectDate: '2026-07-20', detectUnit: '浙江中技建设工程检测有限公司', leader: '李明',
    detectType: '常规检测', maintainGrade: 'Ⅱ类养护', cycleValue: 2, cycleUnit: '年',
    report: 'bridge-report-5.pdf', overallLevel: '',
    ...emptyBridgeEval(),
    bci: '85.0', evalLevel: 'B',
    deckBci: '83.6', deckBciLevel: 'B', deckBsi: '84.0', deckBsiLevel: 'B', deckConclusion: '桥面存在纵横裂缝，需灌缝处理',
    superBci: '87.2', superBciLevel: 'B', superBsi: '86.0', superBsiLevel: 'B', superConclusion: '箱梁底板局部渗水泛白，混凝土碳化深度正常',
    subBci: '84.5', subBciLevel: 'B', subBsi: '85.0', subBsiLevel: 'B', subConclusion: '墩柱状况良好',
  },
  {
    key: 'ql-6', name: '古墩路跨线桥定期检测', bridgeName: '古墩路跨线桥', region: '杭州市市辖区',
    detectDate: '2026-06-15', detectUnit: '浙江中岩工程技术研究有限公司', leader: '邹延祥',
    detectType: '常规检测', maintainGrade: 'Ⅱ类养护', cycleValue: 1, cycleUnit: '年',
    report: 'bridge-report-8.pdf', overallLevel: '',
    ...emptyBridgeEval(),
  },
  {
    key: 'ql-7', name: '杨北北门桥特殊检测', bridgeName: '杨北北门桥引桥', region: '温州市平阳县',
    detectDate: '2025-11-15', detectUnit: '中南安全环境技术研究院股份有限公司', leader: '张琦峰',
    detectType: '特殊检测', maintainGrade: 'Ⅰ类养护', cycleValue: 1, cycleUnit: '年',
    report: 'bridge-report-6.pdf', overallLevel: '不合格',
    ...emptyBridgeEval(),
    bci: '52.8', evalLevel: 'E',
    deckBci: '50.1', deckBciLevel: 'E', deckBsi: '51.0', deckBsiLevel: 'E', deckConclusion: '引桥桥面铺装碎裂，铰缝渗水严重',
    superBci: '54.0', superBciLevel: 'E', superBsi: '53.2', superBsiLevel: 'E', superConclusion: '预制板底钢筋锈胀外露，板缝渗白',
    subBci: '52.5', subBciLevel: 'E', subBsi: '53.0', subBsiLevel: 'E', subConclusion: '盖梁局部混凝土剥落露筋',
  },
  {
    key: 'ql-8', name: '西小江大桥定期检测', bridgeName: '西小江大桥', region: '杭州市萧山区',
    detectDate: '2026-11-20', detectUnit: '浙江中岩工程技术研究有限公司', leader: '邹延祥',
    detectType: '常规检测', maintainGrade: 'Ⅲ类养护', cycleValue: 2, cycleUnit: '年',
    report: 'bridge-report-7.pdf', overallLevel: '',
    ...emptyBridgeEval(),
    bci: '58.4', evalLevel: 'E',
    deckBci: '57.0', deckBciLevel: 'D', deckBsi: '56.5', deckBsiLevel: 'D', deckConclusion: '桥面铺装大面积破损，坑槽密布',
    superBci: '59.2', superBciLevel: 'D', superBsi: '58.0', superBsiLevel: 'E', superConclusion: '主梁裂缝超限，局部混凝土压碎',
    subBci: '58.0', subBciLevel: 'D', subBsi: '59.0', subBsiLevel: 'D', subConclusion: '桥墩墩身裂缝，支座老化开裂',
  },
]

const emptyTunnelEval = (): Omit<TunnelInspectionEvalItem, 'key' | 'name' | 'tunnelName' | 'region' | 'detectDate' | 'detectUnit' | 'leader' | 'detectType' | 'cycleValue' | 'cycleUnit'> => ({
  evalLevel: '',
  jgci: '', jgciLevel: '', jgciConclusion: '',
  jdci: '', jdciLevel: '', jdciConclusion: '',
  attachConclusion: '',
})

export const tunnelInspectionEvalList: TunnelInspectionEvalItem[] = [
  {
    key: 'sd-1', name: '鳌江隧道定期检测', tunnelName: '鳌江隧道', region: '温州市平阳县',
    detectDate: '2026-05-08', detectUnit: '浙江中岩工程技术研究有限公司', leader: '鄢晓峰',
    detectType: '常规检测', cycleValue: 1, cycleUnit: '年', report: 'tunnel-report-1.pdf',
    ...emptyTunnelEval(),
    evalLevel: 'A',
    jgci: '91.2', jgciLevel: 'A', jgciConclusion: '衬砌结构完整，无渗漏水，衬砌裂缝在允许范围内',
    jdci: '88.5', jdciLevel: 'A', jdciConclusion: '通风、照明、消防设施运行正常',
    attachConclusion: '内装、检修道、排水设施完好',
  },
  {
    key: 'sd-2', name: '柯岩隧道定期检测', tunnelName: '柯岩隧道', region: '绍兴市柯桥区',
    detectDate: '2026-04-20', detectUnit: '浙江亿桥工程技术研究有限公司', leader: '张琦峰',
    detectType: '常规检测', cycleValue: 1, cycleUnit: '年', report: 'tunnel-report-2.pdf',
    ...emptyTunnelEval(),
    evalLevel: 'B',
    jgci: '82.6', jgciLevel: 'B', jgciConclusion: '局部施工缝渗水，混凝土局部剥落，需修补',
    jdci: '80.1', jdciLevel: 'B', jdciConclusion: '部分照明灯具损坏，照度不足',
    attachConclusion: '侧墙内装饰板局部变形，排水沟有淤积',
  },
  {
    key: 'sd-3', name: '椒江穿山隧道结构检测', tunnelName: '椒江穿山隧道', region: '台州市椒江区',
    detectDate: '2026-03-15', detectUnit: '浙江省地球物理技术应用研究所有限公司', leader: '汤健',
    detectType: '结构检测', cycleValue: 2, cycleUnit: '年', report: 'tunnel-report-3.pdf',
    ...emptyTunnelEval(),
    evalLevel: 'C',
    jgci: '72.4', jgciLevel: 'C', jgciConclusion: '衬砌纵向裂缝较长，局部渗漏水明显，需专项处治',
    jdci: '75.0', jdciLevel: 'C', jdciConclusion: '风机部分故障，通风能力下降',
    attachConclusion: '路面局部破损，检修道盖板缺失两处',
  },
  {
    key: 'sd-4', name: '玉环隧道机电专项检测', tunnelName: '玉环隧道', region: '台州市玉环市',
    detectDate: '2026-09-28', detectUnit: '浙江中技建设工程检测有限公司', leader: '李明',
    detectType: '特殊检测', cycleValue: 1, cycleUnit: '年', report: 'tunnel-report-4.pdf',
    ...emptyTunnelEval(),
    evalLevel: 'D',
    jgci: '66.8', jgciLevel: 'D', jgciConclusion: '衬砌结构多处裂缝并渗水，结构安全需评估',
    jdci: '62.0', jdciLevel: 'D', jdciConclusion: '机电设施老化严重，照明照度严重不足',
    attachConclusion: '消防设施部分过期，排水系统堵塞',
  },
  {
    key: 'sd-5', name: '龙丽温高速连接隧道检测', tunnelName: '文成隧道', region: '温州市文成县',
    detectDate: '2026-10-12', detectUnit: '中南安全环境技术研究院股份有限公司', leader: '王雨晴',
    detectType: '常规检测', cycleValue: 1, cycleUnit: '年',
    ...emptyTunnelEval(),
  },
  {
    key: 'sd-6', name: '椒江穿山隧道结构检测', tunnelName: '椒江穿山隧道', region: '台州市椒江区',
    detectDate: '2026-06-18', detectUnit: '浙江省地球物理技术应用研究所有限公司', leader: '汤健',
    detectType: '结构检测', cycleValue: 2, cycleUnit: '年', report: 'tunnel-report-5.pdf',
    ...emptyTunnelEval(),
    evalLevel: 'D',
    jgci: '68.2', jgciLevel: 'D', jgciConclusion: '衬砌纵向裂缝贯通且渗水加剧，部分段落衬砌厚度不足',
    jdci: '65.5', jdciLevel: 'D', jdciConclusion: '射流风机多台故障停用，照明照度不足',
    attachConclusion: '检修道盖板缺失三处，排水沟淤堵严重',
  },
]

export const roadRiskRectifyList: RiskRectifyItem[] = [
  {
    key: 'dlr-2', sourceKey: 'dl-4', detectName: '灾后特殊检测', facilityName: '骆驼街道马家桥及三五路（马家桥至南一路段）改造工程',
    region: '宁波市镇海区', detectDate: '2026-06-15', detectType: '特殊检测',
    detectUnit: '浙江亿桥工程技术研究有限公司', leader: '张琦峰', cycleValue: 1, cycleUnit: '年',
    evalLevel: 'D', pqi: '65.3', report: 'road-report-3.pdf',
    mainProblem: '路面结构强度不足，弯沉值超限，车辙深度 15.6mm，抗滑性能不足', foundDate: '2026-06-15',
    measure: '对全段实施临时性罩面并加强巡查', nextMeasure: '实施大中修工程，翻修基层与面层',
    planDate: '2026-09-30', rectifyType: '维修整治', rectifyStatus: '已完成',
    rectifyDate: '2026-09-18', afterLevel: 'B', closeApply: 'close-apply-dlr2.pdf', afterReport: 'after-report-dlr2.pdf',
  },
  {
    key: 'dlr-3', sourceKey: 'dl-7', detectName: '灾后特殊检测', facilityName: '同三路（连山路段）',
    region: '宁波市北仑区', detectDate: '2026-06-15', detectType: '特殊检测',
    detectUnit: '浙江亿桥工程技术研究有限公司', leader: '张琦峰', cycleValue: 1, cycleUnit: '年',
    evalLevel: 'D', pqi: '60.2', report: 'road-report-5.pdf',
    mainProblem: '强降雨后路面积水冲刷路基，路面沉陷开裂，交通中断风险高', foundDate: '2026-06-16',
    measure: '全封闭交通，设置绕行导改方案', nextMeasure: '实施拆除重建，同步完善排水系统',
    planDate: '2026-08-31', rectifyType: '拆除或完全封控', rectifyStatus: '已完成',
    rectifyDate: '2026-08-20', afterLevel: 'A', closeApply: 'close-apply-dlr3.pdf', afterReport: 'after-report-dlr3.pdf',
  },
]

export const bridgeRiskRectifyList: RiskRectifyItem[] = [
  {
    key: 'qlr-1', sourceKey: 'ql-4', detectName: '杨北北门桥特殊检测', facilityName: '杨北北门桥',
    region: '温州市平阳县', detectDate: '2025-11-15', detectType: '特殊检测',
    detectUnit: '中南安全环境技术研究院股份有限公司', leader: '张琦峰', cycleValue: 1, cycleUnit: '年',
    evalLevel: '不合格', maintainGrade: 'Ⅰ类养护', bci: '54.2', report: 'bridge-report-4.pdf',
    mainProblem: '主梁多处受力裂缝超限，基础冲刷严重，桥墩倾斜', foundDate: '2025-11-15',
    measure: '立即限载限速通行，桥头设置超高预警，安排专人监测', nextMeasure: '实施维修加固工程，处治基础冲刷，裂缝注胶加固',
    planDate: '2026-06-30', rectifyType: '维修整治', rectifyStatus: '已完成',
    rectifyDate: '2026-06-12', afterLevel: 'B', closeApply: 'close-apply-qlr1.pdf', afterReport: 'after-report-qlr1.pdf',
  },
  {
    key: 'qlr-2', sourceKey: 'ql-7', detectName: '杨北北门桥特殊检测', facilityName: '杨北北门桥引桥',
    region: '温州市平阳县', detectDate: '2025-11-15', detectType: '特殊检测',
    detectUnit: '中南安全环境技术研究院股份有限公司', leader: '张琦峰', cycleValue: 1, cycleUnit: '年',
    evalLevel: '不合格', maintainGrade: 'Ⅰ类养护', bci: '52.8', report: 'bridge-report-6.pdf',
    mainProblem: '引桥预制板铰缝渗水，板底钢筋锈胀外露', foundDate: '2025-11-15',
    measure: '搭设防护网防止混凝土坠落，封闭人行道', nextMeasure: '拆除重建引桥上部结构',
    planDate: '2026-05-31', rectifyType: '拆除或完全封控', rectifyStatus: '已完成',
    rectifyDate: '2026-05-20', afterLevel: 'A', closeApply: 'close-apply-qlr2.pdf', afterReport: 'after-report-qlr2.pdf',
  },
]

export const tunnelRiskRectifyList: RiskRectifyItem[] = [
  {
    key: 'sdr-1', sourceKey: 'sd-6', detectName: '椒江穿山隧道结构检测', facilityName: '椒江穿山隧道',
    region: '台州市椒江区', detectDate: '2026-06-18', detectType: '结构检测',
    detectUnit: '浙江省地球物理技术应用研究所有限公司', leader: '汤健', cycleValue: 2, cycleUnit: '年',
    evalLevel: 'D', report: 'tunnel-report-5.pdf',
    mainProblem: '衬砌纵向裂缝贯通且渗水加剧，风机故障停用，检修道盖板缺失三处', foundDate: '2026-06-18',
    measure: '裂缝临时封闭，故障风机断电挂牌，缺失盖板区域围挡', nextMeasure: '衬砌裂缝注浆处治，更换风机，补装盖板',
    planDate: '2026-08-31', rectifyType: '维修整治', rectifyStatus: '已完成',
    rectifyDate: '2026-08-15', afterLevel: 'A', closeApply: 'close-apply-sdr1.pdf', afterReport: 'after-report-sdr1.pdf',
  },
]

// ---------- 设施与单位选择数据 ----------

const roadSource: RoadItem[] = mockRoads
const tunnelSource: TunnelItem[] = mockTunnels

// 选择道路弹窗列表
export interface FacilityOption {
  key: string
  name: string
  region: string
  level?: string // 道路等级 / 桥梁- / 隧道-
  extra?: { evalLevel: string; detectTime: string; dataComplete: string; publishStatus: string; isOverdue: string }
  maintainGrade?: string
}

export function getRoadOptions(): FacilityOption[] {
  return roadSource.map((r) => ({
    key: r.key,
    name: r.name,
    region: r.region,
    level: r.level,
    extra: {
      evalLevel: r.evalLevel || '',
      detectTime: r.detectTime || '',
      dataComplete: r.dataComplete ? '是' : '否',
      publishStatus: r.publishStatus || '',
      isOverdue: r.isOverdue || '',
    },
  }))
}

export function getBridgeOptions(): FacilityOption[] {
  return mockBridges.map((b) => ({
    key: b.key,
    name: b.name,
    region: b.region,
    maintainGrade: b.maintainGrade,
    extra: {
      evalLevel: b.evalLevel || '',
      detectTime: b.detectTime || '',
      dataComplete: b.dataComplete ? '是' : '否',
      publishStatus: b.status || '',
      isOverdue: b.isOverdue || '',
    },
  }))
}

export function getTunnelOptions(): FacilityOption[] {
  return tunnelSource.map((t) => ({
    key: t.key,
    name: t.name,
    region: t.region,
  }))
}

// 检测单位（对齐线上检测单位选择弹窗：企业名称/统一社会信用代码/当前状态）
export const detectUnitOptions = [
  { name: '长三角（嘉兴）城乡建设设计集团有限公司', creditCode: '913304027985916974', status: '启用' },
  { name: '浙江省地球物理技术应用研究所有限公司', creditCode: '91330100143815004C', status: '启用' },
  { name: '浙江亿桥工程技术研究有限公司', creditCode: '91330105682941691E', status: '启用' },
  { name: '浙江中岩工程技术研究有限公司', creditCode: '913300002539366910', status: '启用' },
  { name: '湖南致力工程科技有限公司', creditCode: '91430104572233942W', status: '启用' },
  { name: '浙江中技建设工程检测有限公司', creditCode: '91330000766410767T', status: '启用' },
  { name: '中南安全环境技术研究院股份有限公司', creditCode: '9143010074934A573H', status: '启用' },
]

// 检测类型
export const detectTypeOptions = ['常规检测', '结构检测', '特殊检测']

// 评级选项
export const gradeAtoD = ['A', 'B', 'C', 'D']
export const gradeAtoE = ['A', 'B', 'C', 'D', 'E']
export const strengthLevelOptions = ['足够', '临界', '不足']
export const rectifyTypeOptions = ['维修整治', '拆除或完全封控']
export const rectifyStatusOptions = ['已完成', '未完成']

// ---------- CRUD（内存级，刷新还原，与其他模块一致） ----------

export function addRoadInspectionEval(items: Array<Partial<RoadInspectionEvalItem> & { roadName: string; name: string }>) {
  items.forEach((it) => {
    roadInspectionEvalList.unshift({
      ...emptyRoadEval(),
      key: `dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      region: '', detectDate: '', detectUnit: '', leader: '', detectType: '常规检测',
      cycleValue: 1, cycleUnit: '年',
      ...it,
    } as RoadInspectionEvalItem)
  })
}

export function updateRoadInspectionEval(key: string, patch: Partial<RoadInspectionEvalItem>) {
  const idx = roadInspectionEvalList.findIndex((i) => i.key === key)
  if (idx >= 0) roadInspectionEvalList[idx] = { ...roadInspectionEvalList[idx], ...patch }
}

export function deleteRoadInspectionEval(key: string) {
  const idx = roadInspectionEvalList.findIndex((i) => i.key === key)
  if (idx >= 0) roadInspectionEvalList.splice(idx, 1)
}

export function addBridgeInspectionEval(items: Array<Partial<BridgeInspectionEvalItem> & { bridgeName: string; name: string }>) {
  items.forEach((it) => {
    bridgeInspectionEvalList.unshift({
      ...emptyBridgeEval(),
      key: `ql-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      region: '', detectDate: '', detectUnit: '', leader: '', detectType: '常规检测',
      maintainGrade: 'Ⅱ类养护', cycleValue: 1, cycleUnit: '年', overallLevel: '',
      ...it,
    } as BridgeInspectionEvalItem)
  })
}

export function updateBridgeInspectionEval(key: string, patch: Partial<BridgeInspectionEvalItem>) {
  const idx = bridgeInspectionEvalList.findIndex((i) => i.key === key)
  if (idx >= 0) bridgeInspectionEvalList[idx] = { ...bridgeInspectionEvalList[idx], ...patch }
}

export function deleteBridgeInspectionEval(key: string) {
  const idx = bridgeInspectionEvalList.findIndex((i) => i.key === key)
  if (idx >= 0) bridgeInspectionEvalList.splice(idx, 1)
}

export function addTunnelInspectionEval(items: Array<Partial<TunnelInspectionEvalItem> & { tunnelName: string; name: string }>) {
  items.forEach((it) => {
    tunnelInspectionEvalList.unshift({
      ...emptyTunnelEval(),
      key: `sd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      region: '', detectDate: '', detectUnit: '', leader: '', detectType: '常规检测',
      cycleValue: 1, cycleUnit: '年',
      ...it,
    } as TunnelInspectionEvalItem)
  })
}

export function updateTunnelInspectionEval(key: string, patch: Partial<TunnelInspectionEvalItem>) {
  const idx = tunnelInspectionEvalList.findIndex((i) => i.key === key)
  if (idx >= 0) tunnelInspectionEvalList[idx] = { ...tunnelInspectionEvalList[idx], ...patch }
}

export function deleteTunnelInspectionEval(key: string) {
  const idx = tunnelInspectionEvalList.findIndex((i) => i.key === key)
  if (idx >= 0) tunnelInspectionEvalList.splice(idx, 1)
}

export function updateRoadRiskRectify(key: string, patch: Partial<RiskRectifyItem>) {
  const idx = roadRiskRectifyList.findIndex((i) => i.key === key)
  if (idx >= 0) roadRiskRectifyList[idx] = { ...roadRiskRectifyList[idx], ...patch }
}

export function updateBridgeRiskRectify(key: string, patch: Partial<RiskRectifyItem>) {
  const idx = bridgeRiskRectifyList.findIndex((i) => i.key === key)
  if (idx >= 0) bridgeRiskRectifyList[idx] = { ...bridgeRiskRectifyList[idx], ...patch }
}

export function updateTunnelRiskRectify(key: string, patch: Partial<RiskRectifyItem>) {
  const idx = tunnelRiskRectifyList.findIndex((i) => i.key === key)
  if (idx >= 0) tunnelRiskRectifyList[idx] = { ...tunnelRiskRectifyList[idx], ...patch }
}

// ---------- 检测评价 → 隐患整改联动 ----------
// 规则（按省厅既有数据更新方案）：
//   道路：综合评价等级 D 级归集
//   桥梁：Ⅰ类养护判定"不合格"、Ⅱ~Ⅴ类养护评级 D/E 级归集
//   隧道：综合评价等级 D 级归集
// 联动行为：满足条件且无对应记录 → 自动生成"未完成"整改单（预填检测信息）；
//           等级改善或来源评价被删除 → 清理对应"未完成"整改单（已完成销号的保留为历史）

export function isRoadEvalTrigger(item: RoadInspectionEvalItem): boolean {
  return item.evalLevel === 'D'
}

export function isBridgeEvalTrigger(item: BridgeInspectionEvalItem): boolean {
  if (!item.maintainGrade) return false
  if (item.maintainGrade === 'Ⅰ类养护') return item.overallLevel === '不合格'
  return item.evalLevel === 'D' || item.evalLevel === 'E'
}

export function isTunnelEvalTrigger(item: TunnelInspectionEvalItem): boolean {
  return item.evalLevel === 'D'
}

function buildRoadRectify(item: RoadInspectionEvalItem): RiskRectifyItem {
  const conclusions = [item.pciConclusion, item.rqiConclusion, item.strengthConclusion, item.skidConclusion, item.rdiConclusion, item.fciConclusion].filter(Boolean)
  return {
    key: `auto-dlr-${item.key}`,
    sourceKey: item.key,
    detectName: item.name,
    facilityName: item.roadName,
    region: item.region,
    detectDate: item.detectDate,
    detectType: item.detectType,
    detectUnit: item.detectUnit,
    leader: item.leader,
    cycleValue: item.cycleValue,
    cycleUnit: item.cycleUnit,
    evalLevel: item.evalLevel,
    pqi: item.pqi,
    report: item.report,
    mainProblem: conclusions.length
      ? `道路综合评价${item.evalLevel}级：${conclusions.slice(0, 2).join('；')}`
      : `道路综合评价${item.evalLevel}级，存在明显病害隐患`,
    foundDate: item.detectDate,
    measure: '已列入隐患整改清单，加强日常巡查监测',
    nextMeasure: '',
    planDate: '',
    rectifyType: '维修整治',
    rectifyStatus: '未完成',
    rectifyDate: '',
    afterLevel: '',
  }
}

function buildBridgeRectify(item: BridgeInspectionEvalItem): RiskRectifyItem {
  const conclusions = [item.deckConclusion, item.superConclusion, item.subConclusion].filter(Boolean)
  const showLevel = item.maintainGrade === 'Ⅰ类养护' ? (item.overallLevel || item.evalLevel) : item.evalLevel
  return {
    key: `auto-qlr-${item.key}`,
    sourceKey: item.key,
    detectName: item.name,
    facilityName: item.bridgeName,
    region: item.region,
    detectDate: item.detectDate,
    detectType: item.detectType,
    detectUnit: item.detectUnit,
    leader: item.leader,
    cycleValue: item.cycleValue,
    cycleUnit: item.cycleUnit,
    evalLevel: showLevel,
    maintainGrade: item.maintainGrade,
    bci: item.bci,
    report: item.report,
    mainProblem: conclusions.length
      ? `桥梁技术状况${showLevel}级：${conclusions.slice(0, 2).join('；')}`
      : `桥梁技术状况${showLevel}级，存在明显结构隐患`,
    foundDate: item.detectDate,
    measure: '已列入隐患整改清单，加强限载限速与日常监测',
    nextMeasure: '',
    planDate: '',
    rectifyType: '维修整治',
    rectifyStatus: '未完成',
    rectifyDate: '',
    afterLevel: '',
  }
}

function buildTunnelRectify(item: TunnelInspectionEvalItem): RiskRectifyItem {
  const conclusions = [item.jgciConclusion, item.jdciConclusion, item.attachConclusion].filter(Boolean)
  return {
    key: `auto-sdr-${item.key}`,
    sourceKey: item.key,
    detectName: item.name,
    facilityName: item.tunnelName,
    region: item.region,
    detectDate: item.detectDate,
    detectType: item.detectType,
    detectUnit: item.detectUnit,
    leader: item.leader,
    cycleValue: item.cycleValue,
    cycleUnit: item.cycleUnit,
    evalLevel: item.evalLevel,
    report: item.report,
    mainProblem: conclusions.length
      ? `隧道检测评价${item.evalLevel}级：${conclusions.slice(0, 2).join('；')}`
      : `隧道检测评价${item.evalLevel}级，存在明显病害隐患`,
    foundDate: item.detectDate,
    measure: '已列入隐患整改清单，加强结构巡查与机电巡检',
    nextMeasure: '',
    planDate: '',
    rectifyType: '维修整治',
    rectifyStatus: '未完成',
    rectifyDate: '',
    afterLevel: '',
  }
}

function syncRectify<T>(
  evalList: T[],
  rectifyList: RiskRectifyItem[],
  isTrigger: (item: T) => boolean,
  build: (item: T) => RiskRectifyItem,
  getKey: (item: T) => string,
): void {
  // 生成缺失：满足条件且无对应 sourceKey 记录
  for (const ev of evalList) {
    if (!isTrigger(ev)) continue
    const ek = getKey(ev)
    if (rectifyList.some((r) => r.sourceKey === ek)) continue
    rectifyList.unshift(build(ev))
  }
  // 清理断链：来源不存在/不再满足条件，且状态为未完成（已完成销号的历史保留）
  for (let i = rectifyList.length - 1; i >= 0; i--) {
    const r = rectifyList[i]
    if (!r.sourceKey) continue
    const ev = evalList.find((e) => getKey(e) === r.sourceKey)
    if ((!ev || !isTrigger(ev)) && r.rectifyStatus === '未完成') {
      rectifyList.splice(i, 1)
    }
  }
}

export function syncRoadRiskRectify(): void {
  syncRectify(roadInspectionEvalList, roadRiskRectifyList, isRoadEvalTrigger, buildRoadRectify, (i) => i.key)
}

export function syncBridgeRiskRectify(): void {
  syncRectify(bridgeInspectionEvalList, bridgeRiskRectifyList, isBridgeEvalTrigger, buildBridgeRectify, (i) => i.key)
}

export function syncTunnelRiskRectify(): void {
  syncRectify(tunnelInspectionEvalList, tunnelRiskRectifyList, isTunnelEvalTrigger, buildTunnelRectify, (i) => i.key)
}

export function syncAllRiskRectify(): void {
  syncRoadRiskRectify()
  syncBridgeRiskRectify()
  syncTunnelRiskRectify()
}

// 模块加载时初始化联动（SPA 内存态，刷新还原）
syncAllRiskRectify()
