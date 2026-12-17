<template>
  <!-- 隐患审核弹窗（污水同款）：上报→整改（只读）→审核（*审核意见单选：通过/驳回）三节点时间线 -->
  <a-modal :open="open" width="640px" :footer="null" class="hz-audit-modal" @cancel="$emit('close')">
    <template #title>
      <div class="hd-title">隐患审核<div class="hd-title-line"></div></div>
    </template>
    <div v-if="row" class="hz-audit">
      <!-- 隐患概要标题 -->
      <div class="dz-title">{{ row.desc }}</div>

      <!-- 时间线：上报（只读）→ 整改（只读回显养护单位填报）→ 审核（审核表单） -->
      <div class="dz-timeline">
        <div class="dz-node">
          <div class="dz-node-name">上报</div>
          <div class="dz-node-body">
            <div class="dz-line-row"><span class="dz-label">隐患问题描述：</span><span class="dz-value">{{ row.desc }}</span></div>
            <div class="dz-line-row"><span class="dz-label">隐患问题照片：</span>
              <img v-if="row.imgSrc" :src="row.imgSrc" class="dz-photo" @click="preview(row.imgSrc)" />
              <span v-else class="dz-value dz-muted">{{ row.photo || '—' }}</span>
            </div>
            <div class="dz-line-row"><span class="dz-label">整改意见与建议：</span><span class="dz-value">{{ row.advice }}</span></div>
            <div class="dz-line-row"><span class="dz-label">上报人员：</span><span class="dz-value">{{ row.reporter || '—' }}</span><span class="dz-gap"></span><span class="dz-label">上报时间：</span><span class="dz-value">{{ row.reportTime || '—' }}</span></div>
          </div>
        </div>
        <div class="dz-node">
          <div class="dz-node-name">整改</div>
          <div class="dz-node-body">
            <template v-if="row.fix">
              <div class="dz-line-row"><span class="dz-label">整改描述：</span><span class="dz-value">{{ row.fix.desc }}</span></div>
              <div class="dz-line-row"><span class="dz-label">处置照片/附件：</span>
                <img v-for="(ph, i) in row.fix.photos" :key="i" :src="ph" class="dz-photo" style="margin-right: 8px" @click="preview(ph)" />
              </div>
              <div class="dz-line-row"><span class="dz-label">整改人员：</span><span class="dz-value">{{ row.fix.unit }}</span><span class="dz-gap"></span><span class="dz-label">整改时间：</span><span class="dz-value">{{ row.fix.submitTime }}</span></div>
            </template>
          </div>
        </div>
        <div class="dz-node">
          <div class="dz-node-name">审核</div>
          <div class="dz-node-body">
            <div class="dz-line-row"><span class="dz-label">当前状态：</span><span class="status-tag s-verify">待审核</span></div>
            <div class="audit-form">
              <div class="audit-label"><span class="req">*</span>审核意见：</div>
              <a-radio-group v-model:value="choice">
                <a-radio value="通过">通过</a-radio>
                <a-radio value="驳回">驳回</a-radio>
              </a-radio-group>
              <!-- 驳回时必填意见反馈（退回整改的说明） -->
              <div v-if="choice === '驳回'" class="reject-form">
                <div class="audit-label"><span class="req">*</span>意见反馈：</div>
                <a-textarea v-model:value="rejectNote" placeholder="请输入" :rows="3" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="hz-audit-footer">
      <a-button @click="$emit('close')">取 消</a-button>
      <a-button type="primary" style="margin-left: 12px" @click="handleSubmit">提交审核结果</a-button>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, watch, h } from 'vue'
import { Modal, message } from 'ant-design-vue'
import { saveHazardAudit, removeHazardFix, type HzRow } from '@/utils/saHazardData'

defineOptions({ name: 'HazardAuditModal' })

const props = defineProps<{ open: boolean; row: HzRow | null }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'submitted'): void }>()

const choice = ref<string | undefined>(undefined)
const rejectNote = ref('')

watch(() => props.open, (v) => { if (v) { choice.value = undefined; rejectNote.value = '' } })

function preview(url: string) {
  Modal.info({ title: '照片预览', width: 720, content: h('img', { src: url, style: { width: '100%', borderRadius: '4px' } }) })
}

function nowStamp(): string {
  const d = new Date(); const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

// 提交审核：通过 → 状态审核通过（整改闭环）；驳回 → 必填意见反馈，删除整改填报退回养护单位重新整改
function handleSubmit() {
  if (!props.row) return
  if (!choice.value) {
    message.warning({ content: '请选择审核意见！', class: 'sa-hint-toast' })
    return
  }
  const pass = choice.value === '通过'
  if (!pass && !rejectNote.value.trim()) {
    message.warning({ content: '请填写意见反馈！', class: 'sa-hint-toast' })
    return
  }
  // 驳回时把上次整改填报内容快照进审核记录（lastFix）：重新填报时回显，保留整改过程记录；时间上填报早于本次审核
  saveHazardAudit(props.row.key, { choice: pass ? '通过' : '驳回', note: pass ? '' : rejectNote.value.trim(), time: nowStamp(), lastFix: pass || !props.row.fix ? undefined : { ...props.row.fix } })
  if (!pass) {
    removeHazardFix(props.row.key)   // 驳回：退回整改（状态回待整改，养护单位重新填报）
    message.success({ content: `审核结果：驳回，隐患已退回养护单位重新整改。意见反馈：${rejectNote.value.trim()}`, class: 'sa-hint-toast' })
  } else {
    message.success({ content: '审核结果：通过，隐患整改闭环完成。', class: 'sa-hint-toast' })
  }
  emit('submitted')
}
</script>

<style scoped lang="scss">
// 污水同款：蓝字标题+短下划线
.hd-title { font-size: 16px; font-weight: 600; color: #1677ff; line-height: 1.2; padding-top: 2px;
  .hd-title-line { width: 64px; height: 3px; background: #1677ff; border-radius: 2px; margin-top: 6px; } }
.hz-audit { font-size: 13.5px; }
.dz-title { color: #1677ff; font-weight: 600; font-size: 17px; line-height: 1.6; margin: 2px 0 14px; }
.dz-timeline { margin-top: 4px; }
.dz-node { display: flex; gap: 14px; position: relative;
  & + .dz-node { margin-top: 18px; } }
.dz-node::before { content: ''; position: absolute; left: 23px; top: 16px; bottom: -18px; border-left: 1px dashed rgba(0, 0, 0, 0.25); }
.dz-node:last-child::before { display: none; }
.dz-node-name { flex-shrink: 0; width: 46px; text-align: center; font-weight: 600; color: rgba(0, 0, 0, 0.85); position: relative; }
.dz-node-name::after { content: ''; position: absolute; left: 50%; top: -15px; transform: translateX(-50%); width: 10px; height: 10px; border-radius: 50%; background: #1677ff; }
.dz-node-body { flex: 1; min-width: 0; padding-top: 4px; }
.dz-line-row { display: flex; align-items: flex-start; gap: 2px; margin-bottom: 8px; flex-wrap: wrap;
  .dz-label { flex-shrink: 0; color: rgba(0, 0, 0, 0.5); } }
.dz-label { color: rgba(0, 0, 0, 0.5); }
.dz-value { color: rgba(0, 0, 0, 0.85); word-break: break-all; }
.dz-muted { color: rgba(0, 0, 0, 0.45); }
.dz-gap { width: 18px; }
.dz-photo { width: 84px; height: 100px; object-fit: cover; background: #fff; border: 2px solid #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18); border-radius: 2px; cursor: zoom-in; display: block; }
.reject-form { margin-top: 12px; }
.audit-form { margin-top: 12px; }
.audit-label { margin-bottom: 8px; color: rgba(0, 0, 0, 0.85); }
.req { color: #f5222d; margin-right: 2px; }
.status-tag { display: inline-block; padding: 1px 10px; border-radius: 4px; font-size: 12px;
  &.s-verify { color: #d48806; background: #fdf6ec; } }
.hz-audit-footer { display: flex; justify-content: center; margin-top: 20px; }
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
</style>
