<template>
  <div class="eval-page">
    <div class="card">
      <div class="page-header">
        <h3>成果提交与报告流转</h3>
        <span class="header-tip">报告按「编制 → 校核 → 审核」三级签署后报送主管部门；主管部门审核通过后备案归档并在省级平台（本平台）汇聚呈现</span>
      </div>

      <!-- 任务选择 -->
      <div class="bar">
        <span class="label">选择任务</span>
        <a-select v-model:value="currentTaskId" style="width: 380px">
          <a-select-option v-for="t in reportTasks" :key="t.id" :value="t.id">
            {{ t.id }} · {{ t.name }}（{{ t.status }}）
          </a-select-option>
        </a-select>
        <a-tag v-if="task" :color="statusColor(task.status)" style="margin-left: 8px">{{ task.status }}</a-tag>
      </div>

      <template v-if="task">
        <!-- ============ 报告编制中：提交校核 ============ -->
        <div v-if="task.status === '报告编制' || task.status === '已退回'">
          <a-alert
            v-if="task.status === '已退回'"
            type="error"
            show-icon
            style="margin: 4px 0 14px"
            :message="`主管部门已退回（${task.auditTime}），请重新编制并提交三级签署流转`"
            :description="task.auditOpinion"
          />
          <div class="report-panel">
            <div class="report-doc">
              <div class="doc-icon"><FileTextOutlined /></div>
              <div class="doc-info">
                <div class="doc-name">《{{ reportName }}》</div>
                <div class="doc-meta">依据导则附录 I 七章大纲编制 · 评估对象：{{ task.targetUnit }} · 评估单位：{{ task.org }}</div>
              </div>
            </div>
            <div class="attach-list">
              <div class="attach-title">随报告同步提交的成果材料</div>
              <div class="attach-grid">
                <div class="attach-item ok"><CheckCircleFilled /> 重要风险源清单（{{ riskSources.length }} 项）</div>
                <div class="attach-item" :class="mgmtDone ? 'ok' : 'warn'">
                  <CheckCircleFilled v-if="mgmtDone" /><ExclamationCircleFilled v-else />
                  安全管理评估表（附录C·受评单位：{{ task.targetUnit }}）<span v-if="!mgmtDone" class="attach-tip">未完成</span>
                </div>
                <div class="attach-item ok">
                  <CheckCircleFilled /> 五类设施单元安全评估表（附录D–H，{{ unitDoneCount }}/{{ units.length }} 展示单元）
                </div>
                <div class="attach-item ok">
                  <CheckCircleFilled /> 隐患和整治建议清单（{{ hazardSum.total }} 项：重大 {{ hazardSum.major }}、较大 {{ hazardSum.large }}、一般 {{ hazardSum.general }}）
                </div>
                <div class="attach-item ok"><CheckCircleFilled /> 风险源分布图、隐患分析图等附图及佐证材料</div>
              </div>
            </div>
            <div class="submit-actions">
              <a-button @click="goWork">返回评估作业</a-button>
              <a-button type="primary" @click="goWork">完成编制，提交校核（评估作业·报告编制）</a-button>
            </div>
          </div>
        </div>

        <!-- ============ 待校核 ============ -->
        <div v-else-if="task.status === '待校核'" class="flow-stage">
          <div class="stage-card">
            <div class="stage-head">
              <span class="stage-badge check">校核</span>
              <div>
                <div class="stage-title">报告待校核</div>
                <div class="stage-sub">校核人：{{ task.staff?.checker }}（{{ checkQualification }}）· 提交时间：{{ task.flow?.slice(-1)[0]?.time }}</div>
              </div>
            </div>
            <div class="stage-body">
              <p class="stage-desc">
                校核范围：单元划分与抽样比例是否符合导则（风险源单元必评、同类抽样30%）；附录C/D–H填报完整性；隐患清单与整治建议的规范性。<br />
                报告编制完成后由 <b>{{ task.staff?.author.join('、') }}</b> 提交，经 <b>{{ task.staff?.checker }}</b> 校核通过后流转 <b>{{ task.staff?.auditor }}</b> 审核。
              </p>
              <a-textarea v-model:value="checkNote" :rows="3" placeholder="校核意见（通过时选填，驳回时必填）" style="margin-bottom: 12px" />
              <div class="stage-btns">
                <a-button danger @click="handleReject('校核驳回')">驳回退回编制</a-button>
                <a-button type="primary" @click="handlePassCheck">校核通过，流转审核</a-button>
              </div>
            </div>
          </div>
          <FlowTimeline :task="task" />
        </div>

        <!-- ============ 待内审 ============ -->
        <div v-else-if="task.status === '待内审'" class="flow-stage">
          <div class="stage-card">
            <div class="stage-head">
              <span class="stage-badge audit">审核</span>
              <div>
                <div class="stage-title">报告待审核</div>
                <div class="stage-sub">审核人：{{ task.staff?.auditor }}（{{ auditQualification }}）· 校核人：{{ task.staff?.checker }} 已于 {{ task.flow?.filter(f => f.step === '校核通过').slice(-1)[0]?.time }} 校核通过</div>
              </div>
            </div>
            <div class="stage-body">
              <p class="stage-desc">
                审核范围：评估结论与隐患清单的准确性、评估程序合规性、报告格式与附录 I 大纲一致性。<br />
                审核通过后由项目负责人 <b>{{ task.staff?.leader }}</b> 报送主管部门审核备案。
              </p>
              <a-textarea v-model:value="checkNote" :rows="3" placeholder="审核意见（通过时选填，驳回时必填）" style="margin-bottom: 12px" />
              <div class="stage-btns">
                <a-button danger @click="handleReject('内审驳回')">驳回退回编制</a-button>
                <a-button type="primary" @click="handlePassAudit">审核通过，报送主管部门</a-button>
              </div>
            </div>
          </div>
          <FlowTimeline :task="task" />
        </div>

        <!-- ============ 已提交待审核（G端） ============ -->
        <div v-else-if="task.status === '已提交待审核'">
          <a-result
            status="info"
            title="评估成果已报送主管部门，等待审核备案"
            :sub-title="`报送时间：${task.submitTime}；项目负责人：${task.staff?.leader} · 报告与众附件已同步省级平台（本平台）`"
          />
          <FlowTimeline :task="task" />
        </div>

        <!-- ============ 已备案 ============ -->
        <div v-else-if="task.status === '已备案'">
          <a-result
            status="success"
            title="评估报告已通过主管部门审核并备案归档"
            :sub-title="`备案时间：${task.auditTime}。评估发现的隐患已转入主管部门督办整改流程，请配合整改复评。`"
          >
            <template #extra>
              <div class="filed-opinion">
                <div class="opinion-label">主管部门审核意见</div>
                <blockquote class="opinion-text">{{ task.auditOpinion }}</blockquote>
              </div>
            </template>
          </a-result>
          <FlowTimeline :task="task" />
        </div>
      </template>
      <a-empty v-else description="暂无相关评估任务" style="padding: 40px 0" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, defineComponent, h, type PropType } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message as msg } from 'ant-design-vue'
import { FileTextOutlined, CheckCircleFilled, ExclamationCircleFilled } from '@ant-design/icons-vue'
import { useSaStore, type SaTask } from '@/stores/assessment'

defineOptions({ name: 'EntSaReport' })

const route = useRoute()
const router = useRouter()
const store = useSaStore()

const ORG = '浙江省安全评估有限公司'
const reportTasks = computed(() =>
  store.tasks.filter((t) => t.org === ORG && ['报告编制', '待校核', '待内审', '已提交待审核', '已备案', '已退回'].includes(t.status)),
)
const currentTaskId = ref<string>((route.query.id as string) || reportTasks.value[0]?.id || '')
const task = computed(() => store.tasks.find((t) => t.id === currentTaskId.value) || null)

const reportName = computed(() => (task.value ? task.value.name.replace('运行安全评估', '运行安全评估报告') : ''))
const units = computed(() => (task.value ? store.unitsOfTask(task.value.id) : []))
const unitDoneCount = computed(() => units.value.filter((u) => u.status === '已填报').length)
const riskSources = computed(() => (task.value ? store.riskSourcesOfTask(task.value.id) : []))
const hazardSum = computed(() => (task.value ? store.hazardSummary(task.value.id) : { major: 0, large: 0, general: 0, rectified: 0, total: 0 }))
const mgmtDone = computed(() => !!(task.value && store.mgmtEvalOfTask(task.value.id)?.done))
const checkQualification = computed(() => store.staffPool.find((p) => p.unitName === task.value?.org && p.name === task.value?.staff?.checker)?.qualification || '')
const auditQualification = computed(() => store.staffPool.find((p) => p.unitName === task.value?.org && p.name === task.value?.staff?.auditor)?.qualification || '')

const checkNote = ref('')

function statusColor(s: string): string {
  if (s === '已备案') return 'success'
  if (s === '已提交待审核') return 'warning'
  if (s === '待校核' || s === '待内审') return 'purple'
  if (s === '已退回') return 'error'
  return 'processing'
}

function handlePassCheck() {
  if (!task.value) return
  store.passCheck(task.value.id, checkNote.value)
  msg.success(`校核通过，报告已流转至审核人 ${task.value.staff?.auditor}`)
  checkNote.value = ''
}
function handlePassAudit() {
  if (!task.value) return
  store.passInternalAudit(task.value.id, checkNote.value)
  msg.success(`审核通过，成果已由项目负责人 ${task.value.staff?.leader} 报送主管部门`)
  checkNote.value = ''
}
function handleReject(step: '校核驳回' | '内审驳回') {
  if (!task.value) return
  if (!checkNote.value.trim()) {
    msg.warning('驳回时必须填写驳回意见')
    return
  }
  store.rejectFlow(task.value.id, step, checkNote.value)
  msg.error(`已驳回至编制人员 ${task.value.staff?.author.join('、')}，请修改后重新提交`)
  checkNote.value = ''
}
function goWork() {
  router.push({ path: '/enterprise/assessment/work', query: { id: currentTaskId.value } })
}

// 流转时间线子组件（就地定义，避免拆文件）
const FlowTimeline = defineComponent({
  name: 'FlowTimeline',
  props: { task: { type: Object as PropType<SaTask | null>, default: null } },
  setup(props) {
    return () => {
      if (!props.task) return null
      const flow = props.task.flow || []
      if (!flow.length) return null
      const lines = flow.map((f) =>
        h('div', { class: 'flow-line' }, [
          h('span', { class: 'fs' }, f.step),
          h('span', { class: 'fu' }, f.user),
          h('span', { class: 'ft' }, f.time),
        ]),
      )
      const items = flow.map((f, i) =>
        h('div', { class: ['flow-item', f.step.includes('驳回') || f.step.includes('退回') ? 'bad' : (f.step === '省级备案' ? 'good' : '')] }, [
          h('div', { class: 'flow-dot' }),
          h('div', { class: 'flow-content' }, [
            lines[i],
            f.note ? h('div', { class: 'flow-note' }, f.note) : null,
          ]),
        ]),
      )
      return h('div', { class: 'flow-timeline-wrap' }, [
        h('div', { class: 'flow-title' }, '报告流转记录'),
        h('div', { class: 'flow-timeline' }, items),
      ])
    }
  },
})
void FlowTimeline
</script>

<style scoped lang="scss">
.eval-page { display: flex; flex-direction: column; gap: 16px; }
.card { background: #fff; border-radius: 8px; padding: 24px; box-shadow: 0 1px 2px rgba(0,0,0,0.03); }
.page-header { margin-bottom: 16px; display: flex; flex-direction: column; gap: 4px;
  h3 { margin: 0; font-size: 18px; font-weight: 500; }
  .header-tip { font-size: 12px; color: #999; } }

.bar { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; .label { color: #666; font-size: 13px; } }

.report-panel { display: flex; flex-direction: column; gap: 16px; }
.report-doc { display: flex; align-items: center; gap: 16px; padding: 18px 20px; border: 1px solid #e8e8f5; background: #f7f7ff; border-radius: 8px;
  .doc-icon { width: 46px; height: 46px; border-radius: 8px; display: grid; place-items: center; color: #7b61ff; background: rgba(123,97,255,0.1); font-size: 22px; }
  .doc-name { font-size: 15px; font-weight: 600; color: #333; }
  .doc-meta { font-size: 12.5px; color: #888; margin-top: 4px; } }

.attach-title { font-size: 13px; font-weight: 600; color: #555; margin-bottom: 10px; }
.attach-grid { display: flex; flex-direction: column; gap: 8px;
  .attach-item { display: flex; align-items: center; gap: 8px; font-size: 13px; padding: 9px 12px; border: 1px solid #f0f0f0; border-radius: 6px; background: #fafafa;
    &.ok .anticon-check-circle { color: #52c41a; }
    &.warn .anticon-exclamation-circle { color: #fa8c16; }
    .attach-tip { color: #fa8c16; font-size: 12px; margin-left: 6px; } } }

.submit-actions { display: flex; justify-content: flex-end; gap: 12px; }
.filed-opinion { text-align: left; max-width: 460px; margin: 0 auto;
  .opinion-label { font-size: 13px; color: #666; margin-bottom: 8px; }
  .opinion-text { margin: 0; padding: 10px 14px; background: #f6ffed; border-left: 3px solid #52c41a; border-radius: 4px; font-size: 13px; color: #333; text-align: left; } }

.flow-stage { display: flex; flex-direction: column; gap: 18px; }
.stage-card { border: 1px solid #e8e8f5; background: #fafaff; border-radius: 10px; padding: 18px 20px; }
.stage-head { display: flex; align-items: center; gap: 14px; margin-bottom: 12px;
  .stage-badge { font-size: 13px; font-weight: 600; color: #fff; padding: 4px 12px; border-radius: 14px;
    &.check { background: #13c2c2; } &.audit { background: #722ed1; } }
  .stage-title { font-size: 16px; font-weight: 600; color: #333; }
  .stage-sub { font-size: 12.5px; color: #888; margin-top: 2px; } }
.stage-desc { margin: 0 0 12px; font-size: 13px; color: #555; line-height: 2; } .stage-btns { display: flex; justify-content: flex-end; gap: 12px; }

:deep(.flow-timeline-wrap) { background: #fafafa; border: 1px solid #f0f0f0; border-radius: 8px; padding: 14px 18px; }
:deep(.flow-title) { font-size: 13px; font-weight: 600; color: #555; margin-bottom: 10px; }
:deep(.flow-timeline) { display: flex; flex-direction: column; gap: 0; }
:deep(.flow-item) { display: flex; gap: 12px; position: relative; padding-bottom: 16px;
  &:last-child { padding-bottom: 0; }
  &::before { content: ''; position: absolute; left: 5px; top: 14px; bottom: 0; width: 1px; background: #e8e8f5; }
  &:last-child::before { display: none; }
  .flow-dot { width: 11px; height: 11px; border-radius: 50%; background: #7b61ff; margin-top: 4px; flex-shrink: 0; box-shadow: 0 0 0 3px rgba(123,97,255,0.15); }
  &.bad .flow-dot { background: #ff4d4f; box-shadow: 0 0 0 3px rgba(255,77,79,0.15); }
  &.good .flow-dot { background: #52c41a; box-shadow: 0 0 0 3px rgba(82,196,26,0.15); } }
:deep(.flow-content) { flex: 1; }
:deep(.flow-line) { display: flex; gap: 12px; align-items: baseline;
  .fs { font-weight: 600; font-size: 13px; color: #333; } .fu { font-size: 12.5px; color: #7b61ff; } .ft { font-size: 12px; color: #999; margin-left: auto; } }
:deep(.flow-note) { margin-top: 2px; font-size: 12.5px; color: #666; background: #fff; border-radius: 4px; padding: 4px 8px; }
</style>
