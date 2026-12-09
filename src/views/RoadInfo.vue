<template>
  <div class="road-info-page">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-wrapper">
      <a-breadcrumb>
        <a-breadcrumb-item>
          <HomeOutlined />
          <span>档案管理</span>
        </a-breadcrumb-item>
        <a-breadcrumb-item>基础信息管理</a-breadcrumb-item>
        <a-breadcrumb-item>道路信息</a-breadcrumb-item>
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
        <a-form-item label="道路名称">
          <a-input
            v-model:value="searchForm.name"
            placeholder="请输入道路名称"
            style="width: 200px"
            allow-clear
          />
        </a-form-item>
        <a-form-item label="道路等级">
          <a-select
            v-model:value="searchForm.level"
            placeholder="请选择道路等级"
            style="width: 200px"
            allow-clear
          >
            <a-select-option
              v-for="item in roadLevelOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <!-- 展开后显示的筛选 -->
        <template v-if="expandSearch">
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
          <a-form-item label="状态">
            <a-select
              v-model:value="searchForm.status"
              placeholder="请选择状态"
              style="width: 200px"
              show-search
              option-filter-prop="label"
              allow-clear
            >
              <a-select-option
                v-for="item in statusOptions"
                :key="item.value"
                :value="item.value"
                :label="item.label"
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
        </template>

        <!-- 按钮区域 -->
        <a-form-item>
          <a-button @click="handleReset" style="margin-right: 8px">
            <template #icon><ReloadOutlined /></template>
            重置
          </a-button>
          <a-button type="primary" @click="handleSearch" style="margin-right: 8px">
            <template #icon><SearchOutlined /></template>
            搜索
          </a-button>
          <a-button type="link" @click="toggleExpand">
            {{ expandSearch ? '收起' : '展开' }}
            <DownOutlined v-if="!expandSearch" />
            <UpOutlined v-else />
          </a-button>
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
          批量导入
        </a-button>
        <a-button @click="handleTemplateDownload">
          <template #icon><DownloadOutlined /></template>
          模版下载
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
        <span class="stat-tag">
          未完善信息的{{ incompleteCount }}条；未完成本年度评价任务的0条
        </span>
        <a-button @click="handleRoadMap">
          <template #icon><EnvironmentOutlined /></template>
          道路地图
        </a-button>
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
      :scroll="{ x: 1600 }"
    >
      <template #bodyCell="{ column, record }">
        <!-- 数据是否完善 -->
        <template v-if="column.key === 'dataComplete'">
          <a-tag :color="record.dataComplete ? 'success' : 'error'">
            {{ record.dataComplete ? '是' : '否' }}
          </a-tag>
        </template>

        <!-- 发布状态 -->
        <template v-else-if="column.key === 'publishStatus'">
          <a-tag :color="record.publishStatus === '已发布' ? 'blue' : 'default'">
            {{ record.publishStatus }}
          </a-tag>
        </template>

        <!-- 检测是否超期 -->
        <template v-else-if="column.key === 'isOverdue'">
          <span :style="{ color: record.isOverdue === '已超期' ? '#ff4d4f' : '#52c41a' }">
            {{ record.isOverdue }}
          </span>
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

    <!-- 新增/编辑/查看弹窗 -->
    <a-modal
      v-model:open="addModalVisible"
      :footer="null"
      width="min(1100px, calc(100vw - 32px))"
      :body-style="{ padding: '0' }"
      class="add-road-modal"
    >
      <template #title>
        <div class="add-modal-header">
          <span class="add-modal-title">{{ modalTitle }}</span>
        </div>
      </template>
      <div class="add-road-content">
        <a-tabs v-model:activeKey="activeTab">
          <!-- 基础信息 Tab -->
          <a-tab-pane key="basic" tab="基础信息">
            <div class="add-road-form">
              <a-form :model="addForm" layout="horizontal" :label-col="{ style: { width: '100px' } }" :disabled="isViewMode">
                <!-- 基础信息区域（对齐线上：2列布局 + 线上控件类型） -->
                <div class="form-section">
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="道路名称" required>
                        <a-input v-model:value="addForm.name" placeholder="请输入道路名称" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="道路等级" required>
                        <a-select v-model:value="addForm.level" placeholder="请选择">
                          <a-select-option
                            v-for="item in roadLevelOptions"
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
                        <a-select v-model:value="addForm.region" placeholder="请选择街道/乡镇">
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
                            :controls="true"
                            style="width: calc(100% - 90px)"
                          />
                          <a-select v-model:value="addForm.detectionPeriodUnit" style="width: 90px">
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
                      <a-form-item label="道路长度" required>
                        <a-input-number v-model:value="addForm.roadLength" :min="0" style="width: 100%">
                          <template #addonAfter>m</template>
                        </a-input-number>
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="道路面积" required>
                        <a-input-number v-model:value="addForm.roadArea" :min="0" style="width: 100%">
                          <template #addonAfter>m²</template>
                        </a-input-number>
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="建造年月" required>
                        <UnknownDatePicker v-model:value="addForm.buildTime" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="养护等级">
                        <a-select v-model:value="addForm.maintainLevel" placeholder="请选择">
                          <a-select-option value="Ⅰ等养护">Ⅰ等养护</a-select-option>
                          <a-select-option value="Ⅱ等养护">Ⅱ等养护</a-select-option>
                          <a-select-option value="Ⅲ等养护">Ⅲ等养护</a-select-option>
                          <a-select-option value="Ⅳ等养护">Ⅳ等养护</a-select-option>
                        </a-select>
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="是否为重要路段">
                        <a-select v-model:value="addForm.isImportantSection" placeholder="请选择">
                          <a-select-option :value="false">否</a-select-option>
                          <a-select-option :value="true">是</a-select-option>
                        </a-select>
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-row :gutter="24" align="middle">
                    <a-col :span="24">
                      <a-form-item label="道路位置" required>
                        <div style="display: flex; gap: 8px; align-items: center">
                          <a-input
                            v-model:value="addForm.roadLocation"
                            placeholder=""
                            disabled
                            style="background: #f5f5f5; flex: 1"
                          />
                          <a-button type="primary" size="small" class="location-btn">
                            {{ isViewMode ? '查看点位位置' : '选择点位位置' }}
                          </a-button>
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
                        <a-input v-model:value="addForm.industryUnit" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="责任人" required>
                        <a-input v-model:value="addForm.industryPerson" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="联系方式" required>
                        <a-input v-model:value="addForm.industryContact" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-divider style="margin: 8px 0" />
                  <a-row :gutter="24">
                    <a-col :span="8">
                      <a-form-item label="设施管理单位" required>
                        <a-input v-model:value="addForm.facilityManageUnit" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="责任人" required>
                        <a-input v-model:value="addForm.facilityManagePerson" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="联系方式" required>
                        <a-input v-model:value="addForm.facilityManageContact" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-divider style="margin: 8px 0" />
                  <a-row :gutter="24">
                    <a-col :span="8">
                      <a-form-item label="设施养护单位" required>
                        <a-input v-model:value="addForm.facilityMaintainUnit" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="责任人" required>
                        <a-input v-model:value="addForm.facilityMaintainPerson" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="责任人联系方式" required>
                        <a-input v-model:value="addForm.facilityMaintainContact" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-divider style="margin: 8px 0" />
                  <a-row :gutter="24">
                    <a-col :span="8">
                      <a-form-item label="公安交警联动单位">
                        <a-input v-model:value="addForm.policeUnit" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="联系人">
                        <a-input v-model:value="addForm.policeContact" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="联系方式">
                        <a-input v-model:value="addForm.policeContactPhone" placeholder="点击选择" />
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-divider style="margin: 8px 0" />
                </div>
              </a-form>
            </div>
          </a-tab-pane>

          <!-- 道路资料卡 Tab -->
          <a-tab-pane key="card" tab="道路资料卡">
            <div class="road-card-form">
              <!-- 资料卡下载（仅查看模式） -->
              <div v-if="isViewMode" style="margin-bottom: 12px">
                <a-button size="small" @click="handleCardDownload">资料卡下载</a-button>
              </div>
              <!-- 制表单位 -->
              <div class="card-section">
                <div class="card-section-title">制表单位</div>
                <a-input
                  v-model:value="roadCardForm.tabUnit"
                  placeholder="请输入制表单位"
                  :disabled="isViewMode"
                  style="max-width: 300px"
                />
              </div>

              <!-- 一般资料 -->
              <div class="card-section">
                <div class="card-section-title">一般资料</div>
                <a-table
                  :columns="cardColumns"
                  :data-source="generalInfoRows"
                  :show-header="false"
                  :pagination="false"
                  bordered
                  size="small"
                />
              </div>

              <!-- 车行道 -->
              <div class="card-section">
                <div class="card-section-title">车行道</div>
                <a-table
                  :columns="cardColumns"
                  :data-source="drivingLaneRows"
                  :show-header="false"
                  :pagination="false"
                  bordered
                  size="small"
                />
              </div>

              <!-- 人行道-左侧 -->
              <div class="card-section">
                <div class="card-section-title">人行道-左侧</div>
                <a-table
                  :columns="cardColumns"
                  :data-source="leftSidewalkRows"
                  :show-header="false"
                  :pagination="false"
                  bordered
                  size="small"
                />
              </div>

              <!-- 人行道-右侧 -->
              <div class="card-section">
                <div class="card-section-title">人行道-右侧</div>
                <a-table
                  :columns="cardColumns"
                  :data-source="rightSidewalkRows"
                  :show-header="false"
                  :pagination="false"
                  bordered
                  size="small"
                />
              </div>

              <!-- 分隔带-左侧 -->
              <div class="card-section">
                <div class="card-section-title">分隔带-左侧</div>
                <a-table
                  :columns="cardColumns"
                  :data-source="leftDividerRows"
                  :show-header="false"
                  :pagination="false"
                  bordered
                  size="small"
                />
              </div>

              <!-- 分隔带-中央 -->
              <div class="card-section">
                <div class="card-section-title">分隔带-中央</div>
                <a-table
                  :columns="cardColumns"
                  :data-source="centerDividerRows"
                  :show-header="false"
                  :pagination="false"
                  bordered
                  size="small"
                />
              </div>

              <!-- 分隔带-右侧 -->
              <div class="card-section">
                <div class="card-section-title">分隔带-右侧</div>
                <a-table
                  :columns="cardColumns"
                  :data-source="rightDividerRows"
                  :show-header="false"
                  :pagination="false"
                  bordered
                  size="small"
                />
              </div>

              <!-- 附属设施 -->
              <div class="card-section">
                <div class="card-section-title">附属设施</div>
                <a-table
                  :columns="cardColumns"
                  :data-source="facilityRows"
                  :show-header="false"
                  :pagination="false"
                  bordered
                  size="small"
                />
              </div>

              <!-- 道路概况 -->
              <div class="card-section">
                <div class="card-section-title">道路概况</div>
                <a-textarea
                  v-model:value="roadCardForm.roadOverview"
                  :rows="4"
                  :maxlength="200"
                  show-count
                  :disabled="isViewMode"
                  placeholder="请输入道路概况"
                />
              </div>

              <!-- 结构简图 -->
              <div class="card-section">
                <div class="card-section-title">结构简图</div>
                <a-upload :before-upload="() => false" :disabled="isViewMode">
                  <a-button :disabled="isViewMode">
                    <template #icon><UploadOutlined /></template>
                    点击上传
                  </a-button>
                </a-upload>
              </div>

              <!-- 附照 -->
              <div class="card-section">
                <div class="card-section-title">附照</div>
                <a-upload :before-upload="() => false" :disabled="isViewMode">
                  <a-button :disabled="isViewMode">
                    <template #icon><UploadOutlined /></template>
                    点击上传
                  </a-button>
                </a-upload>
              </div>

              <!-- 制表信息 -->
              <div class="card-section">
                <div class="card-section-title">制表信息</div>
                <a-form :model="roadCardForm" layout="horizontal" :label-col="{ style: { width: '60px' } }">
                  <a-row :gutter="24">
                    <a-col :span="6">
                      <a-form-item label="审定">
                        <a-input v-model:value="roadCardForm.approve" :disabled="isViewMode" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="复核">
                        <a-input v-model:value="roadCardForm.review" :disabled="isViewMode" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="制表">
                        <a-input v-model:value="roadCardForm.draw" :disabled="isViewMode" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="6">
                      <a-form-item label="日期">
                        <a-date-picker
                          v-model:value="roadCardForm.tabDate"
                          :disabled="isViewMode"
                          style="width: 100%"
                        />
                      </a-form-item>
                    </a-col>
                  </a-row>
                </a-form>
              </div>
            </div>
          </a-tab-pane>

          <!-- 承灾体普查表 Tab（市政道路普查信息采集表，样式对齐线上表单网格） -->
          <a-tab-pane key="survey" tab="承灾体普查表">
            <div class="survey-form">
              <!-- 1. 道路设施信息 -->
              <div class="survey-section-title">道路设施信息</div>
              <div class="survey-card">
                <div class="survey-grid">
                  <div class="survey-cell">
                    <span class="survey-label grey">位置行政区划</span>
                    <a-select v-model:value="addForm.region" placeholder="请选择归属地区" class="survey-ctrl" disabled>
                      <a-select-option v-for="item in regionOptions" :key="item.value" :value="item.value">{{ item.label }}</a-select-option>
                    </a-select>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">分段数量</span>
                    <a-input-number :value="segmentCountAuto" class="survey-ctrl" disabled placeholder="—" />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">道路总长</span>
                    <a-input-number v-model:value="roadLengthKm" :min="0" class="survey-ctrl" disabled>
                      <template #addonAfter>公里</template>
                    </a-input-number>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">高架数量</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.elevatedHas" class="inline-group" :disabled="isViewMode">
                        <a-radio :value="false">无</a-radio>
                        <a-radio :value="true">有</a-radio>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">沿线立交数量</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.interchangeHas" class="inline-group" :disabled="isViewMode">
                        <a-radio :value="false">无</a-radio>
                        <a-radio :value="true">有</a-radio>
                        <template v-if="surveyForm.interchangeHas">
                          <a-input-number v-model:value="surveyForm.interchangeCount" :min="0" style="width: 76px" :disabled="isViewMode">
                            <template #addonAfter>处</template>
                          </a-input-number>
                        </template>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">沿线交叉口数量</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.intersectionHas" class="inline-group" :disabled="isViewMode">
                        <a-radio :value="false">无</a-radio>
                        <a-radio :value="true">有</a-radio>
                        <template v-if="surveyForm.intersectionHas">
                          <a-input-number v-model:value="surveyForm.intersectionCount" :min="0" style="width: 76px" :disabled="isViewMode">
                            <template #addonAfter>处</template>
                          </a-input-number>
                        </template>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">&gt;8m高填方路基情况/处</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.highFillHas" class="inline-group" :disabled="isViewMode">
                        <a-radio :value="false">无</a-radio>
                        <a-radio :value="true">有</a-radio>
                        <template v-if="surveyForm.highFillHas">
                          <a-input-number v-model:value="surveyForm.highFillCount" :min="0" style="width: 76px" :disabled="isViewMode">
                            <template #addonAfter>处</template>
                          </a-input-number>
                        </template>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">&gt;10m高挖方边坡情况/处</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.highCutHas" class="inline-group" :disabled="isViewMode">
                        <a-radio :value="false">无</a-radio>
                        <a-radio :value="true">有</a-radio>
                        <template v-if="surveyForm.highCutHas">
                          <a-input-number v-model:value="surveyForm.highCutCount" :min="0" style="width: 76px" :disabled="isViewMode">
                            <template #addonAfter>处</template>
                          </a-input-number>
                        </template>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">&gt;6m高挡墙情况/处</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.highWallHas" class="inline-group" :disabled="isViewMode">
                        <a-radio :value="false">无</a-radio>
                        <a-radio :value="true">有</a-radio>
                        <template v-if="surveyForm.highWallHas">
                          <a-input-number v-model:value="surveyForm.highWallCount" :min="0" style="width: 76px" :disabled="isViewMode">
                            <template #addonAfter>处</template>
                          </a-input-number>
                        </template>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">沿线桥梁长度/数量</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.alongBridgeHas" class="inline-group" :disabled="isViewMode">
                        <a-radio :value="false">无</a-radio>
                        <a-radio :value="true">有</a-radio>
                        <template v-if="surveyForm.alongBridgeHas">
                          <a-input-number v-model:value="surveyForm.alongBridgeCount" :min="0" style="width: 90px" :disabled="isViewMode">
                            <template #addonAfter>处</template>
                          </a-input-number>
                          <span class="survey-unit">合计</span>
                          <a-input-number v-model:value="surveyForm.alongBridgeLength" :min="0" style="width: 124px" :disabled="isViewMode">
                            <template #addonAfter>米</template>
                          </a-input-number>
                        </template>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">沿线隧道长度/数量</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.alongTunnelHas" class="inline-group" :disabled="isViewMode">
                        <a-radio :value="false">无</a-radio>
                        <a-radio :value="true">有</a-radio>
                        <template v-if="surveyForm.alongTunnelHas">
                          <a-input-number v-model:value="surveyForm.alongTunnelCount" :min="0" style="width: 90px" :disabled="isViewMode">
                            <template #addonAfter>处</template>
                          </a-input-number>
                          <span class="survey-unit">合计</span>
                          <a-input-number v-model:value="surveyForm.alongTunnelLength" :min="0" style="width: 124px" :disabled="isViewMode">
                            <template #addonAfter>米</template>
                          </a-input-number>
                        </template>
                      </a-radio-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">现阶段项目场地抗震设防烈度</span>
                    <div class="survey-ctrl">
                      <a-input-number v-model:value="surveyForm.currentSeismicIntensity" :min="0" :max="12" style="width: 90px" :disabled="isViewMode">
                        <template #addonAfter>度</template>
                      </a-input-number>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 2. 道路基本信息及安全信息 -->
              <div class="survey-section-title">道路基本信息及安全信息</div>
              <div class="survey-card">
                <div class="survey-grid">
                  <div class="survey-cell wide pair-cell">
                    <div class="pair-item">
                      <span class="survey-label grey">道路名称</span>
                      <a-input v-model:value="addForm.name" class="survey-ctrl" disabled />
                    </div>
                    <div class="pair-item">
                      <span class="survey-label grey">编号</span>
                      <a-input v-model:value="roadCardForm.roadCode" placeholder="道路资料卡内填写" class="survey-ctrl" disabled />
                    </div>
                  </div>

                  <!-- 是否分段与对应内容同格显示 -->
                  <div class="survey-cell wide seg-cell">
                    <span class="survey-label">是否分段</span>
                    <div class="survey-ctrl segment-toggle">
                      <a-radio-group v-model:value="surveyForm.isSegmented" :disabled="isViewMode">
                        <a-radio :value="false">否</a-radio>
                        <a-radio :value="true">是</a-radio>
                      </a-radio-group>
                      <div v-if="surveyForm.isSegmented" class="segment-list">
                        <div v-for="(seg, idx) in surveyForm.segments" :key="idx" class="segment-row">
                          <span class="segment-label">第{{ idx + 1 }}段</span>
                          <a-input v-model:value="seg.start" placeholder="分段起点" style="width: 220px" :disabled="isViewMode" />
                          <span class="segment-arrow">至</span>
                          <a-input v-model:value="seg.end" placeholder="分段终点" style="width: 220px" :disabled="isViewMode" />
                          <a-button v-if="!isViewMode" type="link" danger size="small" @click="removeSegment(idx)">删除</a-button>
                        </div>
                        <div class="segment-tools">
                          <a-checkbox v-model:checked="surveyForm.noMoreSegments" :disabled="isViewMode">以下无分段</a-checkbox>
                          <a-button v-if="!isViewMode" type="link" size="small" :disabled="surveyForm.noMoreSegments" @click="addSegment">+ 添加分段</a-button>
                        </div>
                      </div>
                      <div v-else class="endpoint-pair">
                        <span class="endpoint-label">道路起点</span>
                        <a-input v-model:value="roadCardForm.startPoint" placeholder="道路资料卡内填写" style="width: 280px" disabled />
                        <span class="endpoint-label">道路终点</span>
                        <a-input v-model:value="roadCardForm.endPoint" placeholder="道路资料卡内填写" style="width: 280px" disabled />
                      </div>
                    </div>
                  </div>

                  <div class="survey-cell wide pair-cell">
                    <div class="pair-item">
                      <span class="survey-label">工程投资</span>
                      <div class="survey-ctrl">
                        <a-input-number v-model:value="surveyForm.surveyInvestment" :min="0" style="width: 140px" :disabled="isViewMode">
                          <template #addonAfter>万元</template>
                        </a-input-number>
                      </div>
                    </div>
                    <div class="pair-item">
                      <span class="survey-label">是否为城市救灾生命线</span>
                      <div class="survey-ctrl">
                        <a-radio-group v-model:value="surveyForm.isLifeline" :disabled="isViewMode">
                          <a-radio :value="false">否</a-radio>
                          <a-radio :value="true">是</a-radio>
                        </a-radio-group>
                      </div>
                    </div>
                  </div>
                  <div class="survey-cell wide pair-cell">
                    <div class="pair-item">
                      <span class="survey-label grey">道路等级</span>
                      <div class="survey-ctrl">
                        <a-select v-model:value="addForm.level" placeholder="请选择" style="flex: 1" disabled>
                          <a-select-option v-for="item in roadLevelOptions" :key="item.value" :value="item.value">{{ item.label }}</a-select-option>
                        </a-select>
                        <a-input
                          v-if="addForm.level === '其他'"
                          v-model:value="surveyForm.otherLevelDesc"
                          placeholder="其他类型"
                          style="width: 110px"
                          :disabled="isViewMode"
                        />
                      </div>
                    </div>
                    <div class="pair-item">
                      <span class="survey-label">通车日期</span>
                      <div class="survey-ctrl">
                        <a-date-picker v-model:value="surveyForm.openYear" picker="year" value-format="YYYY" placeholder="请选择年份" style="width: 150px" :disabled="isViewMode">
                          <template #suffixIcon><span class="survey-unit" style="margin-right: 18px">年</span></template>
                        </a-date-picker>
                      </div>
                    </div>
                  </div>
                  <div class="survey-cell wide pair-cell plain">
                    <div class="pair-item">
                      <span class="survey-label">路幅形式</span>
                      <div class="survey-ctrl">
                        <a-select v-model:value="surveyForm.roadWidthType" placeholder="请选择" style="flex: 1" :disabled="isViewMode">
                          <a-select-option v-for="item in roadWidthTypeOptions" :key="item.value" :value="item.value">{{ item.label }}</a-select-option>
                        </a-select>
                        <a-input
                          v-if="surveyForm.roadWidthType === '其他'"
                          v-model:value="surveyForm.otherWidthDesc"
                          placeholder="其他类型"
                          style="width: 110px"
                          :disabled="isViewMode"
                        />
                      </div>
                    </div>
                    <div class="pair-item">
                      <span class="survey-label">路面宽度</span>
                      <div class="survey-ctrl">
                        <a-input-number v-if="surveyForm.roadWidthType === '一幅路' || surveyForm.roadWidthType === '三幅路'" v-model:value="surveyForm.roadWidthTotal" :min="0" style="width: 118px" :disabled="isViewMode">
                          <template #addonAfter>m</template>
                        </a-input-number>
                        <span v-else-if="surveyForm.roadWidthType === '两幅路' || surveyForm.roadWidthType === '四幅路'">
                          <span class="survey-unit">左侧</span>
                          <a-input-number v-model:value="surveyForm.roadWidthLeft" :min="0" style="width: 106px" :disabled="isViewMode">
                            <template #addonAfter>m</template>
                          </a-input-number>
                          <span class="survey-unit">右侧</span>
                          <a-input-number v-model:value="surveyForm.roadWidthRight" :min="0" style="width: 106px" :disabled="isViewMode">
                            <template #addonAfter>m</template>
                          </a-input-number>
                        </span>
                        <span v-else class="survey-unit">请先选择路幅形式</span>
                      </div>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">最窄机动车道宽度</span>
                    <div class="survey-ctrl lane-groups">
                      <span class="lane-group">
                        <a-radio-group v-model:value="surveyForm.minMotorLaneWidth" :disabled="isViewMode">
                          <a-radio value="3.75">3.75m</a-radio>
                          <a-radio value="3.5">3.5m</a-radio>
                          <a-radio value="3.25">3.25m</a-radio>
                        </a-radio-group>
                      </span>
                      <span class="lane-group">
                        <a-radio-group v-model:value="surveyForm.minMotorLaneExotic" :disabled="isViewMode">
                          <a-radio value="机非混行">
                            机非混行
                            <a-input-number
                              v-if="surveyForm.minMotorLaneExotic === '机非混行'"
                              v-model:value="surveyForm.minMotorLaneWidthDesc"
                              :min="0"
                              :precision="2"
                              style="width: 96px; margin-left: 4px"
                              :disabled="isViewMode"
                              @click.stop
                            >
                              <template #addonAfter>m</template>
                            </a-input-number>
                          </a-radio>
                          <a-radio value="其他">
                            其他
                            <a-input-number
                              v-if="surveyForm.minMotorLaneExotic === '其他'"
                              v-model:value="surveyForm.minMotorLaneWidthDesc"
                              :min="0"
                              :precision="2"
                              style="width: 96px; margin-left: 4px"
                              :disabled="isViewMode"
                              @click.stop
                            >
                              <template #addonAfter>m</template>
                            </a-input-number>
                          </a-radio>
                        </a-radio-group>
                      </span>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">机动车道数</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.motorDirection" :disabled="isViewMode">
                        <a-radio value="单向行驶">单向行驶</a-radio>
                        <a-radio value="双向行驶">双向行驶</a-radio>
                      </a-radio-group>
                      <span class="survey-inline">
                        <span class="survey-unit">车道数</span>
                        <a-select v-model:value="surveyForm.motorLaneCount" placeholder="—" style="width: 72px" :disabled="isViewMode">
                          <a-select-option v-for="n in 8" :key="n" :value="n">{{ n }}</a-select-option>
                        </a-select>
                        <span class="survey-unit">车道</span>
                      </span>
                    </div>
                  </div>
                  <div class="survey-cell wide pair-cell">
                    <div class="pair-item">
                      <span class="survey-label">最窄非机动车道宽度</span>
                      <div class="survey-ctrl">
                        <a-input-number v-model:value="surveyForm.minNonMotorLaneWidth" :min="0" style="width: 120px" :disabled="isViewMode">
                          <template #addonAfter>m</template>
                        </a-input-number>
                      </div>
                    </div>
                    <div class="pair-item">
                      <span class="survey-label">最窄人行道宽度</span>
                      <div class="survey-ctrl">
                        <a-input-number v-model:value="surveyForm.minSidewalkWidth" :min="0" style="width: 120px" :disabled="isViewMode">
                          <template #addonAfter>m</template>
                        </a-input-number>
                      </div>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">红线宽度</span>
                    <div class="survey-ctrl">
                      <span class="survey-inline">
                        <a-input-number v-model:value="surveyForm.redLineFrom" :min="0" style="width: 98px" :disabled="isViewMode">
                          <template #addonAfter>m</template>
                        </a-input-number>
                        <span class="survey-unit">至</span>
                        <a-input-number v-model:value="surveyForm.redLineTo" :min="0" style="width: 98px" :disabled="isViewMode">
                          <template #addonAfter>m</template>
                        </a-input-number>
                      </span>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">设计速度</span>
                    <div class="survey-ctrl">
                      <a-input v-model:value="roadCardForm.designSpeed" placeholder="道路资料卡内填写" style="width: 190px" disabled>
                        <template #addonAfter>km/h</template>
                      </a-input>
                    </div>
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label">建设单位</span>
                    <a-input v-model:value="surveyForm.buildUnit" placeholder="请输入建设单位" class="survey-ctrl" :disabled="isViewMode" />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">设计单位</span>
                    <a-input v-model:value="roadCardForm.designUnit" placeholder="道路资料卡内填写" class="survey-ctrl" disabled />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">管理单位</span>
                    <a-input v-model:value="addForm.facilityManageUnit" placeholder="基础信息内填写" class="survey-ctrl" disabled />
                  </div>
                  <div class="survey-cell">
                    <span class="survey-label grey">养护单位</span>
                    <a-input v-model:value="addForm.facilityMaintainUnit" placeholder="基础信息内填写" class="survey-ctrl" disabled />
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">设计阶段项目场地抗震设防烈度</span>
                    <div class="survey-ctrl">
                      <a-input-number v-model:value="surveyForm.designSeismicIntensity" :min="0" :max="12" style="width: 90px" :disabled="isViewMode">
                        <template #addonAfter>度</template>
                      </a-input-number>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">区域地质构造及不良地质简述</span>
                    <div class="survey-ctrl">
                      <a-checkbox-group v-model:value="surveyForm.geologicalHazards" :disabled="isViewMode" class="geo-grid">
                        <a-checkbox v-for="item in geologicalOptions" :key="item" :value="item">{{ item }}</a-checkbox>
                      </a-checkbox-group>
                    </div>
                  </div>
                  <div class="survey-cell wide">
                    <span class="survey-label">最近一次大中修或改扩建时间</span>
                    <div class="survey-ctrl">
                      <a-radio-group v-model:value="surveyForm.lastRepairType" :disabled="isViewMode">
                        <a-radio value="无">无</a-radio>
                        <a-radio value="大修">大修</a-radio>
                        <a-radio value="中修">中修</a-radio>
                        <a-radio value="改扩建">改扩建</a-radio>
                      </a-radio-group>
                      <span v-if="surveyForm.lastRepairType === '大修' || surveyForm.lastRepairType === '中修' || surveyForm.lastRepairType === '改扩建'" class="survey-inline">
                        <a-date-picker v-model:value="surveyForm.lastRepairYear" picker="year" value-format="YYYY" placeholder="年份" style="width: 132px" :disabled="isViewMode">
                          <template #suffixIcon><span class="survey-unit" style="margin-right: 18px">年</span></template>
                        </a-date-picker>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 表头（置于表单最下方）：调查日期 / 调查人 -->
              <a-form layout="inline" class="survey-head" :disabled="isViewMode">
                <a-form-item label="调查日期：">
                  <a-date-picker
                    v-model:value="surveyForm.surveyDate"
                    value-format="YYYY-MM-DD"
                    style="width: 180px"
                  />
                </a-form-item>
                <a-form-item label="调查人：">
                  <a-input v-model:value="surveyForm.surveyor" placeholder="请输入调查人" style="width: 180px" />
                </a-form-item>
              </a-form>
            </div>
          </a-tab-pane>

          <!-- 检测整改记录 Tab（仅查看模式） -->
          <a-tab-pane v-if="isViewMode" key="inspect" tab="检测整改记录">
            <div class="road-inspect-form">
              <a-table
                :columns="roadInspectColumns"
                :data-source="(currentViewRecord?.detectRecords || []) as any[]"
                :pagination="false"
                row-key="id"
                size="middle"
                bordered
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'evalGrade'">
                    <a-tag :color="record.evalGrade === 'D' ? 'red' : 'green'">{{ record.evalGrade }}</a-tag>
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
          <template v-if="isViewMode">
            <a-button @click="handleCancel">关 闭</a-button>
          </template>
          <template v-else>
            <a-button type="primary" @click="handleSaveDraft">暂存草稿</a-button>
            <a-button type="primary" @click="handleSubmit">提 交</a-button>
            <a-button @click="handleResetForm">重 置</a-button>
            <a-button @click="handleCancel">关 闭</a-button>
          </template>
        </div>
      </div>
    </a-modal>

    <!-- 检测整改记录-检测详情弹窗（未匹配到检测管理评价记录时降级展示） -->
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
          <div class="inspect-detail-item"><span>检测类型</span><b>{{ inspectDetailRecord.type || '—' }}</b></div>
          <div class="inspect-detail-item"><span>整改类型</span><b>{{ inspectDetailRecord.rectType || '—' }}</b></div>
          <div class="inspect-detail-item"><span>评价等级</span><b>{{ inspectDetailRecord.evalGrade || '—' }}</b></div>
          <div class="inspect-detail-item"><span>整改销号结果</span><b>{{ inspectDetailRecord.result || '未销号' }}</b></div>
          <div class="inspect-detail-item"><span>检测报告</span><b>
            <a-tag v-if="inspectDetailRecord.report" color="blue" class="report-preview-tag" @click="openReportPdf(inspectDetailRecord.report)">{{ inspectDetailRecord.report }}</a-tag>
            <template v-else>—</template>
          </b></div>
        </div>
      </div>
    </a-modal>

    <!-- 检测整改记录-检测评价详情弹窗（与检测管理共用同一弹窗组件，查看态） -->
    <RoadEvalFormModal
      v-model:open="inspectEvalVisible"
      mode="view"
      :item="inspectEvalItem"
    />

    <!-- 道路地图弹窗 -->
    <a-modal
      v-model:open="roadMapVisible"
      title="道路地图"
      :footer="null"
      width="800px"
    >
      <div class="road-map-placeholder">
        地图加载中...
      </div>
    </a-modal>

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
          { title: '道路名称', dataIndex: 'name', width: 200, ellipsis: true },
          { title: '归属地区', dataIndex: 'region', width: 180, ellipsis: true },
          { title: '失败原因', dataIndex: 'reason' },
        ]"
      />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, h, watch, toRaw } from 'vue'
import { useRoute } from 'vue-router'
import { message, Modal, Input, InputNumber, Select, DatePicker } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import * as XLSX from 'xlsx'
import UnknownDatePicker from '@/components/UnknownDatePicker.vue'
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
  UpOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons-vue'
import type { RoadItem, RoadSearchParams } from '@/types/road'
import { roadInspectionEvalList } from '@/utils/mockInspectionData'
import type { RoadInspectionEvalItem } from '@/utils/mockInspectionData'
import RoadEvalFormModal from '@/components/inspection/RoadEvalFormModal.vue'
import {
  getRoadList,
  roadLevelOptions,
  regionOptions,
  evalLevelOptions,
  publishStatusOptions,
  isOverdueOptions,
  dataCompleteOptions,
  statusOptions,
} from '@/utils/mockRoadData'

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
const expandSearch = ref(false)

function toggleExpand() {
  expandSearch.value = !expandSearch.value
}

// 搜索表单
const searchForm = reactive<RoadSearchParams>({
  region: undefined,
  name: undefined,
  level: undefined,
  evalLevel: undefined,
  status: '在用',
  dataComplete: undefined,
  publishStatus: undefined,
  isOverdue: undefined,
  page: 1,
  pageSize: 10,
})

// 表格数据
const tableData = ref<RoadItem[]>([])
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
  const completeCount = tableData.value.filter((item) => item.dataComplete).length
  return pagination.total - completeCount
})

// 弹窗相关
const addModalVisible = ref(false)
const modalMode = ref<'add' | 'edit' | 'view'>('add')
const isViewMode = computed(() => modalMode.value === 'view')
const modalTitle = computed(() => {
  const titles = { add: '新增道路', edit: '编辑道路', view: '查看道路' }
  return titles[modalMode.value]
})
const activeTab = ref('basic')
const currentEditId = ref<string | null>(null)
// 当前查看的记录（用于查看模式展示检测整改记录等）
const currentViewRecord = ref<RoadItem | null>(null)

// 道路地图弹窗
const roadMapVisible = ref(false)

// 新增表单
const addForm = reactive({
  key: '',
  region: undefined as string | undefined,
  name: '',
  level: undefined as string | undefined,
  roadLocation: '',
  buildTime: undefined as string | undefined,
  // 基础信息（对齐线上）
  detectionPeriodValue: undefined as number | undefined,
  detectionPeriodUnit: '年' as string,
  roadLength: undefined as number | undefined,
  roadArea: undefined as number | undefined,
  maintainLevel: undefined as string | undefined,
  isImportantSection: false as boolean,
  hasMonitorDevice: false,
  hasMonitorFacility: false,
  evalLevel: undefined as string | undefined,
  evalYear: undefined as number | undefined,
  dataComplete: false,
  publishStatus: undefined as string | undefined,
  // 三级责任体系 - 行业主管单位
  industryUnit: '',
  industryPerson: '',
  industryContact: '',
  // 三级责任体系 - 设施管理单位
  facilityManageUnit: '',
  facilityManagePerson: '',
  facilityManageContact: '',
  // 三级责任体系 - 设施养护单位
  facilityMaintainUnit: '',
  facilityMaintainPerson: '',
  facilityMaintainContact: '',
  // 三级责任体系 - 公安交警联动单位
  policeUnit: '',
  policeContact: '',
  policeContactPhone: '',
})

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
      title: '道路名称',
      dataIndex: 'name',
      key: 'name',
      width: 300,
    },
    {
      title: '道路等级',
      dataIndex: 'level',
      key: 'level',
      width: 100,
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

// ==================== 道路资料卡 ====================

// 道路资料卡表单数据
const roadCardForm = reactive({
  // 制表单位
  tabUnit: '',
  // 一般资料
  roadName: '',
  roadCode: '',
  roadDirection: '',
  startPoint: '',
  endPoint: '',
  designUnit: '',
  constructionUnit: '',
  level: '',
  pavementLevel: '',
  designSpeed: '',
  roadWidthRange: '',
  roadLength: undefined as number | undefined,
  roadArea: undefined as number | undefined,
  aadt: '',
  trafficLevel: '',
  township: '',
  manageCategory: undefined as string | undefined,
  manageUnit: '',
  maintainUnit: '',
  buildDate: undefined as any,
  // 车行道
  pavementType: '',
  pavementThickness: undefined as number | undefined,
  baseType: '',
  baseThickness: undefined as number | undefined,
  laneCount: undefined as number | undefined,
  trafficDirection: '',
  motorLaneWidthRange: '',
  leftNonMotorWidthRange: '',
  rightNonMotorWidthRange: '',
  motorLaneArea: undefined as number | undefined,
  hasBusLane: undefined as string | undefined,
  curbType: '',
  curbLength: undefined as number | undefined,
  flatCurbType: '',
  flatCurbLength: undefined as number | undefined,
  // 人行道-左侧
  leftSidewalkPavementType: '',
  leftSidewalkLength: undefined as number | undefined,
  leftSidewalkWidthRange: '',
  leftSidewalkStraightArea: undefined as number | undefined,
  leftSidewalkIntersectionArea: undefined as number | undefined,
  leftSidewalkBlindRoadLength: undefined as number | undefined,
  leftSidewalkAccessibleArea: undefined as number | undefined,
  leftSidewalkGreenArea: undefined as number | undefined,
  leftSidewalkCurbType: '',
  leftSidewalkFlatCurbType: '',
  // 人行道-右侧
  rightSidewalkPavementType: '',
  rightSidewalkLength: undefined as number | undefined,
  rightSidewalkWidthRange: '',
  rightSidewalkStraightArea: undefined as number | undefined,
  rightSidewalkIntersectionArea: undefined as number | undefined,
  rightSidewalkBlindRoadLength: undefined as number | undefined,
  rightSidewalkAccessibleArea: undefined as number | undefined,
  rightSidewalkGreenArea: undefined as number | undefined,
  rightSidewalkCurbType: '',
  rightSidewalkFlatCurbType: '',
  // 分隔带-左侧
  leftDividerGuardrailLength: undefined as number | undefined,
  leftDividerGuardrailHeight: undefined as number | undefined,
  leftDividerGuardrailType: '',
  leftDividerLength: undefined as number | undefined,
  leftDividerWidthRange: '',
  leftDividerArea: undefined as number | undefined,
  leftDividerType: '',
  // 分隔带-中央
  centerDividerGuardrailHeight: undefined as number | undefined,
  centerDividerGuardrailType: '',
  centerDividerLength: undefined as number | undefined,
  centerDividerWidthRange: '',
  centerDividerArea: undefined as number | undefined,
  centerDividerType: '',
  // 分隔带-右侧
  rightDividerGuardrailLength: undefined as number | undefined,
  rightDividerGuardrailHeight: undefined as number | undefined,
  rightDividerGuardrailType: '',
  rightDividerLength: undefined as number | undefined,
  rightDividerWidthRange: '',
  rightDividerArea: undefined as number | undefined,
  rightDividerType: '',
  // 附属设施
  inspectionWellCount: undefined as number | undefined,
  rainwaterCount: undefined as number | undefined,
  roadSignCount: undefined as number | undefined,
  signBoardCount: undefined as number | undefined,
  treePoolArea: undefined as number | undefined,
  otherFacility: '',
  // 道路概况
  roadOverview: '',
  // 制表信息
  approve: '',
  review: '',
  draw: '',
  tabDate: undefined as any,
})

// ==================== 承灾体普查表（市政道路普查信息采集表） ====================

// 路幅形式选项
const roadWidthTypeOptions = [
  { label: '四幅路', value: '四幅路' },
  { label: '三幅路', value: '三幅路' },
  { label: '两幅路', value: '两幅路' },
  { label: '一幅路', value: '一幅路' },
  { label: '其他', value: '其他' },
]

// 设计阶段抗震设防烈度选项（已改输入框，选项保留以防旧数据回显异常，不再使用）

// 区域地质构造及不良地质选项
const geologicalOptions = [
  '滑坡地段路基', '崩塌地段路基', '岩堆地段路基', '泥石流地段路基',
  '岩溶地区路基', '软土地区路基', '膨胀土地区路基', '红黏土与高液限土地区路基',
  '盐渍土地区路基', '多年冻土地区路基', '风沙地区路基', '雪害地段路基',
  '涎流冰地段路基', '采空区路基', '滨海路基', '水库地段路基',
  '季节性冻土地区路基', '黄土地区路基', '无',
]

// 普查表单数据（系统已有字段直接绑定基础信息/资料卡，其余为填报项）
const surveyForm = reactive({
  // 表头
  surveyDate: undefined as string | undefined,
  surveyor: '' as string,
  // 一、道路设施信息
  segmentCount: undefined as number | undefined,
  elevatedHas: false,
  interchangeHas: false,
  interchangeCount: undefined as number | undefined,
  intersectionHas: false,
  intersectionCount: undefined as number | undefined,
  highFillHas: false,
  highFillCount: undefined as number | undefined,
  highCutHas: false,
  highCutCount: undefined as number | undefined,
  highWallHas: false,
  highWallCount: undefined as number | undefined,
  alongBridgeHas: false,
  alongBridgeCount: undefined as number | undefined,
  alongBridgeLength: undefined as number | undefined,
  alongTunnelHas: false,
  alongTunnelCount: undefined as number | undefined,
  alongTunnelLength: undefined as number | undefined,
  currentSeismicIntensity: undefined as number | undefined,
  // 二、道路基本信息及安全信息
  buildUnit: '' as string,
  isSegmented: undefined as boolean | undefined,
  noMoreSegments: false as boolean,
  segments: [] as { start: string; end: string }[],
  roadStart: '' as string,
  roadEnd: '' as string,
  investmentSource: undefined as string | undefined,
  surveyInvestment: undefined as number | undefined,
  isLifeline: undefined as boolean | undefined,
  openYear: undefined as string | undefined, // 通车日期（年份，普查表独立填报，不与基础信息建造年月联动）
  otherLevelDesc: '' as string,
  roadWidthType: undefined as string | undefined,
  otherWidthDesc: '' as string,
  roadWidthTotal: undefined as number | undefined,
  roadWidthLeft: undefined as number | undefined,
  roadWidthRight: undefined as number | undefined,
  minMotorLaneWidth: undefined as string | undefined,
  minMotorLaneExotic: undefined as string | undefined,
  minMotorLaneWidthDesc: undefined as number | undefined,
  motorDirection: undefined as string | undefined,
  motorLaneCount: undefined as number | undefined,
  minNonMotorLaneWidth: undefined as number | undefined,
  minSidewalkWidth: undefined as number | undefined,
  redLineFrom: undefined as number | undefined,
  redLineTo: undefined as number | undefined,
  designSeismicIntensity: undefined as number | undefined,
  geologicalHazards: [] as string[],
  lastRepairType: undefined as string | undefined,
  lastRepairYear: undefined as string | undefined,
})

// 桥接：道路总长 公里 <-> 米（基础信息 roadLength 为米）
const roadLengthKm = computed({
  get: () => (addForm.roadLength != null ? +(addForm.roadLength / 1000).toFixed(3) : undefined),
  set: (v) => { addForm.roadLength = v == null ? undefined : +(v * 1000).toFixed(1) },
})

// 最窄机动车道宽度：两组独立单选（标准宽度组与机非混行/其他组互不干扰，各自组内单选）

// 分段数量：软件自动生成分段列表长度（未分段时为0）
const segmentCountAuto = computed(() => (surveyForm.isSegmented ? surveyForm.segments.length : 0))
watch(segmentCountAuto, (v) => {
  surveyForm.segmentCount = v
})

// 分段列表操作
function addSegment() {
  if (surveyForm.noMoreSegments) return
  surveyForm.segments.push({ start: '', end: '' })
}
function removeSegment(idx: number) {
  surveyForm.segments.splice(idx, 1)
}

// 重置普查表单
function resetSurveyForm() {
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
  surveyForm.noMoreSegments = false
  // 是否分段 / 是否为城市救灾生命线 默认选中"否"
  surveyForm.isSegmented = false
  surveyForm.isLifeline = false
  // 最窄机动车道宽度 / 行驶方向 / 最近一次大中修 默认选中
  surveyForm.minMotorLaneWidth = '3.75'
  surveyForm.minMotorLaneExotic = '机非混行'
  surveyForm.motorDirection = '单向行驶'
  surveyForm.lastRepairType = '无'
  // 有/无字段默认选中"无"
  ;['elevatedHas', 'interchangeHas', 'intersectionHas', 'highFillHas', 'highCutHas', 'highWallHas', 'alongBridgeHas', 'alongTunnelHas'].forEach((k) => {
    (surveyForm as any)[k] = false
  })
}

// 回填普查表单
function fillSurveyForm(record: RoadItem) {
  resetSurveyForm()
  const d = (record as any).surveyData
  if (!d) return
  surveyForm.surveyDate = d.surveyDate
  surveyForm.surveyor = d.surveyor || ''
  surveyForm.segmentCount = d.segmentCount
  surveyForm.elevatedHas = d.elevatedHas
  surveyForm.interchangeHas = d.interchangeHas
  surveyForm.interchangeCount = d.interchangeCount
  surveyForm.intersectionHas = d.intersectionHas
  surveyForm.intersectionCount = d.intersectionCount
  surveyForm.highFillHas = d.highFillHas
  surveyForm.highFillCount = d.highFillCount
  surveyForm.highCutHas = d.highCutHas
  surveyForm.highCutCount = d.highCutCount
  surveyForm.highWallHas = d.highWallHas
  surveyForm.highWallCount = d.highWallCount
  surveyForm.alongBridgeHas = d.alongBridgeHas
  surveyForm.alongBridgeCount = d.alongBridgeCount
  surveyForm.alongBridgeLength = d.alongBridgeLength
  surveyForm.alongTunnelHas = d.alongTunnelHas
  surveyForm.alongTunnelCount = d.alongTunnelCount
  surveyForm.alongTunnelLength = d.alongTunnelLength
  surveyForm.currentSeismicIntensity = d.currentSeismicIntensity
  surveyForm.buildUnit = d.buildUnit || ''
  surveyForm.isSegmented = d.isSegmented ?? false
  surveyForm.noMoreSegments = !!d.noMoreSegments
  surveyForm.segments = Array.isArray(d.segments) ? d.segments.map((x: any) => ({ ...x })) : []
  surveyForm.roadStart = d.roadStart || ''
  surveyForm.roadEnd = d.roadEnd || ''
  surveyForm.investmentSource = d.investmentSource
  surveyForm.surveyInvestment = d.surveyInvestment
  surveyForm.isLifeline = d.isLifeline ?? false
  surveyForm.openYear = d.openYear
  surveyForm.otherLevelDesc = d.otherLevelDesc || ''
  surveyForm.roadWidthType = d.roadWidthType
  surveyForm.otherWidthDesc = d.otherWidthDesc || ''
  surveyForm.roadWidthTotal = d.roadWidthTotal
  surveyForm.roadWidthLeft = d.roadWidthLeft
  surveyForm.roadWidthRight = d.roadWidthRight
  surveyForm.minMotorLaneWidth = d.minMotorLaneWidth
  // 旧数据兼容：机非混行/其他迁移到独立分组字段
  const oldExotic = d.minMotorLaneExotic || ((d.minMotorLaneWidth === '机非混行' || d.minMotorLaneWidth === '其他') ? d.minMotorLaneWidth : undefined)
  if (oldExotic && d.minMotorLaneWidth === oldExotic) {
    // 旧数据迁移场景：特殊组取迁移值，标准组保持空
    surveyForm.minMotorLaneExotic = oldExotic
    surveyForm.minMotorLaneWidth = undefined
  } else {
    // 无值时默认选中（与新增一致）
    surveyForm.minMotorLaneWidth = d.minMotorLaneWidth ?? '3.75'
    surveyForm.minMotorLaneExotic = oldExotic ?? '机非混行'
  }
  surveyForm.minMotorLaneWidthDesc = d.minMotorLaneWidthDesc == null ? undefined : (typeof d.minMotorLaneWidthDesc === 'number' ? d.minMotorLaneWidthDesc : +d.minMotorLaneWidthDesc)
  surveyForm.motorDirection = d.motorDirection ?? '单向行驶'
  surveyForm.motorLaneCount = d.motorLaneCount
  surveyForm.minNonMotorLaneWidth = d.minNonMotorLaneWidth
  surveyForm.minSidewalkWidth = d.minSidewalkWidth
  surveyForm.redLineFrom = d.redLineFrom
  surveyForm.redLineTo = d.redLineTo
  surveyForm.designSeismicIntensity = d.designSeismicIntensity == null ? undefined : (typeof d.designSeismicIntensity === 'number' ? d.designSeismicIntensity : parseFloat(String(d.designSeismicIntensity).replace(/[^0-9.]/g, '')) || undefined)
  surveyForm.geologicalHazards = Array.isArray(d.geologicalHazards) ? [...d.geologicalHazards] : []
  surveyForm.lastRepairType = d.lastRepairType ?? '无'
  surveyForm.lastRepairYear = d.lastRepairYear
}

// 导出普查表单数据（提交时使用；分段数量按分段列表自动生成）
function surveyDataPayload() {
  surveyForm.segmentCount = surveyForm.isSegmented ? surveyForm.segments.length : 0
  return JSON.parse(JSON.stringify(toRaw(surveyForm)))
}

// 卡片行接口
interface CardRow {
  l1: string
  v1: string
  t1: string
  l2?: string
  v2?: string
  t2?: string
  l3?: string
  v3?: string
  t3?: string
}

// 管理分类选项
const manageCategoryOptions = [
  { label: '一类', value: '一类' },
  { label: '二类', value: '二类' },
  { label: '三类', value: '三类' },
  { label: '四类', value: '四类' },
]

// 有无选项
const yesNoOptions = [
  { label: '是', value: '是' },
  { label: '否', value: '否' },
]

// 获取下拉选项
function getCardSelectOptions(fieldKey: string): any[] {
  const optionsMap: Record<string, any[]> = {
    level: roadLevelOptions,
    manageCategory: manageCategoryOptions,
    hasBusLane: yesNoOptions,
  }
  return optionsMap[fieldKey] || []
}

// 卡片表格自定义渲染
function cardCustomRender({ record, column }: { record: any; column: any }) {
  const colKey = column.key as string
  // 标签列
  if (colKey.startsWith('l')) {
    return record[colKey] || ''
  }
  // 值列
  const num = colKey.slice(1)
  const type = record['t' + num] || 'input'
  const fieldKey = record[colKey]
  if (!fieldKey) return ''

  const disabled = isViewMode.value

  if (type === 'input') {
    return h(Input, {
      value: (roadCardForm as any)[fieldKey],
      'onUpdate:value': (v: string) => { (roadCardForm as any)[fieldKey] = v },
      disabled,
      size: 'small',
    } as any)
  }
  if (type === 'disabled') {
    return h(Input, {
      value: (roadCardForm as any)[fieldKey],
      disabled: true,
      size: 'small',
    } as any)
  }
  if (type === 'select') {
    return h(Select, {
      value: (roadCardForm as any)[fieldKey],
      'onUpdate:value': (v: string) => { (roadCardForm as any)[fieldKey] = v },
      disabled,
      size: 'small',
      style: 'width: 100%',
      options: getCardSelectOptions(fieldKey),
    } as any)
  }
  if (type === 'disabled-select') {
    return h(Select, {
      value: (roadCardForm as any)[fieldKey],
      disabled: true,
      size: 'small',
      style: 'width: 100%',
      options: getCardSelectOptions(fieldKey),
    } as any)
  }
  if (type === 'number') {
    return h(InputNumber, {
      value: (roadCardForm as any)[fieldKey],
      'onUpdate:value': (v: number | null) => { (roadCardForm as any)[fieldKey] = v },
      disabled,
      size: 'small',
      style: 'width: 100%',
    } as any)
  }
  if (type === 'date') {
    return h(DatePicker, {
      value: (roadCardForm as any)[fieldKey],
      'onUpdate:value': (v: any) => { (roadCardForm as any)[fieldKey] = v },
      disabled,
      size: 'small',
      style: 'width: 100%',
    } as any)
  }
  return h(Input, {
    value: (roadCardForm as any)[fieldKey],
    'onUpdate:value': (v: string) => { (roadCardForm as any)[fieldKey] = v },
    disabled,
    size: 'small',
  } as any)
}

// 卡片列定义（3列布局：6列 = 3对 label+input）
const cardColumns: any[] = [
  { title: '', dataIndex: 'l1', key: 'l1', width: '12%', customCell: () => ({ class: 'card-label-cell' }), customRender: cardCustomRender },
  { title: '', dataIndex: 'v1', key: 'v1', width: '21%', customRender: cardCustomRender },
  { title: '', dataIndex: 'l2', key: 'l2', width: '12%', customCell: () => ({ class: 'card-label-cell' }), customRender: cardCustomRender },
  { title: '', dataIndex: 'v2', key: 'v2', width: '21%', customRender: cardCustomRender },
  { title: '', dataIndex: 'l3', key: 'l3', width: '12%', customCell: () => ({ class: 'card-label-cell' }), customRender: cardCustomRender },
  { title: '', dataIndex: 'v3', key: 'v3', width: '22%', customRender: cardCustomRender },
]

// 一般资料数据行
const generalInfoRows: CardRow[] = [
  { l1: '道路名称', v1: 'roadName', t1: 'disabled', l2: '道路编号', v2: 'roadCode', t2: 'input', l3: '道路走向', v3: 'roadDirection', t3: 'input' },
  { l1: '起点', v1: 'startPoint', t1: 'input', l2: '终点', v2: 'endPoint', t2: 'input', l3: '设计单位', v3: 'designUnit', t3: 'input' },
  { l1: '施工单位', v1: 'constructionUnit', t1: 'input', l2: '道路等级', v2: 'level', t2: 'disabled-select', l3: '路面等级', v3: 'pavementLevel', t3: 'input' },
  { l1: '设计时速', v1: 'designSpeed', t1: 'input', l2: '路幅宽度/范围', v2: 'roadWidthRange', t2: 'input', l3: '道路长度(m)', v3: 'roadLength', t3: 'number' },
  { l1: '道路面积(m²)', v1: 'roadArea', t1: 'number', l2: 'AADT', v2: 'aadt', t2: 'input', l3: '交通量等级', v3: 'trafficLevel', t3: 'input' },
  { l1: '所属城区', v1: 'township', t1: 'input', l2: '管理分类', v2: 'manageCategory', t2: 'select', l3: '管理单位', v3: 'manageUnit', t3: 'input' },
  { l1: '养护单位', v1: 'maintainUnit', t1: 'input', l2: '建造年月', v2: 'buildDate', t2: 'date' },
]

// 车行道数据行
const drivingLaneRows: CardRow[] = [
  { l1: '路面类型', v1: 'pavementType', t1: 'input', l2: '路面厚度(cm)', v2: 'pavementThickness', t2: 'number', l3: '基层类型', v3: 'baseType', t3: 'input' },
  { l1: '基层厚度(cm)', v1: 'baseThickness', t1: 'number', l2: '车道数', v2: 'laneCount', t2: 'number', l3: '通行方向', v3: 'trafficDirection', t3: 'input' },
  { l1: '机动车道宽度范围', v1: 'motorLaneWidthRange', t1: 'input', l2: '左侧非机动车道宽度范围', v2: 'leftNonMotorWidthRange', t2: 'input', l3: '右侧非机动车道宽度范围', v3: 'rightNonMotorWidthRange', t3: 'input' },
  { l1: '车行道面积(m²)', v1: 'motorLaneArea', t1: 'number', l2: '有无公交专用道', v2: 'hasBusLane', t2: 'select', l3: '侧石类型', v3: 'curbType', t3: 'input' },
  { l1: '侧石长度(cm)', v1: 'curbLength', t1: 'number', l2: '平石类型', v2: 'flatCurbType', t2: 'input', l3: '平石长度(cm)', v3: 'flatCurbLength', t3: 'number' },
]

// 人行道-左侧数据行
const leftSidewalkRows: CardRow[] = [
  { l1: '铺面类型', v1: 'leftSidewalkPavementType', t1: 'input', l2: '长度(m)', v2: 'leftSidewalkLength', t2: 'number', l3: '宽度范围', v3: 'leftSidewalkWidthRange', t3: 'input' },
  { l1: '直线面积(m²)', v1: 'leftSidewalkStraightArea', t1: 'number', l2: '交叉口面积(m²)', v2: 'leftSidewalkIntersectionArea', t2: 'number', l3: '盲道长度(m)', v3: 'leftSidewalkBlindRoadLength', t3: 'number' },
  { l1: '无障碍通道面积(m²)', v1: 'leftSidewalkAccessibleArea', t1: 'number', l2: '绿化带面积(m²)', v2: 'leftSidewalkGreenArea', t2: 'number', l3: '侧石类型', v3: 'leftSidewalkCurbType', t3: 'input' },
  { l1: '平石类型', v1: 'leftSidewalkFlatCurbType', t1: 'input' },
]

// 人行道-右侧数据行
const rightSidewalkRows: CardRow[] = [
  { l1: '铺面类型', v1: 'rightSidewalkPavementType', t1: 'input', l2: '长度(m)', v2: 'rightSidewalkLength', t2: 'number', l3: '宽度范围', v3: 'rightSidewalkWidthRange', t3: 'input' },
  { l1: '直线面积(m²)', v1: 'rightSidewalkStraightArea', t1: 'number', l2: '交叉口面积(m²)', v2: 'rightSidewalkIntersectionArea', t2: 'number', l3: '盲道长度(m)', v3: 'rightSidewalkBlindRoadLength', t3: 'number' },
  { l1: '无障碍通道面积(m²)', v1: 'rightSidewalkAccessibleArea', t1: 'number', l2: '绿化带面积(m²)', v2: 'rightSidewalkGreenArea', t2: 'number', l3: '侧石类型', v3: 'rightSidewalkCurbType', t3: 'input' },
  { l1: '平石类型', v1: 'rightSidewalkFlatCurbType', t1: 'input' },
]

// 分隔带-左侧数据行
const leftDividerRows: CardRow[] = [
  { l1: '人行护栏长度(m)', v1: 'leftDividerGuardrailLength', t1: 'number', l2: '人行护栏高度(m)', v2: 'leftDividerGuardrailHeight', t2: 'number', l3: '人行护栏类型', v3: 'leftDividerGuardrailType', t3: 'input' },
  { l1: '长度(m)', v1: 'leftDividerLength', t1: 'number', l2: '宽度范围', v2: 'leftDividerWidthRange', t2: 'input', l3: '面积(m²)', v3: 'leftDividerArea', t3: 'number' },
  { l1: '类型', v1: 'leftDividerType', t1: 'input' },
]

// 分隔带-中央数据行
const centerDividerRows: CardRow[] = [
  { l1: '护栏高度(m)', v1: 'centerDividerGuardrailHeight', t1: 'number', l2: '护栏类型', v2: 'centerDividerGuardrailType', t2: 'input', l3: '长度(m)', v3: 'centerDividerLength', t3: 'number' },
  { l1: '宽度范围', v1: 'centerDividerWidthRange', t1: 'input', l2: '面积(m²)', v2: 'centerDividerArea', t2: 'number', l3: '类型', v3: 'centerDividerType', t3: 'input' },
]

// 分隔带-右侧数据行
const rightDividerRows: CardRow[] = [
  { l1: '人行护栏长度(m)', v1: 'rightDividerGuardrailLength', t1: 'number', l2: '人行护栏高度(m)', v2: 'rightDividerGuardrailHeight', t2: 'number', l3: '人行护栏类型', v3: 'rightDividerGuardrailType', t3: 'input' },
  { l1: '长度(m)', v1: 'rightDividerLength', t1: 'number', l2: '宽度范围', v2: 'rightDividerWidthRange', t2: 'input', l3: '面积(m²)', v3: 'rightDividerArea', t3: 'number' },
  { l1: '类型', v1: 'rightDividerType', t1: 'input' },
]

// 附属设施数据行
const facilityRows: CardRow[] = [
  { l1: '检查井数量(个)', v1: 'inspectionWellCount', t1: 'number', l2: '雨水口数量(个)', v2: 'rainwaterCount', t2: 'number', l3: '路名牌数量(个)', v3: 'roadSignCount', t3: 'number' },
  { l1: '标志牌数量(个)', v1: 'signBoardCount', t1: 'number', l2: '树池面积(m²)', v2: 'treePoolArea', t2: 'number', l3: '其他', v3: 'otherFacility', t3: 'input' },
]

// 同步基础信息到资料卡
watch(() => addForm.name, (v) => { roadCardForm.roadName = v || '' })
watch(() => addForm.level, (v) => { roadCardForm.level = v || '' })

// 重置资料卡表单
function resetRoadCardForm() {
  Object.keys(roadCardForm).forEach((key) => {
    const val = (roadCardForm as any)[key]
    if (typeof val === 'string') {
      (roadCardForm as any)[key] = ''
    } else {
      (roadCardForm as any)[key] = undefined
    }
  })
}

// 加载数据
async function loadData() {
  loading.value = true
  try {
    const params: RoadSearchParams = {
      region: searchForm.region,
      name: searchForm.name,
      level: searchForm.level,
      evalLevel: searchForm.evalLevel,
      status: searchForm.status,
      dataComplete: searchForm.dataComplete,
      publishStatus: searchForm.publishStatus,
      isOverdue: searchForm.isOverdue,
      page: pagination.current,
      pageSize: pagination.pageSize,
    }

    const result = await getRoadList(params)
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
  searchForm.level = undefined
  searchForm.evalLevel = undefined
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

// 新增
function handleAdd() {
  modalMode.value = 'add'
  currentEditId.value = null
  resetForm()
  resetRoadCardForm()
  resetSurveyForm()
  activeTab.value = 'basic'
  addModalVisible.value = true
}

// 查看
function handleView(record: RoadItem) {
  modalMode.value = 'view'
  currentEditId.value = record.key
  currentViewRecord.value = record
  fillForm(record)
  activeTab.value = 'basic'
  addModalVisible.value = true
}

// 编辑
function handleEdit(record: RoadItem) {
  modalMode.value = 'edit'
  currentEditId.value = record.key
  currentViewRecord.value = record
  fillForm(record)
  activeTab.value = 'basic'
  addModalVisible.value = true
}

// 重置表单
function resetForm() {
  addForm.key = ''
  addForm.region = undefined
  addForm.name = ''
  addForm.level = undefined
  addForm.roadLocation = ''
  addForm.buildTime = undefined
  addForm.detectionPeriodValue = undefined
  addForm.detectionPeriodUnit = '年'
  addForm.roadLength = undefined
  addForm.roadArea = undefined
  addForm.maintainLevel = undefined
  addForm.isImportantSection = false
  addForm.hasMonitorDevice = false
  addForm.hasMonitorFacility = false
  addForm.evalLevel = undefined
  addForm.evalYear = undefined
  addForm.dataComplete = false
  addForm.publishStatus = undefined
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
}

// 暂存草稿
function handleSaveDraft() {
  message.info('暂存草稿功能开发中')
}

// 重置表单（按钮调用）
function handleResetForm() {
  resetForm()
  resetRoadCardForm()
  resetSurveyForm()
  message.success('已重置表单')
}

// 填充表单
function fillForm(record: RoadItem) {
  addForm.key = record.key
  addForm.region = record.region
  addForm.name = record.name
  addForm.level = record.level
  addForm.roadLocation = formatLocationText((record as any).roadLocation)
  addForm.buildTime = record.buildTime
  addForm.detectionPeriodValue = (record as any).detectionPeriodValue
  addForm.detectionPeriodUnit = (record as any).detectionPeriodUnit || '年'
  addForm.roadLength = (record as any).roadLength
  addForm.roadArea = (record as any).roadArea
  addForm.maintainLevel = (record as any).maintainLevel
  addForm.isImportantSection = (record as any).isImportantSection || false
  addForm.hasMonitorDevice = record.hasMonitorDevice
  addForm.hasMonitorFacility = record.hasMonitorFacility
  addForm.evalLevel = record.evalLevel
  addForm.evalYear = record.evalYear
  addForm.dataComplete = record.dataComplete
  addForm.publishStatus = record.publishStatus
  addForm.industryUnit = (record as any).industryUnit || ''
  addForm.industryPerson = (record as any).industryPerson || ''
  addForm.industryContact = (record as any).industryContact || ''
  addForm.facilityManageUnit = (record as any).facilityManageUnit || ''
  addForm.facilityManagePerson = (record as any).facilityManagePerson || ''
  addForm.facilityManageContact = (record as any).facilityManageContact || ''
  addForm.facilityMaintainUnit = (record as any).facilityMaintainUnit || ''
  addForm.facilityMaintainPerson = (record as any).facilityMaintainPerson || ''
  addForm.facilityMaintainContact = (record as any).facilityMaintainContact || ''
  addForm.policeUnit = (record as any).policeUnit || ''
  addForm.policeContact = (record as any).policeContact || ''
  addForm.policeContactPhone = (record as any).policeContactPhone || ''
  // 同步到资料卡
  roadCardForm.roadName = record.name
  roadCardForm.level = record.level
  // 回填承灾体普查表
  fillSurveyForm(record)
}

// 提交
async function handleSubmit() {
  if (!addForm.region || !addForm.name || !addForm.level) {
    message.warning('请填写所有必填字段')
    return
  }

  try {
    if (modalMode.value === 'add') {
      const newRecord: any = {
        key: `road_${Date.now()}`,
        region: addForm.region!,
        name: addForm.name,
        level: addForm.level!,
        roadLocation: addForm.roadLocation,
        buildTime: addForm.buildTime || '',
        detectionPeriodValue: addForm.detectionPeriodValue,
        detectionPeriodUnit: addForm.detectionPeriodUnit,
        roadLength: addForm.roadLength,
        roadArea: addForm.roadArea,
        maintainLevel: addForm.maintainLevel,
        isImportantSection: addForm.isImportantSection,
        hasMonitorDevice: addForm.hasMonitorDevice,
        hasMonitorFacility: addForm.hasMonitorFacility,
        evalLevel: addForm.evalLevel,
        evalYear: addForm.evalYear,
        dataComplete: addForm.dataComplete,
        publishStatus: addForm.publishStatus || '草稿',
        detectTime: new Date().toISOString().slice(0, 10),
        isOverdue: '未超期',
        status: '在用',
        industryUnit: addForm.industryUnit,
        industryPerson: addForm.industryPerson,
        industryContact: addForm.industryContact,
        facilityManageUnit: addForm.facilityManageUnit,
        facilityManagePerson: addForm.facilityManagePerson,
        facilityManageContact: addForm.facilityManageContact,
        facilityMaintainUnit: addForm.facilityMaintainUnit,
        facilityMaintainPerson: addForm.facilityMaintainPerson,
        facilityMaintainContact: addForm.facilityMaintainContact,
        policeUnit: addForm.policeUnit,
        policeContact: addForm.policeContact,
        policeContactPhone: addForm.policeContactPhone,
        surveyData: surveyDataPayload(),
      }
      tableData.value.unshift(newRecord)
      message.success('新增成功')
    } else if (modalMode.value === 'edit' && currentEditId.value) {
      const idx = tableData.value.findIndex((r) => r.key === currentEditId.value)
      if (idx !== -1) {
        tableData.value[idx] = {
          ...tableData.value[idx],
          region: addForm.region!,
          name: addForm.name,
          level: addForm.level!,
          roadLocation: addForm.roadLocation,
          buildTime: addForm.buildTime || '',
          detectionPeriodValue: addForm.detectionPeriodValue,
          detectionPeriodUnit: addForm.detectionPeriodUnit,
          roadLength: addForm.roadLength,
          roadArea: addForm.roadArea,
          maintainLevel: addForm.maintainLevel,
          isImportantSection: addForm.isImportantSection,
          hasMonitorDevice: addForm.hasMonitorDevice,
          hasMonitorFacility: addForm.hasMonitorFacility,
          evalLevel: addForm.evalLevel,
          evalYear: addForm.evalYear,
          dataComplete: addForm.dataComplete,
          publishStatus: addForm.publishStatus || '草稿',
          industryUnit: addForm.industryUnit,
          industryPerson: addForm.industryPerson,
          industryContact: addForm.industryContact,
          facilityManageUnit: addForm.facilityManageUnit,
          facilityManagePerson: addForm.facilityManagePerson,
          facilityManageContact: addForm.facilityManageContact,
          facilityMaintainUnit: addForm.facilityMaintainUnit,
          facilityMaintainPerson: addForm.facilityMaintainPerson,
          facilityMaintainContact: addForm.facilityMaintainContact,
          policeUnit: addForm.policeUnit,
          policeContact: addForm.policeContact,
          policeContactPhone: addForm.policeContactPhone,
          surveyData: surveyDataPayload(),
        } as any
      }
      message.success('保存成功')
    }

    addModalVisible.value = false
    loadData()
  } catch (error) {
    message.error('操作失败')
  }
}

// 检测整改记录表格列定义（对齐桥梁版：新增整改类型、检测报告列）
const roadInspectColumns: any[] = [
  { title: '检测名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '检测时间', dataIndex: 'checkTime', key: 'checkTime', width: 110 },
  { title: '检测类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '整改类型', dataIndex: 'rectType', key: 'rectType', width: 100 },
  { title: '评价等级', dataIndex: 'evalGrade', key: 'evalGrade', width: 90 },
  { title: '检测报告', dataIndex: 'report', key: 'report', width: 160 },
  { title: '整改销号结果', dataIndex: 'result', key: 'result', width: 120 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
]

// ==================== 检测整改记录（查看模式）：检测详情 ====================
// 匹配到检测管理评价记录时，直接弹出与检测管理同款的查看弹窗（共享组件）；无匹配时降级本地基本信息弹窗
const inspectDetailVisible = ref(false)
const inspectDetailRecord = ref<any>(null)
const inspectEvalVisible = ref(false)
const inspectEvalItem = ref<RoadInspectionEvalItem | null>(null)
// 按道路名称+检测记录匹配检测管理评价：优先检测报告同文件，其次检测时间最近
function matchInspectEval(record: any) {
  const roadName = currentViewRecord.value?.name?.trim()
  if (!roadName) return undefined
  const cands = roadInspectionEvalList.filter(
    (i) => i.roadName === roadName || i.name?.includes(roadName) || i.roadName.includes(roadName)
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

// 取消
function handleCancel() {
  addModalVisible.value = false
  resetForm()
}

// 导出
function handleExport() {
  message.success('导出成功')
}

// 批量导入
function handleBatchImport() {
  message.info('批量导入功能开发中')
}

// 模版下载
function handleTemplateDownload() {
  message.success('模版下载成功')
}

// ==================== 灾普数据导入 ====================

const SURVEY_TEMPLATE_NAME = '道路承灾体普查表导入模板.xlsx'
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

// 灾普数据导入：打开文件选择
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

// 年份列：数字 2015 或文本 "2015" 统一为 "2015"
const toYearStr = (v: unknown): string | undefined => {
  const n = toNum(v)
  if (n != null) return String(Math.round(n))
  return normCell(v) || undefined
}

const toStr = (v: unknown): string | undefined => normCell(v) || undefined
const toBool = (v: unknown, yes: string): boolean => normCell(v) === yes

// "浙江省/杭州市/余杭区/五常街道" -> "杭州市余杭区"（去省前缀与街道后缀，与系统内归属地区匹配）
function normalizeImportRegion(raw: string): string {
  let segs = raw.split('/').map((s) => s.trim()).filter(Boolean)
  if (segs[0] && (segs[0].endsWith('省') || /^[京津冀沪渝]/.test(segs[0]))) segs = segs.slice(1)
  segs = segs.filter((s) => !/(街道|镇|乡)$/.test(s))
  return segs.join('')
}

// "A 至 B；C 至 D" -> [{start,end},...]
function parseImportSegments(raw: string): { start: string; end: string }[] {
  return raw
    .split(/[；;]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((seg) => {
      const m = seg.split(/\s*至\s*/)
      return { start: (m[0] || '').trim(), end: (m[1] || '').trim() }
    })
    .filter((seg) => seg.start || seg.end)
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
    // 表头校验：行3 必填键 + 行4 首个普查字段
    if (
      rows.length < 2 ||
      normCell(rows[0]?.[1]) !== '*道路名称' ||
      normCell(rows[0]?.[2]) !== '*归属地区' ||
      !normCell(rows[1]?.[3]).includes('高架数量')
    ) {
      message.error('文件格式不符，请使用“灾普数据模板下载”的模板填写后导入')
      return
    }
    const dataRows = rows.slice(2) // 行5 起为数据行（首行为示例）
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
        fails.push({ row: excelRow, name, region: regionRaw, reason: '道路名称、归属地区为必填项' })
        continue
      }
      const region = normalizeImportRegion(regionRaw)
      const idx = tableData.value.findIndex(
        (it) => it.name === name && (it.region === region || it.region.includes(region) || region.includes(it.region)),
      )
      if (idx === -1) {
        fails.push({ row: excelRow, name, region: regionRaw, reason: '未找到匹配的道路档案，请核对道路名称与归属地区' })
        continue
      }
      const segments = parseImportSegments(normCell(r[22]))
      const isSegmented = toBool(r[21], '是')
      const surveyData = {
        surveyDate: normCell(r[45]),
        surveyor: toStr(r[46]) || '',
        segmentCount: isSegmented ? segments.length : 0,
        elevatedHas: toBool(r[3], '有'),
        interchangeHas: toBool(r[4], '有'),
        interchangeCount: toNum(r[5]),
        intersectionHas: toBool(r[6], '有'),
        intersectionCount: toNum(r[7]),
        highFillHas: toBool(r[8], '有'),
        highFillCount: toNum(r[9]),
        highCutHas: toBool(r[10], '有'),
        highCutCount: toNum(r[11]),
        highWallHas: toBool(r[12], '有'),
        highWallCount: toNum(r[13]),
        alongBridgeHas: toBool(r[14], '有'),
        alongBridgeCount: toNum(r[15]),
        alongBridgeLength: toNum(r[16]),
        alongTunnelHas: toBool(r[17], '有'),
        alongTunnelCount: toNum(r[18]),
        alongTunnelLength: toNum(r[19]),
        currentSeismicIntensity: toNum(r[20]),
        buildUnit: toStr(r[40]) || '',
        isSegmented,
        noMoreSegments: false,
        segments,
        surveyInvestment: toNum(r[23]),
        isLifeline: toBool(r[24], '是'),
        openYear: toYearStr(r[25]),
        roadWidthType: toStr(r[26]),
        otherWidthDesc: toStr(r[27]) || '',
        roadWidthTotal: toNum(r[28]),
        roadWidthLeft: toNum(r[29]),
        roadWidthRight: toNum(r[30]),
        minMotorLaneWidth: toStr(r[31]),
        minMotorLaneExotic: toStr(r[32]),
        minMotorLaneWidthDesc: toNum(r[33]),
        motorDirection: toStr(r[34]),
        motorLaneCount: toNum(r[35]),
        minNonMotorLaneWidth: toNum(r[36]),
        minSidewalkWidth: toNum(r[37]),
        redLineFrom: toNum(r[38]),
        redLineTo: toNum(r[39]),
        designSeismicIntensity: toNum(r[41]),
        geologicalHazards: normCell(r[42])
          .split(/[、,，]/)
          .map((s) => s.trim())
          .filter(Boolean),
        lastRepairType: toStr(r[43]),
        lastRepairYear: toYearStr(r[44]),
      }
      if ((tableData.value[idx] as any).surveyData) overwritten++
      ;(tableData.value[idx] as any).surveyData = surveyData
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

// 资料卡下载
function handleCardDownload() {
  message.success('资料卡下载成功')
}

// 道路地图
function handleRoadMap() {
  roadMapVisible.value = true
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
      message.success('批量删除成功')
      selectedRowKeys.value = []
      loadData()
    },
  })
}

// 删除
function handleDelete(record: RoadItem) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除道路 "${record.name}" 吗？`,
    okText: '确定',
    cancelText: '取消',
    okType: 'danger',
    onOk: async () => {
      message.success('删除成功')
      loadData()
    },
  })
}

// 日志
function handleLog(record: RoadItem) {
  message.info(`查看日志: ${record.name}`)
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

// 组件挂载时加载数据
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.road-info-page {
  .search-section {
    margin-bottom: 16px;
    padding: 16px;
    background: #fff;
    border-radius: 4px;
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

// 新增道路弹窗样式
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
}

.add-road-content {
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

.add-road-form {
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

// 承灾体普查表（样式对齐线上表单网格）
.survey-form {
  max-height: 520px;
  overflow-y: auto;
  padding: 12px 16px;

  .survey-head {
    margin: 16px 0 2px;

    :deep(.ant-form-item) {
      margin-bottom: 0;
      margin-right: 48px;
    }
  }

  .survey-section-title {
    font-size: 14px;
    font-weight: 600;
    color: rgba(0, 0, 0, 0.85);
    margin: 0 0 12px;
    padding-left: 10px;
    border-left: 3px solid #2a64ff;
  }

  // 分组标题与首个卡片间距与资料卡一致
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

  .survey-cell.segment-cell {
    align-items: flex-start;

    .survey-label {
      margin-top: 6px;
    }
  }

  .survey-label {
    flex: none;
    width: 104px;
    font-size: 14px;
    line-height: 20px;
    color: rgba(0, 0, 0, 0.65);

    &.required::before {
      content: '*';
      color: #ff4d4f;
      margin-right: 2px;
    }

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

  // 有/无 + 数量输入 单行排布（组内统一间距）
  .survey-ctrl .ant-radio-group.inline-group {
    display: inline-flex;
    align-items: center;
    flex-wrap: nowrap;
    white-space: nowrap;
    gap: 8px;

    .ant-radio-wrapper {
      margin-inline-end: 0;
    }

    .ant-input-number {
      margin: 0;
    }
  }

  .survey-unit {
    flex: none;
    font-size: 13px;
    color: rgba(0, 0, 0, 0.45);
  }

  .survey-inline {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex: none;
    white-space: nowrap;
  }

  // 是否分段 + 对应内容 同格纵排
  .survey-ctrl.segment-toggle {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;

    .segment-list {
      flex: none;
      width: 100%;
    }
  }

  .endpoint-pair {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;

    .endpoint-label {
      flex: none;
      font-size: 14px;
      color: rgba(0, 0, 0, 0.4);
    }
  }

  .survey-cell.wide .survey-label {
    width: 196px;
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
      width: 160px;
    }

    // 无分割线变体（路幅形式/路面宽度）
    &.plain .pair-item + .pair-item {
      border-left: none;
    }
  }

  .survey-cell.seg-cell {
    align-items: flex-start;

    .survey-label {
      width: 104px;
      margin-top: 5px;
    }
  }

  .segment-list {
    flex: 1;
    min-width: 0;
    background: #fafafa;
    border: 1px dashed #e5e7eb;
    border-radius: 4px;
    padding: 10px 12px;

    .segment-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;

      .segment-label {
        color: rgba(0, 0, 0, 0.65);
        white-space: nowrap;
      }

      .segment-arrow {
        color: rgba(0, 0, 0, 0.45);
      }
    }

    .segment-tools {
      display: flex;
      align-items: center;
      gap: 16px;
    }
  }

  // 最窄机动车道宽度：两组独立单选框，浅底圆角胶囊区分
  .survey-ctrl.lane-groups {
    gap: 12px;
  }

  .lane-group {
    display: inline-flex;
    align-items: center;
    padding: 3px 10px;
    background: #fafafa;
    border: 1px solid #f0f0f0;
    border-radius: 4px;

    :deep(.ant-radio-wrapper) {
      margin-inline-end: 0;
    }

    // 组内选项间距
    :deep(.ant-radio-wrapper + .ant-radio-wrapper) {
      margin-inline-start: 8px;
    }
  }

  // 区域地质选项：与标签同一行起步，4列对齐（长选项完整显示）
  .geo-grid {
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
}

// 道路资料卡表单
.road-card-form {
  max-height: 520px;
  overflow-y: auto;
  padding: 16px 0;

  .card-section {
    margin-bottom: 20px;

    .card-section-title {
      font-size: 14px;
      font-weight: 600;
      color: rgba(0, 0, 0, 0.85);
      margin-bottom: 12px;
      padding-left: 10px;
      border-left: 3px solid #2A64FF;
    }
  }

  // 卡片表格样式
  :deep(.card-label-cell) {
    background: #fafafa;
    text-align: right;
    font-weight: 500;
    color: rgba(0, 0, 0, 0.85);
    padding-right: 12px;
    white-space: nowrap;
  }

  :deep(.ant-table-small) {
    .ant-table-cell {
      padding: 4px 8px;
    }
  }

  :deep(.ant-input),
  :deep(.ant-input-number),
  :deep(.ant-select) {
    width: 100%;
  }
}

// 道路地图占位
.road-map-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 500px;
  background: #f0f0f0;
  font-size: 16px;
  color: #999;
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

// 检测报告标签（可点击预览）
.report-preview-tag {
  cursor: pointer;

  &:hover {
    opacity: 0.8;
  }
}

// 检测详情弹窗（检测整改记录-查看降级弹窗）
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
</style>
