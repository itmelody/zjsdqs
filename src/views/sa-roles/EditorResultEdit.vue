<template>
  <div class="editor-edit-page">
    <!-- 顶部：返回 + 标题 + 操作 -->
    <div class="edit-head">
      <div class="head-left">
        <a-button @click="goBack"><ArrowLeftOutlined />返回</a-button>
        <span class="edit-title">{{ readOnly ? '安全评估管理详情' : '安全评估管理（编制）' }}</span>
      </div>
      <div v-if="!readOnly" class="head-actions">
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
            <a-button type="primary" size="small" class="mat-btn" @click="goSurvey('edit')">编制表单</a-button>
          </div>
        </div>

        <!-- 附图信息（污水同款：单列纵排、文字在上、按钮自适应宽左对齐；上传后可预览） -->
        <div class="mat-sec">
          <div class="mat-sec-title">附图信息</div>
          <div class="fig-upload-group">
            <div class="fig-upload-item" v-for="fig in figureItems" :key="fig.name">
              <div class="fig-label">{{ fig.name }}</div>
              <template v-if="!readOnly">
                <button v-if="!fig.files" class="fig-btn" @click="uploadFigure(fig)">点击上传</button>
                <a v-else class="fig-link" @click="previewFigure(fig)">已上传（{{ fig.files }}张），点击预览</a>
              </template>
              <a v-else class="fig-link" @click="previewFigure(fig)">{{ fig.files ? `已上传（${fig.files}张），点击预览` : '未上传' }}</a>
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

      <!-- 编制信息（污水同款：编制表单弹窗配置评分表，开启后按评估类型分组展示主体表 + 隐患合计） -->
      <div class="card-block">
        <div class="compile-head">
          <div class="block-title" style="margin-bottom: 0">编制信息</div>
          <button v-if="!readOnly" class="compile-form-btn" @click="openConfig">编制表单</button>
        </div>
        <!-- 隐患合计（初始即显示，污水同款：米黄底橙框、数字红色） -->
        <div class="hazard-stat-bar">
          <span class="stat-label">隐患合计：</span>
          <span class="stat-right">总隐患数 <b>{{ hazardTotal }}</b><span class="stat-sep">|</span>重大隐患数 <b>{{ hazardMajor }}</b></span>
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
                    <a v-if="!readOnly" class="del-link" @click="removeSubjectRow(record)">×删除排查表</a>
                  </div>
                </div>
              </template>
              <template v-else-if="column.key === 'subject'">
                <div class="subject-cell">
                  <div class="subject-name">{{ record.subject }}</div>
                  <div class="checker-line">检查人：{{ record.checkers.length ? record.checkers.join('、') : '' }}</div>
                  <div class="subject-line">
                    <span>编制人：{{ record.editor }}</span>
                    <template v-if="!readOnly">
                      <EditOutlined class="op-icon edit" @click="openEditSubject(record)" />
                      <DeleteOutlined class="op-icon del" @click="removeSubjectRow(record)" />
                    </template>
                  </div>
                </div>
              </template>
              <template v-else-if="column.key === 'content'">
                <div class="content-cell">
                  <span v-if="!state.sheetEdited[record.uid]" class="not-compiled-tag">未编制</span>
                  <span class="content-text">检查表</span>
                  <EditOutlined class="op-icon edit" @click="openSheet(record)" />
                </div>
              </template>
              <template v-else-if="column.key === 'hazards'">
                <div class="hazard-cell"><span class="hazard-red">{{ hz(record).total }}/{{ hz(record).major }}</span></div>
              </template>
            </template>
          </a-table>
        </div>
      </div>
    </template>
    <div v-else class="slot-box"><a-empty description="任务不存在或已被作废" /></div>

    <!-- 评估对象明细弹窗（树状：大类→设施类型→设施，与政府端/列表页同款；:key 按任务重挂载保证展开态） -->
    <a-modal v-model:open="targetsVisible" :title="targetsTitle" width="560px" :footer="null">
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

    <!-- 评分表编制弹窗（逐条勾选是否产生隐患 + 情况说明） -->
    <a-modal v-model:open="sheetVisible" :title="sheetModalTitle" width="1120px" :footer="null">
      <a-table
        :data-source="sheetRows"
        :columns="sheetCols"
        :pagination="false"
        size="small"
        bordered
        row-key="__idx"
        :scroll="{ y: 440 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'has'">
            <a-radio-group v-if="!readOnly" v-model:value="record.ans.has">
              <a-radio value="是">是</a-radio>
              <a-radio value="否">否</a-radio>
            </a-radio-group>
            <span v-else :style="record.ans.has === '是' ? 'color: #f5222d; font-weight: 500' : ''">{{ record.ans.has || '—' }}</span>
          </template>
          <template v-else-if="column.key === 'note'">
            <a-input v-if="!readOnly" v-model:value="record.ans.note" size="small" :placeholder="record.ans.has === '是' ? '请填写情况说明及整改建议' : '请输入情况说明'" />
            <span v-else>{{ record.ans.note || '—' }}</span>
          </template>
        </template>
      </a-table>
      <div class="sheet-footer">
        <template v-if="!readOnly">
          <a-button v-if="!readOnly" @click="cancelSheet">取 消</a-button>
          <a-button type="primary" style="margin-left: 12px" @click="saveSheet">保 存</a-button>
        </template>
        <a-button v-else @click="sheetVisible = false">关 闭</a-button>
      </div>
    </a-modal>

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

    <!-- 编辑评估主体弹窗（检查人多选） -->
    <a-modal v-model:open="subjectEditVisible" title="编辑评估主体" width="440px" okText="确 定" cancelText="取 消" @ok="saveSubjectEdit">
      <div class="finish-tip">主体：{{ subjectEditRow?.subject }}</div>
      <div class="finish-tip">编制人：{{ subjectEditRow?.editor }}</div>
      <a-select v-model:value="subjectEditCheckers" mode="multiple" style="width: 100%" placeholder="请选择检查人（可多选）">
        <a-select-option v-for="s in checkerStaffOptions" :key="s.name" :value="s.name">{{ s.name }}（{{ s.titleLevel }}）</a-select-option>
      </a-select>
    </a-modal>

    <!-- 完成编制：选校核人弹窗 -->
    <a-modal v-model:open="finishVisible" title="完成编制" width="440px" okText="确 定" cancelText="取 消" @ok="confirmFinish">
      <div class="finish-tip">提交后任务将进入校对环节，请选择报告校对人：</div>
      <a-select v-model:value="finishChecker" style="width: 100%" placeholder="请选择报告校核人">
        <a-select-option v-for="s in checkerOptions" :key="s.name" :value="s.name">{{ s.name }}（{{ s.titleLevel }}）</a-select-option>
      </a-select>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftOutlined, ExclamationCircleFilled, EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'
import { useSaTasksStore } from '@/stores/saTasks'
import { staffOfRole } from '@/utils/saStaffData'
import type { ChecklistItem } from '@/utils/saChecklistData'
import {
  SAFETY_MGMT_CHECKLIST,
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
const readOnly = route.query.mode === 'view'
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
// 基本概况：统称链接（查看）/编制表单按钮（编制）→ 独立路由页
function goSurvey(mode: 'view' | 'edit') {
  router.push(`/sa-editor/result/survey?id=${taskId}&mode=${mode}`)
}
// 附图：隐患分布图（大按钮上传，最多 5 张；上传后预览）
const figureItems = ref([
  { name: '城市道路隐患分布图（格式支持jpg/png）', files: 0 },
  { name: '城市桥梁（含人行天桥）隐患分布图', files: 0 },
  { name: '城市隧道（含人行地道）隐患分布图', files: 0 },
  { name: '重点设施平面布置图及隐患分布图', files: 0 },
])
function uploadFigure(fig: { name: string; files: number }) {
  fig.files = fig.files || 2
  message.success({ content: '上传成功，最多可上传5张图片。', class: 'sa-hint-toast' })
}
function previewFigure(fig: { name: string }) {
  Modal.info({ title: fig.name, content: '（演示环境）展示隐患分布图预览。' })
}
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
}
// 子单元表按政府端口径：安全管理评估，设施安全评估按任务涉及的设施类型逐表列出（顺序同政府端）
const FACILITY_TYPE_ORDER = ['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道']

interface SheetAnswer { has: '' | '是' | '否'; note: string }
interface SubjectRow { uid: string; sheetKey: string; evalType: string; unit: string; sheetName: string; subject: string; checkers: string[]; editor: string }
interface CompileState { enabled: Record<string, boolean>; subjects: SubjectRow[]; sheets: Record<string, SheetAnswer[]>; sheetEdited: Record<string, boolean> }

// 编制信息状态（localStorage 按任务持久化；默认全部未启用，与污水一致）
const COMPILE_KEY = `stdqs-sa-compile2-${taskId}`
function defaultCompileState(): CompileState { return { enabled: {}, subjects: [], sheets: {}, sheetEdited: {} } }
function loadCompile(): CompileState {
  try {
    const raw = window.localStorage.getItem(COMPILE_KEY)
    if (!raw) return defaultCompileState()
    const o = JSON.parse(raw)
    return o && Array.isArray(o.subjects) ? o : defaultCompileState()
  } catch { return defaultCompileState() }
}
const state = ref<CompileState>(loadCompile())
function persistCompile() {
  try { window.localStorage.setItem(COMPILE_KEY, JSON.stringify(state.value)) } catch { /* 忽略 */ }
}

// 检查人候选（本单位现场检查人员）
const checkerStaffOptions = staffOfRole(CURRENT_ORG, '现场检查')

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
  return (task.value?.targets || []).filter(n => typeOf(n) === sheetKey).map(f => subjectRow(sheetKey, f))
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
      state.value.subjects.filter(s => s.sheetKey === r.key).forEach(s => { delete state.value.sheets[s.uid]; delete state.value.sheetEdited[s.uid] })
      state.value.subjects = state.value.subjects.filter(s => s.sheetKey !== r.key)
    }
  })
  persistCompile()
  configVisible.value = false
}

// ===== 主体分组表（按评估类型分组：安全管理评估 → 设施安全评估，与政府端口径一致） =====
// 分组内按表名排序，使同名子单元相邻；unitSpan 用于子单元列纵向合并
const groupRows = computed(() => [
  { type: '安全管理评估', rows: state.value.subjects.filter(s => s.evalType === '安全管理评估') },
  { type: '设施安全评估', rows: state.value.subjects.filter(s => s.evalType === '设施安全评估') },
].filter(g => g.rows.length).map(g => {
  const rows = [...g.rows].sort((a, b) => a.sheetName.localeCompare(b.sheetName, 'zh'))
  const unitSpan: number[] = []
  let i = 0
  while (i < rows.length) {
    let j = i
    while (j < rows.length && rows[j].sheetName === rows[i].sheetName) j++
    unitSpan[i] = j - i
    for (let k = i + 1; k < j; k++) unitSpan[k] = 0
    i = j
  }
  return { ...g, rows, unitSpan }
}))
// 子单元列合并：首行置 rowSpan、被合并行置 0
const subjectCols = [
  { title: '子单元', key: 'unit', width: '25%', customCell: (r: SubjectRow) => ({ rowSpan: (groupRows.value.find(g => g.rows.includes(r))?.unitSpan ?? [])[gIdx(r)] ?? 1 }) },
  { title: '评估主体', key: 'subject', width: '25%' },
  { title: '编制内容', key: 'content', width: '25%' },
  { title: '总隐患数/重大隐患数', key: 'hazards', width: '25%' },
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
  let total = 0
  let major = 0
  answers.forEach((a, i) => {
    if (a.has !== '是') return
    total++
    if (list[i]?.level === '重大隐患') major++
  })
  return { total, major }
}
const hazardTotal = computed(() => state.value.subjects.reduce((n, s) => n + hz(s).total, 0))
const hazardMajor = computed(() => state.value.subjects.reduce((n, s) => n + hz(s).major, 0))

// ===== 编辑评估主体（检查人选人） =====
const subjectEditVisible = ref(false)
const subjectEditRow = ref<SubjectRow | null>(null)
const subjectEditCheckers = ref<string[]>([])
function openEditSubject(r: SubjectRow) {
  subjectEditRow.value = r
  subjectEditCheckers.value = [...r.checkers]
  subjectEditVisible.value = true
}
function saveSubjectEdit() {
  if (subjectEditRow.value) subjectEditRow.value.checkers = [...subjectEditCheckers.value]
  persistCompile()
  subjectEditVisible.value = false
}

// ===== 删除排查表（×删除/垃圾桶，已编制内容同步清空） =====
function removeSubjectRow(r: SubjectRow) {
  const doRemove = () => {
    state.value.subjects = state.value.subjects.filter(s => s.uid !== r.uid)
    delete state.value.sheets[r.uid]
    delete state.value.sheetEdited[r.uid]
    persistCompile()
  }
  if (state.value.sheetEdited[r.uid] || (state.value.sheets[r.uid] || []).some(a => a.has)) {
    Modal.confirm({
      title: '消息提醒',
      icon: h(ExclamationCircleFilled, { style: { color: '#fa8c16' } }),
      content: `删除排查表将同步清空「${r.subject}」已编制的内容，是否确认删除？`,
      okText: '确定', cancelText: '取消',
      onOk: doRemove,
    })
  } else { doRemove() }
}

// ===== 评分表弹窗（按主体逐条：是否产生隐患 + 情况说明；取消回滚未保存勾选） =====
const sheetVisible = ref(false)
const currentSheet = ref<SubjectRow | null>(null)
const sheetModalTitle = computed(() => currentSheet.value ? `${currentSheet.value.sheetName}（${currentSheet.value.subject}）` : '评分表')
const sheetSnapshot = ref<SheetAnswer[]>([])
function openSheet(row: SubjectRow) {
  const list = CHECKLIST_OF[row.sheetKey] || []
  if (!state.value.sheets[row.uid] || state.value.sheets[row.uid].length !== list.length) {
    state.value.sheets[row.uid] = list.map(() => ({ has: '', note: '' }))
  }
  sheetSnapshot.value = state.value.sheets[row.uid].map(a => ({ ...a }))
  currentSheet.value = row
  sheetVisible.value = true
}
function cancelSheet() {
  if (currentSheet.value && state.value.sheets[currentSheet.value.uid]) {
    state.value.sheets[currentSheet.value.uid] = sheetSnapshot.value.map(a => ({ ...a }))
  }
  sheetVisible.value = false
}
// 弹窗行（含答案引用 + 一级项目合并 span）
interface SheetRow { __idx: number; group: string; item: string; desc: string; method: string; level: string; ans: SheetAnswer; groupSpan: number }
const sheetRows = computed<SheetRow[]>(() => {
  const row = currentSheet.value
  if (!row) return []
  const list = CHECKLIST_OF[row.sheetKey] || []
  if (!state.value.sheets[row.uid] || state.value.sheets[row.uid].length !== list.length) {
    state.value.sheets[row.uid] = list.map(() => ({ has: '', note: '' }))
  }
  const answers = state.value.sheets[row.uid] || []
  return list.map((it, i) => ({
    __idx: i, group: it.group, item: it.item, desc: it.desc, method: it.method, level: it.level,
    ans: answers[i] || { has: '', note: '' }, groupSpan: 0,
  }))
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
    { title: '一级评估项目', dataIndex: 'group', key: 'group', width: 100, customCell: (r: SheetRow) => ({ rowSpan: r.groupSpan }) },
    { title: '二级评估项目', dataIndex: 'item', key: 'item', width: 110 },
    { title: '检查内容', dataIndex: 'desc', key: 'desc' },
    { title: '检查方式', dataIndex: 'method', key: 'method', width: 100 },
    { title: '隐患等级', dataIndex: 'level', key: 'level', width: 90 },
    { title: '是否产生隐患', key: 'has', width: 120 },
    { title: '情况说明', key: 'note', width: 200 },
  ]
})
// 保存评分表：产生隐患的条目必须填写情况说明
function saveSheet() {
  const row = currentSheet.value
  if (!row) return
  const answers = state.value.sheets[row.uid] || []
  const missing = answers.some(a => a.has === '是' && !a.note.trim())
  if (missing) { message.warning({ content: '存在产生隐患的条目未填写情况说明！', class: 'sa-hint-toast' }); return }
  state.value.sheetEdited[row.uid] = true
  persistCompile()
  sheetVisible.value = false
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

// 编制完成度：基础信息必填齐全（材料信息/编制信息为占位区块，填实后纳入 task.materialsDone / task.sheetsDone 判定）
const compileDone = computed(() => {
  const f = form.value
  return !!(f.editorName && f.leaderName && f.evalStart && f.evalEnd && f.evalStart <= f.evalEnd)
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
  store.submitCheck(task.value.id, { ...form.value, checkerName: finishChecker.value })
  finishVisible.value = false
  Modal.success({
    title: '提交成功', content: `任务已提交校对（校核人：${finishChecker.value}），请在安全评估管理列表关注流转状态。`,
    onOk() { goBack() },
  })
}

function goBack() { router.push('/sa-editor/result') }
</script>

<style scoped lang="scss">
.editor-edit-page { background: #fff; border-radius: 8px; padding: 20px; }
.edit-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid #f0f0f0;
  .head-left { display: flex; align-items: center; gap: 12px; }
  .edit-title { font-size: 16px; font-weight: 600; color: rgba(0, 0, 0, 0.85); } }
// 提交校核状态按钮：未完成置灰但保持可点击（点击出未填写项提示）；完成后浅蓝底蓝字
.head-actions {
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
// 材料信息：三段式（基本概况/附图/附件）
.mat-sec { margin-bottom: 20px;
  &:last-child { margin-bottom: 4px; }
  .mat-sec-title { font-size: 13.5px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 10px; }
  .mat-row { display: flex; align-items: center; gap: 16px; margin-bottom: 10px; }
  .mat-label { font-size: 13.5px; color: rgba(0, 0, 0, 0.75); }
  .mat-link { color: #1677ff; font-size: 13.5px; }
  .mat-btn { min-width: 0; } }
// 附图上传：单列纵排（污水同款）：文字在上、按钮自适应宽左对齐，靠留白区隔
.fig-upload-group { display: block; margin-bottom: 4px; }
.fig-upload-item { margin-bottom: 14px;
  &:last-child { margin-bottom: 0; }
  .fig-label { font-size: 13.5px; color: rgba(0, 0, 0, 0.75); margin-bottom: 6px; line-height: 1.5; }
  .fig-btn { display: inline-block; width: auto; min-width: 140px; padding: 7px 28px; background: #4096ff; color: #fff; border: none; border-radius: 8px; font-size: 13.5px; font-weight: 500; cursor: pointer;
    &:hover { background: #69b1ff; }
    &:active { background: #1677ff; } }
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
.sheet-footer { display: flex; justify-content: flex-end; margin-top: 14px; }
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
  .subject-name { font-weight: 500; color: rgba(0, 0, 0, 0.85); margin-bottom: 2px; }
  .checker-line { color: rgba(0, 0, 0, 0.65); }
  // 编辑/删除按钮靠右下：与编制人同行，右侧对齐
  .subject-line { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
  .op-icon { cursor: pointer; font-size: 13px;
    &.edit { color: #1677ff; }
    &.del { color: #f5222d; } } }
.hazard-red { color: #f5222d; font-weight: 500; }
// 总隐患数/重大隐患数列：数值居中
.hazard-cell { text-align: center; }
// 编制内容列（污水同款）：未编制标签 + 检查表 + 铅笔编辑图标，整体居中
.content-cell { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 13px;
  .not-compiled-tag { display: inline-block; padding: 1px 10px; border-radius: 12px; background: #fff1f0; border: 1px solid #ffccc7; color: #f5222d; font-size: 12px; line-height: 1.6; }
  .content-text { color: rgba(0, 0, 0, 0.65); }
  .op-icon { cursor: pointer; font-size: 13px; color: #1677ff; } }
.finish-tip { margin-bottom: 12px; font-size: 13.5px; color: rgba(0, 0, 0, 0.65); }
</style>

<style lang="scss">
/* 提交校核未完成提示 toast：类名专属，仅作用于本页提示，不影响其他页面的 message */
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
.sa-hint-toast .ant-message-custom-content.ant-message-warning { color: #d48806; }
.sa-hint-toast .ant-message-custom-content.ant-message-warning .anticon { color: #fa8c16; }
</style>
