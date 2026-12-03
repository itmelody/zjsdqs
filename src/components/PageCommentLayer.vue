<template>
  <!-- 开发模式：右键评论层；演示模式完全不渲染 -->
  <div v-if="isDevMode" class="page-comment-layer">
    <!-- 评论图标 marks（文档坐标，随页面滚动） -->
    <div
      v-for="mark in marks"
      :key="mark.id"
      class="pc-mark"
      :class="{ resolved: mark.resolved }"
      :style="{ left: mark.x + 'px', top: mark.y + 'px' }"
      :title="mark.resolved ? '评论（已解决）' : '评论（未解决）'"
      @click.stop="openDetail(mark)"
    >
      <svg viewBox="0 0 28 28" fill="none">
        <path
          d="M24 4 H4 V19 H10 V25 L16 19 H24 Z"
          :fill="mark.resolved ? '#52c41a' : '#ff4d4f'"
          stroke="#ffffff"
          stroke-width="1.6"
        />
        <circle cx="10" cy="11.5" r="1.7" fill="#fff" />
        <circle cx="14" cy="11.5" r="1.7" fill="#fff" />
        <circle cx="18" cy="11.5" r="1.7" fill="#fff" />
      </svg>
    </div>

    <!-- 新建评论气泡 -->
    <div
      v-if="composer.show"
      class="pc-bubble pc-create"
      :style="composerStyle"
      @click.stop
      @contextmenu.stop.prevent
    >
      <div class="pc-create-input">
        <textarea
          ref="createInputRef"
          v-model="composer.text"
          placeholder="添加评论…"
          rows="3"
          @keydown.esc="closeComposer"
        ></textarea>
        <div v-if="composer.images.length || composer.files.length" class="pc-attach-preview">
          <div v-for="(img, i) in composer.images" :key="'i' + i" class="pc-attach-item">
            <img :src="img" />
            <span class="pc-attach-del" @click="composer.images.splice(i, 1)">×</span>
          </div>
          <div v-for="(f, i) in composer.files" :key="'f' + i" class="pc-attach-item file">
            <a :href="f.blob" :download="f.name">📄 {{ f.name }}</a>
            <span class="pc-attach-del" @click="composer.files.splice(i, 1)">×</span>
          </div>
        </div>
      </div>
      <div class="pc-divider"></div>
      <div class="pc-create-bar">
        <div class="pc-create-tools">
          <span class="pc-tool" title="表情" @click="emojiOpen = !emojiOpen">😊</span>
          <span class="pc-tool" title="图片" @click="pickImage">🖼️</span>
          <span class="pc-tool" title="文件" @click="pickFile">📎</span>
          <div v-if="emojiOpen" class="pc-emoji-panel">
            <span v-for="e in emojiList" :key="e" @click="composer.text += e; emojiOpen = false">{{ e }}</span>
          </div>
        </div>
        <button
          class="pc-send"
          :disabled="!canSend"
          :title="canSend ? '发送' : '请输入内容或添加附件'"
          @click="submitCreate"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 19 V5" />
            <path d="M5 12 L12 5 L19 12" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 评论详情气泡 -->
    <div v-if="detail.mark" class="pc-bubble pc-detail" :style="detailStyle" @click.stop @contextmenu.stop.prevent>
      <div class="pc-detail-head">
        <span class="pc-detail-title">评论</span>
        <span class="pc-detail-count" v-if="detail.mark.comments.length">{{ detail.mark.comments.length }} 条</span>
        <div class="pc-detail-actions">
          <button
            class="pc-head-btn"
            :title="detail.mark.resolved ? '标记为未解决' : '标记为已解决'"
            :class="{ active: detail.mark.resolved }"
            @click="toggleResolved"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M8 12 L11 15 L16.5 9.5" />
            </svg>
          </button>
          <button class="pc-head-btn danger" title="删除该评论" @click="removeMark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 7 H20" /><path d="M9 7 V4.5 H15 V7" /><path d="M6.5 7 L7.5 20 H16.5 L17.5 7" />
            </svg>
          </button>
          <button class="pc-head-btn" title="关闭" @click="detail.mark = null">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <path d="M6 6 L18 18" /><path d="M18 6 L6 18" />
            </svg>
          </button>
        </div>
      </div>
      <div class="pc-divider"></div>
      <div class="pc-comments">
        <div v-if="!detail.mark.comments.length" class="pc-empty">暂无评论</div>
        <div v-for="c in detail.mark.comments" :key="c.id" class="pc-comment">
          <div class="pc-avatar">Y</div>
          <div class="pc-comment-main">
            <div class="pc-comment-meta">
              <span class="pc-comment-author">{{ c.author }}</span>
              <span class="pc-comment-time">{{ formatTime(c.time) }}</span>
            </div>
            <div class="pc-comment-text">{{ c.text }}</div>
            <div v-if="c.images?.length" class="pc-comment-imgs">
              <img v-for="(img, i) in c.images" :key="i" :src="img" @click="previewImage(img)" />
            </div>
            <div v-if="c.files?.length" class="pc-comment-files">
              <a v-for="f in c.files" :key="f.name" :href="runtimeFileUrl(f)" :download="f.name" class="pc-file-link">📄 {{ f.name }}（{{ Math.max(1, Math.round(f.size / 1024)) }}KB）</a>
            </div>
          </div>
        </div>
      </div>
      <div class="pc-reply">
        <div class="pc-avatar">Y</div>
        <div class="pc-reply-box" :class="{ focused: replyFocused }">
          <textarea
            v-model="detail.reply"
            placeholder="回复…"
            rows="1"
            @focus="replyFocused = true"
            @blur="replyFocused = false"
            @keydown.esc="detail.mark = null"
          ></textarea>
          <button class="pc-send small" :disabled="!detail.reply.trim()" @click="submitReply">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 19 V5" /><path d="M5 12 L12 5 L19 12" />
            </svg>
          </button>
        </div>
      </div>
      <div v-if="detail.mark.resolved" class="pc-resolved-bar">✓ 已解决</div>
    </div>

    <!-- 图片预览 -->
    <div v-if="previewSrc" class="pc-preview" @click="previewSrc = ''">
      <img :src="previewSrc" />
    </div>

    <!-- 点击空白关闭 -->
    <div v-if="composer.show || detail.mark" class="pc-mask" @click="closeAll"></div>

    <input ref="imageInputRef" type="file" accept="image/*" multiple hidden @change="onImagePicked" />
    <input ref="fileInputRef" type="file" multiple hidden @change="onFilePicked" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'

interface PcFile { name: string; size: number; type: string; blob?: string }
interface PcComment {
  id: string
  author: string
  time: number
  text: string
  images: string[]
  files: PcFile[]
}
interface PcMark {
  id: string
  x: number
  y: number
  resolved: boolean
  createdAt: number
  comments: PcComment[]
}

const route = useRoute()
const AUTHOR = 'YanBilian'

const MODE_KEY = 'page-comment-mode'
const mode = ref<'dev' | 'demo'>(readMode())
const isDevMode = computed(() => mode.value === 'dev')

const marks = ref<PcMark[]>([])
const storageKey = computed(() => `page-comments:${route.path}`)

// 新建气泡
const composer = reactive({
  show: false,
  x: 0,
  y: 0,
  text: '',
  images: [] as string[],
  files: [] as PcFile[],
})
const emojiOpen = ref(false)
const emojiList = ['😀', '😅', '👍', '👎', '🙏', '🎉', '❤️', '🔥', '✅', '❌', '⚠️', '💡', '📌', '🤔', '😂', '😮']

// 详情气泡
const detail = reactive({
  mark: null as PcMark | null,
  reply: '',
})
const replyFocused = ref(false)
const previewSrc = ref('')

const createInputRef = ref<HTMLTextAreaElement>()
const imageInputRef = ref<HTMLInputElement>()
const fileInputRef = ref<HTMLInputElement>()

function readMode(): 'dev' | 'demo' {
  try {
    return (localStorage.getItem(MODE_KEY) as 'dev' | 'demo') || 'dev'
  } catch {
    return 'dev'
  }
}

function loadMarks() {
  try {
    marks.value = JSON.parse(localStorage.getItem(storageKey.value) || '[]')
  } catch {
    marks.value = []
  }
}

function saveMarks() {
  try {
    localStorage.setItem(storageKey.value, JSON.stringify(marks.value))
  } catch {
    // 超容量（大图）时提醒
    alert('保存失败：附件过大导致本地存储超限，请减少图片数量')
  }
}

function uid() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

// ---------- 模式切换联动（Portal 等页面派发） ----------
function onModeChange() {
  mode.value = readMode()
}
window.addEventListener('pagecomment-mode', onModeChange)
// 同页多组件（storage 事件不触发自身页）由自定义事件负责

// ---------- 右键新建 ----------
function onContextMenu(e: MouseEvent) {
  if (mode.value !== 'dev') return
  const target = e.target as HTMLElement
  // 输入类控件保留浏览器默认菜单
  if (target.matches('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) return
  e.preventDefault()
  emojiOpen.value = false
  detail.mark = null
  composer.show = true
  composer.x = Math.min(e.clientX, window.innerWidth - 360)
  composer.y = Math.min(e.clientY, window.innerHeight - 240)
  composer.text = ''
  composer.images = []
  composer.files = []
  nextTick(() => createInputRef.value?.focus())
}

const composerStyle = computed(() => ({ left: composer.x + 'px', top: composer.y + 'px' }))
const canSend = computed(() => !!(composer.text.trim() || composer.images.length || composer.files.length))

function closeComposer() {
  composer.show = false
  emojiOpen.value = false
}

// ---------- 附件 ----------
function pickImage() { imageInputRef.value?.click() }
function pickFile() { fileInputRef.value?.click() }

function onImagePicked(e: Event) {
  const files = (e.target as HTMLInputElement).files
  if (!files) return
  Array.from(files).forEach((f) => {
    if (f.size > 400 * 1024) {
      if (!confirm(`图片「${f.name}」超过 400KB，dataURL 可能超出本地存储容量，仍要添加吗？`)) return
    }
    const reader = new FileReader()
    reader.onload = () => composer.images.push(String(reader.result))
    reader.readAsDataURL(f)
  })
  ;(e.target as HTMLInputElement).value = ''
}

function onFilePicked(e: Event) {
  const files = (e.target as HTMLInputElement).files
  if (!files) return
  Array.from(files).forEach((f) => {
    composer.files.push({ name: f.name, size: f.size, type: f.type, blob: URL.createObjectURL(f) })
  })
  ;(e.target as HTMLInputElement).value = ''
}

function submitCreate() {
  if (!canSend.value) return
  const mark: PcMark = {
    id: uid(),
    // 气泡尖角指向右键点，mark 定位在尖角处（+18px 偏移避免遮住尖角）
    x: composer.x + 18 + window.scrollX,
    y: composer.y + 26 + window.scrollY,
    resolved: false,
    createdAt: Date.now(),
    comments: [{
      id: uid(),
      author: AUTHOR,
      time: Date.now(),
      text: composer.text.trim(),
      images: [...composer.images],
      files: composer.files.map((f) => ({ ...f })),
    }],
  }
  marks.value.push(mark)
  saveMarks()
  closeComposer()
}

// ---------- 详情 ----------
const bubblesHeight = 380
const detailStyle = computed(() => {
  if (!detail.mark) return {}
  const m = detail.mark
  let x = m.x - window.scrollX + 30
  let y = m.y - window.scrollY + 8
  if (x + 360 > window.innerWidth) x = m.x - window.scrollX - 390
  if (y + bubblesHeight > window.innerHeight) y = Math.max(12, window.innerHeight - bubblesHeight - 12)
  return { left: x + 'px', top: y + 'px' }
})

function openDetail(mark: PcMark) {
  composer.show = false
  detail.mark = mark
  detail.reply = ''
}

function closeAll() {
  composer.show = false
  detail.mark = null
  emojiOpen.value = false
}

function submitReply() {
  if (!detail.mark || !detail.reply.trim()) return
  detail.mark.comments.push({
    id: uid(),
    author: AUTHOR,
    time: Date.now(),
    text: detail.reply.trim(),
    images: [],
    files: [],
  })
  detail.reply = ''
  saveMarks()
}

function toggleResolved() {
  if (!detail.mark) return
  detail.mark.resolved = !detail.mark.resolved
  saveMarks()
}

function removeMark() {
  if (!detail.mark) return
  const idx = marks.value.findIndex((m) => m.id === detail.mark!.id)
  if (idx > -1) marks.value.splice(idx, 1)
  saveMarks()
  detail.mark = null
}

// 运行中新上传的文件用 blob 链接；刷新后 blob 失效则回退 #
function runtimeFileUrl(f: PcFile) {
  return f.blob || '#'
}

function formatTime(t: number) {
  const diff = Date.now() - t
  if (diff < 60_000) return '刚刚'
  if (diff < 3600_000) return `${Math.floor(diff / 60_000)} 分钟前`
  const d = new Date(t)
  const p = (n: number) => String(n).padStart(2, '0')
  const today = new Date()
  if (d.toDateString() === today.toDateString()) return `今天 ${p(d.getHours())}:${p(d.getMinutes())}`
  return `${d.getMonth() + 1}月${d.getDate()}日 ${p(d.getHours())}:${p(d.getMinutes())}`
}

function previewImage(src: string) {
  previewSrc.value = src
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    closeAll()
    previewSrc.value = ''
  }
}

onMounted(() => {
  loadMarks()
  document.addEventListener('contextmenu', onContextMenu)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('contextmenu', onContextMenu)
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('pagecomment-mode', onModeChange)
})

// 路由切换 → 重载当前页评论
watch(() => route.path, () => {
  closeAll()
  loadMarks()
})
</script>

<style lang="scss" scoped>
.page-comment-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  pointer-events: none;
  z-index: 9990;
}

// ---------- 评论图标 ----------
.pc-mark {
  position: absolute;
  width: 34px;
  height: 36px;
  margin: -8px 0 0 -14px;
  pointer-events: auto;
  cursor: pointer;
  filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.28));
  transition: transform 0.12s ease;

  &:hover {
    transform: scale(1.15);
  }
}

// ---------- 气泡通用 ----------
.pc-bubble {
  position: fixed;
  width: 340px;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 6px 28px rgba(0, 0, 0, 0.18), 0 1px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.06);
  pointer-events: auto;
  z-index: 100;

  &::before {
    // 指向尖角
    content: '';
    position: absolute;
    left: 14px;
    top: -8px;
    width: 0;
    height: 0;
    border-right: 9px solid transparent;
    border-bottom: 9px solid #2A64FF;
  }
}

.pc-mask {
  position: fixed;
  inset: 0;
  pointer-events: auto;
  z-index: 90;
}

.pc-divider {
  height: 1px;
  background: rgba(0, 0, 0, 0.07);
  margin: 0 4px;
}

// ---------- 新建 ----------
.pc-create-input {
  padding: 12px 14px 6px;

  textarea {
    width: 100%;
    border: none;
    outline: none;
    resize: none;
    font-size: 14px;
    line-height: 22px;
    color: rgba(0, 0, 0, 0.85);
    background: transparent;

    &::placeholder {
      color: rgba(0, 0, 0, 0.25);
    }
  }
}

.pc-attach-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 0 8px;

  .pc-attach-item {
    position: relative;
    display: inline-flex;
    align-items: center;
    max-width: 100%;

    img {
      height: 44px;
      border-radius: 6px;
      border: 1px solid rgba(0, 0, 0, 0.1);
    }

    a {
      font-size: 12px;
      color: #2A64FF;
      background: #f5f7ff;
      border-radius: 6px;
      padding: 5px 8px;
      max-width: 260px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;

      &:hover {
        text-decoration: underline;
      }
    }

    .pc-attach-del {
      position: absolute;
      top: -7px;
      right: -7px;
      width: 16px;
      height: 16px;
      line-height: 15px;
      text-align: center;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.55);
      color: #fff;
      font-size: 11px;
      cursor: pointer;
    }
  }
}

.pc-create-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 10px 9px;
}

.pc-create-tools {
  display: flex;
  align-items: center;
  gap: 2px;
  position: relative;

  .pc-tool {
    width: 30px;
    height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    border-radius: 6px;
    cursor: pointer;

    &:hover {
      background: rgba(0, 0, 0, 0.05);
    }
  }
}

.pc-emoji-panel {
  position: absolute;
  bottom: 40px;
  left: 0;
  width: 208px;
  background: #fff;
  border-radius: 10px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.16);
  padding: 8px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 2px;

  span {
    font-size: 18px;
    text-align: center;
    cursor: pointer;
    border-radius: 5px;

    &:hover {
      background: rgba(0, 0, 0, 0.06);
    }
  }
}

.pc-send {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: #2A64FF;
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover:not(:disabled) {
    background: #1d54e0;
  }

  &:disabled {
    background: rgba(0, 0, 0, 0.12);
    cursor: not-allowed;

    svg {
      color: rgba(255, 255, 255, 0.85);
    }
  }

  &.small {
    width: 26px;
    height: 26px;

    svg {
      width: 13px;
      height: 13px;
    }
  }
}

// ---------- 详情 ----------
.pc-detail {
  display: flex;
  flex-direction: column;
  max-height: 400px;

  .pc-detail-head {
    display: flex;
    align-items: center;
    padding: 10px 12px 8px;

    .pc-detail-title {
      font-size: 15px;
      font-weight: 600;
      color: rgba(0, 0, 0, 0.88);
    }

    .pc-detail-count {
      margin-left: 8px;
      font-size: 12px;
      color: rgba(0, 0, 0, 0.4);
    }

    .pc-detail-actions {
      margin-left: auto;
      display: flex;
      gap: 2px;

      .pc-head-btn {
        width: 28px;
        height: 28px;
        border: none;
        background: transparent;
        border-radius: 6px;
        cursor: pointer;
        color: rgba(0, 0, 0, 0.6);
        display: inline-flex;
        align-items: center;
        justify-content: center;

        svg {
          width: 16px;
          height: 16px;
        }

        &:hover {
          background: rgba(0, 0, 0, 0.06);
        }

        &.active {
          color: #52c41a;

          &:hover {
            background: rgba(82, 196, 26, 0.12);
          }
        }

        &.danger:hover {
          color: #ff4d4f;
          background: rgba(255, 77, 79, 0.1);
        }
      }
    }
  }

  .pc-comments {
    flex: 1;
    overflow-y: auto;
    padding: 8px 12px;
    max-height: 250px;
  }

  .pc-empty {
    text-align: center;
    color: rgba(0, 0, 0, 0.3);
    font-size: 13px;
    padding: 18px 0;
  }

  .pc-comment {
    display: flex;
    gap: 9px;
    padding: 7px 0;

    .pc-avatar {
      flex: none;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: #6e7b8c;
      color: #fff;
      font-size: 13px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .pc-comment-main {
      min-width: 0;
      flex: 1;

      .pc-comment-meta {
        display: flex;
        align-items: baseline;
        gap: 8px;

        .pc-comment-author {
          font-size: 13px;
          font-weight: 600;
          color: rgba(0, 0, 0, 0.85);
        }

        .pc-comment-time {
          font-size: 11px;
          color: rgba(0, 0, 0, 0.35);
        }
      }

      .pc-comment-text {
        font-size: 13px;
        line-height: 20px;
        color: rgba(0, 0, 0, 0.75);
        word-break: break-word;
        white-space: pre-wrap;
      }

      .pc-comment-imgs {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 6px;

        img {
          max-width: 150px;
          max-height: 110px;
          border-radius: 6px;
          border: 1px solid rgba(0, 0, 0, 0.1);
          cursor: zoom-in;
        }
      }

      .pc-comment-files {
        margin-top: 6px;
        display: flex;
        flex-direction: column;
        gap: 4px;

        .pc-file-link {
          font-size: 12px;
          color: #2A64FF;
          background: #f5f7ff;
          border-radius: 6px;
          padding: 5px 8px;
          max-width: 260px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }
  }

  .pc-reply {
    display: flex;
    gap: 9px;
    padding: 10px 12px 12px;

    .pc-avatar {
      flex: none;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: #6e7b8c;
      color: #fff;
      font-size: 13px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .pc-reply-box {
      flex: 1;
      display: flex;
      align-items: flex-end;
      gap: 6px;
      background: rgba(0, 0, 0, 0.04);
      border: 1.5px solid transparent;
      border-radius: 10px;
      padding: 6px 8px;

      &.focused {
        background: #fff;
        border-color: #2A64FF;
      }

      textarea {
        flex: 1;
        border: none;
        outline: none;
        background: transparent;
        resize: none;
        font-size: 13px;
        line-height: 20px;
        max-height: 90px;
        color: rgba(0, 0, 0, 0.85);

        &::placeholder {
          color: rgba(0, 0, 0, 0.3);
        }
      }
    }
  }

  .pc-resolved-bar {
    text-align: center;
    font-size: 12px;
    color: #52c41a;
    background: rgba(82, 196, 26, 0.08);
    padding: 6px 0;
    border-radius: 0 0 13px 13px;
  }
}

// ---------- 图片预览 ----------
.pc-preview {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.72);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: zoom-out;
  pointer-events: auto;

  img {
    max-width: 88vw;
    max-height: 88vh;
    border-radius: 8px;
  }
}
</style>
