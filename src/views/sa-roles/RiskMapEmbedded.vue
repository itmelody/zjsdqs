<template>
  <!-- 风险源详情页内嵌只读地图：设施线路走向 + 全部风险源标注；单击图标弹信息浮窗（无编辑/删除） -->
  <div class="risk-map-embedded">
    <div class="rm-head">
      <span class="rm-count">已标注 <b>{{ marks.length }}</b> 个</span>
    </div>
    <div ref="mapRef" class="rm-map"></div>
    <!-- 风险源信息浮窗（单击图标打开；字段置灰展示与编辑表单同款） -->
    <div v-if="infoView.show && infoView.mark" class="rm-form rm-info" :style="{ left: infoView.x + 'px', top: infoView.y + 'px' }">
      <div class="rm-form-title">
        风险源信息
        <span class="close" @click="infoView.show = false">×</span>
      </div>
      <div class="rm-form-item"><label><span class="req">*</span>风险源大类：</label><a-input :value="infoView.mark.big.join('、')" disabled /></div>
      <div class="rm-form-item"><label><span class="req">*</span>风险源小类：</label><a-textarea :value="infoView.mark.small.join('；')" disabled :rows="2" /></div>
      <div class="rm-form-item"><label>备注：</label><a-textarea :value="infoView.mark.note || ''" disabled :rows="2" /></div>
    </div>
    <div v-if="mapError" class="rm-map-error">地图加载失败，请检查网络后重试。</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount, onMounted, nextTick, watch } from 'vue'
import { facilityRouteOf, type LngLat, type RiskMark } from '@/utils/saRiskSourceData'

defineOptions({ name: 'RiskMapEmbedded' })

const props = defineProps<{ subject: string; region: string; facilityType: string; marks: RiskMark[] }>()

const mapRef = ref<HTMLDivElement | null>(null)
const mapError = ref(false)
const infoView = ref<{ show: boolean; x: number; y: number; mark: RiskMark | null }>({ show: false, x: 0, y: 0, mark: null })

// 地图实例与覆盖物（非响应式：避免 Vue 代理 AMap 对象导致事件异常）
let map: any = null
let routeLine: any = null
let markers: any[] = []
let currentRoute: LngLat[] = []

// 地图容器内阻断 contextmenu 冒泡（避免全局右键批注层；内嵌地图无右键功能）
function onCtx(e: Event) { e.stopPropagation(); e.preventDefault() }

function initMap() {
  const AMap = (window as any).AMap
  if (!AMap || !mapRef.value) { mapError.value = true; return }
  mapError.value = false
  const route = facilityRouteOf(props.subject, props.region, props.facilityType)
  currentRoute = route
  map = new AMap.Map(mapRef.value, {
    center: route[3] as [number, number],
    zoom: 13,
    mapStyle: 'amap://styles/normal',
    viewMode: '2D',
  })
  // 线路走向（红线）
  routeLine = new AMap.Polyline({ path: route, strokeColor: '#f5222d', strokeWeight: 6, strokeOpacity: 0.9, lineJoin: 'round', showDir: true })
  map.add(routeLine)
  props.marks.forEach(m => addMarker(m))
  map.setFitView([routeLine], false, [50, 50, 50, 50])
  // 地图点击/移动/缩放：收起信息浮窗
  map.on('click', () => { infoView.value.show = false })
  map.on('mapmove', () => { infoView.value.show = false })
  map.on('zoomchange', () => { infoView.value.show = false })
  mapRef.value.addEventListener('contextmenu', onCtx)
}

function destroyMap() {
  infoView.value = { show: false, x: 0, y: 0, mark: null }
  if (mapRef.value) { try { mapRef.value.removeEventListener('contextmenu', onCtx) } catch { /* 忽略 */ } }
  if (map) { try { map.destroy() } catch { /* 忽略 */ } map = null }
  routeLine = null
  markers = []
  currentRoute = []
}

function addMarker(m: RiskMark) {
  const AMap = (window as any).AMap
  if (!AMap || !map) return
  const mk = new AMap.Marker({
    position: [m.lng, m.lat],
    content: `<div class="rm-marker"><div class="rm-pin"><div class="rm-pin-icon">!</div></div><span>${m.big.join('、')}</span></div>`,
    offset: new AMap.Pixel(0, 8),
    anchor: 'bottom-center',
  })
  mk.on('click', () => openInfo(m))
  map.add(mk)
  markers.push(mk)
}

// 单击图标 → 信息浮窗（定位在图标右侧，出界回摆；按表单实际高度约束不出底）
function openInfo(m: RiskMark) {
  const AMap = (window as any).AMap
  if (!map || !AMap || !mapRef.value) return
  const px = map.lngLatToContainer(new AMap.LngLat(m.lng, m.lat))
  const w = mapRef.value.clientWidth || 800
  const h = mapRef.value.clientHeight || 420
  let x = px.getX() + 14
  let y = px.getY() - 60
  if (x + 376 > w) x = Math.max(8, px.getX() - 390)
  if (y + 330 > h) y = Math.max(8, h - 340)
  infoView.value = { show: true, x, y, mark: { ...m } }
}

// 详情对象切换（主体/地区/设施类型/标注任一变化）：地图整体重建（线路走向随主体变化，仅重画 marker 不够）
watch(() => [props.marks, props.subject, props.region, props.facilityType], () => {
  if (!map) return
  destroyMap()
  nextTick(initMap)
}, { deep: true })

onMounted(() => nextTick(initMap))
onBeforeUnmount(destroyMap)
</script>

<style scoped lang="scss">
.risk-map-embedded { position: relative; }
.rm-head { display: flex; align-items: center; margin-bottom: 10px; font-size: 13px;
  .rm-count { margin-left: auto; color: rgba(0, 0, 0, 0.65); b { color: #f5222d; font-size: 14px; } } }
.rm-map { width: 100%; height: 400px; border: 1px solid #eee; border-radius: 6px; overflow: hidden; }
// 信息浮窗（RiskMapModal 同款：浮在地图容器内，相对 .risk-map-embedded 定位）
.rm-form { position: absolute; z-index: 130; width: 360px; background: #fff; border-radius: 6px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25); padding: 12px 14px; }
.rm-form-title { font-size: 14px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #f0f0f0;
  .close { float: right; cursor: pointer; color: rgba(0, 0, 0, 0.45); font-size: 16px; line-height: 1; } }
.rm-form-item { margin-bottom: 10px; label { display: block; margin-bottom: 4px; color: rgba(0, 0, 0, 0.85); font-size: 13px; } }
.req { color: #f5222d; margin-right: 2px; }
.rm-info :deep(.ant-input[disabled]), .rm-info :deep(textarea.ant-input[disabled]) { color: rgba(0, 0, 0, 0.65); background: #f5f5f5; white-space: pre-wrap; word-break: break-all; }
.rm-info :deep(textarea.ant-input[disabled]) { height: auto !important; min-height: 54px; }
.rm-map-error { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: rgba(0, 0, 0, 0.45); background: #fafafa; }
</style>

<style lang="scss">
/* 地图 marker 水滴样式（content 注入地图 DOM，无法走 scoped，本组件自备全局样式——
   不依赖 RiskMapModal 的全局块：该文件位于其它路由 chunk，未访问过时样式不存在）
   水滴形图钉：内容盒仅水滴（26×26，标签绝对定位右侧脱离流），anchor bottom-center 对准尖端，
   offset y=8 下移补偿，尖端精确落在坐标点（线路） */
.rm-marker { position: relative; display: inline-block; width: 26px; height: 26px; }
.rm-marker .rm-pin { width: 26px; height: 26px; transform: rotate(-45deg); border-radius: 50% 50% 50% 0; background: #f5222d; border: 2px solid #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35); display: flex; align-items: center; justify-content: center; margin-top: -13px; }
.rm-marker .rm-pin-icon { transform: rotate(45deg); color: #fff; font-size: 15px; font-weight: 700; line-height: 1; }
.rm-marker > span { position: absolute; left: 30px; top: 3px; font-size: 12px; color: #fff; background: rgba(245, 34, 45, 0.88); border-radius: 3px; padding: 2px 6px; white-space: nowrap; }
</style>
