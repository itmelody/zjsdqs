<template>
  <div class="bridge-info-page">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-wrapper">
      <a-breadcrumb>
        <a-breadcrumb-item>
          <HomeOutlined />
          <span>档案管理</span>
        </a-breadcrumb-item>
        <a-breadcrumb-item>基础信息管理</a-breadcrumb-item>
        <a-breadcrumb-item>桥梁信息</a-breadcrumb-item>
      </a-breadcrumb>
    </div>

    <!-- 搜索筛选区域 -->
    <div class="search-section">
      <a-form :model="searchForm" layout="inline">
        <!-- 基础筛选（始终显示） -->
        <a-form-item label="归属地区">
          <a-select
            v-model:value="searchForm.region"
            placeholder="请选择归属地区"
            style="width: 200px"
            allow-clear
          >
            <a-select-option
              v-for="item in regionOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="桥梁名称">
          <a-input
            v-model:value="searchForm.name"
            placeholder="请输入桥梁名称"
            style="width: 200px"
            allow-clear
          />
        </a-form-item>
        <a-form-item label="桥梁类型">
          <a-select
            v-model:value="searchForm.type"
            placeholder="请选择桥梁类型"
            style="width: 200px"
            allow-clear
          >
            <a-select-opt-group label="城市桥梁">
              <a-select-option
                v-for="item in bridgeTypeOptions.filter(i => i.group === '城市桥梁')"
                :key="item.value"
                :value="item.value"
              >
                {{ item.label }}
              </a-select-option>
            </a-select-opt-group>
            <a-select-opt-group label="人行天桥">
              <a-select-option
                v-for="item in bridgeTypeOptions.filter(i => i.group === '人行天桥')"
                :key="item.value"
                :value="item.value"
              >
                {{ item.label }}
              </a-select-option>
            </a-select-opt-group>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-button @click="handleReset" style="margin-right: 8px">
            <template #icon><ReloadOutlined /></template>
            重置
          </a-button>
          <a-button type="primary" @click="handleSearch" style="margin-right: 8px">
            <template #icon><SearchOutlined /></template>
            搜索
          </a-button>
          <a-button type="link" @click="searchExpanded = !searchExpanded">
            {{ searchExpanded ? '收起' : '展开' }}
            <DownOutlined :class="{ 'search-toggle-icon': true, 'search-toggle-icon-up': searchExpanded }" />
          </a-button>
        </a-form-item>
      </a-form>
      <!-- 展开筛选 -->
      <a-form
        v-if="searchExpanded"
        :model="searchForm"
        layout="inline"
        style="margin-top: 16px"
      >
        <a-form-item label="城市桥梁分类">
          <a-select
            v-model:value="searchForm.cityClassification"
            placeholder="请选择"
            style="width: 200px"
            allow-clear
          >
            <a-select-option
              v-for="item in bridgeClassificationOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="综合评价等级">
          <a-select
            v-model:value="searchForm.evalLevel"
            placeholder="请选择"
            style="width: 200px"
            allow-clear
          >
            <a-select-option
              v-for="item in evalLevelOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="是否涉航桥梁">
          <a-select
            v-model:value="searchForm.isNavigationBridge"
            placeholder="请选择"
            style="width: 200px"
            allow-clear
          >
            <a-select-option
              v-for="item in isNavigationBridgeOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="状态">
          <a-select
            v-model:value="searchForm.status"
            placeholder="请选择"
            style="width: 200px"
            allow-clear
          >
            <a-select-option
              v-for="item in statusOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="数据是否完善">
          <a-select
            v-model:value="searchForm.dataComplete"
            placeholder="请选择"
            style="width: 200px"
            allow-clear
          >
            <a-select-option
              v-for="item in dataCompleteOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="发布状态">
          <a-select
            v-model:value="searchForm.publishStatus"
            placeholder="请选择"
            style="width: 200px"
            allow-clear
          >
            <a-select-option
              v-for="item in publishStatusOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="检测是否超期">
          <a-select
            v-model:value="searchForm.isOverdue"
            placeholder="请选择"
            style="width: 200px"
            allow-clear
          >
            <a-select-option
              v-for="item in isOverdueOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </div>

    <!-- 操作栏 -->
    <div class="action-bar">
      <div class="action-bar-left">
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新增
        </a-button>
        <a-button @click="handleExport">
          <template #icon><ExportOutlined /></template>
          导出
        </a-button>
        <a-button @click="handleBatchImport">
          <template #icon><UploadOutlined /></template>
          导入桥梁
        </a-button>
        <a-button @click="handleTemplateDownload">
          <template #icon><DownloadOutlined /></template>
          桥梁模版
        </a-button>
        <a-button @click="handleOverpassImport">
          <template #icon><UploadOutlined /></template>
          导入人行天桥
        </a-button>
        <a-button @click="handleOverpassTemplateDownload">
          <template #icon><DownloadOutlined /></template>
          人行天桥模版
        </a-button>
        <a-button @click="handleSurveyImport">
          <template #icon><UploadOutlined /></template>
          灾普数据导入
        </a-button>
        <a-button @click="handleSurveyTemplateDownload">
          <template #icon><DownloadOutlined /></template>
          灾普数据模板下载
        </a-button>
        <input ref="surveyImportInputRef" type="file" accept=".xlsx,.xls" style="display: none" @change="handleSurveyImportFile" />
        <a-button danger @click="handleBatchDelete" :disabled="selectedRowKeys.length === 0">
          <template #icon><DeleteOutlined /></template>
          批量删除
        </a-button>
        <a-button @click="handleBridgeMap">
          <template #icon><EnvironmentOutlined /></template>
          桥梁地图
        </a-button>
        <span class="stat-tag">
          未完善信息的{{ incompleteCount }}条；未完成本年度评价任务的{{ incompleteCount }}条
        </span>
      </div>
      <div class="action-bar-right">
        <a-button type="link" @click="handleRefresh">
          <template #icon><ReloadOutlined /></template>
        </a-button>
        <a-button type="link">
          <template #icon><SettingOutlined /></template>
        </a-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <a-table
      :columns="columns"
      :data-source="tableData"
      :loading="loading"
      :row-selection="rowSelection"
      :pagination="false"
      rowKey="key"
      size="middle"
      :scroll="{ x: 2000 }"
    >
      <template #bodyCell="{ column, record }">
        <!-- 桥梁类型 -->
        <template v-if="column.key === 'type'">
          <a-tag :color="getBridgeTypeColor(record.type)">{{ record.type }}</a-tag>
        </template>

        <!-- 城市桥梁分类 -->
        <template v-else-if="column.key === 'cityClassification'">
          {{ record.cityClassification || '—' }}
        </template>

        <!-- 是否涉航桥梁 -->
        <template v-if="column.key === 'isNavigationBridge'">
          <a-tag :color="record.isNavigationBridge ? 'blue' : 'default'">
            {{ record.isNavigationBridge ? '是' : '否' }}
          </a-tag>
        </template>

        <!-- 数据是否完善 -->
        <template v-else-if="column.key === 'dataComplete'">
          <a-tag :color="record.dataComplete ? 'success' : 'error'">
            {{ record.dataComplete ? '是' : '否' }}
          </a-tag>
        </template>

        <!-- 检测是否超期 -->
        <template v-else-if="column.key === 'isOverdue'">
          <a-tag :color="record.isOverdue === '已超期' ? 'error' : 'success'">
            {{ record.isOverdue }}
          </a-tag>
        </template>

        <!-- 发布状态 -->
        <template v-else-if="column.key === 'publishStatus'">
          <a-tag :color="record.publishStatus === '已发布' ? 'success' : 'default'">
            {{ record.publishStatus }}
          </a-tag>
        </template>

        <!-- 操作列 -->
        <template v-else-if="column.key === 'action'">
          <div class="table-actions">
            <a-button type="link" size="small" class="table-actions-view" @click="handleView(record)">
              查看
            </a-button>
            <a-button type="link" size="small" class="table-actions-edit" @click="handleEdit(record)">
              编辑
            </a-button>
            <a-button type="link" size="small" class="table-actions-delete" @click="handleDelete(record)">
              删除
            </a-button>
            <a-button type="link" size="small" class="table-actions-log" @click="handleLog(record)">
              日志
            </a-button>
          </div>
        </template>
      </template>
    </a-table>

    <!-- 分页 -->
    <div class="pagination-wrapper">
      <a-pagination
        v-model:current="pagination.current"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :show-total="((total: number) => `共${total}条`) as any"
        :show-size-changer="true"
        :show-quick-jumper="true"
        :page-size-options="['10', '20', '50', '100']"
        @change="handlePageChange"
        @showSizeChange="handlePageSizeChange"
      />
    </div>

    <!-- 桥梁表单弹窗（新增/查看/编辑共用） -->
    <a-modal
      v-model:open="addVisible"
      :footer="null"
      width="1100px"
      :body-style="{ padding: '0' }"
      class="add-bridge-modal"
    >
      <template #title>
        <div class="add-modal-header">
          <span class="add-modal-title">{{ formTitle }}</span>
          <a-button v-if="formMode !== 'view' && !isOverpass" type="primary" class="add-sub-card-btn" @click="addSubCard">
            <template #icon><PlusOutlined /></template>
            新增子桥资料卡
          </a-button>
        </div>
      </template>
      <div class="add-bridge-content">
        <a-tabs v-model:activeKey="addActiveTab">
          <!-- 基础信息 Tab -->
          <a-tab-pane key="basic" tab="基础信息">
            <div class="add-bridge-form">
              <a-form :model="addForm" layout="horizontal" :label-col="{ style: { width: '100px' } }">
                <!-- 基础信息区域（对齐线上） -->
                <div class="form-section">
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="桥梁名称" required>
                        <a-input v-model:value="addForm.name" placeholder="请输入桥梁名称" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="桥梁类型" required>
                        <a-select v-model:value="addForm.type" placeholder="请选择" :disabled="isView">
                          <a-select-opt-group label="城市桥梁">
                            <a-select-option
                              v-for="item in bridgeTypeOptions.filter(i => i.group === '城市桥梁')"
                              :key="item.value"
                              :value="item.value"
                            >
                              {{ item.label }}
                            </a-select-option>
                          </a-select-opt-group>
                          <a-select-opt-group label="人行天桥">
                            <a-select-option
                              v-for="item in bridgeTypeOptions.filter(i => i.group === '人行天桥')"
                              :key="item.value"
                              :value="item.value"
                            >
                              {{ item.label }}
                            </a-select-option>
                          </a-select-opt-group>
                        </a-select>
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-row :gutter="24">
                    <a-col :span="12" v-if="addForm.type === '城市桥梁'">
                      <a-form-item label="城市桥梁分类" required>
                        <a-select v-model:value="addForm.cityClassification" placeholder="请选择" :disabled="isView">
                          <a-select-option
                            v-for="item in bridgeClassificationOptions"
                            :key="item.value"
                            :value="item.value"
                          >
                            {{ item.label }}
                          </a-select-option>
                        </a-select>
                      </a-form-item>
                    </a-col>
                    <a-col v-if="addForm.type" :span="12">
                      <a-form-item label="结构类型" required>
                        <a-select v-model:value="addForm.structureType" placeholder="请选择" :disabled="isView">
                          <a-select-option
                            v-for="item in structureTypeOptions"
                            :key="item.value"
                            :value="item.value"
                          >
                            {{ item.label }}
                          </a-select-option>
                        </a-select>
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-row v-if="addForm.type" :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="建成年月" required>
                        <UnknownDatePicker v-model:value="addForm.buildTime" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="养护类别" required>
                        <a-select v-model:value="addForm.maintainGrade" placeholder="请选择" :disabled="isView">
                          <a-select-option
                            v-for="item in maintainCategoryOptions"
                            :key="item.value"
                            :value="item.value"
                          >
                            {{ item.label }}
                          </a-select-option>
                        </a-select>
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="归属地区" required>
                        <a-select v-model:value="addForm.region" placeholder="请选择区县" :disabled="isView">
                          <a-select-option
                            v-for="item in regionOptions"
                            :key="item.value"
                            :value="item.value"
                          >
                            {{ item.label }}
                          </a-select-option>
                        </a-select>
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="检测周期">
                        <a-input-group compact style="display: flex">
                          <a-input-number
                            v-model:value="addForm.detectionPeriodValue"
                            :min="0"
                            :disabled="isView"
                            style="width: calc(100% - 90px)"
                          />
                          <a-select v-model:value="addForm.detectionPeriodUnit" :disabled="isView" style="width: 90px">
                            <a-select-option value="年">年</a-select-option>
                            <a-select-option value="半年">半年</a-select-option>
                            <a-select-option value="季度">季度</a-select-option>
                            <a-select-option value="月">月</a-select-option>
                          </a-select>
                        </a-input-group>
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="是否为重要路段">
                        <a-select :value="addForm.isImportantSection ? '是' : (addForm.isImportantSection === false ? '否' : undefined)" placeholder="请选择" :disabled="isView" @change="(v: any) => addForm.isImportantSection = v === '是'">
                          <a-select-option value="否">否</a-select-option>
                          <a-select-option value="是">是</a-select-option>
                        </a-select>
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="桥梁位置" required>
                        <div style="display: flex; gap: 8px; align-items: center">
                          <a-button type="primary" size="small" class="location-btn">
                            {{ isView ? '查看点位位置' : '选择点位位置' }}
                          </a-button>
                          <span style="color: rgba(0,0,0,0.45); font-size: 12px">请在资料卡内编辑桥梁位置</span>
                        </div>
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>

                <!-- 三级责任体系（对齐线上：每行3字段 + 组间分隔线） -->
                <div class="form-section">
                  <h3 class="form-section-title">三级责任体系：</h3>
                  <a-row :gutter="24">
                    <a-col :span="8">
                      <a-form-item label="行业主管单位" required>
                        <a-input v-model:value="addForm.industryUnit" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="责任人" required>
                        <a-input v-model:value="addForm.industryPerson" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="联系方式" required>
                        <a-input v-model:value="addForm.industryContact" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-divider style="margin: 8px 0" />
                  <a-row :gutter="24">
                    <a-col :span="8">
                      <a-form-item label="设施管理单位" required>
                        <a-input v-model:value="addForm.facilityManageUnit" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="责任人" required>
                        <a-input v-model:value="addForm.facilityManagePerson" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="联系方式" required>
                        <a-input v-model:value="addForm.facilityManageContact" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-divider style="margin: 8px 0" />
                  <a-row :gutter="24">
                    <a-col :span="8">
                      <a-form-item label="设施养护单位" required>
                        <a-input v-model:value="addForm.facilityMaintainUnit" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="责任人" required>
                        <a-input v-model:value="addForm.facilityMaintainPerson" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="责任人联系方式" required>
                        <a-input v-model:value="addForm.facilityMaintainContact" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-divider style="margin: 8px 0" />
                  <a-row :gutter="24">
                    <a-col :span="8">
                      <a-form-item label="公安交警联动单位">
                        <a-input v-model:value="addForm.policeUnit" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="联系人">
                        <a-input v-model:value="addForm.policeContact" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="联系方式">
                        <a-input v-model:value="addForm.policeContactPhone" placeholder="点击选择" :disabled="isView" />
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-divider style="margin: 8px 0" />
                </div>

                <!-- 安全管理（对齐线上：两个 radio） -->
                <div class="form-section">
                  <h3 class="form-section-title">安全管理：</h3>
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="是否涉航桥梁" required>
                        <a-radio-group v-model:value="addForm.isNavigationBridge" :disabled="isView">
                          <a-radio :value="false">否</a-radio>
                          <a-radio :value="true">是</a-radio>
                        </a-radio-group>
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="是否为大件运输通道" required>
                        <a-radio-group v-model:value="addForm.isHeavyTransport" :disabled="isView">
                          <a-radio :value="false">否</a-radio>
                          <a-radio :value="true">是</a-radio>
                        </a-radio-group>
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>
              </a-form>
            </div>
          </a-tab-pane>

          <!-- 桥梁资料卡 Tab（人行天桥时不显示） -->
          <a-tab-pane v-if="!isOverpass" key="card" tab="桥梁资料卡">
            <!-- 查看模式：完整只读资料卡（对齐线上 ant-descriptions 每行3字段） -->
            <div v-if="isView" class="bridge-view-card">
              <!-- 资料卡下载 -->
              <div style="margin-bottom: 12px">
                <a-button size="small" @click="handleCardDownload">资料卡下载</a-button>
              </div>
              <!-- 基础信息区（对齐线上：ant-col-12/24 布局） -->
              <div class="card-top-form">
                <a-row :gutter="24">
                  <a-col :span="12">
                    <a-form-item label="桥梁名称">
                      <a-input :value="cardBasicInfo.name" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="所在道路">
                      <a-input :value="cardBasicInfo.roadName" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="跨越">
                      <a-input :value="cardBasicInfo.cross" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="等级">
                      <a-input :value="cardBasicInfo.grade" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="24">
                    <a-form-item label="桥梁位置">
                      <a-input :value="cardBasicInfo.location" disabled />
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
              <!-- 6 个 ant-descriptions 分组（每行3字段，label 130px） -->
              <div v-for="grp in cardViewGroups" :key="grp.title" class="card-section">
                <div class="card-section-title">{{ grp.title }}</div>
                <a-descriptions :column="3" size="small" bordered>
                  <a-descriptions-item
                    v-for="item in grp.rows"
                    :key="item.label"
                    :label="item.label"
                    :label-style="{ width: '130px' }"
                  >
                    {{ item.value }}
                  </a-descriptions-item>
                </a-descriptions>
              </div>
              <!-- 桥梁概况 -->
              <div class="card-section">
                <div class="card-section-title">桥梁概况</div>
                <a-textarea :value="cardText.overview" disabled :rows="3" style="resize: none" />
              </div>
              <!-- 附件上传 -->
              <div class="card-section">
                <div class="card-section-title">附件上传</div>
                <div class="card-empty-hint">暂无附件</div>
              </div>
              <!-- 结构简图 -->
              <div class="card-section">
                <div class="card-section-title">结构简图</div>
                <div class="card-empty-hint">暂无结构简图</div>
              </div>
              <!-- 附照（桥梁平面图、桥梁立面图） -->
              <div class="card-section">
                <div class="card-section-title">附照（桥梁平面图、桥梁立面图）</div>
                <div class="card-empty-hint">暂无附照</div>
              </div>
              <!-- 制表信息 -->
              <div class="card-section">
                <div class="card-section-title">制表信息</div>
                <a-descriptions :column="2" size="small" bordered>
                  <a-descriptions-item label="审定" :label-style="{ width: '130px' }">{{ cardTextInfo.audit }}</a-descriptions-item>
                  <a-descriptions-item label="复核" :label-style="{ width: '130px' }">{{ cardTextInfo.review }}</a-descriptions-item>
                  <a-descriptions-item label="制表" :label-style="{ width: '130px' }">{{ cardTextInfo.draft }}</a-descriptions-item>
                  <a-descriptions-item label="日期" :label-style="{ width: '130px' }">{{ cardTextInfo.cardDate }}</a-descriptions-item>
                </a-descriptions>
              </div>
            </div>
            <!-- 编辑/新增模式：可编辑表单 -->
            <div v-else class="bridge-card-form">
              <a-form :model="bridgeCardForm" layout="horizontal" :label-col="{ style: { width: '110px' } }" :disabled="isView">
                <!-- 顶部独立字段（对齐线上：桥梁名称/所在道路/跨越/等级/桥梁位置） -->
                <div class="card-top-form">
                  <a-row :gutter="24">
                    <a-col :span="12" v-for="f in bridgeCardTopFields" :key="f.field">
                      <a-form-item>
                        <template #label>
                          <span class="card-label-text">{{ f.label }}</span>
                          <span v-if="f.required" class="card-required-mark">*</span>
                        </template>
                        <!-- 跨越：下拉（选项同普查表跨越类别，二者同字段联动） -->
                        <a-select
                          v-if="f.field === 'crossLevel'"
                          v-model:value="bridgeCardForm.crossLevel"
                          placeholder="请选择"
                          :disabled="isView"
                        >
                          <a-select-option v-for="item in crossCategoryOptions" :key="item" :value="item">{{ item }}</a-select-option>
                        </a-select>
                        <a-input
                          v-else
                          v-model:value="bridgeCardForm[f.field]"
                          :disabled="f.disabled || isView"
                          placeholder="请输入"
                        />
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>
                <div v-for="grp in bridgeCardEditGroups" :key="grp.title" class="card-section">
                  <div class="card-section-title">{{ grp.title }}</div>
                  <a-table
                    :columns="cardThreeCols"
                    :data-source="bridgeCardEditGridData(grp.start, grp.end)"
                    :show-header="false"
                    :pagination="false"
                    bordered
                    size="small"
                    :class="'card-table'"
                  >
                    <template #bodyCell="{ column, record }">
                      <template v-if="column.key === 'label'">
                        <div class="card-cell-label">{{ record.label }}<span v-if="record.required" class="card-required-mark">*</span></div>
                      </template>
                      <template v-else-if="column.key === 'value'">
                        <a-select
                          v-if="record['isSelect']"
                          v-model:value="bridgeCardForm[record.field]"
                          :options="record['options']"
                          placeholder="请选择"
                          :disabled="record.disabled || isView"
                          style="width: 100%"
                        />
                        <component
                          v-else-if="record.field"
                          :is="record.component || 'a-input'"
                          v-bind="record.props || {}"
                          v-model:value="bridgeCardForm[record.field]"
                          :disabled="record.disabled"
                          style="width: 100%"
                        >
                          <template v-if="record.suffix">
                            <span>{{ record.suffix }}</span>
                          </template>
                        </component>
                      </template>
                      <template v-else-if="column.key === 'label2'">
                        <div class="card-cell-label">{{ record.label2 }}<span v-if="record.required2" class="card-required-mark">*</span></div>
                      </template>
                      <template v-else-if="column.key === 'value2'">
                        <a-select
                          v-if="record['isSelect2']"
                          v-model:value="bridgeCardForm[record.field2]"
                          :options="record['options2']"
                          placeholder="请选择"
                          :disabled="record.disabled2 || isView"
                          style="width: 100%"
                        />
                        <component
                          v-else-if="record.field2"
                          :is="record.component2 || 'a-input'"
                          v-bind="record.props2 || {}"
                          v-model:value="bridgeCardForm[record.field2]"
                          :disabled="record.disabled2"
                          style="width: 100%"
                        >
                          <template v-if="record.suffix2">
                            <span>{{ record.suffix2 }}</span>
                          </template>
                        </component>
                      </template>
                      <template v-else-if="column.key === 'label3'">
                        <div class="card-cell-label">{{ record.label3 }}<span v-if="record.required3" class="card-required-mark">*</span></div>
                      </template>
                      <template v-else-if="column.key === 'value3'">
                        <a-select
                          v-if="record['isSelect3']"
                          v-model:value="bridgeCardForm[record.field3]"
                          :options="record['options3']"
                          placeholder="请选择"
                          :disabled="record.disabled3 || isView"
                          style="width: 100%"
                        />
                        <component
                          v-else-if="record.field3"
                          :is="record.component3 || 'a-input'"
                          v-bind="record.props3 || {}"
                          v-model:value="bridgeCardForm[record.field3]"
                          :disabled="record.disabled3"
                          style="width: 100%"
                        >
                          <template v-if="record.suffix3">
                            <span>{{ record.suffix3 }}</span>
                          </template>
                        </component>
                      </template>
                    </template>
                  </a-table>
                </div>

                <!-- 桥梁概况 -->
                <div class="card-section">
                  <div class="card-section-title">桥梁概况</div>
                  <a-form-item label="桥梁概况" :label-col="{ style: { width: '110px' } }">
                    <a-textarea
                      v-model:value="bridgeCardForm.overview"
                      :rows="4"
                      :maxlength="200"
                      placeholder="请输入桥梁概况"
                      show-count
                    />
                  </a-form-item>
                </div>

                <!-- 结构简图 / 附照 -->
                <div class="card-section">
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="结构简图" :label-col="{ style: { width: '110px' } }">
                        <a-upload :before-upload="() => false" :disabled="isView">
                          <a-button :disabled="isView">
                            <template #icon><UploadOutlined /></template>
                            上传文件
                          </a-button>
                        </a-upload>
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="附照" :label-col="{ style: { width: '110px' } }">
                        <a-upload :before-upload="() => false" :disabled="isView">
                          <a-button :disabled="isView">
                            <template #icon><UploadOutlined /></template>
                            上传文件
                          </a-button>
                        </a-upload>
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>

                <!-- 制表信息 -->
                <div class="card-section">
                  <div class="card-section-title">制表信息</div>
                  <a-row :gutter="24">
                    <a-col :span="6">
                      <a-form-item label="审定" :label-col="{ style: { width: '60px' } }">
                        <a-input v-model:value="bridgeCardForm.audit" placeholder="请输入" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="复核" :label-col="{ style: { width: '60px' } }">
                        <a-input v-model:value="bridgeCardForm.review" placeholder="请输入" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="制表" :label-col="{ style: { width: '60px' } }">
                        <a-input v-model:value="bridgeCardForm.draft" placeholder="请输入" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="日期" :label-col="{ style: { width: '60px' } }">
                        <a-date-picker
                          v-model:value="bridgeCardForm.cardDate"
                          style="width: 100%"
                          value-format="YYYY-MM-DD"
                        />
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>
              </a-form>
            </div>
          </a-tab-pane>

          <!-- 通航资料卡 Tab（人行天桥时不显示，仅涉航桥梁显示） -->
          <a-tab-pane v-if="!isOverpass && currentViewRecord && (isView ? currentViewRecord.isNavigationBridge : true)" key="nav" tab="通航资料卡">
            <!-- 查看模式：对齐线上布局（span=12/24 混合、radio、InputNumber、textarea） -->
            <div v-if="isView" class="bridge-sub-card-form nav-card-view">
              <a-form layout="horizontal" :label-col="{ style: { width: '180px' } }">
                <a-row :gutter="10">
                  <a-col v-for="item in navCardData" :key="item.label" :span="item.span">
                    <a-form-item
                      :label="item.label"
                      :class="{ 'nav-extra-long-label': item.extraLong }"
                      :label-col="item.extraLong ? { style: { width: '240px', whiteSpace: 'normal', lineHeight: '1.5' } } : undefined"
                    >
                      <!-- radio 字段 -->
                      <template v-if="item.type === 'radio'">
                        <a-radio-group :value="item.value" disabled>
                          <a-radio value="否" disabled>否</a-radio>
                          <a-radio value="是" disabled>是</a-radio>
                        </a-radio-group>
                      </template>
                      <!-- textarea 字段 -->
                      <template v-else-if="item.type === 'textarea'">
                        <a-textarea :value="item.value" disabled :rows="2" />
                      </template>
                      <!-- InputNumber 字段 -->
                      <template v-else-if="item.type === 'number'">
                        <a-input-number :value="item.value" disabled style="width: 100%" />
                      </template>
                      <!-- 普通文本 -->
                      <template v-else>
                        <a-input :value="item.value" disabled />
                      </template>
                    </a-form-item>
                  </a-col>
                </a-row>
              </a-form>
            </div>
            <!-- 编辑/新增模式：动态表单（对齐线上：span=12/24 混合布局） -->
            <div v-else class="nav-card-edit-form">
              <a-form :model="navCardEditForm" layout="horizontal" :label-col="{ style: { width: '300px' } }" :disabled="false">
                <a-row :gutter="24">
                  <a-col :span="f.span || 12" v-for="f in navCardEditFields" :key="f.field">
                    <a-form-item :label="f.label" :label-col="f.span === 24 ? { style: { width: '300px' } } : { style: { width: '200px' } }">
                      <template v-if="f.type === 'radio' || f.options">
                        <a-radio-group v-model:value="navCardEditForm[f.field]" button-style="solid">
                          <a-radio-button v-for="opt in f.options" :key="opt" :value="opt">{{ opt }}</a-radio-button>
                        </a-radio-group>
                      </template>
                      <template v-else>
                        <a-input v-model:value="navCardEditForm[f.field]" :disabled="f.disabled" placeholder="请输入" />
                      </template>
                    </a-form-item>
                  </a-col>
                </a-row>
              </a-form>
            </div>
          </a-tab-pane>

          <!-- 子桥资料卡 Tab（查看模式：固定子桥1/子桥2；编辑模式：动态列表） -->
          <!-- 查看模式：子桥1 -->
          <a-tab-pane v-if="!isOverpass && isView && currentViewRecord && (currentViewRecord as any).subBridges && (currentViewRecord as any).subBridges.length > 0" key="sub1" tab="子桥1资料卡">
            <div class="bridge-sub-card-form">
              <!-- 资料卡下载 -->
              <div style="margin-bottom: 12px">
                <a-button size="small" @click="handleCardDownload">资料卡下载</a-button>
              </div>
              <!-- 基础信息区 -->
              <div class="card-top-form">
                <a-row :gutter="24">
                  <a-col :span="12">
                    <a-form-item label="桥梁名称">
                      <a-input :value="subBasicInfo(0).name" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="所在道路">
                      <a-input :value="subBasicInfo(0).roadName" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="跨越">
                      <a-input :value="subBasicInfo(0).cross" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="等级">
                      <a-input :value="subBasicInfo(0).grade" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="24">
                    <a-form-item label="桥梁位置">
                      <a-input :value="subBasicInfo(0).location" disabled />
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
              <div v-for="grp in subCardData(currentViewRecord, 0)" :key="grp.title" class="card-section">
                <div class="card-section-title">{{ grp.title }}</div>
                <a-descriptions :column="3" size="small" bordered>
                  <a-descriptions-item
                    v-for="item in grp.rows"
                    :key="item.label"
                    :label="item.label"
                    :label-style="{ width: '130px' }"
                  >
                    {{ item.value }}
                  </a-descriptions-item>
                </a-descriptions>
              </div>
              <!-- 桥梁概况 -->
              <div class="card-section">
                <div class="card-section-title">桥梁概况</div>
                <a-form-item label="桥梁概况" :label-col="{ style: { width: '110px' } }">
                  <a-textarea :value="subExtraInfo(0).overview" disabled :rows="4" />
                </a-form-item>
              </div>
              <!-- 结构简图 / 附照 -->
              <div class="card-section">
                <a-row :gutter="24">
                  <a-col :span="12">
                    <a-form-item label="结构简图" :label-col="{ style: { width: '110px' } }">
                      <a-upload :before-upload="() => false" disabled>
                        <a-button disabled>
                          <template #icon><UploadOutlined /></template>
                          上传文件
                        </a-button>
                      </a-upload>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="附照" :label-col="{ style: { width: '110px' } }">
                      <a-upload :before-upload="() => false" disabled>
                        <a-button disabled>
                          <template #icon><UploadOutlined /></template>
                          上传文件
                        </a-button>
                      </a-upload>
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
              <!-- 制表信息 -->
              <div class="card-section">
                <div class="card-section-title">制表信息</div>
                <a-descriptions :column="4" size="small" bordered>
                  <a-descriptions-item label="审定" :label-style="{ width: '80px' }">{{ subExtraInfo(0).audit }}</a-descriptions-item>
                  <a-descriptions-item label="复核" :label-style="{ width: '80px' }">{{ subExtraInfo(0).review }}</a-descriptions-item>
                  <a-descriptions-item label="制表" :label-style="{ width: '80px' }">{{ subExtraInfo(0).draft }}</a-descriptions-item>
                  <a-descriptions-item label="日期" :label-style="{ width: '80px' }">{{ subExtraInfo(0).cardDate }}</a-descriptions-item>
                </a-descriptions>
              </div>
            </div>
          </a-tab-pane>

          <!-- 查看模式：子桥2 -->
          <a-tab-pane v-if="!isOverpass && isView && currentViewRecord && (currentViewRecord as any).subBridges && (currentViewRecord as any).subBridges.length > 1" key="sub2" tab="子桥2资料卡">
            <div class="bridge-sub-card-form">
              <!-- 资料卡下载 -->
              <div style="margin-bottom: 12px">
                <a-button size="small" @click="handleCardDownload">资料卡下载</a-button>
              </div>
              <!-- 基础信息区 -->
              <div class="card-top-form">
                <a-row :gutter="24">
                  <a-col :span="12">
                    <a-form-item label="桥梁名称">
                      <a-input :value="subBasicInfo(1).name" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="所在道路">
                      <a-input :value="subBasicInfo(1).roadName" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="跨越">
                      <a-input :value="subBasicInfo(1).cross" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="等级">
                      <a-input :value="subBasicInfo(1).grade" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="24">
                    <a-form-item label="桥梁位置">
                      <a-input :value="subBasicInfo(1).location" disabled />
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
              <div v-for="grp in subCardData(currentViewRecord, 1)" :key="grp.title" class="card-section">
                <div class="card-section-title">{{ grp.title }}</div>
                <a-descriptions :column="3" size="small" bordered>
                  <a-descriptions-item
                    v-for="item in grp.rows"
                    :key="item.label"
                    :label="item.label"
                    :label-style="{ width: '130px' }"
                  >
                    {{ item.value }}
                  </a-descriptions-item>
                </a-descriptions>
              </div>
              <!-- 桥梁概况 -->
              <div class="card-section">
                <div class="card-section-title">桥梁概况</div>
                <a-form-item label="桥梁概况" :label-col="{ style: { width: '110px' } }">
                  <a-textarea :value="subExtraInfo(1).overview" disabled :rows="4" />
                </a-form-item>
              </div>
              <!-- 结构简图 / 附照 -->
              <div class="card-section">
                <a-row :gutter="24">
                  <a-col :span="12">
                    <a-form-item label="结构简图" :label-col="{ style: { width: '110px' } }">
                      <a-upload :before-upload="() => false" disabled>
                        <a-button disabled>
                          <template #icon><UploadOutlined /></template>
                          上传文件
                        </a-button>
                      </a-upload>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="附照" :label-col="{ style: { width: '110px' } }">
                      <a-upload :before-upload="() => false" disabled>
                        <a-button disabled>
                          <template #icon><UploadOutlined /></template>
                          上传文件
                        </a-button>
                      </a-upload>
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
              <!-- 制表信息 -->
              <div class="card-section">
                <div class="card-section-title">制表信息</div>
                <a-descriptions :column="4" size="small" bordered>
                  <a-descriptions-item label="审定" :label-style="{ width: '80px' }">{{ subExtraInfo(1).audit }}</a-descriptions-item>
                  <a-descriptions-item label="复核" :label-style="{ width: '80px' }">{{ subExtraInfo(1).review }}</a-descriptions-item>
                  <a-descriptions-item label="制表" :label-style="{ width: '80px' }">{{ subExtraInfo(1).draft }}</a-descriptions-item>
                  <a-descriptions-item label="日期" :label-style="{ width: '80px' }">{{ subExtraInfo(1).cardDate }}</a-descriptions-item>
                </a-descriptions>
              </div>
            </div>
          </a-tab-pane>

          <!-- 编辑/新增模式：动态子桥 tab -->
          <a-tab-pane v-for="sk in subCardFormKeys" v-if="!isView" :key="sk.key" :tab="sk.label" :force-render="true">
            <div class="bridge-sub-card-edit">
              <a-form :model="subCardEditForms[sk.key]" layout="horizontal" :label-col="{ style: { width: '110px' } }">
                <!-- 顶部独立字段（对齐线上：桥梁名称/所在道路/跨越/等级/桥梁位置） -->
                <div class="card-top-form">
                  <a-row :gutter="24">
                    <a-col :span="12" v-for="f in subCardTopFields" :key="f.field">
                      <a-form-item>
                        <template #label>
                          <span class="card-label-text">{{ f.label }}</span>
                          <span v-if="f.required" class="card-required-mark">*</span>
                        </template>
                        <a-input
                          v-model:value="subCardEditForms[sk.key][f.field]"
                          :disabled="f.disabled"
                          placeholder="请输入"
                        />
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>
                <div v-for="grp in subCardEditGroups" :key="grp.title" class="card-section">
                  <div class="card-section-title">{{ grp.title }}</div>
                  <!-- 3列分组 -->
                  <a-table
                    :columns="cardThreeCols"
                    :data-source="subCardEditGridData(sk.key, grp.start, grp.end)"
                    :show-header="false"
                    :pagination="false"
                    bordered
                    size="small"
                    :class="'card-table'"
                  >
                    <template #bodyCell="{ column, record }">
                      <template v-if="column.key === 'label'">
                        <div class="card-cell-label">{{ record.label }}<span v-if="record.required" class="card-required-mark">*</span></div>
                      </template>
                      <template v-else-if="column.key === 'value'">
                        <a-select
                          v-if="record['isSelect']"
                          v-model:value="subCardEditForms[sk.key][record.field]"
                          :options="record['options']"
                          placeholder="请选择"
                          :disabled="record.disabled"
                          style="width: 100%"
                        />
                        <component
                          v-else-if="record.field"
                          :is="record.component || 'a-input'"
                          v-bind="record.props || {}"
                          v-model:value="subCardEditForms[sk.key][record.field]"
                          :disabled="record.disabled"
                          style="width: 100%"
                        >
                          <template v-if="record.suffix">
                            <span>{{ record.suffix }}</span>
                          </template>
                        </component>
                      </template>
                      <template v-else-if="column.key === 'label2'">
                        <div class="card-cell-label">{{ record.label2 }}<span v-if="record.required2" class="card-required-mark">*</span></div>
                      </template>
                      <template v-else-if="column.key === 'value2'">
                        <a-select
                          v-if="record['isSelect2']"
                          v-model:value="subCardEditForms[sk.key][record.field2]"
                          :options="record['options2']"
                          placeholder="请选择"
                          :disabled="record.disabled2"
                          style="width: 100%"
                        />
                        <component
                          v-else-if="record.field2"
                          :is="record.component2 || 'a-input'"
                          v-bind="record.props2 || {}"
                          v-model:value="subCardEditForms[sk.key][record.field2]"
                          :disabled="record.disabled2"
                          style="width: 100%"
                        >
                          <template v-if="record.suffix2">
                            <span>{{ record.suffix2 }}</span>
                          </template>
                        </component>
                      </template>
                      <template v-else-if="column.key === 'label3'">
                        <div class="card-cell-label">{{ record.label3 }}<span v-if="record.required3" class="card-required-mark">*</span></div>
                      </template>
                      <template v-else-if="column.key === 'value3'">
                        <a-select
                          v-if="record['isSelect3']"
                          v-model:value="subCardEditForms[sk.key][record.field3]"
                          :options="record['options3']"
                          placeholder="请选择"
                          :disabled="record.disabled3"
                          style="width: 100%"
                        />
                        <component
                          v-else-if="record.field3"
                          :is="record.component3 || 'a-input'"
                          v-bind="record.props3 || {}"
                          v-model:value="subCardEditForms[sk.key][record.field3]"
                          :disabled="record.disabled3"
                          style="width: 100%"
                        >
                          <template v-if="record.suffix3">
                            <span>{{ record.suffix3 }}</span>
                          </template>
                        </component>
                      </template>
                    </template>
                  </a-table>
                </div>

                <!-- 桥梁概况 -->
                <div class="card-section">
                  <div class="card-section-title">桥梁概况</div>
                  <a-form-item label="桥梁概况" :label-col="{ style: { width: '110px' } }">
                    <a-textarea
                      v-model:value="subCardEditForms[sk.key].overview"
                      :rows="4"
                      :maxlength="200"
                      placeholder="请输入桥梁概况"
                      show-count
                    />
                  </a-form-item>
                </div>

                <!-- 结构简图 / 附照 -->
                <div class="card-section">
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="结构简图" :label-col="{ style: { width: '110px' } }">
                        <a-upload :before-upload="() => false" :disabled="isView">
                          <a-button :disabled="isView">
                            <template #icon><UploadOutlined /></template>
                            上传文件
                          </a-button>
                        </a-upload>
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="附照" :label-col="{ style: { width: '110px' } }">
                        <a-upload :before-upload="() => false" :disabled="isView">
                          <a-button :disabled="isView">
                            <template #icon><UploadOutlined /></template>
                            上传文件
                          </a-button>
                        </a-upload>
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>

                <!-- 制表信息 -->
                <div class="card-section">
                  <div class="card-section-title">制表信息</div>
                  <a-row :gutter="24">
                    <a-col :span="6">
                      <a-form-item label="审定" :label-col="{ style: { width: '60px' } }">
                        <a-input v-model:value="subCardEditForms[sk.key].audit" placeholder="请输入" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="复核" :label-col="{ style: { width: '60px' } }">
                        <a-input v-model:value="subCardEditForms[sk.key].review" placeholder="请输入" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="制表" :label-col="{ style: { width: '60px' } }">
                        <a-input v-model:value="subCardEditForms[sk.key].draft" placeholder="请输入" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="日期" :label-col="{ style: { width: '60px' } }">
                        <a-date-picker
                          v-model:value="subCardEditForms[sk.key].cardDate"
                          style="width: 100%"
                          value-format="YYYY-MM-DD"
                        />
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>
              </a-form>
            </div>
          </a-tab-pane>
          <a-tab-pane
            v-if="currentViewRecord && ((isView && currentViewRecord.type === '人行天桥') || (!isView && addForm.type === '人行天桥'))"
            key="overpass" tab="人行天桥资料卡"
          >
            <!-- 查看模式：a-descriptions 3列 -->
            <div v-if="isView" class="bridge-view-card">
              <div style="margin-bottom: 12px">
                <a-button size="small" @click="handleCardDownload">资料卡下载</a-button>
              </div>
              <!-- 顶部独立字段 -->
              <div class="card-top-form">
                <a-row :gutter="24">
                  <a-col :span="12">
                    <a-form-item label="人行天桥名称">
                      <a-input :value="overpassBasicInfo.name" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="所在路名">
                      <a-input :value="overpassBasicInfo.roadName" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="地区">
                      <a-input :value="overpassBasicInfo.district" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="卡号">
                      <a-input :value="overpassBasicInfo.cardNo" disabled />
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
              <div v-for="grp in overpassViewGroups" :key="grp.title" class="card-section">
                <div class="card-section-title">{{ grp.title }}</div>
                <a-descriptions :column="3" size="small" bordered>
                  <a-descriptions-item
                    v-for="item in grp.rows"
                    :key="item.label"
                    :label="item.label"
                    :label-style="{ width: '130px' }"
                  >
                    {{ item.value }}
                  </a-descriptions-item>
                </a-descriptions>
              </div>
              <!-- 桥梁概况 -->
              <div class="card-section">
                <div class="card-section-title">桥梁概况</div>
                <a-textarea :value="overpassExtraInfo.overview" disabled :rows="3" style="resize: none" />
              </div>
              <!-- 结构简图 -->
              <div class="card-section">
                <div class="card-section-title">结构简图</div>
                <div class="card-empty-hint">暂无结构简图</div>
              </div>
              <!-- 附照（桥梁平面图、桥梁立面图） -->
              <div class="card-section">
                <div class="card-section-title">附照（桥梁平面图、桥梁立面图）</div>
                <div class="card-empty-hint">暂无附照</div>
              </div>
              <!-- 制表信息 -->
              <div class="card-section">
                <div class="card-section-title">制表信息</div>
                <a-descriptions :column="2" size="small" bordered>
                  <a-descriptions-item label="审定" :label-style="{ width: '130px' }">{{ overpassExtraInfo.audit }}</a-descriptions-item>
                  <a-descriptions-item label="复核" :label-style="{ width: '130px' }">{{ overpassExtraInfo.review }}</a-descriptions-item>
                  <a-descriptions-item label="制表" :label-style="{ width: '130px' }">{{ overpassExtraInfo.draft }}</a-descriptions-item>
                  <a-descriptions-item label="日期" :label-style="{ width: '130px' }">{{ overpassExtraInfo.cardDate }}</a-descriptions-item>
                </a-descriptions>
              </div>
            </div>
            <!-- 编辑模式：可编辑表单 -->
            <div v-else class="bridge-card-form">
              <!-- 资料卡下载 -->
              <div style="margin-bottom: 12px">
                <a-button size="small" @click="handleCardDownload">资料卡下载</a-button>
              </div>
              <a-form :model="overpassCardForm" layout="horizontal" :label-col="{ style: { width: '110px' } }" :disabled="isView">
                <!-- 顶部独立字段 -->
                <div class="card-top-form">
                  <a-row :gutter="24">
                    <a-col :span="12" v-for="f in overpassTopFields" :key="f.field">
                      <a-form-item>
                        <template #label>
                          <span class="card-label-text">{{ f.label }}</span>
                        </template>
                        <a-input
                          v-model:value="overpassCardForm[f.field]"
                          :disabled="f.disabled"
                          placeholder="请输入"
                        />
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>
                <div v-for="grp in overpassEditGroups" :key="grp.title" class="card-section">
                  <div class="card-section-title">{{ grp.title }}</div>
                  <a-table
                    :columns="cardThreeCols"
                    :data-source="overpassEditGridData(grp.start, grp.end)"
                    :show-header="false"
                    :pagination="false"
                    bordered
                    size="small"
                    :class="'card-table'"
                  >
                    <template #bodyCell="{ column, record }">
                      <template v-if="column.key === 'label'">
                        <div class="card-cell-label">{{ record.label }}</div>
                      </template>
                      <template v-else-if="column.key === 'value'">
                        <component
                          v-if="record.field"
                          :is="record.component || 'a-input'"
                          v-bind="record.props || {}"
                          v-model:value="overpassCardForm[record.field]"
                          :disabled="record.disabled"
                          style="width: 100%"
                        >
                          <template v-if="record.suffix">
                            <span>{{ record.suffix }}</span>
                          </template>
                        </component>
                      </template>
                      <template v-else-if="column.key === 'label2'">
                        <div class="card-cell-label">{{ record.label2 }}</div>
                      </template>
                      <template v-else-if="column.key === 'value2'">
                        <component
                          v-if="record.field2"
                          :is="record.component2 || 'a-input'"
                          v-bind="record.props2 || {}"
                          v-model:value="overpassCardForm[record.field2]"
                          :disabled="record.disabled2"
                          style="width: 100%"
                        >
                          <template v-if="record.suffix2">
                            <span>{{ record.suffix2 }}</span>
                          </template>
                        </component>
                      </template>
                      <template v-else-if="column.key === 'label3'">
                        <div class="card-cell-label">{{ record.label3 }}</div>
                      </template>
                      <template v-else-if="column.key === 'value3'">
                        <component
                          v-if="record.field3"
                          :is="record.component3 || 'a-input'"
                          v-bind="record.props3 || {}"
                          v-model:value="overpassCardForm[record.field3]"
                          :disabled="record.disabled3"
                          style="width: 100%"
                        >
                          <template v-if="record.suffix3">
                            <span>{{ record.suffix3 }}</span>
                          </template>
                        </component>
                      </template>
                    </template>
                  </a-table>
                </div>

                <!-- 桥梁概况 -->
                <div class="card-section">
                  <div class="card-section-title">桥梁概况</div>
                  <a-form-item label="桥梁概况" :label-col="{ style: { width: '110px' } }">
                    <a-textarea
                      v-model:value="overpassCardForm.overview"
                      :rows="4"
                      :maxlength="200"
                      placeholder="请输入桥梁概况"
                      show-count
                    />
                  </a-form-item>
                </div>

                <!-- 结构简图 / 附照 -->
                <div class="card-section">
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="结构简图" :label-col="{ style: { width: '110px' } }">
                        <a-upload :before-upload="() => false" :disabled="isView">
                          <a-button :disabled="isView">
                            <template #icon><UploadOutlined /></template>
                            上传文件
                          </a-button>
                        </a-upload>
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="附照" :label-col="{ style: { width: '110px' } }">
                        <a-upload :before-upload="() => false" :disabled="isView">
                          <a-button :disabled="isView">
                            <template #icon><UploadOutlined /></template>
                            上传文件
                          </a-button>
                        </a-upload>
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>

                <!-- 制表信息 -->
                <div class="card-section">
                  <div class="card-section-title">制表信息</div>
                  <a-row :gutter="24">
                    <a-col :span="6">
                      <a-form-item label="审定" :label-col="{ style: { width: '60px' } }">
                        <a-input v-model:value="overpassCardForm.audit" placeholder="请输入" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="复核" :label-col="{ style: { width: '60px' } }">
                        <a-input v-model:value="overpassCardForm.review" placeholder="请输入" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="制表" :label-col="{ style: { width: '60px' } }">
                        <a-input v-model:value="overpassCardForm.draft" placeholder="请输入" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="日期" :label-col="{ style: { width: '60px' } }">
                        <a-date-picker
                          v-model:value="overpassCardForm.cardDate"
                          style="width: 100%"
                          value-format="YYYY-MM-DD"
                        />
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>
              </a-form>
            </div>
          </a-tab-pane>

          <!-- 承灾体普查表 Tab（市政桥梁普查更新信息采集表，样式对齐道路普查表/线上表单网格） -->
          <a-tab-pane key="survey" tab="承灾体普查表">
            <div class="survey-form">
              <!-- 一、桥梁基本信息 -->
              <div class="survey-section-title">桥梁基本信息</div>
              <div class="survey-card">
                <div class="survey-grid">
                  <!-- 第一行：行政区域 | 管理单位 | 设计单位 -->
                  <div class="survey-cell">
                    <span class="survey-label grey">行政区域</span>
                    <a-select v-model:value="addForm.region" placeholder="请选择归属地区" class="survey-ctrl" disabled>
                      <a-select-option v-for="item in regionOptions" :key="item.value" :value="item.value">{{ item.label }}</a-select-option>
                    </a-select>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">管理单位</span>
                    <a-input v-model:value="addForm.facilityManageUnit" placeholder="基础信息内填写" class="survey-ctrl" disabled />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">设计单位</span>
                    <a-input v-model:value="bridgeCardForm.designUnit" placeholder="桥梁资料卡内填写" class="survey-ctrl" disabled />
                  </div>
                  <!-- 第二行：桥梁名称 | 设计名称（曾用名）| 桥梁类别 -->
                  <div class="survey-cell">
                    <span class="survey-label grey">桥梁名称</span>
                    <a-input v-model:value="addForm.name" class="survey-ctrl" disabled />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">设计名称（曾用名）</span>
                    <a-input v-model:value="surveyForm.formerlyName" placeholder="请输入" class="survey-ctrl" :disabled="isView" />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">桥梁类别</span>
                    <a-select v-model:value="addForm.cityClassification" placeholder="基础信息内填写" class="survey-ctrl" disabled>
                      <a-select-option v-for="item in bridgeClassificationOptions" :key="item.value" :value="item.value">{{ item.label }}</a-select-option>
                    </a-select>
                  </div>
                  <!-- 第三行：起点所在道路 | 终点所在道路 | 所在道路等级 -->
                  <div class="survey-cell">
                    <span class="survey-label">起点所在道路（线路）名称</span>
                    <a-input v-model:value="surveyForm.startRoadName" placeholder="请输入" class="survey-ctrl" :disabled="isView" />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">终点所在道路（线路）名称</span>
                    <a-input v-model:value="surveyForm.endRoadName" placeholder="请输入" class="survey-ctrl" :disabled="isView" />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">所在道路（线路）等级</span>
                    <a-select v-model:value="bridgeCardForm.roadGrade" placeholder="资料卡内填写" class="survey-ctrl" disabled>
                      <a-select-option v-for="item in roadGradeLevelOptions" :key="item" :value="item">{{ item }}</a-select-option>
                    </a-select>
                  </div>
                  <!-- 第四行：斜度 | 建成日期 | 改建日期 -->
                  <div class="survey-cell">
                    <span class="survey-label grey">斜度</span>
                    <div class="survey-ctrl">
                      <a-input-number v-model:value="skewAngleNum" :min="0" :max="180" class="survey-ctrl" disabled>
                        <template #addonAfter>度</template>
                      </a-input-number>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">建成日期</span>
                    <a-input v-model:value="addForm.buildTime" class="survey-ctrl" disabled />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">改建日期</span>
                    <a-date-picker v-model:value="surveyForm.rebuildDate" value-format="YYYY-MM-DD" placeholder="请选择日期" class="survey-ctrl" :disabled="isView" />
                  </div>
                  <!-- 第五行：加固维修部位 | 跨越类别 | 设计使用年限 -->
                  <div class="survey-cell">
                    <span class="survey-label">加固、维修部位</span>
                    <a-select v-model:value="surveyForm.strengthenParts" mode="multiple" :show-arrow="true" :max-tag-count="1" :max-tag-text-length="8" placeholder="请选择（可多选）" class="survey-ctrl survey-select-multi" style="width: 100%" :disabled="isView">
                      <a-select-option v-for="item in strengthenPartsOptions" :key="item" :value="item">{{ item }}</a-select-option>
                    </a-select>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">跨越类别</span>
                    <a-select v-model:value="bridgeCardForm.crossLevel" placeholder="资料卡内填写" class="survey-ctrl" disabled>
                      <a-select-option v-for="item in crossCategoryOptions" :key="item" :value="item">{{ item }}</a-select-option>
                    </a-select>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">设计使用年限</span>
                    <a-select v-model:value="surveyForm.designServiceLife" placeholder="请选择" class="survey-ctrl" :disabled="isView">
                      <a-select-option v-for="item in designServiceLifeOptions" :key="item" :value="item">{{ item }}</a-select-option>
                    </a-select>
                  </div>
                  <!-- 第六行：功能类型 | 抗震设防烈度 | 设计洪水频率 -->
                  <div class="survey-cell">
                    <span class="survey-label">功能类型</span>
                    <a-select v-model:value="surveyForm.functionType" placeholder="请选择" class="survey-ctrl" :disabled="isView">
                      <a-select-option v-for="item in functionTypeOptions" :key="item" :value="item">{{ item }}</a-select-option>
                    </a-select>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">抗震设防烈度</span>
                    <a-select v-model:value="bridgeCardForm.seismicIntensity" placeholder="资料卡内填写" class="survey-ctrl" disabled show-search>
                      <a-select-option v-for="item in seismicIntensityOptions" :key="item" :value="item">{{ item }}</a-select-option>
                    </a-select>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">设计洪水频率</span>
                    <a-select v-model:value="surveyForm.designFloodFreq" placeholder="请选择" class="survey-ctrl" :disabled="isView">
                      <a-select-option v-for="item in floodFreqOptions" :key="item" :value="item">{{ item }}</a-select-option>
                    </a-select>
                  </div>
                  <!-- 第七行：工程投资 | 桥梁总长 | 桥梁总宽 -->
                  <div class="survey-cell">
                    <span class="survey-label">工程投资</span>
                    <div class="survey-ctrl">
                      <a-input-number v-model:value="surveyForm.investment" :min="0" class="survey-ctrl" :disabled="isView">
                        <template #addonAfter>万元</template>
                      </a-input-number>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">桥梁总长</span>
                    <div class="survey-ctrl">
                      <a-input-number :value="bridgeCardForm.bridgeTotalLength ? Number(bridgeCardForm.bridgeTotalLength) : undefined" class="survey-ctrl" disabled>
                        <template #addonAfter>m</template>
                      </a-input-number>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">桥梁总宽</span>
                    <div class="survey-ctrl">
                      <a-input-number :value="bridgeCardForm.bridgeTotalWidth ? Number(bridgeCardForm.bridgeTotalWidth) : undefined" class="survey-ctrl" disabled>
                        <template #addonAfter>m</template>
                      </a-input-number>
                    </div>
                  </div>
                  <!-- 第八行：桥面净宽 | 桥梁面积（占一行2/3，两个普通格） -->
                  <div class="survey-cell">
                    <span class="survey-label grey">桥面净宽</span>
                    <div class="survey-ctrl">
                      <a-input-number :value="bridgeCardForm.carriagewayWidth ? Number(bridgeCardForm.carriagewayWidth) : undefined" class="survey-ctrl" disabled>
                        <template #addonAfter>m</template>
                      </a-input-number>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">桥梁面积</span>
                    <div class="survey-ctrl">
                      <a-input-number :value="bridgeCardForm.deckArea ? Number(bridgeCardForm.deckArea) : undefined" class="survey-ctrl" disabled>
                        <template #addonAfter>m²</template>
                      </a-input-number>
                    </div>
                  </div>
                  <div class="survey-cell survey-cell-blank"></div>
                </div>
              </div>

              <!-- 二、桥梁附属及资料信息 -->
              <div class="survey-section-title">桥梁附属及资料信息</div>
              <div class="survey-card">
                <div class="survey-grid">
                  <div class="survey-cell wide pair-cell">
                    <div class="pair-item">
                      <span class="survey-label">防护类型</span>
                      <a-select v-model:value="surveyForm.guardrailType" placeholder="请选择" class="survey-ctrl" :disabled="isView">
                        <a-select-option v-for="item in guardrailTypeOptions" :key="item" :value="item">{{ item }}</a-select-option>
                      </a-select>
                    </div>
                    <div class="pair-item">
                      <span class="survey-label">防护等级</span>
                      <a-select v-model:value="surveyForm.guardrailLevel" placeholder="请选择" class="survey-ctrl" :disabled="isView">
                        <a-select-option v-for="item in guardrailLevelOptions" :key="item" :value="item">{{ item }}</a-select-option>
                      </a-select>
                    </div>
                  </div>
                  <div class="survey-cell wide pair-cell">
                    <div class="pair-item">
                      <span class="survey-label grey">伸缩缝类型</span>
                      <a-select v-model:value="bridgeCardForm.expansionJointType" placeholder="资料卡内填写" class="survey-ctrl" disabled>
                        <a-select-option v-for="item in expansionJointTypeOptions" :key="item" :value="item">{{ item }}</a-select-option>
                      </a-select>
                    </div>
                    <div class="pair-item">
                      <span class="survey-label grey">支座类型</span>
                      <a-select v-model:value="bridgeCardForm.bearingType" placeholder="资料卡内填写" class="survey-ctrl" disabled>
                        <a-select-option v-for="item in bearingTypeOptions" :key="item" :value="item">{{ item }}</a-select-option>
                      </a-select>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">抗震设施</span>
                    <div class="survey-ctrl">
                      <a-checkbox-group v-model:value="surveyForm.seismicDevices" class="opts-grid" :disabled="isView">
                        <a-checkbox v-for="item in seismicDevicesOptions" :key="item" :value="item">{{ item }}</a-checkbox>
                      </a-checkbox-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">挡土墙类型</span>
                    <div class="survey-ctrl">
                      <a-checkbox-group v-model:value="surveyForm.retainingWallType" class="opts-grid" :disabled="isView">
                        <a-checkbox v-for="item in retainingWallTypeOptions" :key="item" :value="item">{{ item }}</a-checkbox>
                      </a-checkbox-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">其他设施</span>
                    <div class="survey-ctrl">
                      <a-checkbox-group v-model:value="surveyForm.otherFacilities" class="opts-grid" :disabled="isView">
                        <a-checkbox v-for="item in otherFacilitiesOptions" :key="item" :value="item">{{ item }}</a-checkbox>
                      </a-checkbox-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">穿越情况及附挂管线</span>
                    <div class="survey-ctrl">
                      <a-checkbox-group v-model:value="surveyForm.crossingPipes" class="opts-grid" :disabled="isView">
                        <a-checkbox v-for="item in crossingPipesOptions" :key="item" :value="item">{{ item }}</a-checkbox>
                      </a-checkbox-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">档案资料</span>
                    <div class="survey-ctrl">
                      <a-checkbox-group v-model:value="surveyForm.archiveDocs" class="opts-grid" :disabled="isView">
                        <a-checkbox v-for="item in archiveDocsOptions" :key="item" :value="item">{{ item }}</a-checkbox>
                      </a-checkbox-group>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 检测相关信息（与检测管理联动自动带出，除其他/单项控制指标外只读） -->
              <div class="survey-section-title">检测相关信息</div>
              <div class="survey-card">
                <div class="survey-grid">
                  <div class="survey-cell">
                    <span class="survey-label grey">桥梁检测类别</span>
                    <a-select v-model:value="surveyForm.detectCategory" placeholder="请选择" class="survey-ctrl" disabled>
                      <a-select-option v-for="item in detectCategoryOptions" :key="item" :value="item">{{ item }}</a-select-option>
                    </a-select>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">养护类别</span>
                    <a-select v-model:value="addForm.maintainGrade" placeholder="基础信息内填写" class="survey-ctrl" disabled>
                      <a-select-option v-for="item in maintainCategoryOptions" :key="item.value" :value="item.value">{{ item.label }}</a-select-option>
                    </a-select>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">检测日期</span>
                    <a-date-picker v-model:value="surveyForm.detectDate" value-format="YYYY-MM-DD" placeholder="检测管理内填写" class="survey-ctrl" disabled />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">检测单位</span>
                    <a-input v-model:value="surveyForm.detectUnit" placeholder="检测管理内填写" class="survey-ctrl" disabled />
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label grey">技术状况等级</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.techLevel" disabled>
                        <a-radio v-for="item in techLevelOptions" :key="item" :value="item">{{ item }}</a-radio>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">检测结果涉及部位</span>
                    <div class="survey-ctrl">
                      <a-checkbox-group v-model:value="surveyForm.detectParts" disabled>
                        <a-checkbox v-for="item in detectPartsOptions" :key="item" :value="item">{{ item }}</a-checkbox>
                      </a-checkbox-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label grey">养护对策</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.maintainStrategy" disabled>
                        <a-radio v-for="item in maintainStrategyOptions" :key="item" :value="item">{{ item }}</a-radio>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">其他</span>
                    <a-input v-model:value="surveyForm.otherDesc" placeholder="请输入" class="survey-ctrl" :disabled="isView" />
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">桥梁单项控制指标</span>
                    <div class="survey-ctrl">
                      <a-select v-model:value="surveyForm.singleControlIndex" placeholder="请选择" style="width: 120px" :disabled="isView">
                        <a-select-option v-for="item in singleControlIndexOptions" :key="item.value" :value="item.value">{{ item.label }}</a-select-option>
                      </a-select>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label grey">检测报告</span>
                    <div class="survey-ctrl">
                      <a-tag v-if="surveyForm.detectReportCover" color="blue" class="report-preview-tag" @click="openReportPdf(surveyForm.detectReportCover)">{{ surveyForm.detectReportCover }}</a-tag>
                      <span v-else class="survey-unit">检测管理内上传</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 三、承灾体隐患情况 -->
              <div class="survey-section-title">承灾体隐患情况</div>
              <div class="survey-card">
                <div class="survey-grid">
                  <div class="survey-cell wide">
                    <span class="survey-label">桥区不良地质</span>
                    <div class="survey-ctrl geo-flow">
                      <a-checkbox-group v-model:value="surveyForm.adverseGeology" :disabled="isView">
                        <a-checkbox v-for="item in adverseGeologyOptions" :key="item" :value="item">{{ item }}</a-checkbox>
                      </a-checkbox-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">是否存在滑坡、泥石流灾害</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.hasLandslideDebris" :disabled="isView">
                        <a-radio :value="false">否</a-radio>
                        <a-radio :value="true">是</a-radio>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">是否有过强风后损伤</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.hasWindDamage" :disabled="isView">
                        <a-radio :value="false">否</a-radio>
                        <a-radio :value="true">是</a-radio>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">是否存在冲刷或冰凌</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.hasScourIce" :disabled="isView">
                        <a-radio :value="false">否</a-radio>
                        <a-radio :value="true">是</a-radio>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">是否有超限车辆通行情况</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.hasOverweightVehicle" disabled>
                        <a-radio :value="false">否</a-radio>
                        <a-radio :value="true">是</a-radio>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">是否经过抗倾覆评价</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.hasOverturningEval" :disabled="isView">
                        <a-radio :value="false">否</a-radio>
                        <a-radio :value="true">是</a-radio>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">是否存在车船物撞击风险</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.hasCollisionRisk" :disabled="isView">
                        <a-radio :value="false">否</a-radio>
                        <a-radio :value="true">是</a-radio>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">最严重的耐久性环境作用</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.durabilityEnv" :disabled="isView">
                        <a-radio v-for="item in durabilityEnvOptions" :key="item" :value="item">{{ item }}</a-radio>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">典型照片</span>
                    <div class="survey-ctrl">
                      <a-upload list-type="picture-card" :before-upload="() => false" :disabled="isView">
                        <div>
                          <UploadOutlined />
                          <div style="font-size: 12px; margin-top: 4px">上传</div>
                        </div>
                      </a-upload>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </a-tab-pane>

          <!-- 检测整改记录 Tab（仅查看模式） -->
          <a-tab-pane v-if="isView && currentViewRecord" key="inspect" tab="检测整改记录">
            <div class="bridge-inspect-form">
              <a-table
                :columns="bridgeInspectCols"
                :data-source="(currentViewRecord.detectRecords || []) as any[]"
                :pagination="false"
                row-key="id"
                size="middle"
                bordered
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'evalLevel'">
                    <a-tag :color="record.evalLevel === '不合格' ? 'red' : 'green'">{{ record.evalLevel }}</a-tag>
                  </template>
                  <template v-else-if="column.key === 'report'">
                    <a-tag v-if="record.report" color="blue" class="report-preview-tag" @click="openReportPdf(record.report)">{{ record.report }}</a-tag>
                    <span v-else>—</span>
                  </template>
                  <template v-else-if="column.key === 'action'">
                    <a-button type="link" size="small" @click="openInspectDetail(record)">查 看</a-button>
                  </template>
                </template>
              </a-table>
            </div>
          </a-tab-pane>
        </a-tabs>
        <!-- 底部操作栏 -->
        <div class="add-modal-footer">
          <template v-if="formMode === 'view'">
            <a-button @click="addVisible = false">关 闭</a-button>
          </template>
          <template v-else>
            <a-button type="primary" @click="handleSaveDraft">暂存草稿</a-button>
            <a-button type="primary" @click="handleSubmitAdd">提 交</a-button>
            <a-button @click="handleResetAdd">重 置</a-button>
            <a-button @click="addVisible = false">关 闭</a-button>
          </template>
        </div>
      </div>
    </a-modal>

    <!-- 桥梁地图弹窗 -->
    <a-modal
      v-model:open="mapModalVisible"
      title="桥梁地图"
      width="900px"
      :footer="null"
      class="bridge-map-modal"
    >
      <div class="bridge-map-placeholder">
        <EnvironmentOutlined style="font-size: 64px; color: #2A64FF" />
        <p style="margin-top: 16px; color: rgba(0, 0, 0, 0.45)">桥梁地图功能开发中</p>
      </div>
    </a-modal>

    <!-- 检测整改记录-检测详情弹窗 -->
    <a-modal
      v-model:open="inspectDetailVisible"
      title="检测详情"
      width="640px"
      :footer="null"
      class="inspect-detail-modal"
    >
      <div v-if="inspectDetailRecord" class="inspect-detail-body">
        <div class="inspect-detail-section">基本信息</div>
        <div class="inspect-detail-grid">
          <div class="inspect-detail-item"><span>检测名称</span><b>{{ inspectDetailRecord.name || '—' }}</b></div>
          <div class="inspect-detail-item"><span>检测时间</span><b>{{ inspectDetailRecord.checkTime || '—' }}</b></div>
          <div class="inspect-detail-item"><span>检测类型</span><b>{{ inspectDetailRecord.detectType || '—' }}</b></div>
          <div class="inspect-detail-item"><span>整改类型</span><b>{{ inspectDetailRecord.rectType || '—' }}</b></div>
          <div class="inspect-detail-item"><span>评价等级</span><b>{{ inspectDetailRecord.evalLevel || '—' }}</b></div>
          <div class="inspect-detail-item"><span>整改销号结果</span><b>{{ inspectDetailRecord.rectifyResult || '未销号' }}</b></div>
          <div class="inspect-detail-item"><span>整改销号时间</span><b>{{ inspectDetailRecord.rectifyDate || '—' }}</b></div>
          <div class="inspect-detail-item"><span>检测报告</span><b>
            <a-tag v-if="inspectDetailRecord.report" color="blue" class="report-preview-tag" @click="openReportPdf(inspectDetailRecord.report)">{{ inspectDetailRecord.report }}</a-tag>
            <template v-else>—</template>
          </b></div>
        </div>
      </div>
    </a-modal>

    <!-- 检测整改记录-检测评价详情弹窗（与检测管理共用同一弹窗组件，查看态） -->
    <BridgeEvalFormModal
      v-model:open="inspectEvalVisible"
      mode="view"
      :item="inspectEvalItem"
    />

    <!-- 灾普数据导入结果弹窗 -->
    <a-modal
      v-model:open="surveyImportVisible"
      title="灾普数据导入结果"
      :footer="null"
      width="680px"
    >
      <div style="line-height: 2; margin-bottom: 8px">
        <p style="margin: 0">成功导入：<b style="color: #52c41a">{{ surveyImportSummary.success }}</b> 条<span v-if="surveyImportSummary.overwritten">（其中覆盖已有普查数据 {{ surveyImportSummary.overwritten }} 条）</span></p>
        <p v-if="surveyImportSummary.failed" style="margin: 0">导入失败：<b style="color: #ff4d4f">{{ surveyImportSummary.failed }}</b> 条，可按下方原因修正后重新导入</p>
      </div>
      <a-table
        v-if="surveyImportFailures.length"
        size="small"
        :data-source="surveyImportFailures"
        :pagination="false"
        row-key="row"
        :scroll="{ y: 260 }"
        :columns="[
          { title: '行号', dataIndex: 'row', width: 64 },
          { title: '桥梁名称', dataIndex: 'name', width: 200, ellipsis: true },
          { title: '归属地区', dataIndex: 'region', width: 180, ellipsis: true },
          { title: '失败原因', dataIndex: 'reason' },
        ]"
      />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, markRaw, watch, toRaw } from 'vue'
import { useRoute } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import * as XLSX from 'xlsx'
import UnknownDatePicker from '@/components/UnknownDatePicker.vue'
import type { TableColumnsType } from 'ant-design-vue'
import {
  HomeOutlined,
  ReloadOutlined,
  SearchOutlined,
  PlusOutlined,
  UploadOutlined,
  ExportOutlined,
  DeleteOutlined,
  SettingOutlined,
  DownloadOutlined,
  DownOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons-vue'
import { Input, InputNumber, DatePicker, Textarea, RadioGroup } from 'ant-design-vue'
import type { BridgeItem, BridgeSearchParams } from '@/types/bridge'
import {
  getBridgeList,
  deleteBridge,
  saveBridgeSurvey,
  batchDeleteBridge,
  regionOptions,
  bridgeTypeOptions,
  bridgeClassificationOptions,
  structureTypeOptions,
  maintainCategoryOptions,
  evalLevelOptions,
  publishStatusOptions,
  isOverdueOptions,
  dataCompleteOptions,
  statusOptions,
  isNavigationBridgeOptions,
} from '@/utils/mockData'
import { bridgeInspectionEvalList } from '@/utils/mockInspectionData'
import type { BridgeInspectionEvalItem } from '@/utils/mockInspectionData'
import BridgeEvalFormModal from '@/components/inspection/BridgeEvalFormModal.vue'

const route = useRoute()

// 点位位置展示：WKT 几何串转为可读提示
function formatLocationText(v?: string) {
  if (!v) return ''
  if (/^(MULTILINESTRING|LINESTRING|POINT|MULTIPOINT|POLYGON)\b/i.test(v.trim())) return '已标注点位（查看地图）'
  return v
}


// 是否显示检测/评价单位列（从检测评价菜单进入时显示）
const showEvalUnit = computed(() => route.query.showEvalUnit === '1')

// 搜索展开/收起
const searchExpanded = ref(false)

// 搜索表单（状态默认选中"在用"）
const searchForm = reactive<BridgeSearchParams>({
  region: undefined,
  name: undefined,
  type: undefined,
  cityClassification: undefined,
  evalLevel: undefined,
  isNavigationBridge: undefined,
  status: '在用',
  dataComplete: undefined,
  publishStatus: undefined,
  isOverdue: undefined,
  page: 1,
  pageSize: 10,
})

// 表格数据
const tableData = ref<BridgeItem[]>([])
const loading = ref(false)

// 选中的行
const selectedRowKeys = ref<string[]>([])

// 分页配置
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
})

// 行选择配置
const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: string[]) => {
    selectedRowKeys.value = keys
  },
}))

// 未完善信息数量
const incompleteCount = computed(() => {
  return tableData.value.filter((item) => !item.dataComplete).length
})

// 桥梁类型颜色映射
function getBridgeTypeColor(type?: string) {
  const colorMap: Record<string, string> = {
    '人行天桥': 'blue',
    '城市桥梁': 'green',
  }
  return colorMap[type || ''] || 'default'
}

// 表格列定义
const columns = computed<TableColumnsType>(() => {
  const base: TableColumnsType = [
    {
      title: '归属地区',
      dataIndex: 'region',
      key: 'region',
      width: 150,
      fixed: 'left',
    },
    {
      title: '桥梁名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '桥梁类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
    },
    {
      title: '城市桥梁分类',
      dataIndex: 'cityClassification',
      key: 'cityClassification',
      width: 150,
    },
    {
      title: '是否涉航桥梁',
      dataIndex: 'isNavigationBridge',
      key: 'isNavigationBridge',
      width: 120,
    },
    {
      title: '综合评价等级',
      dataIndex: 'evalLevel',
      key: 'evalLevel',
      width: 120,
    },
    {
      title: '检测时间',
      dataIndex: 'detectTime',
      key: 'detectTime',
      width: 120,
    },
  ]
  // 从检测评价菜单进入时显示检测/评价单位列
  if (showEvalUnit.value) {
    base.push({
      title: '检测/评价单位',
      dataIndex: 'evalUnit',
      key: 'evalUnit',
      width: 160,
    })
  }
  base.push(
    {
      title: '数据是否完善',
      dataIndex: 'dataComplete',
      key: 'dataComplete',
      width: 120,
    },
    {
      title: '发布状态',
      dataIndex: 'publishStatus',
      key: 'publishStatus',
      width: 100,
    },
    {
      title: '检测是否超期',
      dataIndex: 'isOverdue',
      key: 'isOverdue',
      width: 120,
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      width: 200,
    },
  )
  return base
})

// 加载数据
async function loadData() {
  loading.value = true
  try {
    const params: BridgeSearchParams = {
      region: searchForm.region,
      name: searchForm.name,
      type: searchForm.type,
      cityClassification: searchForm.cityClassification,
      evalLevel: searchForm.evalLevel,
      isNavigationBridge: searchForm.isNavigationBridge,
      status: searchForm.status,
      dataComplete: searchForm.dataComplete,
      publishStatus: searchForm.publishStatus,
      isOverdue: searchForm.isOverdue,
      page: pagination.current,
      pageSize: pagination.pageSize,
    }

    const result = await getBridgeList(params)
    tableData.value = result.list
    pagination.total = result.total
  } catch (error) {
    message.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
function handleSearch() {
  pagination.current = 1
  loadData()
}

// 重置
function handleReset() {
  searchForm.region = undefined
  searchForm.name = undefined
  searchForm.type = undefined
  searchForm.cityClassification = undefined
  searchForm.evalLevel = undefined
  searchForm.isNavigationBridge = undefined
  searchForm.status = '在用'
  searchForm.dataComplete = undefined
  searchForm.publishStatus = undefined
  searchForm.isOverdue = undefined
  pagination.current = 1
  loadData()
}

// 刷新
function handleRefresh() {
  loadData()
}

// 新增/查看/编辑弹窗
const addVisible = ref(false)
const addActiveTab = ref('basic')
const formMode = ref<'add' | 'view' | 'edit'>('add')
const isView = computed(() => formMode.value === 'view')
// 是否人行天桥（用于 tab 互斥：人行天桥时不显示桥梁资料卡/通航/子桥 tab）
const isOverpass = computed(() => {
  if (isView.value && currentViewRecord.value) return currentViewRecord.value.type === '人行天桥'
  return addForm.type === '人行天桥'
})
const formTitle = computed(() => {
  switch (formMode.value) {
    case 'view': return '查看桥梁'
    case 'edit': return '编辑桥梁'
    default: return '新增桥梁'
  }
})
const editingRecordKey = ref('')
// 当前查看/编辑的记录
const currentViewRecord = ref<BridgeItem | null>(null)
const addForm = reactive({
  name: '',
  type: undefined as string | undefined,
  cityClassification: undefined as string | undefined,
  structureType: undefined as string | undefined,
  region: undefined as string | undefined,
  location: '',
  buildTime: undefined as string | undefined,
  maintainGrade: undefined as string | undefined,
  detectionPeriodValue: undefined as number | undefined,
  detectionPeriodUnit: '年' as string,
  isImportantSection: false as boolean,
  industryUnit: '',
  industryPerson: '',
  industryContact: '',
  facilityManageUnit: '',
  facilityManagePerson: '',
  facilityManageContact: '',
  facilityMaintainUnit: '',
  facilityMaintainPerson: '',
  facilityMaintainContact: '',
  policeUnit: '',
  policeContact: '',
  policeContactPhone: '',
  // 公安交警联动单位（多条记录，对齐线上）
  policeRecords: [] as Array<{ unit: string; contact: string; phone: string }>,
  isNavigationBridge: undefined as boolean | undefined,
  isHeavyTransport: undefined as boolean | undefined,
})

function resetAddForm() {
  addForm.name = ''
  addForm.type = undefined
  addForm.cityClassification = undefined
  addForm.structureType = undefined
  addForm.region = undefined
  addForm.buildTime = undefined
  addForm.maintainGrade = undefined
  addForm.detectionPeriodValue = undefined
  addForm.detectionPeriodUnit = '年'
  addForm.isImportantSection = false
  addForm.location = ''
  addForm.industryUnit = ''
  addForm.industryPerson = ''
  addForm.industryContact = ''
  addForm.facilityManageUnit = ''
  addForm.facilityManagePerson = ''
  addForm.facilityManageContact = ''
  addForm.facilityMaintainUnit = ''
  addForm.facilityMaintainPerson = ''
  addForm.facilityMaintainContact = ''
  addForm.policeUnit = ''
  addForm.policeContact = ''
  addForm.policeContactPhone = ''
  addForm.policeRecords = []
  addForm.isNavigationBridge = undefined
  addForm.isHeavyTransport = undefined
  addActiveTab.value = 'basic'
  resetBridgeCardForm()
  // 重置承灾体普查表（检测相关信息默认未检测，由检测管理联动带出）
  resetBridgeSurveyForm()
  surveyForm.detectCategory = '未检测'
  // 重置通航资料卡编辑表单
  resetNavCardEditForm()
  // 重置子桥资料卡编辑表单
  Object.keys(subCardEditForms).forEach((k) => { delete subCardEditForms[k] })
}

// 新增
function handleAdd() {
  resetAddForm()
  formMode.value = 'add'
  addVisible.value = true
}

// 暂存草稿
function handleSaveDraft() {
  message.success('草稿暂存成功')
}

// 提交新增
function handleSubmitAdd() {
  if (!addForm.name) { message.warning('请输入桥梁名称'); return }
  if (!addForm.type) { message.warning('请选择桥梁类型'); return }
  if (addForm.type === '城市桥梁' && !addForm.cityClassification) { message.warning('请选择城市桥梁分类'); return }
  if (!addForm.region) { message.warning('请选择归属地区'); return }
  if (addForm.isNavigationBridge === undefined) { message.warning('请选择是否涉航桥梁'); return }
  // 同步公安交警首条记录到单字段（兼容旧查看模式）
  if (addForm.policeRecords.length > 0) {
    addForm.policeUnit = addForm.policeRecords[0].unit
    addForm.policeContact = addForm.policeRecords[0].contact
    addForm.policeContactPhone = addForm.policeRecords[0].phone
  }
  // 合并通航资料卡编辑数据到当前记录（演示联动）
  if (currentViewRecord.value) {
    (currentViewRecord.value as any).surveyData = bridgeSurveyDataPayload()
    // 写回 mock 底层数据，重新打开时回显
    saveBridgeSurvey(currentViewRecord.value.key, { surveyData: (currentViewRecord.value as any).surveyData })
    const nav = (currentViewRecord.value as any).navigationCard || {}
    Object.assign(nav, collectNavCardEditForm())
    // 合并子桥编辑数据
    const subs = (currentViewRecord.value as any).subBridges || []
    const collected = collectSubCardEditForms()
    Object.keys(collected).forEach((key, idx) => {
      const data = { ...collected[key] }
      // 附挂管线字段写回嵌套对象
      const attachedPipe: Record<string, any> = {}
      ;['waterPipe', 'gasPipe', 'powerCable', 'telecomCable'].forEach((p) => {
        if (data[p]) { attachedPipe[p] = data[p]; delete data[p] }
      })
      if (subs[idx]) {
        subs[idx].card = { ...(subs[idx].card || {}), ...data }
        if (Object.keys(attachedPipe).length > 0) {
          subs[idx].card.attachedPipe = { ...(subs[idx].card.attachedPipe || {}), ...attachedPipe }
        }
      } else {
        const newCard = { ...data }
        if (Object.keys(attachedPipe).length > 0) { newCard.attachedPipe = attachedPipe }
        subs.push({ name: data.cardName || `子桥${idx + 1}`, structureType: data.structureType || '', card: newCard })
      }
    })
  }
  message.success('提交成功')
  addVisible.value = false
  loadData()
}

// 重置
function handleResetAdd() {
  resetAddForm()
}

// 导出
function handleExport() {
  message.success('导出成功')
}

// 模版下载
function handleTemplateDownload() {
  message.success('桥梁模版下载成功')
}

// 人行天桥模版下载
function handleOverpassTemplateDownload() {
  message.success('人行天桥模版下载成功')
}

// 资料卡下载
function handleCardDownload() {
  message.success('资料卡下载成功')
}

// 导入桥梁
function handleBatchImport() {
  message.info('导入桥梁功能开发中')
}

// 导入人行天桥
function handleOverpassImport() {
  message.info('导入人行天桥功能开发中')
}

// ==================== 灾普数据导入 ====================

const SURVEY_TEMPLATE_NAME = '桥梁承灾体普查表导入模板.xlsx'
const surveyImportInputRef = ref<HTMLInputElement | null>(null)
const surveyImportVisible = ref(false)
const surveyImportSummary = reactive({ success: 0, overwritten: 0, failed: 0 })
const surveyImportFailures = ref<{ row: number; name: string; region: string; reason: string }[]>([])

// 灾普数据模板下载
function handleSurveyTemplateDownload() {
  const a = document.createElement('a')
  a.href = `${import.meta.env.BASE_URL}templates/${encodeURIComponent(SURVEY_TEMPLATE_NAME)}`
  a.download = SURVEY_TEMPLATE_NAME
  document.body.appendChild(a)
  a.click()
  a.remove()
  message.success('灾普数据模板下载成功')
}

function handleSurveyImport() {
  surveyImportInputRef.value?.click()
}

function normCell(v: unknown): string {
  if (v == null) return ''
  if (v instanceof Date) return `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, '0')}-${String(v.getDate()).padStart(2, '0')}`
  return String(v).trim()
}

const toNum = (v: unknown): number | undefined => {
  if (v == null || v === '') return undefined
  const n = typeof v === 'number' ? v : parseFloat(String(v))
  return Number.isFinite(n) ? n : undefined
}

const toStr = (v: unknown): string | undefined => normCell(v) || undefined
const toBool = (v: unknown, yes: string): boolean => normCell(v) === yes
const toList = (v: unknown): string[] =>
  normCell(v)
    .split(/[、,，]/)
    .map((s) => s.trim())
    .filter(Boolean)

// "浙江省/杭州市/余杭区/五常街道" -> "杭州市余杭区"
function normalizeImportRegion(raw: string): string {
  let segs = raw.split('/').map((s) => s.trim()).filter(Boolean)
  if (segs[0] && (segs[0].endsWith('省') || /^[京津冀沪渝]/.test(segs[0]))) segs = segs.slice(1)
  segs = segs.filter((s) => !/(街道|镇|乡)$/.test(s))
  return segs.join('')
}

// 灾普数据导入：文件解析与导入
async function handleSurveyImportFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!/\.xlsx?$/i.test(file.name)) {
    message.error('请上传 .xlsx 格式的灾普数据文件')
    return
  }
  try {
    const buf = await file.arrayBuffer()
    const wb = XLSX.read(buf, { cellDates: true })
    const ws = wb.Sheets[wb.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, range: 2 })
    if (
      rows.length < 2 ||
      normCell(rows[0]?.[1]) !== '*桥梁名称' ||
      normCell(rows[0]?.[2]) !== '*归属地区' ||
      !normCell(rows[1]?.[3]).includes('设计名称')
    ) {
      message.error('文件格式不符，请使用“灾普数据模板下载”的模板填写后导入')
      return
    }
    const dataRows = rows.slice(2)
    let success = 0
    let overwritten = 0
    const fails: { row: number; name: string; region: string; reason: string }[] = []
    for (let i = 0; i < dataRows.length; i++) {
      const r = dataRows[i] || []
      const excelRow = 5 + i
      const isBlank = r.every((c) => normCell(c) === '')
      if (isBlank) continue
      if (normCell(r[0]).startsWith('示例')) continue
      const name = normCell(r[1])
      const regionRaw = normCell(r[2])
      if (!name || !regionRaw) {
        fails.push({ row: excelRow, name, region: regionRaw, reason: '桥梁名称、归属地区为必填项' })
        continue
      }
      const region = normalizeImportRegion(regionRaw)
      const idx = tableData.value.findIndex(
        (it) => it.name === name && (it.region === region || it.region.includes(region) || region.includes(it.region)),
      )
      if (idx === -1) {
        fails.push({ row: excelRow, name, region: regionRaw, reason: '未找到匹配的桥梁档案，请核对桥梁名称与归属地区' })
        continue
      }
      // 合并保留旧 surveyData 中检测管理联动等字段，仅覆盖普查填报字段
      const old = (tableData.value[idx] as any).surveyData || {}
      ;(tableData.value[idx] as any).surveyData = {
        ...old,
        formerlyName: toStr(r[3]) || '',
        startRoadName: toStr(r[4]) || '',
        endRoadName: toStr(r[5]) || '',
        // 控件为 YYYY-MM-DD 日期：填年份（如2020）补全为 2020-01-01；直接填完整日期亦可
        rebuildDate: (() => {
          const raw = normCell(r[6])
          if (!raw) return undefined
          return /^\d{4}$/.test(raw) ? `${raw}-01-01` : raw
        })(),
        strengthenParts: toList(r[7]),
        designServiceLife: toStr(r[8]),
        functionType: toStr(r[9]),
        designFloodFreq: toStr(r[10]),
        investment: toNum(r[11]),
        guardrailType: toStr(r[12]),
        guardrailLevel: toStr(r[13]),
        expansionJointType: toStr(r[14]),
        bearingType: toStr(r[15]),
        seismicDevices: toList(r[16]),
        retainingWallType: toList(r[17]),
        otherFacilities: toList(r[18]),
        crossingPipes: toList(r[19]),
        archiveDocs: toList(r[20]),
        otherDesc: toStr(r[21]) || '',
        singleControlIndex: (() => {
          const n = toNum(r[22])
          return n != null ? String(Math.round(n)) : toStr(r[22])
        })(),
        adverseGeology: toList(r[23]),
        hasLandslideDebris: toBool(r[24], '是'),
        hasWindDamage: toBool(r[25], '是'),
        hasScourIce: toBool(r[26], '是'),
        hasOverturningEval: toBool(r[27], '是'),
        hasCollisionRisk: toBool(r[28], '是'),
        durabilityEnv: toStr(r[29]),
      }
      if (Object.keys(old).length > 0) overwritten++
      success++
    }
    if (success === 0 && fails.length === 0) {
      message.warning('未解析到有效数据行，请检查文件内容')
      return
    }
    Object.assign(surveyImportSummary, { success, overwritten, failed: fails.length })
    surveyImportFailures.value = fails
    surveyImportVisible.value = true
  } catch (err) {
    console.error('灾普数据导入解析失败', err)
    message.error('文件解析失败，请使用“灾普数据模板下载”获取模板后填写')
  }
}

// 批量删除
function handleBatchDelete() {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除选中的 ${selectedRowKeys.value.length} 条记录吗？`,
    okText: '确定',
    cancelText: '取消',
    okType: 'danger',
    onOk: async () => {
      try {
        await batchDeleteBridge(selectedRowKeys.value)
        message.success('批量删除成功')
        selectedRowKeys.value = []
        loadData()
      } catch (error) {
        message.error('批量删除失败')
      }
    },
  })
}

// 桥梁地图
const mapModalVisible = ref(false)
function handleBridgeMap() {
  mapModalVisible.value = true
}

// 编辑
// ==================== 承灾体普查表（市政桥梁普查更新信息采集表） ====================

// 基本信息选项
const roadGradeLevelOptions = ['快速路', '主干路', '次干路', '支路', '无']
const strengthenPartsOptions = ['桥面系及附属设施', '上部结构', '下部结构', '无']
const crossCategoryOptions = ['道路', '河流', '湖泊', '铁路', '隧道', '管线', '航道', '其他']
const designServiceLifeOptions = ['无', '30年', '50年', '100年']
const seismicIntensityOptions = ['＜0.05或6度以下', '0.05或6度', '0.10、0.15或7度', '0.20、0.30或8度', '≥0.40或9度及以上', '无法查明']
const functionTypeOptions = ['主线桥', '匝道桥', '跨河桥', '高架桥']
const floodFreqOptions = ['无', '1/300', '1/100', '1/50', '1/25', '其他']

// 附属及资料信息选项
const guardrailTypeOptions = ['梁柱式护栏', '钢筋混凝土护栏', '组合式护栏', '无']
const guardrailLevelOptions = ['二级', '三级', '四级', '五级', '六级', '七级', '八级', '无法查明']
const expansionJointTypeOptions = ['模数式伸缩缝', '梳齿板式伸缩缝', '无缝式伸缩缝', '其他', '无']
const bearingTypeOptions = ['板式橡胶支座', '盆式支座', '球型支座', '其他', '无']
const seismicDevicesOptions = ['抗震锚栓', '抗震连杆', '抗震挡块', '阻尼器', '抗震销座', '抗震台', '其他', '无']
const retainingWallTypeOptions = ['重力式', '半重力式', '石笼式', '悬臂式', '扶壁式', '锚杆', '锚定板', '加筋土', '桩板式', '其他', '无']
const otherFacilitiesOptions = ['隔音屏障', '排水系统', '人行道', '照明装置', '监测装置', '护坡锥坡', '无']
const crossingPipesOptions = [
  '铁路隧道', '公路隧道', '水底隧道', '地下铁道', '人行地道', '引水隧道', '尾水隧道',
  '导流隧道', '排沙隧道', '给水隧道', '污水隧道', '管路隧道', '线路隧道', '给水管',
  '排水管', '燃气管', '热力管', '电力缆', '通信电缆', '其他', '无',
]
const archiveDocsOptions = [
  '竣工图资料', '维修加固设计资料', '城市桥梁日常巡检报表', '城市桥梁资料卡', '设施量年报表',
  '定期检测报告', '特殊检测报告', '桥梁咨询报告', '无',
]

// 检测相关信息选项
const detectCategoryOptions = ['未检测', '经常性检查', '定期检测', '特殊检测']
const detectPartsOptions = ['桥梁整体', '上部结构', '下部结构', '桥面系']
const maintainStrategyOptions = [
  '保养小修', '立即修复', '日常保养', '小修', '针对性小修或局部中修',
  '检测评估后进行局部中修或大修或加固工程', '检测评估后进行大修、加固或改扩建工程',
]
const techLevelOptions = ['合格级', '不合格级', 'A级', 'B级', 'C级', 'D级', 'E级', '1类', '2类', '3类', '4类', '5类', '未评定']
const singleControlIndexOptions = [
  { label: '未进行', value: '未进行' },
  { label: '不涉及', value: '不涉及' },
  ...Array.from({ length: 29 }, (_, i) => ({ label: String(i + 1), value: String(i + 1) })),
]

// 承灾体隐患情况选项
const adverseGeologyOptions = ['无', '大型节理', '卸荷缝隙', '岩溶', '危岩体', '崩塌堆积体', '塌落体']
const durabilityEnvOptions = ['碳化锈蚀环境', '风沙磨蚀环境', '严寒冻融环境', '氯盐环境', '化学侵蚀环境', '盐类结晶环境']

// 普查表单数据（系统已有字段直接绑定基础信息/资料卡，其余为填报项）
const surveyForm = reactive({
  // 一、基本信息
  formerlyName: '' as string,
  startRoadName: '' as string,
  endRoadName: '' as string,
  skewAngle: undefined as number | undefined,
  rebuildDate: undefined as string | undefined,
  roadGradeLevel: undefined as string | undefined,
  bridgeCategory: undefined as string | undefined,
  strengthenParts: [] as string[],
  crossCategory: [] as string[],
  designServiceLife: undefined as string | undefined,
  seismicIntensity: undefined as string | undefined,
  functionType: undefined as string | undefined,
  designFloodFreq: undefined as string | undefined,
  investment: undefined as number | undefined,
  // 二、附属及资料信息
  guardrailType: undefined as string | undefined,
  guardrailLevel: undefined as string | undefined,
  expansionJointType: undefined as string | undefined,
  bearingType: undefined as string | undefined,
  seismicDevices: [] as string[],
  retainingWallType: [] as string[],
  otherFacilities: [] as string[],
  crossingPipes: [] as string[],
  archiveDocs: [] as string[],
  // 检测相关信息
  detectCategory: undefined as string | undefined,
  detectParts: [] as string[],
  maintainStrategy: undefined as string | undefined,
  techLevel: undefined as string | undefined,
  otherDesc: '' as string,
  detectUnit: '' as string,
  detectDate: undefined as string | undefined,
  detectReportTitle: undefined as string | undefined, // 来源检测名称（检测管理联动）
  detectReportCover: undefined as string | undefined, // 检测报告文件名（检测管理联动）
  singleControlIndex: undefined as string | undefined,
  // 三、承灾体隐患情况（桥区不良地质默认选中“无”，与是否类字段默认“否”同理）
  adverseGeology: ['无'] as string[],
  hasLandslideDebris: false as boolean,
  hasWindDamage: false as boolean,
  hasScourIce: false as boolean,
  hasOverweightVehicle: false as boolean,
  hasOverturningEval: false as boolean,
  hasCollisionRisk: false as boolean,
  durabilityEnv: undefined as string | undefined,
})

// 重置普查表单（是否类字段默认"否"，桥区不良地质默认"无"）
function resetBridgeSurveyForm() {
  Object.keys(surveyForm).forEach((key) => {
    const val = (surveyForm as any)[key]
    if (Array.isArray(val)) {
      (surveyForm as any)[key] = []
    } else if (typeof val === 'string') {
      (surveyForm as any)[key] = ''
    } else {
      (surveyForm as any)[key] = undefined
    }
  })
  ;['hasLandslideDebris', 'hasWindDamage', 'hasScourIce', 'hasOverweightVehicle', 'hasOverturningEval', 'hasCollisionRisk'].forEach((k) => {
    (surveyForm as any)[k] = false
  })
  surveyForm.adverseGeology = ['无'] // 默认勾选"无"（新增/重置场景；编辑回填时被已有数据覆盖）
}

// 回填普查表单
function fillBridgeSurveyForm(record: BridgeItem) {
  resetBridgeSurveyForm()
  const d = (record as any).surveyData
  if (!d) return
  surveyForm.formerlyName = d.formerlyName || ''
  surveyForm.startRoadName = d.startRoadName || ''
  surveyForm.endRoadName = d.endRoadName || ''
  // 斜度/道路等级/桥梁类别/烈度为共享字段：回填到源（资料卡/基础信息），由提交时再同步回 surveyData
  if (d.skewAngle != null) bridgeCardForm.skewAngle = String(d.skewAngle)
  surveyForm.rebuildDate = d.rebuildDate
  if (d.roadGradeLevel) bridgeCardForm.roadGrade = d.roadGradeLevel
  // 桥梁类别回填到基础信息城市桥梁分类（同字段）
  surveyForm.strengthenParts = Array.isArray(d.strengthenParts) ? [...d.strengthenParts] : []
  // 跨越类别单选：与资料卡跨越同字段，回填取历史多选值的首项
  if (Array.isArray(d.crossCategory) && d.crossCategory.length) bridgeCardForm.crossLevel = d.crossCategory[0]
  surveyForm.designServiceLife = d.designServiceLife
  if (d.seismicIntensity) bridgeCardForm.seismicIntensity = d.seismicIntensity
  surveyForm.functionType = d.functionType
  surveyForm.designFloodFreq = d.designFloodFreq
  surveyForm.investment = d.investment
  surveyForm.guardrailType = d.guardrailType
  surveyForm.guardrailLevel = d.guardrailLevel
  // 伸缩缝/支座类型为共享字段：回填到源（资料卡），由提交时再同步回 surveyData
  if (d.expansionJointType) bridgeCardForm.expansionJointType = d.expansionJointType
  if (d.bearingType) bridgeCardForm.bearingType = d.bearingType
  surveyForm.seismicDevices = Array.isArray(d.seismicDevices) ? [...d.seismicDevices] : []
  surveyForm.retainingWallType = Array.isArray(d.retainingWallType) ? [...d.retainingWallType] : []
  surveyForm.otherFacilities = Array.isArray(d.otherFacilities) ? [...d.otherFacilities] : []
  surveyForm.crossingPipes = Array.isArray(d.crossingPipes) ? [...d.crossingPipes] : []
  surveyForm.archiveDocs = Array.isArray(d.archiveDocs) ? [...d.archiveDocs] : []
  surveyForm.detectCategory = d.detectCategory
  surveyForm.detectParts = Array.isArray(d.detectParts) ? [...d.detectParts] : []
  surveyForm.maintainStrategy = d.maintainStrategy
  surveyForm.techLevel = d.techLevel
  surveyForm.otherDesc = d.otherDesc || ''
  surveyForm.detectUnit = d.detectUnit || ''
  surveyForm.detectDate = d.detectDate
  surveyForm.detectReportTitle = d.detectReportTitle
  surveyForm.detectReportCover = d.detectReportCover
  surveyForm.singleControlIndex = d.singleControlIndex
  surveyForm.adverseGeology = Array.isArray(d.adverseGeology) ? [...d.adverseGeology] : []
  surveyForm.hasLandslideDebris = d.hasLandslideDebris ?? false
  surveyForm.hasWindDamage = d.hasWindDamage ?? false
  surveyForm.hasScourIce = d.hasScourIce ?? false
  surveyForm.hasOverweightVehicle = d.hasOverweightVehicle ?? false
  surveyForm.hasOverturningEval = d.hasOverturningEval ?? false
  surveyForm.hasCollisionRisk = d.hasCollisionRisk ?? false
  surveyForm.durabilityEnv = d.durabilityEnv
}

// 检测相关信息 ← 检测管理联动：按桥梁名称取最新一条检测评价，自动带出检测相关字段
// 除其他/单项控制指标外，普查表内均只读，值与检测管理模块同源
function syncSurveyFromInspection() {
  const bridgeName = addForm.name?.trim()
  // 桥梁检测类别映射：仅常规检测→定期检测；经常性检查、结构检测、特殊检测原样带出；无记录时默认“未检测”
  const typeMap: Record<string, string> = {
    '常规检测': '定期检测',
  }
  if (!bridgeName) {
    surveyForm.detectCategory = '未检测'
    surveyForm.detectDate = undefined
    surveyForm.detectUnit = ''
    surveyForm.techLevel = undefined
    surveyForm.detectParts = []
    surveyForm.detectReportTitle = undefined
    surveyForm.detectReportCover = undefined
    return
  }
  const records = bridgeInspectionEvalList
    .filter((i) => i.bridgeName === bridgeName || i.name?.includes(bridgeName) || i.bridgeName.includes(bridgeName))
    .sort((a, b) => (b.detectDate || '').localeCompare(a.detectDate || ''))
  const latest = records[0]
  if (!latest) {
    surveyForm.detectCategory = '未检测'
    surveyForm.detectDate = undefined
    surveyForm.detectUnit = ''
    surveyForm.techLevel = undefined
    surveyForm.detectParts = []
    surveyForm.detectReportTitle = undefined
    surveyForm.detectReportCover = undefined
    return
  }
  surveyForm.detectCategory = typeMap[latest.detectType] || latest.detectType || '经常性检查'
  surveyForm.detectDate = latest.detectDate || undefined
  surveyForm.detectUnit = latest.detectUnit || ''
  // 技术状况等级：Ⅰ类养护取合格/不合格（映射为普查表口径"合格级/不合格级"），
  // Ⅱ~Ⅴ类取 A~E 评价等级（普查表口径带"级"后缀，如 B→B级）
  const class1Level = latest.overallLevel === '合格' ? '合格级' : latest.overallLevel === '不合格' ? '不合格级' : undefined
  const gradeLevel = latest.evalLevel ? `${latest.evalLevel}级` : undefined
  surveyForm.techLevel = latest.maintainGrade === 'Ⅰ类养护'
    ? class1Level
    : gradeLevel
  // 检测结果涉及部位：全桥 BCI 有值时加选“桥梁整体”，并按三部位指标填写情况推导
  const parts: string[] = []
  if (latest.bci) parts.push('桥梁整体')
  if (latest.deckBci || latest.deckBsi) parts.push('桥面系')
  if (latest.superBci || latest.superBsi) parts.push('上部结构')
  if (latest.subBci || latest.subBsi) parts.push('下部结构')
  if (!parts.length) parts.push('桥梁整体')
  surveyForm.detectParts = parts
  surveyForm.detectReportTitle = latest.name
  surveyForm.detectReportCover = latest.report
}

// 导出普查表单数据（提交时使用）
function bridgeSurveyDataPayload() {
  const payload = JSON.parse(JSON.stringify(toRaw(surveyForm))) as Record<string, any>
  payload.bridgeCategory = addForm.cityClassification
  payload.roadGradeLevel = bridgeCardForm.roadGrade || undefined
  payload.seismicIntensity = bridgeCardForm.seismicIntensity || undefined
  // 伸缩缝/支座类型：录入点在资料卡，提交时以资料卡数据为准覆盖写入
  payload.expansionJointType = bridgeCardForm.expansionJointType || undefined
  payload.bearingType = bridgeCardForm.bearingType || undefined
  payload.skewAngle = skewAngleNum.value
  // 跨越类别（单选，与资料卡同字段），存储仍用数组保持历史数据结构兼容
  payload.crossCategory = bridgeCardForm.crossLevel ? [bridgeCardForm.crossLevel] : []
  return payload as typeof surveyForm
}

function handleEdit(record: BridgeItem) {
  resetAddForm()
  formMode.value = 'edit'
  currentViewRecord.value = record
  editingRecordKey.value = record.key
  // 填充表单数据
  addForm.name = record.name
  addForm.type = record.type
  addForm.cityClassification = record.cityClassification
  addForm.structureType = record.structureType
    ? (structureTypeOptions.find((o) => record.structureType!.includes(o.value))?.value)
    : undefined
  addForm.region = record.region
  addForm.location = formatLocationText(record.bridgeLocation)
  addForm.buildTime = record.buildTime || undefined
  addForm.maintainGrade = record.maintainGrade || undefined
  addForm.detectionPeriodValue = record.detectionPeriodValue
  addForm.detectionPeriodUnit = record.detectionPeriodUnit || '年'
  addForm.isImportantSection = !!record.isImportantSection
  addForm.isNavigationBridge = record.isNavigationBridge
  addForm.isHeavyTransport = record.isLargeTransportChannel === '是'
  // 填充三级责任体系
  addForm.industryUnit = record.industryUnit || ''
  addForm.industryPerson = record.industryPerson || ''
  addForm.industryContact = record.industryContact || ''
  addForm.facilityManageUnit = record.facilityManageUnit || ''
  addForm.facilityManagePerson = record.facilityManagePerson || ''
  addForm.facilityManageContact = record.facilityManageContact || ''
  addForm.facilityMaintainUnit = record.facilityMaintainUnit || ''
  addForm.facilityMaintainPerson = record.facilityMaintainPerson || ''
  addForm.facilityMaintainContact = record.facilityMaintainContact || ''
  addForm.policeUnit = record.policeUnit || ''
  addForm.policeContact = record.policeContact || ''
  addForm.policeContactPhone = record.policeContactPhone || ''
  addForm.policeRecords = (record.policeRecords && record.policeRecords.length > 0)
    ? record.policeRecords.map((r) => ({ ...r }))
    : (record.policeUnit ? [{ unit: record.policeUnit, contact: record.policeContact || '', phone: record.policeContactPhone || '' }] : [])
  // 填充资料卡
  fillBridgeCardFromRecord(record)
  // 填充通航资料卡编辑表单
  fillNavCardFromRecord(record)
  // 填充子桥资料卡编辑表单
  fillSubCardEditForms(record)
  // 填充承灾体普查表
  fillBridgeSurveyForm(record)
  // 检测相关信息与检测管理联动：按桥梁名称取最新检测评价覆盖（无记录时默认未检测）
  syncSurveyFromInspection()
  // 填充人行天桥资料卡编辑表单
  fillOverpassCardFromRecord(record)
  addVisible.value = true
}

// 删除
function handleDelete(record: BridgeItem) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除桥梁 "${record.name}" 吗？`,
    okText: '确定',
    cancelText: '取消',
    okType: 'danger',
    onOk: async () => {
      try {
        await deleteBridge(record.key)
        message.success('删除成功')
        loadData()
      } catch (error) {
        message.error('删除失败')
      }
    },
  })
}

// 日志
function handleLog(record: BridgeItem) {
  message.info(`查看日志: ${record.name}`)
}

// 查看详情
function handleView(record: BridgeItem) {
  resetAddForm()
  formMode.value = 'view'
  currentViewRecord.value = record
  // 填充表单数据
  addForm.name = record.name
  addForm.type = record.type
  addForm.cityClassification = record.cityClassification
  addForm.structureType = record.structureType
    ? (structureTypeOptions.find((o) => record.structureType!.includes(o.value))?.value)
    : undefined
  addForm.region = record.region
  addForm.location = formatLocationText(record.bridgeLocation)
  addForm.buildTime = record.buildTime || undefined
  addForm.maintainGrade = record.maintainGrade || undefined
  addForm.detectionPeriodValue = record.detectionPeriodValue
  addForm.detectionPeriodUnit = record.detectionPeriodUnit || '年'
  addForm.isImportantSection = !!record.isImportantSection
  addForm.isNavigationBridge = record.isNavigationBridge
  addForm.isHeavyTransport = record.isLargeTransportChannel === '是'
  // 填充三级责任体系
  addForm.industryUnit = record.industryUnit || ''
  addForm.industryPerson = record.industryPerson || ''
  addForm.industryContact = record.industryContact || ''
  addForm.facilityManageUnit = record.facilityManageUnit || ''
  addForm.facilityManagePerson = record.facilityManagePerson || ''
  addForm.facilityManageContact = record.facilityManageContact || ''
  addForm.facilityMaintainUnit = record.facilityMaintainUnit || ''
  addForm.facilityMaintainPerson = record.facilityMaintainPerson || ''
  addForm.facilityMaintainContact = record.facilityMaintainContact || ''
  addForm.policeUnit = record.policeUnit || ''
  addForm.policeContact = record.policeContact || ''
  addForm.policeContactPhone = record.policeContactPhone || ''
  addForm.policeRecords = (record.policeRecords && record.policeRecords.length > 0)
    ? record.policeRecords.map((r) => ({ ...r }))
    : (record.policeUnit ? [{ unit: record.policeUnit, contact: record.policeContact || '', phone: record.policeContactPhone || '' }] : [])
  // 填充资料卡
  fillBridgeCardFromRecord(record)
  // 填充通航资料卡编辑表单
  fillNavCardFromRecord(record)
  // 填充子桥资料卡编辑表单
  fillSubCardEditForms(record)
  // 填充承灾体普查表
  fillBridgeSurveyForm(record)
  // 检测相关信息与检测管理联动：按桥梁名称取最新检测评价覆盖（无记录时默认未检测）
  syncSurveyFromInspection()
  // 填充人行天桥资料卡编辑表单
  fillOverpassCardFromRecord(record)
  addVisible.value = true
}

// 页码改变
function handlePageChange(page: number, pageSize: number) {
  pagination.current = page
  pagination.pageSize = pageSize
  loadData()
}

// 每页显示数量改变
function handlePageSizeChange(_current: number, size: number) {
  pagination.current = 1
  pagination.pageSize = size
  loadData()
}

// ==================== 桥梁资料卡 ====================
const AInput = markRaw(Input)
const AInputNumber = markRaw(InputNumber)
const ADatePicker = markRaw(DatePicker)
const ATextarea = markRaw(Textarea)

// 资料卡表单数据
const bridgeCardForm = reactive<Record<string, any>>({
  cardName: '',
  roadName: '',
  crossLevel: '',
  gradeLevel: '',
  cardLocation: '',
  // 一般资料
  manageUnit: '',
  maintainUnit: '',
  buildUnit: '',
  designUnit: '',
  supervisorUnit: '',
  constructionUnit: '',
  buildDate: '',
  totalCost: '',
  maintainGrade: '',
  maintainLevel: '',
  roadGrade: '',
  structureType: '',
  designLoad: '',
  limitLoad: '',
  seismicIntensity: '',
  skewAngle: '',
  bridgeSpans: '',
  spanCombination: '',
  deckArea: '',
  bridgeTotalLength: '',
  bridgeTotalWidth: '',
  carriagewayWidth: '',
  sidewalkWidth: '',
  riverGrade: '',
  highestWaterLevel: '',
  normalWaterLevel: '',
  // 上部结构
  girderForm: '',
  girderSize: '',
  girderCount: '',
  crossBeamForm: '',
  mainSpanClearance: '',
  bridgeClearHeight: '',
  archRiseSpanRatio: '',
  bearingType: '',
  bearingCount: '',
  deckStructure: '',
  deckPavementThickness: '',
  expansionJointType: '',
  expansionJointCount: '',
  mainBridgeLongitudinalSlope: '',
  mainBridgeTransverseSlope: '',
  approachBridgeLongitudinalSlope: '',
  approachBridgeTransverseSlope: '',
  // 下部结构 - 桥墩
  pierForm: '',
  pierCount: '',
  pierElevation: '',
  capBeamSize: '',
  pierBaseElevation: '',
  pierBaseplateSize: '',
  pierPileSize: '',
  pierPileCount: '',
  // 下部结构 - 桥台
  abutmentForm: '',
  abutmentCount: '',
  abutmentElevation: '',
  abutmentBaseElevation: '',
  capSize: '',
  abutmentBaseplateSize: '',
  abutmentPileSize: '',
  abutmentPileCount: '',
  retainingPlateThickness: '',
  wingWallForm: '',
  wingWallLength: '',
  // 附属工程
  collectorSize: '',
  collectorCount: '',
  drainPipeSize: '',
  drainPipeLength: '',
  railingTotalLength: '',
  railingStructure: '',
  endColumnSize: '',
  bankProtectionType: '',
  approachRetainingWallType: '',
  // 附挂管线
  waterPipe: '',
  gasPipe: '',
  powerCable: '',
  telecomCable: '',
  // 桥梁概况
  overview: '',
  // 制表信息
  audit: '',
  review: '',
  draft: '',
  cardDate: '',
})

function resetBridgeCardForm() {
  Object.keys(bridgeCardForm).forEach((key) => {
    bridgeCardForm[key] = ''
  })
}

// 从记录填充资料卡（自动带入字段）
function fillBridgeCardFromRecord(record: BridgeItem) {
  resetBridgeCardForm()
  bridgeCardForm.cardName = record.name || ''
  bridgeCardForm.cardLocation = (record as any).bridgeLocation || ''
  bridgeCardForm.manageUnit = (record as any).facilityManageUnit || ''
  bridgeCardForm.maintainUnit = (record as any).facilityMaintainUnit || ''
}


// 养护对策由技术状况等级联动生成（按市政总院既有数据更新方案，普查表内不可自行编辑）：
// 七个对策选项与等级一一对应：Ⅰ类合格→保养小修、不合格→立即修复；A→日常保养、B→小修、C~E 见映射
const techLevelStrategyMap: Record<string, string> = {
  '合格级': '保养小修',
  '不合格级': '立即修复',
  'A级': '日常保养',
  'B级': '小修',
  'C级': '针对性小修或局部中修',
  'D级': '检测评估后进行局部中修或大修或加固工程',
  'E级': '检测评估后进行大修、加固或改扩建工程',
}
watch(() => surveyForm.techLevel, (v) => {
  // 无映射档位（1类~5类/未评定）清空对策：对策唯一来源即等级联动，避免残留误读
  surveyForm.maintainStrategy = (v && techLevelStrategyMap[v]) || ''
})

// 资料卡表格列定义（3列布局：标签-值-标签-值-标签-值）
const cardThreeCols: TableColumnsType = [
  { title: '', dataIndex: 'label', key: 'label', width: 120, customCell: () => ({ style: { background: '#fafafa', padding: '0' } }) },
  { title: '', dataIndex: 'value', key: 'value', width: 200, customCell: () => ({ style: { padding: '4px 8px' } }) },
  { title: '', dataIndex: 'label2', key: 'label2', width: 120, customCell: () => ({ style: { background: '#fafafa', padding: '0' } }) },
  { title: '', dataIndex: 'value2', key: 'value2', width: 200, customCell: () => ({ style: { padding: '4px 8px' } }) },
  { title: '', dataIndex: 'label3', key: 'label3', width: 120, customCell: () => ({ style: { background: '#fafafa', padding: '0' } }) },
  { title: '', dataIndex: 'value3', key: 'value3', width: 200, customCell: () => ({ style: { padding: '4px 8px' } }) },
]

// 桥梁资料卡编辑字段——顶部独立字段（对齐线上：一般资料分组上方单行排列）
// 跨越与普查表跨越类别同字段（crossLevel↔surveyForm.crossCategory 单选存储，取第一项）
const bridgeCardTopFields = [
  { label: '桥梁名称', field: 'cardName', disabled: true, required: true },
  { label: '所在道路', field: 'roadName' },
  { label: '跨越', field: 'crossLevel' },
  { label: '等级', field: 'gradeLevel' },
  { label: '桥梁位置', field: 'cardLocation', disabled: true, required: true },
]

// 桥梁资料卡编辑字段配置（对齐导则表A.1，每行3字段；顶部5字段已移出）
const bridgeCardEditFields: Array<{ label: string; field: string; component?: any; disabled?: boolean; props?: Record<string, any>; suffix?: string; required?: boolean; type?: string; options?: string }> = [
  // 一般资料（25字段，从管养单位开始）
  { label: '管养单位', field: 'manageUnit' },
  { label: '养护单位', field: 'maintainUnit' },
  { label: '建设单位', field: 'buildUnit' },
  { label: '设计单位', field: 'designUnit' },
  { label: '监理单位', field: 'supervisorUnit' },
  { label: '施工单位', field: 'constructionUnit' },
  { label: '建成年月', field: 'buildDate', component: ADatePicker, props: { valueFormat: 'YYYY-MM-DD' } },
  { label: '总造价', field: 'totalCost', suffix: '元', props: { addonAfter: '元' } },
  { label: '养护类别', field: 'maintainGrade' },
  { label: '养护等级', field: 'maintainLevel' },
  { label: '道路等级', field: 'roadGrade', type: 'select', options: 'roadGradeLevel' },
  { label: '结构类型', field: 'structureType', required: true },
  { label: '设计荷载', field: 'designLoad' },
  { label: '限载标准', field: 'limitLoad', suffix: 't', props: { addonAfter: 't' } },
  { label: '抗震烈度', field: 'seismicIntensity', type: 'select', options: 'seismicIntensity' },
  { label: '正斜交角', field: 'skewAngle', suffix: '°', props: { addonAfter: '°' } },
  { label: '桥梁跨数', field: 'bridgeSpans' },
  { label: '跨径组合', field: 'spanCombination', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '桥面面积', field: 'deckArea', suffix: 'm²', props: { addonAfter: 'm²' } },
  { label: '桥梁总长', field: 'bridgeTotalLength', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '桥梁总宽', field: 'bridgeTotalWidth', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '车行道净宽', field: 'carriagewayWidth', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '人行道净宽', field: 'sidewalkWidth', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '河道等级', field: 'riverGrade' },
  { label: '最高水位', field: 'highestWaterLevel', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '常水位', field: 'normalWaterLevel', suffix: 'm', props: { addonAfter: 'm' } },
  // 上部结构（17字段）
  { label: '主梁形式', field: 'girderForm' },
  { label: '主梁尺寸（宽×高×长）', field: 'girderSize' },
  { label: '主梁数量', field: 'girderCount' },
  { label: '横梁形式', field: 'crossBeamForm' },
  { label: '主跨桥下净空', field: 'mainSpanClearance', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '桥下限高', field: 'bridgeClearHeight', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '拱桥矢跨比', field: 'archRiseSpanRatio' },
  { label: '支座型式', field: 'bearingType', type: 'select', options: 'bearingType' },
  { label: '支座数量', field: 'bearingCount' },
  { label: '桥面结构', field: 'deckStructure' },
  { label: '桥面铺装厚度', field: 'deckPavementThickness', suffix: 'cm', props: { addonAfter: 'cm' } },
  { label: '伸缩缝型式', field: 'expansionJointType', type: 'select', options: 'expansionJointType' },
  { label: '伸缩缝数量', field: 'expansionJointCount' },
  { label: '主桥纵坡', field: 'mainBridgeLongitudinalSlope', suffix: '%', props: { addonAfter: '%' } },
  { label: '主桥横坡', field: 'mainBridgeTransverseSlope', suffix: '%', props: { addonAfter: '%' } },
  { label: '引桥纵坡', field: 'approachBridgeLongitudinalSlope', suffix: '%', props: { addonAfter: '%' } },
  { label: '引桥横坡', field: 'approachBridgeTransverseSlope', suffix: '%', props: { addonAfter: '%' } },
  // 下部结构-桥墩（8字段）
  { label: '形式', field: 'pierForm' },
  { label: '桥墩数量', field: 'pierCount' },
  { label: '桥墩标高', field: 'pierElevation', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '盖梁尺寸', field: 'capBeamSize', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '基底标高', field: 'pierBaseElevation', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '底板尺寸', field: 'pierBaseplateSize', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '基桩尺寸', field: 'pierPileSize', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '基桩根数', field: 'pierPileCount' },
  // 下部结构-桥台（11字段）
  { label: '形式', field: 'abutmentForm' },
  { label: '桥台数量', field: 'abutmentCount' },
  { label: '桥台标高', field: 'abutmentElevation', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '基底标高', field: 'abutmentBaseElevation', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '台帽尺寸', field: 'capSize', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '底板尺寸', field: 'abutmentBaseplateSize', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '基桩尺寸', field: 'abutmentPileSize', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '基桩根数', field: 'abutmentPileCount' },
  { label: '挡土板厚度', field: 'retainingPlateThickness', suffix: 'cm', props: { addonAfter: 'cm' } },
  { label: '翼墙型式', field: 'wingWallForm' },
  { label: '翼墙长度', field: 'wingWallLength', suffix: 'm', props: { addonAfter: 'm' } },
  // 附属工程（9字段）
  { label: '集水口尺寸', field: 'collectorSize', suffix: 'mm', props: { addonAfter: 'mm' } },
  { label: '集水口数量', field: 'collectorCount', suffix: 'mm', props: { addonAfter: 'mm' } },
  { label: '泄水管尺寸', field: 'drainPipeSize', suffix: 'mm', props: { addonAfter: 'mm' } },
  { label: '泄水管长度', field: 'drainPipeLength', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '栏杆总长', field: 'railingTotalLength', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '栏杆结构', field: 'railingStructure' },
  { label: '端柱尺寸', field: 'endColumnSize', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '护岸类型', field: 'bankProtectionType' },
  { label: '引坡挡墙类型', field: 'approachRetainingWallType' },
  // 附挂管线（4字段）
  { label: '给水管', field: 'waterPipe' },
  { label: '燃气管', field: 'gasPipe' },
  { label: '电力缆', field: 'powerCable' },
  { label: '通信电缆', field: 'telecomCable' },
]

// 桥梁资料卡编辑分组（对齐线上：顶部5字段移出后一般资料26字段，含常水位）
// 斜度（普查表）↔ 正斜交角（资料卡）同字段桥接：资料卡存字符串，普查表用数字
const skewAngleNum = computed({
  get: () => {
    const v = bridgeCardForm.skewAngle
    if (v == null || v === '') return undefined
    const n = Number(v)
    return Number.isFinite(n) ? n : undefined
  },
  set: (val) => {
    bridgeCardForm.skewAngle = val == null ? '' : String(val)
  },
})

const bridgeCardEditGroups = [
  { title: '一般资料', start: 0, end: 26 },
  { title: '上部结构', start: 26, end: 43 },
  { title: '下部结构-桥墩', start: 43, end: 51 },
  { title: '下部结构-桥台', start: 51, end: 62 },
  { title: '附属工程', start: 62, end: 71 },
  { title: '附挂管线', start: 71, end: 75 },
]

// 桥梁资料卡编辑字段 → 3列表格数据（每行3组 label-value-label-value-label-value）
function bridgeCardEditGridData(start: number, end: number) {
  const slice = bridgeCardEditFields.slice(start, end)
  const rows: Array<Record<string, any>> = []
  for (let i = 0; i < slice.length; i += 3) {
    const row: Record<string, any> = {}
    const cols = ['', '2', '3']
    cols.forEach((suffix, j) => {
      const f = slice[i + j] as any
      if (f) {
        row[`label${suffix}`] = f.label
        row[`field${suffix}`] = f.field
        if (f.type === 'select') {
          // 下拉字段（道路等级/抗震烈度/支座型式/伸缩缝型式等，与普查表选项同源）：模板层按 isSelect 渲染 a-select
          const opts = f.options === 'roadGradeLevel' ? roadGradeLevelOptions
            : f.options === 'seismicIntensity' ? seismicIntensityOptions
            : f.options === 'bearingType' ? bearingTypeOptions
            : f.options === 'expansionJointType' ? expansionJointTypeOptions
            : crossCategoryOptions
          row[`props${suffix}`] = {}
          row[`options${suffix}`] = opts.map((o) => ({ label: o, value: o }))
          row[`isSelect${suffix}`] = true
        } else {
          row[`component${suffix}`] = f.component || AInput
          row[`props${suffix}`] = f.props || {}
        }
        row[`disabled${suffix}`] = !!f.disabled
        row[`suffix${suffix}`] = f.suffix || ''
        row[`required${suffix}`] = !!(f as any).required
      }
    })
    rows.push(row)
  }
  return rows
}

// ==================== 通航资料卡（查看模式） ====================

// 通航资料卡数据（从 currentViewRecord.navigationCard 读取，对齐线上）
const navCardData = computed(() => {
  const nav = (currentViewRecord.value as any)?.navigationCard || {}
  // 长标签字段用 span=24，其余用 span=12（对齐线上）
  const longLabels = new Set([
    '所在四横四纵两网航道、沿海桥梁所在海域',
    '所在四横四纵两网航道航段、沿海桥梁所跨航道',
    '沿海桥梁所跨航道代表船型',
    '备注',
  ])
  // 超长标签字段：label 文字超过 10 个字，需要 label-col 加宽并允许换行
  const extraLongLabels = new Set([
    '是否制定防范船舶碰撞桥梁次生事故应急预案',
    '防范船舶碰撞桥梁次生事故应急预案是否纳入属地突发事件应急预案体系',
  ])
  // radio 字段
  const radioLabels = new Set([
    '是否为非限制性桥梁',
    '是否设置主动预警系统',
    '是否设置桥梁助航标志',
    '是否设置桥区水上专用航标',
    '是否制定防范船舶碰撞桥梁次生事故应急预案',
    '防范船舶碰撞桥梁次生事故应急预案是否纳入属地突发事件应急预案体系',
  ])
  // InputNumber 字段
  const numberLabels = new Set([
    '日均断面船舶流量',
    '主通航孔通航净空高度',
    '主通航孔通航净空宽度',
    '设计最高通航水位',
  ])
  const rawData = [
    { label: '桥梁名称', value: nav.bridgeName || '' },
    { label: '桥梁编号', value: nav.bridgeNo || '' },
    { label: '桥梁功能类型', value: nav.bridgeFunctionType || '' },
    { label: '是否为非限制性桥梁', value: nav.isNonRestrictedBridge || '' },
    { label: '省', value: nav.province || '' },
    { label: '市', value: nav.city || '' },
    { label: '县', value: nav.county || '' },
    { label: '所在四横四纵两网航道、沿海桥梁所在海域', value: nav.fourVerticalTwoHorizontalWaterway || '' },
    { label: '所在四横四纵两网航道航段、沿海桥梁所跨航道', value: nav.coastalCrossingWaterway || '' },
    { label: '沿海桥梁所跨航道代表船型', value: nav.representativeShipType || '' },
    { label: '所在内河航道现状等级', value: nav.inlandWaterwayCurrentGrade || '' },
    { label: '所在内河航道规划等级', value: nav.inlandWaterwayPlanGrade || '' },
    { label: '日均断面船舶流量', value: nav.dailyShipFlow || '' },
    { label: '桥梁通航孔孔径及布置', value: nav.navigationHoleSpanAndLayout || '' },
    { label: '桥区航道维护尺度', value: nav.bridgeWaterwayMaintenanceScale || '' },
    { label: '桥区水域范围', value: nav.bridgeWaterAreaScope || '' },
    { label: '主通航孔通航方式', value: nav.mainNavigationHoleMode || '' },
    { label: '主通航孔通航净空高度', value: nav.mainNavigationClearHeight || '' },
    { label: '主通航孔通航净空宽度', value: nav.mainNavigationClearWidth || '' },
    { label: '设计最高通航水位', value: nav.designHighestNavigationWaterLevel || '' },
    { label: '桥梁桥墩防撞能力', value: nav.pierAntiCollisionCapacity || '' },
    { label: '通航孔桥墩防撞设施设置情况', value: nav.navigationHolePierAntiCollisionFacility || '' },
    { label: '是否设置主动预警系统', value: nav.activeWarningSystem || '' },
    { label: '是否设置桥梁助航标志', value: nav.bridgeNavigationAidMark || '' },
    { label: '是否设置桥区水上专用航标', value: nav.bridgeAreaWaterwayBuoy || '' },
    { label: '桥梁建设单位', value: nav.buildUnit || '' },
    { label: '桥梁运营管理单位', value: nav.operationManageUnit || '' },
    { label: '桥梁运营管理单位联系方式', value: nav.operationManageContact || '' },
    { label: '海事管理机构', value: nav.maritimeAuthority || '' },
    { label: '航道养护单位', value: nav.waterwayMaintainUnit || '' },
    { label: '是否制定防范船舶碰撞桥梁次生事故应急预案', value: nav.antiCollisionPlan || '' },
    { label: '防范船舶碰撞桥梁次生事故应急预案是否纳入属地突发事件应急预案体系', value: nav.emergencyPlanInLocal || '' },
    { label: '四类桥梁功能类型', value: nav.fourTypeBridgeFunctionType || '' },
    { label: '沿海内河桥梁类型', value: nav.coastal || '' },
    { label: '备注', value: nav.remark || '' },
  ]
  return rawData.map((item) => ({
    ...item,
    span: longLabels.has(item.label) ? 24 : 12,
    type: radioLabels.has(item.label)
      ? 'radio'
      : numberLabels.has(item.label)
        ? 'number'
        : item.label === '备注'
          ? 'textarea'
          : 'text',
    extraLong: extraLongLabels.has(item.label),
  }))
})

// 通航资料卡编辑表单数据（对齐线上：每行1个字段）
const navCardEditForm = reactive<Record<string, any>>({})
const ANavRadioGroup = markRaw(RadioGroup)

// 通航资料卡编辑配置（字段列表，对齐线上：大部分一行2个，长标签字段一行1个）
const navCardEditFields = [
  { label: '桥梁名称', field: 'bridgeName', disabled: true, span: 12 },
  { label: '桥梁编号', field: 'bridgeNo', span: 12 },
  { label: '桥梁功能类型', field: 'bridgeFunctionType', span: 12 },
  { label: '是否为非限制性桥梁', field: 'isNonRestrictedBridge', component: ANavRadioGroup, options: ['否', '是'], span: 12 },
  { label: '省', field: 'province', span: 12 },
  { label: '市', field: 'city', span: 12 },
  { label: '县', field: 'county', span: 12 },
  { label: '所在四横四纵两网航道、沿海桥梁所在海域', field: 'fourVerticalTwoHorizontalWaterway', span: 24 },
  { label: '所在四横四纵两网航道航段、沿海桥梁所跨航道', field: 'coastalCrossingWaterway', span: 24 },
  { label: '沿海桥梁所跨航道代表船型', field: 'representativeShipType', span: 24 },
  { label: '所在内河航道现状等级', field: 'inlandWaterwayCurrentGrade', span: 12 },
  { label: '所在内河航道规划等级', field: 'inlandWaterwayPlanGrade', span: 12 },
  { label: '日均断面船舶流量', field: 'dailyShipFlow', span: 12 },
  { label: '桥梁通航孔孔径及布置', field: 'navigationHoleSpanAndLayout', span: 12 },
  { label: '桥区航道维护尺度', field: 'bridgeWaterwayMaintenanceScale', span: 12 },
  { label: '桥区水域范围', field: 'bridgeWaterAreaScope', span: 12 },
  { label: '主通航孔通航方式', field: 'mainNavigationHoleMode', span: 12 },
  { label: '主通航孔通航净空高度', field: 'mainNavigationClearHeight', span: 12 },
  { label: '主通航孔通航净空宽度', field: 'mainNavigationClearWidth', span: 12 },
  { label: '设计最高通航水位', field: 'designHighestNavigationWaterLevel', span: 12 },
  { label: '桥梁桥墩防撞能力', field: 'pierAntiCollisionCapacity', span: 12 },
  { label: '通航孔桥墩防撞设施设置情况', field: 'navigationHolePierAntiCollisionFacility', span: 12 },
  { label: '是否设置主动预警系统', field: 'activeWarningSystem', type: 'radio', options: ['否', '是'], span: 12 },
  { label: '是否设置桥梁助航标志', field: 'bridgeNavigationAidMark', type: 'radio', options: ['否', '是'], span: 12 },
  { label: '是否设置桥区水上专用航标', field: 'bridgeAreaWaterwayBuoy', type: 'radio', options: ['否', '是'], span: 12 },
  { label: '桥梁建设单位', field: 'buildUnit', span: 12 },
  { label: '桥梁运营管理单位', field: 'operationManageUnit', span: 12 },
  { label: '桥梁运营管理单位联系方式', field: 'operationManageContact', span: 12 },
  { label: '海事管理机构', field: 'maritimeAuthority', span: 12 },
  { label: '航道养护单位', field: 'waterwayMaintainUnit', span: 12 },
  { label: '是否制定防范船舶碰撞桥梁次生事故应急预案', field: 'antiCollisionPlan', type: 'radio', options: ['否', '是'], span: 12 },
  { label: '防范船舶碰撞桥梁次生事故应急预案是否纳入属地突发事件应急预案体系', field: 'emergencyPlanInLocal', type: 'radio', options: ['否', '是'], span: 12 },
  { label: '四类桥梁功能类型', field: 'fourTypeBridgeFunctionType', span: 12 },
  { label: '沿海内河桥梁类型', field: 'coastal', span: 12 },
  { label: '备注', field: 'remark', span: 24 },
]

// 重置通航资料卡编辑表单
function resetNavCardEditForm() {
  Object.keys(navCardEditForm).forEach((k) => { delete navCardEditForm[k] })
  navCardEditFields.forEach((f) => { navCardEditForm[f.field] = '' })
}

// 从记录填充通航编辑表单
function fillNavCardFromRecord(record: BridgeItem | null) {
  resetNavCardEditForm()
  const nav = (record as any)?.navigationCard || {}
  navCardEditFields.forEach((f) => {
    navCardEditForm[f.field] = (nav as any)[f.field] ?? ''
  })
}

// 合并回记录（保存时）
function collectNavCardEditForm(): Record<string, string> {
  const out: Record<string, string> = {}
  navCardEditFields.forEach((f) => { out[f.field] = navCardEditForm[f.field] ?? '' })
  return out
}
// 桥梁资料卡查看分组（从 currentViewRecord.bridgeCard 读取）
const cardViewGroups = computed(() => {
  const c = (currentViewRecord.value as any)?.bridgeCard || {}
  const row = (labels: Array<[string, string]>) => labels.map(([label, key]) => ({ label, value: (c as any)[key] ?? '' }))
  return [
    {
      title: '一般资料',
      rows: row([
        ['管养单位', 'manageUnit'],
        ['养护单位', 'maintainUnit'],
        ['建设单位', 'buildUnit'],
        ['设计单位', 'designUnit'],
        ['监理单位', 'supervisorUnit'],
        ['施工单位', 'constructionUnit'],
        ['建成年月', 'buildDate'],
        ['总造价(元)', 'totalCost'],
        ['养护类别', 'maintainGrade'],
        ['养护等级', 'maintainLevel'],
        ['道路等级', 'roadGrade'],
        ['结构类型', 'structureType'],
        ['设计荷载', 'designLoad'],
        ['限载标准(t)', 'limitLoad'],
        ['抗震烈度', 'seismicIntensity'],
        ['正斜交角(°)', 'skewAngle'],
        ['桥梁跨数', 'bridgeSpans'],
        ['跨径组合(m)', 'spanCombination'],
        ['桥面面积(m²)', 'deckArea'],
        ['桥梁总长(m)', 'bridgeTotalLength'],
        ['桥梁总宽(m)', 'bridgeTotalWidth'],
        ['车行道净宽(m)', 'carriagewayWidth'],
        ['人行道净宽(m)', 'sidewalkWidth'],
        ['河道等级', 'riverGrade'],
        ['最高水位(m)', 'highestWaterLevel'],
        ['常水位(m)', 'normalWaterLevel'],
      ]),
    },
    {
      title: '上部结构',
      rows: row([
        ['主梁形式', 'girderForm'],
        ['主梁尺寸（宽×高×长）', 'girderSize'],
        ['主梁数量', 'girderCount'],
        ['横梁形式', 'crossBeamForm'],
        ['主跨桥下净空(m)', 'mainSpanClearance'],
        ['桥下限高(m)', 'bridgeClearHeight'],
        ['拱桥矢跨比', 'archRiseSpanRatio'],
        ['支座型式', 'bearingType'],
        ['支座数量', 'bearingCount'],
        ['桥面结构', 'deckStructure'],
        ['桥面铺装厚度(cm)', 'deckPavementThickness'],
        ['伸缩缝型式', 'expansionJointType'],
        ['伸缩缝数量', 'expansionJointCount'],
        ['主桥纵坡(%)', 'mainBridgeLongitudinalSlope'],
        ['主桥横坡(%)', 'mainBridgeTransverseSlope'],
        ['引桥纵坡(%)', 'approachBridgeLongitudinalSlope'],
        ['引桥横坡(%)', 'approachBridgeTransverseSlope'],
      ]),
    },
    {
      title: '下部结构-桥墩',
      rows: row([
        ['形式', 'pierForm'],
        ['桥墩数量', 'pierCount'],
        ['桥墩标高(m)', 'pierElevation'],
        ['盖梁尺寸(m)', 'capBeamSize'],
        ['基底标高(m)', 'pierBaseElevation'],
        ['底板尺寸(m)', 'pierBaseplateSize'],
        ['基桩尺寸(m)', 'pierPileSize'],
        ['基桩根数', 'pierPileCount'],
      ]),
    },
    {
      title: '下部结构-桥台',
      rows: row([
        ['形式', 'abutmentForm'],
        ['桥台数量', 'abutmentCount'],
        ['桥台标高(m)', 'abutmentElevation'],
        ['基底标高(m)', 'abutmentBaseElevation'],
        ['台帽尺寸(m)', 'capSize'],
        ['底板尺寸(m)', 'abutmentBaseplateSize'],
        ['基桩尺寸(m)', 'abutmentPileSize'],
        ['基桩根数', 'abutmentPileCount'],
        ['挡土板厚度(cm)', 'retainingPlateThickness'],
        ['翼墙型式', 'wingWallForm'],
        ['翼墙长度(m)', 'wingWallLength'],
      ]),
    },
    {
      title: '附属工程',
      rows: row([
        ['集水口尺寸(mm)', 'collectorSize'],
        ['集水口数量(mm)', 'collectorCount'],
        ['泄水管尺寸(mm)', 'drainPipeSize'],
        ['泄水管长度(m)', 'drainPipeLength'],
        ['栏杆总长(m)', 'railingTotalLength'],
        ['栏杆结构', 'railingStructure'],
        ['端柱尺寸(m)', 'endColumnSize'],
        ['护岸类型', 'bankProtectionType'],
        ['引坡挡墙类型', 'approachRetainingWallType'],
      ]),
    },
    {
      title: '附挂管线',
      rows: [
        { label: '给水管', value: (c as any)?.attachedPipe?.waterPipe ?? '' },
        { label: '燃气管', value: (c as any)?.attachedPipe?.gasPipe ?? '' },
        { label: '电力缆', value: (c as any)?.attachedPipe?.powerCable ?? '' },
        { label: '通信电缆', value: (c as any)?.attachedPipe?.telecomCable ?? '' },
      ],
    },
  ]
})

// 桥梁资料卡：顶部基础信息区（对齐线上）
const cardBasicInfo = computed(() => {
  const c = (currentViewRecord.value as any)?.bridgeCard || {}
  return {
    name: (currentViewRecord.value as any)?.name || c.cardName || '',
    roadName: c.roadName || '',
    cross: c.crossLevel || '',
    grade: c.roadGrade || c.maintainLevel || '',
    location: c.cardLocation || '',
  }
})

// 桥梁资料卡：桥梁概况
const cardText = computed(() => {
  const c = (currentViewRecord.value as any)?.bridgeCard || {}
  return { overview: c.overview || '' }
})

// 桥梁资料卡：制表信息
const cardTextInfo = computed(() => {
  const c = (currentViewRecord.value as any)?.bridgeCard || {}
  return { audit: c.audit || '', review: c.review || '', draft: c.draft || '', cardDate: c.cardDate || '' }
})

// 子桥资料卡：顶部基础信息区（index: 0/1）
function subBasicInfo(index: number) {
  const subBridges = (currentViewRecord.value as any)?.subBridges || []
  const sub = subBridges[index]
  const c = sub?.card || {}
  return {
    name: c.cardName || sub?.name || '',
    roadName: c.roadName || '',
    cross: c.crossLevel || '',
    grade: c.roadGrade || c.maintainLevel || '',
    location: c.cardLocation || '',
  }
}

// 子桥概况 + 制表信息（查看模式）
function subExtraInfo(index: number) {
  const subBridges = (currentViewRecord.value as any)?.subBridges || []
  const c = subBridges[index]?.card || {}
  return {
    overview: c.overview || '',
    audit: c.audit || '',
    review: c.review || '',
    draft: c.draft || '',
    cardDate: c.cardDate || '',
  }
}

// ==================== 子桥资料卡（查看模式） ====================

// ==================== 子桥资料卡（编辑模式，对齐线上：每行3字段） ====================
// 子桥编辑表单列表：每个子桥一个 reactive 对象
const subCardEditForms = reactive<Record<string, Record<string, any>>>({})

// 子桥 tab 列表（编辑/新增模式动态渲染）
const subCardFormKeys = computed(() => {
  return Object.keys(subCardEditForms).map((key, idx) => ({ key, label: `子桥${idx + 1}资料卡` }))
})

// 监听子桥表单结构类型字段变化，联动基础信息结构类型（对齐线上行为）
function watchStructureTypeFromSubCards() {
  if (fillingSubCardForms) { return }
  const base = (addForm.structureType as string) || ''
  // 保留基础信息中不属于子桥的结构项（如"测试-复兴大桥梁式桥"）
  const kept = base.split(';').map((p) => p.trim()).filter((p) => p && !/^子桥\d+/.test(p))
  Object.keys(subCardEditForms).forEach((key) => {
    const idx = parseInt(key.replace('sub', ''), 10)
    if (Number.isNaN(idx)) { return }
    const name = `子桥${idx + 1}`
    const st = (subCardEditForms[key].structureType as string) || ''
    kept.push(st ? `${name}${st}` : name)
  })
  const next = kept.join(';')
  if (next !== addForm.structureType) { addForm.structureType = next }
}

// 监听子桥表单结构类型字段变化，联动基础信息结构类型
watch(
  () => subCardEditForms,
  () => { watchStructureTypeFromSubCards() },
  { deep: true },
)

// 子桥编辑字段——顶部独立字段（对齐线上桥梁资料卡布局）
const subCardTopFields = [
  { label: '桥梁名称', field: 'cardName', disabled: true, required: true },
  { label: '所在道路', field: 'roadName' },
  { label: '跨越', field: 'crossLevel' },
  { label: '等级', field: 'gradeLevel' },
  { label: '桥梁位置', field: 'cardLocation', disabled: true, required: true },
]

// 子桥编辑字段配置（对齐线上子桥3示例：每行3字段；顶部5字段已移出；支座型式/伸缩缝型式为下拉，与普查表选项同源）
const subCardEditFields: Array<{ label: string; field: string; component?: any; disabled?: boolean; span?: number; props?: Record<string, any>; suffix?: string; required?: boolean; type?: string; options?: string }> = [
  // 一般资料（25字段，从管养单位开始）
  { label: '管养单位', field: 'manageUnit' },
  { label: '养护单位', field: 'maintainUnit' },
  { label: '建设单位', field: 'buildUnit' },
  { label: '设计单位', field: 'designUnit' },
  { label: '监理单位', field: 'supervisorUnit' },
  { label: '施工单位', field: 'constructionUnit' },
  { label: '建成年月', field: 'buildDate' },
  { label: '总造价', field: 'totalLength' },
  { label: '养护类别', field: 'maintainGrade' },
  { label: '养护等级', field: 'maintainLevel' },
  { label: '道路等级', field: 'roadGrade' },
  { label: '结构类型', field: 'structureType', required: true },
  { label: '设计荷载', field: 'loadGrade' },
  { label: '限载标准', field: 'limitLoad' },
  { label: '抗震烈度', field: 'checkWidth' },
  { label: '正斜交角', field: 'skewAngle' },
  { label: '桥梁跨数', field: 'spanCount' },
  { label: '跨径组合', field: 'spanCombination' },
  { label: '桥面面积', field: 'deckLength' },
  { label: '桥梁总长', field: 'bridgeTotalLength' },
  { label: '桥梁总宽', field: 'bridgeTotalWidth' },
  { label: '车行道净宽', field: 'carriagewayWidth' },
  { label: '人行道净宽', field: 'sidewalkWidth' },
  { label: '河道等级', field: 'riverGrade' },
  { label: '最高水位', field: 'highestWaterLevel' },
  { label: '常水位', field: 'normalWaterLevel' },
  // 上部结构
  { label: '主梁形式', field: 'girderForm' },
  { label: '主梁尺寸', field: 'girderSize' },
  { label: '主梁数量', field: 'girderCount' },
  { label: '横梁形式', field: 'crossBeamForm' },
  { label: '主跨桥下净空', field: 'mainSpanClearance' },
  { label: '桥下限高', field: 'bridgeClearHeight' },
  { label: '拱桥矢跨比', field: 'archRiseSpanRatio' },
  { label: '支座型式', field: 'bearingType', type: 'select', options: 'bearingType' },
  { label: '支座数量', field: 'bearingCount' },
  { label: '桥面结构', field: 'deckStructure' },
  { label: '桥面铺装厚度', field: 'deckPavementThickness', suffix: 'cm', props: { addonAfter: 'cm' } },
  { label: '伸缩缝型式', field: 'expansionJointType', type: 'select', options: 'expansionJointType' },
  { label: '伸缩缝数量', field: 'expansionJointCount' },
  { label: '主桥纵坡', field: 'mainBridgeLongitudinalSlope' },
  { label: '主桥横坡', field: 'mainBridgeTransverseSlope' },
  { label: '引桥纵坡', field: 'approachBridgeLongitudinalSlope' },
  { label: '引桥横坡', field: 'approachBridgeTransverseSlope' },
  // 下部结构-桥墩
  { label: '桥墩形式', field: 'pierForm' },
  { label: '桥墩数量', field: 'pierCount' },
  { label: '桥墩标高', field: 'pierHeight' },
  { label: '盖梁尺寸', field: 'capBeamSize' },
  { label: '基底标高', field: 'pierBaseElevation' },
  { label: '底板尺寸', field: 'pierBaseplateSize' },
  { label: '基桩尺寸', field: 'pierPileSize' },
  { label: '基桩根数', field: 'pierPileCount' },
  // 下部结构-桥台
  { label: '桥台形式', field: 'abutmentForm' },
  { label: '桥台数量', field: 'abutmentCount' },
  { label: '桥台标高', field: 'abutmentElevation' },
  { label: '基底标高', field: 'abutmentBaseElevation' },
  { label: '台帽尺寸', field: 'capSize' },
  { label: '底板尺寸', field: 'abutmentBaseplateSize' },
  { label: '基桩尺寸', field: 'abutmentPileSize' },
  { label: '基桩根数', field: 'abutmentPileCount' },
  { label: '挡土板厚度', field: 'retainingPlateThickness', suffix: 'cm', props: { addonAfter: 'cm' } },
  { label: '翼墙型式', field: 'wingWallForm' },
  { label: '翼墙长度', field: 'wingWallLength' },
  // 附属工程
  { label: '集水口尺寸', field: 'collectorSize' },
  { label: '集水口数量', field: 'collectorCount', suffix: 'mm', props: { addonAfter: 'mm' } },
  { label: '泄水管尺寸', field: 'drainPipeSize' },
  { label: '泄水管长度', field: 'drainPipeLength' },
  { label: '栏杆总长', field: 'railingTotalLength' },
  { label: '栏杆结构', field: 'railingStructure' },
  { label: '端柱尺寸', field: 'endColumnSize' },
  { label: '护岸类型', field: 'bankProtectionType' },
  { label: '引坡挡墙类型', field: 'approachRetainingWallType' },
  // 附挂管线
  { label: '给水管', field: 'waterPipe' },
  { label: '燃气管', field: 'gasPipe' },
  { label: '电力缆', field: 'powerCable' },
  { label: '通信电缆', field: 'telecomCable' },
]

// 子桥分组配置（顶部5字段已移出，一般资料26字段，含常水位）
const subCardEditGroups = [
  { title: '一般资料', start: 0, end: 26 },
  { title: '上部结构', start: 26, end: 43 },
  { title: '下部结构-桥墩', start: 43, end: 51 },
  { title: '下部结构-桥台', start: 51, end: 62 },
  { title: '附属工程', start: 62, end: 71 },
  { title: '附挂管线', start: 71, end: 75 },
]

// 是否正在批量填充子桥表单（避免 watch 误触发重建结构类型）
let fillingSubCardForms = false

// 从记录填充子桥编辑表单
function fillSubCardEditForms(record: BridgeItem | null) {
  fillingSubCardForms = true
  Object.keys(subCardEditForms).forEach((k) => { delete subCardEditForms[k] })
  const subBridges = (record as any)?.subBridges || []
  subBridges.forEach((sub: any, idx: number) => {
    const key = `sub${idx}`
    resetSubCardEditForm(key)
    const c = sub.card || {}
    subCardEditFields.forEach((f) => {
      // 附挂管线字段从 card.attachedPipe 嵌套对象读取
      if (['waterPipe', 'gasPipe', 'powerCable', 'telecomCable'].includes(f.field)) {
        subCardEditForms[key][f.field] = (c as any)?.attachedPipe?.[f.field] ?? ''
      } else {
        subCardEditForms[key][f.field] = (c as any)[f.field] ?? ((sub as any)[f.field] ?? '')
      }
    })
    // 顶部独立字段
    subCardTopFields.forEach((f) => {
      if (['cardName'].includes(f.field)) {
        subCardEditForms[key][f.field] = sub?.name || ((c as any)[f.field] ?? '')
      } else {
        subCardEditForms[key][f.field] = (c as any)[f.field] ?? ((sub as any)[f.field] ?? '')
      }
    })
    // 桥梁概况 + 制表信息
    subCardEditForms[key].overview = (c as any).overview ?? ''
    subCardEditForms[key].audit = (c as any).audit ?? ''
    subCardEditForms[key].review = (c as any).review ?? ''
    subCardEditForms[key].draft = (c as any).draft ?? ''
    subCardEditForms[key].cardDate = (c as any).cardDate ?? ''
  })
  fillingSubCardForms = false
}

// 新增子桥（点击"新增子桥资料卡"按钮）
function addSubCard() {
  const count = Object.keys(subCardEditForms).length
  const key = `sub${count}`
  resetSubCardEditForm(key)
  // 自动命名
  subCardEditForms[key].cardName = `子桥${count + 1}`
  // 同步基础信息"结构类型"字段：追加 ;子桥N<子桥结构类型>（对齐线上行为）
  const subName = `子桥${count + 1}`
  const st = (subCardEditForms[key].structureType as string) || ''
  const stValue = st ? `${subName}${st}` : subName
  const base = (addForm.structureType as string) || ''
  const parts = base.split(';').map((p) => p.trim()).filter(Boolean)
  // 若已存在同名子桥结构项则移除旧值，避免重复追加
  const idx = parts.findIndex((p) => p.startsWith(`${subName}`))
  if (idx >= 0) { parts.splice(idx, 1) }
  parts.push(stValue)
  addForm.structureType = parts.join(';')
}

// 单个子桥编辑表单重置
function resetSubCardEditForm(key: string) {
  subCardEditForms[key] = {}
  subCardEditFields.forEach((f) => { subCardEditForms[key][f.field] = '' })
  subCardTopFields.forEach((f) => { subCardEditForms[key][f.field] = '' })
  // 桥梁概况 + 制表信息
  subCardEditForms[key].overview = ''
  subCardEditForms[key].audit = ''
  subCardEditForms[key].review = ''
  subCardEditForms[key].draft = ''
  subCardEditForms[key].cardDate = ''
}

// 收集子桥编辑表单数据（提交时合并回记录）
function collectSubCardEditForms() {
  const out: Record<string, Record<string, any>> = {}
  Object.keys(subCardEditForms).forEach((key) => {
    const form = subCardEditForms[key]
    out[key] = {}
    subCardEditFields.forEach((f) => { out[key][f.field] = form[f.field] ?? '' })
    subCardTopFields.forEach((f) => { out[key][f.field] = form[f.field] ?? '' })
    // 桥梁概况 + 制表信息
    out[key].overview = form.overview ?? ''
    out[key].audit = form.audit ?? ''
    out[key].review = form.review ?? ''
    out[key].draft = form.draft ?? ''
    out[key].cardDate = form.cardDate ?? ''
  })
  return out
}

// 子桥编辑字段 → 3列表格数据（每行3组 label-value-label-value-label-value）
function subCardEditGridData(_key: string, start: number, end: number) {
  const slice = subCardEditFields.slice(start, end)
  const rows: Array<Record<string, any>> = []
  for (let i = 0; i < slice.length; i += 3) {
    const row: Record<string, any> = {}
    const cols = ['', '2', '3']
    cols.forEach((suffix, j) => {
      const f = slice[i + j]
      if (f) {
        row[`label${suffix}`] = f.label
        row[`field${suffix}`] = f.field
        // 下拉字段（支座型式/伸缩缝型式，与普查表选项同源）：模板层按 isSelect 渲染 a-select
        if ((f as any).type === 'select') {
          const opts = (f as any).options === 'bearingType' ? bearingTypeOptions
            : (f as any).options === 'expansionJointType' ? expansionJointTypeOptions
            : []
          row[`props${suffix}`] = {}
          row[`options${suffix}`] = opts.map((o) => ({ label: o, value: o }))
          row[`isSelect${suffix}`] = true
        } else {
          row[`component${suffix}`] = f.component || AInput
          row[`props${suffix}`] = f.props || {}
        }
        row[`disabled${suffix}`] = !!f.disabled
        row[`suffix${suffix}`] = f.suffix || ''
        row[`required${suffix}`] = !!(f as any).required
      }
    })
    rows.push(row)
  }
  return rows
}

// 子桥资料卡数据
function subCardData(record: BridgeItem | null, index: number) {
  const subBridges = (record as any)?.subBridges || []
  const sub = subBridges[index]
  if (!sub) return []
  // 若子桥有完整资料卡 card，展示完整资料卡
  if (sub.card) {
    const c = sub.card
    const row = (labels: Array<[string, string]>) => labels.map(([label, key]) => ({ label, value: (c as any)[key] ?? '' }))
    const groups = [
      { title: '一般资料', rows: row([
        ['管养单位', 'manageUnit'],
        ['养护单位', 'maintainUnit'],
        ['建设单位', 'buildUnit'],
        ['设计单位', 'designUnit'],
        ['监理单位', 'supervisorUnit'],
        ['施工单位', 'constructionUnit'],
        ['建成年月', 'buildDate'],
        ['总造价(元)', 'totalLength'],
        ['养护类别', 'maintainGrade'],
        ['养护等级', 'maintainLevel'],
        ['道路等级', 'roadGrade'],
        ['结构类型', 'structureType'],
        ['设计荷载', 'loadGrade'],
        ['限载标准(t)', 'limitLoad'],
        ['抗震烈度', 'checkWidth'],
        ['正斜交角(°)', 'skewAngle'],
        ['桥梁跨数', 'spanCount'],
        ['跨径组合(m)', 'spanCombination'],
        ['桥面面积(m²)', 'deckLength'],
        ['桥梁总长(m)', 'bridgeTotalLength'],
        ['桥梁总宽(m)', 'bridgeTotalWidth'],
        ['车行道净宽(m)', 'carriagewayWidth'],
        ['人行道净宽(m)', 'sidewalkWidth'],
        ['河道等级', 'riverGrade'],
        ['最高水位(m)', 'highestWaterLevel'],
        ['常水位(m)', 'normalWaterLevel'],
      ]) },
      { title: '上部结构', rows: row([
        ['主梁形式', 'girderForm'],
        ['主梁尺寸（宽×高×长）', 'girderSize'],
        ['主梁数量', 'girderCount'],
        ['横梁形式', 'crossBeamForm'],
        ['主跨桥下净空(m)', 'mainSpanClearance'],
        ['桥下限高(m)', 'bridgeClearHeight'],
        ['拱桥矢跨比', 'archRiseSpanRatio'],
        ['支座型式', 'bearingType'],
        ['支座数量', 'bearingCount'],
        ['桥面结构', 'deckStructure'],
        ['桥面铺装厚度(cm)', 'deckPavementThickness'],
        ['伸缩缝型式', 'expansionJointType'],
        ['伸缩缝数量(m)', 'expansionJointCount'],
        ['主桥纵坡(%)', 'mainBridgeLongitudinalSlope'],
        ['主桥横坡(%)', 'mainBridgeTransverseSlope'],
        ['引桥纵坡(%)', 'approachBridgeLongitudinalSlope'],
        ['引桥横坡(%)', 'approachBridgeTransverseSlope'],
      ]) },
      { title: '下部结构-桥墩', rows: row([
        ['形式', 'pierForm'],
        ['桥墩数量', 'pierCount'],
        ['桥墩标高(m)', 'pierHeight'],
        ['盖梁尺寸(m)', 'capBeamSize'],
        ['基底标高(m)', 'pierBaseElevation'],
        ['底板尺寸(m)', 'pierBaseplateSize'],
        ['基桩尺寸(m)', 'pierPileSize'],
        ['基桩根数', 'pierPileCount'],
      ]) },
      { title: '下部结构-桥台', rows: row([
        ['形式', 'abutmentForm'],
        ['桥台数量', 'abutmentCount'],
        ['桥台标高(m)', 'abutmentElevation'],
        ['基底标高(m)', 'abutmentBaseElevation'],
        ['台帽尺寸(m)', 'capSize'],
        ['底板尺寸(m)', 'abutmentBaseplateSize'],
        ['基桩尺寸(m)', 'abutmentPileSize'],
        ['基桩根数', 'abutmentPileCount'],
        ['挡土板厚度(cm)', 'retainingPlateThickness'],
        ['翼墙型式', 'wingWallForm'],
        ['翼墙长度(m)', 'wingWallLength'],
      ]) },
      { title: '附属工程', rows: row([
        ['集水口尺寸(mm)', 'collectorSize'],
        ['集水口数量', 'collectorCount'],
        ['泄水管尺寸(mm)', 'drainPipeSize'],
        ['泄水管长度(m)', 'drainPipeLength'],
        ['栏杆总长(m)', 'railingTotalLength'],
        ['栏杆结构', 'railingStructure'],
        ['端柱尺寸(m)', 'endColumnSize'],
        ['护岸类型', 'bankProtectionType'],
        ['引坡挡墙类型', 'approachRetainingWallType'],
      ]) },
      {
        title: '附挂管线',
        rows: [
          { label: '给水管', value: (c as any)?.attachedPipe?.waterPipe ?? '' },
          { label: '燃气管', value: (c as any)?.attachedPipe?.gasPipe ?? '' },
          { label: '电力缆', value: (c as any)?.attachedPipe?.powerCable ?? '' },
          { label: '通信电缆', value: (c as any)?.attachedPipe?.telecomCable ?? '' },
        ],
      },
    ]
    return groups
  }
  // 无完整资料卡时，退回简单信息（单分组）
  return [
    {
      title: '子桥信息',
      rows: [
        { label: '子桥名称', value: sub.name || '' },
        { label: '结构类型', value: sub.structureType || '' },
        { label: '养护等级', value: sub.maintainGrade || '' },
        { label: '跨径', value: sub.span || '' },
        { label: '全长', value: sub.length || '' },
        { label: '桥宽', value: sub.width || '' },
        { label: '建成年月', value: sub.buildDate || '' },
      ],
    },
  ]
}

// ==================== 人行天桥资料卡（查看 + 编辑模式，导则表A.2） ====================

// 查看模式分组数据（从 currentViewRecord.overpassCard 读取）
const overpassViewGroups = computed(() => {
  const c = (currentViewRecord.value as any)?.overpassCard || {}
  const rec = currentViewRecord.value as any
  const row = (labels: Array<[string, string]>) => labels.map(([label, key]) => ({
    label,
    value: key === 'manageUnit'
      ? (rec?.facilityManageUnit || c.manageUnit || '')
      : (c as any)[key] ?? ''
  }))
  return [
    {
      title: '一般资料',
      rows: row([
        ['管理单位', 'manageUnit'],
        ['建设单位', 'buildUnit'],
        ['设计单位', 'designUnit'],
        ['监理单位', 'supervisorUnit'],
        ['施工单位', 'constructionUnit'],
        ['建造年月', 'buildDate'],
        ['结构类型', 'structureType'],
        ['设计荷载', 'designLoad'],
        ['抗震烈度', 'seismicIntensity'],
        ['桥长(m)', 'bridgeLength'],
        ['通道总宽(m)', 'passageWidth'],
        ['车行道宽', 'carriagewayWidth'],
        ['人行道宽(m)', 'sidewalkWidth'],
        ['设计净高(m)', 'designClearHeight'],
      ]),
    },
    {
      title: '天桥土建',
      rows: row([
        ['上部结构', 'superstructure'],
        ['下部结构', 'substructure'],
        ['桥面装修面积(m²)', 'deckDecorationArea'],
        ['人行道铺装', 'sidewalkPavement'],
        ['伸缩缝形式', 'expansionJointType'],
        ['沉降缝数量', 'settlementJointCount'],
        ['栏杆结构', 'railingStructure'],
        ['栏杆总长(m)', 'railingTotalLength'],
        ['支座数量(个)', 'bearingCount'],
        ['道路横坡', 'roadTransverseSlope'],
        ['排水设施', 'drainageFacility'],
      ]),
    },
    {
      title: '附属设施',
      rows: row([
        ['照明设施名称', 'lightingName'],
        ['照明设施数量', 'lightingCount'],
        ['供电设施名称', 'powerName'],
        ['供电设施数量', 'powerCount'],
        ['消防设施名称', 'fireFightingName'],
        ['消防设施数量', 'fireFightingCount'],
        ['自动扶梯厂家', 'escalatorBrand'],
        ['自动扶梯数量', 'escalatorCount'],
        ['垂直电梯厂家', 'elevatorBrand'],
        ['垂直电梯数量', 'elevatorCount'],
      ]),
    },
  ]
})

// 人行天桥资料卡：桥梁概况 + 制表信息（查看模式）
const overpassExtraInfo = computed(() => {
  const c = (currentViewRecord.value as any)?.overpassCard || {}
  return {
    overview: c.overview || '',
    audit: c.audit || '',
    review: c.review || '',
    draft: c.draft || '',
    cardDate: c.cardDate || '',
  }
})

// 人行天桥资料卡：顶部基础信息区（查看模式）
const overpassBasicInfo = computed(() => {
  const rec = currentViewRecord.value as any
  const c = rec?.overpassCard || {}
  return {
    name: rec?.name || c.name || '',
    roadName: c.roadName || '',
    district: rec?.region || c.district || '',
    cardNo: c.cardNo || '',
  }
})

// 编辑模式表单
const overpassCardForm = reactive<Record<string, any>>({})

function resetOverpassCardForm() {
  Object.keys(overpassCardForm).forEach((k) => { overpassCardForm[k] = '' })
  overpassEditFields.forEach((f) => { overpassCardForm[f.field] = '' })
  // 桥梁概况 + 制表信息
  overpassCardForm.overview = ''
  overpassCardForm.audit = ''
  overpassCardForm.review = ''
  overpassCardForm.draft = ''
  overpassCardForm.cardDate = ''
}

function fillOverpassCardFromRecord(record: BridgeItem) {
  resetOverpassCardForm()
  const c = (record as any).overpassCard || {}
  overpassEditFields.forEach((f) => {
    overpassCardForm[f.field] = c[f.field] ?? ''
  })
  // 顶部字段
  overpassCardForm.name = record.name || ''
  overpassCardForm.roadName = c.roadName || ''
  overpassCardForm.district = (record as any).region || ''   // 联动归属地区
  overpassCardForm.cardNo = c.cardNo || ''
  // 管理单位联动设施管理单位
  overpassCardForm.manageUnit = (record as any).facilityManageUnit || c.manageUnit || ''
  // 桥梁概况 + 制表信息
  overpassCardForm.overview = c.overview ?? ''
  overpassCardForm.audit = c.audit ?? ''
  overpassCardForm.review = c.review ?? ''
  overpassCardForm.draft = c.draft ?? ''
  overpassCardForm.cardDate = c.cardDate ?? ''
}

// 人行天桥资料卡顶部独立字段（从一般资料移出）
const overpassTopFields = [
  { label: '人行天桥名称', field: 'name', disabled: true },
  { label: '所在路名', field: 'roadName' },
  { label: '地区', field: 'district', disabled: true },
  { label: '卡号', field: 'cardNo' },
]

// 编辑字段配置（顶部4字段已移出；管理单位置灰联动设施管理单位）
const overpassEditFields: Array<{ label: string; field: string; component?: any; disabled?: boolean; props?: Record<string, any>; suffix?: string }> = [
  // 一般资料（从管理单位开始，14字段）
  { label: '管理单位', field: 'manageUnit', disabled: true },
  { label: '建设单位', field: 'buildUnit' },
  { label: '设计单位', field: 'designUnit' },
  { label: '监理单位', field: 'supervisorUnit' },
  { label: '施工单位', field: 'constructionUnit' },
  { label: '建造年月', field: 'buildDate', component: ADatePicker, props: { valueFormat: 'YYYY-MM-DD' } },
  { label: '结构类型', field: 'structureType' },
  { label: '设计荷载', field: 'designLoad' },
  { label: '抗震烈度', field: 'seismicIntensity' },
  { label: '桥长(m)', field: 'bridgeLength', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '通道总宽', field: 'passageWidth', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '车行道宽', field: 'carriagewayWidth' },
  { label: '人行道宽', field: 'sidewalkWidth', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '设计净高(m)', field: 'designClearHeight', suffix: 'm', props: { addonAfter: 'm' } },
  // 天桥土建（11字段）
  { label: '上部结构', field: 'superstructure' },
  { label: '下部结构', field: 'substructure' },
  { label: '桥面装修面积', field: 'deckDecorationArea', suffix: 'm²', props: { addonAfter: 'm²' } },
  { label: '人行道铺装', field: 'sidewalkPavement' },
  { label: '伸缩缝形式', field: 'expansionJointType' },
  { label: '沉降缝数量', field: 'settlementJointCount' },
  { label: '栏杆结构', field: 'railingStructure' },
  { label: '栏杆总长', field: 'railingTotalLength', suffix: 'm', props: { addonAfter: 'm' } },
  { label: '支座数量', field: 'bearingCount', suffix: '个', props: { addonAfter: '个' } },
  { label: '道路横坡', field: 'roadTransverseSlope' },
  { label: '排水设施', field: 'drainageFacility' },
  // 附属设施（10字段，含照明设施）
  { label: '照明设施名称', field: 'lightingName' },
  { label: '照明设施数量', field: 'lightingCount' },
  { label: '供电设施名称', field: 'powerName' },
  { label: '供电设施数量', field: 'powerCount' },
  { label: '消防设施名称', field: 'fireFightingName' },
  { label: '消防设施数量', field: 'fireFightingCount' },
  { label: '自动扶梯厂家', field: 'escalatorBrand' },
  { label: '自动扶梯数量', field: 'escalatorCount' },
  { label: '垂直电梯厂家', field: 'elevatorBrand' },
  { label: '垂直电梯数量', field: 'elevatorCount' },
]

const overpassEditGroups = [
  { title: '一般资料', start: 0, end: 14 },
  { title: '天桥土建', start: 14, end: 25 },
  { title: '附属设施', start: 25, end: 35 },
]

function overpassEditGridData(start: number, end: number) {
  const slice = overpassEditFields.slice(start, end)
  const rows: Array<Record<string, any>> = []
  for (let i = 0; i < slice.length; i += 3) {
    const row: Record<string, any> = {}
    const cols = ['', '2', '3']
    cols.forEach((suffix, j) => {
      const f = slice[i + j]
      if (f) {
        row[`label${suffix}`] = f.label
        row[`field${suffix}`] = f.field
        row[`component${suffix}`] = f.component || AInput
        row[`disabled${suffix}`] = !!f.disabled
        row[`props${suffix}`] = f.props || {}
        row[`suffix${suffix}`] = f.suffix || ''
      }
    })
    rows.push(row)
  }
  return rows
}

// ==================== 检测整改记录（查看模式） ====================
const bridgeInspectCols: any[] = [
  { title: '检测名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '检测时间', dataIndex: 'checkTime', key: 'checkTime', width: 120 },
  { title: '检测类型', dataIndex: 'detectType', key: 'detectType', width: 120 },
  { title: '整改类型', dataIndex: 'rectType', key: 'rectType', width: 120 },
  { title: '评价等级', dataIndex: 'evalLevel', key: 'evalLevel', width: 110 },
  { title: '检测报告', dataIndex: 'report', key: 'report', width: 170 },
  { title: '整改销号结果', dataIndex: 'rectifyResult', key: 'rectifyResult', width: 150 },
  { title: '操作', key: 'action', width: 90, fixed: 'right' as const },
]

// 检测详情（检测整改记录-查看）：匹配到检测管理评价记录时，直接弹出与检测管理同款的查看弹窗（共享组件）；
// 无对应评价记录时降级本地基本信息弹窗
const inspectDetailVisible = ref(false)
const inspectDetailRecord = ref<any>(null)
const inspectEvalVisible = ref(false)
const inspectEvalItem = ref<BridgeInspectionEvalItem | null>(null)
// 按桥梁名称+检测记录匹配检测管理评价：优先检测报告同文件，其次检测时间最近
function matchInspectEval(record: any) {
  const bridgeName = currentViewRecord.value?.name?.trim()
  if (!bridgeName) return undefined
  const cands = bridgeInspectionEvalList.filter(
    (i) => i.bridgeName === bridgeName || i.name?.includes(bridgeName) || i.bridgeName.includes(bridgeName)
  )
  if (!cands.length) return undefined
  if (record.report) {
    const byReport = cands.find((i) => i.report === record.report)
    if (byReport) return byReport
  }
  const target = Date.parse(record.checkTime || '')
  return [...cands].sort(
    (a, b) => Math.abs(Date.parse(a.detectDate || '') - target) - Math.abs(Date.parse(b.detectDate || '') - target)
  )[0]
}
function openInspectDetail(record: any) {
  const evalRecord = matchInspectEval(record)
  if (evalRecord) {
    // 检测管理同款查看弹窗（当前页面直接打开，不跳转）
    inspectEvalItem.value = evalRecord
    inspectEvalVisible.value = true
    return
  }
  inspectDetailRecord.value = record
  inspectDetailVisible.value = true
}

// 检测报告预览：新页签打开报表文件
function openReportPdf(file?: string) {
  if (!file) return
  window.open(`${import.meta.env.BASE_URL}reports/${encodeURIComponent(file)}`, '_blank')
}

// 组件挂载时加载数据
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.bridge-info-page {
  .search-section {
    margin-bottom: 16px;
    padding: 16px;
    background: #fff;
    border-radius: 4px;

    .search-toggle-icon {
      transition: transform 0.3s;
      margin-left: 4px;

      &-up {
        transform: rotate(180deg);
      }
    }
  }

  .action-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;

    &-left {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    &-right {
      display: flex;
      gap: 4px;
    }
  }

  .stat-tag {
    color: #fa8c16;
    background: #fff7e6;
    border: 1px solid #ffd591;
    border-radius: 2px;
    padding: 4px 12px;
    font-size: 12px;
    margin-left: 8px;
  }

  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }
}

// 新增桥梁弹窗样式
.add-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;

  .add-modal-title {
    font-size: 18px;
    font-weight: 600;
    color: rgba(0, 0, 0, 0.85);
  }

  .add-sub-card-btn {
    background: #2A64FF;
    border-color: #2A64FF;
    border-radius: 6px;
    font-size: 13px;
  }
}

.add-bridge-content {
  :deep(.ant-tabs) {
    .ant-tabs-nav {
      padding: 0 24px;
      margin-bottom: 0;

      &::before {
        border-bottom: 1px solid #f0f0f0;
      }
    }

    .ant-tabs-tab {
      font-size: 14px;
      padding: 12px 0;
    }

    .ant-tabs-content {
      padding: 0 24px;
    }
  }
}

.add-bridge-form {
  max-height: 520px;
  overflow-y: auto;
  padding: 16px 0;

  .form-section {
    margin-bottom: 24px;

    .form-section-title {
      font-size: 16px;
      font-weight: 600;
      color: rgba(0, 0, 0, 0.85);
      margin-bottom: 16px;
      padding-left: 10px;
      border-left: 3px solid #2A64FF;
    }
  }

  // 选择点位位置按钮
  .location-btn-item {
    :deep(.ant-form-item-control) {
      display: flex;
      align-items: center;
    }
  }

  .location-btn {
    white-space: nowrap;
    height: 28px;
    font-size: 12px;
    padding: 0 12px;
    border-radius: 4px;
    background: #2A64FF;
    border-color: #2A64FF;
  }

  // 三级责任体系 - 纵向堆叠块
  .responsibility-block {
    margin-bottom: 16px;

    .responsibility-sub-title {
      font-size: 14px;
      font-weight: 500;
      color: rgba(0, 0, 0, 0.65);
      margin-bottom: 12px;
      padding-left: 8px;
      border-left: 2px solid #d9d9d9;
    }
  }

  :deep(.ant-form-item) {
    margin-bottom: 16px;
  }

  :deep(.ant-form-item-label > label) {
    font-weight: 500;
  }
}

// 桥梁资料卡表单样式
.bridge-card-form {
  max-height: 520px;
  overflow-y: auto;
  padding: 16px 0;

  .card-section {
    margin-bottom: 24px;

    .card-section-title {
      font-size: 16px;
      font-weight: 600;
      color: rgba(0, 0, 0, 0.85);
      margin-bottom: 12px;
      padding-left: 10px;
      border-left: 3px solid #2A64FF;
    }
  }

  .card-table {
    :deep(.ant-table) {
      .ant-table-cell {
        padding: 0;
        vertical-align: middle;
      }
    }

    .card-cell-label {
      padding: 8px 12px;
      font-weight: 500;
      color: rgba(0, 0, 0, 0.85);
      background: #fafafa;
      height: 100%;
      display: flex;
      align-items: center;
      font-size: 13px;
    }

    .card-required-mark {
      color: #ff4d4f;
      margin-left: 2px;
      font-size: 13px;
    }

    .card-label-text {
      color: rgba(0, 0, 0, 0.85);
    }

    :deep(.ant-input),
    :deep(.ant-input-number),
    :deep(.ant-picker) {
      border: none;
      box-shadow: none;

      &:focus {
        box-shadow: none;
      }
    }

    :deep(.ant-input-affix-wrapper) {
      border: none;
      box-shadow: none;
    }
  }
}

// 查看模式资料卡（复用卡片分组样式）
.bridge-view-card,
.bridge-sub-card-form {
  max-height: 520px;
  overflow-y: auto;
  padding: 16px 0;

  // 通航资料卡查看模式
  &.nav-card-view {
    :deep(.ant-form-item) {
      margin-bottom: 16px;
    }

    :deep(.ant-form-item-label > label) {
      font-weight: 500;
      color: rgba(0, 0, 0, 0.85);
    }

    // 超长标签字段：允许换行、加宽 label-col
    :deep(.nav-extra-long-label) {
      .ant-form-item-label {
        width: 240px !important;
        white-space: normal !important;
        line-height: 1.5 !important;

        > label {
          white-space: normal !important;
          word-break: break-all;
          height: auto !important;
        }
      }
    }

    :deep(.ant-radio-wrapper) {
      pointer-events: none;

      .ant-radio-input {
        cursor: default;
      }
    }
  }

  .card-top-form {
    margin-bottom: 24px;
    padding: 16px;
    border: 1px solid #f0f0f0;
    border-radius: 4px;

    :deep(.ant-form-item) {
      margin-bottom: 16px;
    }

    :deep(.ant-form-item-label > label) {
      font-weight: 500;
      color: rgba(0, 0, 0, 0.85);
    }
  }

  .card-section {
    margin-bottom: 24px;

    .card-section-title {
      font-size: 16px;
      font-weight: 600;
      color: rgba(0, 0, 0, 0.85);
      margin-bottom: 12px;
      padding-left: 10px;
      border-left: 3px solid #2A64FF;
    }

    :deep(.ant-descriptions-item-label) {
      font-weight: 500;
      background: #fafafa;
      color: rgba(0, 0, 0, 0.85);
    }
  }

  .card-empty-hint {
    padding: 12px 16px;
    border: 1px dashed #d9d9d9;
    border-radius: 4px;
    color: rgba(0, 0, 0, 0.45);
    font-size: 13px;
  }

  .card-table {
    :deep(.ant-table) {
      .ant-table-cell {
        padding: 0;
        vertical-align: middle;
      }
    }

    .card-cell-label {
      padding: 8px 12px;
      font-weight: 500;
      color: rgba(0, 0, 0, 0.85);
      background: #fafafa;
      height: 100%;
      display: flex;
      align-items: center;
      font-size: 13px;
    }
  }
}

// 子桥资料卡编辑表单
.bridge-sub-card-edit {
  max-height: 520px;
  overflow-y: auto;
  padding: 16px 0;

  .card-section {
    margin-bottom: 24px;

    .card-section-title {
      font-size: 16px;
      font-weight: 600;
      color: rgba(0, 0, 0, 0.85);
      margin-bottom: 12px;
      padding-left: 10px;
      border-left: 3px solid #2A64FF;
    }
  }

  .card-table {
    :deep(.ant-table) {
      .ant-table-cell {
        padding: 0;
        vertical-align: middle;
      }
    }

    .card-cell-label {
      padding: 8px 12px;
      font-weight: 500;
      color: rgba(0, 0, 0, 0.85);
      background: #fafafa;
      height: 100%;
      display: flex;
      align-items: center;
      font-size: 13px;
    }
  }

  :deep(.ant-form-item) {
    margin-bottom: 16px;
  }
}

.add-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;

  .ant-btn-primary {
    background: #2A64FF;
    border-color: #2A64FF;
  }
}

// 桥梁地图弹窗
.bridge-map-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  background: #fafafa;
  border-radius: 4px;
}

// 检测报告标签（可点击预览）
.report-preview-tag {
  cursor: pointer;

  &:hover {
    opacity: 0.8;
  }
}

// 检测详情弹窗（检测整改记录-查看）
.inspect-detail-body {
  .inspect-detail-section {
    font-size: 14px;
    font-weight: 600;
    color: rgba(0, 0, 0, 0.85);
    line-height: 16px;
    padding-left: 10px;
    border-left: 3px solid #2a64ff;
    margin: 4px 0 12px;

    &:not(:first-child) {
      margin-top: 20px;
    }
  }

  .inspect-detail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px 24px;

    .inspect-detail-item {
      font-size: 13px;
      line-height: 22px;

      span {
        color: rgba(0, 0, 0, 0.45);
        margin-right: 8px;
      }

      b {
        font-weight: 500;
        color: rgba(0, 0, 0, 0.85);
      }
    }
  }
}
// ==================== 承灾体普查表（样式对齐道路普查表） ====================
.survey-form {
  max-height: 520px;
  overflow-y: auto;
  padding: 12px 16px;

  .survey-section-title {
    font-size: 14px;
    font-weight: 600;
    color: rgba(0, 0, 0, 0.85);
    margin: 0 0 12px;
    padding-left: 10px;
    border-left: 3px solid #2a64ff;
  }

  .survey-section-title + .survey-card {
    margin-bottom: 20px;
  }

  .survey-card {
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    overflow: hidden;
  }

  .survey-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-auto-flow: row dense;
    gap: 1px;
    background: #f0f1f3;
  }

  .survey-cell {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 11px 12px;
    background: #fff;
    min-height: 52px;
  }

  .survey-cell.wide {
    grid-column: 1 / -1;
  }

  .survey-cell.span2 {
    grid-column: span 2;
  }

  // 占位空白格（白色背景，避免行尾露出灰色网格底）
  .survey-cell-blank {
    min-height: 54px;
  }

  .survey-label {
    flex: none;
    width: 128px;
    font-size: 14px;
    line-height: 20px;
    color: rgba(0, 0, 0, 0.65);

    &.grey {
      color: rgba(0, 0, 0, 0.4);
    }
  }

  .survey-ctrl {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .survey-unit {
    flex: none;
    font-size: 13px;
    color: rgba(0, 0, 0, 0.45);
  }

  .survey-cell.wide .survey-label {
    width: 168px;
  }

  // 双字段并排格（各占一半，带竖分割线）
  .survey-cell.pair-cell {
    align-items: stretch;

    .pair-item {
      flex: 1;
      min-width: 0;
      min-height: 32px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .pair-item + .pair-item {
      margin-left: 16px;
      padding-left: 16px;
      border-left: 1px solid #e5e7eb;
    }

    .pair-item .survey-label {
      width: 128px;
    }
  }

  // 多选项4列网格排布
  .opts-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, auto));
    justify-content: start;
    align-items: start;
    gap: 4px 18px;
    width: 100%;

    :deep(.ant-checkbox-wrapper) {
      margin-inline-start: 0;
      white-space: nowrap;
    }
  }

  // 多选下拉：单行高度与普通下拉一致（maxTagCount 折叠、不撑高格子）
  .survey-select-multi {
    :deep(.ant-select-selector) {
      width: 100%;
      min-height: 32px;
    }

    :deep(.ant-select-selection-item) {
      background: #fafafa;
    }
  }

  // 桥区不良地质：7 个选项单行流式排布（不换行）
  .geo-flow {
    :deep(.ant-checkbox-group) {
      display: flex;
      flex-wrap: nowrap;
      gap: 0 16px;
      width: 100%;
    }

    :deep(.ant-checkbox-wrapper) {
      margin-inline-start: 0;
      white-space: nowrap;
    }
  }
}
</style>
