<template>
  <div class="eval-page">
    <div class="card">
      <div class="page-header">
        <h3>隐患整改审核</h3>
        <span class="header-tip">受评单位对本机构评估发现隐患的整改结果流转至此：审核通过即销号，驳回退回受评单位重新整改</span>
      </div>

      <div class="filter-bar">
        <div class="filter-item">
          <span class="filter-label">所属任务</span>
          <a-select v-model:value="filters.taskId" placeholder="全部任务" allow-clear style="width: 300px">
            <a-select-option v-for="t in myTasks" :key="t.id" :value="t.id">{{ t.id }} · {{ t.targetUnit }}</a-select-option>
          </a-select>
        </div>
        <div class="filter-item">
          <span class="filter-label">状态</span>
          <a-select v-model:value="filters.status" placeholder="请选择" allow-clear style="width: 140px">
            <a-select-option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</a-select-option>
          </a-select>
        </div>
        <div class="filter-actions">
          <a-button @click="filters.taskId = undefined; filters.status = undefined">重置</a-button>
        </div>
      </div>

      <a-divider style="margin: 12px 0" />

      <a-table
        :columns="columns"
        :data-source="filteredHazards"
        :pagination="{ pageSize: 8 }"
        size="middle"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'level'">
            <a-tag :color="levelColor(record.level)">{{ record.level }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-badge :status="hazardBadge(record.status)" :text="record.status" />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button
              v-if="record.status === '待机构审核'"
              type="link"
              size="small"
              class="ok-link"
              @click="openAudit(record)"
            >审核</a-button>
            <a-button type="link" size="small" @click="openView(record)">查看</a-button>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 审核弹窗 -->
    <a-modal v-model:open="auditOpen" title="隐患整改审核" okText="通过并销号" cancelText="取 消" @ok="handleAudit(true)" >
      <template #footer>
        <div style="display: flex; justify-content: space-between">
          <a-button danger @click="handleAudit(false)">驳回退回重改</a-button>
          <div>
            <a-button style="margin-right: 8px" @click="auditOpen = false">取 消</a-button>
            <a-button type="primary" @click="handleAudit(true)">通过并销号</a-button>
          </div>
        </div>
      </template>
      <div v-if="target" class="audit-body">
        <p class="h-line"><b>{{ target.level }}</b> · {{ target.facilityName }}（{{ target.rectifyUnit }}）<br />{{ target.desc }}</p>
        <div class="audit-sec">
          <div class="sec-title">受评单位整改填报</div>
          <p class="sec-text">{{ target.rectifyNote || '—' }}</p>
          <p class="sec-muted">填报时间：{{ target.rectifyTime }}　整改时限：{{ target.deadline }}</p>
          <p v-if="target.rectifyFiles && target.rectifyFiles.length" class="sec-muted">整改照片：{{ target.rectifyFiles.join('　') }}</p>
        </div>
        <a-textarea v-model:value="auditOpinion" :rows="3" placeholder="审核意见（通过时选填，驳回时必填）" />
        <p class="v-if-tip">通过：隐患销号归档；驳回：退回 {{ target.rectifyUnit }} 重新整改。</p>
      </div>
    </a-modal>

    <!-- 查看弹窗 -->
    <a-modal v-model:open="viewOpen" title="隐患详情" :footer="null" width="700px">
      <div v-if="target" class="view-grid">
        <div class="info-item"><span class="k">隐患编号</span><span class="v">{{ target.id }}</span></div>
        <div class="info-item"><span class="k">隐患等级</span><span class="v"><a-tag :color="levelColor(target.level)">{{ target.level }}</a-tag></span></div>
        <div class="info-item"><span class="k">受评单位</span><span class="v">{{ target.rectifyUnit }}</span></div>
        <div class="info-item"><span class="k">整改状态</span><span class="v"><a-badge :status="hazardBadge(target.status)" :text="target.status" /></span></div>
        <div class="info-item full"><span class="k">隐患描述</span><span class="v">{{ target.desc }}</span></div>
        <div class="info-item full"><span class="k">整治要求 / 建议</span><span class="v">{{ target.suggestion }}</span></div>
        <div class="info-item"><span class="k">发现时间</span><span class="v">{{ target.foundTime }}</span></div>
        <div class="info-item"><span class="k">整改时限</span><span class="v">{{ target.deadline }}</span></div>
        <div v-if="target.rectifyNote" class="info-item full"><span class="k">整改情况</span><span class="v">{{ target.rectifyNote }}（{{ target.rectifyTime }}）</span></div>
        <div v-if="target.auditOpinion" class="info-item full"><span class="k">审核意见</span><span class="v">{{ target.auditOpinion }}</span></div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { message as msg } from 'ant-design-vue'
import { useSaStore, type SaHazard } from '@/stores/assessment'

defineOptions({ name: 'EntSaHazards' })

const store = useSaStore()
const ORG = '浙江省安全评估有限公司'
const filters = reactive({ taskId: undefined as string | undefined, status: undefined as string | undefined })
const statusOptions = ['待确认时限', '整改中', '待机构审核', '已销号']

const myTasks = computed(() => store.tasks.filter((t) => t.org === ORG))
const myHazards = computed<SaHazard[]>(() => {
  const ids = new Set(myTasks.value.map((t) => t.id))
  return store.hazards.filter((h) => ids.has(h.taskId))
})
const filteredHazards = computed(() =>
  myHazards.value.filter((h) => (!filters.taskId || h.taskId === filters.taskId) && (!filters.status || h.status === filters.status)),
)

function levelColor(level: string): string {
  return level === '重大隐患' ? 'red' : level === '较大隐患' ? 'orange' : 'gold'
}
function hazardBadge(status: string): string {
  if (status === '已销号') return 'success'
  if (status === '待机构审核') return 'processing'
  if (status === '整改中') return 'warning'
  return 'error'
}

const auditOpen = ref(false)
const viewOpen = ref(false)
const target = ref<SaHazard | null>(null)
const auditOpinion = ref('')

function openAudit(h: SaHazard) {
  target.value = h
  auditOpinion.value = ''
  auditOpen.value = true
}
function handleAudit(pass: boolean) {
  if (!target.value) return
  if (!pass && !auditOpinion.value.trim()) {
    msg.warning('驳回时请填写审核意见（驳回原因）')
    return
  }
  store.auditRectify(target.value.id, pass, auditOpinion.value)
  auditOpen.value = false
  msg.success(pass ? '审核通过，隐患已销号归档' : `已驳回，退回 ${target.value.rectifyUnit} 重新整改`)
}
function openView(h: SaHazard) {
  target.value = h
  viewOpen.value = true
}

const columns = [
  { title: '编号', dataIndex: 'id', key: 'id', width: 100 },
  { title: '等级', key: 'level', width: 90 },
  { title: '受评单位', dataIndex: 'rectifyUnit', key: 'rectifyUnit', width: 170, ellipsis: true },
  { title: '设施名称', dataIndex: 'facilityName', key: 'facilityName', width: 160, ellipsis: true },
  { title: '隐患描述', dataIndex: 'desc', key: 'desc', ellipsis: true },
  { title: '整改期限', dataIndex: 'deadline', key: 'deadline', width: 100 },
  { title: '状态', key: 'status', width: 110 },
  { title: '操作', key: 'action', width: 110 },
]
</script>

<style scoped lang="scss">
.eval-page { display: flex; flex-direction: column; gap: 16px; }
.card { background: #fff; border-radius: 8px; padding: 24px; box-shadow: 0 1px 2px rgba(0,0,0,0.03); }
.page-header { margin-bottom: 16px; display: flex; flex-direction: column; gap: 4px;
  h3 { margin: 0; font-size: 18px; font-weight: 500; }
  .header-tip { font-size: 12px; color: #999; } }
.filter-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 12px;
  .filter-item { display: flex; align-items: center; gap: 8px; }
  .filter-label { color: #666; font-size: 13px; }
  .filter-actions { display: flex; gap: 8px; margin-left: auto; } }
.ok-link { color: #52c41a !important; }

.audit-body {
  .h-line { margin: 0 0 12px; font-size: 14px; color: #333; line-height: 1.8; }
  .audit-sec { background: #f7f7ff; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;
    .sec-title { font-size: 12.5px; font-weight: 600; color: #7b61ff; margin-bottom: 6px; }
    .sec-text { margin: 0 0 6px; font-size: 13px; color: #333; line-height: 1.8; }
    .sec-muted { margin: 0; font-size: 12px; color: #999; } }
  .v-if-tip { margin: 10px 0 0; font-size: 12px; color: #999; } }

.view-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 18px;
  .info-item { display: flex; flex-direction: column; gap: 4px; &.full { grid-column: span 2; }
    .k { font-size: 12px; color: #999; } .v { font-size: 13px; color: #333; } } }
</style>
