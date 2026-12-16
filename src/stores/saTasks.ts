// ============================================================
// 安全评估任务共享 store（政府端发布 ↔ 安评角色端认领/编制/校核/审核 全链路联动）
// 种子与政府端「安全评估任务」列表同源；状态机：
//   待认领 →（编制人认领）编制中 →（提交校对，选校对人）待校核
//   →（校对通过，选审核人）待审核 →（审核通过）审核通过
//   校对驳回 / 审核驳回 → 退回编制中（重新编制）
// ============================================================
import { defineStore } from 'pinia'

export interface SaTaskRow {
  id: number
  unitName: string        // 委托单位（档案设施管理单位）
  region?: string         // 所属地区（委托单位所在区县，新增时从档案推导）
  targets: string[]       // 评估对象（设施名称）
  year: string            // 安全评估年份
  status: string          // 待认领 / 编制中 / 待校核 / 待审核 / 审核通过 / 驳回
  orgName: string         // 安评机构名称
  reportUploaded: '是' | '否'
  remark: string
  creator: string         // 发起人（政府端）
  createTime: string      // 发起时间
  // 角色端流转字段
  editorName?: string     // 报告编制人（认领人/重新编制）
  checkerName?: string    // 报告校核人（提交校对时选定）
  auditorName?: string    // 报告审核人（校对通过时选定）
  leaderName?: string     // 项目负责人（编制基础信息）
  evalStart?: string      // 评估期限起（近 3 年运行数据口径）
  evalEnd?: string        // 评估期限止
  materialsDone?: boolean // 材料信息已完成
  sheetsDone?: boolean    // 编制信息已完成
  // 审核进度信息（提交校核后逐环节回填，编制页「审核信息」模块展示）
  submitTime?: string     // 送审时间（提交校对时记录）
  checkTime?: string      // 校对时间
  checkResult?: string    // 校对结果（通过/驳回）
  checkOpinion?: string   // 校对意见（驳回时记录，编制端审核信息节点展示）
  auditOpinion?: string   // 审核意见（驳回时记录，编制端审核信息节点展示）
  auditTime?: string      // 审核时间
  auditResult?: string    // 审核结果（通过/驳回）
}

// ============================================================
// 演示数据：评估对象（按任务分列，五类设施全覆盖：城市道路/城市桥梁/人行天桥/城市隧道/人行地道；
// 名称按各地真实路名/水系风格编制，数量梯度 28/45/68/103 座便于演示讲解）
// ============================================================
const TASK1_TARGETS: string[] = [
  // 城市道路 6
  '环城北路', '艮山西路', '秋涛路', '绍兴路', '东新路', '湖墅南路',
  // 城市桥梁 10
  '古墩路跨线桥', '钱塘江三桥（西兴大桥）', '拱墅大桥', '德胜桥', '大关桥', '潮王桥', '复兴大桥（钱塘江四桥）', '彭埠大桥', '艮山门大桥', '留石高架桥',
  // 人行天桥 5
  '天目山路人行天桥', '庆春路人行天桥', '文晖路人行天桥', '武林门人行天桥', '延安北路人行天桥',
  // 城市隧道 4
  '万松岭隧道', '紫金港隧道', '之江隧道', '半山隧道',
  // 人行地道 3
  '环城北路人行过街地道', '秋涛路人行过街地道', '东新路人行过街地道',
]
const TASK4_TARGETS: string[] = [
  // 城市道路 8
  '莫干山路', '教工路', '文一路', '文三路', '机场路', '华丰路', '建国北路', '余杭塘路',
  // 城市桥梁 14
  '卖鱼桥', '宝善桥', '菜市桥', '仙林桥', '朝晖桥', '中河立交桥', '上塘高架桥', '秋石高架桥', '清泰立交桥', '望江路立交桥', '南星桥', '海月桥', '水澄桥', '化仙桥',
  // 人行天桥 8
  '天目山路古翠路口人行天桥', '文二路人行天桥', '学院路人行天桥', '体育场路人行天桥', '凤起路人行天桥', '环城西路人行天桥', '曙光路人行天桥', '凯旋路人行天桥',
  // 城市隧道 9
  '云河隧道', '玉皇山隧道', '凤凰山隧道', '庆春路过江隧道', '古翠路隧道', '玉古路隧道', '沈半路隧道', '留下隧道', '小和山隧道',
  // 人行地道 6
  '九沙大道1#人行过街地道', '九沙大道2#人行过街地道', '莫干山路人行过街地道', '体育场路人行过街地道', '凤起路人行过街地道', '文三路人行过街地道',
]
const TASK5_TARGETS: string[] = [
  // 城市道路 12
  '稠州路', '宾王路', '江滨路', '经发大道', '机场路', '雪峰路', '宗泽路', '丹溪路', '香山路', '西城路', '诚信大道', '福田路',
  // 城市桥梁 20
  '义乌江大桥', '宗泽大桥', '宾王大桥', '丹溪大桥', '诚信大桥', '雪峰大桥', '城北大桥', '江东大桥', '南山大桥', '经发大桥', '商苑桥', '月坞桥', '塔下桥', '青口桥', '徐村桥', '何宅桥', '下埠桥', '义驾山桥', '东畈桥', '后宅大桥',
  // 人行天桥 12
  '稠州路人行天桥', '宾王路人行天桥', '江滨路人行天桥', '经发大道人行天桥', '丹溪路人行天桥', '雪峰路人行天桥', '宗泽路人行天桥', '香山路人行天桥', '西城路人行天桥', '诚信大道人行天桥', '福田路人行天桥', '机场路人行天桥',
  // 城市隧道 12
  '城北路下穿隧道', '机场路隧道', '西城路隧道', '南山隧道', '鸡鸣山隧道', '楼店隧道', '义亭隧道', '上溪隧道', '佛堂隧道', '赤岸隧道', '苏溪隧道', '大陈隧道',
  // 人行地道 12
  '城中路人行过街地道', '篁园路人行过街地道', '工人西路人行过街地道', '化工路人行过街地道', '长春路人行过街地道', '车站路人行过街地道', '西城路人行过街地道', '江东中路人行过街地道', '香山路人行过街地道', '丹溪路人行过街地道', '商城大道人行过街地道', '机场路人行过街地道',
]
const TASK8_TARGETS: string[] = [
  // 城市道路 20
  '宿渎港路', '大船湾路', '太湖路', '弁山大道', '湖州大道', '湖织路', '二环东路', '三环北路', '仁皇山路', '青铜路', '红旗路', '劳动路', '外庄路', '杨家埠路', '滨湖大道', '长东一路', '长东二路', '迎宾大道', '震洲路', '港湖路',
  // 城市桥梁 30
  '太湖大桥', '龙溪大桥', '弁山桥', '仁皇桥', '滨湖大桥', '长东大桥', '迎宾大桥', '大钱港桥', '大钱大桥', '幻溇桥', '罗溇桥', '濮溇桥', '汤溇桥', '谢溇桥', '杨渎桥', '沈溇桥', '张港桥', '诸溇桥', '许溇桥', '杨家埠大桥', '塘口大桥', '妙西桥', '石泉桥', '塘甸桥', '黄龙洞桥', '西塞山大桥', '康山大桥', '外庄大桥', '太湖路大桥', '三环北路大桥',
  // 人行天桥 18
  '太湖路人行天桥', '湖州大道人行天桥', '弁山大道人行天桥', '二环东路人行天桥', '三环北路人行天桥', '仁皇山路人行天桥', '青铜路人行天桥', '红旗路人行天桥', '劳动路人行天桥', '滨湖大道人行天桥', '长东一路人行天桥', '长东二路人行天桥', '迎宾大道人行天桥', '震洲路人行天桥', '港湖路人行天桥', '外庄路人行天桥', '杨家埠路人行天桥', '宿渎港路人行天桥',
  // 城市隧道 20
  '仁皇山隧道', '弁山隧道', '康山隧道', '西塞山隧道', '道场山隧道', '毗山隧道', '岘山隧道', '黄龙山隧道', '太湖路隧道', '湖州大道隧道', '滨湖大道隧道', '弁山大道隧道', '二环东路隧道', '三环北路隧道', '长东隧道', '迎宾大道隧道', '港湖路隧道', '仁皇山路隧道', '青铜路隧道', '震洲路隧道',
  // 人行地道 15
  '太湖路人行过街地道', '湖州大道人行过街地道', '弁山大道人行过街地道', '仁皇山路人行过街地道', '青铜路人行过街地道', '红旗路人行过街地道', '劳动路人行过街地道', '滨湖大道人行过街地道', '长东一路人行过街地道', '长东二路人行过街地道', '迎宾大道人行过街地道', '震洲路人行过街地道', '二环东路人行过街地道', '三环北路人行过街地道', '港湖路人行过街地道',
]

// 种子任务（与政府端列表同源；委托单位与评估对象取自档案基础信息真实数据，覆盖各状态）
const SEEDS: SaTaskRow[] = [
  { id: 1, unitName: '杭州市市政设施管理中心', region: '杭州市', targets: TASK1_TARGETS, year: '2026', status: '编制中', orgName: '浙江省安全评估有限公司', reportUploaded: '否', remark: '含钱塘江三桥重点桥梁', creator: '陈明华', createTime: '2026-03-12 09:45:18', editorName: '郑辉' },
  { id: 2, unitName: '镇海区市政设施管理所', region: '宁波市镇海区', targets: ['甬江大桥', '招宝山隧道'], year: '2026', status: '待审核', orgName: '宁波市桥梁安全评估中心', reportUploaded: '是', remark: '', creator: '王志强', createTime: '2026-02-18 14:26:33', editorName: '黄志远', leaderName: '冯明', evalStart: '2026-02-20', evalEnd: '2026-03-04', checkerName: '徐浩', submitTime: '2026-03-05 14:20:11', checkTime: '2026-03-08 09:15:42', checkResult: '通过' },
  { id: 3, unitName: '平阳县市政管理处', region: '温州市平阳县', targets: ['昆鳌大道（火车站大道-吉祥路）改造工程', '鳌江隧道'], year: '2025', status: '审核通过', orgName: '温州诚达工程评估咨询有限公司', reportUploaded: '是', remark: '2025年度评估已备案', creator: '林芳', createTime: '2025-04-02 10:08:47', editorName: '王琼', leaderName: '郑云鹤', evalStart: '2025-04-07', evalEnd: '2025-05-06', checkerName: '李盛', auditorName: '李成达', submitTime: '2025-05-10 10:30:00', checkTime: '2025-05-13 15:12:08', checkResult: '通过', auditTime: '2025-05-16 09:40:23', auditResult: '通过' },
  { id: 4, unitName: '杭州市市政设施管理中心', region: '杭州市', targets: TASK4_TARGETS, year: '2026', status: '待认领', orgName: '浙江省安全评估有限公司', reportUploaded: '否', remark: '', creator: '赵国庆', createTime: '2026-05-26 16:52:09' },
  { id: 5, unitName: '义乌市市政设施管理中心', region: '金华市义乌市', targets: TASK5_TARGETS, year: '2025', status: '驳回', orgName: '浙江省安全评估有限公司', reportUploaded: '是', remark: '补充隧道机电检测数据后重报', creator: '周建平', createTime: '2025-03-28 11:34:56', editorName: '郑辉', leaderName: '吴刚', evalStart: '2024-12-16', evalEnd: '2025-03-24', checkerName: '陈立新', auditorName: '周国安', submitTime: '2025-03-30 15:20:08', checkTime: '2025-04-01 10:05:33', checkResult: '通过', auditTime: '2025-04-02 09:18:25', auditResult: '驳回' },
  { id: 6, unitName: '定海区市政设施管理中心', region: '舟山市定海区', targets: ['昌洲大道（文化路-东皋路）改建工程', '定海东方桥'], year: '2024', status: '审核通过', orgName: '宁波市桥梁安全评估中心', reportUploaded: '是', remark: '每三年开展一次', creator: '吴丽娟', createTime: '2024-04-15 09:23:41', editorName: '钱国栋', leaderName: '钱国栋', evalStart: '2024-04-18', evalEnd: '2024-05-09', checkerName: '徐浩', auditorName: '冯明', submitTime: '2024-05-12 10:18:36', checkTime: '2024-05-15 14:22:41', checkResult: '通过', auditTime: '2024-05-20 09:36:12', auditResult: '通过' },
  { id: 7, unitName: '安吉县市政管理处', region: '湖州市安吉县', targets: ['递铺路（天荒坪路-玉华路）改造工程', '递铺港桥', '禹山坞隧道'], year: '2025', status: '待校核', orgName: '温州诚达工程评估咨询有限公司', reportUploaded: '否', remark: '', creator: '郑益民', createTime: '2025-11-09 15:47:22', editorName: '王琼', leaderName: '梁伟业', evalStart: '2025-11-10', evalEnd: '2025-11-14', checkerName: '李盛', submitTime: '2025-11-15 10:02:36' },
  { id: 8, unitName: '湖州市南太湖新区滨湖街道办事处', region: '湖州市', targets: TASK8_TARGETS, year: '2026', status: '待认领', orgName: '浙江省安全评估有限公司', reportUploaded: '否', remark: '街道养护设施首次纳入评估', creator: '孙晓岚', createTime: '2026-06-08 10:15:42' },
  // 编制人端演示：覆盖送审后各状态（待校核/待审核/审核通过），编制内容种子见 EditorResultEdit.vue
  { id: 12, unitName: '嘉兴市市政设施管理中心', region: '嘉兴市南湖区', targets: ['中环南路', '中环南路人行天桥', '勤俭大桥', '南湖大道下穿通道'], year: '2026', status: '待校核', orgName: '浙江省安全评估有限公司', reportUploaded: '否', remark: '', creator: '孙晓岚', createTime: '2026-11-20 10:30:15', editorName: '郑辉', leaderName: '吴刚', evalStart: '2026-09-01', evalEnd: '2026-11-25', checkerName: '陈立新', submitTime: '2026-12-10 16:42:38' },
  { id: 13, unitName: '温州市市政设施管理中心', region: '温州市鹿城区', targets: ['锦绣路', '瓯江大桥', '府东路隧道', '车站大道人行过街地道'], year: '2026', status: '待审核', orgName: '浙江省安全评估有限公司', reportUploaded: '否', remark: '', creator: '赵国庆', createTime: '2026-10-15 09:18:52', editorName: '郑辉', leaderName: '周国安', evalStart: '2026-08-01', evalEnd: '2026-11-10', checkerName: '陈立新', auditorName: '周国安', submitTime: '2026-11-20 15:06:24', checkTime: '2026-11-25 10:33:47', checkResult: '通过' },
  { id: 14, unitName: '余杭区市政设施管理中心', region: '杭州市余杭区', targets: ['迎宾大道', '世纪大道人行天桥', '临平山隧道', '临平大桥'], year: '2026', status: '审核通过', orgName: '浙江省安全评估有限公司', reportUploaded: '是', remark: '2026年度评估已备案', creator: '林芳', createTime: '2026-05-12 14:25:30', editorName: '郑辉', leaderName: '吴刚', evalStart: '2026-03-01', evalEnd: '2026-06-10', checkerName: '陈立新', auditorName: '吴刚', submitTime: '2026-06-15 11:20:08', checkTime: '2026-06-20 09:45:12', checkResult: '通过', auditTime: '2026-06-28 15:30:44', auditResult: '通过' },
]

let seq = SEEDS.length

// localStorage 持久化（演示级：政府端发布 ↔ 角色端流转跨页面刷新仍保持；种子结构升级时自动重置）
// v7：任务种子补齐项目负责人/评估期限（id 2/3/5/6/7），旧版本地数据自动重置为新口径
const STORE_KEY = 'stdqs-sa-tasks-v7'
function loadPersisted(): SaTaskRow[] | null {
  try {
    const raw = window.localStorage.getItem(STORE_KEY)
    if (!raw) return null
    const arr = JSON.parse(raw)
    return Array.isArray(arr) && arr.length ? (arr as SaTaskRow[]) : null
  } catch { return null }
}
function persist(tasks: SaTaskRow[]) {
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(tasks)) } catch { /* 忽略配额/隐私模式 */ }
}

// pinia defineStore：全局单例，政府端发布 ↔ 编制/校核/审核角色端流转实时联动
export const useSaTasksStore = defineStore('saTasks', {
  state: () => ({
    tasks: (loadPersisted() || SEEDS.map(t => ({ ...t }))) as SaTaskRow[],
  }),
  actions: {
    /** 恢复种子（演示重置入口） */
    reset() {
      this.tasks = SEEDS.map(t => ({ ...t }))
      persist(this.tasks)
    },
    /** 政府端：新增安评授权任务 */
    addTask(payload: Omit<SaTaskRow, 'id'>) {
      this.tasks.push({ id: ++seq, ...payload })
      persist(this.tasks)
    },
    /** 政府端：作废（仅待认领） */
    voidTask(id: number) {
      this.tasks = this.tasks.filter(t => t.id !== id)
      persist(this.tasks)
    },
    /** 编制人：认领（待认领 → 编制中） */
    claimTask(id: number, editorName: string) {
      const t = this.tasks.find(x => x.id === id)
      if (t && t.status === '待认领') { t.status = '编制中'; t.editorName = editorName }
      persist(this.tasks)
    },
    /** 编制人：提交校对（编制中/驳回 → 待校核），完成编制时选定校核人 */
    submitCheck(id: number, patch: Partial<SaTaskRow>) {
      const t = this.tasks.find(x => x.id === id)
      if (t && (t.status === '编制中' || t.status === '驳回')) {
        Object.assign(t, patch)
        t.status = '待校核'
      }
      persist(this.tasks)
    },
    /** 编制人：暂存基础信息（状态不变） */
    saveDraft(id: number, patch: Partial<SaTaskRow>) {
      const t = this.tasks.find(x => x.id === id)
      if (t) Object.assign(t, patch)
      persist(this.tasks)
    },
    /** 校对人：校对（通过→待审核并选定审核人；驳回→驳回退回编制人重新编制，校对记录与意见保留展示） */
    checkTask(id: number, o: { pass: boolean; auditorName?: string; opinion?: string; time: string }) {
      const t = this.tasks.find(x => x.id === id)
      if (!t) return
      t.checkTime = o.time
      t.checkResult = o.pass ? '通过' : '驳回'
      if (o.pass) {
        t.status = '待审核'
        if (o.auditorName) t.auditorName = o.auditorName
        t.checkOpinion = undefined
      } else {
        t.status = '驳回'
        t.auditorName = undefined
        t.checkOpinion = o.opinion || ''
      }
      persist(this.tasks)
    },
    /** 审核人：审核（通过→审核通过并标记报告已上传；驳回→驳回退回编制人重新编制，审核意见保留展示） */
    auditTask(id: number, o: { pass: boolean; opinion?: string; time: string }) {
      const t = this.tasks.find(x => x.id === id)
      if (!t) return
      t.auditTime = o.time
      t.auditResult = o.pass ? '通过' : '驳回'
      if (o.pass) {
        t.status = '审核通过'
        t.reportUploaded = '是'
        t.auditOpinion = undefined
      } else {
        t.status = '驳回'
        t.auditOpinion = o.opinion || ''
      }
      persist(this.tasks)
    },
  },
})
