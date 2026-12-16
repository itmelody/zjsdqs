<template>
  <!-- 重要风险源识别地图弹窗：设施线路走向（折线），线上右击添加风险源（编制模式）；
       待添加图标可沿线路拖动定位，确定后锁定；单击图标查看信息，查看态可编辑（继续拖动与修改）；
       表单浮窗标题栏可拖动；弹窗支持全屏 -->
  <a-modal :open="open" width="920px" :footer="null" class="risk-map-modal" :wrap-class-name="fullScreen ? 'risk-map-wrapper fs' : 'risk-map-wrapper'" @cancel="$emit('close')">
    <template #title>
      <div class="rm-modal-head">
        <div class="hd-title">重要风险源识别<div class="hd-title-line"></div></div>
        <div class="rm-fs-btn" :title="fullScreen ? '还原窗口' : '全屏显示'" @click="fullScreen = !fullScreen">
          <template v-if="!fullScreen"><ExpandOutlined /><span>全屏</span></template>
          <template v-else><ShrinkOutlined /><span>还原</span></template>
        </div>
      </div>
    </template>
    <div class="risk-map-body">
      <!-- 顶部设施信息条 -->
      <div class="rm-head">
        <span class="rm-subject">{{ subject }}</span>
        <span class="rm-type">{{ facilityType }}</span>
        <span class="rm-tip">{{ readOnly ? '查看模式：仅浏览线路走向与已标注风险源，单击图标可查看信息' : '在线路上右击鼠标，选择“添加重要风险源”' }}</span>
        <span class="rm-count">已标注 <b>{{ marks.length }}</b> 个</span>
      </div>
      <!-- 地图容器（含右键浮层按钮、表单浮窗、信息浮窗） -->
      <div class="rm-map-wrap">
        <div ref="mapRef" class="rm-map"></div>
        <!-- 右键菜单：添加按钮（仅编制模式） -->
        <div v-if="ctxBtn.show" class="rm-ctx-btn" :style="{ left: ctxBtn.x + 'px', top: ctxBtn.y + 'px' }">
          <button @click="openForm"><PlusOutlined /> 添加重要风险源</button>
        </div>
        <!-- 添加/编辑表单浮窗（标题栏按住可拖动）：大类/小类多选，无名称字段（标签显示大类） -->
        <div v-if="formVisible" class="rm-form" :style="{ left: formPos.x + 'px', top: formPos.y + 'px' }">
          <div class="rm-form-title drag-title" title="按住标题栏可拖动" @mousedown="onFormDragStart">
            {{ formMode === 'add' ? '添加重要风险源' : '编辑风险源' }}
            <span class="close" @click="closeForm">×</span>
          </div>
          <div class="rm-form-item"><label><span class="req">*</span>风险源大类：</label>
            <a-select v-model:value="form.bigs" mode="multiple" placeholder="请选择（可多选）" style="width: 100%" popup-class-name="risk-opt-dropdown" :virtual="false" @change="onBigChange">
              <a-select-option v-for="c in categories" :key="c.big" :value="c.big" :title="c.big">{{ c.big }}</a-select-option>
            </a-select>
          </div>
          <div class="rm-form-item"><label><span class="req">*</span>风险源小类：</label>
            <a-select v-if="form.bigs.length" v-model:value="form.smalls" mode="multiple" placeholder="请选择（可多选）" style="width: 100%" popup-class-name="risk-opt-dropdown" :virtual="false">
              <a-select-opt-group v-for="c in selectedCategories" :key="c.big" :label="c.big">
                <a-select-option v-for="s in c.small" :key="s" :value="s" :title="s">{{ s }}</a-select-option>
              </a-select-opt-group>
            </a-select>
            <div v-else class="rm-small-tip">请先选择风险源大类</div>
          </div>
          <div class="rm-form-item"><label>备注：</label><a-textarea v-model:value="form.note" placeholder="请输入备注" :rows="2" :maxlength="200" /></div>
          <div class="rm-form-dragtip">可拖动地图上的红色图标调整位置</div>
          <div class="rm-form-footer">
            <a-button size="small" @click="closeForm">取 消</a-button>
            <a-button size="small" type="primary" style="margin-left: 10px" @click="submitAdd">确 定</a-button>
          </div>
        </div>
        <!-- 风险源信息查看浮窗（单击图标打开；字段与编辑表单同款置灰展示；标题栏：删除 | 编辑 | 关闭） -->
        <div v-if="infoView.show && infoView.mark" class="rm-form rm-info" :style="{ left: infoView.x + 'px', top: infoView.y + 'px' }">
          <div class="rm-form-title">
            风险源信息
            <span class="close" @click="infoView.show = false">×</span>
            <a-button v-if="!readOnly" class="rm-info-edit-btn" size="small" type="primary" @click="startEdit(infoView.mark)">编 辑</a-button>
            <a-button v-if="!readOnly" class="rm-info-del-btn" size="small" danger @click="confirmDeleteMark(infoView.mark)">删 除</a-button>
          </div>
          <div class="rm-form-item"><label><span class="req">*</span>风险源大类：</label><a-input :value="infoView.mark.big.join('、')" disabled /></div>
          <div class="rm-form-item"><label><span class="req">*</span>风险源小类：</label><a-textarea :value="infoView.mark.small.join('；')" disabled :rows="2" /></div>
          <div class="rm-form-item"><label>备注：</label><a-textarea :value="infoView.mark.note || ''" disabled :rows="2" /></div>
        </div>
        <div v-if="mapError" class="rm-map-error">地图加载失败，请检查网络后重试。</div>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, watch, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined, ExpandOutlined, ShrinkOutlined } from '@ant-design/icons-vue'
import { riskCategoriesFor, facilityRouteOf, type LngLat, type RiskCategory, type RiskMark } from '@/utils/saRiskSourceData'

defineOptions({ name: 'RiskMapModal' })

// RiskMark（id/name/big/small/note/lng/lat）定义于 saRiskSourceData，随编制状态持久化，各端共用

const props = defineProps<{ open: boolean; subject: string; region: string; facilityType: string; marks: RiskMark[]; readOnly?: boolean }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'add', mark: Omit<RiskMark, 'id'>): void; (e: 'update', mark: RiskMark): void; (e: 'delete', id: number): void }>()

const mapRef = ref<HTMLDivElement | null>(null)
const mapError = ref(false)
// 可用大类字典：按当前设施类型过滤（附录B按道路/桥梁/隧道三组划分；人行天桥归桥梁、人行地道归隧道）
const categories = ref<RiskCategory[]>(riskCategoriesFor(props.facilityType))
const fullScreen = ref(false)

// 地图实例与覆盖物（非响应式：避免 Vue 代理 AMap 对象导致事件异常）
let map: any = null
let routeLine: any = null
let markers: any[] = []
let tmpMarker: any = null            // 待添加的预览图标（可拖动；确定后转为正式 marker 并锁定）
let currentRoute: LngLat[] = []      // 当前线路走向（拖动吸附用）

// 右键浮层按钮位置
const ctxBtn = ref({ show: false, x: 0, y: 0 })
// 添加/编辑表单浮窗
const formVisible = ref(false)
const formMode = ref<'add' | 'edit'>('add')
const formPos = ref({ x: 0, y: 0 })
const ctxPoint = ref<LngLat | null>(null)   // 当前标注点（预览/编辑中图标的位置）
const form = ref({ bigs: [] as string[], smalls: [] as string[], note: '' })
const editingMark = ref<RiskMark | null>(null)  // 编辑中的已有风险源（含 id）
// 信息查看浮窗
const infoView = ref<{ show: boolean; x: number; y: number; mark: RiskMark | null }>({ show: false, x: 0, y: 0, mark: null })

// 已选大类对应字典（小类下拉按大类分组展示归属；顺序跟随大类选择顺序）
const selectedCategories = computed<RiskCategory[]>(() => categories.value.filter(c => form.value.bigs.includes(c.big)))
// 小类选项：已选各大类小类的并集（保持字典顺序）
const smallOptions = computed(() => {
  const set: string[] = []
  selectedCategories.value.forEach(c => c.small.forEach(s => { if (!set.includes(s)) set.push(s) }))
  return set
})
// 大类变化：立即剔除不再可用的小类（大类删除后，其小类连动删除）
function onBigChange() {
  form.value.smalls = form.value.smalls.filter(s => smallOptions.value.includes(s))
}
// 编辑模式删除：由信息浮窗标题栏触发，确认后发出 delete（父组件持久化；地图重画）
function confirmDeleteMark(m: RiskMark | null) {
  if (!m) return
  Modal.confirm({
    title: '删除确认',
    content: `确定删除该风险源（大类：${m.big.join('、')}）吗？`,
    okText: '删 除', okType: 'danger', cancelText: '取 消',
    onOk() {
      emit('delete', m.id)
      infoView.value = { show: false, x: 0, y: 0, mark: null }
      formVisible.value = false
      editingMark.value = null
      ctxPoint.value = null
    },
  })
}

// 点到折线最近点（图标拖动后吸附回线路）
function nearestOnRoute(route: LngLat[], p: LngLat): LngLat {
  let best: LngLat = [route[0][0], route[0][1]]
  let bd = Infinity
  for (let i = 0; i < route.length - 1; i++) {
    const [x1, y1] = route[i]
    const [x2, y2] = route[i + 1]
    const dx = x2 - x1
    const dy = y2 - y1
    const len2 = dx * dx + dy * dy
    let t = len2 ? ((p[0] - x1) * dx + (p[1] - y1) * dy) / len2 : 0
    t = Math.max(0, Math.min(1, t))
    const qx = x1 + t * dx
    const qy = y1 + t * dy
    const d = (p[0] - qx) ** 2 + (p[1] - qy) ** 2
    if (d < bd) { bd = d; best = [qx, qy] }
  }
  return best
}

watch(() => props.open, (v) => {
  if (v) nextTick(initMap)
  else destroyMap()
})

function destroyMap() {
  ctxBtn.value.show = false
  formVisible.value = false
  infoView.value = { show: false, x: 0, y: 0, mark: null }
  editingMark.value = null
  ctxPoint.value = null
  if (tmpMarker && map) { try { map.remove(tmpMarker) } catch { /* 忽略 */ } }
  tmpMarker = null
  if (ctxStopper && mapRef.value) { try { mapRef.value.removeEventListener('contextmenu', ctxStopper) } catch { /* 忽略 */ } }
  ctxStopper = null
  if (map) { try { map.destroy() } catch { /* 忽略 */ } map = null }
  routeLine = null
  markers = []
  currentRoute = []
}

// 地图容器内阻断 contextmenu 冒泡到 document（避免全局右键批注层弹评论框与系统右键菜单；
// AMap 自身的 rightclick 监听在更深层容器上，不受影响）
let ctxStopper: ((e: Event) => void) | null = null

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
  // 地图区域内右键只用于风险源标注：阻断全局批注层/系统菜单（见 ctxStopper 注释）
  ctxStopper = (e: Event) => { e.stopPropagation(); e.preventDefault() }
  mapRef.value?.addEventListener('contextmenu', ctxStopper)
  // 已标注风险源 marker（单击查看信息；编辑态可拖动）
  props.marks.forEach(m => addMarker(m))
  map.setFitView([routeLine], false, [60, 60, 60, 60])
  // 线上右击 → 显示“添加重要风险源”按钮 + 同步出现可拖动预览图标（吸附到线路上，仅编制模式）
  if (!props.readOnly) {
    routeLine.on('rightclick', (e: any) => {
      e.originEvent?.preventDefault?.()
      const pixel = e.pixel || { x: 0, y: 0 }
      const near = nearestOnRoute(currentRoute, [e.lnglat.getLng(), e.lnglat.getLat()])
      ctxPoint.value = near
      ctxBtn.value = { show: true, x: Math.min(pixel.x, (mapRef.value?.clientWidth || 800) - 150), y: Math.min(pixel.y, (mapRef.value?.clientHeight || 520) - 44) }
      showTmpMarker(near)
    })
  }
  // 地图任意点击 → 收起浮层（放弃添加/编辑，清预览图标）
  map.on('click', () => {
    ctxBtn.value.show = false
    infoView.value.show = false
    if (formVisible.value) closeForm()
  })
  // 地图移动/缩放 → 关信息浮窗（避免浮窗与图标错位）
  map.on('mapmove', () => { infoView.value.show = false })
  map.on('zoomchange', () => { infoView.value.show = false })
}

function addMarker(m: RiskMark) {
  const AMap = (window as any).AMap
  if (!AMap || !map) return
  // 水滴形风险源图标：内容盒仅水滴本身（标签绝对定位脱离流），anchor 技巧不受标签宽度影响，尖端即坐标点
  // data-rm-id：编辑高亮按标记反查 DOM（编辑中的图标加金色脉冲光环突出）
  const mk = new AMap.Marker({
    position: [m.lng, m.lat],
    content: `<div class="rm-marker" data-rm-id="${m.id}"><div class="rm-pin"><div class="rm-pin-icon">!</div></div><span>${m.big.join('、')}</span></div>`,
    offset: new AMap.Pixel(0, 8),
    anchor: 'bottom-center',
  })
  // 单击查看信息
  mk.on('click', () => openInfo(m))
  // 编辑该风险源时启用拖动（dragend 吸附回线路并更新表单坐标）
  mk.on('dragend', () => {
    if (!editingMark.value || editingMark.value.id !== m.id) return
    const pos = mk.getPosition()
    const near = nearestOnRoute(currentRoute, [pos.getLng(), pos.getLat()])
    try { mk.setPosition(near) } catch { /* 忽略 */ }
    ctxPoint.value = near
  })
  map.add(mk)
  markers.push(mk)
  // 重画时保持正在编辑的图标高亮可拖动（marks 更新触发全量重画的边缘场景）
  if (editingMark.value?.id === m.id && formMode.value === 'edit') {
    try { mk.setDraggable(true); mk.setzIndex(150) } catch { /* 忽略 */ }
    setEditHighlight(m.id, true)
  }
}

// 编辑高亮：给对应 marker 的 DOM 加/去 .editing 类（金色描边+放大+脉冲光环，普通红色水滴明显区分）
function setEditHighlight(id: number | undefined, on: boolean) {
  if (!id) return
  document.querySelectorAll(`.rm-marker[data-rm-id="${id}"]`).forEach(el => {
    el.classList.toggle('editing', on)
  })
}

// 待添加的预览图标（红点虚线样式，可拖动；坐标与表单联动）
function showTmpMarker(p: LngLat) {
  const AMap = (window as any).AMap
  if (!AMap || !map) return
  if (tmpMarker) { try { tmpMarker.setPosition(p as any) } catch { /* 忽略 */ } return }
  tmpMarker = new AMap.Marker({
    position: p,
    content: '<div class="rm-marker preview"><div class="rm-pin"><div class="rm-pin-icon">!</div></div></div>',
    draggable: true,
    offset: new AMap.Pixel(0, 8),
    anchor: 'bottom-center',
    zIndex: 130,
  })
  map.add(tmpMarker)
  tmpMarker.on('dragend', () => {
    if (!tmpMarker) return
    const pos = tmpMarker.getPosition()
    const near = nearestOnRoute(currentRoute, [pos.getLng(), pos.getLat()])
    try { tmpMarker.setPosition(near as any) } catch { /* 忽略 */ }
    ctxPoint.value = near
  })
}
function removeTmpMarker() {
  if (tmpMarker && map) { try { map.remove(tmpMarker) } catch { /* 忽略 */ } }
  tmpMarker = null
}

// 单击图标 → 信息查看浮窗（定位在图标右侧，出界回摆；按表单实际高度约束不出底）
function openInfo(m: RiskMark) {
  const AMap = (window as any).AMap
  if (!map || !AMap) return
  const px = map.lngLatToContainer(new AMap.LngLat(m.lng, m.lat))
  const w = mapRef.value?.clientWidth || 800
  const h = mapRef.value?.clientHeight || 520
  let x = px.getX() + 14
  let y = px.getY() - 60
  if (x + 376 > w) x = Math.max(8, px.getX() - 390)
  if (y + 350 > h) y = Math.max(8, h - 360)
  infoView.value = { show: true, x, y, mark: { ...m } }
}

// 右键按钮 → 打开添加表单（位置在按钮右侧偏下，出界回摆）
function openForm() {
  ctxBtn.value.show = false
  if (!ctxPoint.value) return
  const w = mapRef.value?.clientWidth || 800
  const h = mapRef.value?.clientHeight || 520
  let x = ctxBtn.value.x + 146
  let y = ctxBtn.value.y + 40
  if (x + 300 > w) x = Math.max(8, ctxBtn.value.x - 306)
  if (y + 300 > h) y = Math.max(8, ctxBtn.value.y - 306)
  formPos.value = { x, y }
  formMode.value = 'add'
  editingMark.value = null
  form.value = { bigs: [], smalls: [], note: '' }
  formVisible.value = true
}

// 信息浮窗「编辑」→ 打开编辑表单（预填数据；对应图标转为可拖动）
function startEdit(m: RiskMark) {
  infoView.value.show = false
  editingMark.value = { ...m }
  ctxPoint.value = [m.lng, m.lat]
  formMode.value = 'edit'
  form.value = { bigs: [...m.big], smalls: [...m.small], note: m.note }
  // 对应正式 marker 置为可拖动并高亮（金色脉冲光环，编辑中一眼可辨）
  const idx = props.marks.findIndex(x => x.id === m.id)
  const mk = markers[idx]
  if (mk) {
    try { mk.setDraggable(true); mk.setzIndex(150) } catch { /* 忽略 */ }
    setEditHighlight(m.id, true)
  }
  // 表单浮窗定位在图标右侧（出界回摆）
  const AMap = (window as any).AMap
  const w = mapRef.value?.clientWidth || 800
  const h = mapRef.value?.clientHeight || 520
  if (mk && AMap) {
    const px = map.lngLatToContainer(new AMap.LngLat(m.lng, m.lat))
    let x = px.getX() + 14
    let y = px.getY() - 16
    if (x + 300 > w) x = Math.max(8, px.getX() - 306)
    if (y + 300 > h) y = Math.max(8, y - 306)
    formPos.value = { x, y }
  } else {
    formPos.value = { x: Math.min(60, Math.max(8, w - 320)), y: 40 }
  }
  formVisible.value = true
}

function closeForm() {
  if (formMode.value === 'add') {
    removeTmpMarker()
  } else if (editingMark.value) {
    // 编辑取消：对应 marker 恢复不可拖动并取消高亮
    const idx = props.marks.findIndex(x => x.id === editingMark.value.id)
    if (markers[idx]) { try { markers[idx].setDraggable(false); markers[idx].setzIndex(10) } catch { /* 忽略 */ } }
    setEditHighlight(editingMark.value.id, false)
    editingMark.value = null
  }
  formVisible.value = false
  ctxBtn.value.show = false
  ctxPoint.value = null
}

function submitAdd() {
  if (!form.value.bigs.length) { message.warning({ content: '请选择风险源大类！', class: 'sa-hint-toast' }); return }
  if (!form.value.smalls.length) { message.warning({ content: '请选择风险源小类！', class: 'sa-hint-toast' }); return }
  if (!ctxPoint.value) return
  const base = { big: [...form.value.bigs], small: [...form.value.smalls], note: form.value.note.trim(), lng: ctxPoint.value[0], lat: ctxPoint.value[1] }
  if (formMode.value === 'add') {
    emit('add', base)
    removeTmpMarker()
  } else if (editingMark.value) {
    setEditHighlight(editingMark.value.id, false)
    emit('update', { id: editingMark.value.id, ...base })
  }
  formVisible.value = false
  editingMark.value = null
  ctxPoint.value = null
}

// ===== 表单浮窗拖动（按住标题栏移动） =====
const formDrag = { on: false, sx: 0, sy: 0, ox: 0, oy: 0 }
function onFormDragStart(e: MouseEvent) {
  if ((e.target as HTMLElement).closest('.close, input, textarea, .ant-select, .ant-btn')) return
  formDrag.on = true
  formDrag.sx = e.clientX
  formDrag.sy = e.clientY
  formDrag.ox = formPos.value.x
  formDrag.oy = formPos.value.y
  e.preventDefault()
}
function onFormDragMove(e: MouseEvent) {
  if (!formDrag.on) return
  const w = mapRef.value?.clientWidth || 800
  const h = mapRef.value?.clientHeight || 520
  const nx = Math.min(Math.max(0, formDrag.ox + e.clientX - formDrag.sx), Math.max(0, w - 370))
  const ny = Math.min(Math.max(0, formDrag.oy + e.clientY - formDrag.sy), Math.max(0, h - 60))
  formPos.value = { x: nx, y: ny }
}
function onFormDragEnd() { formDrag.on = false }
onMounted(() => {
  window.addEventListener('mousemove', onFormDragMove)
  window.addEventListener('mouseup', onFormDragEnd)
})
onBeforeUnmount(() => {
  window.removeEventListener('mousemove', onFormDragMove)
  window.removeEventListener('mouseup', onFormDragEnd)
})

// 标注更新（父组件保存后传入最新列表，重画 marker；确定后/编辑保存均为不可拖动）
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
// 弹窗标题行：标题 + 全屏按钮（避让右上角关闭）
.rm-modal-head { display: flex; align-items: flex-start; }
.rm-fs-btn { margin-left: auto; margin-right: 26px; margin-top: 2px; display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; font-size: 12.5px; color: #1677ff; background: #fff; border: 1px solid #91caff; border-radius: 4px; cursor: pointer;
  &:hover { background: #e6f4ff; } }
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
// 添加/编辑表单浮窗：名称/大类/小类/备注纵向单列（大类小类各独占一行，选中后下拉选项全文换行显示）；标题栏可拖动
.rm-form { position: absolute; z-index: 130; width: 360px; background: #fff; border-radius: 6px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25); padding: 12px 14px; }
.rm-form-title { font-size: 14px; font-weight: 600; color: rgba(0, 0, 0, 0.85); margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #f0f0f0;
  .close { float: right; cursor: pointer; color: rgba(0, 0, 0, 0.45); font-size: 16px; line-height: 1; } }
.rm-form-title.drag-title { cursor: move; user-select: none; }
.rm-form-item { margin-bottom: 10px; label { display: block; margin-bottom: 4px; color: rgba(0, 0, 0, 0.85); font-size: 13px; } }
.rm-small-tip { font-size: 12.5px; color: rgba(0, 0, 0, 0.4); line-height: 32px; }
// 选中项长文本换行（附录B小类条目很长，选中后不能截断）
.rm-form :deep(.ant-select-single .ant-select-selector) { height: auto; min-height: 32px; padding-top: 3px; padding-bottom: 3px; }
.rm-form :deep(.ant-select-selection-item) { white-space: normal !important; word-break: break-all; line-height: 20px; padding-right: 20px; }
.rm-form :deep(.ant-select-single .ant-select-selection-search) { display: none; }
.rm-form-item :deep(.ant-select-single .ant-select-selector .ant-select-selection-placeholder) { line-height: 26px; }
.rm-form-dragtip { margin: -2px 0 8px; font-size: 12px; color: rgba(0, 0, 0, 0.45); }
// 信息查看浮窗：字段与编辑表单同款（置灰禁用态）；标题栏按钮（浮动右侧：×最右，编辑其次，删除最左）
.rm-info .rm-form-title { padding-right: 0; }
.rm-info .rm-form-title .close { margin-top: 0; }
.rm-info-edit-btn { float: right; margin-right: 8px; margin-top: -3px; }
.rm-info-del-btn { float: right; margin-right: 8px; margin-top: -3px; }
.rm-info :deep(.ant-input[disabled]), .rm-info :deep(textarea.ant-input[disabled]) { color: rgba(0, 0, 0, 0.65); background: #f5f5f5; white-space: pre-wrap; word-break: break-all; }
.rm-info :deep(textarea.ant-input[disabled]) { height: auto !important; min-height: 54px; }
.req { color: #f5222d; margin-right: 2px; }
.rm-form-footer { display: flex; justify-content: center; padding-top: 2px; }
.rm-map-error { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: rgba(0, 0, 0, 0.45); background: #fafafa; }
.sa-hint-toast :global(.ant-message-notice-content) { background: #fffbe6 !important; }
</style>

<style lang="scss">
/* 风险源表单下拉：选项全文换行显示（附录B条目长，禁止单行省略）；渲染在 body 层需全局样式 */
.risk-opt-dropdown .ant-select-item { padding-block: 5px; }
.risk-opt-dropdown .ant-select-item-option-content { white-space: normal !important; word-break: break-all; line-height: 20px; overflow: visible; text-overflow: unset; }
.risk-opt-dropdown { max-height: 340px; }
/* 小类分组（按大类归属 opt-group）：组标题加粗灰底，体现大类-小类对应关系 */
.risk-opt-dropdown .ant-select-item-group { font-weight: 600; color: rgba(0, 0, 0, 0.85); background: #fafafa; font-size: 12.5px; padding: 4px 12px; }
/* 全屏态：弹窗撑满视口，地图 flex 拉伸 */
.risk-map-wrapper.fs .ant-modal { width: 100% !important; max-width: none; margin: 0; padding: 0; top: 0; padding-bottom: 0; }
.risk-map-wrapper.fs .ant-modal-content { height: 100vh; display: flex; flex-direction: column; border-radius: 0; }
.risk-map-wrapper.fs .ant-modal-body { flex: 1; min-height: 0; overflow: hidden; display: flex; }
.risk-map-wrapper.fs .risk-map-body { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.risk-map-wrapper.fs .rm-map-wrap { flex: 1; height: auto !important; }

/* 地图 marker 样式（content 注入地图 DOM，无法走 scoped，须全局）：水滴形图钉
   内容盒仅为水滴（26×26，标签绝对定位在右侧脱离流），anchor bottom-center 对准尖端；
   旋转后尖端略高于盒底，offset y=8 下移补偿，确保尖端精确落在坐标点（线路） */
.rm-marker { position: relative; display: inline-block; width: 26px; height: 26px; }
.rm-marker .rm-pin { width: 26px; height: 26px; transform: rotate(-45deg); border-radius: 50% 50% 50% 0; background: #f5222d; border: 2px solid #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35); display: flex; align-items: center; justify-content: center; margin-top: -13px; }
.rm-marker .rm-pin-icon { transform: rotate(45deg); color: #fff; font-size: 15px; font-weight: 700; line-height: 1; }
.rm-marker > span { position: absolute; left: 30px; top: 3px; font-size: 12px; color: #fff; background: rgba(245, 34, 45, 0.88); border-radius: 3px; padding: 2px 6px; white-space: nowrap; }
/* 预览待添加态：白底红虚线水滴 + 红色叹号 */
.rm-marker.preview .rm-pin { background: #fff; border: 2px dashed #f5222d; }
.rm-marker.preview .rm-pin-icon { color: #f5222d; }
/* 编辑中的风险源图标：金色描边 + 放大 1.25 + 金色脉冲光环（正在编辑的点位一眼可辨） */
@keyframes rmEditPulse {
  0% { box-shadow: 0 0 0 0 rgba(250, 200, 20, 0.65), 0 2px 6px rgba(0, 0, 0, 0.35); }
  70% { box-shadow: 0 0 0 14px rgba(250, 200, 20, 0), 0 2px 6px rgba(0, 0, 0, 0.35); }
  100% { box-shadow: 0 0 0 0 rgba(250, 200, 20, 0), 0 2px 6px rgba(0, 0, 0, 0.35); }
}
.rm-marker.editing .rm-pin { transform: rotate(-45deg) scale(1.25); border-color: #ffc53d; box-shadow: 0 0 0 0 rgba(250, 200, 20, 0.65), 0 2px 6px rgba(0, 0, 0, 0.35); animation: rmEditPulse 1.5s ease-out infinite; z-index: 5; position: relative; }
.rm-marker.editing > span { background: #d48806; border: 1px solid #ffc53d; font-weight: 600; }
</style>
