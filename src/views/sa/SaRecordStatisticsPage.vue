<template>
  <!-- 政府端·安全评估统计：评估年份筛选 + 省级/地市/区县三级树形汇总表（参照污水系统统计页） -->
  <div class="sa-stat-page">
    <div class="search-bar">
      <span class="search-label">评估年份：</span>
      <a-select v-model:value="year" style="width: 120px" :options="YEAR_OPTIONS" @change="onYearChange" />
      <a-button class="export-btn" @click="exportTable">导出</a-button>
    </div>

    <a-table
      :data-source="dataSource"
      :columns="columns"
      row-key="name"
      size="middle"
      bordered
      :pagination="false"
      :expanded-row-keys="expandedKeys"
      :scroll="{ x: 'max-content' }"
      :row-class-name="(r: StatRow) => (r.name === '浙江省' ? 'stat-root-row' : r.depth === 1 ? 'stat-city-row' : '')"
      @expand="onExpand"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key !== 'name'">
          <span :class="{ 'stat-num-bold': (record as StatRow).name === '浙江省' }">{{ (record as StatRow)[column.key as keyof StatRow] }}</span>
        </template>
      </template>
    </a-table>
  </div>
</template>

<script setup lang="ts">
// 统计口径：发布安评的委托单位数（发起委托的养护/管理单位数）·完成安评的委托单位数 ·发现隐患的委托单位数 ·隐患总数（=一般+较大+重大）
// ·未整改隐患数 ·发布/完成安评任务总数；省级行=11地市动态求和（与参照系统数值一致），地市行=区县拆分求和（最大余数法，各级合计可核验）
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'

defineOptions({ name: 'SaRecordStatisticsPage' })

interface StatRow {
  key: string
  name: string
  depth: number
  publish: number   // 发布安评企业数
  done: number      // 完成安评企业数
  foundComp: number // 发现隐患企业数
  total: number     // 发现隐患总数
  unFixed: number   // 未整改隐患数
  norm: number      // 一般隐患
  major: number     // 较大隐患
  severe: number    // 重大隐患
  risk: number      // 重要风险源
  taskPublish: number // 发布安评任务总数
  taskDone: number    // 完成安评任务总数
  children?: StatRow[]
}

const YEAR_OPTIONS = [
  { label: '2026年', value: 2026 },
  { label: '2025年', value: 2025 },
  { label: '2024年', value: 2024 },
]
const year = ref(2026)

// 2026 基准数据（参照系统年底统计真实值）：[发布委托单位, 完成委托单位, 发现隐患委托单位, 一般, 较大, 重大, 未整改, 任务发布, 任务完成, 重要风险源]
// 发现隐患总数 = 一般+较大+重大（派生，不独立给定，保证口径自洽）；重要风险源按隐患总量约16%量级给定（对齐风险源≈评估对象15%口径）
interface CityBase { name: string; areas: [string, number][]; base: [number, number, number, number, number, number, number, number, number, number] }
const CITY_BASES: CityBase[] = [
  { name: '杭州市', areas: [['余杭区', 45], ['西湖区', 30], ['萧山区', 25]], base: [17, 15, 15, 4, 86, 9, 19, 17, 15, 16] },
  { name: '宁波市', areas: [['鄞州区', 40], ['海曙区', 35], ['慈溪市', 25]], base: [29, 23, 26, 19, 117, 27, 103, 41, 31, 24] },
  { name: '温州市', areas: [['鹿城区', 40], ['瓯海区', 35], ['乐清市', 25]], base: [48, 16, 33, 21, 301, 92, 218, 54, 19, 65] },
  { name: '嘉兴市', areas: [['南湖区', 40], ['秀洲区', 30], ['海宁市', 30]], base: [13, 5, 11, 6, 60, 5, 14, 19, 8, 12] },
  { name: '湖州市', areas: [['吴兴区', 45], ['南浔区', 30], ['德清县', 25]], base: [11, 10, 11, 3, 119, 33, 93, 13, 12, 24] },
  { name: '绍兴市', areas: [['越城区', 40], ['柯桥区', 30], ['上虞区', 30]], base: [15, 2, 15, 8, 107, 46, 88, 24, 11, 27] },
  { name: '金华市', areas: [['义乌市', 35], ['婺城区', 35], ['金东区', 30]], base: [40, 30, 38, 28, 165, 43, 101, 60, 50, 39] },
  { name: '衢州市', areas: [['柯城区', 40], ['衢江区', 35], ['江山市', 25]], base: [7, 5, 6, 3, 33, 8, 20, 9, 7, 7] },
  { name: '舟山市', areas: [['定海区', 40], ['普陀区', 30], ['岱山县', 30]], base: [11, 8, 10, 7, 109, 19, 105, 18, 14, 21] },
  { name: '台州市', areas: [['椒江区', 40], ['黄岩区', 30], ['路桥区', 30]], base: [37, 13, 32, 10, 168, 20, 180, 64, 39, 33] },
  { name: '丽水市', areas: [['莲都区', 45], ['青田县', 30], ['缙云县', 25]], base: [15, 14, 14, 3, 54, 14, 37, 16, 15, 10] },
]
const YEAR_FACTOR: Record<number, number> = { 2026: 1, 2025: 0.86, 2024: 0.68 }

// 最大余数法拆分：各区县之和精确等于市级值
function split(total: number, weights: number[]): number[] {
  const n = weights.length
  const wSum = weights.reduce((a, b) => a + b, 0)
  if (total <= 0 || wSum <= 0) return weights.map(() => 0)
  const exact = weights.map(w => (total * w) / wSum)
  const out = exact.map(Math.floor)
  let rest = total - out.reduce((a, b) => a + b, 0)
  const order = exact.map((e, i) => ({ i, frac: e - Math.floor(e) })).sort((a, b) => b.frac - a.frac)
  for (let k = 0; k < rest; k++) out[order[k % n].i]++
  return out
}

// 上限约束：让列A逐项≤列B（如 完成≤发布），溢出量转移到有富余的区县，总量不变
function capTo(a: number[], b: number[]): void {
  a.forEach((v, i) => {
    if (v > b[i]) {
      let excess = v - b[i]
      a[i] = b[i]
      for (let j = 0; j < a.length && excess > 0; j++) {
        const room = b[j] - a[j]
        if (room > 0) { const move = Math.min(room, excess); a[j] += move; excess -= move }
      }
    }
  })
}

// 地市行（年份缩放 + 行内口径约束：完成≤发布、隐患企业≤发布、未整改≤总数、任务完成≤任务发布）
function genCity(c: CityBase, factor: number): Omit<StatRow, 'key' | 'depth' | 'children'> & { name: string } {
  const r = (v: number) => Math.round(v * factor)
  const publish = r(c.base[0])
  const done = Math.min(r(c.base[1]), publish)
  const foundComp = Math.min(r(c.base[2]), publish)
  const norm = r(c.base[3])
  const major = r(c.base[4])
  const severe = r(c.base[5])
  const total = norm + major + severe
  const unFixed = Math.min(r(c.base[6]), total)
  const taskPublish = r(c.base[7])
  const taskDone = Math.min(r(c.base[8]), taskPublish)
  const risk = r(c.base[9])
  return { name: c.name, publish, done, foundComp, total, unFixed, norm, major, severe, risk, taskPublish, taskDone }
}

// 区县行：按权重拆分各列 + 约束修复，等级三列之和=该区县总数（口径自洽）
function genAreas(c: CityBase, city: ReturnType<typeof genCity>): StatRow[] {
  const ws = c.areas.map(([, w]) => w)
  const publish = split(city.publish, ws)
  const done = split(city.done, ws)
  const foundComp = split(city.foundComp, ws)
  const norm = split(city.norm, ws)
  const major = split(city.major, ws)
  const severe = split(city.severe, ws)
  const unFixed = split(city.unFixed, ws)
  const taskPublish = split(city.taskPublish, ws)
  const taskDone = split(city.taskDone, ws)
  const risk = split(city.risk, ws)
  capTo(done, publish)
  capTo(foundComp, publish)
  capTo(unFixed, norm.map((v, i) => v + major[i] + severe[i]))
  capTo(taskDone, taskPublish)
  return c.areas.map(([name], i) => ({
    key: `${c.name}-${name}`, name, depth: 2,
    publish: publish[i], done: done[i], foundComp: foundComp[i],
    total: norm[i] + major[i] + severe[i], unFixed: Math.min(unFixed[i], norm[i] + major[i] + severe[i]),
    norm: norm[i], major: major[i], severe: severe[i], risk: risk[i],
    taskPublish: taskPublish[i], taskDone: taskDone[i],
  }))
}

const dataSource = computed<StatRow[]>(() => {
  const factor = YEAR_FACTOR[year.value] ?? 1
  const cities: StatRow[] = CITY_BASES.map(c => {
    const city = genCity(c, factor)
    return { key: c.name, depth: 1, ...city, children: genAreas(c, city) }
  })
  // 省级行 = 11 地市求和（动态，保证与地市数值严格一致）
  const sum = (f: (x: StatRow) => number) => cities.reduce((a, x) => a + f(x), 0)
  const province: StatRow = {
    key: '浙江省', name: '浙江省', depth: 0,
    publish: sum(x => x.publish), done: sum(x => x.done), foundComp: sum(x => x.foundComp),
    total: sum(x => x.total), unFixed: sum(x => x.unFixed),
    norm: sum(x => x.norm), major: sum(x => x.major), severe: sum(x => x.severe), risk: sum(x => x.risk),
    taskPublish: sum(x => x.taskPublish), taskDone: sum(x => x.taskDone),
    children: cities,
  }
  return [province]
})

const columns = [
  { title: '地市', dataIndex: 'name', key: 'name', width: 190, fixed: 'left' as const },
  { title: '发布安评的委托单位数', dataIndex: 'publish', key: 'publish', width: 130, align: 'center' as const },
  { title: '完成安评的委托单位数', dataIndex: 'done', key: 'done', width: 130, align: 'center' as const },
  { title: '发现隐患的委托单位数', dataIndex: 'foundComp', key: 'foundComp', width: 140, align: 'center' as const },
  { title: '发现隐患总数', dataIndex: 'total', key: 'total', width: 120, align: 'center' as const },
  { title: '未整改隐患数', dataIndex: 'unFixed', key: 'unFixed', width: 120, align: 'center' as const },
  { title: '一般隐患', dataIndex: 'norm', key: 'norm', width: 100, align: 'center' as const },
  { title: '较大隐患', dataIndex: 'major', key: 'major', width: 100, align: 'center' as const },
  { title: '重大隐患', dataIndex: 'severe', key: 'severe', width: 100, align: 'center' as const },
  { title: '重要风险源', dataIndex: 'risk', key: 'risk', width: 110, align: 'center' as const },
  { title: '发布安评任务总数', dataIndex: 'taskPublish', key: 'taskPublish', width: 140, align: 'center' as const },
  { title: '完成安评任务总数', dataIndex: 'taskDone', key: 'taskDone', width: 140, align: 'center' as const },
]

// 默认只展开省级（省行+11地市铺开，地市可继续展开区县）
const expandedKeys = ref<(string | number)[]>(['浙江省'])
function onExpand(expanded: boolean, record: StatRow) {
  if (expanded) expandedKeys.value = [...expandedKeys.value, record.key]
  else expandedKeys.value = expandedKeys.value.filter(k => k !== record.key)
}
function onYearChange() { expandedKeys.value = ['浙江省'] }

// 展平导出（省级→11地市→区县）
function flatten(rows: StatRow[], out: StatRow[] = []): StatRow[] {
  rows.forEach(r => { out.push(r); if (r.children?.length) flatten(r.children, out) })
  return out
}
function exportTable() {
  const all = flatten(dataSource.value)
  const header = ['地市', '发布安评的委托单位数', '完成安评的委托单位数', '发现隐患的委托单位数', '发现隐患总数', '未整改隐患数', '一般隐患', '较大隐患', '重大隐患', '重要风险源', '发布安评任务总数', '完成安评任务总数']
  const rows = all.map(r => [
    r.depth === 2 ? `  ${r.name}` : r.name,
    String(r.publish), String(r.done), String(r.foundComp), String(r.total), String(r.unFixed),
    String(r.norm), String(r.major), String(r.severe), String(r.risk), String(r.taskPublish), String(r.taskDone),
  ])
  const csv = '\ufeff' + [header, ...rows].map(row => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `浙江省安全评估统计(${year.value}年).csv`
  a.click()
  URL.revokeObjectURL(a.href)
  message.success({ content: `安全评估统计（${year.value}年）已导出`, class: 'sa-hint-toast' })
}
</script>

<style scoped lang="scss">
.sa-stat-page { background: #fff; padding: 20px; border-radius: 8px; }
.search-bar { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding: 16px; background: #fafafa; border-radius: 4px;
  .search-label { font-size: 14px; color: rgba(0, 0, 0, 0.85); } }
// 导出按钮（与隐患管理页导出同款橙色）
.export-btn { margin-left: 8px; background: #e6a23c; border-color: #e6a23c; color: #fff; font-weight: 500;
  &:hover { background: #f0a94e; border-color: #f0a94e; } }
// 省级汇总行/地市行强调
:deep(.stat-root-row) { background: #f0f7ff; font-weight: 600;
  td { font-weight: 600; } }
:deep(.stat-city-row) td:first-child { font-weight: 500; }
.stat-num-bold { font-weight: 600; }
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
</style>
