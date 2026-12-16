<template>
  <!-- 整改时限确认弹窗（污水同款）：待确认隐患列表（整改期限为按计划实施的检查项）+ 每行单选确认方式 + 设置时限上传整改计划 -->
  <a-modal :open="open" width="1300px" :footer="null" class="hz-confirm-modal" @cancel="$emit('close')">
    <template #title>
      <div class="hd-title">整改时限确认<div class="hd-title-line"></div></div>
    </template>
    <div class="hz-confirm">
      <!-- 提示文字（污水同款两行红字） -->
      <div class="confirm-tips">
        <div>提示：整改时限确认天数后不可修改，若不确定具体时间可选择本次不确认。</div>
        <div>如无法自行整改需转发给设施管理单位，请联系好设施管理单位后，通过列表「隐患转发」功能将隐患转发给设施管理单位责任人。</div>
      </div>

      <!-- 待确认隐患表格（只读隐患信息 + *整改时限单选） -->
      <a-table :data-source="rows" :columns="cols" :pagination="false" size="small" bordered row-key="key" :scroll="{ x: 'max-content' }">
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'index'">{{ index + 1 }}</template>
          <template v-else-if="column.key === 'level'">
            <span :style="{ color: levelColor((record as HzRow).level), fontWeight: 500 }">{{ (record as HzRow).level }}</span>
          </template>
          <template v-else-if="column.key === 'photo'">
            <a v-if="record.photo" style="color: #1677ff; word-break: break-all" @click="previewPhoto(record as HzRow)">{{ (record as HzRow).photo }}</a>
            <span v-else>—</span>
          </template>
          <template v-else-if="column.key === 'choice'">
            <div v-if="choices[record.key]" class="choice-cell">
              <!-- 三个确认方式横排（污水同款）；选中隐患转发 → 直接触发转发弹窗（与操作列「隐患转发」同款，档案联动唯一责任人） -->
              <a-radio-group v-model:value="choices[record.key].choice" @change="(e: any) => onChoiceChange(record.key, e)">
                <a-radio value="本次不确认">本次不确认</a-radio>
                <a-radio v-if="!noForward" value="隐患转发">隐患转发</a-radio>
                <a-radio value="设置时限">设置时限</a-radio>
              </a-radio-group>
              <!-- 选中设置时限 → 上传整改计划（污水同款蓝按钮）；已提交可查看详情/重新上传 -->
              <template v-if="choices[record.key]?.choice === '设置时限'">
                <a-button v-if="!plans[record.key]" type="primary" size="small" class="plan-btn-space" @click="openPlan(record.key)">上传整改计划</a-button>
                <template v-else>
                  <a-button type="primary" size="small" @click="openPlan(record.key)">重新上传整改计划</a-button>
                  <a-button type="link" style="padding: 0" @click="openPlanDetail(record.key)">整改计划详情</a-button>
                </template>
                <div v-if="plans[record.key]" class="plan-done">已拟定整改计划：{{ plans[record.key].days }}天</div>
              </template>
              <div v-if="choices[record.key]?.choice === '隐患转发' && fwdOf(record.key)" class="plan-done">已转发至：{{ fwdOf(record.key)!.officer }}（{{ fwdOf(record.key)!.dept || fwdOf(record.key)!.unit }}）</div>
            </div>
          </template>
        </template>
      </a-table>

      <div class="hz-confirm-footer">
        <a-button @click="$emit('close')">取 消</a-button>
        <a-button type="primary" style="margin-left: 12px" @click="handleSave">保 存</a-button>
      </div>
    </div>

    <!-- 二级弹窗：整改计划填报（设置时限时上传，污水同款字段） -->
    <a-modal :open="planVisible" width="680px" :footer="null" class="hz-plan-modal" @cancel="planVisible = false">
      <template #title>
        <div class="hd-title">整改计划填报<div class="hd-title-line"></div></div>
      </template>
      <div class="plan-form">
        <div class="pf-item">
          <div class="pf-label"><span class="req">*</span>整改计划填报：</div>
          <a-textarea v-model:value="planForm.desc" placeholder="请输入整治目标、措施与安排" :rows="4" />
        </div>
        <div class="pf-item">
          <div class="pf-label">附件（支持计划的相关材料）：</div>
          <a-upload :file-list="planFiles" :before-upload="collectFile" @remove="(f: any) => planFiles = planFiles.filter(x => x.uid !== f.uid)">
            <a-button type="primary">选取文件</a-button>
          </a-upload>
          <div class="pf-tip">请上传大小不超过 <span class="req">500MB</span> 格式为 <span class="req">jpg/png/jpeg/gif/bmp/rar/zip/doc/docx/xls/xlsx/mp4/flv/avi/rmvb/wmv/mp3/war/rm/pdf</span> 的文件</div>
        </div>
        <div class="pf-item pf-inline">
          <div class="pf-label"><span class="req">*</span>整改时限：</div>
          <div class="pf-ctrl">
            <a-input v-model:value="planForm.days" placeholder="请输入数值" style="width: 180px"><template #addonAfter>天</template></a-input>
            <span class="pf-hint">整改时限不超过3年</span>
          </div>
        </div>
        <div class="pf-row2">
          <div class="pf-item"><div class="pf-label"><span class="req">*</span>联系人：</div><a-input v-model:value="planForm.contact" placeholder="请输入" /></div>
          <div class="pf-item"><div class="pf-label"><span class="req">*</span>联系方式（对应联系人）：</div><a-input v-model:value="planForm.contactPhone" placeholder="请输入" /></div>
        </div>
        <div class="pf-row2">
          <div class="pf-item"><div class="pf-label"><span class="req">*</span>责任人：</div><a-input v-model:value="planForm.resp" placeholder="请输入" /></div>
          <div class="pf-item"><div class="pf-label"><span class="req">*</span>联系方式（对应责任人）：</div><a-input v-model:value="planForm.respPhone" placeholder="请输入" /></div>
        </div>
        <div class="pf-item">
          <div class="pf-label">关联工程项目：</div>
          <div class="pf-ctrl">
            <a-input :value="planForm.project" placeholder="请选择" style="width: 320px" readonly />
            <a-button type="primary" style="margin-left: 8px" @click="projectVisible = true">请选择</a-button>
          </div>
        </div>
      </div>
      <div class="hz-confirm-footer">
        <a-button @click="planVisible = false">取 消</a-button>
        <a-button type="primary" style="margin-left: 12px" @click="savePlan">保 存</a-button>
      </div>
    </a-modal>

    <!-- 二级弹窗：隐患转发（与操作列同款：档案联动唯一责任人卡） -->
    <HazardForwardModal :open="forwardVisible" :row="forwardRow" @close="onFwdClose" @submitted="onFwdSubmitted" />

    <!-- 三级小弹窗：关联工程项目选择（演示项目单选） -->
    <a-modal v-model:open="projectVisible" title="关联工程项目" width="520px" :footer="null">
      <div class="proj-list">
        <div v-for="p in PROJECTS" :key="p" :class="['proj-item', { selected: planForm.project === p }]" @click="pickProject(p)">
          <span>{{ p }}</span><span v-if="planForm.project === p" class="proj-check">✓</span>
        </div>
      </div>
    </a-modal>
  </a-modal>

  <!-- 整改计划详情弹窗（组件复用，与列表操作栏入口同款） -->
  <HazardPlanDetailModal :open="detailVisible" :plan="detailPlan" @close="detailVisible = false" />
</template>

<script setup lang="ts">
import { ref, reactive, watch, h } from 'vue'
import { Modal, message } from 'ant-design-vue'
import { saveHazardConfirms, loadHazardForwards, type HzRow, type RectifyPlan, type HazardForward } from '@/utils/saHazardData'
import HazardForwardModal from './HazardForwardModal.vue'
import HazardPlanDetailModal from './HazardPlanDetailModal.vue'

const props = defineProps<{ open: boolean; rows: HzRow[]; noForward?: boolean }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'saved'): void; (e: 'forwarded'): void }>()

// 演示项目库（与评估设施关联的在建/计划养护工程）
const PROJECTS = [
  '世纪大道人行天桥栏杆安全性能提升工程',
  '临平大桥护栏标准化改造工程',
  '迎宾大道大中修工程（星光街—临东路）',
  '临平山隧道机电设施更新工程',
  '余杭区城市道路病害专项处治工程',
]

const cols = [
  { title: '序号', key: 'index', width: 50, align: 'center' as const },
  { title: '隐患等级', key: 'level', width: 84, align: 'center' as const },
  { title: '存在的隐患问题', dataIndex: 'desc', key: 'desc', width: 235 },
  { title: '整改意见与建议', dataIndex: 'advice', key: 'advice', width: 195 },
  { title: '照片/附件', key: 'photo', width: 140 },
  { title: '隐患主体', dataIndex: 'subject', key: 'subject', width: 135 },
  { title: '*整改时限', key: 'choice', width: 250 },
]

// 每行确认选择（回显已确认内容）
const choices = reactive<Record<string, { choice: string }>>({})
const plans = reactive<Record<string, RectifyPlan>>({})
// 已持久化的转发信息（隐患转发选项回显：已转发责任人）
const fwdInfo = ref<Record<string, HazardForward>>({})

watch(() => props.open, (v) => {
  if (v) {
    for (const k of Object.keys(choices)) delete choices[k]
    for (const k of Object.keys(plans)) delete plans[k]
    props.rows.forEach(r => { choices[r.key] = { choice: '' } })
    fwdInfo.value = loadHazardForwards()
  }
})

// 选中「隐患转发」→ 打开转发弹窗（与操作列「隐患转发」同款：档案联动唯一责任人）
const forwardVisible = ref(false)
const forwardRow = ref<HzRow | null>(null)
function onChoiceChange(key: string, e: { target: { value: string } }) {
  if (e.target.value === '隐患转发') {
    forwardRow.value = props.rows.find(r => r.key === key) || null
    forwardVisible.value = true
  }
}
function fwdOf(key: string): HazardForward | undefined { return fwdInfo.value[key] }
// 转发弹窗取消：若未完成转发则回退单选（不留在隐患转发选项）
function onFwdClose() {
  if (forwardRow.value && !loadHazardForwards()[forwardRow.value.key]) choices[forwardRow.value.key].choice = ''
  forwardVisible.value = false
}
function onFwdSubmitted() {
  fwdInfo.value = loadHazardForwards()
  forwardVisible.value = false
  emit('forwarded')  // 通知父级刷新列表（是否转发/转发对象列联动）
}

function previewPhoto(r: HzRow) {
  if (r.imgSrc) Modal.info({ title: '现场照片', width: 720, content: h('img', { src: r.imgSrc, style: { width: '100%', borderRadius: '4px' } }) })
  else Modal.info({ title: '附件预览', content: h('p', `附件：${r.photo}（本次会话未上传图片内容）`) })
}

function levelColor(lv: string): string { return lv === '重大隐患' ? '#f5222d' : lv === '较大隐患' ? '#fa8c16' : '#1677ff' }

// ===== 二级弹窗：整改计划填报 =====
const planVisible = ref(false)
let planKey = ''
const planForm = reactive({ desc: '', days: '', contact: '', contactPhone: '', resp: '', respPhone: '', project: '' })
const planFiles = ref<{ uid: string; name: string }[]>([])
const projectVisible = ref(false)

// ===== 整改计划详情（已提交后只读查看，组件复用） =====
const detailVisible = ref(false)
const detailPlan = ref<RectifyPlan | null>(null)
function openPlanDetail(key: string) {
  const c = props.rows.find(r => r.key === key)?.confirm
  detailPlan.value = c?.plan || plans[key] || null
  detailVisible.value = !!detailPlan.value
}

function openPlan(key: string) {
  planKey = key
  const p = plans[key]
  planForm.desc = p?.desc || ''
  planForm.days = p?.days ? String(p.days) : ''
  planForm.contact = p?.contact || ''
  planForm.contactPhone = p?.contactPhone || ''
  planForm.resp = p?.resp || ''
  planForm.respPhone = p?.respPhone || ''
  planForm.project = p?.project || ''
  planFiles.value = (p?.files || []).map((name, i) => ({ uid: `f_${i}`, name }))
  planVisible.value = true
}

function collectFile(f: File) {
  planFiles.value = [...planFiles.value, { uid: `${Date.now()}_${planFiles.value.length}`, name: f.name }]
  return false  // 阻止真实上传（演示：仅登记文件名）
}

function pickProject(p: string) { planForm.project = p; projectVisible.value = false }

function savePlan() {
  if (!planForm.desc.trim()) { message.warning({ content: '请填写整改计划！', class: 'sa-hint-toast' }); return }
  const days = Number(planForm.days)
  if (!days || days <= 0) { message.warning({ content: '请填写整改时限天数！', class: 'sa-hint-toast' }); return }
  if (days > 365 * 3) { message.warning({ content: '整改时限不超过3年！', class: 'sa-hint-toast' }); return }
  if (!planForm.contact.trim()) { message.warning({ content: '请填写联系人！', class: 'sa-hint-toast' }); return }
  if (!planForm.contactPhone.trim()) { message.warning({ content: '请填写联系人联系方式！', class: 'sa-hint-toast' }); return }
  if (!planForm.resp.trim()) { message.warning({ content: '请填写责任人！', class: 'sa-hint-toast' }); return }
  if (!planForm.respPhone.trim()) { message.warning({ content: '请填写责任人联系方式！', class: 'sa-hint-toast' }); return }
  plans[planKey] = {
    desc: planForm.desc.trim(),
    files: planFiles.value.map(x => x.name),
    days,
    contact: planForm.contact.trim(),
    contactPhone: planForm.contactPhone.trim(),
    resp: planForm.resp.trim(),
    respPhone: planForm.respPhone.trim(),
    project: planForm.project,
  }
  message.success({ content: '整改计划已保存，请返回确认保存。', class: 'sa-hint-toast' })
  planVisible.value = false
}

// ===== 主弹窗保存：逐行校验 → 持久化确认结果 =====
function nowStamp(): string {
  const d = new Date(); const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function handleSave() {
  for (const r of props.rows) {
    const c = choices[r.key]
    if (!c || !c.choice) {
      message.warning({ content: `第${props.rows.indexOf(r) + 1}条隐患请选择整改时限确认方式！`, class: 'sa-hint-toast' })
      return
    }
    if (c.choice === '设置时限' && !plans[r.key]) {
      message.warning({ content: `第${props.rows.indexOf(r) + 1}条隐患请上传整改计划！`, class: 'sa-hint-toast' })
      return
    }
    if (c.choice === '隐患转发' && !fwdInfo.value[r.key]) {
      message.warning({ content: `第${props.rows.indexOf(r) + 1}条隐患请先完成隐患转发！`, class: 'sa-hint-toast' })
      return
    }
  }
  const items: Record<string, import('@/utils/saHazardData').HazardConfirm> = {}
  props.rows.forEach(r => {
    const choice = choices[r.key].choice as '本次不确认' | '隐患转发' | '设置时限'
    items[r.key] = { choice, plan: choice === '设置时限' ? plans[r.key] : undefined, time: nowStamp() }
  })
  saveHazardConfirms(items)
  message.success({ content: '整改时限确认已保存。', class: 'sa-hint-toast' })
  emit('saved')
}
</script>

<style scoped lang="scss">
// 污水同款：蓝字标题+短下划线
.hd-title { font-size: 16px; font-weight: 600; color: #1677ff; line-height: 1.2; padding-top: 2px;
  .hd-title-line { width: 64px; height: 3px; background: #1677ff; border-radius: 2px; margin-top: 6px; } }
.hz-confirm { font-size: 13.5px; }
.confirm-tips { margin-bottom: 14px; line-height: 1.9; color: #f5222d; font-size: 13px; }
.choice-cell { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
// 三个确认方式同一行（污水同款）：radio 不折行，列宽充足不截断
:deep(.ant-radio-group) { display: flex; flex-wrap: nowrap; white-space: nowrap; }
:deep(.ant-radio-wrapper) { margin-right: 16px; }
.plan-btn-space { margin-top: 2px; }
.detail-text { padding: 6px 11px; background: #fafafa; border: 1px solid #f0f0f0; border-radius: 4px; color: rgba(0, 0, 0, 0.85); line-height: 1.7; word-break: break-all; min-height: 34px; }
.detail-files { display: flex; flex-direction: column; gap: 6px; }
.detail-file { padding: 5px 11px; background: #fafafa; border: 1px solid #f0f0f0; border-radius: 4px; color: #1677ff; font-size: 13px; word-break: break-all; }
.detail-empty { padding: 6px 11px; color: rgba(0, 0, 0, 0.35); }
.plan-done { font-size: 12px; color: #52c41a; }
.hz-confirm-footer { display: flex; justify-content: center; margin-top: 20px; }
// 二级弹窗：整改计划填报表单（标签左+控件右，联系方式双列）
.plan-form { font-size: 13.5px; padding-top: 4px; }
.pf-item { margin-bottom: 16px; }
.pf-label { margin-bottom: 6px; color: rgba(0, 0, 0, 0.85); }
.pf-inline { display: flex; align-items: center; gap: 12px;
  .pf-label { margin-bottom: 0; flex-shrink: 0; } }
.pf-ctrl { display: flex; align-items: center; }
.pf-hint { margin-left: 12px; color: rgba(0, 0, 0, 0.45); font-size: 12.5px; }
.pf-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; }
.pf-tip { margin-top: 4px; font-size: 12px; color: rgba(0, 0, 0, 0.45); word-break: break-all; }
.req { color: #f5222d; margin-right: 2px; }
// 项目选择列表
.proj-list { max-height: 320px; overflow-y: auto; }
.proj-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; border: 1px solid #f0f0f0; border-radius: 4px; margin-bottom: 8px; cursor: pointer; font-size: 13.5px;
  &:hover { border-color: #91caff; background: #f0f7ff; }
  &.selected { border-color: #1677ff; background: #e6f4ff; color: #1677ff; }
  .proj-check { color: #1677ff; font-weight: 600; } }
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
</style>
