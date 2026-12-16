<template>
  <!-- 隐患转发弹窗（污水同款样式）：转发至该设施对应的设施管理单位责任人（档案管理三级责任体系联动带出，每座评估主体唯一） -->
  <a-modal :open="open" width="560px" :footer="null" class="hz-forward-modal" @cancel="$emit('close')">
    <template #title>
      <div class="hd-title">隐患转发<div class="hd-title-line"></div></div>
    </template>
    <div class="hz-forward">
      <!-- 转发人员（唯一责任人：联动档案管理数据带出，非选择项） -->
      <div class="fwd-field">
        <div class="fwd-item-label"><span class="req">*</span>转发人员：</div>
        <template v-if="officer">
          <div class="off-card">
            <div class="off-name">{{ officer.name }}</div>
            <div class="off-meta">
              <span class="off-tag">设施管理单位：{{ officer.orgPath }}</span>
              <span class="off-tag">联系电话：{{ officer.contact }}</span>
            </div>
          </div>
        </template>
        <div v-else class="off-empty">未在档案中找到该评估主体对应的设施管理单位责任人，请先在设施档案中完善三级责任体系信息。</div>
      </div>
    </div>
    <div class="hz-forward-footer">
      <a-button @click="$emit('close')">取 消</a-button>
      <a-button type="primary" style="margin-left: 12px" :disabled="!officer" @click="handleSubmit">确 定</a-button>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import { saveHazardForward, officerOfHazard, type HzRow } from '@/utils/saHazardData'

defineOptions({ name: 'HazardForwardModal' })

const props = defineProps<{ open: boolean; row: HzRow | null }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'submitted'): void }>()

// 唯一责任人（档案联动：设施名/委托单位 → 档案三级责任体系 facilityManageUnit/Person/Contact）
const officer = computed(() => props.row ? officerOfHazard(props.row) : null)

watch(() => props.open, () => { /* 每次打开重新计算 officer（computed 自动响应 row 变化） */ })

function nowStamp(): string {
  const d = new Date(); const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

// 确定转发：持久化（列表「是否转发/转发对象」列联动），责任人档案联动带出无选择项
function handleSubmit() {
  if (!props.row || !officer.value) return
  saveHazardForward(props.row.key, {
    officer: officer.value.name,
    contact: officer.value.contact,
    dept: officer.value.shortUnit,
    orgPath: officer.value.orgPath,
    unit: officer.value.unit,
    time: nowStamp(),
  })
  message.success({ content: `隐患已转发至「${officer.value.name}」（${officer.value.shortUnit}），请通知责任人及时确认。`, class: 'sa-hint-toast' })
  emit('submitted')
}
</script>

<style scoped lang="scss">
// 污水同款：蓝字标题+短下划线
.hd-title { font-size: 16px; font-weight: 600; color: #1677ff; line-height: 1.2; padding-top: 2px;
  .hd-title-line { width: 64px; height: 3px; background: #1677ff; border-radius: 2px; margin-top: 6px; } }
.hz-forward { font-size: 13.5px; padding: 8px 2px 0; }
.fwd-field { max-width: 460px; }
.fwd-item-label { margin-bottom: 8px; color: rgba(0, 0, 0, 0.85); }
.req { color: #f5222d; margin-right: 2px; }
// 责任人信息卡（姓名 + 组织路径 + 单位/电话，档案联动带出）
.off-card { padding: 12px 14px; background: #fafafa; border: 1px solid #f0f0f0; border-radius: 6px; }
.off-name { font-size: 15px; font-weight: 600; color: rgba(0, 0, 0, 0.88); line-height: 1.6; margin-bottom: 6px; }
.off-meta { display: flex; flex-direction: column; gap: 4px; }
.off-tag { font-size: 12.5px; color: rgba(0, 0, 0, 0.65); word-break: break-all; }
.off-empty { padding: 12px 14px; background: #fffbe6; border: 1px dashed #e6a23c; border-radius: 6px; color: #d48806; font-size: 13px; line-height: 1.7; }
.hz-forward-footer { display: flex; justify-content: center; margin-top: 24px; }
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
</style>
