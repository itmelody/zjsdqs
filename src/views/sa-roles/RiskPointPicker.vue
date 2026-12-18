<template>
  <!-- 设施点位地图弹窗：高德地图 + 设施线路走向折线 + 查看点位（只读端）/ 点击选点（编制端，红色水滴），确定后回填坐标 -->
  <a-modal :open="open" width="820px" :footer="null" class="risk-point-modal" @cancel="$emit('close')">
    <template #title>
      <div class="hd-title">{{ readonly ? '风险源点位查看' : '风险源点位选择' }}<div class="hd-title-line"></div></div>
    </template>
    <div class="rp-head">
      <span class="rp-subject">{{ facility }}</span>
    </div>
    <div class="rp-map-wrap">
      <div ref="mapRef" class="rp-map"></div>
      <div v-if="mapError" class="rp-error">地图加载失败，请检查网络后重试</div>
      <div v-if="!readonly && !picked" class="rp-unpicked-tip">尚未选择点位，请在线路上点击选点</div>
    </div>
    <div class="rp-footer">
      <a-button @click="$emit('close')">{{ readonly ? '关 闭' : '取 消' }}</a-button>
      <a-button v-if="!readonly" type="primary" style="margin-left: 12px" :disabled="!picked" @click="confirmPick">确 定</a-button>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
// 设施点位地图点选（重要风险源识别表「设施点位」列）：复用高德地图与设施线路走向坐标（与风险源识别地图同源）
import { ref, watch, nextTick } from 'vue'
import { facilityRouteOf, type LngLat } from '@/utils/saRiskSourceData'

defineOptions({ name: 'RiskPointPicker' })

const props = defineProps<{ open: boolean; facility: string; region: string; facilityType: string; lng?: number | null; lat?: number | null; readonly?: boolean }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'pick', lng: number, lat: number): void }>()

const mapRef = ref<HTMLElement | null>(null)
const mapError = ref(false)
const picked = ref<{ lng: number; lat: number } | null>(null)
// 地图实例与覆盖物（非响应式：避免 Vue 代理 AMap 对象导致事件异常）
let map: any = null
let marker: any = null
let routeLine: any = null
let currentRoute: LngLat[] = []

watch(() => props.open, (v) => {
  if (v) nextTick(initMap)
  else destroyMap()
})

function destroyMap() {
  if (map) { try { map.destroy() } catch { /* 忽略 */ } map = null }
  marker = null
  routeLine = null
  currentRoute = []
  picked.value = null
}

function placeMarker(lng: number, lat: number) {
  const AMap = (window as any).AMap
  if (!AMap || !map) return
  if (marker) { try { map.remove(marker) } catch { /* 忽略 */ } }
  // 与风险源识别地图同款红色水滴图标（带感叹号，尖端即坐标点）；
  // bubble：点击水滴仍透传为地图事件（点标记位置可重新选点/换位置）
  marker = new AMap.Marker({
    position: [lng, lat],
    content: '<div class="rp-marker"><div class="rp-pin"><div class="rp-pin-icon">!</div></div></div>',
    anchor: 'bottom-center',
    bubble: true,
  })
  map.add(marker)
  picked.value = { lng, lat }
}

// 点位吸附到设施线路上最近点（与风险源地图 nearestOnRoute 同算法）
function nearestOnRoute(route: LngLat[], p: LngLat): LngLat {
  let best = route[0]
  let bestD = Infinity
  for (let i = 0; i < route.length - 1; i++) {
    const [x1, y1] = route[i]
    const [x2, y2] = route[i + 1]
    const [px, py] = p
    const dx = x2 - x1
    const dy = y2 - y1
    const len2 = dx * dx + dy * dy
    if (!len2) continue
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2))
    const [qx, qy] = [x1 + t * dx, y1 + t * dy]
    const d = (px - qx) ** 2 + (py - qy) ** 2
    if (d < bestD) { bestD = d; best = [qx, qy] }
  }
  return best
}

function initMap() {
  const AMap = (window as any).AMap
  if (!AMap || !mapRef.value) { mapError.value = true; return }
  mapError.value = false
  const route = facilityRouteOf(props.facility, props.region, props.facilityType)
  currentRoute = route
  map = new AMap.Map(mapRef.value, {
    center: route[3] as [number, number],
    zoom: 13,
    mapStyle: 'amap://styles/normal',
    viewMode: '2D',
  })
  // 设施线路走向：红色实线（与风险源识别地图同款）
  // bubble：点击折线本身也透传为地图事件，否则"点在线上选不了点"（折线默认拦截点击）
  routeLine = new AMap.Polyline({ path: route, strokeColor: '#f5222d', strokeWeight: 6, strokeOpacity: 0.9, lineJoin: 'round', showDir: true, bubble: true })
  map.add(routeLine)
  // 已有点位回显（已保存过的行重新打开时显示原点位；只读端查看传入即显示）
  if (props.lng != null && props.lat != null) placeMarker(props.lng, props.lat)
  // 只读模式：仅查看线路与已有点位，不注册选点交互；视图同时框住线路与点位
  if (props.readonly) {
    map.setFitView(marker ? [routeLine, marker] : [routeLine], false, [60, 60, 60, 60])
    return
  }
  map.setFitView([routeLine], false, [60, 60, 60, 60])
  // 点击选点：自动吸附到线路上最近点（点位准确落在线路上）
  map.on('click', (e: any) => {
    const near = nearestOnRoute(currentRoute, [e.lnglat.getLng(), e.lnglat.getLat()])
    placeMarker(near[0], near[1])
  })
}

function confirmPick() {
  if (!picked.value) return
  emit('pick', picked.value.lng, picked.value.lat)
}
</script>

<style scoped lang="scss">
.hd-title { font-size: 16px; font-weight: 600; color: #1677ff; line-height: 1.2; padding-top: 2px;
  .hd-title-line { width: 64px; height: 3px; background: #1677ff; border-radius: 2px; margin-top: 6px; } }
.rp-head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 10px;
  .rp-subject { font-size: 15px; font-weight: 600; color: rgba(0, 0, 0, 0.85); } }
.rp-map-wrap { position: relative; }
.rp-map { width: 100%; height: 440px; border: 1px solid #d9d9d9; border-radius: 4px; }
.rp-error { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #ff4d4f; font-size: 13px; background: #fff; }
// 已选点位提示浮层（未选点位时显示）
.rp-unpicked-tip { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); background: rgba(255, 251, 230, 0.95); border: 1px solid #ffe58f; color: #d48806; font-size: 12.5px; padding: 3px 12px; border-radius: 12px; pointer-events: none; }
.rp-footer { display: flex; justify-content: center; margin-top: 16px; }
</style>

<style lang="scss">
/* 红色水滴图标（与风险源识别地图同款）：尖端即坐标点。
   AMap 动态创建的 marker DOM 不带 scoped 属性，样式须放非 scoped 块 */
.rp-marker .rp-pin { width: 26px; height: 26px; transform: rotate(-45deg); border-radius: 50% 50% 50% 0; background: #f5222d; border: 2px solid #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35); display: flex; align-items: center; justify-content: center; }
.rp-marker .rp-pin-icon { transform: rotate(45deg); color: #fff; font-size: 15px; font-weight: 700; line-height: 1; }
</style>
