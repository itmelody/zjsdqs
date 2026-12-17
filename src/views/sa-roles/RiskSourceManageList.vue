<template>
  <div class="risk-manage-page">
    <!-- 搜索区（对齐隐患管理：委托单位/评估主体/所属地区/安评机构/年份/风险源大类） -->
    <div class="search-bar">
      <a-row :gutter="[16, 16]" align="middle">
        <a-col><span class="search-label">委托单位：</span><a-input v-model:value="sForm.unitName" placeholder="请输入" style="width: 160px" /></a-col>
        <a-col><span class="search-label">评估主体：</span><a-input v-model:value="sForm.subject" placeholder="请输入" style="width: 160px" /></a-col>
        <a-col><span class="search-label">所属地区：</span><a-input v-model:value="sForm.region" placeholder="请输入" style="width: 140px" /></a-col>
        <a-col><span class="search-label">安评机构名称：</span><a-input v-model:value="sForm.orgName" placeholder="请输入" style="width: 170px" /></a-col>
        <a-col><span class="search-label">安全评估年份：</span>
          <a-select v-model:value="sForm.year" placeholder="请选择" style="width: 110px" allowClear>
            <a-select-option v-for="y in YEAR_OPTIONS" :key="y" :value="y">{{ y }}</a-select-option>
          </a-select>
        </a-col>
        <a-col><span class="search-label">设施类型：</span>
          <a-select v-model:value="sForm.facType" placeholder="请选择" style="width: 130px" allowClear>
            <a-select-option v-for="u in RISK_FACILITY_GROUPS" :key="u" :value="u">{{ unitShort(u) }}</a-select-option>
          </a-select>
        </a-col>
        <a-col><span class="search-label">风险源大类：</span>
          <a-select v-model:value="sForm.big" placeholder="请选择" style="width: 200px" allowClear show-search option-filter-prop="label">
            <a-select-opt-group v-for="g in bigGroups" :key="g.unit" :label="g.unit">
              <a-select-option v-for="b in g.bigs" :key="`${g.unit}|${b}`" :value="`${g.unit}|${b}`">{{ b }}</a-select-option>
            </a-select-opt-group>
          </a-select>
        </a-col>
        <a-col><a-button type="primary" @click="() => {}">搜索</a-button><a-button style="margin-left: 8px" @click="resetSearch">重置</a-button></a-col>
      </a-row>
    </div>

    <!-- 操作行：导出（与隐患管理/记录管理页导出同款橙色按钮，左置） -->
    <div class="bar-row">
      <a-button class="export-btn" @click="exportList">导出</a-button>
    </div>

    <!-- 风险源列表：审核通过任务的风险源逐条归集（一行一标注） -->
    <a-table
      :data-source="filteredRows"
      :columns="columns"
      :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }"
      size="middle"
      bordered
      row-key="key"
      :scroll="{ x: 'max-content' }"
      :locale="{ emptyText: '暂无风险源' }"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">{{ index + 1 }}</template>
        <!-- 大类/小类：多个时用分号分隔并逐条换行显示（无序号） -->
        <template v-else-if="column.key === 'big'">
          <div class="rs-line-list">
            <div v-for="(b, i) in (record as RsRow).big" :key="i">{{ b }}{{ i < (record as RsRow).big.length - 1 ? '；' : '' }}</div>
          </div>
        </template>
        <template v-else-if="column.key === 'small'">
          <div class="rs-line-list">
            <div v-for="(sm, i) in (record as RsRow).small" :key="i">{{ sm }}{{ i < (record as RsRow).small.length - 1 ? '；' : '' }}</div>
          </div>
        </template>
        <template v-else-if="column.key === 'note'">
          <span class="rs-note">{{ (record as RsRow).note || '—' }}</span>
        </template>
        <template v-else-if="column.key === 'action'">
          <a class="act-link" style="margin-left: 0" @click="openDetail(record as RsRow)">详情</a>
        </template>
      </template>
    </a-table>

    <!-- 风险源详情弹窗（隐患详情同款风格：蓝字标题+短下划线；左栏字段+大类/小类/备注，右栏内嵌只读地图） -->
    <a-modal v-model:open="detailVisible" width="1040px" :footer="null" class="rs-detail-modal">
      <template #title>
        <div class="hd-title">风险源详情<div class="hd-title-line"></div></div>
      </template>
      <div v-if="current" class="rs-detail">
        <div class="dz-title">{{ current.subject }}</div>
        <!-- 左右双栏：左=主体上下文字段与大类/小类/备注，右=内嵌只读地图（设施线路+全部风险源标注） -->
        <div class="rs-detail-cols">
          <div class="rs-info-col">
            <div class="dz-pair">
              <div class="dz-item"><span class="dz-label">委托单位</span><span class="dz-value">{{ current.unitName }}</span></div>
              <div class="dz-item"><span class="dz-label">所属地区</span><span class="dz-value">{{ current.region || '—' }}</span></div>
            </div>
            <div class="dz-pair">
              <div class="dz-item"><span class="dz-label">安全评估年份</span><span class="dz-value">{{ current.year }}</span></div>
              <div class="dz-item"><span class="dz-label">设施类型</span><span class="dz-value">{{ unitShort(current.unit) }}</span></div>
            </div>
            <div class="dz-item dz-item-block">
              <span class="dz-label">安评机构名称</span><span class="dz-value rs-org">{{ current.orgName }}</span>
            </div>
            <div class="rs-block">
              <div class="rs-block-label">风险源大类：</div>
              <div class="rs-lines">
                <div v-for="(b, i) in current.big" :key="i">{{ b }}{{ i < current.big.length - 1 ? '；' : '' }}</div>
              </div>
            </div>
            <div class="rs-block">
              <div class="rs-block-label">风险源小类：</div>
              <div class="rs-lines">
                <div v-for="(sm, i) in current.small" :key="i">{{ sm }}{{ i < current.small.length - 1 ? '；' : '' }}</div>
              </div>
            </div>
            <div class="rs-block">
              <div class="rs-block-label">备注：</div>
              <div class="rs-lines dz-value">{{ current.note || '—' }}</div>
            </div>
          </div>
          <div class="rs-map-col">
            <RiskMapEmbedded
              :subject="current.subject"
              :region="current.region"
              :facility-type="current.facilityType"
              :marks="currentMarks"
            />
          </div>
        </div>
      </div>
      <div class="rs-detail-footer">
        <a-button @click="detailVisible = false">关 闭</a-button>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'
import { useSaTasksStore } from '@/stores/saTasks'
import { collectRiskSources, maintainerOfUnit, type RsRow } from '@/utils/saHazardData'
import { loadRiskConfig, evalUnitOfCategory, RISK_FACILITY_GROUPS, type RiskMark } from '@/utils/saRiskSourceData'
import RiskMapEmbedded from './RiskMapEmbedded.vue'

defineOptions({ name: 'RiskSourceManageList' })

// 数据范围与隐患管理同口径：政府端（government+__GOV_ALL__）全量审核通过任务；
// 养护单位（maintainer）本养护单位关联任务；安评机构各角色（editor/checker/auditor/org/leader）本机构任务
const props = defineProps<{ role: 'editor' | 'checker' | 'auditor' | 'maintainer' | 'government'; maintainerUnit?: string }>()

const CURRENT_ORG = '浙江省安全评估有限公司'
const store = useSaTasksStore()

const YEAR_OPTIONS = ['2024', '2025', '2026']

// 设施类型口径与「重要风险源配置」联动：三类（道路/桥梁/隧道）；
// 行数据 unit 为归并单元（人行天桥→城市桥梁、人行地道→城市隧道），展示层统一映射短名
const RS_UNIT_SHORT: Record<string, string> = { 城市道路: '道路', 城市桥梁: '桥梁', 城市隧道: '隧道' }
const unitShort = (u: string): string => RS_UNIT_SHORT[u] || u

const sForm = ref({
  unitName: '', subject: '', region: '', orgName: '',
  year: undefined as string | undefined,
  facType: undefined as string | undefined,
  big: undefined as string | undefined,
})

const columns = [
  { title: '序号', key: 'index', width: 56, fixed: 'left' as const, align: 'center' as const },
  { title: '委托单位', dataIndex: 'unitName', key: 'unitName', width: 170, ellipsis: true },
  { title: '评估主体', dataIndex: 'subject', key: 'subject', width: 150, ellipsis: true },
  { title: '所属地区', dataIndex: 'region', key: 'region', width: 120, customRender: ({ record }: { record: RsRow }) => record.region || '—' },
  { title: '安评机构名称', dataIndex: 'orgName', key: 'orgName', width: 170, ellipsis: true },
  { title: '安全评估年份', dataIndex: 'year', key: 'year', width: 100, align: 'center' as const },
  { title: '设施类型', dataIndex: 'unit', key: 'unit', width: 100, align: 'center' as const, customRender: ({ text }: { text: string }) => unitShort(text) },
  { title: '风险源大类', key: 'big', width: 210 },
  { title: '风险源小类', key: 'small', width: 330 },
  { title: '备注', key: 'note', width: 200 },
  { title: '操作', key: 'action', width: 70, fixed: 'right' as const, align: 'center' as const },
]

// 归集：审核通过任务的全部风险源标注（一行一条；按角色取数据范围）
const collected = computed(() => {
  const scopedTasks = props.role === 'government' && props.maintainerUnit === '__GOV_ALL__'
    ? store.tasks.filter(t => t.status === '审核通过')
    : props.role === 'maintainer'
      ? store.tasks.filter(t => maintainerOfUnit(t.unitName) === props.maintainerUnit)
      : store.tasks.filter(t => t.orgName === CURRENT_ORG)
  return collectRiskSources(scopedTasks)
})

const allRows = computed(() => collected.value.rows)

// 大类筛选下拉：按评估单元分组（道路/桥梁/隧道），同名大类「外部环境影响」桥/隧各组内出现互不混淆
// 组只展示归集数据实际出现的单元；选项值 = 单元|大类（跨单元同名大类互不干扰）
const bigGroups = computed(() => {
  const presentUnits = new Set(allRows.value.map(r => r.unit))   // 归集数据实际出现的单元
  const presentBigs = new Set(allRows.value.flatMap(r => r.big))   // 归集数据实际出现的大类（无数据的大类不出项）
  const UNIT_ORDER = ['城市道路', '城市桥梁', '城市隧道']
  const groups: { unit: string; bigs: string[] }[] = []
  UNIT_ORDER.filter(u => presentUnits.has(u)).forEach(u => {
    const bigs: string[] = []
    loadRiskConfig().forEach(c => {
      if (!evalUnitOfCategory(c, u) || !presentBigs.has(c.big) || bigs.includes(c.big)) return
      bigs.push(c.big)
    })
    if (bigs.length) groups.push({ unit: u, bigs })
  })
  return groups
})

const filteredRows = computed(() => allRows.value.filter(r => {
  if (sForm.value.unitName && !r.unitName.includes(sForm.value.unitName)) return false
  if (sForm.value.subject && !r.subject.includes(sForm.value.subject)) return false
  if (sForm.value.region && !(r.region || '').includes(sForm.value.region)) return false
  if (sForm.value.orgName && !r.orgName.includes(sForm.value.orgName)) return false
  if (sForm.value.year && r.year !== sForm.value.year) return false
  // 设施类型筛选与配置页同口径（三类归并）：unit 即归并单元，直接比对
  if (sForm.value.facType && r.unit !== sForm.value.facType) return false
  // 风险源大类筛选：选项值「单元|大类」，行命中 = 同单元且大类列表包含（同名大类跨单元互不干扰）
  if (sForm.value.big) {
    const sep = sForm.value.big.indexOf('|')
    const unit = sForm.value.big.slice(0, sep)
    const big = sForm.value.big.slice(sep + 1)
    if (r.unit !== unit || !(r.big || []).includes(big)) return false
  }
  return true
}))

function resetSearch() {
  sForm.value = { unitName: '', subject: '', region: '', orgName: '', year: undefined, facType: undefined, big: undefined }
}

// 导出（当前筛选结果；大类/小类多条用分号分隔，CSV BOM 防乱码）
function exportList() {
  const header = ['序号', '委托单位', '评估主体', '所属地区', '安评机构名称', '安全评估年份', '设施类型', '风险源大类', '风险源小类', '备注']
  const rows = filteredRows.value.map((r, i) => [
    String(i + 1), r.unitName, r.subject, r.region || '', r.orgName, r.year, unitShort(r.unit),
    r.big.join('；'), r.small.join('；'), r.note || '',
  ])
  const esc = (v: string) => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
  const csv = '\ufeff' + [header, ...rows].map(row => row.map(esc).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '安全评估风险源.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  message.success({ content: '导出成功', class: 'sa-hint-toast' })
}

// ===== 详情弹窗（点行「详情」打开：主体上下文 + 大类/小类/备注 + 内嵌只读地图） =====
const detailVisible = ref(false)
const current = ref<RsRow | null>(null)
function openDetail(r: RsRow) {
  current.value = r
  detailVisible.value = true
}

// 内嵌地图数据：该主体的全部风险源标注（同任务同主体）
const currentMarks = computed<RiskMark[]>(() => {
  if (!current.value) return []
  const marksKey = `${current.value.taskId}|${current.value.facilityType}||${current.value.subject}`
  return collected.value.marksOf[marksKey] || []
})
</script>

<style scoped lang="scss">
.risk-manage-page { background: #fff; padding: 20px; border-radius: 8px; }
.search-bar { margin-bottom: 16px; padding: 16px; background: #fafafa; border-radius: 4px; .search-label { font-size: 14px; color: rgba(0, 0, 0, 0.85); margin-right: 4px; } }
// 操作行：导出按钮（与隐患/记录管理页导出同款橙色）
.bar-row { display: flex; align-items: center; margin-bottom: 16px; }
.export-btn { background: #e6a23c; border-color: #e6a23c; color: #fff; font-weight: 500;
  &:hover { background: #f0a94e; border-color: #f0a94e; } }
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
.act-link { color: #1677ff; font-weight: 500; margin-left: 10px; }
// 大类/小类逐条编号分行（附录B条目长，全文可见）
.rs-line-list { color: rgba(0, 0, 0, 0.75); line-height: 21px; text-align: left; }
// 备注列：限制 2 行高度溢出省略（详情弹窗可见全文）
.rs-note { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; word-break: break-all; color: rgba(0, 0, 0, 0.65); }
// 详情弹窗（隐患详情同款风格）
.hd-title { font-size: 16px; font-weight: 600; color: #1677ff; line-height: 1.2; padding-top: 2px;
  .hd-title-line { width: 64px; height: 3px; background: #1677ff; border-radius: 2px; margin-top: 6px; } }
.rs-detail { font-size: 13.5px; }
// 评估主体名（弹窗顶部标题）：字号加大更显眼
.dz-title { color: #1677ff; font-weight: 600; font-size: 18px; line-height: 1.6; margin: 2px 0 14px; }
.dz-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin-bottom: 8px; }
.dz-item { display: flex; align-items: baseline; gap: 8px; min-width: 0;
  .dz-label { flex-shrink: 0; color: rgba(0, 0, 0, 0.5); } }
.dz-label { color: rgba(0, 0, 0, 0.5); }
.dz-value { color: rgba(0, 0, 0, 0.85); word-break: break-all; }
// 安评机构名称：独占一行不换行（超长省略，避免长机构名折行）
.dz-item-block { margin-bottom: 8px; }
.rs-org { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; word-break: keep-all; }
.rs-block { display: flex; gap: 8px; margin-top: 12px; align-items: flex-start; }
.rs-block-label { flex-shrink: 0; color: rgba(0, 0, 0, 0.5); }
.rs-lines { flex: 1; min-width: 0; color: rgba(0, 0, 0, 0.85); line-height: 22px; word-break: break-all; }
// 详情双栏：左信息右地图（地图 400px 高，左栏与地图顶部对齐）
.rs-detail-cols { display: grid; grid-template-columns: minmax(300px, 5fr) minmax(380px, 6fr); gap: 20px; align-items: stretch; }
.rs-map-col { min-width: 0; }
.rs-detail-footer { display: flex; justify-content: center; margin-top: 20px; }
</style>
