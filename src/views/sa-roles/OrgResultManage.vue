<template>
  <!-- 安评机构/项目负责人端·安全评估管理：本机构安评任务查看视角（详情 + 查看安评报告附件），权限对齐角色权限说明表 -->
  <div class="org-result-page">
    <!-- 搜索区（与其他角色端列表同款） -->
    <div class="search-bar">
      <a-row :gutter="[16, 16]" align="middle">
        <a-col><span class="search-label">委托单位：</span><a-input v-model:value="searchForm.unitName" placeholder="请输入" style="width: 170px" /></a-col>
        <a-col><span class="search-label">评估对象：</span><a-input v-model:value="searchForm.target" placeholder="请输入" style="width: 180px" /></a-col>
        <a-col><span class="search-label">安全评估年份：</span><a-select v-model:value="searchForm.year" placeholder="请选择" style="width: 120px" allowClear><a-select-option v-for="y in YEAR_OPTIONS" :key="y" :value="y">{{ y }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">状态：</span><a-select v-model:value="searchForm.status" placeholder="请选择" style="width: 120px" allowClear><a-select-option v-for="s in STATUS_OPTIONS" :key="s" :value="s">{{ s }}</a-select-option></a-select></a-col>
        <a-col><a-button type="primary" @click="handleSearch">搜索</a-button><a-button style="margin-left: 8px" @click="handleReset">重置</a-button></a-col>
      </a-row>
    </div>

    <!-- 本机构任务列表 -->
    <a-table :data-source="filteredData" :columns="columns" :pagination="pagination" size="middle" bordered row-key="id" :scroll="{ x: 'max-content' }">
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">{{ (pagination.current - 1) * pagination.pageSize + index + 1 }}</template>
        <template v-if="column.key === 'targets'">
          <a @click="openTargets(record as SaTaskRow)">{{ (record as SaTaskRow).targets.length }}条{{ targetTypeText(record as SaTaskRow) }}</a>
        </template>
        <template v-if="column.key === 'status'">
          <span :class="['status-tag', `s-${STATUS_CLASS[(record as SaTaskRow).status] || 'draft'}`]">{{ (record as SaTaskRow).status }}</span>
        </template>
        <template v-if="column.key === 'action'">
          <template v-if="canDetail(record as SaTaskRow)">
            <a style="color: #1677ff; font-weight: 500; margin-right: 10px" @click="goDetail(record as SaTaskRow)">详情</a>
            <a v-if="(record as SaTaskRow).status === '审核通过' && (record as SaTaskRow).reportUploaded === '是'" style="color: #1677ff; font-weight: 500" @click="viewReport(record as SaTaskRow)">查看安评报告附件</a>
            <span v-else style="color: rgba(0, 0, 0, 0.25)">—</span>
          </template>
          <span v-else style="color: rgba(0, 0, 0, 0.25)">—</span>
        </template>
      </template>
    </a-table>

    <!-- 评估对象明细弹窗（树状：大类→设施类型→设施，与编制人端列表同款） -->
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSaTasksStore } from '@/stores/saTasks'
import type { SaTaskRow } from '@/stores/saTasks'
import { message } from 'ant-design-vue'
import { downloadSaReport } from '@/utils/saReportDoc'

defineOptions({ name: 'OrgResultManage' })

const route = useRoute()
const router = useRouter()
const store = useSaTasksStore()

const CURRENT_ORG = '浙江省安全评估有限公司'

const STATUS_OPTIONS = ['待认领', '编制中', '待校核', '待审核', '审核通过', '驳回']
const STATUS_CLASS: Record<string, string> = { 待认领: 'draft', 编制中: 'doing', 待校核: 'check', 待审核: 'audit', 审核通过: 'done', 驳回: 'reject' }
const YEAR_OPTIONS = ['2024', '2025', '2026']

const searchForm = ref({ unitName: '', target: '', year: undefined as string | undefined, status: undefined as string | undefined })

const columns = [
  { title: '序号', key: 'index', width: 56 },
  { title: '委托单位', dataIndex: 'unitName', key: 'unitName', width: 190, ellipsis: true },
  { title: '评估对象', key: 'targets', width: 120 },
  { title: '所属地区', dataIndex: 'region', key: 'region', width: 120, customRender: ({ record }: { record: SaTaskRow }) => record.region || '—' },
  { title: '安全评估年份', dataIndex: 'year', key: 'year', width: 110 },
  { title: '安评机构名称', dataIndex: 'orgName', key: 'orgName', width: 170, ellipsis: true },
  { title: '编制人员', dataIndex: 'editorName', key: 'editorName', width: 90, customRender: ({ record }: { record: SaTaskRow }) => record.editorName || '—' },
  { title: '校核人员', dataIndex: 'checkerName', key: 'checkerName', width: 90, customRender: ({ record }: { record: SaTaskRow }) => record.checkerName || '—' },
  { title: '送审时间', dataIndex: 'submitTime', key: 'submitTime', width: 160, customRender: ({ record }: { record: SaTaskRow }) => record.submitTime || '—' },
  { title: '状态', key: 'status', width: 90 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' as const },
]

// ==================== 列表：默认每页 10 条、按创建时间倒序（与各角色端列表口径一致） ====================
const pagination = ref({ current: 1, pageSize: 10, showTotal: (t: number) => `共${t}条` })

// 本机构任务（安评机构/项目负责人视角：本机构承接的全流程安评任务）
const orgTasks = computed(() => store.tasks.filter(t => t.orgName === CURRENT_ORG))
const filteredData = computed(() => {
  const kw = searchForm.value
  return orgTasks.value.filter(t => {
    if (kw.unitName && !t.unitName.includes(kw.unitName)) return false
    if (kw.target && !t.targets.some(x => x.includes(kw.target))) return false
    if (kw.year && t.year !== kw.year) return false
    if (kw.status && t.status !== kw.status) return false
    return true
  }).slice().sort((a, b) => (b.createTime || '').localeCompare(a.createTime || ''))
})

function canDetail(t: SaTaskRow): boolean {
  // 已送审（待校核及之后）可查看详情（权限表：安全评估管理 → 详情、查看安评报告附件）
  return ['待校核', '待审核', '审核通过', '驳回'].includes(t.status)
}

// ===== 详情（编制详情页 view 模式复用，按当前角色端路由跳转保持身份） =====
function goDetail(t: SaTaskRow) {
  const root = route.meta.saRole === 'leader' ? '/sa-leader' : '/sa-org'
  router.push({ path: `${root}/result/view`, query: { id: String(t.id), mode: 'view' } })
}

// 查看安评报告附件（审核通过任务：生成并下载 Word 报告）
function viewReport(t: SaTaskRow) {
  message.loading({ content: '正在生成安评报告…', class: 'sa-hint-toast' })
  downloadSaReport(t).then(name => {
    message.success({ content: `安评报告已生成并下载：${name}`, class: 'sa-hint-toast' })
  }).catch(() => {
    message.warning({ content: '报告生成失败，请重试。', class: 'sa-hint-toast' })
  })
}

function handleSearch() { pagination.value.current = 1 }
function handleReset() {
  searchForm.value = { unitName: '', target: '', year: undefined, status: undefined }
  pagination.value.current = 1
}

// ===== 评估对象明细（树状，与编制人端列表同款） =====
const targetsVisible = ref(false)
const currentTarget = ref<SaTaskRow | null>(null)
const targetsTitle = computed(() => currentTarget.value ? `评估对象列表（${currentTarget.value.unitName}，共${currentTarget.value.targets.length}条）` : '评估对象列表')
function openTargets(t: SaTaskRow) { currentTarget.value = t; targetsVisible.value = true }
function bigCategoryOf(type: string): '道路' | '桥梁' | '隧道' {
  if (type === '城市道路') return '道路'
  if (['城市桥梁', '人行天桥'].includes(type)) return '桥梁'
  return '隧道'
}
const TYPE_OF: Record<string, string> = { 道路: '城市道路', 桥梁: '城市桥梁', 天桥: '人行天桥', 隧道: '城市隧道', 地道: '人行地道' }
function typeOf(name: string): string {
  if (name.includes('地道') || name.includes('下穿')) return TYPE_OF.地道
  if (name.includes('天桥')) return TYPE_OF.天桥
  if (name.includes('隧道')) return TYPE_OF.隧道
  if (name.includes('桥')) return TYPE_OF.桥梁
  return TYPE_OF.道路
}
function targetTypeText(t: SaTaskRow): string {
  const set = [...new Set(t.targets.map(n => typeOf(n)))]
  return set.join('/')
}
interface TreeNode { title: string; key: string; children?: TreeNode[] }
const targetsTreeData = computed<TreeNode[]>(() => {
  if (!currentTarget.value) return []
  const groups: Record<string, Record<string, string[]>> = {}
  currentTarget.value.targets.forEach(n => {
    const type = typeOf(n)
    const cat = bigCategoryOf(type)
    ;(groups[cat] = groups[cat] || {})[type] = [...(groups[cat][type] || []), n]
  })
  return Object.entries(groups).map(([cat, types]) => ({
    title: `${cat}（${Object.values(types).reduce((a, b) => a + b.length, 0)}）`,
    key: `cat-${cat}`,
    children: Object.entries(types).map(([type, names]) => ({
      title: `${type}（${names.length}）`,
      key: `type-${cat}-${type}`,
      children: names.map(n => ({ title: n, key: `f-${n}` })),
    })),
  }))
})
</script>

<style scoped lang="scss">
.org-result-page {
  .search-bar { background: #fff; padding: 18px 20px 2px; border-radius: 8px; margin-bottom: 16px;
    .search-label { color: rgba(0, 0, 0, 0.65); } }
  :deep(.ant-table-wrapper) { background: #fff; border-radius: 8px; }
}
.status-tag { display: inline-block; padding: 1px 10px; border-radius: 4px; font-size: 12px;
  &.s-draft { color: #8c8c8c; background: #fafafa; }
  &.s-doing { color: #1677ff; background: #e6f4ff; }
  &.s-check { color: #13c2c2; background: #e6fffb; }
  &.s-audit { color: #d48806; background: #fdf6ec; }
  &.s-done { color: #52c41a; background: #f6ffed; }
  &.s-reject { color: #f5222d; background: #fff1f0; } }
.sa-hint-toast :deep(.ant-message-notice-content) { background: #fffbe6 !important; }
</style>
