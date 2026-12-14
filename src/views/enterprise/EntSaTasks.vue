<template>
  <div class="eval-page">
    <!-- 授权码接单 -->
    <div class="card">
      <div class="page-header">
        <h3>任务接收</h3>
        <span class="header-tip">受评设施管理单位（养护单位）发起安评授权后，本单位编制人员输入授权码新建评估任务；授权码请联系受评单位获取</span>
      </div>
      <div class="auth-bar">
        <div class="auth-input">
          <span class="label">评估授权码</span>
          <a-input
            v-model:value="authCode"
            placeholder="请输入受评单位提供的授权码，如 SA26-WZ1359"
            style="width: 360px"
            size="large"
            @pressEnter="handleUseAuth"
          />
          <a-button type="primary" size="large" @click="handleUseAuth">确定，新建评估任务</a-button>
        </div>
      </div>
      <div class="auth-steps">
        <div class="step-item"><span class="s-num">1</span><span>受评单位在「受评单位端」新增安评授权生成授权码</span></div>
        <a-arrow-right-outlined class="s-arrow" />
        <div class="step-item"><span class="s-num">2</span><span>授权码发送本单位（编制人员）</span></div>
        <a-arrow-right-outlined class="s-arrow" />
        <div class="step-item"><span class="s-num">3</span><span>本页输入授权码，新建对受评单位的评估任务</span></div>
        <a-arrow-right-outlined class="s-arrow" />
        <div class="step-item"><span class="s-num">4</span><span>评估作业 → 报告三级签署 → 报主管部门备案</span></div>
      </div>
    </div>

    <!-- 我的任务 -->
    <div class="card">
      <div class="page-header"><h3>我的评估任务</h3></div>
      <a-table
        :columns="columns"
        :data-source="myTasks"
        :pagination="false"
        size="middle"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="statusColor(record.status)">{{ record.status }}</a-tag>
          </template>
          <template v-else-if="column.key === 'targetUnit'">
            <span class="target-unit">{{ record.targetUnit }}</span>
          </template>
          <template v-else-if="column.key === 'progress'">
            <div class="stage-cells">
              <span v-for="s in record.stages" :key="s.key" class="stage" :class="{ done: s.done }">{{ s.label }}</span>
            </div>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button
              v-if="canWork(record)"
              type="link"
              size="small"
              @click="goWork(record)"
            >进入作业</a-button>
            <a-button
              v-if="['报告编制', '待校核', '待内审', '已退回'].includes(record.status)"
              type="link"
              size="small"
              @click="goReport(record)"
            >报告流转</a-button>
          </template>
        </template>
      </a-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { message as msg } from 'ant-design-vue'
import { ArrowRightOutlined } from '@ant-design/icons-vue'
import { useSaStore, type SaTask } from '@/stores/assessment'

defineOptions({ name: 'EntSaTasks' })

const store = useSaStore()
const router = useRouter()

const ORG = '浙江省安全评估有限公司'

const authCode = ref('')
const myTasks = computed(() => store.tasks.filter((t) => t.org === ORG))

function handleUseAuth() {
  if (!authCode.value.trim()) {
    msg.warning('请输入授权码')
    return
  }
  const r = store.useAuth(authCode.value, ORG)
  if (!r.ok) {
    msg.error(r.msg)
    return
  }
  authCode.value = ''
  msg.success(`授权成功：已新建评估任务「${r.task!.name}」（${r.task!.id}），评估对象 ${r.task!.targetUnit}，请进入评估作业`)
}

function statusColor(s: string): string {
  if (s === '已备案') return 'success'
  if (s === '已退回') return 'error'
  if (s === '已提交待审核') return 'warning'
  if (s === '待校核' || s === '待内审') return 'purple'
  return 'processing'
}
function canWork(t: SaTask): boolean {
  return ['已接单', '前期准备', '安全管理评估', '设施安全评估', '报告编制', '已退回'].includes(t.status)
}
function goWork(t: SaTask) {
  router.push({ path: '/enterprise/assessment/work', query: { id: t.id } })
}
function goReport(t: SaTask) {
  router.push({ path: '/enterprise/assessment/report', query: { id: t.id } })
}

const columns = [
  { title: '任务编号', dataIndex: 'id', key: 'id', width: 115 },
  { title: '任务名称', dataIndex: 'name', key: 'name', ellipsis: true },
  { title: '评估对象（设施管理单位）', key: 'targetUnit', width: 185, ellipsis: true },
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 85 },
  { title: '评估期限', key: 'period', width: 175, customRender: ({ record }: { record: SaTask }) => `${record.periodStart} ~ ${record.periodEnd}` },
  { title: '评估阶段', key: 'progress' },
  { title: '状态', key: 'status', width: 105 },
  { title: '操作', key: 'action', width: 150 },
]
</script>

<style scoped lang="scss">
.eval-page { display: flex; flex-direction: column; gap: 16px; }
.card { background: #fff; border-radius: 8px; padding: 24px; box-shadow: 0 1px 2px rgba(0,0,0,0.03); }
.page-header { margin-bottom: 16px; display: flex; flex-direction: column; gap: 4px;
  h3 { margin: 0; font-size: 18px; font-weight: 500; }
  .header-tip { font-size: 12px; color: #999; } }

.auth-bar { padding: 6px 0 2px;
  .auth-input { display: flex; align-items: center; gap: 12px;
    .label { color: #666; font-size: 13px; } } }

.auth-steps { margin-top: 18px; padding: 14px 16px; background: #f7f7ff; border: 1px dashed #d9d0ff; border-radius: 8px;
  display: flex; align-items: center; flex-wrap: wrap; gap: 10px 8px;
  .step-item { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: #555;
    .s-num { width: 20px; height: 20px; border-radius: 50%; background: #7b61ff; color: #fff; font-size: 12px; display: grid; place-items: center; flex-shrink: 0; } }
  .s-arrow { color: #b9a8ff; font-size: 13px; } }

.stage-cells { display: inline-flex; gap: 6px; flex-wrap: wrap;
  .stage { font-size: 11.5px; padding: 2px 8px; border-radius: 10px; background: #f0f0f0; color: #999;
    &.done { background: #f0f7ff; color: #1677ff; border: 1px solid #b7d7ff; } } }
.target-unit { font-size: 12.5px; color: #333; }
</style>
