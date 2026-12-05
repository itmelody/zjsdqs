<template>
  <div class="eval-page">
    <div class="card">
      <div class="page-header"><h3>{{ title }}</h3></div>

      <!-- 筛选区 -->
      <div class="filter-bar">
        <div class="filter-item">
          <span class="filter-label">{{ facilityLabel }}</span>
          <a-input v-model:value="filters.facilityName" :placeholder="`请输入${facilityLabel}`" allow-clear style="width: 180px" />
        </div>
        <div class="filter-item">
          <span class="filter-label">归属地区</span>
          <a-select v-model:value="filters.region" placeholder="请选择归属地区" allow-clear style="width: 180px" show-search>
            <a-select-option v-for="r in regionOptions" :key="r" :value="r">{{ r }}</a-select-option>
          </a-select>
        </div>
        <template v-if="isBridge && filterExpanded">
          <div class="filter-item">
            <span class="filter-label">养护类别</span>
            <a-select v-model:value="filters.maintainGrade" placeholder="请选择" allow-clear style="width: 140px">
              <a-select-option v-for="m in maintainCategoryOptions" :key="m.value" :value="m.value">{{ m.label }}</a-select-option>
            </a-select>
          </div>
        </template>
        <template v-if="filterExpanded">
          <div class="filter-item">
            <span class="filter-label">整改类型</span>
            <a-select v-model:value="filters.rectifyType" placeholder="请选择" allow-clear style="width: 160px">
              <a-select-option v-for="t in rectifyTypeOptions" :key="t" :value="t">{{ t }}</a-select-option>
            </a-select>
          </div>
        </template>
        <div class="filter-item">
          <span class="filter-label">整改完成状态</span>
          <a-select v-model:value="filters.rectifyStatus" placeholder="请选择" allow-clear style="width: 140px">
            <a-select-option v-for="s in rectifyStatusOptions" :key="s" :value="s">{{ s }}</a-select-option>
          </a-select>
        </div>
        <div class="filter-actions">
          <a-button @click="handleReset">重置</a-button>
          <a-button type="primary" @click="handleSearch">搜索</a-button>
        </div>
        <a-button type="link" @click="filterExpanded = !filterExpanded">
          {{ filterExpanded ? '收起' : '展开' }}
          <UpOutlined v-if="filterExpanded" /><DownOutlined v-else />
        </a-button>
      </div>

      <a-divider style="margin: 12px 0" />

      <!-- 操作栏（隐患整改无新增，数据来自检测评价） -->
      <div class="table-toolbar">
        <div class="toolbar-left">
          <a-button @click="handleExport"><ExportOutlined /> 导出</a-button>
        </div>
        <div class="toolbar-right">
          <a-tooltip title="刷新"><ReloadOutlined class="tool-icon" @click="handleRefresh" /></a-tooltip>
          <a-tooltip title="设置"><SettingOutlined class="tool-icon" @click="msg.info('列设置（演示）')" /></a-tooltip>
        </div>
      </div>

      <!-- 数据表格 -->
      <a-table
        :columns="columns"
        :data-source="pagedData"
        :pagination="pagination"
        size="middle"
        row-key="key"
        class="eval-table"
        @change="onTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'detectType'">
            <a-tag>{{ record.detectType }}</a-tag>
          </template>
          <template v-else-if="column.key === 'evalLevel'">
            <span v-if="record.evalLevel" :class="`grade-${record.evalLevel}`">{{ record.evalLevel }}</span>
            <span v-else>—</span>
          </template>
          <template v-else-if="column.key === 'afterLevel'">
            <span v-if="record.afterLevel" :class="`grade-${record.afterLevel}`">{{ record.afterLevel }}</span>
            <span v-else>/</span>
          </template>
          <template v-else-if="column.key === 'rectifyDate'">
            {{ record.rectifyDate || '/' }}
          </template>
          <template v-else-if="column.key === 'rectifyStatus'">
            <a-tag :color="record.rectifyStatus === '已完成' ? 'success' : 'warning'">{{ record.rectifyStatus }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <div class="action-btns">
              <a-button type="link" size="small" @click="handleView(record)">查看</a-button>
              <a-button v-if="record.rectifyStatus !== '已完成'" type="link" size="small" @click="handleEdit(record)">编辑</a-button>
            </div>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 查看/编辑风险清单弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="(formMode === 'view' ? '查看' : '编辑') + title.replace('隐患整改', '风险清单')"
      :footer="null"
      width="1000px"
      class="add-modal edit-modal"
      @cancel="modalVisible = false"
    >
      <div class="edit-form" v-if="editItem">
        <a-divider orientation="left" plain>基础信息</a-divider>
        <div class="form-grid">
          <div class="form-field">
            <label>检测名称：</label>
            <a-input v-model:value="editItem.detectName" disabled />
          </div>
          <div class="form-field">
            <label>{{ facilityLabel }}：</label>
            <a-input v-model:value="editItem.facilityName" disabled />
          </div>
          <div class="form-field">
            <label>归属地区：</label>
            <a-input :value="editItem.region" disabled />
          </div>
          <div class="form-field">
            <label>检测时间：</label>
            <a-date-picker :value="editItem.detectDate" style="width: 100%" value-format="YYYY-MM-DD" disabled />
          </div>
          <div class="form-field">
            <label>检测周期：</label>
            <a-input :value="`${editItem.cycleValue} ${editItem.cycleUnit}`" disabled />
          </div>
          <div class="form-field">
            <label>检测单位：</label>
            <a-input v-model:value="editItem.detectUnit" disabled />
          </div>
          <div class="form-field">
            <label>负责人：</label>
            <a-input v-model:value="editItem.leader" disabled />
          </div>
          <div class="form-field">
            <label>检测类型：</label>
            <a-input :value="editItem.detectType" disabled />
          </div>
          <div v-if="isBridge" class="form-field">
            <label>养护类别：</label>
            <a-input :value="editItem.maintainGrade" disabled />
          </div>
          <div v-if="isRoad" class="form-field">
            <label>道路PQI：</label>
            <a-input :value="editItem.pqi" disabled />
          </div>
          <div v-if="isBridge" class="form-field">
            <label>桥梁BCI：</label>
            <a-input :value="editItem.bci" disabled />
          </div>
          <div class="form-field">
            <label>{{ evalLevelLabel }}：</label>
            <a-input :value="editItem.evalLevel" disabled />
          </div>
          <div class="form-field">
            <label>定期检测报告：</label>
            <div class="report-area">
              <a-tag v-if="editItem.report" color="blue">{{ editItem.report }}</a-tag>
              <span v-else>—</span>
            </div>
          </div>
        </div>

        <a-divider orientation="left" plain>隐患与整改</a-divider>
        <div class="form-grid">
          <div class="form-field full">
            <label>主要问题：</label>
            <a-textarea v-model:value="editItem.mainProblem" placeholder="请输入" :rows="2" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>发现时间：</label>
            <a-date-picker v-model:value="editItem.foundDate" placeholder="请选择日期" style="width: 100%" value-format="YYYY-MM-DD" :disabled="isView" />
          </div>
          <div class="form-field full">
            <label>已开展整治/管控措施：</label>
            <a-textarea v-model:value="editItem.measure" placeholder="请输入" :rows="2" :disabled="isView" />
          </div>
          <div class="form-field full">
            <label>下步整改措施：</label>
            <a-textarea v-model:value="editItem.nextMeasure" placeholder="请输入" :rows="2" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>计划完成整改时间：</label>
            <a-date-picker v-model:value="editItem.planDate" placeholder="请选择日期" style="width: 100%" value-format="YYYY-MM-DD" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>整改类型：</label>
            <a-select v-model:value="editItem.rectifyType" placeholder="请选择" :disabled="isView">
              <a-select-option v-for="t in rectifyTypeOptions" :key="t" :value="t">{{ t }}</a-select-option>
            </a-select>
          </div>
          <div class="form-field">
            <label>整改完成状态：</label>
            <a-select v-model:value="editItem.rectifyStatus" placeholder="请选择" :disabled="isView">
              <a-select-option v-for="s in rectifyStatusOptions" :key="s" :value="s">{{ s }}</a-select-option>
            </a-select>
          </div>
        </div>

        <!-- 已完成：销号信息（线上完成后展示） -->
        <template v-if="editItem.rectifyStatus === '已完成'">
          <a-divider orientation="left" plain>整改销号</a-divider>
          <div class="form-grid">
            <div class="form-field">
              <label>整改销号日期：</label>
              <a-date-picker v-model:value="editItem.rectifyDate" placeholder="请选择日期" style="width: 100%" value-format="YYYY-MM-DD" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>整改后评级：</label>
              <a-select v-model:value="editItem.afterLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
            <div class="form-field">
              <label>销号申请：</label>
              <div class="report-area">
                <a-tag v-if="editItem.closeApply" color="blue">{{ editItem.closeApply }}</a-tag>
                <a-upload v-else-if="!isView" :file-list="[]" :before-upload="(f: File) => { editItem!.closeApply = f.name; return false }" accept=".pdf,.jpg,.png">
                  <a-button size="small"><UploadOutlined /> 文件上传</a-button>
                </a-upload>
              </div>
            </div>
            <div class="form-field">
              <label>整改后评级报告：</label>
              <div class="report-area">
                <a-tag v-if="editItem.afterReport" color="blue">{{ editItem.afterReport }}</a-tag>
                <a-upload v-else-if="!isView" :file-list="[]" :before-upload="(f: File) => { editItem!.afterReport = f.name; return false }" accept=".pdf,.jpg,.png">
                  <a-button size="small"><UploadOutlined /> 文件上传</a-button>
                </a-upload>
              </div>
            </div>
          </div>
        </template>

        <div class="modal-actions" v-if="!isView">
          <a-button type="primary" @click="handleSubmit">提 交</a-button>
          <a-button @click="handleResetRow">重 置</a-button>
          <a-button @click="modalVisible = false">关 闭</a-button>
        </div>
        <div class="modal-actions" v-else>
          <a-button type="primary" @click="modalVisible = false">关 闭</a-button>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { message as msg } from 'ant-design-vue'
import {
  ExportOutlined, ReloadOutlined, SettingOutlined, UpOutlined, DownOutlined, UploadOutlined,
} from '@ant-design/icons-vue'
import {
  rectifyTypeOptions, rectifyStatusOptions,
} from '@/utils/mockInspectionData'
import type { RiskRectifyItem } from '@/utils/mockInspectionData'
import { regionOptions as allRegions, maintainCategoryOptions } from '@/utils/mockData'

const props = withDefaults(defineProps<{
  title: string // 道路隐患整改
  facilityLabel: string // 道路名称/桥梁名称/隧道名称
  list: RiskRectifyItem[]
  onUpdate: (key: string, patch: Partial<RiskRectifyItem>) => void
  facilityType?: 'road' | 'bridge' | 'tunnel'
}>(), { facilityType: 'road' })

const isRoad = computed(() => props.facilityType === 'road')
const isBridge = computed(() => props.facilityType === 'bridge')
const evalLevelLabel = computed(() => (isRoad.value ? '道路评价等级' : isBridge.value ? '桥梁评价等级' : '隧道评价等级'))
const gradesE = ['A', 'B', 'C', 'D', 'E']

const regionOptions = computed(() => {
  const set = new Set<string>([...allRegions.map((r) => r.value), ...props.list.map((i) => i.region)])
  return [...set]
})

// 列表数据用 ref 包装引用（mock 数组非响应式，更新后替换引用触发 computed 重算）
const tableData = ref(props.list)
const refreshTable = () => { tableData.value = [...props.list] }

// ---------- 列表 ----------
const columns = computed(() => {
  const cols: Array<Record<string, any>> = [
    { title: '检测名称', dataIndex: 'detectName', key: 'detectName', ellipsis: true },
    { title: props.facilityLabel, dataIndex: 'facilityName', key: 'facilityName', ellipsis: true },
    { title: '归属地区', dataIndex: 'region', key: 'region', width: 130 },
    { title: '检测时间', dataIndex: 'detectDate', key: 'detectDate', width: 105 },
    { title: '检测类型', dataIndex: 'detectType', key: 'detectType', width: 95 },
  ]
  if (isBridge.value) {
    cols.push({ title: '养护类别', dataIndex: 'maintainGrade', key: 'maintainGrade', width: 100 })
  }
  cols.push(
    { title: evalLevelLabel.value, dataIndex: 'evalLevel', key: 'evalLevel', width: 110 },
    { title: '整改类型', dataIndex: 'rectifyType', key: 'rectifyType', width: 140 },
    { title: '整改完成状态', dataIndex: 'rectifyStatus', key: 'rectifyStatus', width: 110 },
    { title: '整改销号日期', dataIndex: 'rectifyDate', key: 'rectifyDate', width: 110 },
    { title: '整改后评级', dataIndex: 'afterLevel', key: 'afterLevel', width: 100 },
    { title: '操作', key: 'action', width: 130 },
  )
  return cols
})

const filters = reactive({
  facilityName: '', region: undefined as string | undefined,
  rectifyType: undefined as string | undefined, rectifyStatus: undefined as string | undefined,
  maintainGrade: undefined as string | undefined,
})
const filterExpanded = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const filteredData = computed(() =>
  tableData.value.filter((item) => {
    if (filters.facilityName && !item.facilityName.includes(filters.facilityName)) return false
    if (filters.region && item.region !== filters.region) return false
    if (filters.rectifyType && item.rectifyType !== filters.rectifyType) return false
    if (filters.rectifyStatus && item.rectifyStatus !== filters.rectifyStatus) return false
    if (filters.maintainGrade && item.maintainGrade !== filters.maintainGrade) return false
    return true
  }),
)
const pagedData = computed(() => filteredData.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value))
const pagination = computed(() => ({
  current: currentPage.value, pageSize: pageSize.value, total: filteredData.value.length,
  showTotal: (t: number) => `共${t}条`, showSizeChanger: true, showQuickJumper: true,
}))
const onTableChange = (pag: any) => { currentPage.value = pag.current; pageSize.value = pag.pageSize }
const handleSearch = () => { currentPage.value = 1; msg.success('查询完成') }
const handleReset = () => {
  filters.facilityName = ''; filters.region = undefined
  filters.rectifyType = undefined; filters.rectifyStatus = undefined; filters.maintainGrade = undefined
  currentPage.value = 1
}
const handleRefresh = () => { msg.success('已刷新') }

const handleExport = () => {
  const header = [ '检测名称', props.facilityLabel, '归属地区', '检测时间', '检测类型',
    ...(isBridge.value ? ['养护类别'] : []), evalLevelLabel.value, '整改类型', '整改完成状态', '整改销号日期', '整改后评级']
  const rows = filteredData.value.map((r) => [
    r.detectName, r.facilityName, r.region, r.detectDate, r.detectType,
    ...(isBridge.value ? [r.maintainGrade || ''] : []), r.evalLevel, r.rectifyType, r.rectifyStatus, r.rectifyDate, r.afterLevel,
  ])
  const csv = '\ufeff' + [header, ...rows].map((r) => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${props.title}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
  msg.success('导出成功')
}

// ---------- 查看/编辑 ----------
const modalVisible = ref(false)
const formMode = ref<'edit' | 'view'>('edit')
const editItem = ref<RiskRectifyItem | null>(null)
const isView = computed(() => formMode.value === 'view')

const openModal = (record: RiskRectifyItem, mode: 'edit' | 'view') => {
  editItem.value = JSON.parse(JSON.stringify(record))
  formMode.value = mode
  modalVisible.value = true
}
const handleView = (record: RiskRectifyItem) => openModal(record, 'view')
const handleEdit = (record: RiskRectifyItem) => openModal(record, 'edit')
const handleSubmit = () => {
  if (!editItem.value) return
  if (editItem.value.rectifyStatus === '已完成') {
    if (!editItem.value.rectifyDate) return msg.warning('请选择整改销号日期')
    if (!editItem.value.afterLevel) return msg.warning('请选择整改后评级')
  }
  props.onUpdate(editItem.value.key, editItem.value)
  refreshTable()
  msg.success('提交成功')
  modalVisible.value = false
}
const handleResetRow = () => {
  if (!editItem.value) return
  const origin = props.list.find((i) => i.key === editItem.value!.key)
  if (origin) editItem.value = JSON.parse(JSON.stringify(origin))
  msg.info('已重置')
}
</script>

<style scoped lang="scss">
.eval-page { display: flex; flex-direction: column; gap: 16px; }
.card { background: #fff; border-radius: 8px; padding: 24px; box-shadow: 0 1px 2px rgba(0,0,0,0.03); }
.page-header { margin-bottom: 16px; h3 { margin: 0; font-size: 18px; font-weight: 500; } }

.filter-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 12px;
  .filter-item { display: flex; align-items: center; gap: 8px; }
  .filter-label { color: #666; font-size: 13px; }
  .filter-actions { display: flex; gap: 8px; margin-left: auto; }
}

.table-toolbar { display: flex; justify-content: space-between; align-items: center; margin: 12px 0;
  .toolbar-left { display: flex; gap: 8px; }
  .toolbar-right { display: flex; gap: 12px; align-items: center; }
  .tool-icon { font-size: 16px; color: #666; cursor: pointer; &:hover { color: #1677ff; } }
}

.action-btns { display: flex; gap: 0; padding: 0; }

.grade-A { color: #52c41a; font-weight: 600; }
.grade-B { color: #1677ff; font-weight: 600; }
.grade-C { color: #faad14; font-weight: 600; }
.grade-D { color: #ff4d4f; font-weight: 600; }
.grade-E { color: #cf1322; font-weight: 600; }

.edit-form {
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 24px; }
  .form-field { display: flex; flex-direction: column; gap: 6px;
    label { font-size: 13px; color: #333; }
  }
  .form-field.full { grid-column: 1 / -1; }
  .report-area { display: flex; align-items: center; gap: 8px; min-height: 32px; }
}

.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; }
</style>
