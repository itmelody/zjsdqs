<template>
  <!-- 重要风险源识别地图弹窗：高德地图展示设施线路走向（折线），线上右击添加风险源（编制模式）；
       已标注点位以 marker+名称展示；查看模式仅浏览 -->
  <a-modal :open="open" width="920px" :footer="null" class="risk-map-modal" @cancel="$emit('close')">
    <template #title>
      <div class="hd-title">重要风险源识别<div class="hd-title-line"></div></div>
    </template>
    <div class="risk-map-body">
      <!-- 顶部设施信息条 -->
      <div class="rm-head">
        <span class="rm-subject">{{ subject }}</span>
        <span class="rm-type">{{ facilityType }}</span>
        <span class="rm-tip">{{ readOnly ? '查看模式：仅浏览线路走向与已标注风险源' : '在红色线路上右击鼠标，选择“添加重要风险源”' }}</span>
        <span class="rm-count">已标注 <b>{{ marks.length }}</b> 个</span>
      </div>
      <!-- 地图容器（含右键浮层按钮与表单浮窗） -->
      <div class="rm-map-wrap">
        <div ref="mapRef" class="rm-map"></div>
        <!-- 右键菜单：添加按钮（仅编制模式） -->
        <div v-if="ctxBtn.show" class="rm-ctx-btn" :style="{ left: ctxBtn.x + 'px', top: ctxBtn.y + 'px' }">
          <button @click="openForm"><PlusOutlined /> 添加重要风险源</button>
        </div>
        <!-- 添加表单浮窗：大类/小类各独占一行；下拉选项不截断、全文换行显示 -->
        <div v-if="formVisible" class="rm-form" :style="{ left: formPos.x + 'px', top: formPos.y + 'px' }">
          <div class="rm-form-title">添加重要风险源<span class="close" @click="closeForm">×</span></div>
          <div class="rm-form-item"><label><span class="req">*</span>风险源名称：</label><a-input v-model:value="form.name" placeholder="请输入风险源名称" :maxlength="50" /></div>
          <div class="rm-form-item"><label><span class="req">*</span>风险源大类：</label>
            <a-select v-model:value="form.big" placeholder="请选择" style="width: 100%" popup-class-name="risk-opt-dropdown" :virtual="false" @change="onBigChange">
              <a-select-option v-for="c in categories" :key="c.big" :value="c.big" :title="c.big">{{ c.big }}</a-select-option>
            </a-select>
          </div>
          <div class="rm-form-item"><label><span class="req">*</span>风险源小类：</label>
            <a-select v-model:value="form.small" placeholder="请选择" style="width: 100%" popup-class-name="risk-opt-dropdown" :virtual="false" :disabled="!form.big">
              <a-select-option v-for="s in smallOptions" :key="s" :value="s" :title="s">{{ s }}</a-select-option>
            </a-select>
          </div>
          <div class="rm-form-item"><label>备注：</label><a-textarea v-model:value="form.note" placeholder="请输入备注" :rows="2" :maxlength="200" /></div>
          <div class="rm-form-footer">
            <a-button size="small" @click="closeForm">取 消</a-button>
            <a-button size="small" type="primary" style="margin-left: 10px" @click="submitAdd">确 定</a-button>
          </div>
        </div>
        <div v-if="mapError" class="rm-map-error">地图加载失败，请检查网络后重试。</div>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { riskCategoriesFor, facilityRouteOf, type LngLat, type RiskCategory, type RiskMark } from '@/utils/saRiskSourceData'

defineOptions({ name: 'RiskMapModal' })

// RiskMark（id/name/big/small/note/lng/lat）定义于 saRiskSourceData，随编制状态持久化，各端共用

const props = defineProps<{ open: boolean; subject: string; region: string; facilityType: string; marks: RiskMark[]; readOnly?: boolean }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'add', mark: Omit<RiskMark, 'id'>): void }>()

const mapRef = ref<HTMLDivElement | null>(null)
const mapError = ref(false)
// 可用大类字典：按当前设施类型过滤（附录B按道路/桥梁/隧道三组划分；人行天桥归桥梁、人行地道归隧道）
const categories = ref<RiskCategory[]>(riskCategoriesFor(props.facilityType))

// 地图实例与覆盖物（非响应式：避免 Vue 代理 AMap 对象导致事件异常）
let map: any = null
let routeLine: any = null
let markers: any[] = []

// 右键浮层按钮位置
const ctxBtn = ref({ show: false, x: 0, y: 0 })
// 添加表单浮窗
const formVisible = ref(false)
const formPos = ref({ x: 0, y: 0 })
const ctxPoint = ref<LngLat | null>(null)
const form = ref({ name: '', big: undefined as string | undefined, small: undefined as string | undefined, note: '' })

const smallOptions = ref<string[]>([])
function onBigChange() {
  form.value.small = undefined
  smallOptions.value = categories.value.find(c => c.big === form.value.big)?.small || []
}

watch(() => props.open, (v) => {
  if (v) nextTick(initMap)
  else destroyMap()
})

function destroyMap() {
  ctxBtn.value.show = false
  formVisible.value = false
  if (ctxStopper && mapRef.value) { try { mapRef.value.removeEventListener('contextmenu', ctxStopper) } catch { /* 忽略 */ } }
  ctxStopper = null
  if (map) { try { map.destroy() } catch { /* 忽略 */ } map = null }
  routeLine = null
  markers = []
}

// 地图容器内阻断 contextmenu 冒泡到 document（避免全局右键批注层弹评论框与系统右键菜单；
// AMap 自身的 rightclick 监听在更深层容器上，不受影响）
let ctxStopper: ((e: Event) => void) | null = null

function initMap() {
  const AMap = (window as any).AMap
  if (!AMap || !mapRef.value) { mapError.value = true; return }
  mapError.value = false
  const route = facilityRouteOf(props.subject, props.region, props.facilityType)
  map = new AMap.Map(mapRef.value, {
    center: route[3] as [number, number],
    zoom: 13,
    mapStyle: 'amap://styles/normal',
    viewMode: '2D',
  })
  // 线路走向（红线）
  routeLine = new AMap.Polyline({ path: route, strokeColor: '#f5222d', strokeWeight: 6, strokeOpacity: 0.9, lineJoin: 'round', showDir: true })
  map.add(routeLine)
  // 地图区域内右键只用于风险源标注：阻断全局批注层/系统菜单（见 ctxStopper 注释）
  ctxStopper = (e: Event) => { e.stopPropagation(); e.preventDefault() }
  mapRef.value?.addEventListener('contextmenu', ctxStopper)
  // 已标注风险源 marker
  props.marks.forEach(m => addMarker(m))
  map.setFitView([routeLine], false, [60, 60, 60, 60])
  // 线上右击 → 显示“添加重要风险源”按钮（仅编制模式）
  if (!props.readOnly) {
    routeLine.on('rightclick', (e: any) => {
      e.originEvent?.preventDefault?.()
      const pixel = e.pixel || { x: 0, y: 0 }
      ctxPoint.value = [e.lnglat.getLng(), e.lnglat.getLat()]
      ctxBtn.value = { show: true, x: Math.min(pixel.x, (mapRef.value?.clientWidth || 800) - 150), y: Math.min(pixel.y, (mapRef.value?.clientHeight || 520) - 44) }
    })
  }
  // 地图任意点击 → 收起浮层
  map.on('click', () => { ctxBtn.value.show = false; formVisible.value = false })
}

function addMarker(m: RiskMark) {
  const AMap = (window as any).AMap
  if (!AMap || !map) return
  const mk = new AMap.Marker({
    position: [m.lng, m.lat],
    content: `<div class="rm-marker"><i></i><span>${m.name}</span></div>`,
    offset: new AMap.Pixel(-8, -8),
    anchor: 'center',
  })
  map.add(mk)
  markers.push(mk)
}

// 右键按钮 → 打开表单浮窗（位置在按钮右侧偏下，出界回摆）
function openForm() {
  ctxBtn.value.show = false
  if (!ctxPoint.value) return
  const w = mapRef.value?.clientWidth || 800
  const h = mapRef.value?.clientHeight || 520
  let x = ctxBtn.value.x + 146
  let y = ctxBtn.value.y + 40
  if (x + 300 > w) x = Math.max(8, ctxBtn.value.x - 306)
  if (y + 260 > h) y = Math.max(8, ctxBtn.value.y - 266)
  formPos.value = { x, y }
  form.value = { name: '', big: undefined, small: undefined, note: '' }
  smallOptions.value = []
  formVisible.value = true
}

function closeForm() { formVisible.value = false; ctxPoint.value = null }

function submitAdd() {
  if (!form.value.name.trim()) { message.warning({ content: '请输入风险源名称！', class: 'sa-hint-toast' }); return }
  if (!form.value.big) { message.warning({ content: '请选择风险源大类！', class: 'sa-hint-toast' }); return }
  if (!form.value.small) { message.warning({ content: '请选择风险源小类！', class: 'sa-hint-toast' }); return }
  if (!ctxPoint.value) return
  emit('add', { name: form.value.name.trim(), big: form.value.big, small: form.value.small, note: form.value.note.trim(), lng: ctxPoint.value[0], lat: ctxPoint.value[1] })
  closeForm()
}

// 标注更新（父组件保存后传入最新列表，重画 marker）
watch(() => props.marks, () => {
  if (!map) return
  markers.forEach(mk => { try { map.remove(mk) } catch { /* 忽略 */ } })
  markers = []
  props.marks.forEach(m => addMarker(m))
}, { deep: true })

// 配置字典实时刷新（政府端修改配置后打开弹窗取最新，并按设施类型过滤）
watch(() => props.open, () => { if (props.open) categories.value = riskCategoriesFor(props.facilityType) })
</script>

<style scoped lang="scss">
.hd-title { font-size: 16px; font-weight: 600; color: #1677ff; line-height: 1.2; padding-top: 2px;
  .hd-title-line { width: 64px; height: 3px; background: #1677ff; border-radius: 2px; margin-top: 6px; } }
.risk-map-body { font-size: 13.5px; }
.rm-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px;
  .rm-subject { font-weight: 600; color: rgba(0, 0, 0, 0.85); }
  .rm-type { color: rgba(0, 0, 0, 0.65); }
  .rm-tip { color: rgba(0, 0, 0, 0.45); font-size: 12px; }
  .rm-count { margin-left: auto; color: rgba(0, 0, 0, 0.65); b { color: #f5222d; font-size: 15px; } } }
.rm-map-wrap { position: relative; height: 520px; border: 1px solid #eee; border-radius: 6px; overflow: hidden;
  .rm-map { width: 100%; height: 100%; } }
// 右键浮层按钮
.rm-ctx-btn { position: absolute; z-index: 120;
  button { display: inline-flex; align-items: center; gap: 4px; padding: 6px 14px; font-size: 13px; color: #fff;
    background: #1677ff; border: none; border-radius: 4px; cursor: pointer; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    &:hover { background: #4096ff; } } }
// 添加表单浮窗：名称/大类/小类/备注纵向单列（大类小类各独占一行，选中后下拉选项全文换行显示）
.rm-form { position: absolute; z-index: 130; width: 360px; background: #fff; border-radius: 6px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25); padding: 12px 14px; }
.rm-form-title { font-size: 14px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #f0f0f0;
  .close { float: right; cursor: pointer; color: rgba(0, 0, 0, 0.45); font-size: 16px; line-height: 1; } }
.rm-form-item { margin-bottom: 10px; label { display: block; margin-bottom: 4px; color: rgba(0, 0, 0, 0.85); font-size: 13px; } }
// 选中项长文本换行（附录B小类条目很长，选中后不能截断）
.rm-form :deep(.ant-select-single .ant-select-selector) { height: auto; min-height: 32px; padding-top: 3px; padding-bottom: 3px; }
.rm-form :deep(.ant-select-selection-item) { white-space: normal !important; word-break: break-all; line-height: 20px; padding-right: 20px; }
.rm-form :deep(.ant-select-single .ant-select-selection-search) { display: none; }
.rm-form-item :deep(.ant-select-single .ant-select-selector .ant-select-selection-placeholder) { line-height: 26px; }
.req { color: #f5222d; margin-right: 2px; }
.rm-form-footer { display: flex; justify-content: center; padding-top: 2px; }
.rm-map-error { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: rgba(0, 0, 0, 0.45); background: #fafafa; }
// 地图 marker 样式（content 注入，作用在地图 DOM 上）
:global(.rm-marker) { display: flex; align-items: center; gap: 4px; white-space: nowrap; transform: translate(8px, -50%);
  i { width: 14px; height: 14px; border-radius: 50%; background: #f5222d; border: 2px solid #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3); flex-shrink: 0; }
  span { font-size: 12px; color: #fff; background: rgba(245, 34, 45, 0.88); border-radius: 3px; padding: 1px 6px; } }
.sa-hint-toast :global(.ant-message-notice-content) { background: #fffbe6 !important; }
</style>

<style lang="scss">
/* 风险源表单下拉：选项全文换行显示（附录B条目长，禁止单行省略）；渲染在 body 层需全局样式 */
.risk-opt-dropdown .ant-select-item { padding-block: 5px; }
.risk-opt-dropdown .ant-select-item-option-content { white-space: normal !important; word-break: break-all; line-height: 20px; overflow: visible; text-overflow: unset; }
/* 选中高亮行内完整文本不裁切，下拉限高可滚 */
.risk-opt-dropdown { max-height: 340px; }
</style>
