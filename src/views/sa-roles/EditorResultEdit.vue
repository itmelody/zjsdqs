<template>
  <div class="editor-edit-page">
    <!-- 顶部：返回 + 标题 + 操作 -->
    <div class="edit-head">
      <div class="head-left">
        <a-button @click="goBack"><ArrowLeftOutlined />返回</a-button>
        <span class="edit-title">{{ readOnly ? '安全评估管理详情' : '安全评估管理（编制）' }}</span>
        <span class="edit-sub" v-if="task">{{ task.unitName }} · {{ task.year }}年度</span>
      </div>
      <div v-if="!readOnly" class="head-actions">
        <!-- 提交校核状态按钮（污水系统同款）：未完成置灰但可点击，点击给出未填写项提示；完成后变蓝可提交 -->
        <a-button v-if="!compileDone" class="btn-unfinish" @click="hintUnfinished">未完成编制，不可提交校核</a-button>
        <a-button v-else class="btn-finish" @click="openFinish">已完成编制，提交校核</a-button>
      </div>
    </div>

    <template v-if="task">
      <!-- 基础信息 -->
      <div class="card-block">
        <div class="block-title">基础信息</div>
        <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }" class="basic-form">
          <a-row :gutter="24">
            <a-col :span="12"><a-form-item label="委托单位"><span class="ro-text">{{ task.unitName }}</span></a-form-item></a-col>
            <a-col :span="12"><a-form-item label="安全评估年份"><span class="ro-text">{{ task.year }}年</span></a-form-item></a-col>
            <a-col :span="12">
              <a-form-item label="评估对象">
                <span class="ro-text">{{ task.targets.length }}条设施</span>
                <a style="margin-left: 8px" @click="targetsVisible = true">明细</a>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="报告编制人" required>
                <span v-if="readOnly" class="ro-text">{{ form.editorName || '—' }}</span>
                <a-select v-else v-model:value="form.editorName" style="width: 100%" placeholder="请选择报告编制人">
                  <a-select-option v-for="s in editorOptions" :key="s.name" :value="s.name">{{ s.name }}（{{ s.titleLevel }}）</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="项目负责人" required>
                <span v-if="readOnly" class="ro-text">{{ form.leaderName || '—' }}</span>
                <a-select v-else v-model:value="form.leaderName" style="width: 100%" placeholder="请选择项目负责人（导则3.0.1：注册执业资格+道桥隧类高级职称）">
                  <a-select-option v-for="s in leaderOptions" :key="s.name" :value="s.name">{{ s.name }}（{{ s.titleLevel }}·{{ s.quals.filter(q => q !== '无').join('、') || '无注册资格' }}）</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="评估期限" required>
                <span v-if="readOnly" class="ro-text">{{ form.evalStart || '—' }} 至 {{ form.evalEnd || '—' }}</span>
                <template v-else>
                  <a-date-picker v-model:value="form.evalStart" value-format="YYYY-MM-DD" style="width: 45%" placeholder="开始日期" />
                  <span class="range-sep">至</span>
                  <a-date-picker v-model:value="form.evalEnd" value-format="YYYY-MM-DD" style="width: 45%" placeholder="结束日期" />
                </template>
                <div class="field-tip">评估对象近3年运行数据、台账等资料的评估期限</div>
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
      </div>

      <!-- 材料信息 -->
      <div class="card-block">
        <div class="block-title">材料信息</div>
        <div class="slot-box">
          <a-empty description="材料信息（评估对象基础概况表、附图信息）后续逐项实现" />
        </div>
      </div>

      <!-- 编制信息 -->
      <div class="card-block">
        <div class="block-title">编制信息</div>
        <div class="slot-box">
          <a-empty description="编制信息（安全管理评估/设施安全评估评分表）后续逐项实现" />
        </div>
      </div>
    </template>
    <div v-else class="slot-box"><a-empty description="任务不存在或已被作废" /></div>

    <!-- 评估对象明细弹窗 -->
    <a-modal v-model:open="targetsVisible" :title="targetsTitle" width="560px" :footer="null">
      <a-table :data-source="targetRows" :columns="targetCols" :pagination="false" size="small" bordered row-key="name" />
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
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'
import { useSaTasksStore } from '@/stores/saTasks'
import { staffOfRole } from '@/utils/saStaffData'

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

// ===== 评估对象明细 =====
const targetsVisible = ref(false)
const targetCols = [
  { title: '设施类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '设施名称', dataIndex: 'name', key: 'name' },
]
const TYPE_OF: Record<string, string> = { 道路: '城市道路', 桥梁: '城市桥梁', 天桥: '人行天桥', 隧道: '城市隧道', 地道: '人行地道' }
function typeOf(name: string): string {
  if (name.includes('地道') || name.includes('下穿通道')) return TYPE_OF.地道
  if (name.includes('天桥')) return TYPE_OF.天桥
  if (name.includes('隧道')) return TYPE_OF.隧道
  if (name.includes('桥')) return TYPE_OF.桥梁
  return TYPE_OF.道路
}
const targetRows = computed(() => (task.value ? task.value.targets.map(n => ({ type: typeOf(n), name: n })) : []))
const targetsTitle = computed(() => task.value ? `评估对象列表（${task.value.unitName}，共${task.value.targets.length}条）` : '评估对象列表')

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
  .edit-title { font-size: 16px; font-weight: 600; color: rgba(0, 0, 0, 0.85); }
  .edit-sub { font-size: 13px; color: rgba(0, 0, 0, 0.45); } }
// 提交校核状态按钮：未完成置灰但保持可点击（点击出未填写项提示）；完成后浅蓝底蓝字
.head-actions {
  .btn-unfinish { background: #f5f5f5; border-color: #f5f5f5; color: rgba(0, 0, 0, 0.35); cursor: pointer;
    &:hover { background: #f5f5f5; border-color: #f5f5f5; color: rgba(0, 0, 0, 0.45); } }
  .btn-finish { background: #e6f4ff; border-color: #91caff; color: #1677ff; font-weight: 500;
    &:hover { background: #d6ecff; border-color: #6ec1ff; color: #0958d9; } }
}
.card-block { border: 1px solid #f0f0f0; border-radius: 6px; padding: 16px; margin-bottom: 16px; }
.block-title { font-size: 14px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 14px; padding-left: 8px; border-left: 3px solid #1677ff; }
.basic-form .ro-text { color: rgba(0, 0, 0, 0.85); }
.range-sep { margin: 0 8px; color: rgba(0, 0, 0, 0.45); }
.field-tip { margin-top: 4px; font-size: 12px; color: #999; line-height: 1.5; }
.slot-box { padding: 48px 0; }
.finish-tip { margin-bottom: 12px; font-size: 13.5px; color: rgba(0, 0, 0, 0.65); }
</style>

<style lang="scss">
/* 提交校核未完成提示 toast：类名专属，仅作用于本页提示，不影响其他页面的 message */
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
.sa-hint-toast .ant-message-custom-content.ant-message-warning { color: #d48806; }
.sa-hint-toast .ant-message-custom-content.ant-message-warning .anticon { color: #fa8c16; }
</style>
