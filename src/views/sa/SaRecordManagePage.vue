<template>
  <!-- 政府端·安全评估记录管理：全部安评任务的记录查看视角（详情/查看安评报告附件/导出） -->
  <div class="gov-record-page">
    <!-- 搜索区 -->
    <div class="search-bar">
      <a-row :gutter="[16, 16]" align="middle">
        <a-col><span class="search-label">委托单位：</span><a-input v-model:value="searchForm.unitName" placeholder="请输入" style="width: 170px" /></a-col>
        <a-col><span class="search-label">所属地区：</span><a-select v-model:value="searchForm.region" placeholder="请选择" style="width: 140px" allowClear><a-select-option v-for="r in REGION_OPTIONS" :key="r" :value="r">{{ r }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">评估对象：</span><a-input v-model:value="searchForm.target" placeholder="请输入" style="width: 180px" /></a-col>
        <a-col><span class="search-label">安全评估年份：</span><a-select v-model:value="searchForm.year" placeholder="请选择" style="width: 120px" allowClear><a-select-option v-for="y in YEAR_OPTIONS" :key="y" :value="y">{{ y }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">状态：</span><a-select v-model:value="searchForm.status" placeholder="请选择" style="width: 120px" allowClear><a-select-option v-for="s in STATUS_OPTIONS" :key="s" :value="s">{{ s }}</a-select-option></a-select></a-col>
        <a-col><a-button type="primary" @click="() => {}">搜索</a-button><a-button style="margin-left: 8px" @click="handleReset">重置</a-button></a-col>
      </a-row>
    </div>

    <!-- 操作行：导出 -->
    <div class="bar-row">
      <span class="bar-count">共{{ filteredData.length }}条安评记录</span>
      <a-button @click="handleExport"><ExportOutlined /> 导出</a-button>
    </div>

    <!-- 任务列表（全部任务，政府查看视角） -->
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
          <a style="color: #1677ff; font-weight: 500" @click="goDetail(record as SaTaskRow)">详情</a>
          <a v-if="(record as SaTaskRow).status === '审核通过' && (record as SaTaskRow).reportUploaded === '是'" class="act-link" @click="viewReport(record as SaTaskRow)">查看安评报告附件</a>
        </template>
      </template>
    </a-table>

    <!-- 评估对象明细弹窗（树状，与其他端同款） -->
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
import { useRouter } from 'vue-router'
import { useSaTasksStore } from '@/stores/saTasks'
import type { SaTaskRow } from '@/stores/saTasks'
import { message } from 'ant-design-vue'
import { ExportOutlined } from '@ant-design/icons-vue'
import { downloadSaReport } from '@/utils/saReportDoc'

defineOptions({ name: 'SaRecordManagePage' })

const REGION_OPTIONS = ['杭州市', '宁波市', '温州市', '嘉兴市', '湖州市', '绍兴市', '金华市', '衢州市', '舟山市', '台州市', '丽水市']
const STATUS_OPTIONS = ['待认领', '编制中', '待校核', '待审核', '审核通过', '驳回']
const STATUS_CLASS: Record<string, string> = { 待认领: 'draft', 编制中: 'doing', 待校核: 'check', 待审核: 'audit', 审核通过: 'done', 驳回: 'reject' }
const YEAR_OPTIONS = ['2024', '2025', '2026']

const router = useRouter()
const store = useSaTasksStore()
const searchForm = ref({ unitName: '', region: undefined as string | undefined, target: '', year: undefined as string | undefined, status: undefined as string | undefined })

const columns = [
  { title: '序号', key: 'index', width: 56 },
  { title: '委托单位', dataIndex: 'unitName', key: 'unitName', width: 190, ellipsis: true },
  { title: '评估对象', key: 'targets', width: 130 },
  { title: '所属地区', dataIndex: 'region', key: 'region', width: 120, customRender: ({ record }: { record: SaTaskRow }) => record.region || '—' },
  { title: '安全评估年份', dataIndex: 'year', key: 'year', width: 110 },
  { title: '安评机构名称', dataIndex: 'orgName', key: 'orgName', width: 170, ellipsis: true },
  { title: '编制人员', dataIndex: 'editorName', key: 'editorName', width: 90, customRender: ({ record }: { record: SaTaskRow }) => record.editorName || '—' },
  { title: '校核人员', dataIndex: 'checkerName', key: 'checkerName', width: 90, customRender: ({ record }: { record: SaTaskRow }) => record.checkerName || '—' },
  { title: '审核人员', dataIndex: 'auditorName', key: 'auditorName', width: 90, customRender: ({ record }: { record: SaTaskRow }) => record.auditorName || '—' },
  { title: '送审时间', dataIndex: 'submitTime', key: 'submitTime', width: 160, customRender: ({ record }: { record: SaTaskRow }) => record.submitTime || '—' },
  { title: '状态', key: 'status', width: 90 },
  { title: '操作', key: 'action', width: 210, fixed: 'right' as const },
]

// 政府视角：全部任务（不限机构）
const filteredData = computed(() => store.tasks.filter(t => {
  if (searchForm.value.unitName && !t.unitName.includes(searchForm.value.unitName)) return false
  if (searchForm.value.region && !(t.region || '').includes(searchForm.value.region)) return false
  if (searchForm.value.target && !t.targets.some(x => x.includes(searchForm.value.target))) return false
  if (searchForm.value.year && t.year !== searchForm.value.year) return false
  if (searchForm.value.status && t.status !== searchForm.value.status) return false
  return true
}))

// 详情（编制详情页 view 模式复用；from=gov 标记政府端来源：详情/基本情况表单内的返回按钮跳回政府端记录管理，避免身份漂移到编制人端）
function goDetail(t: SaTaskRow) {
  router.push({ path: '/sa-editor/result/view', query: { id: String(t.id), mode: 'view', from: 'gov' } })
}

function viewReport(t: SaTaskRow) {
  message.loading({ content: '正在生成安评报告…', class: 'sa-hint-toast' })
  downloadSaReport(t).then(name => {
    message.success({ content: `安评报告已生成并下载：${name}`, class: 'sa-hint-toast' })
  }).catch(() => {
    message.warning({ content: '报告生成失败，请重试。', class: 'sa-hint-toast' })
  })
}

function handleExport() {
  const header = ['序号', '委托单位', '评估对象', '所属地区', '安全评估年份', '安评机构名称', '编制人员', '校核人员', '审核人员', '送审时间', '状态']
  const rows = filteredData.value.map((t, i) => [String(i + 1), t.unitName, t.targets.join('、'), t.region || '', t.year, t.orgName, t.editorName || '—', t.checkerName || '—', t.auditorName || '—', t.submitTime || '—', t.status])
  const esc = (v: string) => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
  const csv = '\ufeff' + [header, ...rows].map(r => r.map(esc).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '安全评估记录.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  message.success({ content: '导出成功', class: 'sa-hint-toast' })
}

// ===== 评估对象明细（树状，与其他端同款） =====
const targetsVisible = ref(false)
const currentTarget = ref<SaTaskRow | null>(null)
const targetsTitle = computed(() => currentTarget.value ? `评估对象列表（${currentTarget.value.unitName}，共${currentTarget.value.targets.length}条）` : '评估对象列表')
function openTargets(t: SaTaskRow) { currentTarget.value = t; targetsVisible.value = true }
function bigCategoryOf(type: string): '道路' | '桥梁' | '隧道' {
  if (type === '城市道路') return '道路'
  if (['城市桥梁', '人行天桥'].includes(type)) return '桥梁'
  return '隧道'
}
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

function handleReset() { searchForm.value = { unitName: '', region: undefined, target: '', year: undefined, status: undefined } }
</script>

<style scoped lang="scss">
.gov-record-page { background: #fff; padding: 20px; border-radius: 8px; }
.search-bar { margin-bottom: 16px; padding: 16px; background: #fafafa; border-radius: 4px; .search-label { font-size: 14px; color: rgba(0, 0, 0, 0.85); margin-right: 4px; } }
.bar-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;
  .bar-count { font-size: 13.5px; color: rgba(0, 0, 0, 0.65); } }
.act-link { margin-left: 10px; color: #1677ff; font-weight: 500; }
.status-tag { display: inline-block; padding: 1px 10px; border-radius: 4px; font-size: 12px;
  &.s-draft { color: #8c8c8c; background: #f5f5f5; }
  &.s-doing { color: #1677ff; background: #e6f4ff; }
  &.s-check { color: #13c2c2; background: #e6fffb; }
  &.s-audit { color: #fa8c16; background: #fff7e6; }
  &.s-done { color: #52c41a; background: #f6ffed; }
  &.s-reject { color: #ff4d4f; background: #fff2f0; } }
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
</style>
