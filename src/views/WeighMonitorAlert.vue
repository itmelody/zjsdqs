<template>
  <div class="alert-page">
    <!-- 筛选区 -->
    <div class="card filter-card">
      <a-form layout="inline" :model="filters" class="filter-form">
        <a-form-item label="归属地区">
          <a-cascader v-model:value="filters.regionValue" :options="cascaderOptions" placeholder="请选择" allow-clear style="width: 220px" @change="onRegionChange" />
        </a-form-item>
        <a-form-item label="设施名称">
          <a-input v-model:value="filters.facilityName" placeholder="请输入" allow-clear style="width: 140px" />
        </a-form-item>
        <a-form-item label="车牌号">
          <a-input v-model:value="filters.plateNo" placeholder="请输入" allow-clear style="width: 140px" />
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
            <a-tag :color="(record as DataRow).status === '超重' ? 'red' : 'green'">{{ (record as DataRow).status }}</a-tag>
          </template>
          <template v-if="column.key === 'disposalStatus'">
            <a-tag :color="(record as DataRow).disposalStatus === '已处置' ? 'green' : (record as DataRow).disposalStatus === '待处置' ? 'orange' : 'default'">
              {{ (record as DataRow).disposalStatus }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" size="small" @click="viewRecordFn(record as DataRow)">查看</a-button>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 查看详情弹窗 -->
    <a-modal v-model:open="viewVisible" title="查看称重监测报警详情" width="700px" :footer="null">
      <a-descriptions :column="2" bordered size="small" style="margin-top: 12px">
        <a-descriptions-item label="归属地区">{{ viewRecord.city }}</a-descriptions-item>
        <a-descriptions-item label="设施名称">{{ viewRecord.facilityName }}</a-descriptions-item>
        <a-descriptions-item label="车牌号">{{ viewRecord.plateNo }}</a-descriptions-item>
        <a-descriptions-item label="车辆颜色">{{ viewRecord.vehicleColor }}</a-descriptions-item>
        <a-descriptions-item label="车辆所有人">{{ viewRecord.owner }}</a-descriptions-item>
        <a-descriptions-item label="联系人">{{ viewRecord.contact }}</a-descriptions-item>
        <a-descriptions-item label="车型">{{ viewRecord.vehicleType }}</a-descriptions-item>
        <a-descriptions-item label="车轴数">{{ viewRecord.axleCount }}</a-descriptions-item>
        <a-descriptions-item label="线路站点">{{ viewRecord.station }}</a-descriptions-item>
        <a-descriptions-item label="过车时间">{{ viewRecord.passTime }}</a-descriptions-item>
        <a-descriptions-item label="总重（吨）">{{ viewRecord.totalWeight }}</a-descriptions-item>
        <a-descriptions-item label="超重量（吨）">{{ viewRecord.overWeight }}</a-descriptions-item>
        <a-descriptions-item label="超重率（%）">{{ viewRecord.overRate }}</a-descriptions-item>
        <a-descriptions-item label="速度（km/h）">{{ viewRecord.speed }}</a-descriptions-item>
        <a-descriptions-item label="长（MM）">{{ viewRecord.length }}</a-descriptions-item>
        <a-descriptions-item label="宽（MM）">{{ viewRecord.width }}</a-descriptions-item>
        <a-descriptions-item label="高（MM）">{{ viewRecord.height }}</a-descriptions-item>
        <a-descriptions-item label="联系地址">{{ viewRecord.address }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="viewRecord.status === '超重' ? 'red' : 'green'">{{ viewRecord.status }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置状态">
          <a-tag :color="viewRecord.disposalStatus === '已处置' ? 'green' : viewRecord.disposalStatus === '待处置' ? 'orange' : 'default'">
            {{ viewRecord.disposalStatus }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置内容">{{ viewRecord.disposalContent || '/' }}</a-descriptions-item>
        <a-descriptions-item label="处置完成时间">{{ viewRecord.disposalTime || '/' }}</a-descriptions-item>
        <a-descriptions-item label="处置人">{{ viewRecord.disposalHandler || '/' }}</a-descriptions-item>
      </a-descriptions>
      <!-- 抓拍照片区域 -->
      <div class="photo-section">
        <div class="photo-title">抓拍照片</div>
        <div class="photo-grid">
          <div class="photo-item" v-for="p in photoList" :key="p.label">
            <div class="photo-wrapper">
              <img v-if="p.url" :src="p.url" :alt="p.label" class="photo-img" @click="previewPhoto(p.url)" />
              <div v-else class="photo-empty">暂无照片</div>
            </div>
            <div class="photo-label">{{ p.label }}</div>
          </div>
        </div>
      </div>
      <!-- 图片预览 -->
      <a-modal v-model:open="previewVisible" :footer="null" width="720px" :title="previewTitle">
        <img :src="previewUrl" style="width: 100%" />
      </a-modal>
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
  city: string
  facilityName: string
  plateNo: string
  station: string
  passTime: string
  totalWeight: string
  overWeight: string
  overRate: string
  speed: string
  status: string
  vehicleColor: string
  owner: string
  contact: string
  vehicleType: string
  axleCount: string
  length: string
  width: string
  height: string
  address: string
  alertStartTime: string
  alertEndTime: string
  alertLevel: string
  disposalStatus?: string
  disposalContent?: string
  disposalTime?: string
  disposalHandler?: string
  platePhoto?: string
  frontPhoto?: string
  sidePhoto?: string
  rearPhoto?: string
}

const cityDistrictMap: Record<string, string[]> = {
  '杭州市': ['上城区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区', '临平区', '钱塘区', '富阳区', '临安区', '桐庐县', '淳安县', '建德市'],
  '宁波市': ['海曙区', '江北区', '镇海区', '北仑区', '鄞州区', '奉化区', '余姚市', '慈溪市', '象山县', '宁海县'],
  '温州市': ['鹿城区', '龙湾区', '瓯海区', '洞头区', '瑞安市', '乐清市', '永嘉县', '平阳县', '苍南县', '文成县', '泰顺县', '龙港市'],
  '绍兴市': ['越城区', '柯桥区', '上虞区', '诸暨市', '嵊州市', '新昌县'],
  '湖州市': ['吴兴区', '南浔区', '德清县', '长兴县', '安吉县'],
  '嘉兴市': ['南湖区', '秀洲区', '海宁市', '平湖市', '桐乡市', '嘉善县', '海盐县'],
  '金华市': ['婺城区', '金东区', '义乌市', '东阳市', '永康市', '兰溪市', '浦江县', '武义县', '磐安县'],
  '衢州市': ['柯城区', '衢江区', '江山市', '龙游县', '常山县', '开化县'],
  '台州市': ['椒江区', '黄岩区', '路桥区', '临海市', '温岭市', '玉环市', '天台县', '仙居县', '三门县'],
  '丽水市': ['莲都区', '龙泉市', '青田县', '缙云县', '遂昌县', '松阳县', '云和县', '庆元县', '景宁畲族自治县'],
  '舟山市': ['定海区', '普陀区', '岱山县', '嵊泗县'],
}

const cascaderOptions = Object.keys(cityDistrictMap).map(city => ({
  value: city,
  label: city,
  children: cityDistrictMap[city].map(d => ({ value: d, label: d })),
}))

function onRegionChange(val: string[] | undefined) {
  filters.value.regionValue = val || undefined
}

const columns = [
  { title: '归属地区', dataIndex: 'city', key: 'city', width: 110 },
  { title: '设施名称', dataIndex: 'facilityName', key: 'facilityName', width: 120 },
  { title: '车牌号', dataIndex: 'plateNo', key: 'plateNo', width: 110 },
  { title: '线路站点', dataIndex: 'station', key: 'station', width: 140 },
  { title: '过车时间', dataIndex: 'passTime', key: 'passTime', width: 160 },
  { title: '总重（吨）', dataIndex: 'totalWeight', key: 'totalWeight', width: 100 },
  { title: '超重量（吨）', dataIndex: 'overWeight', key: 'overWeight', width: 110 },
  { title: '超重率（%）', dataIndex: 'overRate', key: 'overRate', width: 110 },
  { title: '速度（km/h）', dataIndex: 'speed', key: 'speed', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '处置状态', dataIndex: 'disposalStatus', key: 'disposalStatus', width: 100 },
  { title: '处置内容', dataIndex: 'disposalContent', key: 'disposalContent', width: 160 },
  { title: '处置完成时间', dataIndex: 'disposalTime', key: 'disposalTime', width: 160 },
  { title: '处置人', dataIndex: 'disposalHandler', key: 'disposalHandler', width: 100 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
]

const today = dayjs().format('YYYY-MM-DD')

// 抓拍示例图片
const IMG = {
  plate: 'https://picsum.photos/seed/plate1/500/300',
  front: 'https://picsum.photos/seed/front1/500/300',
  side: 'https://picsum.photos/seed/side1/500/300',
  rear: 'https://picsum.photos/seed/rear1/500/300',
}

const data = ref<DataRow[]>([
  { id: 1, city: '杭州市萧山区', facilityName: '钱塘江大桥', plateNo: '浙A·12345', station: '钱塘江大桥称重站', passTime: `${today} 08:32:15`, totalWeight: '52.5', overWeight: '2.5', overRate: '5.0', speed: '65', status: '超重', vehicleColor: '蓝色', owner: '张建国', contact: '138****5521', vehicleType: '货车', axleCount: '6', length: '12000', width: '2500', height: '3800', address: '浙江省杭州市萧山区市心南路88号', alertStartTime: `${today} 08:32:15`, alertEndTime: `${today} 09:00:00`, alertLevel: '一级报警', disposalStatus: '已处置', disposalContent: '已通知车主整改', disposalTime: `${today} 09:00`, disposalHandler: '张三', platePhoto: IMG.plate, frontPhoto: IMG.front, sidePhoto: IMG.side, rearPhoto: IMG.rear },
  { id: 2, city: '宁波市鄞州区', facilityName: '甬江大桥', plateNo: '浙B·67890', station: '甬江大桥称重站', passTime: `${today} 09:15:40`, totalWeight: '61.8', overWeight: '11.8', overRate: '23.6', speed: '58', status: '超重', vehicleColor: '红色', owner: '王建军', contact: '137****4456', vehicleType: '货车', axleCount: '8', length: '16000', width: '2600', height: '4000', address: '浙江省宁波市鄞州区中山东路120号', alertStartTime: `${today} 09:15:40`, alertEndTime: '', alertLevel: '一级报警', disposalStatus: '待处置', disposalContent: '/', disposalTime: '/', disposalHandler: '/', platePhoto: IMG.plate, frontPhoto: IMG.front, sidePhoto: IMG.side, rearPhoto: IMG.rear },
  { id: 3, city: '温州市鹿城区', facilityName: '瓯江大桥', plateNo: '浙C·33211', station: '瓯江大桥称重站', passTime: `${today} 10:05:22`, totalWeight: '48.5', overWeight: '8.5', overRate: '21.3', speed: '55', status: '超重', vehicleColor: '黄色', owner: '陈志远', contact: '135****2290', vehicleType: '货车', axleCount: '5', length: '10500', width: '2500', height: '3600', address: '浙江省温州市鹿城区解放南路188号', alertStartTime: `${today} 10:05:22`, alertEndTime: `${today} 10:30:00`, alertLevel: '二级报警', disposalStatus: '已处置', disposalContent: '已记录并放行', disposalTime: `${today} 11:00`, disposalHandler: '李四', platePhoto: IMG.plate, frontPhoto: IMG.front, sidePhoto: IMG.side, rearPhoto: '' },
  { id: 4, city: '湖州市吴兴区', facilityName: '苕溪桥', plateNo: '浙E·55678', station: '苕溪桥称重站', passTime: `${today} 11:42:08`, totalWeight: '58.2', overWeight: '8.2', overRate: '16.4', speed: '52', status: '超重', vehicleColor: '黑色', owner: '刘德华', contact: '133****6678', vehicleType: '货车', axleCount: '6', length: '13000', width: '2550', height: '3900', address: '浙江省湖州市吴兴区红旗路200号', alertStartTime: `${today} 11:42:08`, alertEndTime: '', alertLevel: '二级报警', disposalStatus: '待处置', disposalContent: '/', disposalTime: '/', disposalHandler: '/', platePhoto: '', frontPhoto: '', sidePhoto: '', rearPhoto: '' },
  { id: 5, city: '绍兴市越城区', facilityName: '稽山桥', plateNo: '浙D·88901', station: '稽山桥称重站', passTime: `${today} 13:28:55`, totalWeight: '45.0', overWeight: '5.0', overRate: '12.5', speed: '60', status: '超重', vehicleColor: '白色', owner: '赵国强', contact: '136****7712', vehicleType: '货车', axleCount: '4', length: '9000', width: '2400', height: '3200', address: '浙江省绍兴市越城区胜利西路88号', alertStartTime: `${today} 13:28:55`, alertEndTime: `${today} 14:00:00`, alertLevel: '三级报警', disposalStatus: '已处置', disposalContent: '已通知整改', disposalTime: `${today} 14:30`, disposalHandler: '王芳', platePhoto: IMG.plate, frontPhoto: IMG.front, sidePhoto: IMG.side, rearPhoto: IMG.rear },
])

const filters = ref({
  regionValue: undefined as string[] | undefined,
  facilityName: '',
  plateNo: '',
  handleStatus: undefined as string | undefined,
})

function resetFilters() {
  filters.value = { regionValue: undefined, facilityName: '', plateNo: '', handleStatus: undefined }
}

function handleSearch() {}

const filteredData = computed(() => {
  return data.value.filter(row => {
    const rv = filters.value.regionValue
    if (rv && rv[0] && !row.city.startsWith(rv[0])) return false
    if (rv && rv[1] && !row.city.includes(rv[1])) return false
    if (filters.value.facilityName && !row.facilityName.includes(filters.value.facilityName)) return false
    if (filters.value.plateNo && !row.plateNo.includes(filters.value.plateNo)) return false
    if (filters.value.handleStatus && row.disposalStatus !== filters.value.handleStatus) return false
    return true
  })
})

const viewVisible = ref(false)
const viewRecord = ref<DataRow>({} as DataRow)
const previewVisible = ref(false)
const previewUrl = ref('')
const previewTitle = ref('')


const photoList = computed(() => [
  { label: '车牌', url: viewRecord.value.platePhoto },
  { label: '前抓拍', url: viewRecord.value.frontPhoto },
  { label: '侧抓拍', url: viewRecord.value.sidePhoto },
  { label: '尾抓拍', url: viewRecord.value.rearPhoto },
])

function previewPhoto(url: string) {
  previewUrl.value = url
  previewTitle.value = '照片预览'
  previewVisible.value = true
}

function viewRecordFn(record: DataRow) {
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

.photo-section {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
  .photo-title {
    font-size: 15px;
    font-weight: 500;
    color: rgba(0, 0, 0, 0.85);
    margin-bottom: 14px;
  }
  .photo-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
  }
  .photo-item {
    text-align: center;
  }
  .photo-wrapper {
    width: 100%;
    height: 120px;
    border-radius: 6px;
    overflow: hidden;
    border: 1px solid #e8e8e8;
    background: #f5f5f5;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .photo-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    cursor: pointer;
    transition: opacity 0.2s;
    &:hover { opacity: 0.8; }
  }
  .photo-empty {
    color: #bbb;
    font-size: 13px;
  }
  .photo-label {
    margin-top: 6px;
    font-size: 13px;
    color: #1a3a6d;
    font-weight: 500;
    background: #e8f0fe;
    border-radius: 4px;
    padding: 2px 0;
  }
}
</style>
