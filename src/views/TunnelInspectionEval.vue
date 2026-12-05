<template>
  <div class="eval-page">
    <div class="card">
      <div class="page-header"><h3>隧道检测评价</h3></div>

      <!-- 筛选区 -->
      <div class="filter-bar">
        <div class="filter-item">
          <span class="filter-label">检测名称</span>
          <a-input v-model:value="filters.name" placeholder="请输入检测名称" allow-clear style="width: 180px" />
        </div>
        <div class="filter-item">
          <span class="filter-label">隧道名称</span>
          <a-input v-model:value="filters.tunnelName" placeholder="请输入隧道名称" allow-clear style="width: 180px" />
        </div>
        <div class="filter-item">
          <span class="filter-label">归属地区</span>
          <a-select v-model:value="filters.region" placeholder="请选择归属地区" allow-clear style="width: 180px" show-search>
            <a-select-option v-for="r in regionOptions" :key="r" :value="r">{{ r }}</a-select-option>
          </a-select>
        </div>
        <div class="filter-item" v-if="filterExpanded">
          <span class="filter-label">检测时间</span>
          <a-date-picker v-model:value="filters.date" placeholder="请选择日期" style="width: 180px" value-format="YYYY-MM-DD" allow-clear />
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

      <!-- 操作栏 -->
      <div class="table-toolbar">
        <div class="toolbar-left">
          <a-button type="primary" @click="handleAdd"><PlusOutlined /> 新增检测评价</a-button>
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
          <template v-else-if="column.key === 'action'">
            <div class="action-btns">
              <a-button type="link" size="small" @click="handleView(record)">查看</a-button>
              <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-button type="link" danger size="small" @click="handleDelete(record)">删除</a-button>
            </div>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 新增检测评价弹窗（阶段1） -->
    <a-modal v-model:open="addModalVisible" title="新增隧道检测评价" :footer="null" width="760px" class="add-modal" @cancel="addModalVisible = false">
      <div class="add-form">
        <div class="form-grid">
          <div class="form-field">
            <label><span class="required">*</span> 检测名称：</label>
            <a-input v-model:value="addForm.name" placeholder="请输入检测名称" />
          </div>
          <div class="form-field road-field">
            <label><span class="required">*</span> 隧道名称：</label>
            <div class="road-name-area">
              <a-button type="primary" size="small" @click="openTunnelSelect">选择隧道</a-button>
              <div v-if="selectedTunnels.length" class="road-tags">
                <a-tag v-for="(t, i) in selectedTunnels" :key="t.key" closable @close="removeSelectedTunnel(i)">{{ t.name }}</a-tag>
              </div>
            </div>
          </div>
          <div class="form-field">
            <label><span class="required">*</span> 检测时间：</label>
            <a-date-picker v-model:value="addForm.detectDate" placeholder="请选择检测时间" style="width: 100%" value-format="YYYY-MM-DD" />
          </div>
          <div class="form-field">
            <label><span class="required">*</span> 检测单位：</label>
            <a-input v-model:value="addForm.detectUnit" placeholder="点击选择" read-only @click="unitSelectVisible = true" class="click-select" />
          </div>
          <div class="form-field">
            <label><span class="required">*</span> 负责人：</label>
            <a-input v-model:value="addForm.leader" placeholder="点击选择" read-only @click="leaderSelectVisible = true" class="click-select" />
          </div>
          <div class="form-field">
            <label><span class="required">*</span> 检测类型：</label>
            <a-select v-model:value="addForm.detectType" placeholder="请选择检测类型">
              <a-select-option v-for="t in detectTypes" :key="t" :value="t">{{ t }}</a-select-option>
            </a-select>
          </div>
          <div class="form-field">
            <label><span class="required">*</span> 检测报告：</label>
            <a-upload :file-list="uploadFiles" :before-upload="beforeUpload" @remove="() => (uploadFiles = [])" accept=".pdf,.doc,.docx,.jpg,.png">
              <a-button><UploadOutlined /> 文件上传</a-button>
            </a-upload>
          </div>
        </div>
        <div class="modal-actions">
          <a-button type="primary" @click="handleSaveAndEdit">保存并编辑</a-button>
          <a-button @click="resetAddForm">重置</a-button>
          <a-button @click="addModalVisible = false">关闭</a-button>
        </div>
      </div>
    </a-modal>

    <!-- 隧道检测评价表单（阶段2） -->
    <a-modal
      v-model:open="editModalVisible"
      :title="formMode === 'view' ? '查看隧道检测评价' : '编辑隧道检测评价'"
      :footer="null"
      width="1000px"
      class="add-modal edit-modal"
      @cancel="editModalVisible = false"
    >
      <div class="edit-form" v-if="editItem">
        <a-divider orientation="left" plain>基础信息</a-divider>
        <div class="form-grid">
          <div class="form-field">
            <label>检测名称：</label>
            <a-input v-model:value="editItem.name" placeholder="请输入检测名称" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>隧道名称：</label>
            <a-input v-model:value="editItem.tunnelName" disabled />
          </div>
          <div class="form-field">
            <label>检测时间：</label>
            <a-date-picker v-model:value="editItem.detectDate" placeholder="请选择检测时间" style="width: 100%" value-format="YYYY-MM-DD" :disabled="isView" />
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
            <a-select v-model:value="editItem.detectType" disabled>
              <a-select-option v-for="t in detectTypes" :key="t" :value="t">{{ t }}</a-select-option>
            </a-select>
          </div>
          <div class="form-field">
            <label>检测报告：</label>
            <div class="report-area">
              <a-tag v-if="editItem.report" color="blue">{{ editItem.report }}</a-tag>
              <a-upload v-else-if="!isView" :file-list="[]" :before-upload="beforeEditUpload" accept=".pdf,.doc,.docx,.jpg,.png">
                <a-button size="small"><UploadOutlined /> 文件上传</a-button>
              </a-upload>
              <span v-else>—</span>
            </div>
          </div>
        </div>

        <a-divider orientation="left" plain>评价指标</a-divider>
        <div class="form-grid">
          <div class="form-field">
            <label>综合评价等级：</label>
            <a-select v-model:value="editItem.evalLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
        </div>
        <!-- 土建结构 -->
        <div class="indicator-group">
          <div class="group-title">土建结构</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>土建结构评分JGCI：</label>
              <a-input v-model:value="editItem.jgci" placeholder="请输入土建结构评分 JGCI" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>JGCI评级：</label>
              <a-select v-model:value="editItem.jgciLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.jgciConclusion" placeholder="请输入土建结构结论" :rows="2" :disabled="isView" />
          </div>
        </div>
        <!-- 机电设施 -->
        <div class="indicator-group">
          <div class="group-title">机电设施</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>机电设施评分JDCI：</label>
              <a-input v-model:value="editItem.jdci" placeholder="请输入机电设施评分 JDCI" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>JDCI评级：</label>
              <a-select v-model:value="editItem.jdciLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.jdciConclusion" placeholder="请输入机电设施结论" :rows="2" :disabled="isView" />
          </div>
        </div>
        <!-- 附属设施 -->
        <div class="indicator-group">
          <div class="group-title">附属设施</div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.attachConclusion" placeholder="请输入附属设施结论" :rows="2" :disabled="isView" />
          </div>
        </div>

        <div class="modal-actions" v-if="!isView">
          <a-button type="primary" @click="handleEditSubmit">提 交</a-button>
          <a-button @click="handleEditReset">重 置</a-button>
          <a-button @click="editModalVisible = false">关 闭</a-button>
        </div>
        <div class="modal-actions" v-else>
          <a-button type="primary" @click="editModalVisible = false">关 闭</a-button>
        </div>
      </div>
    </a-modal>

    <!-- 选择隧道弹窗 -->
    <a-modal v-model:open="tunnelSelectVisible" title="选择隧道" :footer="null" width="1000px" class="add-modal select-modal" @cancel="tunnelSelectVisible = false">
      <div class="filter-bar">
        <div class="filter-item">
          <span class="filter-label">归属地区</span>
          <a-select v-model:value="tunnelFilter.region" placeholder="请选择归属地区" allow-clear style="width: 160px">
            <a-select-option v-for="r in regionOptions" :key="r" :value="r">{{ r }}</a-select-option>
          </a-select>
        </div>
        <div class="filter-item">
          <span class="filter-label">隧道名称</span>
          <a-input v-model:value="tunnelFilter.name" placeholder="请输入隧道名称" allow-clear style="width: 160px" />
        </div>
        <div class="filter-actions">
          <a-button @click="tunnelFilter.region = undefined; tunnelFilter.name = ''">重置</a-button>
          <a-button type="primary">搜索</a-button>
        </div>
      </div>
      <a-table
        :columns="tunnelSelectColumns"
        :data-source="filteredTunnelOptions"
        :row-selection="rowSelection"
        :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }"
        size="small"
        row-key="key"
      />
      <div class="modal-actions">
        <span class="selected-count">已选择 {{ selectedRowKeys.length }} 条</span>
        <a-button type="primary" @click="confirmTunnelSelect">提 交</a-button>
        <a-button @click="tunnelSelectVisible = false">关 闭</a-button>
      </div>
    </a-modal>

    <!-- 选择检测单位弹窗 -->
    <a-modal v-model:open="unitSelectVisible" title="选择检测单位" :footer="null" width="800px" class="add-modal select-modal" @cancel="unitSelectVisible = false">
      <div class="filter-bar" style="margin-bottom: 12px">
        <div class="filter-item">
          <span class="filter-label">企业名称</span>
          <a-input v-model:value="unitFilter.name" placeholder="请输入企业名称" allow-clear style="width: 200px" />
        </div>
        <div class="filter-item">
          <span class="filter-label">统一社会信用代码</span>
          <a-input v-model:value="unitFilter.code" placeholder="请输入统一社会信用代码" allow-clear style="width: 200px" />
        </div>
      </div>
      <div class="filter-bar" style="margin-bottom: 12px">
        <div class="filter-item">
          <span class="filter-label">当前状态</span>
          <a-select v-model:value="unitFilter.status" placeholder="请选择" allow-clear style="width: 120px">
            <a-select-option value="启用">启用</a-select-option>
            <a-select-option value="停用">停用</a-select-option>
          </a-select>
        </div>
        <div class="filter-actions">
          <a-button @click="unitFilter.name = ''; unitFilter.code = ''; unitFilter.status = undefined">重 置</a-button>
          <a-button type="primary">搜 索</a-button>
        </div>
      </div>
      <a-table
        :columns="unitColumns"
        :data-source="filteredUnits"
        :pagination="false"
        size="small"
        row-key="name"
        :custom-row="(record: any) => ({ onClick: () => confirmUnitSelect(record) })"
        class="row-clickable"
      />
    </a-modal>

    <!-- 选择负责人弹窗 -->
    <a-modal v-model:open="leaderSelectVisible" title="选择负责人" :footer="null" width="500px" class="add-modal select-modal" @cancel="leaderSelectVisible = false">
      <div class="leader-list">
        <div v-for="p in leaderOptions" :key="p" class="leader-item" @click="confirmLeaderSelect(p)">
          <UserOutlined /> {{ p }}
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { message as msg, Modal } from 'ant-design-vue'
import {
  PlusOutlined, ExportOutlined, UploadOutlined, ReloadOutlined,
  SettingOutlined, UpOutlined, DownOutlined, UserOutlined,
} from '@ant-design/icons-vue'
import type { UploadFile } from 'ant-design-vue'
import {
  tunnelInspectionEvalList, detectUnitOptions, detectTypeOptions, getTunnelOptions,
  addTunnelInspectionEval, updateTunnelInspectionEval, deleteTunnelInspectionEval,
  tunnelRiskRectifyList, syncTunnelRiskRectify,
} from '@/utils/mockInspectionData'
import type { TunnelInspectionEvalItem } from '@/utils/mockInspectionData'
import { regionOptions as allRegions } from '@/utils/mockData'

defineOptions({ name: 'TunnelInspectionEval' })

const regionOptions = computed(() => {
  const set = new Set<string>([...allRegions.map((r) => r.value), ...tunnelInspectionEvalList.map((i) => i.region)])
  return [...set]
})
const detectTypes = detectTypeOptions
const gradesE = ['A', 'B', 'C', 'D', 'E']
const leaderOptions = ['王雨晴', '张琦峰', '李明', '汤健', '邹延祥', '江根明', '陈国华', '鄢晓峰']

// 列表数据用 ref 包装引用（mock 数组非响应式，CRUD 后替换引用触发 computed 重算）
const tableData = ref(tunnelInspectionEvalList)
const refreshTable = () => { tableData.value = [...tunnelInspectionEvalList] }

// ---------- 列表 ----------
const columns = [
  { title: '检测名称', dataIndex: 'name', key: 'name', ellipsis: true },
  { title: '隧道名称', dataIndex: 'tunnelName', key: 'tunnelName', ellipsis: true },
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 130 },
  { title: '检测时间', dataIndex: 'detectDate', key: 'detectDate', width: 110 },
  { title: '检测单位', dataIndex: 'detectUnit', key: 'detectUnit', ellipsis: true },
  { title: '负责人', dataIndex: 'leader', key: 'leader', width: 90 },
  { title: '检测类型', dataIndex: 'detectType', key: 'detectType', width: 100 },
  { title: '评价等级', dataIndex: 'evalLevel', key: 'evalLevel', width: 90 },
  { title: '操作', key: 'action', width: 170 },
]

const filters = reactive({ name: '', tunnelName: '', region: undefined as string | undefined, date: undefined as string | undefined })
const filterExpanded = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const filteredData = computed(() =>
  tableData.value.filter((item) => {
    if (filters.name && !item.name.includes(filters.name)) return false
    if (filters.tunnelName && !item.tunnelName.includes(filters.tunnelName)) return false
    if (filters.region && item.region !== filters.region) return false
    if (filters.date && item.detectDate !== filters.date) return false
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
  filters.name = ''; filters.tunnelName = ''; filters.region = undefined; filters.date = undefined
  currentPage.value = 1
}
const handleRefresh = () => { msg.success('已刷新') }

const handleExport = () => {
  const header = ['检测名称', '隧道名称', '归属地区', '检测时间', '检测单位', '负责人', '检测类型', '评价等级']
  const rows = filteredData.value.map((r) => [r.name, r.tunnelName, r.region, r.detectDate, r.detectUnit, r.leader, r.detectType, r.evalLevel])
  const csv = '\ufeff' + [header, ...rows].map((r) => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '隧道检测评价.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  msg.success('导出成功')
}

// ---------- 新增（阶段1） ----------
const addModalVisible = ref(false)
const addForm = reactive({ name: '', detectDate: undefined as string | undefined, detectUnit: '', leader: '', detectType: undefined as string | undefined })
const uploadFiles = ref<UploadFile[]>([])
const selectedTunnels = ref<Array<{ key: string; name: string; region: string }>>([])

const handleAdd = () => { resetAddForm(); addModalVisible.value = true }
const resetAddForm = () => {
  addForm.name = ''; addForm.detectDate = undefined; addForm.detectUnit = ''
  addForm.leader = ''; addForm.detectType = undefined
  uploadFiles.value = []
  selectedTunnels.value = []
}
const beforeUpload = (file: File) => {
  uploadFiles.value = [{ uid: '-1', name: file.name, status: 'done' } as UploadFile]
  return false
}
const handleSaveAndEdit = () => {
  if (!addForm.name) return msg.warning('请输入检测名称')
  if (!selectedTunnels.value.length) return msg.warning('请选择隧道')
  if (!addForm.detectDate) return msg.warning('请选择检测时间')
  if (!addForm.detectUnit) return msg.warning('请选择检测单位')
  if (!addForm.leader) return msg.warning('请选择负责人')
  if (!addForm.detectType) return msg.warning('请选择检测类型')
  if (!uploadFiles.value.length) return msg.warning('请上传检测报告')
  addTunnelInspectionEval(selectedTunnels.value.map((t) => ({
    name: addForm.name,
    tunnelName: t.name,
    region: t.region,
    detectDate: addForm.detectDate!,
    detectUnit: addForm.detectUnit,
    leader: addForm.leader,
    detectType: addForm.detectType!,
    report: uploadFiles.value[0].name,
  })))
  // 同步联动：D 级评价自动归集至隧道隐患整改
  const before = tunnelRiskRectifyList.length
  syncTunnelRiskRectify()
  if (tunnelRiskRectifyList.length !== before) msg.info('已同步生成隧道隐患整改记录')
  msg.success('保存成功，请继续填写评价指标')
  addModalVisible.value = false
  refreshTable()
  const first = tunnelInspectionEvalList[0]
  if (first) openEditMode(first, 'edit')
}

// ---------- 编辑/查看（阶段2） ----------
const editModalVisible = ref(false)
const formMode = ref<'edit' | 'view'>('edit')
const editItem = ref<TunnelInspectionEvalItem | null>(null)
const isView = computed(() => formMode.value === 'view')

const openEditMode = (record: TunnelInspectionEvalItem, mode: 'edit' | 'view') => {
  editItem.value = JSON.parse(JSON.stringify(record))
  formMode.value = mode
  editModalVisible.value = true
}
const handleView = (record: TunnelInspectionEvalItem) => openEditMode(record, 'view')
const handleEdit = (record: TunnelInspectionEvalItem) => openEditMode(record, 'edit')
const beforeEditUpload = (file: File) => {
  if (editItem.value) editItem.value.report = file.name
  return false
}
const handleEditSubmit = () => {
  if (!editItem.value) return
  updateTunnelInspectionEval(editItem.value.key, editItem.value)
  // 同步联动：等级变为/不再是 D 级时自动归集/移除隐患整改记录
  const before = tunnelRiskRectifyList.length
  syncTunnelRiskRectify()
  if (tunnelRiskRectifyList.length !== before) msg.info('隧道隐患整改已同步更新')
  refreshTable()
  msg.success('提交成功')
  editModalVisible.value = false
}
const handleEditReset = () => {
  if (!editItem.value) return
  const origin = tunnelInspectionEvalList.find((i) => i.key === editItem.value!.key)
  if (origin) editItem.value = JSON.parse(JSON.stringify(origin))
  msg.info('已重置')
}
const handleDelete = (record: TunnelInspectionEvalItem) => {
  Modal.confirm({
    title: '删除',
    content: '确定要删除该数据吗？',
    okText: '确 认',
    cancelText: '取 消',
    onOk: () => {
      deleteTunnelInspectionEval(record.key)
      syncTunnelRiskRectify()
      refreshTable()
      msg.success('删除成功')
    },
  })
}

// ---------- 选择隧道 ----------
const tunnelSelectVisible = ref(false)
const tunnelFilter = reactive({ region: undefined as string | undefined, name: '' })
const selectedRowKeys = ref<string[]>([])
const tunnelOptions = getTunnelOptions()
const tunnelSelectColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 140 },
  { title: '隧道名称', dataIndex: 'name', key: 'name', ellipsis: true },
]
const filteredTunnelOptions = computed(() =>
  tunnelOptions.filter((t) => {
    if (tunnelFilter.region && t.region !== tunnelFilter.region) return false
    if (tunnelFilter.name && !t.name.includes(tunnelFilter.name)) return false
    return true
  }),
)
const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: string[]) => { selectedRowKeys.value = keys },
}))
const openTunnelSelect = () => {
  selectedRowKeys.value = selectedTunnels.value.map((t) => t.key)
  tunnelSelectVisible.value = true
}
const removeSelectedTunnel = (idx: number) => { selectedTunnels.value.splice(idx, 1) }
const confirmTunnelSelect = () => {
  selectedTunnels.value = filteredTunnelOptions.value
    .filter((t) => selectedRowKeys.value.includes(t.key))
    .map((t) => ({ key: t.key, name: t.name, region: t.region }))
  tunnelSelectVisible.value = false
}

// ---------- 选择检测单位 ----------
const unitSelectVisible = ref(false)
const unitFilter = reactive({ name: '', code: '', status: undefined as string | undefined })
const unitColumns = [
  { title: '企业名称', dataIndex: 'name', key: 'name', ellipsis: true },
  { title: '统一社会信用代码', dataIndex: 'creditCode', key: 'creditCode', width: 200 },
  { title: '当前状态', dataIndex: 'status', key: 'status', width: 100 },
]
const filteredUnits = computed(() =>
  detectUnitOptions.filter((u) => {
    if (unitFilter.name && !u.name.includes(unitFilter.name)) return false
    if (unitFilter.code && !u.creditCode.includes(unitFilter.code)) return false
    if (unitFilter.status && u.status !== unitFilter.status) return false
    return true
  }),
)
const confirmUnitSelect = (record: { name: string }) => {
  addForm.detectUnit = record.name
  unitSelectVisible.value = false
}

// ---------- 选择负责人 ----------
const leaderSelectVisible = ref(false)
const confirmLeaderSelect = (p: string) => {
  addForm.leader = p
  leaderSelectVisible.value = false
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

.add-form, .edit-form {
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 24px;
    &.three { grid-template-columns: 1fr 1fr 1fr; }
  }
  .form-field { display: flex; flex-direction: column; gap: 6px;
    label { font-size: 13px; color: #333; }
    .required { color: #ff4d4f; margin-right: 2px; }
  }
  .form-field.full { grid-column: 1 / -1; }
  .road-field .road-name-area { display: flex; align-items: flex-start; gap: 8px; min-height: 32px; flex-wrap: wrap; }
  .road-tags { display: flex; flex-wrap: wrap; gap: 4px; }
  .click-select { cursor: pointer; }
  .report-area { display: flex; align-items: center; gap: 8px; min-height: 32px; }
}

.indicator-group {
  margin: 10px 0 16px;
  .group-title { position: relative; padding-left: 10px; font-size: 13px; font-weight: 600; color: #333; margin-bottom: 10px;
    &::before { content: ''; position: absolute; left: 0; top: 3px; bottom: 3px; width: 3px; background: #1677ff; border-radius: 2px; }
  }
}

.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; align-items: center;
  .selected-count { margin-right: auto; color: #666; font-size: 13px; }
}

.select-modal { :deep(.row-clickable tbody tr) { cursor: pointer; &:hover td { background: #e6f4ff !important; } } }

.leader-list { max-height: 340px; overflow: auto;
  .leader-item { padding: 10px 12px; border: 1px solid #f0f0f0; border-radius: 6px; margin-bottom: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px;
    &:hover { border-color: #1677ff; color: #1677ff; background: #f0f7ff; }
  }
}
</style>
