<template>
  <!-- 整改计划详情弹窗（污水同款）：整改计划提交后只读查看 -->
  <a-modal :open="open" width="680px" :footer="null" class="hz-plan-detail-modal" @cancel="$emit('close')">
    <template #title>
      <div class="hd-title">整改计划详情<div class="hd-title-line"></div></div>
    </template>
    <div v-if="plan" class="plan-form">
      <div class="pf-item">
        <div class="pf-label"><span class="req">*</span>整改计划填报：</div>
        <div class="detail-text">{{ plan.desc }}</div>
      </div>
      <div class="pf-item">
        <div class="pf-label">附件（支持计划的相关材料）：</div>
        <div v-if="plan.files.length" class="detail-files">
          <div v-for="(f, i) in plan.files" :key="i" class="detail-file">{{ f }}</div>
        </div>
        <div v-else class="detail-empty">—</div>
      </div>
      <div class="pf-row2">
        <div class="pf-item"><div class="pf-label"><span class="req">*</span>整改时限：</div>
          <div class="detail-text">{{ plan.days }}天</div>
        </div>
        <div class="pf-item" style="align-self: end;"><div class="pf-hint">整改时限不超过3年</div></div>
      </div>
      <div class="pf-row2">
        <div class="pf-item"><div class="pf-label"><span class="req">*</span>联系人：</div><div class="detail-text">{{ plan.contact }}</div></div>
        <div class="pf-item"><div class="pf-label"><span class="req">*</span>联系方式（对应联系人）：</div><div class="detail-text">{{ plan.contactPhone }}</div></div>
      </div>
      <div class="pf-row2">
        <div class="pf-item"><div class="pf-label"><span class="req">*</span>责任人：</div><div class="detail-text">{{ plan.resp }}</div></div>
        <div class="pf-item"><div class="pf-label"><span class="req">*</span>联系方式（对应责任人）：</div><div class="detail-text">{{ plan.respPhone }}</div></div>
      </div>
      <div class="pf-item">
        <div class="pf-label">关联工程项目：</div>
        <div class="detail-text">{{ plan.project || '—' }}</div>
      </div>
    </div>
    <div class="hz-detail-footer">
      <a-button @click="$emit('close')">关 闭</a-button>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import type { RectifyPlan } from '@/utils/saHazardData'

defineOptions({ name: 'HazardPlanDetailModal' })
const props = defineProps<{ open: boolean; plan: RectifyPlan | null }>()
defineEmits<{ (e: 'close'): void }>()
</script>

<style scoped lang="scss">
.hd-title { font-size: 16px; font-weight: 600; color: #1677ff; line-height: 1.2; padding-top: 2px;
  .hd-title-line { width: 64px; height: 3px; background: #1677ff; border-radius: 2px; margin-top: 6px; } }
.plan-form { font-size: 13.5px; padding-top: 4px; }
.pf-item { margin-bottom: 16px; }
.pf-label { margin-bottom: 6px; color: rgba(0, 0, 0, 0.85); }
.pf-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; }
.pf-hint { color: rgba(0, 0, 0, 0.45); font-size: 12.5px; }
.req { color: #f5222d; margin-right: 2px; }
.detail-text { padding: 6px 11px; background: #fafafa; border: 1px solid #f0f0f0; border-radius: 4px; color: rgba(0, 0, 0, 0.85); line-height: 1.7; word-break: break-all; min-height: 34px; }
.detail-files { display: flex; flex-direction: column; gap: 6px; }
.detail-file { padding: 5px 11px; background: #fafafa; border: 1px solid #f0f0f0; border-radius: 4px; color: #1677ff; font-size: 13px; word-break: break-all; }
.detail-empty { padding: 6px 11px; color: rgba(0, 0, 0, 0.35); }
.hz-detail-footer { display: flex; justify-content: center; margin-top: 20px; }
</style>
