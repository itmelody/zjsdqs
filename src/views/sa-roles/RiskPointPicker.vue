<template>
  <!-- 设施点位地图点选弹窗：高德地图 + 设施线路走向折线 + 点击选点（红点），确定后回填坐标 -->
  <a-modal :open="open" width="820px" :footer="null" class="risk-point-modal" @cancel="$emit('close')">
    <template #title>
      <div class="hd-title">设施点位选择<div class="hd-title-line"></div></div>
    </template>
    <div class="rp-head">
      <span class="rp-subject">{{ facility }}</span>
      <span class="rp-tip">在地图上点击选择风险源点位（红色标注），选好后点击「确定」保存</span>
    </div>
    <div class="rp-map-wrap">
      <div ref="mapRef" class="rp-map"></div>
      <div v-if="mapError" class="rp-error">地图加载失败，请检查网络后重试</div>
    </div>
    <div class="rp-footer">
      <a-button @click="$emit('close')">取 消</a-button>
      <a-button type="primary" style="margin-left: 12px" :disabled="!picked" @click="confirmPick">确 定</a-button>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
// 设施点位地图点选（重要风险源识别表「设施点位」列）：复用高德地图与设施线路走向坐标（与风险源识别地图同源）
import { ref, watch, nextTick } from 'vue'
import { facilityRouteOf } from '@/utils/saRiskSourceData'

defineOptions({ name: 'RiskPointPicker' })

const props = defineProps<{ open: boolean; facility: string; region: string; facilityType: string; lng?: number | null; lat?: number | null }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'pick', lng: number, lat: number): void }>()

const mapRef = ref<HTMLElement | null>(null)
const mapError = ref(false)
const picked = ref<{ lng: number; lat: number } | null>(null)
// 地图实例与覆盖物（非响应式：避免 Vue 代理 AMap 对象导致事件异常）
let map: any = null
let marker: any = null
let routeLine: any = null

watch(() => props.open, (v) => {
  if (v) nextTick(initMap)
  else destroyMap()
})

function destroyMap() {
  if (map) { try { map.destroy() } catch { /* 忽略 */ } map = null }
  marker = null
  routeLine = null
  picked.value = null
}

function placeMarker(lng: number, lat: number) {
  const AMap = (window as any).AMap
  if (!AMap || !map) return
  if (marker) { try { map.remove(marker) } catch { /* 忽略 */ } }
  marker = new AMap.Marker({ position: [lng, lat], offset: new AMap.Pixel(-7, -7) })
  map.add(marker)
  picked.value = { lng, lat }
}

function initMap() {
  const AMap = (window as any).AMap
  if (!AMap || !mapRef.value) { mapError.value = true; return }
  mapError.value = false
  const route = facilityRouteOf(props.facility, props.region, props.facilityType)
  map = new AMap.Map(mapRef.value, {
    center: (props.lng != null && props.lat != null ? [props.lng, props.lat] : route[3]) as [number, number],
    zoom: 13,
    mapStyle: 'amap://styles/normal',
    viewMode: '2D',
  })
  // 设施线路走向（浅灰虚线，供参照）
  routeLine = new AMap.Polyline({ path: route, strokeColor: '#8c8c8c', strokeWeight: 4, strokeOpacity: 0.7, lineJoin: 'round', strokeStyle: 'dashed' })
  map.add(routeLine)
  // 已有点位回显
  if (props.lng != null && props.lat != null) placeMarker(props.lng, props.lat)
  else map.setFitView([routeLine], false, [60, 60, 60, 60])
  // 点击选点
  map.on('click', (e: any) => {
    const lng = e.lnglat.getLng()
    const lat = e.lnglat.getLat()
    placeMarker(lng, lat)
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
  .rp-subject { font-size: 15px; font-weight: 600; color: rgba(0, 0, 0, 0.85); }
  .rp-tip { font-size: 12.5px; color: rgba(0, 0, 0, 0.45); } }
.rp-map-wrap { position: relative; }
.rp-map { width: 100%; height: 440px; border: 1px solid #d9d9d9; border-radius: 4px; }
.rp-error { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #ff4d4f; font-size: 13px; background: #fff; }
.rp-footer { display: flex; justify-content: center; margin-top: 16px; }
</style>
