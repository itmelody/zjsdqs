<template>
  <div class="eval-page">
    <div class="card">
      <div class="page-header"><h3>桥梁检测评价</h3></div>

      <!-- 筛选区 -->
      <div class="filter-bar">
        <div class="filter-item">
          <span class="filter-label">检测名称</span>
          <a-input v-model:value="filters.name" placeholder="请输入检测名称" allow-clear style="width: 180px" />
        </div>
        <div class="filter-item">
          <span class="filter-label">桥梁名称</span>
          <a-input v-model:value="filters.bridgeName" placeholder="请输入桥梁名称" allow-clear style="width: 180px" />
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
        <div class="filter-item" v-if="filterExpanded">
          <span class="filter-label">养护类别</span>
          <a-select v-model:value="filters.maintainGrade" placeholder="请选择" allow-clear style="width: 140px">
            <a-select-option v-for="m in maintainCategoryOptions" :key="m.value" :value="m.value">{{ m.label }}</a-select-option>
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
    <a-modal v-model:open="addModalVisible" title="新增桥梁检测评价" :footer="null" width="760px" class="add-modal" @cancel="addModalVisible = false">
      <div class="add-form">
        <div class="form-grid">
          <div class="form-field">
            <label><span class="required">*</span> 检测名称：</label>
            <a-input v-model:value="addForm.name" placeholder="请输入检测名称" />
          </div>
          <div class="form-field road-field">
            <label><span class="required">*</span> 桥梁名称：</label>
            <div class="road-name-area">
              <a-button type="primary" size="small" @click="openBridgeSelect">选择桥梁</a-button>
              <div v-if="selectedBridges.length" class="road-tags">
                <a-tag v-for="(b, i) in selectedBridges" :key="b.key" closable @close="removeSelectedBridge(i)">{{ b.name }}</a-tag>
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
            <label><span class="required">*</span> 养护类别：</label>
            <a-select v-model:value="addForm.maintainGrade" placeholder="请选择">
              <a-select-option v-for="m in maintainCategoryOptions" :key="m.value" :value="m.value">{{ m.label }}</a-select-option>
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

    <!-- 桥梁检测评价表单（阶段2） -->
    <a-modal
      v-model:open="editModalVisible"
      :title="formMode === 'view' ? '查看桥梁检测评价' : '编辑桥梁检测评价'"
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
            <label>桥梁名称：</label>
            <a-input v-model:value="editItem.bridgeName" disabled />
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
            <label>养护类别：</label>
            <a-select v-model:value="editItem.maintainGrade" disabled>
              <a-select-option v-for="m in maintainCategoryOptions" :key="m.value" :value="m.value">{{ m.label }}</a-select-option>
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
        <!-- Ⅰ类养护：合格/不合格 -->
        <div class="form-grid" v-if="editItem.maintainGrade === 'Ⅰ类养护'">
          <div class="form-field">
            <label>综合评价等级：</label>
            <a-select v-model:value="editItem.overallLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option value="合格">合格</a-select-option>
              <a-select-option value="不合格">不合格</a-select-option>
            </a-select>
          </div>
          <div class="form-field">
            <label>桥梁BCI：</label>
            <a-input v-model:value="editItem.bci" placeholder="请输入桥梁 BCI" :disabled="isView" />
          </div>
        </div>
        <div class="form-grid" v-else>
          <div class="form-field">
            <label>综合评价等级：</label>
            <a-select v-model:value="editItem.evalLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
          <div class="form-field">
            <label>桥梁BCI：</label>
            <a-input v-model:value="editItem.bci" placeholder="请输入桥梁 BCI" :disabled="isView" />
          </div>
        </div>

        <!-- 桥面系 -->
        <div class="indicator-group">
          <div class="group-title">桥面系</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>桥面系BCIm：</label>
              <a-input v-model:value="editItem.deckBci" placeholder="请输入桥面系 BCIm" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>BCIm评级：</label>
              <a-select v-model:value="editItem.deckBciLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
            <div class="form-field">
              <label>桥面系BSIm：</label>
              <a-input v-model:value="editItem.deckBsi" placeholder="请输入桥面系 BSIm" :disabled="isView" />
            </div>
          </div>
          <div class="form-grid three">
            <div class="form-field">
              <label>BSIm评级：</label>
              <a-select v-model:value="editItem.deckBsiLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.deckConclusion" placeholder="请输入桥面系结论" :rows="2" :disabled="isView" />
          </div>
        </div>
        <!-- 上部结构 -->
        <div class="indicator-group">
          <div class="group-title">上部结构</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>上部结构BCIs：</label>
              <a-input v-model:value="editItem.superBci" placeholder="请输入上部结构 BCIs" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>BCIs评级：</label>
              <a-select v-model:value="editItem.superBciLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
            <div class="form-field">
              <label>上部结构BSIs：</label>
              <a-input v-model:value="editItem.superBsi" placeholder="请输入上部结构 BSIs" :disabled="isView" />
            </div>
          </div>
          <div class="form-grid three">
            <div class="form-field">
              <label>BSIs评级：</label>
              <a-select v-model:value="editItem.superBsiLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.superConclusion" placeholder="请输入上部结构结论" :rows="2" :disabled="isView" />
          </div>
        </div>
        <!-- 下部结构 -->
        <div class="indicator-group">
          <div class="group-title">下部结构</div>
          <div class="form-grid three">
            <div class="form-field">
              <label>下部结构BCIx：</label>
              <a-input v-model:value="editItem.subBci" placeholder="请输入下部结构 BCIx" :disabled="isView" />
            </div>
            <div class="form-field">
              <label>BCIx评级：</label>
              <a-select v-model:value="editItem.subBciLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
            <div class="form-field">
              <label>下部结构BSIx：</label>
              <a-input v-model:value="editItem.subBsi" placeholder="请输入下部结构 BSIx" :disabled="isView" />
            </div>
          </div>
          <div class="form-grid three">
            <div class="form-field">
              <label>BSIx评级：</label>
              <a-select v-model:value="editItem.subBsiLevel" placeholder="请选择" allow-clear :disabled="isView">
                <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
              </a-select>
            </div>
          </div>
          <div class="form-field full">
            <label>结论：</label>
            <a-textarea v-model:value="editItem.subConclusion" placeholder="请输入下部结构结论" :rows="2" :disabled="isView" />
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

    <!-- 选择桥梁弹窗 -->
    <a-modal v-model:open="bridgeSelectVisible" title="选择桥梁" :footer="null" width="1000px" class="add-modal select-modal" @cancel="bridgeSelectVisible = false">
      <div class="filter-bar">
        <div class="filter-item">
          <span class="filter-label">归属地区</span>
          <a-select v-model:value="bridgeFilter.region" placeholder="请选择归属地区" allow-clear style="width: 160px">
            <a-select-option v-for="r in regionOptions" :key="r" :value="r">{{ r }}</a-select-option>
          </a-select>
        </div>
        <div class="filter-item">
          <span class="filter-label">桥梁名称</span>
          <a-input v-model:value="bridgeFilter.name" placeholder="请输入桥梁名称" allow-clear style="width: 160px" />
        </div>
        <div class="filter-item">
          <span class="filter-label">桥梁类型</span>
          <a-select v-model:value="bridgeFilter.type" placeholder="请选择" allow-clear style="width: 120px">
            <a-select-option value="城市桥梁">城市桥梁</a-select-option>
            <a-select-option value="人行天桥">人行天桥</a-select-option>
          </a-select>
        </div>
        <div class="filter-actions">
          <a-button @click="bridgeFilter.region = undefined; bridgeFilter.name = ''; bridgeFilter.type = undefined">重置</a-button>
          <a-button type="primary">搜索</a-button>
        </div>
      </div>
      <a-table
        :columns="bridgeSelectColumns"
        :data-source="filteredBridgeOptions"
        :row-selection="rowSelection"
        :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }"
        size="small"
        row-key="key"
      />
      <div class="modal-actions">
        <span class="selected-count">已选择 {{ selectedRowKeys.length }} 条</span>
        <a-button type="primary" @click="confirmBridgeSelect">提 交</a-button>
        <a-button @click="bridgeSelectVisible = false">关 闭</a-button>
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
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { message as msg, Modal } from 'ant-design-vue'
import {
  PlusOutlined, ExportOutlined, UploadOutlined, ReloadOutlined,
  SettingOutlined, UpOutlined, DownOutlined, UserOutlined,
} from '@ant-design/icons-vue'
import type { UploadFile } from 'ant-design-vue'
import {
  bridgeInspectionEvalList, detectUnitOptions, detectTypeOptions, getBridgeOptions,
  addBridgeInspectionEval, updateBridgeInspectionEval, deleteBridgeInspectionEval,
  bridgeRiskRectifyList, syncBridgeRiskRectify,
} from '@/utils/mockInspectionData'
import type { BridgeInspectionEvalItem } from '@/utils/mockInspectionData'
import { regionOptions as allRegions, maintainCategoryOptions } from '@/utils/mockData'

defineOptions({ name: 'BridgeInspectionEval' })

const regionOptions = computed(() => {
  const set = new Set<string>([...allRegions.map((r) => r.value), ...bridgeInspectionEvalList.map((i) => i.region)])
  return [...set]
})
const detectTypes = detectTypeOptions
const gradesE = ['A', 'B', 'C', 'D', 'E']
const leaderOptions = ['王雨晴', '张琦峰', '李明', '汤健', '邹延祥', '江根明', '陈国华', '鄢晓峰']

// 列表数据用 ref 包装引用（mock 数组非响应式，CRUD 后替换引用触发 computed 重算）
const tableData = ref(bridgeInspectionEvalList)
const refreshTable = () => { tableData.value = [...bridgeInspectionEvalList] }

// ---------- 列表 ----------
const columns = [
  { title: '检测名称', dataIndex: 'name', key: 'name', ellipsis: true },
  { title: '桥梁名称', dataIndex: 'bridgeName', key: 'bridgeName', ellipsis: true },
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 130 },
  { title: '检测时间', dataIndex: 'detectDate', key: 'detectDate', width: 110 },
  { title: '检测单位', dataIndex: 'detectUnit', key: 'detectUnit', ellipsis: true },
  { title: '负责人', dataIndex: 'leader', key: 'leader', width: 90 },
  { title: '检测类型', dataIndex: 'detectType', key: 'detectType', width: 100 },
  { title: '养护类别', dataIndex: 'maintainGrade', key: 'maintainGrade', width: 100 },
  { title: '桥梁BCI', dataIndex: 'bci', key: 'bci', width: 90, customRender: ({ text }: any) => text || '—' },
  { title: '评价等级', dataIndex: 'evalLevel', key: 'evalLevel', width: 90 },
  { title: '操作', key: 'action', width: 170 },
]

const filters = reactive({ name: '', bridgeName: '', region: undefined as string | undefined, date: undefined as string | undefined, maintainGrade: undefined as string | undefined })
const filterExpanded = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const filteredData = computed(() =>
  tableData.value.filter((item) => {
    if (filters.name && !item.name.includes(filters.name)) return false
    if (filters.bridgeName && !item.bridgeName.includes(filters.bridgeName)) return false
    if (filters.region && item.region !== filters.region) return false
    if (filters.date && item.detectDate !== filters.date) return false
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
  filters.name = ''; filters.bridgeName = ''; filters.region = undefined; filters.date = undefined; filters.maintainGrade = undefined
  currentPage.value = 1
}
const handleRefresh = () => { msg.success('已刷新') }

const handleExport = () => {
  const header = ['检测名称', '桥梁名称', '归属地区', '检测时间', '检测单位', '负责人', '检测类型', '养护类别', '桥梁BCI', '评价等级']
  const rows = filteredData.value.map((r) => [r.name, r.bridgeName, r.region, r.detectDate, r.detectUnit, r.leader, r.detectType, r.maintainGrade, r.bci, r.evalLevel])
  const csv = '\ufeff' + [header, ...rows].map((r) => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '桥梁检测评价.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  msg.success('导出成功')
}

// ---------- 新增（阶段1） ----------
const addModalVisible = ref(false)
const addForm = reactive({ name: '', detectDate: undefined as string | undefined, detectUnit: '', leader: '', detectType: undefined as string | undefined, maintainGrade: undefined as string | undefined })
const uploadFiles = ref<UploadFile[]>([])
const selectedBridges = ref<Array<{ key: string; name: string; region: string }>>([])

const handleAdd = () => { resetAddForm(); addModalVisible.value = true }
const resetAddForm = () => {
  addForm.name = ''; addForm.detectDate = undefined; addForm.detectUnit = ''
  addForm.leader = ''; addForm.detectType = undefined; addForm.maintainGrade = undefined
  uploadFiles.value = []
  selectedBridges.value = []
}
const beforeUpload = (file: File) => {
  uploadFiles.value = [{ uid: '-1', name: file.name, status: 'done' } as UploadFile]
  return false
}
const handleSaveAndEdit = () => {
  if (!addForm.name) return msg.warning('请输入检测名称')
  if (!selectedBridges.value.length) return msg.warning('请选择桥梁')
  if (!addForm.detectDate) return msg.warning('请选择检测时间')
  if (!addForm.detectUnit) return msg.warning('请选择检测单位')
  if (!addForm.leader) return msg.warning('请选择负责人')
  if (!addForm.detectType) return msg.warning('请选择检测类型')
  if (!addForm.maintainGrade) return msg.warning('请选择养护类别')
  if (!uploadFiles.value.length) return msg.warning('请上传检测报告')
  addBridgeInspectionEval(selectedBridges.value.map((b) => ({
    name: addForm.name,
    bridgeName: b.name,
    region: b.region,
    detectDate: addForm.detectDate!,
    detectUnit: addForm.detectUnit,
    leader: addForm.leader,
    detectType: addForm.detectType!,
    maintainGrade: addForm.maintainGrade!,
    report: uploadFiles.value[0].name,
  })))
  // 同步联动：Ⅰ类不合格/Ⅱ~Ⅴ类 D、E 级评价自动归集至桥梁隐患整改
  const before = bridgeRiskRectifyList.length
  syncBridgeRiskRectify()
  if (bridgeRiskRectifyList.length !== before) msg.info('已同步生成桥梁隐患整改记录')
  msg.success('保存成功，请继续填写评价指标')
  addModalVisible.value = false
  refreshTable()
  const first = bridgeInspectionEvalList[0]
  if (first) openEditMode(first, 'edit')
}

// ---------- 编辑/查看（阶段2） ----------
const editModalVisible = ref(false)
const formMode = ref<'edit' | 'view'>('edit')
const editItem = ref<BridgeInspectionEvalItem | null>(null)
const isView = computed(() => formMode.value === 'view')

const openEditMode = (record: BridgeInspectionEvalItem, mode: 'edit' | 'view') => {
  editItem.value = JSON.parse(JSON.stringify(record))
  formMode.value = mode
  editModalVisible.value = true
}
const handleView = (record: BridgeInspectionEvalItem) => openEditMode(record, 'view')
const handleEdit = (record: BridgeInspectionEvalItem) => openEditMode(record, 'edit')

// 桥梁信息-检测整改记录跳转进入：?view=key 自动打开对应检测详情（查看态）并定位到所在页
const route = useRoute()
onMounted(() => {
  const viewKey = route.query.view as string | undefined
  if (!viewKey) return
  const target = bridgeInspectionEvalList.find((i) => i.key === viewKey)
  if (!target) return
  const idx = filteredData.value.findIndex((i) => i.key === viewKey)
  if (idx >= 0) currentPage.value = Math.floor(idx / pageSize.value) + 1
  openEditMode(target, 'view')
})
const beforeEditUpload = (file: File) => {
  if (editItem.value) editItem.value.report = file.name
  return false
}
const handleEditSubmit = () => {
  if (!editItem.value) return
  updateBridgeInspectionEval(editItem.value.key, editItem.value)
  // 同步联动：判定结果变化时自动归集/移除隐患整改记录
  const before = bridgeRiskRectifyList.length
  syncBridgeRiskRectify()
  if (bridgeRiskRectifyList.length !== before) msg.info('桥梁隐患整改已同步更新')
  refreshTable()
  msg.success('提交成功')
  editModalVisible.value = false
}
const handleEditReset = () => {
  if (!editItem.value) return
  const origin = bridgeInspectionEvalList.find((i) => i.key === editItem.value!.key)
  if (origin) editItem.value = JSON.parse(JSON.stringify(origin))
  msg.info('已重置')
}
const handleDelete = (record: BridgeInspectionEvalItem) => {
  Modal.confirm({
    title: '删除',
    content: '确定要删除该数据吗？',
    okText: '确 认',
    cancelText: '取 消',
    onOk: () => {
      deleteBridgeInspectionEval(record.key)
      syncBridgeRiskRectify()
      refreshTable()
      msg.success('删除成功')
    },
  })
}

// ---------- 选择桥梁 ----------
const bridgeSelectVisible = ref(false)
const bridgeFilter = reactive({ region: undefined as string | undefined, name: '', type: undefined as string | undefined })
const selectedRowKeys = ref<string[]>([])
const bridgeOptions = getBridgeOptions()
const bridgeSelectColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '桥梁名称', dataIndex: 'name', key: 'name', ellipsis: true },
  { title: '综合评价等级', dataIndex: ['extra', 'evalLevel'], key: 'evalLevel', width: 110, customRender: ({ text }: any) => text || '—' },
  { title: '检测时间', dataIndex: ['extra', 'detectTime'], key: 'detectTime', width: 100, customRender: ({ text }: any) => text || '—' },
  { title: '数据是否完善', dataIndex: ['extra', 'dataComplete'], key: 'dataComplete', width: 110 },
  { title: '发布状态', dataIndex: ['extra', 'publishStatus'], key: 'publishStatus', width: 90, customRender: ({ text }: any) => text || '—' },
  { title: '检测是否超期', dataIndex: ['extra', 'isOverdue'], key: 'isOverdue', width: 110, customRender: ({ text }: any) => text || '—' },
]
const filteredBridgeOptions = computed(() =>
  bridgeOptions.filter((b) => {
    if (bridgeFilter.region && b.region !== bridgeFilter.region) return false
    if (bridgeFilter.name && !b.name.includes(bridgeFilter.name)) return false
    return true
  }),
)
const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: string[]) => { selectedRowKeys.value = keys },
}))
const openBridgeSelect = () => {
  selectedRowKeys.value = selectedBridges.value.map((b) => b.key)
  bridgeSelectVisible.value = true
}
const removeSelectedBridge = (idx: number) => { selectedBridges.value.splice(idx, 1) }
const confirmBridgeSelect = () => {
  selectedBridges.value = filteredBridgeOptions.value
    .filter((b) => selectedRowKeys.value.includes(b.key))
    .map((b) => ({ key: b.key, name: b.name, region: b.region }))
  bridgeSelectVisible.value = false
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
