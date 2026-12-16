<template>
  <div class="survey-page">
    <!-- 顶部：返回 + 标题 + 操作（编辑态：暂存/保存） -->
    <div class="edit-head">
      <div class="head-left">
        <a-button @click="goBack"><ArrowLeftOutlined />返回</a-button>
        <span class="edit-title">{{ readOnly ? '评估对象基本情况表单（查看）' : '评估对象基本情况表单（编制）' }}</span>
      </div>
      <div v-if="!readOnly" class="head-actions">
        <a-button @click="saveDraft">暂存</a-button>
        <a-button type="primary" @click="saveForm">保存</a-button>
      </div>
    </div>

    <template v-if="task">
      <div class="card-block">
        <!-- 总标题（污水系统同款：居中蓝色加粗） -->
        <div class="sheet-caption">基本情况一览表</div>

        <!-- 设施管理单位 -->
        <div class="sheet-section">
          <div class="sheet-title">设施管理单位</div>
          <a-form :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }" class="survey-form">
            <a-row :gutter="24">
              <a-col :span="12"><a-form-item label="单位名称"><a-input :value="task.unitName" disabled /></a-form-item></a-col>
              <a-col :span="12">
                <a-form-item label="单位性质">
                  <a-select v-if="!readOnly" v-model:value="form.unitKind" placeholder="请选择">
                    <a-select-option v-for="k in ['事业单位', '国有企业', '政府机关', '其他']" :key="k" :value="k">{{ k }}</a-select-option>
                  </a-select>
                  <a-input v-else :value="form.unitKind" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="24"><a-form-item label="单位地址"><a-input v-if="!readOnly" v-model:value="form.address" placeholder="请输入" /><a-input v-else :value="form.address" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="法定代表人" required><a-input v-if="!readOnly" v-model:value="form.legalRep" placeholder="请输入" /><a-input v-else :value="form.legalRep" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="分管负责人" required><a-input v-if="!readOnly" v-model:value="form.chief" placeholder="请输入" /><a-input v-else :value="form.chief" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="联系电话" required><a-input v-if="!readOnly" v-model:value="form.phone" placeholder="请输入" /><a-input v-else :value="form.phone" disabled /></a-form-item></a-col>
            </a-row>
          </a-form>
        </div>

        <!-- 养护运行情况 -->
        <div class="sheet-section">
          <div class="sheet-title">养护运行情况</div>
          <a-form :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }" class="survey-form">
            <a-row :gutter="24">
              <a-col :span="12"><a-form-item label="日常养护单位"><a-input v-if="!readOnly" v-model:value="form.maintainer" placeholder="请输入" /><a-input v-else :value="form.maintainer" disabled /></a-form-item></a-col>
              <a-col :span="12">
                <a-form-item label="养护资质等级">
                  <a-select v-if="!readOnly" v-model:value="form.maintainGrade" placeholder="请选择">
                    <a-select-option v-for="k in ['甲级', '乙级', '丙级', '不分级']" :key="k" :value="k">{{ k }}</a-select-option>
                  </a-select>
                  <a-input v-else :value="form.maintainGrade" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="8"><a-form-item label="养护合同起始"><a-input v-if="!readOnly" v-model:value="form.contractStart" placeholder="如 2024-01-01" /><a-input v-else :value="form.contractStart" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="养护合同截止"><a-input v-if="!readOnly" v-model:value="form.contractEnd" placeholder="如 2026-12-31" /><a-input v-else :value="form.contractEnd" disabled /></a-form-item></a-col>
              <a-col :span="8">
                <a-form-item label="巡查频次">
                  <a-select v-if="!readOnly" v-model:value="form.patrolFreq" placeholder="请选择">
                    <a-select-option v-for="k in ['每日', '每周', '每半月', '每月', '每季度']" :key="k" :value="k">{{ k }}</a-select-option>
                  </a-select>
                  <a-input v-else :value="form.patrolFreq" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="8"><a-form-item label="巡查责任人"><a-input v-if="!readOnly" v-model:value="form.patrolLeader" placeholder="请输入" /><a-input v-else :value="form.patrolLeader" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="巡查人员数"><a-input v-if="!readOnly" v-model:value="form.patrolCount" placeholder="请输入" /><a-input v-else :value="form.patrolCount" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="巡查联系电话"><a-input v-if="!readOnly" v-model:value="form.patrolPhone" placeholder="请输入" /><a-input v-else :value="form.patrolPhone" disabled /></a-form-item></a-col>
            </a-row>
          </a-form>
        </div>

        <!-- 评估对象台账（系统带出，无需填写） -->
        <div class="sheet-section">
          <div class="sheet-title">评估对象台账<span class="sheet-title-tip">（系统自动带出，核对即可）</span></div>
          <a-table
            :data-source="targetRows"
            :columns="targetCols"
            :pagination="false"
            size="small"
            bordered
            row-key="name"
          />
        </div>

        <!-- 管理制度一览表 -->
        <div class="sheet-section">
          <div class="sheet-title">管理制度一览表<span class="sheet-title-tip">（无对应制度时可选“无”）</span></div>
          <a-table
            :data-source="form.rules"
            :columns="ruleCols"
            :pagination="false"
            size="small"
            bordered
            row-key="name"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'has'">
                <a-select v-if="!readOnly" v-model:value="record.has" size="small" style="width: 90px">
                  <a-select-option value="是">是</a-select-option>
                  <a-select-option value="无">无</a-select-option>
                </a-select>
                <span v-else>{{ record.has }}</span>
              </template>
              <template v-else-if="column.key === 'note'">
                <a-input v-if="!readOnly" v-model:value="record.note" size="small" placeholder="请输入制度文件及情况说明" />
                <span v-else>{{ record.note || '—' }}</span>
              </template>
            </template>
          </a-table>
        </div>

        <!-- 人员持证一览表 -->
        <div class="sheet-section">
          <div class="sheet-title">人员持证一览表<span class="sheet-title-tip">（无持证人员时可填“无”）</span></div>
          <a-table
            :data-source="form.certStaff"
            :columns="staffCols"
            :pagination="false"
            size="small"
            bordered
            row-key="name"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'edit'">
                <a-input v-if="!readOnly" v-model:value="record.name" size="small" placeholder="姓名" />
                <span v-else>{{ record.name || '—' }}</span>
              </template>
              <template v-else-if="column.key === 'post'">
                <a-input v-if="!readOnly" v-model:value="record.post" size="small" placeholder="岗位" />
                <span v-else>{{ record.post || '—' }}</span>
              </template>
              <template v-else-if="column.key === 'cert'">
                <a-input v-if="!readOnly" v-model:value="record.cert" size="small" placeholder="证书类型" />
                <span v-else>{{ record.cert || '—' }}</span>
              </template>
              <template v-else-if="column.key === 'valid'">
                <a-input v-if="!readOnly" v-model:value="record.valid" size="small" placeholder="证书有效期" />
                <span v-else>{{ record.valid || '—' }}</span>
              </template>
            </template>
          </a-table>
        </div>
      </div>
    </template>
    <div v-else class="slot-box"><a-empty description="任务不存在或已被作废" /></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { useSaTasksStore } from '@/stores/saTasks'

defineOptions({ name: 'EditorSurveyForm' })

const route = useRoute()
const router = useRouter()
const store = useSaTasksStore()

const taskId = Number(route.query.id || 0)
const readOnly = route.query.mode === 'view'
const task = computed(() => store.tasks.find(t => t.id === taskId))

// ===== 演示数据模板（按委托单位给逼真默认值；未覆盖单位取通用值） =====
interface SurveyDemo { unitKind: string; address: string; legalRep: string; chief: string; phone: string; maintainer: string; maintainGrade: string; contractStart: string; contractEnd: string; patrolFreq: string; patrolLeader: string; patrolCount: string; patrolPhone: string }
const DEMO_BY_UNIT: Record<string, SurveyDemo> = {
  '杭州市市政设施管理中心': { unitKind: '事业单位', address: '杭州市上城区解放东路58号', legalRep: '张建国', chief: '沈立新', phone: '0571-87045213', maintainer: '杭州路桥集团股份有限公司', maintainGrade: '甲级', contractStart: '2024-01-01', contractEnd: '2026-12-31', patrolFreq: '每日', patrolLeader: '王伟明', patrolCount: '12', patrolPhone: '0571-87045230' },
  '镇海区市政设施管理所': { unitKind: '事业单位', address: '宁波市镇海区招宝山街道城河东路181号', legalRep: '陈国平', chief: '刘志敏', phone: '0574-86275120', maintainer: '宁波市政设施养护有限公司', maintainGrade: '乙级', contractStart: '2025-01-01', contractEnd: '2027-12-31', patrolFreq: '每日', patrolLeader: '胡建军', patrolCount: '8', patrolPhone: '0574-86275126' },
  '平阳县市政管理处': { unitKind: '事业单位', address: '温州市平阳县昆阳镇人民路335号', legalRep: '林瑞华', chief: '黄益龙', phone: '0577-63120215', maintainer: '温州昌盛市政养护有限公司', maintainGrade: '丙级', contractStart: '2024-07-01', contractEnd: '2027-06-30', patrolFreq: '每周', patrolLeader: '施建清', patrolCount: '5', patrolPhone: '0577-63120218' },
  '义乌市市政设施管理中心': { unitKind: '事业单位', address: '金华市义乌市稠城街道县前街21号', legalRep: '楼伟东', chief: '龚剑峰', phone: '0579-85523167', maintainer: '义乌市市政工程有限公司', maintainGrade: '乙级', contractStart: '2023-07-01', contractEnd: '2026-06-30', patrolFreq: '每日', patrolLeader: '吴松海', patrolCount: '9', patrolPhone: '0579-85523170' },
  '定海区市政设施管理中心': { unitKind: '事业单位', address: '舟山市定海区昌国路331号', legalRep: '王世忠', chief: '李宏达', phone: '0580-2023518', maintainer: '舟山市宏远养护工程有限公司', maintainGrade: '丙级', contractStart: '2025-01-01', contractEnd: '2027-12-31', patrolFreq: '每周', patrolLeader: '陈海军', patrolCount: '6', patrolPhone: '0580-2023521' },
  '安吉县市政管理处': { unitKind: '事业单位', address: '湖州市安吉县递铺街道天荒坪路96号', legalRep: '郑成林', chief: '吴晓明', phone: '0572-5123326', maintainer: '浙江安吉城市建设养护有限公司', maintainGrade: '乙级', contractStart: '2024-01-01', contractEnd: '2026-12-31', patrolFreq: '每日', patrolLeader: '俞建平', patrolCount: '7', patrolPhone: '0572-5123330' },
  '湖州市南太湖新区滨湖街道办事处': { unitKind: '政府机关', address: '湖州市南太湖新区滨湖街道银山一路1号', legalRep: '孙国庆', chief: '杨建芳', phone: '0572-2596612', maintainer: '湖州南太湖市政养护有限公司', maintainGrade: '不分级', contractStart: '2025-07-01', contractEnd: '2028-06-30', patrolFreq: '每周', patrolLeader: '费建强', patrolCount: '4', patrolPhone: '0572-2596615' },
  // 任务12/13/14 委托单位（编制人端/政府端详情页基本情况表单演示数据）
  '嘉兴市市政设施管理中心': { unitKind: '事业单位', address: '嘉兴市南湖区广场路1号', legalRep: '宋国强', chief: '徐建明', phone: '0573-82512345', maintainer: '嘉兴市市政工程有限公司', maintainGrade: '乙级', contractStart: '2024-01-01', contractEnd: '2026-12-31', patrolFreq: '每日', patrolLeader: '高伟民', patrolCount: '10', patrolPhone: '0573-82512350' },
  '温州市市政设施管理中心': { unitKind: '事业单位', address: '温州市鹿城区绣山路56号', legalRep: '潘志平', chief: '郑建敏', phone: '0577-88963315', maintainer: '温州市市政工程建设有限公司', maintainGrade: '乙级', contractStart: '2025-01-01', contractEnd: '2027-12-31', patrolFreq: '每日', patrolLeader: '林朝阳', patrolCount: '14', patrolPhone: '0577-88963319' },
  '余杭区市政设施管理中心': { unitKind: '事业单位', address: '杭州市余杭区临平街道人民大道505号', legalRep: '徐一平', chief: '王建强', phone: '0571-86220001', maintainer: '杭州市余杭市政养护有限公司', maintainGrade: '甲级', contractStart: '2024-07-01', contractEnd: '2027-06-30', patrolFreq: '每日', patrolLeader: '马国强', patrolCount: '11', patrolPhone: '0571-86220003' },
}
// 设施台账演示数据（建成年份/技术状况等级，道路 A~D 级、桥梁 Ⅰ~Ⅴ 类、隧道 1~4 类口径）
const FACILITY_INFO: Record<string, { year: string; grade: string }> = {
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
  // 任务12（嘉兴南湖）
  '中环南路': { year: '2018', grade: 'A级' },
  '中环南路人行天桥': { year: '2013', grade: 'Ⅱ类' },
  '勤俭大桥': { year: '2001', grade: 'Ⅱ类' },
  '南湖大道下穿通道': { year: '2016', grade: '2类' },
  // 任务13（温州鹿城）
  '锦绣路': { year: '2017', grade: 'B级' },
  '瓯江大桥': { year: '1997', grade: 'Ⅲ类' },
  '府东路隧道': { year: '2015', grade: '2类' },
  '车站大道人行过街地道': { year: '2019', grade: '2类' },
  // 任务14（杭州余杭）
  '迎宾大道': { year: '2016', grade: 'A级' },
  '世纪大道人行天桥': { year: '2012', grade: 'Ⅱ类' },
  '临平山隧道': { year: '2014', grade: '2类' },
  '临平大桥': { year: '1999', grade: 'Ⅱ类' },
}

function defaultForm() {
  const demo = DEMO_BY_UNIT[task.value?.unitName || ''] || { unitKind: '事业单位', address: '', legalRep: '', chief: '', phone: '', maintainer: '', maintainGrade: '乙级', contractStart: '', contractEnd: '', patrolFreq: '每日', patrolLeader: '', patrolCount: '', patrolPhone: '' }
  return {
    ...demo,
    // 管理制度一览（默认值：主要制度已建立）
    rules: [
      { name: '养护管理制度', has: '是', note: '《城市道路桥梁养护管理制度》（2024年修订）' },
      { name: '巡查检查制度', has: '是', note: '设施日常巡查与定期检查制度' },
      { name: '定期检测评估制度', has: '是', note: '委托第三方开展定期检测' },
      { name: '应急管理制度', has: '是', note: '含防汛防台及突发事故应急预案' },
      { name: '技术档案管理制度', has: '无', note: '' },
    ],
    // 人员持证一览（默认演示 3 人）
    certStaff: [
      { name: '王建国', post: '巡查班组长', cert: '市政设施巡查员证', valid: '2027-06-30' },
      { name: '李秀英', post: '桥隧养护工', cert: '桥隧养护作业证书', valid: '2026-12-31' },
      { name: '陈志强', post: '机电养护工', cert: '低压电工作业证', valid: '2027-03-15' },
    ],
  }
}

// localStorage 持久化（编制/暂存后查看可回显）
const STORE_KEY = computed(() => `stdqs-sa-survey-${taskId}`)
function loadPersisted(): ReturnType<typeof defaultForm> | null {
  try {
    const raw = window.localStorage.getItem(STORE_KEY.value)
    if (!raw) return null
    const obj = JSON.parse(raw)
    return obj && obj.rules && obj.certStaff ? obj : null
  } catch { return null }
}
const form = ref<ReturnType<typeof defaultForm>>(loadPersisted() || defaultForm())

// ===== 评估对象台账（系统带出） =====
const TYPE_OF: Record<string, string> = { 道路: '城市道路', 桥梁: '城市桥梁', 天桥: '人行天桥', 隧道: '城市隧道', 地道: '人行地道' }
// 与编制/校对端同口径（下穿通道→人行地道；「下穿隧道」归城市隧道，与档案类型一致）
function typeOf(name: string): string {
  if (name.includes('地道') || name.includes('下穿通道')) return TYPE_OF.地道
  if (name.includes('天桥')) return TYPE_OF.天桥
  if (name.includes('隧道')) return TYPE_OF.隧道
  if (name.includes('桥')) return TYPE_OF.桥梁
  return TYPE_OF.道路
}
const targetCols = [
  { title: '设施类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '设施名称', dataIndex: 'name', key: 'name' },
  { title: '建成年份', dataIndex: 'year', key: 'year', width: 100 },
  { title: '技术状况等级', dataIndex: 'grade', key: 'grade', width: 120 },
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 150 },
]
// 台账兜底：未登记台账的设施按名称哈希确定性生成（同一设施刷新不变；等级口径：道路 A~D 级、桥梁/天桥 Ⅰ~Ⅳ 类、隧道/地道 1~4 类）
function facilityInfoOf(name: string): { year: string; grade: string } {
  const hit = FACILITY_INFO[name]
  if (hit) return hit
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const year = String(1995 + (h % 28))
  const type = typeOf(name)
  const grade = type === '城市道路'
    ? 'ABCD'.charAt(h % 4) + '级'
    : type === '城市隧道' || type === '人行地道'
      ? String(1 + (h % 4)) + '类'
      : ['Ⅰ类', 'Ⅱ类', 'Ⅲ类', 'Ⅳ类'][h % 4]
  return { year, grade }
}
const targetRows = computed(() => (task.value?.targets || []).map(name => ({
  type: typeOf(name),
  name,
  ...facilityInfoOf(name),
  remark: name.includes('三桥') ? '重点桥梁' : '—',
})))

const ruleCols = [
  { title: '管理制度名称', dataIndex: 'name', key: 'name', width: 180 },
  { title: '是否建立', key: 'has', width: 110 },
  { title: '制度文件及情况说明', key: 'note' },
]
const staffCols = [
  { title: '姓名', key: 'edit', width: 120 },
  { title: '岗位', key: 'post', width: 140 },
  { title: '证书类型', key: 'cert' },
  { title: '证书有效期', key: 'valid', width: 130 },
]

// ===== 暂存 / 保存（演示级：localStorage 持久化，编制端与查看端共通） =====
function persist(data: typeof form.value) {
  try { window.localStorage.setItem(STORE_KEY.value, JSON.stringify(data)) } catch { /* 忽略 */ }
}
function saveDraft() {
  persist(form.value)
  message.success({ content: '基本情况表单已暂存，可稍后继续编制。', class: 'sa-hint-toast' })
}
function saveForm() {
  const f = form.value
  const missing: string[] = []
  if (!f.legalRep) missing.push('法定代表人')
  if (!f.chief) missing.push('分管负责人')
  if (!f.phone) missing.push('联系电话')
  if (missing.length) { message.warning({ content: `请填写${missing.join('、')}！`, class: 'sa-hint-toast' }); return }
  persist(form.value)
  message.success({ content: '基本情况表单已保存，可在材料信息中点击表单名称查看。', class: 'sa-hint-toast' })
}

function goBack() {
  // 政府端任务详情链路（/sa-auth-task-survey）：返回政府端任务详情页
  if (route.path === '/sa-auth-task-survey') {
    const backMode = (route.query.back as string) || (readOnly ? 'view' : 'edit')
    router.push(`/sa-auth-task-detail?id=${taskId}&mode=${backMode}`)
    return
  }
  // 政府端记录详情链路（/sa-record-survey）：返回政府端详情页，保持政府端上下文
  if (route.path === '/sa-record-survey') {
    const backMode = (route.query.back as string) || (readOnly ? 'view' : 'edit')
    router.push(`/sa-record-detail?id=${taskId}&mode=${backMode}`)
    return
  }
  // 返回保持当前角色端与详情原始模式（编制人走 result/edit，其余角色端走 result/view，避免身份漂移）
  const role = route.meta.saRole
  const root = role === 'checker' ? '/sa-checker' : role === 'auditor' ? '/sa-auditor' : role === 'maintainer' ? '/sa-maintainer' : role === 'org' ? '/sa-org' : role === 'leader' ? '/sa-leader' : '/sa-editor'
  const detailPath = role === 'editor' ? 'result/edit' : 'result/view'
  const backMode = (route.query.back as string) || (readOnly ? 'view' : 'edit')
  router.push(`${root}/${detailPath}?id=${taskId}&mode=${backMode}`)
}
</script>

<style scoped lang="scss">
.survey-page { background: #fff; border-radius: 8px; padding: 20px 24px; }
.edit-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid #f0f0f0;
  .head-left { display: flex; align-items: center; gap: 12px; }
  .edit-title { font-size: 16px; font-weight: 600; color: rgba(0, 0, 0, 0.85); } }
// 污水系统同款：居中蓝色加粗总标题
.sheet-caption { text-align: center; font-size: 17px; font-weight: 600; color: #1677ff; margin-bottom: 18px; letter-spacing: 1px; }
.sheet-section { margin-bottom: 22px; }
.sheet-title { text-align: center; font-size: 14.5px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 14px;
  .sheet-title-tip { font-size: 12.5px; font-weight: 400; color: #999; margin-left: 6px; } }
.slot-box { padding: 48px 0; }
.survey-form :deep(.ant-form-item-label > label) { font-size: 13.5px; }
</style>

<style lang="scss">
/* 本页专属 toast 提示样式（与编制页一致） */
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
</style>
