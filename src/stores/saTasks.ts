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
}

// 种子任务（与政府端列表同源；委托单位与评估对象取自档案基础信息真实数据，覆盖各状态）
const SEEDS: SaTaskRow[] = [
  { id: 1, unitName: '杭州市市政设施管理中心', region: '杭州市', targets: ['天目山路人行天桥', '古墩路跨线桥', '钱塘江三桥（西兴大桥）'], year: '2026', status: '编制中', orgName: '浙江省安全评估有限公司', reportUploaded: '否', remark: '含钱塘江三桥重点桥梁', creator: '陈明华', createTime: '2026-03-12 09:45:18', editorName: '郑辉' },
  { id: 2, unitName: '镇海区市政设施管理所', region: '宁波市镇海区', targets: ['甬江大桥', '招宝山隧道'], year: '2026', status: '待审核', orgName: '宁波市桥梁安全评估中心', reportUploaded: '是', remark: '', creator: '王志强', createTime: '2026-02-18 14:26:33', editorName: '黄志远', checkerName: '徐浩' },
  { id: 3, unitName: '平阳县市政管理处', region: '温州市平阳县', targets: ['昆鳌大道（火车站大道-吉祥路）改造工程', '鳌江隧道'], year: '2025', status: '审核通过', orgName: '温州诚达工程评估咨询有限公司', reportUploaded: '是', remark: '2025年度评估已备案', creator: '林芳', createTime: '2025-04-02 10:08:47', editorName: '王琼', checkerName: '李盛', auditorName: '李成达' },
  { id: 4, unitName: '杭州市市政设施管理中心', region: '杭州市', targets: ['云河隧道', '九沙大道1#人行过街地道'], year: '2026', status: '待认领', orgName: '浙江省安全评估有限公司', reportUploaded: '否', remark: '', creator: '赵国庆', createTime: '2026-05-26 16:52:09' },
  { id: 5, unitName: '义乌市市政设施管理中心', region: '金华市义乌市', targets: ['义乌江大桥', '城北路下穿隧道'], year: '2025', status: '驳回', orgName: '浙江省安全评估有限公司', reportUploaded: '是', remark: '补充隧道机电检测数据后重报', creator: '周建平', createTime: '2025-03-28 11:34:56', editorName: '郑辉', checkerName: '陈立新', auditorName: '周国安' },
  { id: 6, unitName: '定海区市政设施管理中心', region: '舟山市定海区', targets: ['昌洲大道（文化路-东皋路）改建工程', '定海东方桥'], year: '2024', status: '审核通过', orgName: '宁波市桥梁安全评估中心', reportUploaded: '是', remark: '每三年开展一次', creator: '吴丽娟', createTime: '2024-04-15 09:23:41', editorName: '钱国栋', checkerName: '徐浩', auditorName: '冯明' },
  { id: 7, unitName: '安吉县市政管理处', region: '湖州市安吉县', targets: ['递铺路（天荒坪路-玉华路）改造工程', '递铺港桥', '禹山坞隧道'], year: '2025', status: '待校核', orgName: '温州诚达工程评估咨询有限公司', reportUploaded: '否', remark: '', creator: '郑益民', createTime: '2025-11-09 15:47:22', editorName: '王琼', checkerName: '李盛' },
  { id: 8, unitName: '湖州市南太湖新区滨湖街道办事处', region: '湖州市', targets: ['宿渎港路', '大船湾路'], year: '2026', status: '待认领', orgName: '浙江省安全评估有限公司', reportUploaded: '否', remark: '街道养护设施首次纳入评估', creator: '孙晓岚', createTime: '2026-06-08 10:15:42' },
]

let seq = SEEDS.length

// localStorage 持久化（演示级：政府端发布 ↔ 角色端流转跨页面刷新仍保持；种子结构升级时自动重置）
const STORE_KEY = 'stdqs-sa-tasks-v3'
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
    /** 校对人：校对（通过→待审核并选定审核人；驳回→编制中重新编制） */
    checkTask(id: number, pass: boolean, auditorName?: string) {
      const t = this.tasks.find(x => x.id === id)
      if (!t) return
      if (pass) { t.status = '待审核'; if (auditorName) t.auditorName = auditorName }
      else { t.status = '编制中'; t.checkerName = undefined }
      persist(this.tasks)
    },
    /** 审核人：审核（通过→审核通过；驳回→编制中重新编制） */
    auditTask(id: number, pass: boolean) {
      const t = this.tasks.find(x => x.id === id)
      if (!t) return
      if (pass) { t.status = '审核通过'; t.reportUploaded = '是' }
      else { t.status = '编制中'; t.auditorName = undefined }
      persist(this.tasks)
    },
  },
})
