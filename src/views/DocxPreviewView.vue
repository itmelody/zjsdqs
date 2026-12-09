<template>
  <div class="dpv-page">
    <!-- 顶部工具条：格式标识 + 文件名 + 大小 + 下载 -->
    <div class="dpv-toolbar">
      <div class="dpv-info">
        <span class="dpv-badge">DOCX</span>
        <span class="dpv-name" :title="name">{{ name }}</span>
        <span v-if="sizeText" class="dpv-size">{{ sizeText }}</span>
      </div>
      <div class="dpv-ops">
        <a-button size="small" @click="download">
          <template #icon><DownloadOutlined /></template>
          下载
        </a-button>
      </div>
    </div>

    <!-- 文档区：Word 分页样式（灰底 + 白纸卡片）；浏览器本地渲染，文件不经任何第三方服务 -->
    <div class="dpv-body">
      <div v-if="state === 'loading'" class="dpv-center">
        <a-spin size="large" />
        <div class="dpv-center-text">正在解析文档…</div>
      </div>
      <div v-else-if="state === 'error'" class="dpv-center">
        <div class="dpv-err-icon">⚠</div>
        <div class="dpv-err-title">{{ errorMsg }}</div>
        <div class="dpv-err-text">请重试，或下载后用 Word/WPS 打开</div>
        <a-button type="primary" @click="load">重新加载</a-button>
      </div>
      <div v-else ref="docxBox" class="dpv-docx"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { DownloadOutlined } from '@ant-design/icons-vue'
import { renderAsync } from 'docx-preview'

/* 附件在线预览（Word）：由 PageCommentLayer 评论附件点击时以新页签唤起
   query：u=服务器直链（API 模式）  n=文件名  s=大小(字节)
   本地降级模式附件为 data URL（过长不能进 query），经 sessionStorage 中转（window.open 新页签复制副本） */
const DOCX_TAB_STORE_KEY = 'pc-docx-tab-preview'

const route = useRoute()
const name = ref(String(route.query.n || '未命名文档.docx'))
const rawSize = Number(route.query.s || 0)

const state = ref<'loading' | 'ok' | 'error'>('loading')
const errorMsg = ref('文档解析失败')
const docxBox = ref<HTMLElement | null>(null)
let objectUrl = ''
let srcCache: string | null = null

const sizeText = computed(() => {
  if (!rawSize) return ''
  if (rawSize < 1024) return `${rawSize} B`
  if (rawSize < 1024 * 1024) return `${(rawSize / 1024).toFixed(1)} KB`
  return `${(rawSize / 1024 / 1024).toFixed(2)} MB`
})

// 解析附件来源：优先 query 直链；否则读取 sessionStorage 中转的 data URL
function resolveSrc(): string {
  const u = String(route.query.u || '')
  if (u) return u
  try {
    const raw = sessionStorage.getItem(DOCX_TAB_STORE_KEY)
    if (raw) {
      sessionStorage.removeItem(DOCX_TAB_STORE_KEY)
      const o = JSON.parse(raw)
      if (o && typeof o.src === 'string') return o.src
    }
  } catch {
    /* 解析失败按缺失处理 */
  }
  return ''
}

async function load() {
  if (srcCache === null) srcCache = resolveSrc()
  if (!srcCache) {
    errorMsg.value = '缺少附件参数'
    state.value = 'error'
    return
  }
  state.value = 'loading'
  try {
    const res = await fetch(srcCache)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.arrayBuffer()
    if (!data.byteLength) throw new Error('空文件')
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    objectUrl = URL.createObjectURL(new Blob([data]))
    state.value = 'ok'
    await new Promise((r) => requestAnimationFrame(r))
    if (!docxBox.value) return
    docxBox.value.innerHTML = ''
    await renderAsync(data, docxBox.value, undefined, {
      className: 'docx',
      inWrapper: true,
      ignoreWidth: false,
      ignoreHeight: false,
      breakPages: true,
      useBase64URL: true,
    })
  } catch (e: any) {
    errorMsg.value = e?.message?.includes('HTTP') ? `附件读取失败（${e.message}）` : '文档解析失败，可能是不含正文的特殊格式'
    state.value = 'error'
  }
}

function download() {
  if (!objectUrl) {
    message.warning('文档尚未加载完成，请稍候')
    return
  }
  const a = document.createElement('a')
  a.href = objectUrl
  a.download = name.value
  document.body.appendChild(a)
  a.click()
  a.remove()
}

onMounted(() => {
  document.title = `${name.value} · 附件预览`
  void load()
})

onBeforeUnmount(() => {
  if (objectUrl) URL.revokeObjectURL(objectUrl)
})
</script>

<style scoped>
.dpv-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #eef1f6;
}
.dpv-toolbar {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 20px;
  background: #fff;
  border-bottom: 1px solid #e3e9f2;
  position: sticky;
  top: 0;
  z-index: 10;
}
.dpv-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.dpv-badge {
  flex: none;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #1677ff;
  background: #e8f1ff;
  border: 1px solid #bcd8ff;
  border-radius: 6px;
  padding: 2px 8px;
}
.dpv-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #1f2d3d;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dpv-size {
  flex: none;
  font-size: 12px;
  color: #9aa8ba;
}
.dpv-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.dpv-center {
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #5a6b82;
}
.dpv-center-text {
  font-size: 13px;
  color: #7a8699;
}
.dpv-err-icon {
  font-size: 30px;
}
.dpv-err-title {
  font-size: 15px;
  font-weight: 600;
  color: #1f2d3d;
}
.dpv-err-text {
  font-size: 12.5px;
  color: #9aa8ba;
  margin-bottom: 6px;
}
.dpv-docx {
  padding: 24px 12px 48px;
}
</style>

<!-- docx-preview 产物无 scoped 标记，必须用全局选择器（同需求描述 v-html 的处理） -->
<style>
/* Word 分页观感：灰底、白色纸张卡片居中、页间距 */
.dpv-docx .docx-wrapper {
  background: transparent;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}
.dpv-docx .docx-wrapper > section.docx {
  box-shadow: 0 2px 14px rgba(15, 38, 82, 0.1);
  border-radius: 2px;
  margin-bottom: 0 !important;
}
/* 窄屏下纸张随宽度收缩 */
@media (max-width: 800px) {
  .dpv-docx .docx-wrapper > section.docx {
    box-shadow: none;
  }
}
</style>
