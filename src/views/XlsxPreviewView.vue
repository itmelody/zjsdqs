<template>
  <div class="xpv-page">
    <!-- 顶部工具条：格式标识 + 文件名 + 大小 + 下载（与 docx 预览页同款布局） -->
    <div class="xpv-toolbar">
      <div class="xpv-info">
        <span class="xpv-badge">XLSX</span>
        <span class="xpv-name" :title="name">{{ name }}</span>
        <span v-if="sizeText" class="xpv-size">{{ sizeText }}</span>
      </div>
      <div class="xpv-ops">
        <a-button size="small" @click="download">
          <template #icon><DownloadOutlined /></template>
          下载
        </a-button>
      </div>
    </div>

    <!-- 工作表标签栏：SheetJS 本地解析，多 Sheet 切换；单元格数字均本地渲染，文件不出服务器 -->
    <div v-if="state === 'ok' && sheetNames.length > 1" class="xpv-sheetbar">
      <button
        v-for="(sn, i) in sheetNames"
        :key="sn"
        class="xpv-sheet-tab"
        :class="{ active: i === activeSheet }"
        @click="activeSheet = i"
      >{{ sn }}</button>
    </div>

    <div class="xpv-body">
      <div v-if="state === 'loading'" class="xpv-center">
        <a-spin size="large" />
        <div class="xpv-center-text">正在解析表格…</div>
      </div>
      <div v-else-if="state === 'error'" class="xpv-center">
        <div class="xpv-err-icon">⚠</div>
        <div class="xpv-err-title">{{ errorMsg }}</div>
        <div class="xpv-err-text">请重试，或下载后用 Excel/WPS 打开</div>
        <a-button type="primary" @click="load">重新加载</a-button>
      </div>
      <div v-else class="xpv-sheet-wrap">
        <!-- sheet_to_html 产物无 scoped 标记，样式在下方全局块（同 docx 预览页做法） -->
        <div class="xpv-sheet" v-html="htmlOf(activeSheet)"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { DownloadOutlined } from '@ant-design/icons-vue'
import * as XLSX from 'xlsx'

/* 附件在线预览（Excel）：由 PageCommentLayer 评论附件点击时以新页签唤起
   query：u=服务器直链（API 模式）  n=文件名  s=大小(字节)
   本地降级模式附件为 data URL（过长不能进 query），经 sessionStorage 中转 */
const XLSX_TAB_STORE_KEY = 'pc-xlsx-tab-preview'

const route = useRoute()
const name = ref(String(route.query.n || '未命名表格.xlsx'))
const rawSize = Number(route.query.s || 0)

const state = ref<'loading' | 'ok' | 'error'>('loading')
const errorMsg = ref('表格解析失败')
const sheetNames = ref<string[]>([])
let wb: XLSX.WorkBook | null = null
const activeSheet = ref(0)
let objectUrl = ''
let srcCache: string | null = null

const sizeText = computed(() => {
  if (!rawSize) return ''
  if (rawSize < 1024) return `${rawSize} B`
  if (rawSize < 1024 * 1024) return `${(rawSize / 1024).toFixed(1)} KB`
  return `${(rawSize / 1024 / 1024).toFixed(2)} MB`
})

// 每个 sheet 的 HTML 表格缓存（sheet_to_html 处理合并单元格；样式由全局 CSS 渲染 Excel 观感）
const sheetHtmlCache = new Map<number, string>()
function htmlOf(idx: number): string {
  if (!wb) return ''
  const hit = sheetHtmlCache.get(idx)
  if (hit !== undefined) return hit
  const ws = wb.Sheets[wb.SheetNames[idx]]
  const html = ws ? XLSX.utils.sheet_to_html(ws) : ''
  sheetHtmlCache.set(idx, html)
  return html
}

function resolveSrc(): string {
  const u = String(route.query.u || '')
  if (u) return u
  try {
    const raw = sessionStorage.getItem(XLSX_TAB_STORE_KEY)
    if (raw) {
      sessionStorage.removeItem(XLSX_TAB_STORE_KEY)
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
    wb = XLSX.read(data, { type: 'array' })
    if (!wb.SheetNames.length) throw new Error('无工作表')
    sheetNames.value = wb.SheetNames
    sheetHtmlCache.clear()
    activeSheet.value = 0
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    objectUrl = URL.createObjectURL(new Blob([data]))
    state.value = 'ok'
  } catch (e: any) {
    errorMsg.value = e?.message?.includes('HTTP') ? `附件读取失败（${e.message}）` : '表格解析失败，可能是不受支持的格式'
    state.value = 'error'
  }
}

function download() {
  if (!objectUrl) {
    message.warning('表格尚未加载完成，请稍候')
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
.xpv-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #eef1f6;
}
.xpv-toolbar {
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
.xpv-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.xpv-badge {
  flex: none;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #1d7a46;
  background: #e9f7ef;
  border: 1px solid #b7e2c6;
  border-radius: 6px;
  padding: 2px 8px;
}
.xpv-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #1f2d3d;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.xpv-size {
  flex: none;
  font-size: 12px;
  color: #9aa8ba;
}
.xpv-sheetbar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 20px 0;
  background: #fff;
  border-bottom: 1px solid #e3e9f2;
  overflow-x: auto;
}
.xpv-sheet-tab {
  flex: none;
  font-size: 12.5px;
  color: #5a6b82;
  background: #f4f7fb;
  border: 1px solid #dfe7f0;
  border-bottom: none;
  border-radius: 6px 6px 0 0;
  padding: 5px 14px;
  cursor: pointer;
  white-space: nowrap;
}
.xpv-sheet-tab:hover {
  color: #1677ff;
}
.xpv-sheet-tab.active {
  color: #1677ff;
  font-weight: 600;
  background: #fff;
  border-color: #bcd8ff;
}
.xpv-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.xpv-sheet-wrap {
  padding: 16px 20px 40px;
}
.xpv-center {
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #5a6b82;
}
.xpv-center-text {
  font-size: 13px;
  color: #7a8699;
}
.xpv-err-icon {
  font-size: 30px;
}
.xpv-err-title {
  font-size: 15px;
  font-weight: 600;
  color: #1f2d3d;
}
.xpv-err-text {
  font-size: 12.5px;
  color: #9aa8ba;
  margin-bottom: 6px;
}
</style>

<!-- sheet_to_html 产物无 scoped 标记，必须用全局选择器渲染 Excel 观感 -->
<style>
/* 宽表左贴边可横向滚动（margin auto 超宽时左侧会被裁切）、窄表居中 */
.xpv-sheet-wrap {
  text-align: center;
}
.xpv-sheet table {
  display: inline-table;
  text-align: left;
  border-collapse: collapse;
  background: #fff;
  box-shadow: 0 2px 14px rgba(15, 38, 82, 0.08);
  margin: 0;
}
.xpv-sheet td,
.xpv-sheet th {
  border: 1px solid #c5d0dc;
  font-size: 12.5px;
  line-height: 20px;
  padding: 4px 10px;
  color: #2a3a4d;
  white-space: nowrap;
  max-width: 420px;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: left;
  vertical-align: middle;
}
/* 首行多为说明/标题类整行文本（如导入模板的"填写须知"）：黄底提示观感 */
.xpv-sheet tr:first-child td,
.xpv-sheet tr:first-child th {
  background: #fffbf0;
  color: #6b5b26;
  white-space: pre-wrap;
  max-width: 960px;
}
/* 多级表头（第 2-4 行）：蓝灰底色分层强化，字段名行加粗 */
.xpv-sheet tr:nth-child(2) td,
.xpv-sheet tr:nth-child(2) th,
.xpv-sheet tr:nth-child(3) td,
.xpv-sheet tr:nth-child(3) th,
.xpv-sheet tr:nth-child(4) td,
.xpv-sheet tr:nth-child(4) th {
  background: #eef4fb;
  color: #16324f;
  font-weight: 600;
}
.xpv-sheet td:not(:has(*)):empty {
  min-width: 72px;
}
</style>
