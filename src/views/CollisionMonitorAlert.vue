<template>
  <div class="alert-page">
    <!-- 筛选区 -->
    <div class="card filter-card">
      <a-form layout="inline" :model="filters" class="filter-form">
        <a-form-item label="归属地区">
          <a-select v-model:value="filters.region" placeholder="请选择归属地区" allow-clear style="width: 180px">
            <a-select-option value="">全部</a-select-option>
            <a-select-option value="绍兴市越城区">绍兴市越城区</a-select-option>
            <a-select-option value="杭州市上城区">杭州市上城区</a-select-option>
            <a-select-option value="杭州市西湖区">杭州市西湖区</a-select-option>
            <a-select-option value="宁波市海曙区">宁波市海曙区</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="设施名称">
          <a-input v-model:value="filters.facilityName" placeholder="请输入设施名称" allow-clear style="width: 180px" />
        </a-form-item>
        <a-form-item label="船号">
          <a-input v-model:value="filters.shipNo" placeholder="请输入船号" allow-clear style="width: 140px" />
        </a-form-item>
        <a-form-item label="船舶名称">
          <a-input v-model:value="filters.shipName" placeholder="请输入船舶名称" allow-clear style="width: 160px" />
        </a-form-item>
        <a-form-item label="状态">
          <a-select v-model:value="filters.status" placeholder="请选择" allow-clear style="width: 120px">
            <a-select-option value="">全部</a-select-option>
            <a-select-option value="超高">超高</a-select-option>
            <a-select-option value="偏航">偏航</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="处置状态">
          <a-select v-model:value="filters.handleStatus" placeholder="请选择" allow-clear style="width: 110px">
            <a-select-option value="">全部</a-select-option>
            <a-select-option value="已处置">已处置</a-select-option>
            <a-select-option value="待处置">待处置</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-space>
            <a-button @click="resetFilters">重置</a-button>
            <a-button type="primary" @click="handleSearch">搜索</a-button>
          </a-space>
        </a-form-item>
      </a-form>
    </div>

    <!-- 表格 -->
    <div class="card table-card">
      <a-table
        :columns="columns"
        :data-source="filteredData"
        :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }"
        size="middle"
        bordered
        row-key="id"
        :scroll="{ x: 'max-content' }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor((record as DataRow).status)">
              {{ (record as DataRow).status }}
            </a-tag>
          </template>
          <template v-if="column.key === 'disposalStatus'">
            <a-tag v-if="(record as DataRow).disposalStatus && (record as DataRow).disposalStatus !== '/'" :color="(record as DataRow).disposalStatus === '已处置' ? 'green' : 'orange'">
              {{ (record as DataRow).disposalStatus }}
            </a-tag>
            <span v-else>/</span>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" size="small" @click="viewDetail(record as DataRow)">查看</a-button>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 查看详情弹窗 -->
    <a-modal v-model:open="viewVisible" title="查看桥梁防撞监测报警详情" width="700px" :footer="null">
      <a-descriptions :column="2" bordered size="small" style="margin-top: 12px">
        <a-descriptions-item label="归属地区">{{ viewRecord.region }}</a-descriptions-item>
        <a-descriptions-item label="设施名称">{{ viewRecord.facilityName }}</a-descriptions-item>
        <a-descriptions-item label="船号">{{ viewRecord.shipNo }}</a-descriptions-item>
        <a-descriptions-item label="船舶名称">{{ viewRecord.shipName }}</a-descriptions-item>
        <a-descriptions-item label="通航时间">{{ viewRecord.passTime }}</a-descriptions-item>
        <a-descriptions-item label="触发位置">{{ viewRecord.triggerPos }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="getStatusColor(viewRecord.status)">{{ viewRecord.status }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置状态">
          <a-tag v-if="viewRecord.disposalStatus && viewRecord.disposalStatus !== '/'" :color="viewRecord.disposalStatus === '已处置' ? 'green' : 'orange'">
            {{ viewRecord.disposalStatus }}
          </a-tag>
          <span v-else>/</span>
        </a-descriptions-item>
        <a-descriptions-item label="处置内容">{{ viewRecord.disposalContent || '/' }}</a-descriptions-item>
        <a-descriptions-item label="处置完成时间">{{ viewRecord.disposalTime || '/' }}</a-descriptions-item>
        <a-descriptions-item label="处置人">{{ viewRecord.disposalHandler || '/' }}</a-descriptions-item>
      </a-descriptions>
      <div style="text-align: right; margin-top: 16px">
        <a-button @click="viewVisible = false">关闭</a-button>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import dayjs from 'dayjs'

interface DataRow {
  id: number
  region: string
  facilityName: string
  shipNo: string
  shipName: string
  passTime: string
  triggerPos: string
  status: '正常' | '超高' | '偏航'
  alertStartTime: string
  alertEndTime: string
  alertLevel: string
  disposalStatus?: string
  disposalContent?: string
  disposalTime?: string
  disposalHandler?: string
}

const filters = ref({
  region: '',
  facilityName: '',
  shipNo: '',
  shipName: '',
  status: '',
  handleStatus: undefined as string | undefined,
})

// 模拟数据
const dataSource = ref<DataRow[]>([
  { id: 1, region: '绍兴市越城区', facilityName: '昌安立交桥', shipNo: '浙海货001', shipName: '远航一号', passTime: '2026-06-08 08:15:32', triggerPos: '主通航孔北侧', status: '超高', alertStartTime: '2026-06-08 08:15:32', alertEndTime: '2026-06-08 09:00:00', alertLevel: '一级报警', disposalStatus: '已处置', disposalContent: '已通知船主整改', disposalTime: '2026-06-08 10:00', disposalHandler: '张三' },
  { id: 2, region: '绍兴市越城区', facilityName: '常禧桥', shipNo: '浙海客005', shipName: '快速渡轮', passTime: '2026-06-08 10:45:55', triggerPos: '辅通航孔东侧', status: '偏航', alertStartTime: '2026-06-08 10:45:55', alertEndTime: '', alertLevel: '二级报警', disposalStatus: '待处置', disposalContent: '/', disposalTime: '/', disposalHandler: '/' },
  { id: 3, region: '杭州市上城区', facilityName: '武林桥', shipNo: '浙海客008', shipName: '客运快线', passTime: '2026-06-08 14:55:16', triggerPos: '辅通航孔西侧', status: '超高', alertStartTime: '2026-06-08 14:55:16', alertEndTime: '2026-06-08 15:30:00', alertLevel: '一级报警', disposalStatus: '已处置', disposalContent: '已记录并放行', disposalTime: '2026-06-08 15:30', disposalHandler: '李四' },
  { id: 4, region: '杭州市西湖区', facilityName: '文晖大桥', shipNo: '浙海货056', shipName: '运输六号', passTime: '2026-06-08 16:40:38', triggerPos: '主通航孔南侧', status: '偏航', alertStartTime: '2026-06-08 16:40:38', alertEndTime: '', alertLevel: '二级报警', disposalStatus: '待处置', disposalContent: '/', disposalTime: '/', disposalHandler: '/' },
  { id: 5, region: '宁波市海曙区', facilityName: '灵桥', shipNo: '浙海客010', shipName: '观光八号', passTime: '2026-06-07 10:35:42', triggerPos: '辅通航孔东侧', status: '超高', alertStartTime: '2026-06-07 10:35:42', alertEndTime: '2026-06-07 11:00:00', alertLevel: '三级报警', disposalStatus: '已处置', disposalContent: '已劝返', disposalTime: '2026-06-07 11:00', disposalHandler: '王五' },
])

const columns = [
  { title: '序号', dataIndex: 'index', key: 'index', width: 60, customRender: ({ index }: { index: number }) => index + 1 },
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 140 },
  { title: '设施名称', dataIndex: 'facilityName', key: 'facilityName', width: 140 },
  { title: '船号', dataIndex: 'shipNo', key: 'shipNo', width: 120 },
  { title: '船舶名称', dataIndex: 'shipName', key: 'shipName', width: 120 },
  { title: '通航时间', dataIndex: 'passTime', key: 'passTime', width: 160 },
  { title: '触发位置', dataIndex: 'triggerPos', key: 'triggerPos', width: 160 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '处置状态', dataIndex: 'disposalStatus', key: 'disposalStatus', width: 100 },
  { title: '处置内容', dataIndex: 'disposalContent', key: 'disposalContent', width: 160 },
  { title: '处置完成时间', dataIndex: 'disposalTime', key: 'disposalTime', width: 160 },
  { title: '处置人', dataIndex: 'disposalHandler', key: 'disposalHandler', width: 100 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
]

const filteredData = computed(() => {
  let data = dataSource.value
  if (filters.value.region) {
    data = data.filter(r => r.region === filters.value.region)
  }
  if (filters.value.facilityName) {
    data = data.filter(r => r.facilityName.includes(filters.value.facilityName))
  }
  if (filters.value.shipNo) {
    data = data.filter(r => r.shipNo.includes(filters.value.shipNo))
  }
  if (filters.value.shipName) {
    data = data.filter(r => r.shipName.includes(filters.value.shipName))
  }
  if (filters.value.status) {
    data = data.filter(r => r.status === filters.value.status)
  }
  if (filters.value.handleStatus) {
    data = data.filter(r => r.disposalStatus === filters.value.handleStatus)
  }
  return data
})

function resetFilters() {
  filters.value = {
    region: '',
    facilityName: '',
    shipNo: '',
    shipName: '',
    status: '',
    handleStatus: undefined,
  }
}

function handleSearch() {}

function getStatusColor(status: string) {
  if (status === '正常') return 'blue'
  if (status === '超高') return 'orange'
  if (status === '偏航') return 'red'
  return 'default'
}

// 查看详情
const viewVisible = ref(false)
const viewRecord = ref<DataRow>({
  id: 0, region: '', facilityName: '', shipNo: '', shipName: '', passTime: '', triggerPos: '', status: '正常',
  alertStartTime: '', alertEndTime: '', alertLevel: '',
})

function viewDetail(record: DataRow) {
  viewRecord.value = record
  viewVisible.value = true
}
</script>

<style scoped lang="scss">
.alert-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  background: #fff;
  border-radius: 8px;
  padding: 16px 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}

.filter-form {
  :deep(.ant-form-item) {
    margin-bottom: 10px;
  }
}
</style>
