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
      <!-- ============ （一）设施基本情况 ============ -->
      <div class="card-block">
        <div class="chap-title">（一）设施基本情况</div>

        <!-- 评估对象基本情况一览表 -->
        <div class="sheet-section">
          <div class="sheet-title">评估对象基本情况一览表<span class="sheet-title-tip">（数量默认按台账统计，可核对修正；道路按等级汇总里程）</span></div>
          <a-table :data-source="statRows" :columns="statCols" :pagination="false" size="small" bordered row-key="key">
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'idx'">{{ record.idx }}</template>
              <template v-else-if="column.key === 'cat'"><span :class="{ 'cat-sub': record.idx.includes('.') }">{{ record.idx.includes('.') ? '　' : '' }}{{ record.cat }}</span></template>
              <template v-else-if="column.key === 'num'">
                <a-input v-if="!readOnly" v-model:value="state.stats[record.key]" size="small" style="width: 110px" :addon-after="record.unit" />
                <span v-else>{{ state.stats[record.key] || '—' }}{{ record.unit }}</span>
              </template>
              <template v-else-if="column.key === 'unit'">{{ record.unit }}</template>
              <template v-else-if="column.key === 'note'">{{ record.note || '—' }}</template>
              <template v-else-if="column.key === 'op'">
                <a v-if="!readOnly" class="row-op-link" @click="resetStatRow(record)">恢复默认</a>
                <span v-else>—</span>
              </template>
            </template>
          </a-table>
        </div>

        <!-- 设施检测基本情况一览表 -->
        <div class="sheet-section">
          <div class="sheet-title">设施检测基本情况一览表<span class="sheet-title-tip">（预填档案检测记录，可增删改）</span></div>
          <a-table :data-source="state.detects" :columns="detectCols" :pagination="false" size="small" bordered row-key="id">
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'idx'">{{ index + 1 }}</template>
              <template v-else-if="column.key === 'unit'"><a-input v-if="!readOnly" v-model:value="record.unit" size="small" placeholder="设施单元" /><span v-else>{{ record.unit || '—' }}</span></template>
              <template v-else-if="column.key === 'type'"><a-input v-if="!readOnly" v-model:value="record.type" size="small" placeholder="检测类型" /><span v-else>{{ record.type || '—' }}</span></template>
              <template v-else-if="column.key === 'reportNo'"><a-input v-if="!readOnly" v-model:value="record.reportNo" size="small" placeholder="检测报告编号" /><span v-else>{{ record.reportNo || '—' }}</span></template>
              <template v-else-if="column.key === 'conclusion'"><a-input v-if="!readOnly" v-model:value="record.conclusion" size="small" placeholder="检测结论" /><span v-else>{{ record.conclusion || '—' }}</span></template>
              <template v-else-if="column.key === 'agency'"><a-input v-if="!readOnly" v-model:value="record.agency" size="small" placeholder="检测单位" /><span v-else>{{ record.agency || '—' }}</span></template>
              <template v-else-if="column.key === 'date'"><a-input v-if="!readOnly" v-model:value="record.date" size="small" placeholder="检测日期" /><span v-else>{{ record.date || '—' }}</span></template>
              <template v-else-if="column.key === 'op'">
                <template v-if="!readOnly"><a class="row-op-link" @click="addDetectRow">添加一项</a><a class="row-op-link row-op-del" @click="removeDetectRow(record)">删除</a></template>
                <span v-else>—</span>
              </template>
            </template>
          </a-table>
        </div>
      </div>

      <!-- ============ （二）养护企业基本情况 ============ -->
      <div class="card-block">
        <div class="chap-title">（二）养护企业基本情况</div>

        <!-- 企业基本情况表 -->
        <div class="sheet-section">
          <div class="sheet-title">企业基本情况表</div>
          <a-form :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }" class="survey-form">
            <a-row :gutter="24">
              <a-col :span="12"><a-form-item label="企业名称" required><a-input v-if="!readOnly" v-model:value="state.enterprise.name" placeholder="请输入" /><a-input v-else :value="state.enterprise.name" disabled /></a-form-item></a-col>
              <a-col :span="12"><a-form-item label="统一社会信用代码"><a-input v-if="!readOnly" v-model:value="state.enterprise.credit" placeholder="请输入" /><a-input v-else :value="state.enterprise.credit" disabled /></a-form-item></a-col>
              <a-col :span="12"><a-form-item label="类型"><a-input v-if="!readOnly" v-model:value="state.enterprise.kind" placeholder="如 有限责任公司" /><a-input v-else :value="state.enterprise.kind" disabled /></a-form-item></a-col>
              <a-col :span="12"><a-form-item label="住所"><a-input v-if="!readOnly" v-model:value="state.enterprise.address" placeholder="请输入" /><a-input v-else :value="state.enterprise.address" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="法定代表人" required><a-input v-if="!readOnly" v-model:value="state.enterprise.legal" placeholder="请输入" /><a-input v-else :value="state.enterprise.legal" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="主要负责人" required><a-input v-if="!readOnly" v-model:value="state.enterprise.chief" placeholder="请输入" /><a-input v-else :value="state.enterprise.chief" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="联系电话" required><a-input v-if="!readOnly" v-model:value="state.enterprise.phone" placeholder="请输入" /><a-input v-else :value="state.enterprise.phone" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="成立日期"><a-input v-if="!readOnly" v-model:value="state.enterprise.founded" placeholder="如 1998" /><a-input v-else :value="state.enterprise.founded" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="员工人数"><a-input v-if="!readOnly" v-model:value="state.enterprise.staff" placeholder="如 120" /><a-input v-else :value="state.enterprise.staff" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="营业期限"><a-input v-if="!readOnly" v-model:value="state.enterprise.term" placeholder="如 长期" /><a-input v-else :value="state.enterprise.term" disabled /></a-form-item></a-col>
              <a-col :span="8"><a-form-item label="注册资本"><a-input v-if="!readOnly" v-model:value="state.enterprise.capital" placeholder="如 2000万元" /><a-input v-else :value="state.enterprise.capital" disabled /></a-form-item></a-col>
              <a-col :span="16"><a-form-item label="登记机关"><a-input v-if="!readOnly" v-model:value="state.enterprise.registry" placeholder="请输入" /><a-input v-else :value="state.enterprise.registry" disabled /></a-form-item></a-col>
              <a-col :span="24">
                <a-form-item label="运维范围">
                  <a-checkbox-group v-if="!readOnly" v-model:value="state.enterprise.scope" :options="['城市道路', '城市桥梁', '城市隧道']" />
                  <span v-else>{{ (state.enterprise.scope || []).join('/') || '—' }}</span>
                </a-form-item>
              </a-col>
            </a-row>
          </a-form>
        </div>

        <!-- 安全生产规章制度及操作规程表 -->
        <div class="sheet-section">
          <div class="sheet-title">安全生产规章制度及操作规程表</div>
          <div class="rule-block">
            <div class="rule-block-title">安全管理制度<span v-if="!readOnly" class="rule-add"><a class="row-op-link" @click="addRuleRow('management')">+ 添加制度</a></span></div>
            <a-table :data-source="state.management" :columns="ruleCols" :pagination="false" size="small" bordered row-key="id">
              <template #bodyCell="{ column, record, index }">
                <template v-if="column.key === 'idx'">{{ index + 1 }}</template>
                <template v-else-if="column.key === 'name'"><a-input v-if="!readOnly" v-model:value="record.name" size="small" placeholder="制度名称" /><span v-else>{{ record.name || '—' }}</span></template>
                <template v-else-if="column.key === 'op'">
                  <a v-if="!readOnly" class="row-op-link row-op-del" @click="removeRuleRow('management', record)">删除</a>
                  <span v-else>—</span>
                </template>
              </template>
            </a-table>
          </div>
          <div class="rule-block">
            <div class="rule-block-title">安全操作规程<span v-if="!readOnly" class="rule-add"><a class="row-op-link" @click="addRuleRow('operation')">+ 添加规程</a></span></div>
            <a-table :data-source="state.operation" :columns="ruleCols" :pagination="false" size="small" bordered row-key="id">
              <template #bodyCell="{ column, record, index }">
                <template v-if="column.key === 'idx'">{{ index + 1 }}</template>
                <template v-else-if="column.key === 'name'"><a-input v-if="!readOnly" v-model:value="record.name" size="small" placeholder="规程名称" /><span v-else>{{ record.name || '—' }}</span></template>
                <template v-else-if="column.key === 'op'">
                  <a v-if="!readOnly" class="row-op-link row-op-del" @click="removeRuleRow('operation', record)">删除</a>
                  <span v-else>—</span>
                </template>
              </template>
            </a-table>
          </div>
        </div>

        <!-- 人员持证情况一览表（四类岗位分块，同报告口径） -->
        <div class="sheet-section">
          <div class="sheet-title">人员持证情况一览表<span class="sheet-title-tip">（分四类岗位：企业主要负责人/安全管理人员/养护作业人员/特种作业人员）</span></div>
          <div v-for="g in (['main', 'safety', 'worker', 'special'] as CertGroup[])" :key="g" class="rule-block">
            <div class="rule-block-title">{{ CERT_GROUP_LABEL[g] }}<span v-if="!readOnly" class="rule-add"><a class="row-op-link" @click="addCertRow(g)">+ 添加</a></span></div>
            <a-table :data-source="state.certs[g]" :columns="certCols" :pagination="false" size="small" bordered row-key="id">
              <template #bodyCell="{ column, record, index }">
                <template v-if="column.key === 'idx'">{{ index + 1 }}</template>
                <template v-else-if="column.key === 'name'"><a-input v-if="!readOnly" v-model:value="record.name" size="small" placeholder="姓名" /><span v-else>{{ record.name || '—' }}</span></template>
                <template v-else-if="column.key === 'post'"><a-input v-if="!readOnly" v-model:value="record.post" size="small" placeholder="岗位职责" /><span v-else>{{ record.post || '—' }}</span></template>
                <template v-else-if="column.key === 'cert'"><a-input v-if="!readOnly" v-model:value="record.cert" size="small" placeholder="证件名称" /><span v-else>{{ record.cert || '—' }}</span></template>
                <template v-else-if="column.key === 'kind'"><a-input v-if="!readOnly" v-model:value="record.kind" size="small" placeholder="类别" /><span v-else>{{ record.kind || '—' }}</span></template>
                <template v-else-if="column.key === 'valid'"><a-input v-if="!readOnly" v-model:value="record.valid" size="small" placeholder="有效期" /><span v-else>{{ record.valid || '—' }}</span></template>
                <template v-else-if="column.key === 'issuer'"><a-input v-if="!readOnly" v-model:value="record.issuer" size="small" placeholder="发证机关" /><span v-else>{{ record.issuer || '—' }}</span></template>
                <template v-else-if="column.key === 'op'">
                  <a v-if="!readOnly" class="row-op-link row-op-del" @click="removeCertRow(g, record)">删除</a>
                  <span v-else>—</span>
                </template>
              </template>
            </a-table>
          </div>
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
import {
  STAT_SKELETON, SURVEY_KEY, loadSurveyOf, defaultStatsOf, nextDetectId, nextRuleId, nextCertId,
  CERT_GROUP_LABEL, type CertGroup, type SurveyState,
} from '@/utils/saSurveyData'

defineOptions({ name: 'EditorSurveyForm' })

const route = useRoute()
const router = useRouter()
const store = useSaTasksStore()

const taskId = Number(route.query.id || 0)
const readOnly = route.query.mode === 'view'
const task = computed(() => store.tasks.find(t => t.id === taskId))

// 表单数据：已保存（v2 键）优先，未保存取默认值（统计/检测/企业/规章/持证全动态生成）
const state = ref<SurveyState>(loadSurveyOf(task.value || { id: taskId, targets: [] } as never))

function persist() {
  try { window.localStorage.setItem(SURVEY_KEY(taskId), JSON.stringify(state.value)) } catch { /* 忽略 */ }
}
function saveDraft() {
  persist()
  message.success({ content: '基本情况表单已暂存，可稍后继续编制。', class: 'sa-hint-toast' })
}
function saveForm() {
  const e = state.value.enterprise
  const missing: string[] = []
  if (!e.name) missing.push('企业名称')
  if (!e.legal) missing.push('法定代表人')
  if (!e.chief) missing.push('主要负责人')
  if (!e.phone) missing.push('联系电话')
  if (missing.length) { message.warning({ content: `请填写${missing.join('、')}！`, class: 'sa-hint-toast' }); return }
  persist()
  message.success({ content: '基本情况表单已保存，安评报告将按本表单内容生成。', class: 'sa-hint-toast' })
}

// ===== 评估对象基本情况一览表 =====
const statRows = computed(() => STAT_SKELETON)
const statCols = [
  { title: '序号', key: 'idx', width: 70, align: 'center' as const },
  { title: '设施类别', key: 'cat', width: 180 },
  { title: '数量', key: 'num', width: 200, align: 'center' as const },
  { title: '单位', key: 'unit', width: 80, align: 'center' as const },
  { title: '备注', key: 'note' },
  ...(readOnly ? [] : [{ title: '操作', key: 'op', width: 100, align: 'center' as const }]),
]
function resetStatRow(record: { key: string }) {
  const def = defaultStatsOf(task.value?.targets || [])
  state.value.stats[record.key] = def[record.key] ?? '0'
  message.success({ content: '已恢复默认统计值。', class: 'sa-hint-toast' })
}

// ===== 设施检测基本情况一览表 =====
const detectCols = [
  { title: '序号', key: 'idx', width: 56, align: 'center' as const },
  { title: '设施单元', key: 'unit', width: 170 },
  { title: '检测类型', key: 'type', width: 120 },
  { title: '检测报告编号', key: 'reportNo', width: 150 },
  { title: '检测结论', key: 'conclusion', width: 100, align: 'center' as const },
  { title: '检测单位', key: 'agency', width: 170 },
  { title: '检测日期', key: 'date', width: 120 },
  ...(readOnly ? [] : [{ title: '操作', key: 'op', width: 130, align: 'center' as const }]),
]
function addDetectRow() {
  state.value.detects.push({ id: nextDetectId(), unit: '', type: '', reportNo: '', conclusion: '', agency: '', date: '' })
}
function removeDetectRow(record: { id: number }) {
  state.value.detects = state.value.detects.filter(r => r.id !== record.id)
}

// ===== 安全生产规章制度及操作规程 =====
const ruleCols = [
  { title: '序号', key: 'idx', width: 70, align: 'center' as const },
  { title: '制度/规程名称', key: 'name' },
  ...(readOnly ? [] : [{ title: '操作', key: 'op', width: 80, align: 'center' as const }]),
]
type RuleGroup = 'management' | 'operation'
function addRuleRow(group: RuleGroup) {
  state.value[group].push({ id: nextRuleId(), name: '' })
}
function removeRuleRow(group: RuleGroup, record: { id: number }) {
  state.value[group] = state.value[group].filter(r => r.id !== record.id)
}

// ===== 人员持证情况：（四类岗位分块表格，编辑列同上；增删行在块标题右侧/行尾） =====
const certCols = [
  { title: '序号', key: 'idx', width: 56, align: 'center' as const },
  { title: '姓名', key: 'name', width: 100 },
  { title: '岗位职责', key: 'post', width: 150 },
  { title: '证件名称', key: 'cert' },
  { title: '类别', key: 'kind', width: 90, align: 'center' as const },
  { title: '有效期', key: 'valid', width: 120 },
  { title: '发证机关', key: 'issuer', width: 160 },
  ...(readOnly ? [] : [{ title: '操作', key: 'op', width: 70, align: 'center' as const }]),
]
function addCertRow(group: CertGroup) {
  state.value.certs[group].push({ id: nextCertId(), name: '', post: '', cert: '', kind: '', valid: '', issuer: '' })
}
function removeCertRow(group: CertGroup, record: { id: number }) {
  state.value.certs[group] = state.value.certs[group].filter(r => r.id !== record.id)
}

// 兜底：任务不存在时不渲染（模板 v-if 已控制）
if (!task.value && readOnly) { /* 保持空态 */ }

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
.chap-title { font-size: 15.5px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 16px; padding-left: 10px; border-left: 3px solid #1677ff; }
.sheet-section { margin-bottom: 26px; }
.sheet-title { text-align: center; font-size: 14.5px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 14px;
  .sheet-title-tip { font-size: 12.5px; font-weight: 400; color: #999; margin-left: 6px; } }
.cat-sub { color: rgba(0, 0, 0, 0.65); }
.rule-block { margin-bottom: 18px; }
.rule-block-title { font-size: 14px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 10px;
  .rule-add { float: right; font-size: 12.5px; font-weight: 400; } }
.cert-group-cell { display: flex; align-items: center; justify-content: space-between; }
.cert-group-label { font-weight: 600; color: rgba(0, 0, 0, 0.85); }
// 持证分块标题（与规章分块同款）
.cert-block-title { font-size: 14px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 10px; }
.row-op-link { color: #1677ff; font-size: 12.5px; margin-right: 8px;
  &.row-op-del { color: #ff4d4f; margin-right: 0; } }
.slot-box { padding: 48px 0; }
.survey-form :deep(.ant-form-item-label > label) { font-size: 13.5px; }
</style>

<style lang="scss">
/* 本页专属 toast 提示样式（与编制页一致） */
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
</style>
