<template>
  <!-- 整改填报弹窗（污水隐患整改模块同款）：只读隐患详情 + 时间线 + 整改填报表单（详情与填报合并页） -->
  <a-modal :open="open" width="640px" :footer="null" class="hz-fix-modal" @cancel="$emit('close')">
    <template #title>
      <div class="hd-title">{{ readonly ? '整改详情' : '整改填报' }}<div class="hd-title-line"></div></div>
    </template>
    <div v-if="row" class="hz-fix">
      <!-- 只读隐患详情概要（与隐患详情弹窗同款：蓝色隐患标题 + 等级/截止 + 主体/单元 + 委托单位/地区） -->
      <div class="dz-title">{{ row.desc }}</div>
      <div class="dz-pair">
        <div class="dz-item"><span class="dz-label">隐患等级</span><span class="dz-value" :style="{ color: levelColor(row.level), fontWeight: 600 }">{{ row.level }}</span></div>
        <div class="dz-item"><span class="dz-label">整改截止日期</span><span class="dz-value">{{ row.deadline }}</span></div>
      </div>
      <div class="dz-pair">
        <div class="dz-item"><span class="dz-label">评估主体</span><span class="dz-value">{{ row.subject }}</span></div>
        <div class="dz-item"><span class="dz-label">评估单元</span><span class="dz-value">{{ row.unit }}</span></div>
      </div>
      <div class="dz-pair">
        <div class="dz-item"><span class="dz-label">委托单位</span><span class="dz-value">{{ row.unitName }}</span></div>
        <div class="dz-item"><span class="dz-label">所属地区</span><span class="dz-value">{{ row.region || '—' }}</span></div>
      </div>

      <!-- 时间线：上报 → 整改（上一轮）→ 审核 → 整改（当前轮），驳回退回反复流转时各轮独立成节点、两轮内容不混放 -->
      <div class="dz-timeline">
        <div class="dz-node">
          <div class="dz-node-name">上报</div>
          <div class="dz-node-body">
            <div class="dz-line-row"><span class="dz-label">隐患问题描述：</span><span class="dz-value">{{ row.desc }}</span></div>
            <div class="dz-line-row"><span class="dz-label">隐患问题照片：</span>
              <img v-if="row.imgSrc" :src="row.imgSrc" class="dz-photo" @click="previewPhoto(row.imgSrc)" />
              <span v-else class="dz-value dz-muted">{{ row.photo || '—' }}</span>
            </div>
            <div class="dz-line-row"><span class="dz-label">整改意见与建议：</span><span class="dz-value">{{ row.advice }}</span></div>
            <div class="dz-line-row"><span class="dz-label">上报人员：</span><span class="dz-value">{{ row.reporter || '—' }}</span><span class="dz-gap"></span><span class="dz-label">上报时间：</span><span class="dz-value">{{ row.reportTime || '—' }}</span></div>
          </div>
        </div>
        <!-- 整改（上一轮）：审核驳回退回时保留的首次整改填报，独立节点只读展示（提交时间早于审核驳回时间） -->
        <div v-if="row.audit?.lastFix" class="dz-node">
          <div class="dz-node-name">整改</div>
          <div class="dz-node-body">
            <div class="dz-line-row"><span class="dz-label">整改单位：</span><span class="dz-value">{{ row.audit.lastFix.unit }}</span><span class="dz-gap"></span><span class="dz-label">提交时间：</span><span class="dz-value">{{ row.audit.lastFix.submitTime }}</span></div>
            <div class="dz-line-row"><span class="dz-label">隐患整改描述：</span><span class="dz-value">{{ row.audit.lastFix.desc }}</span></div>
            <div class="dz-line-row"><span class="dz-label">整改后照片：</span>
              <img v-for="(ph, i) in row.audit.lastFix.photos" :key="i" :src="ph" class="dz-photo" style="margin-right: 8px" @click="previewPhoto(ph)" />
            </div>
          </div>
        </div>
        <!-- 审核：审核人员/时间/结果/意见反馈（驳回退回重新整改 / 通过闭环） -->
        <div v-if="row.audit" class="dz-node">
          <div class="dz-node-name">审核</div>
          <div class="dz-node-body">
            <div class="dz-line-row"><span class="dz-label">审核人员：</span><span class="dz-value">{{ row.reporter || '—' }}</span><span class="dz-gap"></span><span class="dz-label">审核时间：</span><span class="dz-value">{{ row.audit.time }}</span></div>
            <div class="dz-line-row"><span class="dz-label">审核结果：</span><span :class="['status-tag', row.audit.choice === '通过' ? 's-done' : 's-reject']">{{ row.audit.choice === '通过' ? '通过' : '审核驳回（退回重新整改）' }}</span></div>
            <div class="dz-line-row"><span class="dz-label">意见反馈：</span><span class="dz-value">{{ row.audit.note || '—' }}</span></div>
          </div>
        </div>
        <!-- 整改（当前轮）：当前状态 + 填报表单（或已提交回显） -->
        <div class="dz-node">
          <div class="dz-node-name">整改</div>
          <div class="dz-node-body">
            <div class="dz-line-row"><span class="dz-label">当前状态：</span><span :class="['status-tag', `s-${STATUS_CLASS[row.status] || 'wait'}`]">{{ row.status }}</span></div>
            <!-- 填报表单（单列通栏，必填红星；按污水整改弹窗逐项对齐）；已提交（readonly）→ 只读回显，等编制人审核 -->
            <template v-if="!readonly">
              <div class="fix-form">
                <div class="fix-item">
                  <div class="fix-label"><span class="req">*</span>隐患整改描述：</div>
                  <a-textarea v-model:value="fixForm.desc" placeholder="请输入" :rows="4" />
                </div>
                <div class="fix-item">
                  <div class="fix-label"><span class="req">*</span>上传整改后照片：</div>
                  <a-upload
                    :file-list="uploadItems"
                    list-type="picture-card"
                    accept=".png,.jpg,.jpeg"
                    :before-upload="handleBeforeUpload"
                    @remove="handleRemove"
                    @preview="(f: UploadFile) => f.url && previewPhoto(f.url)"
                  >
                    <div v-if="uploadItems.length < 3" class="upload-entry">
                      <PlusOutlined style="font-size: 20px; color: rgba(0, 0, 0, 0.45)" />
                      <div style="font-size: 12px; color: rgba(0, 0, 0, 0.45)">上传照片</div>
                    </div>
                  </a-upload>
                  <div class="upload-tip">单文件大小不超过<span class="req">100MB</span>，仅支持<span class="req">png/jpg/jpeg</span>格式，最多3张</div>
                </div>
              </div>
            </template>
            <template v-else-if="row.fix">
              <div class="dz-line-row"><span class="dz-label">隐患整改描述：</span><span class="dz-value">{{ row.fix.desc }}</span></div>
              <div class="dz-line-row"><span class="dz-label">整改后照片：</span>
                <img v-for="(ph, i) in row.fix.photos" :key="i" :src="ph" class="dz-photo" style="margin-right: 8px" @click="previewPhoto(ph)" />
              </div>
              <div class="dz-line-row"><span class="dz-label">整改单位：</span><span class="dz-value">{{ row.fix.unit }}</span><span class="dz-gap"></span><span class="dz-label">提交时间：</span><span class="dz-value">{{ row.fix.submitTime }}</span></div>
            </template>
          </div>
        </div>
      </div>
    </div>
    <div class="hz-fix-footer">
      <a-button v-if="!readonly" @click="$emit('close')">取 消</a-button>
      <a-button v-if="!readonly" type="primary" style="margin-left: 12px" @click="handleSubmit">提交整改结果</a-button>
      <a-button v-else @click="$emit('close')">关 闭</a-button>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Modal, message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import type { UploadFile } from 'ant-design-vue'
import { h } from 'vue'
import { saveHazardFix, type HzRow } from '@/utils/saHazardData'

defineOptions({ name: 'HazardFixModal' })

const props = defineProps<{ open: boolean; row: HzRow | null; fixUnit: string; readonly?: boolean }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'submitted'): void }>()

const STATUS_CLASS: Record<string, string> = { 待整改: 'wait', 待审核: 'verify', 审核通过: 'done', 审核驳回: 'reject' }

const fixForm = ref<{ desc: string }>({ desc: '' })
const uploadItems = ref<UploadFile[]>([])

// 打开弹窗：回显已提交的整改内容；审核驳回退回时上一轮内容在流程线独立节点展示，本轮表单清空重新填报（两轮内容不混放）
watch(() => props.open, (v) => {
  if (v && props.row) {
    const base = props.row.fix
    fixForm.value.desc = base?.desc || ''
    uploadItems.value = (base?.photos || []).map((url, i) => ({
      uid: `re_${i}`, name: `整改照片${i + 1}.jpg`, status: 'done', thumbUrl: url, url,
    }))
  }
})

// 照片压缩（长边≤1000px、jpeg 0.72）后转 base64：保证 localStorage 可持久化（跨端共享给编制人审核）
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const max = 1000
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.72))
      }
      img.onerror = reject
      img.src = reader.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function handleBeforeUpload(file: File) {
  if (!/image\/(png|jpe?g)/i.test(file.type || '')) {
    message.warning({ content: '仅支持 png/jpg/jpeg 格式照片！', class: 'sa-hint-toast' })
    return false
  }
  try {
    const url = await compressImage(file)
    uploadItems.value = [...uploadItems.value, { uid: `${Date.now()}_${uploadItems.value.length}`, name: file.name || '整改照片.jpg', status: 'done', thumbUrl: url, url }]
  } catch {
    message.warning({ content: '照片读取失败，请重试！', class: 'sa-hint-toast' })
  }
  return false  // 阻止组件默认上传（受控 file-list）
}

function handleRemove(f: UploadFile) {
  uploadItems.value = uploadItems.value.filter(x => x.uid !== f.uid)
}

function previewPhoto(url: string) {
  Modal.info({ title: '照片预览', width: 720, content: h('img', { src: url, style: { width: '100%', borderRadius: '4px' } }) })
}

function nowStamp(): string {
  const d = new Date(); const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

// 提交校验（必填拦截）：整改描述非空 + 至少1张整改后照片
function handleSubmit() {
  if (!props.row) return
  if (!fixForm.value.desc.trim()) {
    message.warning({ content: '请填写隐患整改描述！', class: 'sa-hint-toast' })
    return
  }
  if (!uploadItems.value.length) {
    message.warning({ content: '请上传整改后照片！', class: 'sa-hint-toast' })
    return
  }
  saveHazardFix(props.row.key, {
    desc: fixForm.value.desc.trim(),
    photos: uploadItems.value.map(x => x.url || x.thumbUrl!).filter(Boolean) as string[],
    unit: props.fixUnit,
    submitTime: nowStamp(),
  })
  message.success({ content: '整改结果已提交，等待报告编制人审核。', class: 'sa-hint-toast' })
  emit('submitted')
}

function levelColor(lv: string): string { return lv === '重大隐患' ? '#f5222d' : lv === '较大隐患' ? '#fa8c16' : '#1677ff' }
</script>

<style scoped lang="scss">
// 污水同款：蓝字标题+短下划线
.hd-title { font-size: 16px; font-weight: 600; color: #1677ff; line-height: 1.2; padding-top: 2px;
  .hd-title-line { width: 64px; height: 3px; background: #1677ff; border-radius: 2px; margin-top: 6px; } }
.hz-fix { font-size: 13.5px; }
.dz-title { color: #1677ff; font-weight: 600; font-size: 17px; line-height: 1.6; margin: 2px 0 12px; }
.dz-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin-bottom: 8px; }
.dz-item { display: flex; align-items: baseline; gap: 8px; min-width: 0;
  .dz-label { flex-shrink: 0; color: rgba(0, 0, 0, 0.5); } }
.dz-label { color: rgba(0, 0, 0, 0.5); }
.dz-value { color: rgba(0, 0, 0, 0.85); word-break: break-all; }
.dz-muted { color: rgba(0, 0, 0, 0.45); }
.dz-timeline { margin-top: 18px; }
.dz-node { display: flex; gap: 14px; position: relative;
  & + .dz-node { margin-top: 18px; } }
.dz-node::before { content: ''; position: absolute; left: 23px; top: 16px; bottom: -18px; border-left: 1px dashed rgba(0, 0, 0, 0.25); }
.dz-node:last-child::before { display: none; }
.dz-node-name { flex-shrink: 0; width: 46px; text-align: center; font-weight: 600; color: rgba(0, 0, 0, 0.85); position: relative; }
.dz-node-name::after { content: ''; position: absolute; left: 50%; top: -15px; transform: translateX(-50%); width: 10px; height: 10px; border-radius: 50%; background: #1677ff; }
.dz-node-body { flex: 1; min-width: 0; }
.dz-line-row { display: flex; align-items: flex-start; gap: 2px; margin-bottom: 8px; flex-wrap: wrap;
  .dz-label { flex-shrink: 0; } }
.dz-gap { width: 18px; }
.dz-photo { width: 84px; height: 100px; object-fit: cover; background: #fff; border: 2px solid #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18); border-radius: 2px; cursor: zoom-in; display: block; }
// 填报表单（污水截图同款：单列通栏、必填红星、提示文案红色高亮）
.fix-form { margin-top: 14px; }
.fix-item { margin-bottom: 14px;
  & + .fix-item { } }
.fix-label { margin-bottom: 6px; color: rgba(0, 0, 0, 0.85); }
.req { color: #f5222d; margin-right: 2px; }
.upload-tip { font-size: 12px; color: rgba(0, 0, 0, 0.45); margin-top: 4px; }
.upload-entry { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.status-tag { display: inline-block; padding: 1px 10px; border-radius: 4px; font-size: 12px;
  &.s-wait { color: #fa8c16; background: #fff7e6; }
  &.s-verify { color: #d48806; background: #fdf6ec; }
  &.s-done { color: #52c41a; background: #f6ffed; }
  &.s-reject { color: #f5222d; background: #fff1f0; } }
.hz-fix-footer { display: flex; justify-content: center; margin-top: 20px; }
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
:deep(.ant-upload.ant-upload-select-picture-card) { width: 84px; height: 100px; }
:deep(.ant-upload-list-item-container) { width: 84px; height: 100px; }
</style>
