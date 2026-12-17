<template>
  <div class="editor-result-page">
    <!-- 搜索区 -->
    <div class="search-bar">
      <a-row :gutter="[16, 16]" align="middle">
        <a-col><span class="search-label">委托单位：</span><a-input v-model:value="searchForm.unitName" placeholder="请输入" style="width: 170px" /></a-col>
        <a-col><span class="search-label">所属地区：</span><a-select v-model:value="searchForm.region" placeholder="请选择" style="width: 140px" allowClear><a-select-option v-for="r in REGION_OPTIONS" :key="r" :value="r">{{ r }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">评估对象：</span><a-input v-model:value="searchForm.target" placeholder="请输入" style="width: 180px" /></a-col>
        <a-col><span class="search-label">安全评估年份：</span><a-select v-model:value="searchForm.year" placeholder="请选择" style="width: 120px" allowClear><a-select-option v-for="y in YEAR_OPTIONS" :key="y" :value="y">{{ y }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">状态：</span><a-select v-model:value="searchForm.status" placeholder="请选择" style="width: 120px" allowClear><a-select-option v-for="s in STATUS_OPTIONS" :key="s" :value="s">{{ s }}</a-select-option></a-select></a-col>
        <a-col><a-button type="primary" @click="handleSearch">搜索</a-button><a-button style="margin-left: 8px" @click="handleReset">重置</a-button></a-col>
      </a-row>
    </div>

    <!-- 待认领提示条（污水系统同款：短条自适应宽，置搜索栏下方） -->
    <div class="claim-tip">
      <span class="claim-num">{{ pendingCount }}条安评任务待认领</span>
      <a-button size="small" class="claim-btn" @click="openClaimModal">去认领</a-button>
    </div>

    <!-- 任务列表（政府端发布的任务，本单位认领/编制/校核/审核全流程流转） -->
    <a-table :data-source="filteredData" :columns="columns" :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }" size="middle" bordered row-key="id" :scroll="{ x: 'max-content' }">
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">{{ index + 1 }}</template>
        <template v-if="column.key === 'targets'">
          <a @click="openTargets(record as SaTaskRow)">{{ (record as SaTaskRow).targets.length }}条{{ targetTypeText(record as SaTaskRow) }}</a>
        </template>
        <template v-if="column.key === 'status'">
          <span :class="['status-tag', `s-${STATUS_CLASS[(record as SaTaskRow).status] || 'draft'}`]">{{ (record as SaTaskRow).status }}</span>
        </template>
        <template v-if="column.key === 'action'">
          <a v-if="(record as SaTaskRow).status === '待认领'" style="color: #1677ff; font-weight: 500" @click="doClaim(record as SaTaskRow)">认领</a>
          <a v-if="canEdit(record as SaTaskRow)" style="margin-right: 8px; color: #1677ff; font-weight: 500" @click="goEdit(record as SaTaskRow)">{{ (record as SaTaskRow).status === '驳回' ? '重新编制' : '编制' }}</a>
          <a v-if="canDetail(record as SaTaskRow)" style="margin-right: 8px" @click="goEdit(record as SaTaskRow)">详情</a>
          <a v-if="(record as SaTaskRow).status === '审核通过' && (record as SaTaskRow).reportUploaded === '是'" @click="viewReport(record as SaTaskRow)">查看安评报告附件</a>
        </template>
      </template>
    </a-table>

    <!-- 评估对象明细弹窗（树状：大类→设施类型→设施，节点带总数，默认全展开；:key 按目标行重挂载，避免二次打开时展开态丢失；内容超出固定高度后滚动） -->
    <a-modal v-model:open="targetsVisible" :title="targetsTitle" width="560px" :footer="null" :body-style="{ maxHeight: '60vh', overflowY: 'auto' }">
      <a-tree
        v-if="targetsTreeData.length"
        :key="currentTarget?.id"
        :tree-data="targetsTreeData"
        :selectable="false"
        default-expand-all
      >
        <template #title="{ title, isLeaf }">
          <span :style="isLeaf ? 'font-size: 13.5px' : 'font-size: 13.5px; font-weight: 500'">{{ title }}</span>
        </template>
      </a-tree>
      <div v-else style="text-align: center; color: #999; padding: 24px 0">暂无评估对象</div>
    </a-modal>

    <!-- 任务认领弹窗（污水系统同款：勾选待认领任务 + 确认认领） -->
    <a-modal v-model:open="claimVisible" width="860px" :footer="null">
      <template #title>
        <span style="font-size: 16px; font-weight: 600">任务认领</span>
        <span style="margin-left: 12px; font-size: 12.5px; font-weight: 400; color: #fa8c16">提示：任务认领后将无法取消认领，请确认好认领信息。</span>
      </template>
      <a-table
        :data-source="claimRows"
        :columns="claimColumns"
        :pagination="false"
        size="middle"
        bordered
        row-key="id"
        :row-selection="{ selectedRowKeys: claimSelectedKeys, onChange: onClaimSelect, type: 'checkbox' }"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'index'">{{ index + 1 }}</template>
          <template v-if="column.key === 'targets'">
            <a @click="openTargets(record as SaTaskRow)">{{ (record as SaTaskRow).targets.length }}条{{ targetTypeText(record as SaTaskRow) }}</a>
          </template>
          <template v-if="column.key === 'region'">
            <span>{{ (record as SaTaskRow).region || '—' }}</span>
          </template>
        </template>
      </a-table>
      <div class="claim-footer">
        <a-button @click="claimVisible = false">取消</a-button>
        <a-button type="primary" style="margin-left: 12px" :disabled="!claimSelectedKeys.length" @click="confirmClaim">确认认领</a-button>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import { downloadSaReport } from '@/utils/saReportDoc'
import { ExclamationCircleFilled } from '@ant-design/icons-vue'
import { useSaTasksStore } from '@/stores/saTasks'
import type { SaTaskRow } from '@/stores/saTasks'

defineOptions({ name: 'EditorResultManage' })

// 当前登录编制人（与人员库一致：郑辉，报告编制岗）
const CURRENT_EDITOR = '郑辉'
const CURRENT_ORG = '浙江省安全评估有限公司'

const router = useRouter()
const store = useSaTasksStore()

const STATUS_OPTIONS = ['待认领', '编制中', '待校核', '待审核', '审核通过', '驳回']
const STATUS_CLASS: Record<string, string> = { 待认领: 'draft', 编制中: 'doing', 待校核: 'check', 待审核: 'audit', 审核通过: 'done', 驳回: 'reject' }
const YEAR_OPTIONS = ['2024', '2025', '2026']

const searchForm = ref({ unitName: '', region: undefined as string | undefined, target: '', year: undefined as string | undefined, status: undefined as string | undefined })

const columns = [
  { title: '序号', key: 'index', width: 56 },
  { title: '委托单位', dataIndex: 'unitName', key: 'unitName', width: 190, ellipsis: true },
  { title: '评估对象', key: 'targets', width: 120 },
  { title: '所属地区', dataIndex: 'region', key: 'region', width: 120, customRender: ({ record }: { record: SaTaskRow }) => record.region || '—' },
  { title: '安全评估年份', dataIndex: 'year', key: 'year', width: 110 },
  { title: '安评机构名称', dataIndex: 'orgName', key: 'orgName', width: 170, ellipsis: true },
  { title: '编制人员', dataIndex: 'editorName', key: 'editorName', width: 90, customRender: ({ record }: { record: SaTaskRow }) => record.editorName || '—' },
  { title: '校核人员', dataIndex: 'checkerName', key: 'checkerName', width: 90, customRender: ({ record }: { record: SaTaskRow }) => record.checkerName || '—' },
  { title: '审核人员', dataIndex: 'auditorName', key: 'auditorName', width: 90, customRender: ({ record }: { record: SaTaskRow }) => record.auditorName || '—' },
  { title: '状态', key: 'status', width: 90 },
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 130, ellipsis: true },
  { title: '操作', key: 'action', width: 220, fixed: 'right' as const },
]

// 本单位任务（政府端发布 → 本机构承接）
const orgTasks = computed(() => store.tasks.filter(t => t.orgName === CURRENT_ORG))
const pendingCount = computed(() => orgTasks.value.filter(t => t.status === '待认领').length)
// 所属地区选项：本单位任务分布的区县
const REGION_OPTIONS = computed(() => [...new Set(orgTasks.value.map(t => t.region).filter(Boolean))] as string[])
const filteredData = computed(() => orgTasks.value.filter(t => {
  if (searchForm.value.unitName && !t.unitName.includes(searchForm.value.unitName)) return false
  if (searchForm.value.region && t.region !== searchForm.value.region) return false
  if (searchForm.value.target && !t.targets.some(x => x.includes(searchForm.value.target))) return false
  if (searchForm.value.year && t.year !== searchForm.value.year) return false
  if (searchForm.value.status && t.status !== searchForm.value.status) return false
  return true
}))

function canEdit(t: SaTaskRow): boolean {
  // 编制中/驳回：本人认领或待修改的任务可编制
  return (t.status === '编制中' || t.status === '驳回') && (!t.editorName || t.editorName === CURRENT_EDITOR)
}
function canDetail(t: SaTaskRow): boolean {
  return ['待校核', '待审核', '审核通过', '驳回'].includes(t.status)
}

// ===== 认领（列表行内：消息提醒确认弹窗，样式与政府端作废同款） =====
function doClaim(t: SaTaskRow) {
  Modal.confirm({
    title: '消息提醒',
    icon: h(ExclamationCircleFilled, { style: { color: '#fa8c16' } }),
    content: '任务认领后将无法取消认领，请确认好认领信息。',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      store.claimTask(t.id, CURRENT_EDITOR)
      // 不跳转编制页：留在列表刷新，「认领」变「编制」入口
      Modal.success({ title: '认领成功', content: '任务已认领，可通过列表「编制」入口开始报告编制。' })
    },
  })
}

// ===== 认领（弹窗式：勾选待认领任务，污水系统同款） =====
const claimVisible = ref(false)
const claimRows = computed(() => orgTasks.value.filter(t => t.status === '待认领'))
const claimSelectedKeys = ref<number[]>([])
const claimColumns = [
  { title: '序号', key: 'index', width: 56 },
  { title: '委托单位', dataIndex: 'unitName', key: 'unitName', width: 300 },
  { title: '评估对象', key: 'targets', width: 140 },
  { title: '所属地区', key: 'region', width: 120 },
  { title: '安全评估年份', dataIndex: 'year', key: 'year', width: 110 },
]
function openClaimModal() {
  if (!claimRows.value.length) { Modal.info({ title: '提示', content: '当前暂无待认领任务。' }); return }
  claimSelectedKeys.value = []
  claimVisible.value = true
}
function onClaimSelect(keys: (string | number)[]) { claimSelectedKeys.value = keys as number[] }
function confirmClaim() {
  if (!claimSelectedKeys.value.length) return // 未选中时按钮已置灰，防御性拦截
  // 多选：逐条认领（互不影响，全部变为编制中）
  claimSelectedKeys.value.forEach(id => store.claimTask(id, CURRENT_EDITOR))
  const count = claimSelectedKeys.value.length
  claimVisible.value = false
  Modal.success({
    title: '认领成功',
    content: count > 1
      ? `已认领${count}条任务，可通过列表「编制」入口开始报告编制。`
      : '任务已认领，可通过列表「编制」入口开始报告编制。',
  })
}

// ===== 编制/详情（编制页独立路由，编辑/只读由状态决定） =====
const READONLY_STATUS = ['待校核', '待审核', '审核通过']
function goEdit(t: SaTaskRow) {
  const mode = READONLY_STATUS.includes(t.status) ? 'view' : 'edit'
  router.push({ path: `/sa-editor/result/edit`, query: { id: String(t.id), mode } })
}

function viewReport(t: SaTaskRow) {
  // 生成并下载安评报告 Word
  message.loading({ content: '正在生成安评报告…', class: 'sa-hint-toast' })
  downloadSaReport(t).then(name => {
    message.success({ content: `安评报告已生成并下载：${name}`, class: 'sa-hint-toast' })
  }).catch(() => {
    message.warning({ content: '报告生成失败，请重试。', class: 'sa-hint-toast' })
  })
}

// ===== 评估对象明细（树状：大类→设施类型→设施，节点带总数，与政府端同款） =====
const targetsVisible = ref(false)
const currentTarget = ref<SaTaskRow | null>(null)
const targetsTitle = computed(() => currentTarget.value ? `评估对象列表（${currentTarget.value.unitName}，共${currentTarget.value.targets.length}条）` : '评估对象列表')
function openTargets(t: SaTaskRow) { currentTarget.value = t; targetsVisible.value = true }
// 大类归并口径（与政府端一致）：城市桥梁/人行天桥→桥梁；城市隧道/人行地道/下穿通道→隧道
function bigCategoryOf(type: string): '道路' | '桥梁' | '隧道' {
  if (type === '城市道路') return '道路'
  if (['城市桥梁', '人行天桥'].includes(type)) return '桥梁'
  return '隧道'
}
// 类型固定顺序（大类内）：城市道路｜城市桥梁、人行天桥｜城市隧道、人行地道
const TYPE_ORDER = ['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道']
const targetsTreeData = computed(() => {
  const targets = currentTarget.value?.targets || []
  const groups = new Map<string, Map<string, string[]>>()
  targets.forEach(name => {
    const type = typeOf(name)
    const cat = bigCategoryOf(type)
    if (!groups.has(cat)) groups.set(cat, new Map())
    if (!groups.get(cat)!.has(type)) groups.get(cat)!.set(type, [])
    groups.get(cat)!.get(type)!.push(name)
  })
  const order: ('道路' | '桥梁' | '隧道')[] = ['道路', '桥梁', '隧道']
  return order
    .filter(cat => groups.has(cat))
    .map(cat => {
      const typeGroups = groups.get(cat)!
      const typeKeys = [...typeGroups.keys()].sort((a, b) => TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b))
      const items = [...typeGroups.values()].flat()
      return {
        key: `__cat__${cat}`,
        title: `${cat}（${items.length}）`,
        children: typeKeys.map(tk => ({
          key: `__type__${cat}_${tk}`,
          title: `${tk}（${typeGroups.get(tk)!.length}）`,
          children: typeGroups.get(tk)!.map(n => ({ key: n, title: n, isLeaf: true })),
        })),
      }
    })
})
const TYPE_OF: Record<string, string> = { 道路: '城市道路', 桥梁: '城市桥梁', 天桥: '人行天桥', 隧道: '城市隧道', 地道: '人行地道' }
function typeOf(name: string): string {
  if (name.includes('地道') || name.includes('下穿通道')) return TYPE_OF.地道
  if (name.includes('天桥')) return TYPE_OF.天桥
  if (name.includes('隧道')) return TYPE_OF.隧道
  if (name.includes('桥')) return TYPE_OF.桥梁
  return TYPE_OF.道路
}
function targetTypeText(t: SaTaskRow): string {
  const types = [...new Set(t.targets.map(n => typeOf(n)))]
  return types.length ? types.join('/') : ''
}

function handleSearch() {}
function handleReset() { searchForm.value = { unitName: '', region: undefined, target: '', year: undefined, status: undefined } }
</script>

<style scoped lang="scss">
.editor-result-page { background: #fff; padding: 20px; border-radius: 8px; }
.claim-tip { display: inline-flex; align-items: center; gap: 24px; margin-bottom: 16px; padding: 6px 14px; background: #fdf6ec; border-radius: 6px;
  .claim-num { font-size: 14px; color: #d48806; white-space: nowrap; }
  :deep(.claim-btn) { background: #e6a23c; border-color: #e6a23c; color: #fff; } }
.search-bar { margin-bottom: 16px; padding: 16px; background: #fafafa; border-radius: 4px; .search-label { font-size: 14px; color: rgba(0, 0, 0, 0.85); margin-right: 4px; } }
.status-tag { display: inline-block; padding: 1px 10px; border-radius: 4px; font-size: 12px;
  &.s-draft { color: #8c8c8c; background: #f5f5f5; }
  &.s-doing { color: #1677ff; background: #e6f4ff; }
  &.s-check { color: #13c2c2; background: #e6fffb; }
  &.s-audit { color: #fa8c16; background: #fff7e6; }
  &.s-done { color: #52c41a; background: #f6ffed; }
  &.s-reject { color: #ff4d4f; background: #fff2f0; } }
.claim-footer { display: flex; align-items: center; justify-content: center; padding-top: 18px; }
</style>
