<template>
  <div class="editor-edit-page">
    <!-- 顶部：返回 + 标题 + 操作 -->
    <div class="edit-head">
      <div class="head-left">
        <a-button @click="goBack"><ArrowLeftOutlined />返回</a-button>
        <span class="edit-title">{{ govTaskCtx ? '安全评估任务详情' : govRecordCtx ? '安全评估记录详情' : readOnly ? '安全评估管理详情' : '安全评估管理（编制）' }}</span>
      </div>
      <div v-if="!readOnly" class="head-actions">
        <!-- 演示专用一键填报/清除（勿开发为正式功能）：未完成时一键填满全部必填项；填报后常驻切换为清除，点击恢复未编制初始态 -->
        <a-button v-if="!compileDone" class="btn-demo-fill" @click="oneClickFill">一键填报（这是演示按钮，勿开发）</a-button>
        <a-button v-else class="btn-demo-fill btn-demo-clear" @click="oneClickClear">清除（这是演示按钮，勿开发）</a-button>
        <!-- 提交校核状态按钮（污水系统同款）：未完成置灰但可点击，点击给出未填写项提示；完成后变蓝可提交 -->
        <a-button v-if="!compileDone" class="btn-unfinish" @click="hintUnfinished">未完成编制，不可提交校核</a-button>
        <a-button v-else class="btn-finish" @click="openFinish">已完成编制，提交校核</a-button>
      </div>
    </div>

    <template v-if="task">
      <!-- 基础信息（一行 4 个字段；只读/无需选字段用禁用态控件展示，与可编辑风格统一） -->
      <div class="card-block">
        <div class="block-title">基础信息</div>
        <a-form :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }" class="basic-form">
          <a-row :gutter="24">
            <a-col :span="6"><a-form-item label="委托单位"><a-input :value="task.unitName" disabled /></a-form-item></a-col>
            <a-col :span="6">
              <a-form-item label="评估对象">
                <a-input :value="`${task.targets.length}条${targetTypeText(task)}`" disabled>
                  <template #suffix><a @click.stop="targetsVisible = true">明细</a></template>
                </a-input>
              </a-form-item>
            </a-col>
            <a-col :span="6"><a-form-item label="安评机构"><a-input :value="task.orgName" disabled /></a-form-item></a-col>
            <a-col :span="6"><a-form-item label="安全评估年份"><a-input :value="`${task.year}年`" disabled /></a-form-item></a-col>
            <a-col :span="6">
              <a-form-item label="项目负责人" required>
                <a-select v-if="!readOnly" v-model:value="form.leaderName" style="width: 100%" placeholder="请选择项目负责人">
                  <a-select-option v-for="s in leaderOptions" :key="s.name" :value="s.name">{{ s.name }}（{{ s.titleLevel }}·{{ s.quals.filter(q => q !== '无').join('、') || '无注册资格' }}）</a-select-option>
                </a-select>
                <a-input v-else :value="form.leaderName || ''" disabled />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item label="报告编制人" required>
                <a-select v-if="!readOnly" v-model:value="form.editorName" style="width: 100%" placeholder="请选择报告编制人">
                  <a-select-option v-for="s in editorOptions" :key="s.name" :value="s.name">{{ s.name }}（{{ s.titleLevel }}）</a-select-option>
                </a-select>
                <a-input v-else :value="form.editorName || ''" disabled />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item label="报告校对人">
                <a-select v-if="!readOnly && !compileDone" :value="undefined" disabled placeholder="无需填写" style="width: 100%" />
                <a-input v-else :value="task.checkerName || ''" disabled />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item label="报告审核人">
                <a-select v-if="!readOnly && !compileDone" :value="undefined" disabled placeholder="无需填写" style="width: 100%" />
                <a-input v-else :value="task.auditorName || ''" disabled />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item label="评估期限" required>
                <template v-if="!readOnly">
                  <a-date-picker v-model:value="form.evalStart" value-format="YYYY-MM-DD" style="width: 44%" placeholder="开始日期" />
                  <span class="range-sep">至</span>
                  <a-date-picker v-model:value="form.evalEnd" value-format="YYYY-MM-DD" style="width: 44%" placeholder="结束日期" />
                </template>
                <template v-else>
                  <a-input :value="form.evalStart || ''" disabled style="width: 44%" />
                  <span class="range-sep">至</span>
                  <a-input :value="form.evalEnd || ''" disabled style="width: 44%" />
                </template>
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
      </div>

      <!-- 材料信息（参考污水系统：基本情况表单 + 附图上传/确认 + 附件管理） -->
      <div class="card-block">
        <div class="block-title">材料信息</div>

        <!-- 评估对象基本概况：统称链接查看 + 编制按钮进编制模式（独立路由页） -->
        <div class="mat-sec">
          <div class="mat-sec-title">评估对象基本概况</div>
          <div class="mat-row">
            <a class="mat-link" @click="goSurvey('view')">评估对象基本情况表单</a>
            <a-button v-if="!readOnly" type="primary" size="small" class="mat-btn" @click="goSurvey('edit')">编制表单</a-button>
          </div>
        </div>

        <!-- 附图信息（单列纵排、文字在上；已上传文件卡片样式对齐线上系统：文档图标+文件名+红色删除，与上传按钮同行并排） -->
        <div class="mat-sec">
          <div class="mat-sec-title">附图信息</div>
          <div class="fig-upload-group">
            <div class="fig-upload-item" v-for="(fig, fi) in figureItems" :key="fig.name">
              <div class="fig-label">{{ fig.name }}</div>
              <div class="fig-files-row">
                <button v-if="!readOnly" class="fig-btn" @click="uploadFigure(fi)">点击上传</button>
                <div v-for="(f, idx) in fig.files" :key="f" class="fig-file-card">
                  <FileTextOutlined class="ffc-icon" />
                  <a class="ffc-name" @click="previewFigureFile(f)">{{ f }}</a>
                  <a v-if="!readOnly" class="ffc-del" @click="removeFigure(fi, idx)">删除</a>
                </div>
                <span v-if="readOnly && !fig.files.length" class="fig-link">未上传</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 附件（默认暂无数据） -->
        <div class="mat-sec">
          <div class="mat-sec-title">附件</div>
          <a-table
            :data-source="materialFiles"
            :columns="materialCols"
            :pagination="false"
            size="small"
            row-key="type"
            :locale="{ emptyText: '暂无数据' }"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'op'">
                <a @click="previewFile(record)">预览</a>
              </template>
            </template>
          </a-table>
        </div>
      </div>

      <!-- 重要风险源识别（新流程前置步骤：表格式录入 + 桥梁/隧道档案条件自动判定预填 + 地图点选；
           只读端（校对/审核/政府/养护详情）同款表格只读展示，旧版流程数据由旧标注反推展示） -->
      <div class="card-block">
        <div class="risk-id-head">
          <div class="block-title" style="margin-bottom: 0">重要风险源识别</div>
          <div v-if="!readOnly" class="ri-actions">
            <a-button @click="draftRiskIdentify">暂 存</a-button>
            <a-button type="primary" @click="saveRiskIdentify">保 存</a-button>
          </div>
        </div>
        <a-table
          :data-source="readOnly ? riskIdentifyView : state.riskIdentify"
          :columns="riskIdCols"
          :pagination="false"
          size="small"
          bordered
          row-key="id"
          class="risk-id-table"
          :locale="{ emptyText: '暂无风险源识别记录' }"
        >
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'idx'">{{ index + 1 }}</template>
            <template v-else-if="column.key === 'source'">
              <a-input v-if="!readOnly" v-model:value="record.source" placeholder="请输入" />
              <span v-else>{{ record.source || '—' }}</span>
            </template>
            <template v-else-if="column.key === 'location'">
              <a-input v-if="!readOnly" v-model:value="record.location" placeholder="请输入" />
              <span v-else>{{ record.location || '—' }}</span>
            </template>
            <template v-else-if="column.key === 'facType'">
              <a-select v-if="!readOnly" v-model:value="record.facType" size="small" style="width: 100%" placeholder="请选择" @change="onIdFacTypeChange(record)">
                <a-select-option v-for="t in RISK_TYPE_OPTIONS" :key="t" :value="t">{{ t }}</a-select-option>
              </a-select>
              <span v-else>{{ record.facType || '—' }}</span>
            </template>
            <template v-else-if="column.key === 'big'">
              <a-select v-if="!readOnly" v-model:value="record.big" mode="multiple" size="small" style="width: 100%" placeholder="请选择（可多选）" popup-class-name="risk-opt-dropdown" :virtual="false" @change="onIdBigChange(record)">
                <a-select-option v-for="c in idCategoriesOf(record)" :key="c.big" :value="c.big" :title="c.big">{{ c.big }}</a-select-option>
              </a-select>
              <!-- 只读端：多枚大类以标签展示 -->
              <div v-else class="ri-cat-wrap"><span v-for="b in (record.big || [])" :key="b" class="ri-cat ri-cat-big">{{ b }}</span></div>
            </template>
            <template v-else-if="column.key === 'small'">
              <a-select v-if="!readOnly" v-model:value="record.small" mode="multiple" size="small" style="width: 100%" :disabled="!(record.big || []).length" :placeholder="(record.big || []).length ? '请选择（可多选）' : '请先选择风险源大类'" popup-class-name="risk-opt-dropdown" :virtual="false">
                <a-select-opt-group v-for="c in selectedIdCategoriesOf(record)" :key="c.big" :label="c.big">
                  <a-select-option v-for="s2 in c.small" :key="s2" :value="s2" :title="s2">{{ s2 }}</a-select-option>
                </a-select-opt-group>
              </a-select>
              <!-- 只读端：多枚小类以标签展示 -->
              <div v-else class="ri-cat-wrap"><span v-for="s3 in (record.small || [])" :key="s3" class="ri-cat ri-cat-small">{{ s3 }}</span></div>
            </template>
            <template v-else-if="column.key === 'facility'">
              <a-select v-if="!readOnly" v-model:value="record.facility" size="small" style="width: 100%" placeholder="请选择" show-search option-filter-prop="title" @change="onIdFacilityChange(record)">
                <a-select-option v-for="n in facilityOptionsOf(record)" :key="n" :value="n" :title="n">{{ n }}</a-select-option>
              </a-select>
              <span v-else>{{ record.facility || '—' }}</span>
            </template>
            <template v-else-if="column.key === 'point'">
              <a v-if="!readOnly" class="ri-point-link" :class="{ 'ri-point-set': record.lng != null }" @click="openPointPicker(record)">{{ record.lng != null ? '查看位置' : '待选择' }}</a>
              <!-- 只读端（校对/审核/政府/养护等详情）：有坐标同样显示查看位置链接，点击打开地图查看（不可选点） -->
              <a v-else-if="record.lng != null" class="ri-point-link ri-point-set" @click="openPointPicker(record)">查看位置</a>
              <span v-else>—</span>
            </template>
            <template v-else-if="column.key === 'photo'">
              <template v-if="!readOnly">
                <div class="ri-photo-ops">
                  <a v-if="(record.photos || []).length" class="ri-photo-link" @click="previewRiskPhotos(record)">查看{{ (record.photos || []).length }}张</a>
                  <a class="ri-photo-link" @click="triggerRiskPhotoUpload(record)">{{ (record.photos || []).length ? '上传' : '上传照片' }}</a>
                </div>
              </template>
              <template v-else>
                <a v-if="(record.photos || []).length" class="ri-photo-link" @click="previewRiskPhotos(record)">查看{{ (record.photos || []).length }}张</a>
                <span v-else>—</span>
              </template>
            </template>
            <template v-else-if="column.key === 'op'">
              <template v-if="!readOnly">
                <a class="ri-op-link" @click="addRiskIdentifyRow">添加一项</a>
                <a class="ri-op-link ri-op-del" @click="removeRiskIdentifyRow(record)">删除</a>
              </template>
              <span v-else>—</span>
            </template>
          </template>
        </a-table>
      </div>

      <!-- 编制信息（污水同款：编制表单弹窗配置评分表，开启后按评估类型分组展示主体表 + 隐患合计） -->
      <div class="card-block">
        <div class="compile-head">
          <div class="block-title" style="margin-bottom: 0">编制信息</div>
          <div class="compile-head-ops">
            <button v-if="!readOnly" class="compile-form-btn" @click="openChoose">选择评估对象{{ chooseBtnLabel }}</button>
            <button v-if="!readOnly" class="compile-form-btn" :disabled="!configEnabled" :title="configEnabled ? '' : '请先完成重要风险源识别并选择评估对象'" @click="openConfig">编制表单</button>
          </div>
        </div>
        <!-- 已选评估对象统计（选择后展示：道/桥/隧分类计数 + 风险源必评数） -->
        <div v-if="selectedStat" class="selected-stat"><InfoCircleOutlined class="ss-icon" />{{ selectedStat }}</div>
         <!-- 隐患合计（初始即显示，污水同款：米黄底橙框、数字红色）；重要风险源已前置为独立识别环节，数量不再挂合计栏 -->
          <div class="hazard-stat-bar">
            <span class="stat-label">隐患合计：</span>
            <span class="stat-right">总隐患数 <b class="hz-num-link" @click="openHazardDetail()">{{ hazardTotal }}</b><span class="stat-sep">|</span>重大隐患数 <b class="hz-num-link" @click="openHazardDetail(undefined, '重大隐患')">{{ hazardMajor }}</b></span>
          </div>
        <!-- 按评估类型分组：子单元 / 评估主体 / 编制内容 / 总分/得分 / 总隐患数/重大隐患数 -->
        <div v-for="g in groupRows" :key="g.type" class="subject-group">
          <div class="subject-group-title">{{ g.type }}</div>
          <a-table :data-source="g.rows" :columns="subjectCols" :pagination="false" size="small" bordered row-key="uid">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'unit'">
                <div class="unit-cell">
                  <div class="unit-name-line">
                    <span>{{ record.sheetName }}</span>
                    <a v-if="!readOnly && !(record as SubjectRow).skipped" class="del-link" @click="removeSubjectRow(record)">×删除排查表</a>
                  </div>
                </div>
              </template>
              <template v-else-if="column.key === 'subject'">
                <div class="subject-cell" :class="{ 'subject-skipped': (record as SubjectRow).skipped }">
                  <!-- 未纳入评估行：仅主体名+等级，不显示检查人/编制人 -->
                  <div v-if="(record as SubjectRow).skipped" class="subject-line">
                    <span class="subject-name">{{ record.subject }}</span>
                    <span v-if="facilityGradeOf(record.subject)" class="subject-grade" :class="gradeClassOf(record.subject)">{{ facilityGradeOf(record.subject) }}</span>
                  </div>
                  <!-- 已选行：主体名+等级在左，检查人/编制人/编辑/删除图标靠右 -->
                  <div v-else class="subject-line">
                    <div class="line-left">
                      <span class="subject-name">{{ record.subject }}</span>
                      <span v-if="isFacilityRow(record as SubjectRow) && facilityGradeOf(record.subject)" class="subject-grade" :class="gradeClassOf(record.subject)">{{ facilityGradeOf(record.subject) }}</span>
                    </div>
                    <div class="line-right">
                      <span class="line-dim">检查人：{{ record.checkers.length ? record.checkers.join('、') : '' }}</span>
                      <span class="line-dim">编制人：{{ record.editor || '—' }}</span>
                      <template v-if="!readOnly">
                        <EditOutlined class="op-icon edit" @click="openEditSubject(record)" />
                        <DeleteOutlined class="op-icon del" @click="removeSubjectRow(record)" />
                      </template>
                    </div>
                  </div>
                </div>
              </template>
              <template v-else-if="column.key === 'content'">
                <div class="content-cell">
                  <!-- 未选评估对象：本次未纳入评估（无编制入口） -->
                  <div v-if="(record as SubjectRow).skipped" class="skip-row"><span class="skip-tag">本次未纳入评估</span></div>
                  <template v-else>
                    <div class="cc-row">
                      <span v-if="!state.sheetEdited[record.uid]" class="not-compiled-tag">未编制</span>
                      <!-- 查看模式「检查表」蓝色可点；编制模式灰字+铅笔编辑图标 -->
                      <span v-if="readOnly" class="content-link" @click="openSheet(record)">检查表</span>
                      <template v-else>
                        <span class="content-text">检查表</span>
                        <EditOutlined class="op-icon edit" @click="openSheet(record)" />
                      </template>
                    </div>
                  </template>
                </div>
              </template>
              <template v-else-if="column.key === 'hazards'">
                <div class="hazard-cell"><span v-if="(record as SubjectRow).skipped">—</span><a v-else class="hazard-red hz-num-link" @click="openHazardDetail(record)">{{ hz(record).total }}/{{ hz(record).major }}</a></div>
              </template>
            </template>
          </a-table>
        </div>
      </div>

      <!-- 审核信息（提交校核后显示：送审→校对→审核 节点进度，污水同款蓝色圆勾） -->
      <div v-if="task.submitTime" class="card-block">
        <div class="block-title audit-title">审核信息</div>
        <div class="audit-node">
          <CheckCircleFilled class="audit-icon" />
          <div class="audit-text">
            <div class="audit-name">送审</div>
            <div class="audit-desc">送审人员：{{ task.editorName }}　送审时间：{{ task.submitTime }}</div>
          </div>
        </div>
        <div v-if="task.checkerName" class="audit-node">
          <CheckCircleFilled class="audit-icon" />
          <div class="audit-text">
            <div class="audit-name">校对</div>
            <div class="audit-desc">校对人员：{{ task.checkerName }}　校对结果：<span :class="resultClass(task.checkResult)">{{ task.checkResult || '' }}</span>　校对时间：{{ task.checkTime || '' }}</div>
            <div v-if="task.checkOpinion" class="audit-desc">校对意见：{{ task.checkOpinion }}</div>
          </div>
        </div>
        <div v-if="task.auditorName" class="audit-node">
          <CheckCircleFilled class="audit-icon" />
          <div class="audit-text">
            <div class="audit-name">审核</div>
            <div class="audit-desc">审核人员：{{ task.auditorName }}　审核结果：<span :class="resultClass(task.auditResult)">{{ task.auditResult || '' }}</span>　审核时间：{{ task.auditTime || '' }}</div>
            <div v-if="task.auditOpinion" class="audit-desc">审核意见：{{ task.auditOpinion }}</div>
          </div>
        </div>
      </div>

      <!-- 校对/审核模式操作区（污水同款：详情页底部「取 消/提交审核结果」居中） -->
      <div v-if="checkMode || auditMode" class="check-footer">
        <a-button @click="goBack">取 消</a-button>
        <a-button v-if="checkMode" type="primary" style="margin-left: 12px" @click="openCheckModal">提交审核结果</a-button>
        <a-button v-else type="primary" style="margin-left: 12px" @click="openAuditModal">提交审核结果</a-button>
      </div>
    </template>
    <div v-else class="slot-box"><a-empty description="任务不存在或已被作废" /></div>

    <!-- 评估对象明细弹窗（树状：大类→设施类型→设施，与政府端/列表页同款；:key 按任务重挂载保证展开态；内容超出固定高度后滚动） -->
    <a-modal v-model:open="targetsVisible" :title="targetsTitle" width="560px" :footer="null" :body-style="{ maxHeight: '60vh', overflowY: 'auto' }">
      <a-tree
        v-if="targetsTreeData.length"
        :key="task?.id"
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

    <!-- 编制检查表弹窗（污水同款：是否产生隐患下拉框 + 情况说明多行输入；关闭/叉掉回滚未保存内容） -->
    <a-modal v-model:open="sheetVisible" title="编制检查表" width="1200px" :footer="null" @cancel="cancelSheet">
      <div class="sheet-head-line">
        <div>
          <span>检查表</span>
          <span class="sh-unfilled">{{ sheetUnfilled }}项未填</span>
        </div>
        <a-button v-if="!readOnly" type="primary" size="small" @click="openAdjust">调整检查项</a-button>
      </div>
      <a-table
        :data-source="sheetRows"
        :columns="sheetCols"
        :pagination="false"
        size="small"
        bordered
        row-key="__idx"
        :scroll="{ y: 440 }"
      >
        <template #headerCell="{ column, title }">
          <template v-if="column.key === 'has'"><span><span style="color: #f5222d">*</span>{{ title }}</span></template>
        </template>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'has'">
            <a-select v-if="!readOnly" v-model:value="record.ans.has" size="small" style="width: 100%" placeholder="请选择">
              <a-select-option value="是">是</a-select-option>
              <a-select-option value="否">否</a-select-option>
            </a-select>
            <span v-else :style="record.ans.has === '是' ? 'color: #f5222d; font-weight: 500' : ''">{{ record.ans.has || '—' }}</span>
          </template>
          <template v-else-if="column.key === 'note'">
            <a-textarea v-if="!readOnly" v-model:value="record.ans.note" :rows="2" placeholder="请输入" />
            <span v-else>{{ record.ans.note || '—' }}</span>
          </template>
        </template>
      </a-table>
      <div class="hazard-section-title">
        <span>隐患与整改意见表</span>
        <a-button v-if="!readOnly" type="primary" size="small" @click="addExtraHazard">添加检查范围外的隐患</a-button>
      </div>
      <a-table
        :data-source="hazardRows"
        :columns="hazardCols"
        :pagination="false"
        size="small"
        bordered
        row-key="key"
        class="hazard-sheet-table"
        :locale="{ emptyText: '暂无数据' }"
      >
        <template #headerCell="{ column, title }">
          <template v-if="column.key === 'desc' || column.key === 'advice' || column.key === 'photo'"><span><span style="color: #f5222d">*</span>{{ title }}</span></template>
        </template>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'level'">
            <a-select v-if="!readOnly && record.kind === 'extra'" v-model:value="record.src.level" size="small" style="width: 100%" placeholder="请选择">
              <a-select-option v-for="lv in HAZARD_LEVELS" :key="lv" :value="lv">{{ lv }}</a-select-option>
            </a-select>
            <span v-else>{{ record.level || '—' }}</span>
          </template>
          <template v-else-if="column.key === 'desc'">
            <a-textarea v-if="!readOnly && record.kind === 'extra'" v-model:value="record.src.desc" :rows="2" placeholder="请输入" />
            <span v-else>{{ record.desc || '—' }}</span>
          </template>
          <template v-else-if="column.key === 'advice'">
            <a-textarea v-if="!readOnly && record.kind === 'check'" v-model:value="record.ans.advice" :rows="2" placeholder="请输入" />
            <a-textarea v-else-if="!readOnly" v-model:value="record.src.advice" :rows="2" placeholder="请输入" />
            <span v-else>{{ record.advice || '—' }}</span>
          </template>
          <template v-else-if="column.key === 'photo'">
            <template v-if="record.photo">
              <a class="hz-photo-link" @click="previewHazardPhoto(record)">{{ record.photo }}</a>
              <CloseCircleFilled v-if="!readOnly" class="hz-photo-del" @click="clearHazardPhoto(record)" />
            </template>
          </template>
          <template v-else-if="column.key === 'op'">
            <div v-if="!readOnly" class="hz-ops">
              <a-upload :show-upload-list="false" :before-upload="f => setHazardPhoto(record, f)"><a class="hz-op-link">上传</a></a-upload>
              <a v-if="record.kind === 'extra'" class="hz-op-link" @click="removeExtraHazard(record)">删除此项</a>
            </div>
          </template>
        </template>
      </a-table>
      <div class="sheet-footer">
        <template v-if="!readOnly">
          <a-button @click="cancelSheet">关 闭</a-button>
          <a-button type="primary" style="margin-left: 12px" @click="saveSheetDraft">草 稿</a-button>
          <a-button type="primary" style="margin-left: 12px" @click="saveSheet">保 存</a-button>
        </template>
        <a-button v-else @click="sheetVisible = false">关 闭</a-button>
      </div>
    </a-modal>

    <!-- 检查项调整弹窗（污水同款：必查项固定不可关闭；非必查项可手动关闭，关闭后该检查项从检查表移除） -->
    <a-modal v-model:open="adjustVisible" title="检查项调整" width="1200px" :footer="null" @cancel="cancelAdjust">
      <a-table
        :data-source="adjustRows"
        :columns="adjustCols"
        :pagination="false"
        size="small"
        bordered
        row-key="idx"
        :scroll="{ y: 440 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'switch'">
            <a-switch v-if="!record.must" size="small" :checked="!adjustTemp.includes(record.idx)" @change="checked => toggleAdjust(record.idx, checked)" />
            <span v-else></span>
          </template>
        </template>
      </a-table>
      <div class="sheet-footer">
        <a-button @click="cancelAdjust">关 闭</a-button>
        <a-button type="primary" style="margin-left: 12px" @click="saveAdjust">保 存</a-button>
      </div>
    </a-modal>

    <!-- 评估对象选择弹窗（风险源识别保存后进入，树形穿梭框版式与新增任务同款）：
         重要风险源设施锁定必评（不进待选池、右侧带必评标记不可移出），其余可随机抽取30%或手动勾选 -->
    <a-modal v-model:open="chooseVisible" title="评估对象选择" width="980px" okText="确 定" cancelText="取 消" @ok="confirmChoose" @cancel="chooseVisible = false">
       <div class="choose-tip">重要风险源清单里的设施默认全部纳入评估（右侧<span class="ct-risk">必评</span>红标且复选框置灰不可取消）；其余设施可点击「随机抽取30%」自动抽取（可反复抽取），或在左侧勾选后点击「添 加」手动纳入。</div>
      <div class="choose-bar">
        <span class="choose-stat">已选 <b>{{ selectedNames.length }}</b> 条 / 共 {{ task?.targets.length || 0 }} 条（{{ chooseTypeStat }}；必评 <b>{{ chooseRiskCount }}</b> 条）</span>
        <a-button size="small" @click="randomPick30">随机抽取30%</a-button>
      </div>
      <div class="tree-transfer">
        <!-- 左侧：待选设施树（全集 - 已选） -->
        <div class="tt-panel">
          <div class="tt-header">
            <a-checkbox :checked="leftAllChecked" :indeterminate="leftIndeterminate" @change="onCheckAllLeft">待选设施</a-checkbox>
            <span class="tt-count">{{ leftCount }}项</span>
          </div>
          <a-input v-model:value="leftSearch" placeholder="搜索设施" allowClear size="small" class="tt-search" />
          <div class="tt-body">
            <a-tree v-if="leftTreeData.length" v-model:checkedKeys="leftCheckedKeys" v-model:expandedKeys="leftExpandedKeys"
              :tree-data="leftTreeData" checkable block-node :selectable="false">
              <template #title="{ title, dataRef }"><span v-if="dataRef.isLeaf" class="leaf-name" :title="title">{{ title }}</span><template v-else><span class="group-name">{{ title }}</span><span class="group-count">（{{ dataRef.count }}）</span></template></template>
            </a-tree>
            <div v-else class="tt-empty">无匹配设施</div>
          </div>
        </div>
        <!-- 中间：添加/删除 -->
        <div class="tt-ops">
          <a-button size="small" :disabled="leftLeaves.length === 0" @click="moveRight">添 加</a-button>
          <a-button size="small" :disabled="rightMovableLeaves.length === 0" @click="moveLeft">删 除</a-button>
        </div>
        <!-- 右侧：已选评估对象树（风险源设施带必评标记，移出时拦截；支持只看必评快速筛选） -->
        <div class="tt-panel">
          <div class="tt-header">
            <a-checkbox :checked="rightAllChecked" :indeterminate="rightIndeterminate" @change="onCheckAllRight">已选评估对象</a-checkbox>
            <a-checkbox v-model:checked="rightOnlyRisk" class="tt-risk-filter" :disabled="chooseRiskCount === 0">只看必评</a-checkbox>
            <span class="tt-count">{{ rightTreeCount }}项</span>
          </div>
          <a-input v-model:value="rightSearch" placeholder="搜索设施" allowClear size="small" class="tt-search" />
          <div class="tt-body">
            <a-tree v-if="rightTreeData.length" v-model:checkedKeys="rightCheckedKeys" v-model:expandedKeys="rightExpandedKeys"
              :tree-data="rightTreeData" checkable block-node :selectable="false">
              <template #title="{ title, dataRef }">
                <span v-if="dataRef.isLeaf" class="leaf-name" :title="title">{{ title }}<span v-if="chooseRiskSet.has(dataRef.key)" class="ct-risk">必评</span></span>
                <template v-else><span class="group-name">{{ title }}</span><span class="group-count">（{{ dataRef.count }}）</span></template>
              </template>
            </a-tree>
            <div v-else class="tt-empty">{{ rightOnlyRisk ? '无必评设施' : '无匹配设施' }}</div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 设施点位地图点选弹窗（重要风险源识别表「设施点位」列） -->
    <RiskPointPicker
      :open="pointPickerVisible"
      :facility="pointPickerRow?.facility || ''"
      :region="task?.region || ''"
      :facility-type="pointPickerRow ? typeOf(pointPickerRow.facility || '') : ''"
      :lng="pointPickerRow?.lng ?? null"
      :lat="pointPickerRow?.lat ?? null"
      :readonly="readOnly"
      @close="pointPickerVisible = false"
      @pick="onPointPicked"
    />

    <!-- 重要风险源现场照片上传（隐藏 input，选行后触发，多选） -->
    <input ref="riskPhotoInput" type="file" accept="image/*" multiple style="display: none" @change="onRiskPhotoChosen" />

    <!-- 现场照片标准大图预览（单张切换/缩放/旋转/原图比例/下载，ant-design-vue Image 预览器） -->
    <a-image-preview-group
      :preview="{
        visible: photoPreviewVisible,
        current: photoPreviewCurrent,
        onVisibleChange: (v: boolean) => (photoPreviewVisible = v),
        onCurrentChange: (c: number) => (photoPreviewCurrent = c),
      }"
    >
      <a-image v-for="(u, i) in photoPreviewUrls" :key="i" :src="u" style="display: none" />
    </a-image-preview-group>

    <!-- 编制表单：配置弹窗（评估类型/评估单元/子单元表格名称/是否检查 开关，污水同款） -->
    <a-modal v-model:open="configVisible" title="编制表单" width="760px" okText="保 存" cancelText="关 闭" @ok="saveConfig" @cancel="configVisible = false">
      <a-table :data-source="configRows" :columns="configCols" :pagination="false" size="small" bordered row-key="key">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'switch'">
            <a-switch :checked="configTemp[record.key]" size="small" @change="v => (configTemp[record.key] = v)" />
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- 编辑评估主体弹窗（污水同款：子单元只读展示块 + 检查人逐人下拉可增删） -->
    <a-modal v-model:open="subjectEditVisible" title="编辑评估主体" width="440px" :footer="null">
      <div class="subj-unit-block">子单元：{{ subjectEditRow?.sheetName }}</div>
      <div class="finish-tip">主体：{{ subjectEditRow?.subject }}</div>
      <div class="finish-tip">编制人：{{ subjectEditRow?.editor }}</div>
      <div class="checker-field">
        <span class="checker-label"><span style="color: #f5222d">*</span> 检查人：</span>
        <div class="checker-rows">
          <div v-for="(ck, i) in subjectEditCheckers" :key="i" class="checker-row">
            <a-select v-model:value="subjectEditCheckers[i]" style="flex: 1" placeholder="请选择">
              <a-select-option v-for="s in checkerStaffOptions" :key="s.name" :value="s.name">{{ s.name }}（{{ s.titleLevel }}）</a-select-option>
            </a-select>
            <a-button v-if="i === 0" type="primary" @click="addCheckerRow">添加</a-button>
            <a-button v-else class="checker-del" @click="removeCheckerRow(i)">删除</a-button>
          </div>
        </div>
      </div>
      <div class="subject-edit-footer">
        <a-button type="primary" @click="saveSubjectEdit">确 定</a-button>
        <a-button style="margin-left: 12px" @click="subjectEditVisible = false">取 消</a-button>
      </div>
    </a-modal>

    <!-- 完成编制：选校核人弹窗（污水同款：校对人卡片展示，姓名+手机号，点击选中） -->
    <a-modal v-model:open="finishVisible" title="完成编制" width="440px" :footer="null">
      <div class="finish-tip">提交后任务将进入校对环节，请选择报告校对人：</div>
      <div class="checker-cards">
        <div
          v-for="s in checkerOptions"
          :key="s.name"
          class="checker-card"
          :class="{ selected: finishChecker === s.name }"
          @click="finishChecker = s.name"
        >
          <span class="cc-name">{{ s.name }}</span>
          <span class="cc-phone">{{ s.phone }}</span>
        </div>
      </div>
      <div class="subject-edit-footer">
        <a-button type="primary" @click="confirmFinish">确 定</a-button>
        <a-button style="margin-left: 12px" @click="finishVisible = false">取 消</a-button>
      </div>
    </a-modal>

    <!-- 校对：审核意见弹窗（污水同款：通过→选审核人员；驳回→填写意见反馈退回编制人） -->
    <a-modal v-model:open="checkModalVisible" title="审核意见" width="440px" :footer="null">
      <a-form :label-col="{ style: { width: '84px' } }" :wrapper-col="{ flex: 'auto' }" label-align="left">
        <a-form-item label="审核意见" required>
          <a-radio-group v-model:value="checkChoice">
            <a-radio value="通过">通过</a-radio>
            <a-radio value="驳回">驳回</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item v-if="checkChoice === '通过'" label="审核人员" required>
          <a-select v-model:value="checkAuditor" placeholder="请选择" style="width: 100%">
            <a-select-option v-for="s in auditorOptions" :key="s.name" :value="s.name">{{ s.name }}（{{ s.titleLevel }}）</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item v-else label="意见反馈" required>
          <a-textarea v-model:value="checkOpinionText" :rows="3" placeholder="请输入" />
        </a-form-item>
      </a-form>
      <div class="subject-edit-footer">
        <a-button type="primary" @click="submitCheckResult">确 定</a-button>
        <a-button style="margin-left: 12px" @click="checkModalVisible = false">取 消</a-button>
      </div>
    </a-modal>

    <!-- 审核：审核意见弹窗（污水同款：通过无附加字段；驳回→必填意见反馈退回编制人） -->
    <a-modal v-model:open="auditModalVisible" title="审核意见" width="440px" :footer="null">
      <a-form :label-col="{ style: { width: '84px' } }" :wrapper-col="{ flex: 'auto' }" label-align="left">
        <a-form-item label="审核意见" required>
          <a-radio-group v-model:value="auditChoice">
            <a-radio value="通过">通过</a-radio>
            <a-radio value="驳回">驳回</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item v-if="auditChoice === '驳回'" label="意见反馈" required>
          <a-textarea v-model:value="auditOpinionText" :rows="3" placeholder="请输入" />
        </a-form-item>
      </a-form>
      <div class="subject-edit-footer">
        <a-button type="primary" @click="submitAuditResult">确 定</a-button>
        <a-button style="margin-left: 12px" @click="auditModalVisible = false">取 消</a-button>
      </div>
    </a-modal>

    <!-- 隐患详情弹窗（污水同款：等级/主体筛选 + 7 列表格 + 分页 + 底部关闭；点击隐患合计或主体行数值打开） -->
    <a-modal v-model:open="hazardDetailVisible" width="1080px" :footer="null" class="hazard-detail-modal">
      <template #title>
        <div class="hd-title">隐患详情<div class="hd-title-line"></div></div>
      </template>
      <div class="hd-search">
        <span class="hd-label">隐患等级：</span>
        <a-select v-model:value="hdLevel" placeholder="请选择" style="width: 140px" allowClear>
          <a-select-option v-for="lv in HAZARD_LEVELS" :key="lv" :value="lv">{{ lv }}</a-select-option>
        </a-select>
        <span class="hd-label" style="margin-left: 16px">隐患主体：</span>
        <a-input v-model:value="hdSubject" placeholder="请输入" style="width: 180px" @press-enter="hdSearched = { L: hdLevel, S: hdSubject }" />
        <a-button type="primary" style="margin-left: 16px" @click="hdSearched = { L: hdLevel, S: hdSubject }">搜 索</a-button>
        <a-button style="margin-left: 8px" @click="hdReset">重 置</a-button>
      </div>
      <a-table
        :data-source="hdSearchedRows"
        :columns="hdCols"
        :pagination="{ pageSize: 10, showSizeChanger: true, showTotal: (t: number) => `共${t}条`, showQuickJumper: true }"
        size="middle"
        row-key="key"
        :scroll="{ x: 'max-content' }"
        :locale="{ emptyText: '暂无隐患' }"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'index'">{{ hdIndexOf(record as HdRow, index as number) }}</template>
          <template v-else-if="column.key === 'level'">
            <span :style="{ color: levelColor((record as HdRow).level), fontWeight: 500 }">{{ (record as HdRow).level }}</span>
          </template>
          <template v-else-if="column.key === 'target'">{{ (record as HdRow).target || '—' }}</template>
        </template>
      </a-table>
      <div class="hd-footer">
        <a-button @click="hazardDetailVisible = false">关 闭</a-button>
      </div>
    </a-modal>
    <!-- 重要风险源列表弹窗（点击主体行数量打开：名称/大类/小类/备注；大类/小类逐条分行全显，地图查看入口；删除仅在地图信息浮窗操作） -->
    <a-modal v-model:open="riskListVisible" width="960px" :footer="null" class="risk-list-modal">
      <template #title>
        <div class="hd-title">重要风险源列表<div class="hd-title-line"></div></div>
      </template>
      <div class="risk-list-head">
        <span>评估主体：<b>{{ riskListRow?.subject }}</b></span>
        <span class="rl-type">{{ riskListRow?.sheetKey }}</span>
        <span class="rl-count">共 <b>{{ riskListRows.length }}</b> 个风险源</span>
      </div>
      <a-table
        :data-source="riskListRows"
        :columns="riskListCols"
        :pagination="riskListRows.length > 10 ? { pageSize: 10, showTotal: (t: number) => `共${t}条` } : false"
        size="middle"
        row-key="id"
        :locale="{ emptyText: '暂无风险源' }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'index'">{{ riskIdxOf(record as RiskMark) }}</template>
          <!-- 大类逐条分行展示（多选全显，不截断） -->
          <template v-else-if="column.key === 'big'">
            <div class="rl-small-list">
              <div v-for="(b, i) in (record as RiskMark).big" :key="i">{{ b }}</div>
            </div>
          </template>
          <!-- 小类逐条编号分行展示（附录B条目长，全文可见） -->
          <template v-else-if="column.key === 'small'">
            <div class="rl-small-list">
              <div v-for="(s, i) in (record as RiskMark).small" :key="i">{{ i + 1 }}. {{ s }}</div>
            </div>
          </template>
          <template v-else-if="column.key === 'op'">
            <a @click="openRiskListMap">地图查看</a>
          </template>
        </template>
      </a-table>
      <div class="hd-footer"><a-button @click="riskListVisible = false">关 闭</a-button></div>
    </a-modal>

    <!-- 重要风险源识别地图弹窗（高德地图：设施线路走向折线 + 线上右击标注，附录B大类/小类；查看端仅浏览） -->
    <RiskMapModal
      :open="riskMapVisible"
      :subject="riskMapRow?.subject || ''"
      :region="task?.region || ''"
      :facility-type="riskMapRow?.sheetKey || ''"
      :marks="riskMapRow ? (state.risks[riskMapRow.uid] || []) : []"
      :read-only="readOnly"
      @close="onRiskMapClose"
      @add="onRiskAdd"
      @update="onRiskUpdate"
      @delete="onRiskDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftOutlined, ExclamationCircleFilled, EditOutlined, DeleteOutlined, CloseCircleFilled, CheckCircleFilled, FileTextOutlined, InfoCircleOutlined } from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'
import { useSaTasksStore } from '@/stores/saTasks'
import { staffOfRole } from '@/utils/saStaffData'
import { ensureDetailCompile, taskSubmittedOnce, buildDensityPlan } from '@/utils/saHazardData'
import { autoRiskRowsOf, riskCategoriesFor, facilityRouteOf, loadRiskConfig, shortOfSmall, demoRiskLocationOf, type RiskMark, type RiskCategory } from '@/utils/saRiskSourceData'
import { mockBridges } from '@/utils/mockData'
import { mockRoads } from '@/utils/mockRoadData'
import { mockTunnels } from '@/utils/mockTunnelData'
import RiskMapModal from './RiskMapModal.vue'
import RiskPointPicker from './RiskPointPicker.vue'
import type { ChecklistItem } from '@/utils/saChecklistData'
// 演示图片资产：现场检查照片（生成图）+ 附图分布图（自绘工程示意），供一键填报的文件名映射为可预览真实图
import photoRoadCrack from '@/assets/sa-photos/photo-road-crack.jpg'
import photoBridgeJoint from '@/assets/sa-photos/photo-bridge-joint.jpg'
import photoTunnelLeak from '@/assets/sa-photos/photo-tunnel-leak.jpg'
import photoWarehouse from '@/assets/sa-photos/photo-warehouse.jpg'
import figRoad from '@/assets/sa-figures/fig-road.svg'
import figBridge from '@/assets/sa-figures/fig-bridge.svg'
import figTunnel from '@/assets/sa-figures/fig-tunnel.svg'
import figKeyFacility from '@/assets/sa-figures/fig-key-facility.svg'
import {
  SAFETY_MGMT_CHECKLIST,
  HAZARD_LEVELS,
  ROAD_CHECKLIST,
  BRIDGE_CHECKLIST,
  PEDESTRIAN_BRIDGE_CHECKLIST,
  TUNNEL_CHECKLIST,
  UNDERPASS_CHECKLIST,
} from '@/utils/saChecklistData'

defineOptions({ name: 'EditorResultEdit' })

const CURRENT_ORG = '浙江省安全评估有限公司'

const route = useRoute()
const router = useRouter()
const store = useSaTasksStore()

const taskId = Number(route.query.id || 0)
// 校对/审核模式（校对人端/审核人端）：内容同只读展示，页面底部开放「提交审核结果」
const checkMode = route.query.mode === 'check'
const auditMode = route.query.mode === 'audit'
const readOnly = route.query.mode === 'view' || checkMode || auditMode
const task = computed(() => store.tasks.find(t => t.id === taskId))

// ===== 基础信息表单（回显任务流转字段；未填的评估期限默认近3年） =====
const form = ref({
  editorName: task.value?.editorName || '郑辉',
  leaderName: task.value?.leaderName || undefined as string | undefined,
  evalStart: task.value?.evalStart || '',
  evalEnd: task.value?.evalEnd || '',
})

// 选人列表（本单位人员库，按角色/导则准入过滤）
const editorOptions = staffOfRole(CURRENT_ORG, '报告编制')
const leaderOptions = staffOfRole(CURRENT_ORG, '项目负责人').filter(s => s.titleLevel === '正高级工程师' || s.titleLevel === '高级工程师')
const checkerOptions = staffOfRole(CURRENT_ORG, '报告校核')

// ===== 材料信息（参考污水系统：基本概况表单独立页 + 附图上传 + 附件管理） =====
// 政府端详情上下文：记录管理（/sa-record-detail）与任务管理（/sa-auth-task-detail）均挂在政府端组，跳转/返回在政府组内
const govRecordCtx = route.path === '/sa-record-detail'
const govTaskCtx = route.path === '/sa-auth-task-detail'

// 基本概况：统称链接（查看）/编制表单按钮（编制）→ 独立路由页（按当前角色端跳转避免身份漂移；back 记录详情原始模式，返回时恢复）
function goSurvey(mode: 'view' | 'edit') {
  if (govTaskCtx) {
    router.push({ path: '/sa-auth-task-survey', query: { id: String(taskId), mode, back: String(route.query.mode || 'edit') } })
    return
  }
  if (govRecordCtx) {
    router.push({ path: '/sa-record-survey', query: { id: String(taskId), mode, back: String(route.query.mode || 'edit') } })
    return
  }
  const saRole = route.meta.saRole as string
  const root = saRole === 'checker' ? '/sa-checker' : saRole === 'auditor' ? '/sa-auditor' : saRole === 'maintainer' ? '/sa-maintainer' : saRole === 'org' ? '/sa-org' : saRole === 'leader' ? '/sa-leader' : '/sa-editor'
  router.push({ path: `${root}/result/survey`, query: { id: String(taskId), mode, back: String(route.query.mode || 'edit') } })
}
// 附图/附件见编制状态段（figureItems 依赖 state.figures，定义于 persistCompile 之后）
function previewFile(rec: { type: string }) {
  Modal.info({ title: rec.type, content: '（演示环境）预览附件内容。' })
}
// 附件（默认空，上传后展示已传文件）
const materialFiles = ref<{ type: string; files: string }[]>([])
const materialCols = [
  { title: '附件类型名称', dataIndex: 'type', key: 'type' },
  { title: '已上传附件', dataIndex: 'files', key: 'files' },
  { title: '操作', key: 'op', width: 100 },
]

// 设施名→施設类型（编制信息单元行与评估对象明细共用）
const TYPE_OF: Record<string, string> = { 道路: '城市道路', 桥梁: '城市桥梁', 天桥: '人行天桥', 隧道: '城市隧道', 地道: '人行地道' }
function typeOf(name: string): string {
  if (name.includes('地道') || name.includes('下穿通道')) return TYPE_OF.地道
  if (name.includes('天桥')) return TYPE_OF.天桥
  if (name.includes('隧道')) return TYPE_OF.隧道
  if (name.includes('桥')) return TYPE_OF.桥梁
  return TYPE_OF.道路
}

// 设施等级（评估主体行内展示）：道路→道路等级（主干路/次干路等，档案基础信息）；
// 桥梁→养护类别（检测记录最新一条 rectType Ⅰ~Ⅴ类养护）；隧道→养护等级（资料卡 maintainGrade）。
// 档案未收录的设施按名称哈希确定性回退（同一设施刷新不变），保证所有评估主体等级全量可展示（演示口径）。
function facilityGradeOf(name: string): string {
  // 名称哈希（确定性）：回退等级按设施名稳定分配
  const hash = [...name].reduce((s, c) => s + c.charCodeAt(0), 0)
  const ROAD_GRADES = ['主干路', '次干路']
  const BRIDGE_GRADES = ['Ⅰ类养护', 'Ⅱ类养护', 'Ⅲ类养护']
  const TUNNEL_GRADES = ['一级养护', '二级养护', '三级养护']
  try {
    if (name.includes('隧道') || name.includes('地道') || name.includes('下穿')) {
      const t = mockTunnels.find(x => x.name === name) as any
      const g = t?.cardData?.maintainGrade
      return g ? (g.includes('养护') ? g : `${g}养护`) : TUNNEL_GRADES[hash % TUNNEL_GRADES.length]
    }
    if (name.includes('桥')) {
      const b = mockBridges.find(x => x.name === name) as any
      if (b) {
        const recs = (b.detectRecords || []) as { checkTime?: string; rectType?: string }[]
        const latest = [...recs].sort((x, y) => String(y.checkTime || '').localeCompare(String(x.checkTime || '')))[0]
        if (latest?.rectType) return latest.rectType
      }
      return BRIDGE_GRADES[hash % BRIDGE_GRADES.length]
    }
    const r = mockRoads.find(x => x.name === name)
    if (r?.level) return r.level
    // 道路名特征辅助（演示口径）：主干干道/快速/环线 → 主干路；街巷支线 → 支路；其余哈希取主干路/次干路
    if (/大道|快速|环城|环线|高架/.test(name)) return '主干路'
    if (/街|巷|弄|支线/.test(name)) return '支路'
    return ROAD_GRADES[hash % ROAD_GRADES.length]
  } catch { return '' }
}
// 等级标签配色（按设施类型）：道路蓝 / 桥梁绿 / 隧道橙，色底色边更醒目
function gradeClassOf(name: string): string {
  const t = typeOf(name)
  if (t === '城市隧道' || t === '人行地道') return 'g-tunnel'
  if (t === '城市桥梁' || t === '人行天桥') return 'g-bridge'
  return 'g-road'
}

// ===== 编制信息（污水同款：编制表单弹窗配置评分表 + 按评估类型分组的主体表 + 隐患合计） =====
// 表述口径与政府端「安全评估配置管理-检查内容配置」一致：
//   评估类型：安全管理评估 / 设施安全评估（两类）
//   评估单元：安全管理 / 城市道路 / 城市桥梁 / 城市隧道（人行天桥归城市桥梁，人行地道归城市隧道）
//   子单元表名：安全管理评估表 / 城市道路单元安全评估表 / 城市桥梁单元安全评估表 / 城市人行天桥单元安全评估表 / 城市隧道单元安全评估表 / 城市人行地道单元安全评估表
const CHECKLIST_OF: Record<string, ChecklistItem[]> = {
  mgmt: SAFETY_MGMT_CHECKLIST,
  城市道路: ROAD_CHECKLIST,
  城市桥梁: BRIDGE_CHECKLIST,
  人行天桥: PEDESTRIAN_BRIDGE_CHECKLIST,
  城市隧道: TUNNEL_CHECKLIST,
  人行地道: UNDERPASS_CHECKLIST,
}
// 子单元表元数据（sheetKey → 政府端同款表述），顺序与政府端列表一致
const SHEET_META: Record<string, { evalType: string; unit: string; sheet: string }> = {
  mgmt: { evalType: '安全管理评估', unit: '安全管理', sheet: '安全管理评估表' },
  城市道路: { evalType: '设施安全评估', unit: '城市道路', sheet: '城市道路单元安全评估表' },
  城市桥梁: { evalType: '设施安全评估', unit: '城市桥梁', sheet: '城市桥梁单元安全评估表' },
  人行天桥: { evalType: '设施安全评估', unit: '城市桥梁', sheet: '城市人行天桥单元安全评估表' },
  城市隧道: { evalType: '设施安全评估', unit: '城市隧道', sheet: '城市隧道单元安全评估表' },
  人行地道: { evalType: '设施安全评估', unit: '城市隧道', sheet: '城市人行地道单元安全评估表' },
}
// 委托单位 → 日常养护单位（与基本情况表单一致，安全管理评估的评估主体）
const MAINTAINER_OF_UNIT: Record<string, string> = {
  '杭州市市政设施管理中心': '杭州路桥集团股份有限公司',
  '镇海区市政设施管理所': '宁波市政设施养护有限公司',
  '平阳县市政管理处': '温州昌盛市政养护有限公司',
  '义乌市市政设施管理中心': '义乌市市政工程有限公司',
  '定海区市政设施管理中心': '舟山市宏远养护工程有限公司',
  '安吉县市政管理处': '浙江安吉城市建设养护有限公司',
  '湖州市南太湖新区滨湖街道办事处': '湖州南太湖市政养护有限公司',
  '嘉兴市市政设施管理中心': '嘉兴市桥梁养护公司',
  '温州市市政设施管理中心': '温州市市政工程有限公司',
  '余杭区市政设施管理中心': '杭州市余杭市政养护有限公司',
}
// 子单元表按政府端口径：安全管理评估，设施安全评估按任务涉及的设施类型逐表列出（顺序同政府端）
const FACILITY_TYPE_ORDER = ['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道']

interface SheetAnswer { has: '' | '是' | '否'; note: string; advice: string; photo: string }
interface ExtraHazard { hid: number; level: string; desc: string; advice: string; photo: string }
interface SubjectRow { uid: string; sheetKey: string; evalType: string; unit: string; sheetName: string; subject: string; checkers: string[]; editor: string; skipped?: boolean }
// 重要风险源识别行（新流程前置步骤：表格式录入；大类/小类多选按导则附录B（与风险源识别地图同款），设施点位为地图点选坐标）
// facType：设施类型（道路/桥梁/隧道），筛选设施名称下拉、自动判定预填同步写入
// photos：现场照片（编制端真实上传，文件名键于编制状态 images 映射；查看端预览）
interface RiskIdentifyRow { id: number; source: string; location: string; facType: string; big: string[]; small: string[]; facility: string; lng: number | null; lat: number | null; photos: string[] }
interface CompileState { enabled: Record<string, boolean>; subjects: SubjectRow[]; sheets: Record<string, SheetAnswer[]>; sheetEdited: Record<string, boolean>; sheetOff: Record<string, number[]>; hazards: Record<string, ExtraHazard[]>; risks: Record<string, RiskMark[]>; figures: string[][]; images: Record<string, string>; riskIdentify: RiskIdentifyRow[]; riskIdentifyAuto: boolean; selectedTargets: string[] | null; manualPicks?: string[] }

// 编制信息状态（localStorage 按任务持久化；默认全部未启用，与污水一致）
// 键版 compile4：密度口径升级（90%/10%/15%），旧版数据废弃重新播种
const COMPILE_KEY = `stdqs-sa-compile4-${taskId}`
function defaultCompileState(): CompileState { return { enabled: {}, subjects: [], sheets: {}, sheetEdited: {}, sheetOff: {}, hazards: {}, risks: {}, figures: [[], [], [], []], images: {}, riskIdentify: [], riskIdentifyAuto: false, selectedTargets: null, manualPicks: [] } }
function loadCompile(): CompileState {
  try {
    const raw = window.localStorage.getItem(COMPILE_KEY)
    if (!raw) return defaultCompileState()
    const o = JSON.parse(raw)
    if (o && Array.isArray(o.subjects)) {
      if (!o.sheetOff || typeof o.sheetOff !== 'object') o.sheetOff = {}
      if (!o.hazards || typeof o.hazards !== 'object') o.hazards = {}
      if (!o.risks || typeof o.risks !== 'object') o.risks = {}
      // 旧版风险源（big/small 单值含 name 字段）归一化为多选数组口径
      Object.values(o.risks).forEach((list: unknown) => {
        if (!Array.isArray(list)) return
        list.forEach((m: any) => {
          if (!Array.isArray(m.big)) m.big = m.big ? [m.big] : []
          if (!Array.isArray(m.small)) m.small = m.small ? [m.small] : []
        })
      })
      if (!Array.isArray(o.figures) || o.figures.length !== 4) o.figures = [[], [], [], []]
      if (!o.images || typeof o.images !== 'object') o.images = {}
      if (!Array.isArray(o.riskIdentify)) o.riskIdentify = []
      o.riskIdentify.forEach((r: any) => { if (!Array.isArray(r.photos)) r.photos = [] })
      if (typeof o.riskIdentifyAuto !== 'boolean') o.riskIdentifyAuto = false
      if (!Array.isArray(o.selectedTargets)) o.selectedTargets = null
      if (!Array.isArray(o.manualPicks)) o.manualPicks = []
      Object.values(o.sheets || {}).forEach(arr => (arr as SheetAnswer[]).forEach(a => { if (!a.advice) a.advice = ''; if (!a.photo) a.photo = '' }))
      return o
    }
    return defaultCompileState()
  } catch { return defaultCompileState() }
}
const state = ref<CompileState>(loadCompile())
function persistCompile() {
  try { window.localStorage.setItem(COMPILE_KEY, JSON.stringify(state.value)) } catch { /* 忽略 */ }
}

// ===== 编制内容种子：统一由 saHazardData.ensureDetailCompile 生成（已提交阶段任务：待校核/待审核/审核通过/驳回）=====
// 与隐患归集/政府端隐患管理同源，避免双份种子逻辑漂移；待认领/编制中任务无编制数据，保留空状态（符合业务时序）

// ===== 附图信息（固定四类图，已上传文件随编制状态持久化；文件名按线上真实上传命名：时间戳+随机数） =====
const FIGURE_NAMES = [
  '城市道路隐患分布图（格式支持jpg/png）',
  '城市桥梁（含人行天桥）隐患分布图',
  '城市隧道（含人行地道）隐患分布图',
  '重点设施平面布置图及隐患分布图',
]
// 演示图片池：附图按类型固定对应；现场照片轮换分配（文件名与展示一致为时间戳风格，预览时按映射出图）
const FIGURE_POOL: string[] = [figRoad, figBridge, figTunnel, figKeyFacility]
const PHOTO_POOL: string[] = [photoRoadCrack, photoBridgeJoint, photoTunnelLeak, photoWarehouse]
let demoPhotoSeq = 0
function allocDemoImage(pool: string[], idx?: number): string {
  const name = demoFileName()
  state.value.images[name] = pool[idx !== undefined ? idx % pool.length : demoPhotoSeq++ % pool.length]
  return name
}
const figureItems = computed(() => FIGURE_NAMES.map((name, i) => ({ name, files: state.value.figures[i] || [] })))
function demoFileName(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}${Math.floor(1000 + Math.random() * 9000)}.png`
}
function uploadFigure(fi: number) {
  const files = state.value.figures[fi] || (state.value.figures[fi] = [])
  if (files.length >= 5) { message.warning({ content: '最多可上传5张图片。', class: 'sa-hint-toast' }); return }
  files.push(demoFileName())
  persistCompile()
  message.success({ content: '上传成功，最多可上传5张图片。', class: 'sa-hint-toast' })
}
function removeFigure(fi: number, idx: number) {
  ;(state.value.figures[fi] || []).splice(idx, 1)
  persistCompile()
}
// 附图文件名点击预览（演示映射随编制状态持久化，校对/审核端同样可看）
function previewFigureFile(name: string) {
  const figTitle = figureItems.value.find(x => x.files.includes(name))?.name || '附图预览'
  const url = state.value.images[name]
  if (url) Modal.info({ title: figTitle, width: 700, content: h('img', { src: url, style: { width: '100%', borderRadius: '4px' } }) })
  else Modal.info({ title: figTitle, content: h('p', `附件：${name}（本次会话未上传图片内容，重新上传后可预览）`) })
}

// 检查人候选（本单位现场检查人员）
const checkerStaffOptions = staffOfRole(CURRENT_ORG, '现场检查')

// ===== 重要风险源识别（新流程前置步骤：表格式录入 + 桥梁/隧道档案条件自动判定预填 + 地图点选） =====
const riskIdCols = [
  { title: '序号', key: 'idx', width: 50, align: 'center' as const },
  { title: '设施类型', key: 'facType', width: 96 },
  { title: '重要风险源', key: 'source', width: 130 },
  { title: '所在位置', key: 'location', width: 150 },
  { title: '风险源大类', key: 'big', width: 110 },
  { title: '风险源小类', key: 'small', width: 290 },
  { title: '设施名称', key: 'facility', width: 140 },
  { title: '风险源点位', key: 'point', width: 92, align: 'center' as const },
  { title: '现场照片', key: 'photo', width: 100, align: 'center' as const },
  { title: '操作', key: 'op', width: 90, align: 'center' as const },
]
let riskIdSeq = Date.now()
const nextRiskId = () => ++riskIdSeq
// 大类字典（附录B；下拉按该行设施类型过滤，未选设施时展示全部）
const riskIdCategories = loadRiskConfig()
function idCategoriesOf(row: any): RiskCategory[] {
  return row.facility ? riskCategoriesFor(typeOf(row.facility)) : riskIdCategories
}
// 已选大类对应的小类字典（按大类分组 opt-group 展示，与地图识别表单同款）
function selectedIdCategoriesOf(row: any): RiskCategory[] {
  const bigs = row.big || []
  return riskIdCategories.filter(c => bigs.includes(c.big))
}
// 大类变更：小类过滤到仍在已选大类字典内（其余丢弃，与地图表单同款联动）
function onIdBigChange(row: any) {
  const cats = selectedIdCategoriesOf(row)
  const pool = new Set(cats.flatMap(c => c.small))
  row.small = (row.small || []).filter((s: string) => pool.has(s))
}
// 设施变更：不适配该设施类型的大类/小类清空，点位重置为待选择（不默认选点，均需在地图上手动选）
function onIdFacilityChange(row: any) {
  const cats = riskCategoriesFor(typeOf(row.facility))
  row.big = (row.big || []).filter((b: string) => cats.some(c => c.big === b))
  onIdBigChange(row)
  row.lng = null
  row.lat = null
  syncSelectedByRiskIdentify()
}
// 设施类型选项（识别表：大纲三分类）与映射（设施类型→设施名筛选池）
const RISK_TYPE_OPTIONS = ['道路', '桥梁', '隧道']
function facilityOptionsOf(row: any): string[] {
  const all = task.value?.targets || []
  if (!row.facType) return all
  const type = row.facType
  return all.filter(n => {
    const t = typeOf(n)
    if (type === '道路') return t === '城市道路'
    if (type === '桥梁') return t === '城市桥梁' || t === '人行天桥'
    return t === '城市隧道' || t === '人行地道'
  })
}
// 设施类型变更：不适配的设施与大类/小类/点位同步重置
function onIdFacTypeChange(row: any) {
  if (row.facility && !facilityOptionsOf(row).includes(row.facility)) {
    row.facility = ''
    row.lng = null
    row.lat = null
    row.big = []
    row.small = []
  }
  if (row.big || row.small) {
    const types = row.facType === '道路' ? ['城市道路'] : row.facType === '桥梁' ? ['城市桥梁', '人行天桥'] : ['城市隧道', '人行地道']
    const cats = riskIdCategories.filter(c => !c.types?.length || c.types.some(t => types.includes(t)))
    row.big = (row.big || []).filter((b: string) => cats.some(c => c.big === b))
    onIdBigChange(row)
  }
}
function addRiskIdentifyRow() {
  state.value.riskIdentify.push({ id: nextRiskId(), source: '', location: '', facType: '', big: [], small: [], facility: '', lng: null, lat: null, photos: [] })
}
function removeRiskIdentifyRow(row: any) {
  state.value.riskIdentify = state.value.riskIdentify.filter((x: RiskIdentifyRow) => x.id !== row.id)
  syncSelectedByRiskIdentify()
}
// 滤除全空行（未录入的新增行不参与保存；已传照片的行视为有效）
function filteredIdentifyRows(): RiskIdentifyRow[] {
  return state.value.riskIdentify.filter(r => String(r.source || '').trim() || String(r.location || '').trim() || r.facType || (r.big || []).length || (r.small || []).length || r.facility || r.lng != null || (r.photos || []).length)
}
// 暂存：不校验、不联动下游（识别表内容直接持久化）
function draftRiskIdentify() {
  state.value.riskIdentify = filteredIdentifyRows()
  state.value.riskIdentifyAuto = true
  persistCompile()
  message.success({ content: '识别内容已暂存。', class: 'sa-hint-toast' })
}
// 保存：行完整性校验 → 映射维护主体风险源标注（各端详情/风险源归集下游口径不变）→ 首次保存后进入评估对象选择
function saveRiskIdentify() {
  const rows = filteredIdentifyRows()
  const miss = rows.find(r => !String(r.source || '').trim() || !String(r.location || '').trim() || !r.facType || !(r.big || []).length || !(r.small || []).length || !r.facility || r.lng == null || r.lat == null)
  if (rows.length && miss) { warnToast('存在未填写完整的识别行（重要风险源/所在位置/大类/小类/设施名称/点位均必填），请补全后再保存！'); return }
  state.value.riskIdentify = rows
  state.value.riskIdentifyAuto = true
  syncRisksFromIdentify()
  persistCompile()
  message.success({ content: `重要风险源识别已保存（共${rows.length}条），请继续选择评估对象。`, class: 'sa-hint-toast' })
  if (!state.value.selectedTargets) openChoose()
  else syncSelectedByRiskIdentify()
}
// 识别表 → 主体风险源标注（下游详情页/重要风险源管理列表归集口径完全兼容）
function syncRisksFromIdentify() {
  const risks: Record<string, RiskMark[]> = {}
  state.value.riskIdentify.forEach(r => {
    if (!r.facility) return
    const uid = `${typeOf(r.facility)}||${r.facility}`
    if (!risks[uid]) risks[uid] = []
    risks[uid].push({ id: r.id, big: [...(r.big || [])], small: [...(r.small || [])], note: r.location, lng: r.lng || 0, lat: r.lat || 0 })
  })
  state.value.risks = risks
}
// 只读端识别表视图：新流程直接展示；旧版流程数据（无识别表、有地图标注）由主体标注反推行展示
// 反推行口径：重要风险源 =「设施名+风险情形短名」（对齐报告模板「xx路高边坡」）；所在位置 = 备注中的位置线索（桩号/墩号/洞口）或按设施类型确定性生成；
// 演示现场照片按设施类型对应现场图（道路裂缝/桥梁伸缩缝/隧道渗漏），同一行多个大类/小类以标签展示
const riskIdentifyView = computed<RiskIdentifyRow[]>(() => {
  const identifyList = Array.isArray(state.value.riskIdentify) ? state.value.riskIdentify : []
  if (identifyList.length) return identifyList
  const PHOTO_IDX_OF: Record<string, number> = { 城市道路: 0, 人行天桥: 1, 城市桥梁: 1, 人行地道: 2, 城市隧道: 2 }
  const out: RiskIdentifyRow[] = []
  ;(Array.isArray(state.value.subjects) ? state.value.subjects : []).filter(s => s.sheetKey !== 'mgmt').forEach(s => {
    ;((state.value.risks || {})[s.uid] || []).forEach((m, mi) => {
      const small0 = (m.small || [])[0] || (m.big || [])[0] || ''
      const ft = typeOf(s.subject)
      out.push({
        id: m.id,
        source: `${s.subject}${shortOfSmall(small0)}`,
        location: demoRiskLocationOf(s.subject, ft, m.note || '', mi),
        facType: riskTypeOfFacility(s.subject),
        big: [...(m.big || [])],
        small: [...(m.small || [])],
        facility: s.subject,
        lng: m.lng,
        lat: m.lat,
        photos: [PHOTO_POOL[PHOTO_IDX_OF[ft] ?? 0]],
      })
    })
  })
  return out
})
// 设施点位地图点选
const pointPickerVisible = ref(false)
const pointPickerRow = ref<RiskIdentifyRow | null>(null)
function openPointPicker(row: any) {
  if (!row.facility) { warnToast('请先选择设施名称，再点选设施点位！'); return }
  pointPickerRow.value = row as RiskIdentifyRow
  pointPickerVisible.value = true
}
function onPointPicked(lng: number, lat: number) {
  if (pointPickerRow.value) { pointPickerRow.value.lng = lng; pointPickerRow.value.lat = lat; persistCompile() }
  pointPickerVisible.value = false
}

// ===== 现场照片（识别表「现场照片」列）：编制端真实上传（压缩后入库）、各端查看 =====
// 文件名键存编制状态 images 映射（与附图/检查表照片同源），随编译状态持久化；每行最多 6 张
const riskPhotoInput = ref<HTMLInputElement | null>(null)
let riskPhotoTarget: RiskIdentifyRow | null = null
function triggerRiskPhotoUpload(row: any) {
  riskPhotoTarget = row as RiskIdentifyRow
  if (riskPhotoInput.value) { riskPhotoInput.value.value = ''; riskPhotoInput.value.click() }
}
// 本地压缩：最长边 1280、JPEG 82%（控制 localStorage 体积）；读取失败返回 ''
function compressImageFile(file: File): Promise<string> {
  return new Promise(resolve => {
    const fr = new FileReader()
    fr.onload = () => {
      const img = new Image()
      img.onload = () => {
        try {
          const scale = Math.min(1, 1280 / Math.max(img.width, img.height))
          const cv = document.createElement('canvas')
          cv.width = Math.round(img.width * scale)
          cv.height = Math.round(img.height * scale)
          const ctx = cv.getContext('2d')!
          ctx.fillStyle = '#fff'
          ctx.fillRect(0, 0, cv.width, cv.height)
          ctx.drawImage(img, 0, 0, cv.width, cv.height)
          resolve(cv.toDataURL('image/jpeg', 0.82))
        } catch { resolve(String(fr.result)) }
      }
      img.onerror = () => resolve(String(fr.result))
      img.src = String(fr.result)
    }
    fr.onerror = () => resolve('')
    fr.readAsDataURL(file)
  })
}
async function onRiskPhotoChosen(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files || [])
  const row = riskPhotoTarget
  if (!files.length || !row) return
  const room = 6 - (row.photos || []).length
  if (room <= 0) { warnToast('每条风险源最多上传6张现场照片！'); return }
  const take = files.slice(0, room)
  let n = 0
  for (const f of take) {
    const url = await compressImageFile(f)
    if (!url) continue
    const name = demoFileName()
    state.value.images[name] = url
    row.photos.push(name)
    n++
  }
  if (files.length > room) warnToast(`每条风险源最多上传6张现场照片，已上传前${room}张。`)
  else if (n) message.success({ content: `已上传${n}张现场照片。`, class: 'sa-hint-toast' })
  persistCompile()
}
// 查看现场照片：标准大图预览器（单张展示，支持上一张/下一张、缩放、旋转、原图比例、下载）
// 文件名在编制状态 images 反查，反推行直存资源地址（dataURL/资源路径）直接展示
const photoPreviewVisible = ref(false)
const photoPreviewCurrent = ref(0)
const photoPreviewUrls = ref<string[]>([])
function previewRiskPhotos(row: any) {
  const urls = (row.photos || []).map((p: string) => (state.value.images && state.value.images[p]) || (/^(data:|https?:|\/)/.test(p) ? p : '')).filter(Boolean)
  if (!urls.length) { warnToast('暂无现场照片！'); return }
  photoPreviewUrls.value = urls
  photoPreviewCurrent.value = 0
  photoPreviewVisible.value = true
}

// ===== 评估对象选择（风险源识别完成后：树形穿梭框；风险源设施锁定必评 + 其余随机抽30%/手动勾选） =====
const chooseVisible = ref(false)
// 风险源设施集合（识别表锁定）
const chooseRiskSet = computed(() => new Set((state.value.riskIdentify || []).map(r => r.facility).filter(Boolean)))
// 已选清单（编辑态内存副本，确定时落库）：进入弹窗时初始化 = 已选 ∪ 风险源设施
const chooseSel = ref<string[]>([])
const leftSearch = ref('')
const rightSearch = ref('')
// 右侧「只看必评」快速筛选：开启后已选树仅展示风险源必评设施（与搜索叠加），关闭恢复全量
const rightOnlyRisk = ref(false)
const leftCheckedKeys = ref<string[]>([])
const rightCheckedKeys = ref<string[]>([])
const leftExpandedKeys = ref<string[]>([])
const rightExpandedKeys = ref<string[]>([])
// 树构建：大类（道路/桥梁/隧道）→ 小类 → 设施叶子；只读用计数随节点展示；
// disableRiskCheck：右侧已选树中风险源设施复选框置灰不可勾选（锁定必评）
let chooseTreeSeq = 0
function buildChooseTree(names: string[], keyword: string, disableRiskCheck = false): { key: string; title: string; isLeaf?: boolean; children?: any[]; count?: number; disableCheckbox?: boolean }[] {
  const kw = keyword.trim()
  const matched = kw ? names.filter(n => n.includes(kw)) : names
  const layers: { cat: string; subs: string[] }[] = [
    { cat: '道路', subs: ['城市道路'] },
    { cat: '桥梁', subs: ['城市桥梁', '人行天桥'] },
    { cat: '隧道', subs: ['城市隧道', '人行地道'] },
  ]
  return layers.map(({ cat, subs }) => {
    const children = subs.map(sub => {
      const leafs = matched.filter(n => typeOf(n) === sub).map(n => ({ key: n, title: n, isLeaf: true, disableCheckbox: disableRiskCheck && chooseRiskSet.value.has(n) }))
      return leafs.length ? { key: `__sub__${sub}__${chooseTreeSeq}`, title: sub, children: leafs, count: leafs.length } : null
    }).filter(Boolean)
    const total = (children as any[]).reduce((s, c) => s + (c.count || 0), 0)
    return total ? { key: `__cat__${cat}__${chooseTreeSeq}`, title: cat, children: children as any[], count: total } : null
  }).filter(Boolean) as any[]
}
function collectTreeKeys(nodes: any[]): string[] { return nodes.flatMap(n => [n.key, ...(n.children ? collectTreeKeys(n.children) : [])]) }
// 待选 = 全集 - 已选；已选 = chooseSel
const chooseAll = computed(() => task.value?.targets || [])
const leftNames = computed(() => chooseAll.value.filter(n => !chooseSel.value.includes(n)))
const selectedNames = computed(() => chooseSel.value)
const leftTreeData = computed(() => buildChooseTree(leftNames.value, leftSearch.value))
// 右侧树：搜索 + 只看必评筛选叠加（必评设施仍带置灰锁定复选框）
const rightFilteredNames = computed(() => rightOnlyRisk.value ? chooseSel.value.filter(n => chooseRiskSet.value.has(n)) : chooseSel.value)
const rightTreeData = computed(() => buildChooseTree(rightFilteredNames.value, rightSearch.value, true))
const rightTreeCount = computed(() => { const kw = rightSearch.value.trim(); return kw ? rightFilteredNames.value.filter(n => n.includes(kw)).length : rightFilteredNames.value.length })
watch([leftTreeData, rightTreeData], () => {
  leftExpandedKeys.value = collectTreeKeys(leftTreeData.value)
  rightExpandedKeys.value = collectTreeKeys(rightTreeData.value)
  chooseTreeSeq++
}, { immediate: true })
// 勾选叶子提取（分组节点 key 以 __ 开头排除）
const leftLeaves = computed(() => leftCheckedKeys.value.filter(k => !k.startsWith('__')))
const rightLeaves = computed(() => rightCheckedKeys.value.filter(k => !k.startsWith('__')))
// 可移动叶子：右侧勾选中排除风险源设施（锁定不可移出）
const rightMovableLeaves = computed(() => rightLeaves.value.filter(n => !chooseRiskSet.value.has(n)))
// 面板全选（受搜索过滤）
const leftVisible = computed(() => { const kw = leftSearch.value.trim(); return kw ? leftNames.value.filter(n => n.includes(kw)) : leftNames.value })
const leftCount = computed(() => leftVisible.value.length)
const leftAllChecked = computed(() => leftVisible.value.length > 0 && leftVisible.value.every(n => leftCheckedKeys.value.includes(n)))
const leftIndeterminate = computed(() => { const hit = leftVisible.value.filter(n => leftCheckedKeys.value.includes(n)).length; return hit > 0 && hit < leftVisible.value.length })
function onCheckAllLeft(e: any) { leftCheckedKeys.value = e.target.checked ? leftVisible.value : [] }
const rightVisible = computed(() => { const kw = rightSearch.value.trim(); const base = rightOnlyRisk.value ? chooseSel.value.filter(n => chooseRiskSet.value.has(n)) : chooseSel.value; return kw ? base.filter(n => n.includes(kw)) : base })
// 右侧可勾选叶子（排除锁定必评设施：复选框置灰不可勾选，全选/半选也只绕可勾选项计算）
const rightMovableVisible = computed(() => rightVisible.value.filter(n => !chooseRiskSet.value.has(n)))
const rightAllChecked = computed(() => rightMovableVisible.value.length > 0 && rightMovableVisible.value.every(n => rightCheckedKeys.value.includes(n)))
const rightIndeterminate = computed(() => { const hit = rightMovableVisible.value.filter(n => rightCheckedKeys.value.includes(n)).length; return hit > 0 && hit < rightMovableVisible.value.length })
function onCheckAllRight(e: any) { rightCheckedKeys.value = e.target.checked ? rightMovableVisible.value : [] }
// 已选清单按设施类型细分（五类：城市道路/城市桥梁/人行天桥/城市隧道/人行地道；弹窗统计与页面统计行共用式）
function typeBreakdown(list: string[]): string {
  const cnt = new Map<string, number>()
  list.forEach(n => { const t = typeOf(n); cnt.set(t, (cnt.get(t) || 0) + 1) })
  return FACILITY_TYPE_ORDER.filter(t => cnt.has(t)).map(t => `${cnt.get(t)}条${t}`).join('、')
}
const chooseTypeStat = computed(() => typeBreakdown(chooseSel.value))
const chooseRiskCount = computed(() => chooseSel.value.filter(n => chooseRiskSet.value.has(n)).length)
// 添加/删除移动
function moveRight() {
  if (!leftLeaves.value.length) return
  chooseSel.value.push(...leftLeaves.value.filter(n => !chooseSel.value.includes(n)))
  leftCheckedKeys.value = []
}
function moveLeft() {
  if (!rightLeaves.value.length) return
  const locked = rightLeaves.value.filter(n => chooseRiskSet.value.has(n))
  if (locked.length && locked.length === rightLeaves.value.length) { warnToast('重要风险源设施为必评对象，不可移出！'); return }
  const remove = new Set(rightMovableLeaves.value)
  const movedCount = remove.size
  chooseSel.value = chooseSel.value.filter(n => !remove.has(n))
  rightCheckedKeys.value = []
  if (locked.length) warnToast(`已移出${movedCount}条；重要风险源设施（${locked.length}条）为必评对象，不可移出！`)
}function openChoose() {
  chooseSel.value = [...(state.value.selectedTargets || []), ...chooseRiskSet.value].filter((n, i, arr) => arr.indexOf(n) === i)
  leftCheckedKeys.value = []
  rightCheckedKeys.value = []
  leftSearch.value = ''
  rightSearch.value = ''
  rightOnlyRisk.value = false
  chooseVisible.value = true
}
// 随机抽取30%：对非风险源设施随机拍匀取30%（每次点击重新抽取，结果可不同）；风险源设施始终保留
function randomPick30() {
  const rest = chooseAll.value.filter(n => !chooseRiskSet.value.has(n))
  const shuffled = [...rest]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  const take = Math.round(rest.length * 0.3)
  const picked = new Set(shuffled.slice(0, take))
  chooseSel.value = chooseAll.value.filter(n => chooseRiskSet.value.has(n) || picked.has(n))
  leftCheckedKeys.value = []
  rightCheckedKeys.value = []
}
function confirmChoose() {
  const names = chooseSel.value
  if (!names.length) { warnToast('请至少选择一条评估对象！'); return }
  // 手动勾选记录：非风险源被勾选的设施（在弹窗里确认过的），后续删除风险源不移出这些
  state.value.manualPicks = names.filter(n => !chooseRiskSet.value.has(n))
  state.value.selectedTargets = names
  applySelectedToSubjects()
  persistCompile()
  chooseVisible.value = false
  message.success({ content: `评估对象已确定：共${names.length}条（含重要风险源设施${chooseRiskCount.value}条）。`, class: 'sa-hint-toast' })
}
// 选择评估对象按钮计数：已做过选择 → 已选数；未选择但已识别出风险源设施 → 风险源数（默认必评即已选内容）
const chooseBtnLabel = computed(() => {
  const total = task.value?.targets.length || 0
  const cnt = state.value.selectedTargets ? state.value.selectedTargets.length : chooseRiskSet.value.size
  return cnt > 0 && total ? `（已选${cnt}/${total}）` : ''
})
// 设施类型大纲口径：设施名→道路/桥梁/隧道（识别表预填与联动用）
function riskTypeOfFacility(name: string): string {
  const t = typeOf(name)
  if (t === '城市道路') return '道路'
  if (t === '城市桥梁' || t === '人行天桥') return '桥梁'
  return '隧道'
}

// 已选统计（编制信息区提示；按五类设施细分展示，含各类型风险源分布：如 2条城市桥梁（含1条重要风险源））
const selectedStat = computed(() => {
  const list = state.value.selectedTargets
  if (!list || !list.length) return ''
  const mark = (n: string) => chooseRiskSet.value.has(n)
  const cnt = new Map<string, { total: number; risk: number }>()
  list.forEach(n => {
    const t = typeOf(n)
    const rec = cnt.get(t) || { total: 0, risk: 0 }
    rec.total++
    if (mark(n)) rec.risk++
    cnt.set(t, rec)
  })
  const parts = FACILITY_TYPE_ORDER.filter(t => cnt.has(t)).map(t => {
    const { total, risk } = cnt.get(t)!
    return risk ? `${total}条${t}（含${risk}条重要风险源）` : `${total}条${t}`
  })
  return `已选评估对象 ${list.length} 条：${parts.join('、')}`
})
// 编制表单按钮可用：已选评估对象数量 > 0（已保存选择，或已识别出风险源设施即计为已选）或已有设施主体（兼容旧流程遗留数据）
const configEnabled = computed(() => !!(state.value.selectedTargets?.length || chooseRiskSet.value.size || state.value.subjects.some(s => s.sheetKey !== 'mgmt')))
// 已选评估对象 → 编制主体同步：移除不在清单中的设施主体（连同检查表答案/隐患/风险源/图等关联内容）；
// 新增设施仅在「该类型已在编制表单中开启检查」时补生成主体行（未配置的类型等 saveConfig 统一生成）；
// 安全管理主体同理：仅配置过安全管理检查时兜底补建
function applySelectedToSubjects() {
  const sel = new Set(state.value.selectedTargets || [])
  const removed = new Set<string>()
  state.value.subjects = state.value.subjects.filter(s => {
    if (s.sheetKey === 'mgmt') return true
    if (sel.has(s.subject)) return true
    removed.add(s.uid)
    return false
  })
  removed.forEach(uid => {
    delete state.value.sheets[uid]; delete state.value.sheetEdited[uid]; delete state.value.sheetOff[uid]
    delete state.value.hazards[uid]; delete state.value.risks[uid]; delete state.value.images[uid]
  })
  const have = new Set(state.value.subjects.filter(s => s.sheetKey !== 'mgmt').map(s => s.subject))
  sel.forEach(name => {
    if (have.has(name)) return
    const k = typeOf(name)
    if (!state.value.enabled[k]) return
    const uid = `${k}||${name}`
    state.value.subjects.push(subjectRow(k, name))
    if (!state.value.sheets[uid]) state.value.sheets[uid] = (CHECKLIST_OF[k] || []).map(() => ({ has: '否', note: '', advice: '', photo: '' }) as SheetAnswer)
  })
  if (state.value.enabled.mgmt && !state.value.subjects.some(s => s.sheetKey === 'mgmt')) {
    const m = MAINTAINER_OF_UNIT[task.value?.unitName || ''] || task.value?.unitName || ''
    if (m) {
      state.value.subjects.push(subjectRow('mgmt', m))
      const uid = `mgmt||${m}`
      if (!state.value.sheets[uid]) state.value.sheets[uid] = (CHECKLIST_OF.mgmt || []).map(() => ({ has: '否', note: '', advice: '', photo: '' }) as SheetAnswer)
    }
  }
}

// 识别表 → 已选评估对象动态联动（行增删/设施变更时实时对账）：
//   新增风险源设施 → 自动纳入已选（必评锁定）；行删除后不再出现的设施且非手动勾选 → 自动移出已选；
//   手动勾选的设施（manualPicks，含随机抽取/勾选确认过）不受风险源删除影响
function syncSelectedByRiskIdentify() {
  const riskSet = new Set(state.value.riskIdentify.map(r => r.facility).filter(Boolean))
  const manual = new Set(state.value.manualPicks || [])
  // 尚未做过选择且无风险源：不动（保持 null 引导流程）
  if (!state.value.selectedTargets && !riskSet.size) return
  let list = state.value.selectedTargets ? [...state.value.selectedTargets] : task.value?.targets.filter(n => riskSet.has(n)) || []
  riskSet.forEach(n => { if (!list.includes(n)) list.push(n) })
  const before = list.length
  list = list.filter(n => riskSet.has(n) || manual.has(n))
  const changed = list.length !== before || (state.value.selectedTargets ? state.value.selectedTargets.length !== list.length : false)
  if (!changed && state.value.selectedTargets) { persistCompile(); return }
  state.value.selectedTargets = list.length ? list : (state.value.selectedTargets ? list : null)
  if (list.length) applySelectedToSubjects()
  else { state.value.subjects = []; state.value.enabled = {} }
  persistCompile()
}

// ===== 编制表单配置弹窗（评估类型/评估单元/子单元表格名称/是否检查 开关；类型与单元合并单元格同政府端） =====
const configRows = computed(() => {
  const rows = [{ key: 'mgmt', evalType: SHEET_META.mgmt.evalType, unit: SHEET_META.mgmt.unit, sheetName: SHEET_META.mgmt.sheet }]
  const present = new Set((task.value?.targets || []).map(n => typeOf(n)))
  FACILITY_TYPE_ORDER.filter(t => present.has(t)).forEach(t => {
    rows.push({ key: t, evalType: SHEET_META[t].evalType, unit: SHEET_META[t].unit, sheetName: SHEET_META[t].sheet })
  })
  return rows
})
// 评估类型/评估单元 纵向合并 span（同政府端检查内容配置同款合并）
const configSpans = computed(() => {
  const rows = configRows.value
  const spanOf = (field: 'evalType' | 'unit') => {
    const spans: number[] = []
    let i = 0
    while (i < rows.length) {
      let j = i
      while (j < rows.length && rows[j][field] === rows[i][field]) j++
      spans[i] = j - i
      for (let k = i + 1; k < j; k++) spans[k] = 0
      i = j
    }
    return spans
  }
  return { evalType: spanOf('evalType'), unit: spanOf('unit') }
})
const configCols = [
  { title: '评估类型', dataIndex: 'evalType', key: 'evalType', width: 140, customCell: (r: any, i: number) => ({ rowSpan: configSpans.value.evalType[i] ?? 0 }) },
  { title: '评估单元', dataIndex: 'unit', key: 'unit', width: 150, customCell: (r: any, i: number) => ({ rowSpan: configSpans.value.unit[i] ?? 0 }) },
  { title: '子单元表格名称', dataIndex: 'sheetName', key: 'sheetName' },
  { title: '是否检查', key: 'switch', width: 90, align: 'center' },
]
const configVisible = ref(false)
const configTemp = ref<Record<string, boolean>>({})
function openConfig() {
  if (!configEnabled.value) return
  const t: Record<string, boolean> = {}
  configRows.value.forEach(r => { t[r.key] = !!state.value.enabled[r.key] })
  configTemp.value = t
  configVisible.value = true
}
// 主体行构造；启用某表的默认主体：安全管理评估表 → 养护单位；设施类表 → 对应类型每条评估对象
function subjectRow(sheetKey: string, subject: string): SubjectRow {
  const meta = SHEET_META[sheetKey]
  return { uid: `${sheetKey}||${subject}`, sheetKey, evalType: meta.evalType, unit: meta.unit, sheetName: meta.sheet, subject, checkers: [], editor: '郑辉' }
}
function defaultSubjects(sheetKey: string): SubjectRow[] {
  if (sheetKey === 'mgmt') {
    const m = MAINTAINER_OF_UNIT[task.value?.unitName || ''] || task.value?.unitName || ''
    return m ? [subjectRow(sheetKey, m)] : []
  }
  // 新流程：主体从已选评估对象（风险源设施必评+抽料/手选）生成；未做过选择时兼容全量评估对象
  const pool = state.value.selectedTargets ?? (task.value?.targets || [])
  return pool.filter(n => typeOf(n) === sheetKey).map(f => subjectRow(sheetKey, f))
}

// 进入编制页自动预填档案判定行（仅首次：riskIdentifyAuto 防止删空后刷新重复填充）
// 预填即达目标状态：风险源设施默认纳入评估（已选 3/28 等），编制表单全类型开启，主体分组与统计行直接呈现，
// 编制人无需先在「选择评估对象」弹窗点确定即可看到当前评估范围（置于此处确保 SHEET_META 等常量已初始化）
if (!readOnly && !state.value.riskIdentifyAuto && !state.value.riskIdentify.length) {
  const autos = autoRiskRowsOf(task.value?.targets || [], task.value?.region || '')
  autos.forEach(a => {
    state.value.riskIdentify.push({ id: nextRiskId(), source: a.source, location: a.location, facType: riskTypeOfFacility(a.facility), big: [a.big], small: [a.small], facility: a.facility, lng: null, lat: null, photos: [] })
  })
  state.value.riskIdentifyAuto = true
  if (autos.length) {
    state.value.selectedTargets = [...new Set(autos.map(a => a.facility))]
    ;(['mgmt', ...FACILITY_TYPE_ORDER] as const).forEach(k => { state.value.enabled[k] = true })
    applySelectedToSubjects()
  }
  persistCompile()
}

// 保存配置：开启的类型自动带出默认主体；关闭的类型同步清空该类型全部行与编制内容
function saveConfig() {
  configRows.value.forEach(r => {
    const on = !!configTemp.value[r.key]
    const wasOn = !!state.value.enabled[r.key]
    state.value.enabled[r.key] = on
    if (on && !state.value.subjects.some(s => s.sheetKey === r.key)) {
      state.value.subjects.push(...defaultSubjects(r.key))
    }
    if (!on && wasOn) {
      state.value.subjects.filter(s => s.sheetKey === r.key).forEach(s => { delete state.value.sheets[s.uid]; delete state.value.sheetEdited[s.uid]; delete state.value.sheetOff[s.uid]; delete state.value.hazards[s.uid] })
      state.value.subjects = state.value.subjects.filter(s => s.sheetKey !== r.key)
    }
  })
  persistCompile()
  configVisible.value = false
}

// ===== 主体分组表（按评估类型分组：安全管理评估 → 设施安全评估，与政府端口径一致） =====
// 分组内按设施类型固定顺序排列（城市道路→城市桥梁→人行天桥→城市隧道→人行地道），
// 同类型主体自然相邻供子单元列纵向合并；unitSpan 用于子单元列纵向合并
// 未被选择的评估对象以虚拟行展示（编制内容列「本次未纳入评估」，无编制入口）——编制主体表与选择评估对象联动
const groupRows = computed(() => [
  { type: '安全管理评估', rows: state.value.subjects.filter(s => s.evalType === '安全管理评估') },
  { type: '设施安全评估', rows: state.value.subjects.filter(s => s.evalType === '设施安全评估') },
].map(g => {
  const rows = [...g.rows]
  // 设施组：未选评估对象（task.targets 有、已选清单无） → 追加虚拟行（skipped，不持久化）；
  // 仅对该类型「已在编制表单中开启检查」的设施展示灰行（未配置类型整个分组不显示）
  if (g.type === '设施安全评估') {
    const inSubj = new Set(rows.map(r => r.subject))
    const sel = new Set(state.value.selectedTargets || [])
    ;(task.value?.targets || []).forEach(n => {
      if (inSubj.has(n) || sel.has(n)) return
      const k = typeOf(n)
      if (!state.value.enabled[k]) return
      rows.push({ uid: `skip||${n}`, sheetKey: k, evalType: '设施安全评估', unit: k, sheetName: SHEET_META[k]?.sheet || k, subject: n, checkers: [], editor: '', skipped: true } as SubjectRow)
    })
  }
  // sheetKey 按设施类型固定顺序取序（安全管理不在序列内，置后不影响单行组）；稳定排序：同类型内已选行在前、虚拟行在后
  const sorted = rows.sort((a, b) => {
    const ai = FACILITY_TYPE_ORDER.indexOf(a.sheetKey)
    const bi = FACILITY_TYPE_ORDER.indexOf(b.sheetKey)
    return (ai < 0 ? FACILITY_TYPE_ORDER.length : ai) - (bi < 0 ? FACILITY_TYPE_ORDER.length : bi)
  })
  const unitSpan: number[] = []
  let i = 0
  while (i < sorted.length) {
    let j = i
    while (j < sorted.length && sorted[j].sheetName === sorted[i].sheetName) j++
    unitSpan[i] = j - i
    for (let k = i + 1; k < j; k++) unitSpan[k] = 0
    i = j
  }
  return { ...g, rows: sorted, unitSpan }
}).filter(g => g.rows.length))
// 子单元列合并：首行置 rowSpan、被合并行置 0
const subjectCols = [
  { title: '子单元', key: 'unit', width: '21%', customCell: (r: SubjectRow) => ({ rowSpan: (groupRows.value.find(g => g.rows.includes(r))?.unitSpan ?? [])[gIdx(r)] ?? 1 }) },
  { title: '评估主体', key: 'subject', width: '42%' },
  { title: '编制内容', key: 'content', width: '25%' },
  { title: '总隐患数/重大隐患数', key: 'hazards', width: '12%' },
]
// 查某主体在其分组内的行号（customCell 无法拿到 index，用 uid 反查）
function gIdx(r: SubjectRow): number {
  const g = groupRows.value.find(x => x.rows.includes(r))
  return g ? g.rows.findIndex(x => x.uid === r.uid) : -1
}
// 某主体的隐患统计（按导则隐患等级分类）
function hz(r: SubjectRow): { total: number; major: number } {
  const list = CHECKLIST_OF[r.sheetKey] || []
  const answers = state.value.sheets[r.uid] || []
  const off = new Set(state.value.sheetOff[r.uid] || [])
  let total = 0
  let major = 0
  answers.forEach((a, i) => {
    if (off.has(i) || a.has !== '是') return
    total++
    if (list[i]?.level === '重大隐患') major++
  })
  // 检查范围外的隐患也计入总数，重大隐患按分类计入（污水同款口径）
  ;(state.value.hazards[r.uid] || []).forEach(x => { total++; if (x.level === '重大隐患') major++ })
  return { total, major }
}
const hazardTotal = computed(() => state.value.subjects.reduce((n, s) => n + hz(s).total, 0))
const hazardMajor = computed(() => state.value.subjects.reduce((n, s) => n + hz(s).major, 0))

// ===== 重要风险源（编制端地图右击标注，大类/小类按导则附录B；各端详情页只读查看） =====
const riskMapVisible = ref(false)
const riskMapRow = ref<SubjectRow | null>(null)
function isFacilityRow(r: SubjectRow): boolean { return r.evalType === '设施安全评估' }
function riskCount(r: SubjectRow): number { return (state.value.risks[r.uid] || []).length }
function openRiskMap(r: SubjectRow) { riskMapRow.value = r; riskMapFromList.value = false; riskMapVisible.value = true }
// 地图查看来源：重要风险源列表（关闭地图后回到列表弹窗）
const riskMapFromList = ref(false)
// 地图关闭：从列表进入的 → 重新打开列表；否则直接关闭
function onRiskMapClose() {
  riskMapVisible.value = false
  if (riskMapFromList.value && riskListRow.value) {
    riskMapFromList.value = false
    riskListVisible.value = true
  }
}
// 地图弹窗提交：入编制状态并持久化（markers 经 marks 联动重画）
function onRiskAdd(m: Omit<RiskMark, 'id'>) {
  const row = riskMapRow.value
  if (!row) return
  if (!state.value.risks[row.uid]) state.value.risks[row.uid] = []
  state.value.risks[row.uid].push({ ...m, id: Date.now() })
  persistCompile()
}
// 地图编辑保存：更新同 id 风险源（大类/小类/备注/位置），实时持久化
function onRiskUpdate(m: RiskMark) {
  const row = riskMapRow.value
  if (!row) return
  const list = state.value.risks[row.uid] || []
  const i = list.findIndex(x => x.id === m.id)
  if (i >= 0) { list[i] = { ...m }; persistCompile() }
}
// 地图编辑删除：确认后移除同 id 风险源并持久化（地图弹窗内已确认，这里直接执行）
function onRiskDelete(id: number) {
  const row = riskMapRow.value
  if (!row) return
  const list = state.value.risks[row.uid] || []
  const i = list.findIndex(x => x.id === id)
  if (i >= 0) { list.splice(i, 1); persistCompile() }
}
// 风险源列表弹窗（点击主体行数量打开）
const riskListVisible = ref(false)
const riskListRow = ref<SubjectRow | null>(null)
function openRiskList(r: SubjectRow) { riskListRow.value = r; riskListVisible.value = true }
const riskListRows = computed<RiskMark[]>(() => riskListRow.value ? (state.value.risks[riskListRow.value.uid] || []) : [])
function riskIdxOf(m: RiskMark): number { return riskListRows.value.findIndex(x => x.id === m.id) + 1 }
function openRiskListMap() {
  if (!riskListRow.value) return
  riskListVisible.value = false
  openRiskMap(riskListRow.value)
  riskMapFromList.value = true
}
// 删除风险源：统一在地图信息浮窗标题栏操作（列表弹窗不再提供删除）
const riskListCols = [
  { title: '序号', key: 'index', width: 62, align: 'center' as const },
  { title: '风险源大类', dataIndex: 'big', key: 'big', width: 170 },
  // 小类不设固定宽度（自适应占余量，长条目换行全显）
  { title: '风险源小类', dataIndex: 'small', key: 'small' },
  { title: '备注', dataIndex: 'note', key: 'note', width: 210 },
  { title: '操作', key: 'op', width: 88, align: 'center' as const },
]

// ===== 隐患详情弹窗（污水同款）：点击隐患合计/主体行数值打开，等级+主体筛选，逐条列出隐患（检查项「是」+ 范围外） =====
interface HdRow { key: string; subj: string; level: string; target: string; desc: string; advice: string; unit: string; photo: string }
const hdAllRows = computed<HdRow[]>(() => {
  const rows: HdRow[] = []
  state.value.subjects.forEach(s => {
    const list = CHECKLIST_OF[s.sheetKey] || []
    const answers = state.value.sheets[s.uid] || []
    const off = new Set(state.value.sheetOff[s.uid] || [])
    answers.forEach((a, i) => {
      if (off.has(i) || a.has !== '是') return
      rows.push({ key: `${s.uid}|c${i}`, subj: s.subject, level: list[i]?.level || '一般隐患', target: '', desc: list[i]?.desc || '', advice: a.advice, unit: SHEET_META[s.sheetKey]?.unit || '', photo: a.photo })
    })
    ;(state.value.hazards[s.uid] || []).forEach(x => {
      rows.push({ key: `${s.uid}|x${x.hid}`, subj: s.subject, level: x.level, target: '', desc: x.desc, advice: x.advice, unit: SHEET_META[s.sheetKey]?.unit || '', photo: x.photo })
    })
  })
  return rows
})
const hazardDetailVisible = ref(false)
const hdLevel = ref<string | undefined>(undefined)
const hdSubject = ref('')
const hdSearched = ref<{ L: string | undefined; S: string }>({ L: undefined, S: '' })
// 打开弹窗：可预筛选主体（行数值点击 → 该主体）与等级（合计条重大隐患数点击 → 重大隐患）
function openHazardDetail(subject?: SubjectRow, level?: string) {
  hdLevel.value = level || undefined
  hdSubject.value = subject ? subject.subject : ''
  hdSearched.value = { L: hdLevel.value, S: hdSubject.value }
  hazardDetailVisible.value = true
}
// 隐患主体筛选：精确匹配（如筛选「中环南路」不会带出「中环南路人行天桥」等名字包含的其他主体）
const hdSearchedRows = computed(() => hdAllRows.value.filter(r =>
  (!hdSearched.value.L || r.level === hdSearched.value.L) && (!hdSearched.value.S?.trim() || r.subj === hdSearched.value.S.trim())))
function hdIndexOf(_r: HdRow, pageIdx: number): number { return pageIdx + 1 }
function hdReset() {
  hdLevel.value = undefined
  hdSubject.value = ''
  hdSearched.value = { L: undefined, S: '' }
}
// 等级颜色（与隐患表口径一致：重大红、较大橙、一般灰蓝）
function levelColor(lv: string): string {
  return lv === '重大隐患' ? '#f5222d' : lv === '较大隐患' ? '#fa8c16' : '#1677ff'
}
// 列宽按污水截图比例：序号/隐患主体/等级/关联隐患对象/隐患问题(最宽)/整改意见/评估单元
const hdCols = [
  { title: '序号', key: 'index', width: 62, align: 'center' as const },
  { title: '隐患主体', dataIndex: 'subj', key: 'subj', width: 150, align: 'center' as const, ellipsis: true },
  { title: '隐患等级', key: 'level', width: 96, align: 'center' as const },
  { title: '关联隐患对象', key: 'target', width: 110, align: 'center' as const },
  { title: '存在的隐患问题', dataIndex: 'desc', key: 'desc', align: 'center' as const },
  { title: '整改意见与建议', dataIndex: 'advice', key: 'advice', width: 250, align: 'center' as const },
  { title: '评估单元', dataIndex: 'unit', key: 'unit', width: 100, align: 'center' as const },
]

// ===== 编辑评估主体（污水同款：检查人逐人一行可增删，首行添加、后续行删除） =====
const subjectEditVisible = ref(false)
const subjectEditRow = ref<SubjectRow | null>(null)
const subjectEditCheckers = ref<string[]>([])
function openEditSubject(r: SubjectRow) {
  subjectEditRow.value = r
  subjectEditCheckers.value = r.checkers.length ? [...r.checkers] : ['']
  subjectEditVisible.value = true
}
function addCheckerRow() { subjectEditCheckers.value.push('') }
function removeCheckerRow(i: number) { subjectEditCheckers.value.splice(i, 1) }
function saveSubjectEdit() {
  if (subjectEditCheckers.value.some(s => !s)) { message.warning({ content: '请选择检查人！', class: 'sa-hint-toast' }); return }
  const names = [...subjectEditCheckers.value]
  if (new Set(names).size !== names.length) { message.warning({ content: '检查人不能重复！', class: 'sa-hint-toast' }); return }
  if (subjectEditRow.value) subjectEditRow.value.checkers = names
  persistCompile()
  subjectEditVisible.value = false
}

// ===== 删除排查表（×删除，污水同款：始终弹「消息提醒」确认，确认后同步清空编制内容） =====
function removeSubjectRow(r: SubjectRow) {
  Modal.confirm({
    title: '消息提醒',
    icon: h(ExclamationCircleFilled, { style: { color: '#fa8c16' } }),
    content: '删除排查表后所有的编制内容将同步删除，且无法恢复，请确认删除信息。',
    okText: '确定', cancelText: '取消',
    onOk() {
      state.value.subjects = state.value.subjects.filter(s => s.uid !== r.uid)
      delete state.value.sheets[r.uid]
      delete state.value.sheetEdited[r.uid]
      delete state.value.sheetOff[r.uid]
      delete state.value.hazards[r.uid]
      // 与选择评估对象联动：删除主体行的设施同步移出已选清单 → 该对象转为「本次未纳入评估」展示（仍可重新勾选恢复）
      if (state.value.selectedTargets) {
        state.value.selectedTargets = state.value.selectedTargets.filter(n => n !== r.subject)
      }
      persistCompile()
    },
  })
}

// ===== 编制检查表弹窗（污水同款：标题统一「编制检查表」，关闭回滚未保存内容） =====
const sheetVisible = ref(false)
const currentSheet = ref<SubjectRow | null>(null)
// 未填计数（是否产生隐患未选择的条数，展示在弹窗表格上方红色提示）
const sheetUnfilled = computed(() => sheetRows.value.filter(r => !r.ans.has).length)
const sheetSnapshot = ref<SheetAnswer[]>([])
const offSnapshot = ref<number[]>([])
function openSheet(row: SubjectRow) {
  const list = CHECKLIST_OF[row.sheetKey] || []
  if (!state.value.sheets[row.uid] || state.value.sheets[row.uid].length !== list.length) {
    state.value.sheets[row.uid] = list.map(() => ({ has: '', note: '', advice: '', photo: '' }))
  }
  sheetSnapshot.value = state.value.sheets[row.uid].map(a => ({ ...a }))
  offSnapshot.value = [...(state.value.sheetOff[row.uid] || [])]
  currentSheet.value = row
  sheetVisible.value = true
}
function cancelSheet() {
  if (currentSheet.value && state.value.sheets[currentSheet.value.uid]) {
    state.value.sheets[currentSheet.value.uid] = sheetSnapshot.value.map(a => ({ ...a }))
  }
  if (currentSheet.value) state.value.sheetOff[currentSheet.value.uid] = [...offSnapshot.value]
  adjustVisible.value = false
  sheetVisible.value = false
}
// 弹窗行（含答案引用 + 一级项目合并 span）
interface SheetRow { __idx: number; group: string; item: string; desc: string; level: string; ans: SheetAnswer; groupSpan: number }
const sheetRows = computed<SheetRow[]>(() => {
  const row = currentSheet.value
  if (!row) return []
  const list = CHECKLIST_OF[row.sheetKey] || []
  if (!state.value.sheets[row.uid] || state.value.sheets[row.uid].length !== list.length) {
    state.value.sheets[row.uid] = list.map(() => ({ has: '', note: '', advice: '', photo: '' }))
  }
  const answers = state.value.sheets[row.uid] || []
  const off = new Set(state.value.sheetOff[row.uid] || [])
  return list.map((it, i) => ({
    __idx: i, group: it.group, item: it.item, desc: it.desc, level: it.level,
    ans: answers[i] || { has: '', note: '' }, groupSpan: 0,
  })).filter((r, i) => !off.has(i))
})
// 计算弹窗内一级评估项目合并 span
const sheetCols = computed(() => {
  const rows = sheetRows.value
  let i = 0
  while (i < rows.length) {
    let j = i
    while (j < rows.length && rows[j].group === rows[i].group) j++
    rows[i].groupSpan = j - i
    for (let k = i + 1; k < j; k++) rows[k].groupSpan = 0
    i = j
  }
  return [
    { title: '一级评估项目', dataIndex: 'group', key: 'group', width: 192, align: 'center', customCell: (r: SheetRow) => ({ rowSpan: r.groupSpan }) },
    { title: '二级评估项目', dataIndex: 'item', key: 'item', width: 192, align: 'center' },
    { title: '隐患问题分类', dataIndex: 'level', key: 'level', width: 192, align: 'center' },
    { title: '隐患问题描述', dataIndex: 'desc', key: 'desc', width: 192, align: 'center' },
    { title: '是否产生隐患', key: 'has', width: 192, align: 'center' },
    { title: '情况说明', key: 'note', align: 'center' },
  ]
  // 列结构按污水线上实测对齐（el-dialog 1200px、6 列均分各≈16.7%、表头与内容全部居中）：
  // 不再展示检查方式，检查内容→隐患问题描述、隐患等级→隐患问题分类，情况说明列自适应占余量
})
// 草稿：不校验直接保存当前进度（已编制状态，可随时续编）
function saveSheetDraft() {
  const row = currentSheet.value
  if (!row) return
  state.value.sheetEdited[row.uid] = true
  persistCompile()
  sheetVisible.value = false
}
// 保存：是否产生隐患逐项必填，产生隐患的条目必须填写情况说明（污水同款）
function saveSheet() {
  const row = currentSheet.value
  if (!row) return
  const off = new Set(state.value.sheetOff[row.uid] || [])
  const visible = (state.value.sheets[row.uid] || []).filter((_, i) => !off.has(i))
  const unfilled = visible.filter(a => !a.has).length
  if (unfilled > 0) { message.warning({ content: `检查表还有${unfilled}项未填，请逐项选择是否产生隐患！`, class: 'sa-hint-toast' }); return }
  const missing = visible.some(a => a.has === '是' && !a.note.trim())
  if (missing) { message.warning({ content: '存在产生隐患的条目未填写情况说明！', class: 'sa-hint-toast' }); return }
  // 隐患与整改意见表：选「是」的检查项必须填写整改意见和建议（污水同款）
  const missingAdvice = visible.some(a => a.has === '是' && !a.advice.trim())
  if (missingAdvice) { message.warning({ content: '存在产生隐患的检查项未填写整改意见和建议！', class: 'sa-hint-toast' }); return }
  const extras = state.value.hazards[row.uid] || []
  if (extras.some(x => !x.level || !x.desc.trim() || !x.advice.trim())) { message.warning({ content: '检查范围外的隐患信息填写不完整，请补全隐患问题分类、存在的隐患问题及整改意见！', class: 'sa-hint-toast' }); return }
  state.value.sheetEdited[row.uid] = true
  persistCompile()
  sheetVisible.value = false
}

// ===== 检查项调整弹窗（污水同款：必查=重大/较大隐患项固定检查、不显示开关；非必查项可手动关闭，关闭后从检查表移除） =====
const adjustVisible = ref(false)
const adjustTemp = ref<number[]>([])
interface AdjustRow { idx: number; group: string; item: string; desc: string; must: boolean }
const adjustRows = computed<AdjustRow[]>(() => {
  const row = currentSheet.value
  if (!row) return []
  const list = CHECKLIST_OF[row.sheetKey] || []
  return list.map((it, i) => ({ idx: i, group: it.group, item: it.item, desc: it.desc, must: it.level === '重大隐患' || it.level === '较大隐患' }))
})
const adjustCols = computed(() => {
  const rows = adjustRows.value
  const spans: number[] = []
  let i = 0
  while (i < rows.length) {
    let j = i
    while (j < rows.length && rows[j].group === rows[i].group) j++
    spans[i] = j - i
    for (let k = i + 1; k < j; k++) spans[k] = 0
    i = j
  }
  return [
    { title: '一级评估项目', dataIndex: 'group', key: 'group', width: 288, align: 'center', customCell: (r: AdjustRow) => ({ rowSpan: spans[r.idx] ?? 1 }) },
    { title: '二级评估项目', dataIndex: 'item', key: 'item', width: 288, align: 'center' },
    { title: '隐患问题描述', dataIndex: 'desc', key: 'desc', align: 'center' },
    { title: '是否检查', key: 'switch', width: 288, align: 'center' },
  ]
  // 4 列近均分对齐污水（1200px 弹窗实测各列约282px），隐患问题描述列自适应占余量
})
function openAdjust() {
  adjustTemp.value = [...(state.value.sheetOff[currentSheet.value?.uid || ''] || [])]
  adjustVisible.value = true
}
function cancelAdjust() { adjustVisible.value = false }
function saveAdjust() {
  if (currentSheet.value) state.value.sheetOff[currentSheet.value.uid] = [...adjustTemp.value]
  adjustVisible.value = false
}
function toggleAdjust(idx: number, on: boolean) {
  adjustTemp.value = adjustTemp.value.filter(i => i !== idx)
  if (!on) adjustTemp.value.push(idx)
}

// ===== 隐患与整改意见表（污水同款：检查项选「是」自动生成行并须填写整改意见；可添加检查范围外的隐患） =====
interface HazardRow { seq: number; kind: 'check' | 'extra'; key: string; level: string; desc: string; advice: string; photo: string; hid: number; ans?: SheetAnswer; src?: ExtraHazard }
let hazardSeq = 1
const hazardRows = computed<HazardRow[]>(() => {
  const row = currentSheet.value
  if (!row) return []
  const list = CHECKLIST_OF[row.sheetKey] || []
  const answers = state.value.sheets[row.uid] || []
  const off = new Set(state.value.sheetOff[row.uid] || [])
  const rows: HazardRow[] = []
  let seq = 0
  list.forEach((it, i) => {
    if (off.has(i)) return
    const a = answers[i]
    if (a && a.has === '是') rows.push({ seq: ++seq, kind: 'check', key: `c${i}`, level: it.level, desc: it.desc, advice: a.advice, photo: a.photo, hid: 0, ans: a })
  })
  ;(state.value.hazards[row.uid] || []).forEach(x => {
    rows.push({ seq: ++seq, kind: 'extra', key: `x${x.hid}`, level: x.level, desc: x.desc, advice: x.advice, photo: x.photo, hid: x.hid, src: x })
  })
  return rows
})
// 列宽按污水实测：序号55/分类·问题·建议·附件各231/操作150，全列居中，问题列自适应占余量
const hazardCols = [
  { title: '序号', dataIndex: 'seq', key: 'seq', width: 56, align: 'center' },
  { title: '隐患问题分类', key: 'level', width: 228, align: 'center' },
  { title: '存在的隐患问题', key: 'desc', align: 'center' },
  { title: '整改意见和建议', key: 'advice', width: 228, align: 'center' },
  { title: '附件（照片）', key: 'photo', width: 228, align: 'center' },
  { title: '操作', key: 'op', width: 148, align: 'center' },
]
// 附件照片：文件名入本地状态，图片内容存会话内存（避免 localStorage 膨胀），点击文件名可预览
const photoPreviewMap: Record<string, string> = {}
function hazardPhotoKey(r: HazardRow): string { return `${currentSheet.value?.uid || ''}||${r.key}` }
function setHazardPhoto(r: HazardRow, f: File): boolean {
  const name = f.name || '照片.png'
  if (r.kind === 'check' && r.ans) r.ans.photo = name
  else if (r.src) r.src.photo = name
  const reader = new FileReader()
  reader.onload = () => { if (typeof reader.result === 'string') photoPreviewMap[hazardPhotoKey(r)] = reader.result }
  reader.readAsDataURL(f)
  return false
}
function clearHazardPhoto(r: HazardRow) {
  if (r.kind === 'check' && r.ans) r.ans.photo = ''
  else if (r.src) r.src.photo = ''
  delete photoPreviewMap[hazardPhotoKey(r)]
}
function previewHazardPhoto(r: HazardRow) {
  // 预览优先级：本会话真实上传内容 → 演示映射图（一键填报登记，随编制状态持久化，校对/审核端同样可看）
  const url = photoPreviewMap[hazardPhotoKey(r)] || state.value.images[r.photo]
  if (url) Modal.info({ title: '附件预览', width: 640, content: h('img', { src: url, style: { width: '100%', borderRadius: '4px' } }) })
  else Modal.info({ title: '附件预览', content: h('p', `附件：${r.photo}（本次会话未上传图片内容，重新上传后可预览）`) })
}
function addExtraHazard() {
  const uid = currentSheet.value?.uid
  if (!uid) return
  if (!state.value.hazards[uid]) state.value.hazards[uid] = []
  state.value.hazards[uid].push({ hid: ++hazardSeq, level: '', desc: '', advice: '', photo: '' })
}
function removeExtraHazard(r: HazardRow) {
  const uid = currentSheet.value?.uid
  if (!uid || !r.src) return
  state.value.hazards[uid] = (state.value.hazards[uid] || []).filter(x => x.hid !== r.hid)
}

// ===== 评估对象明细（树状：大类→设施类型→设施，与政府端/列表页同款） =====
const targetsVisible = ref(false)
// 大类归并口径（与政府端一致）：城市桥梁/人行天桥→桥梁；城市隧道/人行地道/下穿通道→隧道
function bigCategoryOf(type: string): '道路' | '桥梁' | '隧道' {
  if (type === '城市道路') return '道路'
  if (['城市桥梁', '人行天桥'].includes(type)) return '桥梁'
  return '隧道'
}
// 类型固定顺序（大类内）：城市道路｜城市桥梁、人行天桥｜城市隧道、人行地道
const TYPE_ORDER = ['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道']
const targetsTreeData = computed(() => {
  const targets = task.value?.targets || []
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
const targetsTitle = computed(() => task.value ? `评估对象列表（${task.value.unitName}，共${task.value.targets.length}条）` : '评估对象列表')
// 评估对象类型汇总文案（与列表页同款）：如「人行天桥/城市桥梁」
function targetTypeText(t: { targets: string[] }): string {
  const types = [...new Set(t.targets.map(n => typeOf(n)))]
  return types.length ? types.join('/') : ''
}

// 编制完成度：基础信息必填齐全 + 编制信息至少一个评估主体且全部检查表已编制（材料信息为演示占位，不阻断）
const compileDone = computed(() => {
  const f = form.value
  const basicsOk = !!(f.editorName && f.leaderName && f.evalStart && f.evalEnd && f.evalStart <= f.evalEnd)
  const subjects = state.value.subjects
  const sheetsOk = subjects.length > 0 && subjects.every(s => !!state.value.sheetEdited[s.uid])
  return basicsOk && sheetsOk
})
// 未完成时点击置灰按钮，给出第一处未填写项提示（toast 样式对齐污水系统：浅米黄底 + 橙色感叹号，专属类避免影响全局 message）
function warnToast(text: string) {
  message.warning({ content: text, class: 'sa-hint-toast' })
}
function hintUnfinished() {
  const f = form.value
  if (!f.editorName) return warnToast('请选择报告编制人！')
  if (!f.leaderName) return warnToast('请选择项目负责人！')
  if (!f.evalStart || !f.evalEnd) return warnToast('请选择评估期限！')
  if (f.evalStart > f.evalEnd) return warnToast('评估期限起始日期不能晚于结束日期！')
  const subjects = state.value.subjects
  if (!subjects.length) return warnToast('请先在编制信息中开启检查表并配置评估主体！')
  if (subjects.some(s => !state.value.sheetEdited[s.uid])) return warnToast('存在未完成编制的检查表，请逐个完成后再提交！')
}

// ===== 一键填报（演示专用按钮，勿开发为正式功能）：一键填满全部必填项，使状态按钮直接进入可提交校核态 =====
// 覆盖：基础信息（项目负责人/评估期限）+ 编制表单「是否检查」全开并补齐默认主体 + 全部检查表按密度计划编制完成 + 检查人默认分配；
// 已填过的字段/已编制主体会被标准化覆盖（检查表统一重置为「否」后按计划重新分配隐患）
function oneClickFill() {
  if (!task.value) return
  const f = form.value
  // 基础信息：编制人/项目负责人取候选首位（项目负责人已按导则口径过滤），评估期限默认近一年（一年前至今天）
  if (!f.editorName) f.editorName = editorOptions[0]?.name || '郑辉'
  if (!f.leaderName) f.leaderName = leaderOptions[0]?.name
  if (!f.evalStart || !f.evalEnd) {
    const p = (n: number) => String(n).padStart(2, '0')
    const now = new Date()
    const start = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
    f.evalStart = `${start.getFullYear()}-${p(start.getMonth() + 1)}-${p(start.getDate())}`
    f.evalEnd = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
  }
  // 重要风险源识别：档案条件自动判定预填（桥梁Ⅱ/Ⅲ类养护C/D级或超30年、隧道D/E级或超30年）；
  // 已有行（自动预填/用户录入）只补缺失的点位（取线路上中段一点），保证一键填报后可直接提交
  if (!state.value.riskIdentify.length) {
    const autos = autoRiskRowsOf(task.value.targets, task.value?.region || '')
    autos.forEach(a => {
      state.value.riskIdentify.push({ id: nextRiskId(), source: a.source, location: a.location, facType: riskTypeOfFacility(a.facility), big: [a.big], small: [a.small], facility: a.facility, lng: null, lat: null, photos: [] })
    })
    state.value.riskIdentifyAuto = true
  }
  state.value.riskIdentify.forEach(r => {
    if (r.lng == null && r.lat == null && r.facility) {
      const route = facilityRouteOf(r.facility, task.value.region, typeOf(r.facility))
      const mid = route[Math.floor(route.length / 2)]
      r.lng = mid[0]
      r.lat = mid[1]
    }
    // 现场照片：无照片的行按设施类型补一张演示现场图（道路裂缝/桥梁伸缩缝/隧道渗漏）
    if (!(r.photos || []).length) {
      const poolIdx = r.facType === '道路' ? 0 : r.facType === '隧道' ? 2 : 1
      r.photos = [allocDemoImage(PHOTO_POOL, poolIdx)]
    }
  })
  // 评估对象选择：风险源设施全部纳入 + 其余均匀抽取30%
  const riskSet = new Set(state.value.riskIdentify.map(r => r.facility))
  const rest = task.value.targets.filter(n => !riskSet.has(n))
  const take = Math.round(rest.length * 0.3)
  const pickedRest = new Set<string>()
  for (let i = 0; i < take; i++) pickedRest.add(rest[Math.floor(i * rest.length / Math.max(1, take))])
  state.value.selectedTargets = task.value.targets.filter(n => riskSet.has(n) || pickedRest.has(n))
  // 编制表单：是否检查全部打开，主体按已选评估对象生成（含安全管理主体）
  configRows.value.forEach(r => { state.value.enabled[r.key] = true })
  applySelectedToSubjects()
  // 全部检查表：默认逐项「否」，再按密度计划制造演示隐患（与各端详情播种同源同口径）：
  // 总隐患数≈评估对象数×90%、重大隐患数≈10%、重要风险源数≈15%（锚点主体保留精写种子）
  // 检查人：本单位现场检查人员轮流担任（排除报告编制人郑辉——编制与现场检查分离，数据更贴近实际）
  const checkers = checkerStaffOptions.map(s => s.name).filter(n => n !== '郑辉')
  const plan = buildDensityPlan(task.value)
  const subs = state.value.subjects
  subs.forEach((s, si) => {
    const list = CHECKLIST_OF[s.sheetKey] || []
    const answers: SheetAnswer[] = list.map(() => ({ has: '否', note: '', advice: '', photo: '' }))
    const used = new Set<number>()
    const markHazard = (idx: number) => {
      if (idx < 0) return
      used.add(idx)
      const it = list[idx]
      answers[idx] = {
        has: '是',
        note: it.method.includes('现场')
          ? `经现场检查发现，${it.desc}，已拍照留档并当场告知管养单位。`
          : `经查阅台账资料核实，${it.desc}，已向管养单位现场反馈确认。`,
        advice: it.level === '重大隐患'
          ? '建议立即设置警示隔离措施并组织处置，15日内完成整改闭环，整改期间加密巡查频次。'
          : it.level === '较大隐患'
            ? '建议限期落实整改并同步完善台账记录，整改完成前加强跟踪复核。'
            : '建议列入本年度养护维修计划限期整改，整改完成前加强日常巡查。',
        photo: allocDemoImage(PHOTO_POOL),
      }
    }
    // 锚点主体按精写 desc 标记；其余按计划等级列表逐条取候选（同主体多条检查项不重复，与种子端同式）
    const anchorDescs = plan.anchorDescs[s.subject]
    if (anchorDescs?.length) {
      anchorDescs.forEach(desc => markHazard(list.findIndex(it => it.desc === desc)))
    } else {
      const levels = plan.assign[s.uid] || []
      levels.forEach((level, j) => {
        const cand = list.map((it, i) => ({ it, i })).filter(x => x.it.level === level && !used.has(x.i))
        if (!cand.length) return // 该等级候选已耗尽：跳过（每表各等级候选充足，实际不会触发）
        markHazard(cand[(si + task.value!.id * 3 + j) % cand.length].i)
      })
    }
    state.value.sheets[s.uid] = answers
    state.value.sheetEdited[s.uid] = true
    state.value.sheetOff[s.uid] = []
    // 检查范围外隐患：仅安全管理主体 1 条（计入隐患合计，隐患管理演示种子键对齐）
    if (s.sheetKey === 'mgmt') {
      state.value.hazards[s.uid] = [
        { hid: ++hazardSeq, level: '一般隐患', desc: '应急物资台账与实物不符，部分防汛物资已超过保质期', advice: '建议一个月内完成应急物资盘点与补充，并建立季度核查机制', photo: allocDemoImage(PHOTO_POOL, 3) },
      ]
    } else {
      state.value.hazards[s.uid] = []
    }
    if (checkers.length) s.checkers = [checkers[si % checkers.length]]
    state.value.risks[s.uid] = []
  })
  // 风险源：由识别表映射（新流程口径：风险源仅来自前置识别环节，其余主体不再生成通用标注）
  syncRisksFromIdentify()
  // 附图信息：每类图预置演示文件（重点设施图 3 张，其余各 2 张；同类型对应同一张分布图，文件名登记可预览映射）
  state.value.figures = FIGURE_NAMES.map((_, i) => Array.from({ length: i === 3 ? 3 : 2 }, () => allocDemoImage(FIGURE_POOL, i)))
  persistCompile()
  message.success({ content: '一键填报完成：必填项与演示隐患数据已全部填充，可直接提交校核。', class: 'sa-hint-toast' })
}

// 一键清除（演示按钮配套）：清空一键填报的全部内容，恢复未编制初始态（基础信息必填清空 + 编制信息全重置）
function oneClickClear() {
  const f = form.value
  f.leaderName = undefined
  f.evalStart = ''
  f.evalEnd = ''
  state.value.enabled = {}
  state.value.subjects = []
  state.value.sheets = {}
  state.value.sheetEdited = {}
  state.value.sheetOff = {}
  state.value.hazards = {}
  state.value.risks = {}
  state.value.figures = [[], [], [], []]
  state.value.images = {}
  state.value.riskIdentify = []
  state.value.riskIdentifyAuto = false
  state.value.selectedTargets = null
  persistCompile()
  message.success({ content: '已清除全部填报内容，恢复未编制初始状态。', class: 'sa-hint-toast' })
}

const finishVisible = ref(false)
const finishChecker = ref<string | undefined>(undefined)
function openFinish() {
  const f = form.value
  if (!f.leaderName) { Modal.warning({ title: '提示', content: '请选择项目负责人。' }); return }
  if (!f.evalStart || !f.evalEnd) { Modal.warning({ title: '提示', content: '请选择评估期限（起止日期）。' }); return }
  if (!f.editorName) { Modal.warning({ title: '提示', content: '请选择报告编制人。' }); return }
  if (f.evalStart > f.evalEnd) { Modal.warning({ title: '提示', content: '评估期限起始日期不能晚于结束日期。' }); return }
  finishChecker.value = task.value?.checkerName || undefined
  finishVisible.value = true
}
function confirmFinish() {
  if (!finishChecker.value) { Modal.warning({ title: '提示', content: '请选择报告校核人。' }); return }
  if (!task.value) return
  store.submitCheck(task.value.id, { ...form.value, checkerName: finishChecker.value, submitTime: nowText() })
  finishVisible.value = false
  Modal.success({
    title: '提交成功', content: `任务已提交校对（校核人：${finishChecker.value}），已流转至校对人端，请在安全评估管理列表关注流转状态。`,
    onOk() { goBack() },
  })
}
// ===== 校对处理（校对人端 check 模式）：提交审核结果，弹窗交互对齐污水（通过→选审核人 / 驳回→意见反馈退回编制人） =====
const auditorOptions = staffOfRole(CURRENT_ORG, '报告审核')
const checkModalVisible = ref(false)
const checkChoice = ref<'通过' | '驳回'>('通过')
const checkAuditor = ref<string | undefined>(undefined)
const checkOpinionText = ref('')
function openCheckModal() {
  checkChoice.value = '通过'
  checkAuditor.value = task.value?.auditorName || undefined
  checkOpinionText.value = ''
  checkModalVisible.value = true
}
function submitCheckResult() {
  if (!task.value) return
  if (checkChoice.value === '通过' && !checkAuditor.value) return warnToast('请选择审核人员！')
  if (checkChoice.value === '驳回' && !checkOpinionText.value.trim()) return warnToast('请填写意见反馈！')
  store.checkTask(task.value.id, {
    pass: checkChoice.value === '通过',
    auditorName: checkAuditor.value,
    opinion: checkOpinionText.value.trim(),
    time: nowText(),
  })
  checkModalVisible.value = false
  Modal.success({
    title: '提交成功',
    content: checkChoice.value === '通过'
      ? `校对已通过，任务已提交审核（审核人：${checkAuditor.value}），请在安全评估管理列表关注流转状态。`
      : '校对已驳回，任务已退回报告编制人重新编制，意见反馈已同步至编制端。',
    onOk() { goBack() },
  })
}

// ===== 审核处理（审核人端 audit 模式）：提交审核结果，弹窗交互对齐污水（通过无附加字段 / 驳回→意见反馈退回编制人） =====
const auditModalVisible = ref(false)
const auditChoice = ref<'通过' | '驳回'>('通过')
const auditOpinionText = ref('')
function openAuditModal() {
  auditChoice.value = '通过'
  auditOpinionText.value = ''
  auditModalVisible.value = true
}
function submitAuditResult() {
  if (!task.value) return
  if (auditChoice.value === '驳回' && !auditOpinionText.value.trim()) return warnToast('请填写意见反馈！')
  store.auditTask(task.value.id, {
    pass: auditChoice.value === '通过',
    opinion: auditOpinionText.value.trim(),
    time: nowText(),
  })
  auditModalVisible.value = false
  Modal.success({
    title: '提交成功',
    content: auditChoice.value === '通过'
      ? '审核已通过，任务已完成三级签署并将安评报告归档，可在安全评估管理列表查看。'
      : '审核已驳回，任务已退回报告编制人重新编制，意见反馈已同步至编制端。',
    onOk() { goBack() },
  })
}

// 当前时间（YYYY-MM-DD HH:mm:ss，送审时间记录）
function nowText(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function goBack() {
  // 政府端记录/任务详情：分别返回政府端对应列表
  if (govTaskCtx) {
    router.push('/sa-auth-task')
    return
  }
  if (govRecordCtx) {
    router.push('/sa-record-manage')
    return
  }
  const saRole = route.meta.saRole as string
  const root = saRole === 'checker' ? '/sa-checker' : saRole === 'auditor' ? '/sa-auditor' : saRole === 'maintainer' ? '/sa-maintainer' : saRole === 'org' ? '/sa-org' : saRole === 'leader' ? '/sa-leader' : '/sa-editor'
  const base = `${root}/result`
  router.push(base)
}

// 审核信息结果颜色：通过绿、驳回红（其余灰黑）
function resultClass(r?: string): string[] {
  return r === '通过' ? ['audit-result', 'pass'] : r === '驳回' ? ['audit-result', 'reject'] : ['audit-result']
}

// 编制数据兑底：任何已提交阶段任务打开详情/编制页时，无本机数据则按种子构建（与隐患归集同源）
// 种子构建器（saHazardData）不带新流程字段，赋值前补齐兑底，避免 riskIdentify/selectedTargets 为 undefined
if (!window.localStorage.getItem(COMPILE_KEY)) {
  const seeded = ensureDetailCompile(task.value) as Record<string, unknown> | null
  if (seeded) {
    if (!Array.isArray(seeded.riskIdentify)) seeded.riskIdentify = []
    if (typeof seeded.riskIdentifyAuto !== 'boolean') seeded.riskIdentifyAuto = false
    if (!Array.isArray(seeded.selectedTargets)) seeded.selectedTargets = null
    state.value = seeded as unknown as typeof state.value
  }
}

// 附件演示数据（已提交阶段任务预置；报告类附件仅审核通过已上传时展示）
if (taskSubmittedOnce(task.value || { status: '' }) && !materialFiles.value.length) {
  const t = task.value!
  materialFiles.value = [
    { type: '安全评估委托合同', files: `${t.year}年度安全评估委托合同.pdf` },
    { type: '设施定期检测报告', files: `${t.year}年度道桥隧设施定期检测报告.pdf` },
    ...(t.reportUploaded === '是' ? [{ type: '安全评估报告', files: `${t.year}年度安全评估报告（盖章版）.pdf` }] : []),
  ]
}
</script>

<style scoped lang="scss">
.editor-edit-page { background: #fff; border-radius: 8px; padding: 20px; }
.edit-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid #f0f0f0;
  .head-left { display: flex; align-items: center; gap: 12px; }
  .edit-title { font-size: 16px; font-weight: 600; color: rgba(0, 0, 0, 0.85); } }
// 提交校核状态按钮：未完成置灰但保持可点击（点击出未填写项提示）；完成后浅蓝底蓝字
.head-actions {
  // 演示专用一键填报：橙色虚线边框低调标识（非正式功能）
  .btn-demo-fill { background: #fff; border: 1px dashed #e6a23c; color: #e6a23c; margin-right: 12px; cursor: pointer;
    &:hover { background: #fdf6ec; border-color: #cf8a26; color: #cf8a26; } }
  // 清除态：同款虚线边框，红色系标识清除语义
  .btn-demo-clear { border-color: #ff7875; color: #ff7875;
    &:hover { background: #fff1f0; border-color: #ff4d4f; color: #ff4d4f; } }
  .btn-unfinish { background: #f5f5f5; border-color: #f5f5f5; color: rgba(0, 0, 0, 0.35); cursor: pointer;
    &:hover { background: #f5f5f5; border-color: #f5f5f5; color: rgba(0, 0, 0, 0.45); } }
  .btn-finish { background: #e6f4ff; border-color: #91caff; color: #1677ff; font-weight: 500;
    &:hover { background: #d6ecff; border-color: #6ec1ff; color: #0958d9; } }
}
.card-block { border: 1px solid #f0f0f0; border-radius: 6px; padding: 16px; margin-bottom: 16px; }
.block-title { font-size: 14px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 14px; padding-left: 8px; border-left: 3px solid #1677ff; }
// 只读字段统一用禁用态输入框展示（与可编辑控件风格一致）；明细链接在置灰输入框内保持可点
.basic-form :deep(.ant-input-disabled) .ant-input-suffix { opacity: 1; }
.range-sep { margin: 0 8px; color: rgba(0, 0, 0, 0.45); }
.slot-box { padding: 48px 0; }
// 校对模式操作区（污水同款：校对详情页底部按钮居中）
// 审核模式操作区同上（check-footer 复用）
.check-footer { display: flex; justify-content: center; margin-top: 16px; padding-top: 18px; border-top: 1px solid #f0f0f0; }
// 审核信息结果颜色
.audit-result { &.pass { color: #52c41a; font-weight: 500; } &.reject { color: #ff4d4f; font-weight: 500; } }
// 材料信息：三段式（基本概况/附图/附件）
.mat-sec { margin-bottom: 20px;
  &:last-child { margin-bottom: 4px; }
  .mat-sec-title { font-size: 13.5px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 10px; }
  .mat-row { display: flex; align-items: center; gap: 16px; margin-bottom: 10px; }
  .mat-label { font-size: 13.5px; color: rgba(0, 0, 0, 0.75); }
  .mat-link { color: #1677ff; font-size: 13.5px; }
  .mat-btn { min-width: 0; } }
// 附图上传：单列纵排（污水同款）：文字在上；已上传文件卡片与上传按钮同行并排、留白均匀（样式对齐线上系统）
.fig-upload-group { display: block; margin-bottom: 4px; }
.fig-upload-item { margin-bottom: 14px;
  &:last-child { margin-bottom: 0; }
  .fig-label { font-size: 13.5px; color: rgba(0, 0, 0, 0.75); margin-bottom: 6px; line-height: 1.5; } }
.fig-files-row { display: flex; align-items: center; flex-wrap: wrap; gap: 12px;
  .fig-btn { display: inline-block; width: auto; min-width: 140px; padding: 7px 28px; background: #4096ff; color: #fff; border: none; border-radius: 8px; font-size: 13.5px; font-weight: 500; cursor: pointer;
    &:hover { background: #69b1ff; }
    &:active { background: #1677ff; } }
  .fig-file-card { display: inline-flex; align-items: center; gap: 6px; max-width: 360px; padding: 6px 12px; background: #fff; border: 1px solid #e8e8e8; border-radius: 6px;
    .ffc-icon { color: rgba(0, 0, 0, 0.45); font-size: 15px; flex-shrink: 0; }
    .ffc-name { color: #1677ff; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }
    .ffc-del { color: #ff4d4f; font-size: 13px; cursor: pointer; flex-shrink: 0; } }
  .fig-link { display: inline-block; padding: 6px 14px; border: 1px dashed #91caff; border-radius: 8px; color: #1677ff; font-size: 13.5px; } }
// 编制信息（污水同款）：标题行 + 隐患合计米黄底橙框长条 + 单元表 + 橙色编制表单按钮
.compile-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.compile-form-btn { background: #e6a23c; color: #fff; border: none; border-radius: 6px; padding: 7px 22px; font-size: 13.5px; font-weight: 500; cursor: pointer;
  &:hover { background: #f0a94e; }
  &:active { background: #cf8a26; } }
.hazard-stat-bar { display: flex; align-items: center; justify-content: space-between; border: 1px solid #f3d19e; background: #fdf6ec; border-radius: 4px; padding: 8px 14px; margin-bottom: 12px; font-size: 13.5px; color: rgba(0, 0, 0, 0.75);
  b { color: #f5222d; font-size: 15px; padding: 0 2px; }
  .stat-sep { margin: 0 10px; color: rgba(0, 0, 0, 0.25); } }
.compile-tip { margin-top: 6px; font-size: 12px; color: #999; line-height: 1.6; }
// 编制检查表弹窗：表格上方「检查表 N项未填」提示行（污水同款）
.sheet-head-line { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; font-size: 13.5px; color: rgba(0, 0, 0, 0.85);
  .sh-unfilled { margin-left: 8px; color: #f5222d; font-size: 12.5px; } }
.sheet-footer { display: flex; justify-content: center; margin-top: 14px; }
// 隐患与整改意见表（污水同款）
.hazard-section-title { display: flex; align-items: center; justify-content: space-between; margin: 14px 0 10px; font-size: 14px; font-weight: 600; color: rgba(0, 0, 0, 0.85); }
.hz-photo-link { color: #1677ff; margin-right: 6px; }
.hz-photo-del { color: #f5222d; cursor: pointer; }
.hz-ops { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.hz-op-link { color: #1677ff; }
// 编辑评估主体弹窗（污水同款）
.subj-unit-block { background: #f5f5f5; border-radius: 4px; padding: 8px 12px; margin-bottom: 12px; font-size: 13.5px; color: rgba(0, 0, 0, 0.65); }
.checker-field { display: flex; align-items: flex-start; margin-top: 4px; }
.checker-label { flex: 0 0 auto; padding: 5px 4px 0 0; font-size: 13.5px; color: rgba(0, 0, 0, 0.85); }
.checker-rows { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.checker-row { display: flex; align-items: center; gap: 8px; }
.checker-del { background: #ff7875; border-color: #ff7875; color: #fff; }
.subject-edit-footer { display: flex; justify-content: center; margin-top: 18px; }
// 审核信息（提交校核后进度节点，污水同款：蓝色圆勾 + 灰色说明行）
.audit-title { margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #f0f0f0; }
.audit-node { display: flex; align-items: flex-start; gap: 10px;
  & + .audit-node { margin-top: 18px; } }
.audit-icon { color: #1677ff; font-size: 20px; margin-top: 2px; }
.audit-text {
  .audit-name { font-size: 14px; color: rgba(0, 0, 0, 0.85); }
  .audit-desc { margin-top: 2px; font-size: 12.5px; color: rgba(0, 0, 0, 0.45); } }
// 完成编制弹窗：校对人卡片（污水同款：白底圆角阴影，姓名左 + 手机号右，选中蓝色高亮）
.checker-cards { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
.checker-card { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: #fff; border: 1px solid #f0f0f0; border-radius: 8px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06); cursor: pointer;
  .cc-name { font-size: 14.5px; font-weight: 500; color: rgba(0, 0, 0, 0.85); }
  .cc-phone { font-size: 13px; color: rgba(0, 0, 0, 0.55); }
  &:hover { border-color: #91caff; }
  &.selected { border-color: #1677ff; background: #e6f4ff; } }
// 编制信息分组表（污水同款）：分组标题 + 五列主体表
.subject-group { margin-top: 14px;
  // 四列表头文字居中（污水同款）
  &:deep(.ant-table-thead > tr > th) { text-align: center !important; }
  &:deep(.ant-table-thead > tr > th .ant-table-column-title) { display: inline-block; }
}
.subject-group-title { font-size: 13.5px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 8px; }
.unit-cell { padding: 2px 0;
  .unit-name-line { display: flex; align-items: center; gap: 10px; }
  .del-link { color: #f5222d; font-size: 12.5px; white-space: nowrap; } }
.subject-cell { line-height: 1.9; font-size: 13.5px;
  // 已选行：主体名+等级居左，检查人/编制人/图标靠右（超宽自动折行）
  .subject-line { display: flex; align-items: center; flex-wrap: wrap; column-gap: 10px; row-gap: 2px;
    .line-left { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .line-right { display: flex; align-items: center; gap: 10px; margin-left: auto; flex-wrap: wrap; }
    .subject-name { font-weight: 500; color: rgba(0, 0, 0, 0.85); margin-bottom: 0; }
    // 等级标签：按设施类型彩色底色（道路蓝/桥梁绿/隧道橙），加粗更显眼（深一档色阶强化对比）
    .subject-grade { padding: 0 7px; border-radius: 3px; font-size: 12px; font-weight: 600; line-height: 19px; white-space: nowrap; border: 1px solid;
      &.g-road { background: #d6ecff; border-color: #69b1ff; color: #0958d9; }
      &.g-bridge { background: #dcf3c8; border-color: #95de64; color: #237804; }
      &.g-tunnel { background: #ffe7ba; border-color: #ffc069; color: #ad4e00; } }
    .line-dim { color: rgba(0, 0, 0, 0.65); white-space: nowrap; } }
  .op-icon { cursor: pointer; font-size: 13px;
    &.edit { color: #1677ff; }
    &.del { color: #f5222d; } } }
.hazard-red { color: #f5222d; font-weight: 500; }
// 总隐患数/重大隐患数列：数值居中
.hazard-cell { text-align: center; }
// 隐患数值链接：红色数值加下划线悬停强调（主体行与合计条共用）
.hz-num-link { color: #f5222d; cursor: pointer;
  &:hover { text-decoration: underline; } }
// 重要风险源数量链接（橙色，与红色隐患数区分）；合计栏 b 标签需提优先级盖过 .hazard-stat-bar b 红色规则
.risk-num-link, .hazard-stat-bar b.risk-total-link { color: #e6a23c; font-weight: 500; cursor: pointer;
  &:hover { text-decoration: underline; } }
// 风险源列表弹窗头部信息条
.risk-list-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; font-size: 13.5px; color: rgba(0, 0, 0, 0.75);
  .rl-type { color: rgba(0, 0, 0, 0.45); }
  .rl-count { margin-left: auto; b { color: #e6a23c; font-size: 15px; } } }
// 列表小类列：逐条编号分行（全文可见）
.rl-small-list { color: rgba(0, 0, 0, 0.65); line-height: 21px;
  div + div { margin-top: 2px; }
  div { word-break: break-all; } }
// 隐患详情弹窗：蓝字标题+短下划线（污水同款）、筛选行、底部居中关闭
.hd-title { font-size: 16px; font-weight: 600; color: #1677ff; line-height: 1.2; padding-top: 2px;
  .hd-title-line { width: 64px; height: 3px; background: #1677ff; border-radius: 2px; margin-top: 6px; } }
.hd-search { display: flex; align-items: center; flex-wrap: wrap; gap: 0 8px; margin-bottom: 14px;
  .hd-label { font-size: 13.5px; color: rgba(0, 0, 0, 0.85); } }
.hd-footer { display: flex; justify-content: center; margin-top: 16px; }
// 查看模式「检查表」蓝色可点（无下划线，对齐污水）
.content-link { color: #1677ff; font-weight: 500; cursor: pointer; }
// 只读端「重要风险源识别」：有标注（≥1）红色可点进地图，无标注（0）黑色不可点
.risk-view { color: rgba(0, 0, 0, 0.85); cursor: default; }
.risk-view.active { color: #f5222d; font-weight: 500; cursor: pointer; &:hover { color: #ff7875; } }
// 编制内容列：绝对定位填满单元格（td 百分比高度不生效，用锚点定位绕开），按横线上下等分两半
// —— 「检查表」在上半区垂直居中，「重要风险源识别」在下半区垂直居中（高行不留大片空白、互不挤靠）
.content-cell { position: absolute; top: 0; bottom: 0; left: 8px; right: 8px; display: flex; flex-direction: column; font-size: 13px;
  .cc-row { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; gap: 8px; }
  .cc-divider { height: 1px; background: #f0f0f0; flex-shrink: 0; }
  .cc-risk-text { color: rgba(0, 0, 0, 0.85); }
  // 编制模式：已添加重要风险源（≥1）时文字变红，与只读端红色可点口径同款
  .cc-risk-text.risk-added { color: #f5222d; font-weight: 500; }
  .not-compiled-tag { display: inline-block; padding: 1px 10px; border-radius: 12px; background: #fff1f0; border: 1px solid #ffccc7; color: #f5222d; font-size: 12px; line-height: 1.6; }
  .content-text { color: rgba(0, 0, 0, 0.65); }
  .op-icon { cursor: pointer; font-size: 13px; color: #1677ff; } }
.finish-tip { margin-bottom: 12px; font-size: 13.5px; color: rgba(0, 0, 0, 0.65); }
// 重要风险源识别区块：标题栏（标题 + 暂存/保存，右对齐）与表格操作链接
.risk-id-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;
  .ri-actions { display: flex; gap: 8px; } }
.risk-id-table {
  // 表格布局锁定：列宽按 colgroup 配置固定，长文本在单元格内换行，不横向撑爆（须作用于内层 table 元素；
  // antd css-in-js 后加载会覆盖，!important 提权）
  :deep(table) { table-layout: fixed !important; width: 100% !important; }
  // 多选下拉（大类/小类）：选中标签超长文本强制换行（附录B小类原文 30~80 字），标签容器不被撑开
  .ant-select-multiple :deep(.ant-select-selector) { max-width: 100%; }
  .ant-select-multiple :deep(.ant-select-selection-item) { max-width: 100%; overflow: visible; white-space: normal !important; word-break: break-all !important; line-height: 20px; height: auto; min-height: 24px; padding: 1px 4px 1px 8px; }
  // 标签内容子元素：antd 默认单行省略号，放开为多行
  .ant-select-multiple :deep(.ant-select-selection-item-content) { display: block; width: 100%; white-space: normal !important; word-break: break-all !important; overflow: visible !important; text-overflow: unset !important; }
  .ant-select-multiple :deep(.ant-select-selection-overflow) { flex-wrap: wrap; gap: 2px 4px; }
  .ant-select-multiple :deep(.ant-select-selection-overflow-item) { flex: 0 1 auto; max-width: 100%; }
  // 单元格内容不撑列
  :deep(.ant-table-cell) { overflow-wrap: anywhere; }
  .ri-op-link { color: #1677ff; margin-right: 8px;
    &.ri-op-del { color: #ff4d4f; margin-right: 0; } }
  .ri-point-link { color: rgba(0, 0, 0, 0.45); font-size: 12.5px;
    &.ri-point-set { color: #1677ff; } }
  // 现场照片链接（上传/查看）
  .ri-photo-ops { display: inline-flex; align-items: center; gap: 8px; justify-content: center; }
  .ri-photo-link { color: #1677ff; font-size: 12.5px; }
  // 大类/小类标签（只读端多枚标签展示，长文本标签内换行）
  .ri-cat-wrap { display: flex; flex-wrap: wrap; gap: 3px; }
  .ri-cat { display: inline-block; max-width: 100%; padding: 1px 8px; border-radius: 3px; font-size: 12px; line-height: 18px; white-space: normal; word-break: break-all; text-align: left; }
  .ri-cat-big { background: #e6f4ff; border: 1px solid #91caff; color: #1677ff; }
  .ri-cat-small { background: #fafafa; border: 1px solid #e8e8e8; color: rgba(0, 0, 0, 0.65); } }
// 编制信息头部按钮组
.compile-head-ops { display: flex; gap: 10px; }
// 评估对象选择弹窗
.choose-tip { font-size: 13px; color: rgba(0, 0, 0, 0.55); margin-bottom: 10px; line-height: 1.7; }
.choose-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;
  .choose-stat { font-size: 13.5px; color: rgba(0, 0, 0, 0.85);
    b { color: #f5222d; } } }
.choose-tip { font-size: 13px; color: rgba(0, 0, 0, 0.55); margin-bottom: 10px; line-height: 1.7;
  .ct-risk { margin-left: 2px; } }
// 必评标签：红底白字加红框，醒目样式
.ct-risk { display: inline-block; margin-left: 6px; padding: 0 6px; background: #ff4d4f; border: 1px solid #ff4d4f; color: #fff; border-radius: 3px; font-size: 11px; font-weight: 600; line-height: 18px; vertical-align: middle; }
// 树形穿梭框（与新增任务同款）：左右面板 + 中间操作按钮
.tree-transfer { display: flex; align-items: stretch; gap: 8px;
  .tt-panel { flex: 1 1 0; min-width: 0; border: 1px solid #d9d9d9; border-radius: 4px; display: flex; flex-direction: column; background: #fff;
    .tt-header { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-bottom: 1px solid #f0f0f0; font-size: 14px;
      .tt-count { font-size: 12px; color: rgba(0, 0, 0, 0.45); }
      .tt-risk-filter { margin-left: auto; margin-right: 10px; font-size: 12.5px; color: #c0392b; } }
    .tt-search { margin: 8px 10px 4px; width: calc(100% - 20px); }
    .tt-body { flex: 1 1 auto; min-height: 0; height: 330px; overflow: auto; padding: 4px 4px 8px;
      .leaf-name { display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: bottom; }
      .group-name { font-weight: 500; }
      .group-count { margin-left: 2px; font-size: 12px; font-weight: 400; color: rgba(0, 0, 0, 0.45); } }
    .tt-empty { height: 100%; display: flex; align-items: center; justify-content: center; font-size: 12px; color: rgba(0, 0, 0, 0.4); } }
  .tt-ops { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; flex: 0 0 auto;
    button { width: 56px; } } }
// 已选评估对象统计提示行（编制信息区块头下方）
.selected-stat { display: flex; align-items: center; gap: 6px; margin: 10px 0 2px; padding: 7px 12px; background: #f6ffed; border: 1px solid #b7eb8f; border-radius: 4px; font-size: 13px; color: rgba(0, 0, 0, 0.75);
  b { color: #389e0d; }
  .ss-icon { color: #52c41a; font-size: 14px; } }
// 编制表单按钮置灰态
.compile-head-ops .compile-form-btn:disabled { cursor: not-allowed; opacity: 0.5; }
// 未选评估对象虚拟行（本次未纳入评估）：灰字标签、主体名置灰
.skip-tag { display: inline-block; padding: 1px 10px; border-radius: 12px; background: #f5f5f5; border: 1px solid #e8e8e8; color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6; }
// 未纳入评估行：编制内容列单元格垂直居中（td 内容盒纵向撑满 + flex 居中，含检查表行统一）
.subject-group :deep(td) { vertical-align: middle; }
.subject-group .content-cell { display: flex; flex-direction: column; justify-content: center; height: 100%; }
.skip-row { display: flex; align-items: center; justify-content: center; }
.subject-skipped .subject-name { color: rgba(0, 0, 0, 0.45); }
// 灰行等级标签保持彩色（稍降低透明度区分未纳入评估状态）
</style>

<style lang="scss">
/* 提交校核未完成提示 toast：类名专属，仅作用于本页提示，不影响其他页面的 message */
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
.sa-hint-toast .ant-message-custom-content.ant-message-warning { color: #d48806; }
.sa-hint-toast .ant-message-custom-content.ant-message-warning .anticon { color: #fa8c16; }
</style>
