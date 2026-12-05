<template>
  <div class="eval-page">
    <div class="card">
      <div class="page-header"><h3>道路检测评价</h3></div>

      <!-- 筛选区 -->
      <div class="filter-bar">
        <div class="filter-item">
          <span class="filter-label">检测名称</span>
          <a-input v-model:value="filters.name" placeholder="请输入检测名称" allow-clear style="width: 180px" />
        </div>
        <div class="filter-item">
          <span class="filter-label">道路名称</span>
          <a-input v-model:value="filters.roadName" placeholder="请输入道路名称" allow-clear style="width: 180px" />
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
          <a-tooltip title="密度"><ColumnHeightOutlined class="tool-icon" @click="toggleDensity" /></a-tooltip>
          <a-tooltip title="设置"><SettingOutlined class="tool-icon" @click="msg.info('列设置（演示）')" /></a-tooltip>
        </div>
      </div>

      <!-- 数据表格 -->
      <a-table
        :columns="density === 'small' ? smallColumns : columns"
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
          <template v-else-if="column.key === 'pqi'">
            {{ record.pqi || '—' }}
          </template>
        </template>
      </a-table>
    </div>

    <!-- 新增检测评价弹窗（阶段1：基础信息） -->
    <a-modal
      v-model:open="addModalVisible"
      title="新增道路检测评价"
      :footer="null"
      width="760px"
      class="add-modal"
      @cancel="closeAddModal"
    >
      <div class="add-form">
        <div class="form-grid">
          <div class="form-field">
            <label><span class="required">*</span> 检测名称：</label>
            <a-input v-model:value="addForm.name" placeholder="请输入检测名称" />
          </div>
          <div class="form-field road-field">
            <label><span class="required">*</span> 道路名称：</label>
            <div class="road-name-area">
              <a-button type="primary" size="small" @click="openRoadSelect">选择道路</a-button>
              <div v-if="selectedRoads.length" class="road-tags">
                <a-tag v-for="(r, i) in selectedRoads" :key="r.key" closable @close="removeSelectedRoad(i)">{{ r.name }}</a-tag>
              </div>
            </div>
          </div>
          <div class="form-field">
            <label><span class="required">*</span> 检测时间：</label>
            <a-date-picker v-model:value="addForm.detectDate" placeholder="请选择检测时间" style="width: 100%" value-format="YYYY-MM-DD" />
          </div>
          <div class="form-field">
            <label><span class="required">*</span> 检测单位：</label>
            <a-input v-model:value="addForm.detectUnit" placeholder="点击选择" read-only @click="openUnitSelect" class="click-select" />
          </div>
          <div class="form-field">
            <label><span class="required">*</span> 负责人：</label>
            <a-input v-model:value="addForm.leader" placeholder="点击选择" read-only @click="openLeaderSelect" class="click-select" />
          </div>
          <div class="form-field">
            <label><span class="required">*</span> 检测类型：</label>
            <a-select v-model:value="addForm.detectType" placeholder="请选择检测类型">
              <a-select-option v-for="t in detectTypes" :key="t" :value="t">{{ t }}</a-select-option>
            </a-select>
          </div>
          <div class="form-field">
            <label><span class="required">*</span> 检测报告：</label>
            <a-upload :file-list="uploadFiles" :before-upload="beforeUpload" @remove="handleRemoveFile" accept=".pdf,.doc,.docx,.jpg,.png">
              <a-button><UploadOutlined /> 文件上传</a-button>
            </a-upload>
          </div>
        </div>
        <div class="modal-actions">
          <a-button type="primary" @click="handleSaveAndEdit">保存并编辑</a-button>
          <a-button @click="resetAddForm">重置</a-button>
          <a-button @click="closeAddModal">关闭</a-button>
        </div>
      </div>
    </a-modal>

    <!-- 道路检测评价表单（阶段2：编辑指标 / 查看） -->
    <a-modal
      v-model:open="editModalVisible"
      :title="formMode === 'view' ? '查看道路检测评价' : '编辑道路检测评价'"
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
            <label>道路名称：</label>
            <a-input v-model:value="editItem.roadName" disabled />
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
              <a-upload v-else-if="!isView" :file-list="editFiles" :before-upload="beforeEditUpload" @remove="() => (editItem!.report = '')" accept=".pdf,.doc,.docx,.jpg,.png">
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
              <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
          <div class="form-field">
            <label>道路PQI：</label>
            <a-input v-model:value="editItem.pqi" placeholder="请输入道路PQI" :disabled="isView" />
          </div>
        </div>
        <!-- 路面状况 PCI -->
        <div class="indicator-group">
          <div class="group-title">路面状况</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>路面状况指数PCI：</label>
              <a-input v-model:value="editItem.pci" placeholder="路面状况指数 PCI" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>PCI评级：</label>
              <a-select v-model:value="editItem.pciLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.pciConclusion" placeholder="请输入综合破损程度结论" :rows="2" :disabled="isView" />
          </div>
        </div>
        <!-- 行驶质量 IRI/RQI -->
        <div class="indicator-group">
          <div class="group-title">行驶质量</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>国际平整度指数IRI：</label>
              <a-input v-model:value="editItem.iri" placeholder="国际平整度指数IRI" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>路面行驶质量指数RQI：</label>
              <a-input v-model:value="editItem.rqi" placeholder="路面行驶质量指数RQI" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>RQI评级：</label>
              <a-select v-model:value="editItem.rqiLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.rqiConclusion" placeholder="请输入综合平整度结论" :rows="2" :disabled="isView" />
          </div>
        </div>
        <!-- 结构强度 -->
        <div class="indicator-group">
          <div class="group-title">结构强度</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>结构强度弯沉值：</label>
              <a-input v-model:value="editItem.deflection" placeholder="请输入结构强度弯沉值" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>结构强度等级：</label>
              <a-select v-model:value="editItem.strengthLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="s in strengthLevels" :key="s" :value="s">{{ s }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.strengthConclusion" placeholder="请输入结构强度结论" :rows="2" :disabled="isView" />
          </div>
        </div>
        <!-- 抗滑能力 -->
        <div class="indicator-group">
          <div class="group-title">抗滑能力</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>抗滑能力：</label>
              <a-input v-model:value="editItem.skid" placeholder="抗滑能力" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>抗滑能力等级：</label>
              <a-select v-model:value="editItem.skidLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.skidConclusion" placeholder="请输入抗滑能力结论" :rows="2" :disabled="isView" />
          </div>
        </div>
        <!-- 车辙深度 -->
        <div class="indicator-group">
          <div class="group-title">车辙深度</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>车辙深度RDI：</label>
              <a-input v-model:value="editItem.rdi" placeholder="车辙深度RDI" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>RDI等级：</label>
              <a-select v-model:value="editItem.rdiLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.rdiConclusion" placeholder="请输入车辙深度结论" :rows="2" :disabled="isView" />
          </div>
        </div>
        <!-- 人行道状况 -->
        <div class="indicator-group">
          <div class="group-title">人行道状况</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>人行道状况FCI：</label>
              <a-input v-model:value="editItem.fci" placeholder="人行道状况FCI" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>FCI评级：</label>
              <a-select v-model:value="editItem.fciLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.fciConclusion" placeholder="请输入行道状况结论" :rows="2" :disabled="isView" />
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

    <!-- 选择道路弹窗 -->
    <a-modal v-model:open="roadSelectVisible" title="选择道路" :footer="null" width="1000px" class="add-modal select-modal" @cancel="roadSelectVisible = false">
      <div class="filter-bar">
        <div class="filter-item">
          <span class="filter-label">归属地区</span>
          <a-select v-model:value="roadFilter.region" placeholder="请选择归属地区" allow-clear style="width: 160px">
            <a-select-option v-for="r in regionOptions" :key="r" :value="r">{{ r }}</a-select-option>
          </a-select>
        </div>
        <div class="filter-item">
          <span class="filter-label">道路名称</span>
          <a-input v-model:value="roadFilter.name" placeholder="请输入道路名称" allow-clear style="width: 160px" />
        </div>
        <div class="filter-item">
          <span class="filter-label">道路等级</span>
          <a-select v-model:value="roadFilter.level" placeholder="请选择" allow-clear style="width: 120px">
            <a-select-option v-for="l in roadLevels" :key="l" :value="l">{{ l }}</a-select-option>
          </a-select>
        </div>
        <div class="filter-actions">
          <a-button @click="roadFilter.region = undefined; roadFilter.name = ''; roadFilter.level = undefined">重置</a-button>
          <a-button type="primary">搜索</a-button>
        </div>
      </div>
      <a-table
        :columns="roadSelectColumns"
        :data-source="filteredRoadOptions"
        :row-selection="rowSelection"
        :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }"
        size="small"
        row-key="key"
      />
      <div class="modal-actions">
        <span class="selected-count">已选择 {{ selectedRowKeys.length }} 条</span>
        <a-button type="primary" @click="confirmRoadSelect">提 交</a-button>
        <a-button @click="roadSelectVisible = false">关 闭</a-button>
      </div>
    </a-modal>

    <!-- 选择检测单位弹窗 -->
    <a-modal v-model:open="unitSelectVisible" title="选择检测单位" :footer="null" width="800px" class="add-modal select-modal" @cancel="unitSelectVisible = false">
      <div class="filter-bar">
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
import { computed, reactive, ref, h } from 'vue'
import { message as msg, Modal } from 'ant-design-vue'
import {
  PlusOutlined, ExportOutlined, UploadOutlined, ReloadOutlined,
  ColumnHeightOutlined, SettingOutlined, UpOutlined, DownOutlined, UserOutlined,
} from '@ant-design/icons-vue'
import type { UploadFile } from 'ant-design-vue'
import {
  roadInspectionEvalList, detectUnitOptions, detectTypeOptions, getRoadOptions,
  addRoadInspectionEval, updateRoadInspectionEval, deleteRoadInspectionEval,
  roadRiskRectifyList, syncRoadRiskRectify,
} from '@/utils/mockInspectionData'
import type { RoadInspectionEvalItem } from '@/utils/mockInspectionData'
import { regionOptions as allRegions } from '@/utils/mockData'

defineOptions({ name: 'RoadInspectionEval' })

const regionOptions = computed(() => {
  const set = new Set<string>([
    ...allRegions.map((r) => r.value),
    ...roadInspectionEvalList.map((i) => i.region),
  ])
  return [...set]
})
const detectTypes = detectTypeOptions
const grades = ['A', 'B', 'C', 'D']
const strengthLevels = ['足够', '临界', '不足']
const roadLevels = ['快速路', '主干路', '次干路', '支路']
const leaderOptions = ['王雨晴', '张琦峰', '李明', '汤健', '邹延祥', '江根明', '陈国华', '鄢晓峰']

// 列表数据用 ref 包装引用（mock 数组非响应式，CRUD 后替换引用触发 computed 重算）
const tableData = ref(roadInspectionEvalList)
const refreshTable = () => { tableData.value = [...roadInspectionEvalList] }

// ---------- 列表 ----------
const columns = [
  { title: '检测名称', dataIndex: 'name', key: 'name', ellipsis: true },
  { title: '道路名称', dataIndex: 'roadName', key: 'roadName', ellipsis: true },
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 130 },
  { title: '检测时间', dataIndex: 'detectDate', key: 'detectDate', width: 110 },
  { title: '检测单位', dataIndex: 'detectUnit', key: 'detectUnit', ellipsis: true },
  { title: '负责人', dataIndex: 'leader', key: 'leader', width: 90 },
  { title: '检测类型', dataIndex: 'detectType', key: 'detectType', width: 100 },
  { title: '综合指数PQI', dataIndex: 'pqi', key: 'pqi', width: 110 },
  { title: '评价等级', dataIndex: 'evalLevel', key: 'evalLevel', width: 90 },
  { title: '操作', key: 'action', width: 170 },
]
const smallColumns = columns.map((c) => ({ ...c }))
const density = ref<'middle' | 'small'>('middle')
const toggleDensity = () => {
  density.value = density.value === 'middle' ? 'small' : 'middle'
}

const filters = reactive({ name: '', roadName: '', region: undefined as string | undefined, date: undefined as string | undefined })
const filterExpanded = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const filteredData = computed(() => {
  return tableData.value.filter((item) => {
    if (filters.name && !item.name.includes(filters.name)) return false
    if (filters.roadName && !item.roadName.includes(filters.roadName)) return false
    if (filters.region && item.region !== filters.region) return false
    if (filters.date && item.detectDate !== filters.date) return false
    return true
  })
})
const pagedData = computed(() => filteredData.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value))
const pagination = computed(() => ({
  current: currentPage.value,
  pageSize: pageSize.value,
  total: filteredData.value.length,
  showTotal: (t: number) => `共${t}条`,
  showSizeChanger: true,
  showQuickJumper: true,
}))
const onTableChange = (pag: any) => {
  currentPage.value = pag.current
  pageSize.value = pag.pageSize
}
const handleSearch = () => { currentPage.value = 1; msg.success('查询完成') }
const handleReset = () => {
  filters.name = ''; filters.roadName = ''; filters.region = undefined; filters.date = undefined
  currentPage.value = 1
}
const handleRefresh = () => { msg.success('已刷新') }

// 导出 CSV
const handleExport = () => {
  const header = ['检测名称', '道路名称', '归属地区', '检测时间', '检测单位', '负责人', '检测类型', '综合指数PQI', '评价等级']
  const rows = filteredData.value.map((r) => [r.name, r.roadName, r.region, r.detectDate, r.detectUnit, r.leader, r.detectType, r.pqi, r.evalLevel])
  const csv = '\ufeff' + [header, ...rows].map((r) => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '道路检测评价.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  msg.success('导出成功')
}

// ---------- 新增（阶段1） ----------
const addModalVisible = ref(false)
const addForm = reactive({ name: '', detectDate: undefined as string | undefined, detectUnit: '', leader: '', detectType: undefined as string | undefined })
const uploadFiles = ref<UploadFile[]>([])
const selectedRoads = ref<Array<{ key: string; name: string; region: string; level?: string }>>([])

const handleAdd = () => {
  resetAddForm()
  addModalVisible.value = true
}
const resetAddForm = () => {
  addForm.name = ''; addForm.detectDate = undefined; addForm.detectUnit = ''
  addForm.leader = ''; addForm.detectType = undefined
  uploadFiles.value = []
  selectedRoads.value = []
}
const closeAddModal = () => { addModalVisible.value = false }
const beforeUpload = (file: File) => {
  uploadFiles.value = [{ uid: '-1', name: file.name, status: 'done' } as UploadFile]
  return false
}
const handleRemoveFile = () => { uploadFiles.value = [] }

const handleSaveAndEdit = () => {
  if (!addForm.name) return msg.warning('请输入检测名称')
  if (!selectedRoads.value.length) return msg.warning('请选择道路')
  if (!addForm.detectDate) return msg.warning('请选择检测时间')
  if (!addForm.detectUnit) return msg.warning('请选择检测单位')
  if (!addForm.leader) return msg.warning('请选择负责人')
  if (!addForm.detectType) return msg.warning('请选择检测类型')
  if (!uploadFiles.value.length) return msg.warning('请上传检测报告')
  addRoadInspectionEval(selectedRoads.value.map((r) => ({
    name: addForm.name,
    roadName: r.name,
    region: r.region,
    detectDate: addForm.detectDate!,
    detectUnit: addForm.detectUnit,
    leader: addForm.leader,
    detectType: addForm.detectType!,
    report: uploadFiles.value[0].name,
  })))
  // 同步联动：D 级评价自动归集至道路隐患整改
  const before = roadRiskRectifyList.length
  syncRoadRiskRectify()
  if (roadRiskRectifyList.length !== before) msg.info('已同步生成道路隐患整改记录')
  msg.success('保存成功，请继续填写评价指标')
  addModalVisible.value = false
  refreshTable()
  // 打开首条新记录的编辑表单（阶段2）
  const first = roadInspectionEvalList[0]
  if (first) openEditMode(first, 'edit')
  handleRefresh()
}

// ---------- 编辑/查看（阶段2） ----------
const editModalVisible = ref(false)
const formMode = ref<'edit' | 'view'>('edit')
const editItem = ref<RoadInspectionEvalItem | null>(null)
const editFiles = ref<UploadFile[]>([])
const isView = computed(() => formMode.value === 'view')

const openEditMode = (record: RoadInspectionEvalItem, mode: 'edit' | 'view') => {
  editItem.value = JSON.parse(JSON.stringify(record))
  formMode.value = mode
  editFiles.value = []
  editModalVisible.value = true
}
const handleView = (record: RoadInspectionEvalItem) => openEditMode(record, 'view')
const handleEdit = (record: RoadInspectionEvalItem) => openEditMode(record, 'edit')
const beforeEditUpload = (file: File) => {
  if (editItem.value) editItem.value.report = file.name
  return false
}
const handleEditSubmit = () => {
  if (!editItem.value) return
  updateRoadInspectionEval(editItem.value.key, editItem.value)
  // 同步联动：等级变为/不再是 D 级时自动归集/移除隐患整改记录
  const before = roadRiskRectifyList.length
  syncRoadRiskRectify()
  if (roadRiskRectifyList.length !== before) msg.info('道路隐患整改已同步更新')
  refreshTable()
  msg.success('提交成功')
  editModalVisible.value = false
}
const handleEditReset = () => {
  if (!editItem.value) return
  const origin = roadInspectionEvalList.find((i) => i.key === editItem.value!.key)
  if (origin) editItem.value = JSON.parse(JSON.stringify(origin))
  msg.info('已重置')
}
const handleDelete = (record: RoadInspectionEvalItem) => {
  Modal.confirm({
    title: '删除',
    content: '确定要删除该数据吗？',
    okText: '确 认',
    cancelText: '取 消',
    onOk: () => {
      deleteRoadInspectionEval(record.key)
      syncRoadRiskRectify()
      refreshTable()
      msg.success('删除成功')
    },
  })
}

// ---------- 选择道路 ----------
const roadSelectVisible = ref(false)
const roadFilter = reactive({ region: undefined as string | undefined, name: '', level: undefined as string | undefined })
const selectedRowKeys = ref<string[]>([])
const roadOptions = getRoadOptions()
const roadSelectColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '道路名称', dataIndex: 'name', key: 'name', ellipsis: true },
  { title: '道路等级', dataIndex: 'level', key: 'level', width: 90 },
  { title: '综合评价等级', dataIndex: ['extra', 'evalLevel'], key: 'evalLevel', width: 110, customRender: ({ text }: any) => text || '—' },
  { title: '检测时间', dataIndex: ['extra', 'detectTime'], key: 'detectTime', width: 100, customRender: ({ text }: any) => text || '—' },
  { title: '数据是否完善', dataIndex: ['extra', 'dataComplete'], key: 'dataComplete', width: 110 },
  { title: '发布状态', dataIndex: ['extra', 'publishStatus'], key: 'publishStatus', width: 90, customRender: ({ text }: any) => text || '—' },
  { title: '检测是否超期', dataIndex: ['extra', 'isOverdue'], key: 'isOverdue', width: 110, customRender: ({ text }: any) => text || '—' },
]
const filteredRoadOptions = computed(() =>
  roadOptions.filter((r) => {
    if (roadFilter.region && r.region !== roadFilter.region) return false
    if (roadFilter.name && !r.name.includes(roadFilter.name)) return false
    if (roadFilter.level && r.level !== roadFilter.level) return false
    return true
  }),
)
const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: string[]) => { selectedRowKeys.value = keys },
}))
const openRoadSelect = () => {
  selectedRowKeys.value = selectedRoads.value.map((r) => r.key)
  roadSelectVisible.value = true
}
const removeSelectedRoad = (idx: number) => { selectedRoads.value.splice(idx, 1) }
const confirmRoadSelect = () => {
  selectedRoads.value = filteredRoadOptions.value.filter((r) => selectedRowKeys.value.includes(r.key))
    .map((r) => ({ key: r.key, name: r.name, region: r.region, level: r.level }))
  roadSelectVisible.value = false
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
const openUnitSelect = () => { unitSelectVisible.value = true }
const confirmUnitSelect = (record: { name: string }) => {
  addForm.detectUnit = record.name
  unitSelectVisible.value = false
}

// ---------- 选择负责人 ----------
const leaderSelectVisible = ref(false)
const openLeaderSelect = () => { leaderSelectVisible.value = true }
const confirmLeaderSelect = (p: string) => {
  addForm.leader = p
  leaderSelectVisible.value = false
}

// 供模板使用（避免 h 未使用的 TS 警告）
void h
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
