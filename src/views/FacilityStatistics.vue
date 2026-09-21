<template>
  <div class="facility-statistics-page">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-wrapper">
      <a-breadcrumb>
        <a-breadcrumb-item>
          <HomeOutlined />
          <span>档案管理</span>
        </a-breadcrumb-item>
        <a-breadcrumb-item>设施统计</a-breadcrumb-item>
      </a-breadcrumb>
    </div>

    <!-- 标题区域 -->
    <div class="page-header">
      <h2 class="page-title">道桥隧设施-全省统计</h2>
      <div class="update-time">更新时间：{{ updateTime }}</div>
      <div class="header-actions">
        <a-button type="primary" @click="handleImport">导入</a-button>
        <a-button type="primary" @click="handleExport">导出</a-button>
      </div>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-section">
      <a-form layout="inline">
        <a-form-item label="开始日期">
          <a-date-picker v-model:value="dateRange[0]" style="width: 150px" />
        </a-form-item>
        <span style="margin: 0 8px">—</span>
        <a-form-item label="结束日期">
          <a-date-picker v-model:value="dateRange[1]" style="width: 150px" />
        </a-form-item>
      </a-form>
    </div>

    <!-- 统计表格 -->
    <div class="table-container">
      <a-table
        :columns="columns"
        :data-source="tableData"
        :pagination="false"
        bordered
        size="middle"
        rowKey="id"
        :expandable="{
          expandedRowKeys,
          onExpand: handleExpand,
        }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'region'">
            <span :class="{ 'province-row': record.level === 'province', 'city-row': record.level === 'city' }">
              {{ record.region }}
            </span>
          </template>
        </template>
      </a-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { HomeOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'

// 更新时间
const updateTime = computed(() => {
  return dayjs().format('YYYY-MM-DD HH:mm:ss')
})

// 日期范围
const dateRange = ref<[any, any]>([null, null])

// 展开的行
const expandedRowKeys = ref<string[]>([])

// 表格列定义（支持多级表头）
const columns = [
  {
    title: '地区',
    dataIndex: 'region',
    key: 'region',
    width: 180,
    fixed: 'left' as const,
  },
  {
    title: '道路统计',
    children: [
      { title: '总数', dataIndex: 'roadTotal', key: 'roadTotal', width: 100 },
      { title: '已发布数', dataIndex: 'roadPublished', key: 'roadPublished', width: 120 },
      { title: '总发布率', dataIndex: 'roadRate', key: 'roadRate', width: 100 },
      { title: '总里程(km)', dataIndex: 'roadMileage', key: 'roadMileage', width: 120 },
      { title: '已发布里程(km)', dataIndex: 'roadPublishedMileage', key: 'roadPublishedMileage', width: 140 },
      { title: '里程发布率', dataIndex: 'roadMileageRate', key: 'roadMileageRate', width: 120 },
    ],
  },
  {
    title: '桥梁统计',
    children: [
      { title: '总数', dataIndex: 'bridgeTotal', key: 'bridgeTotal', width: 100 },
      { title: '已发布数', dataIndex: 'bridgePublished', key: 'bridgePublished', width: 120 },
      { title: '总发布率', dataIndex: 'bridgeRate', key: 'bridgeRate', width: 100 },
      { title: '人行天桥数', dataIndex: 'pedestrianBridgeTotal', key: 'pedestrianBridgeTotal', width: 130 },
      { title: '已发布人行天桥数', dataIndex: 'pedestrianBridgePublished', key: 'pedestrianBridgePublished', width: 150 },
      { title: '人行天桥发布率', dataIndex: 'pedestrianBridgeRate', key: 'pedestrianBridgeRate', width: 140 },
    ],
  },
  {
    title: '隧道统计',
    children: [
      { title: '总数', dataIndex: 'tunnelTotal', key: 'tunnelTotal', width: 100 },
      { title: '已发布数', dataIndex: 'tunnelPublished', key: 'tunnelPublished', width: 120 },
      { title: '总发布率', dataIndex: 'tunnelRate', key: 'tunnelRate', width: 100 },
      { title: '人行地道数', dataIndex: 'pedestrianTunnelTotal', key: 'pedestrianTunnelTotal', width: 130 },
      { title: '已发布人行地道数', dataIndex: 'pedestrianTunnelPublished', key: 'pedestrianTunnelPublished', width: 150 },
      { title: '人行地道发布率', dataIndex: 'pedestrianTunnelRate', key: 'pedestrianTunnelRate', width: 140 },
      { title: '下穿地道数', dataIndex: 'underpassTunnelTotal', key: 'underpassTunnelTotal', width: 130 },
      { title: '已发布下穿地道数', dataIndex: 'underpassTunnelPublished', key: 'underpassTunnelPublished', width: 150 },
      { title: '下穿地道发布率', dataIndex: 'underpassTunnelRate', key: 'underpassTunnelRate', width: 140 },
    ],
  },
]

// 模拟数据 - 浙江省及各地市、区县
interface RegionData {
  id: string
  region: string
  level: 'province' | 'city' | 'district'
  // 道路统计
  roadTotal: number
  roadPublished: number
  roadMileage: number
  roadPublishedMileage: number
  roadMileageRate: string
  roadRate: string
  // 桥梁统计
  bridgeTotal: number
  bridgePublished: number
  pedestrianBridgeTotal: number
  pedestrianBridgePublished: number
  pedestrianBridgeRate: string
  bridgeRate: string
  // 隧道统计
  tunnelTotal: number
  tunnelPublished: number
  pedestrianTunnelTotal: number
  underpassTunnelTotal: number
  pedestrianTunnelPublished: number
  underpassTunnelPublished: number
  pedestrianTunnelRate: string
  underpassTunnelRate: string
  tunnelRate: string
  children?: RegionData[]
}

// 生成随机统计数据
const generateStats = () => {
  // 道路统计
  const roadTotal = Math.floor(Math.random() * 500) + 100
  const roadPublished = Math.floor(roadTotal * (Math.random() * 0.3 + 0.7))
  const roadRate = ((roadPublished / roadTotal) * 100).toFixed(2) + '%'
  
  const roadMileage = Math.floor(Math.random() * 1000) + 200
  const roadPublishedMileage = Math.floor(roadMileage * (Math.random() * 0.3 + 0.7))
  const roadMileageRate = ((roadPublishedMileage / roadMileage) * 100).toFixed(2) + '%'

  // 桥梁统计
  const bridgeTotal = Math.floor(Math.random() * 300) + 50
  const bridgePublished = Math.floor(bridgeTotal * (Math.random() * 0.3 + 0.7))
  const bridgeRate = ((bridgePublished / bridgeTotal) * 100).toFixed(2) + '%'
  
  const pedestrianBridgeTotal = Math.floor(Math.random() * 50) + 10
  const pedestrianBridgePublished = Math.floor(pedestrianBridgeTotal * (Math.random() * 0.3 + 0.7))
  const pedestrianBridgeRate = ((pedestrianBridgePublished / pedestrianBridgeTotal) * 100).toFixed(2) + '%'

  // 隧道统计
  const tunnelTotal = Math.floor(Math.random() * 100) + 20
  const tunnelPublished = Math.floor(tunnelTotal * (Math.random() * 0.3 + 0.7))
  const tunnelRate = ((tunnelPublished / tunnelTotal) * 100).toFixed(2) + '%'
  
  const pedestrianTunnelTotal = Math.floor(Math.random() * 30) + 5
  const underpassTunnelTotal = Math.floor(Math.random() * 40) + 8
  const pedestrianTunnelPublished = Math.floor(pedestrianTunnelTotal * (Math.random() * 0.3 + 0.7))
  const underpassTunnelPublished = Math.floor(underpassTunnelTotal * (Math.random() * 0.3 + 0.7))
  const pedestrianTunnelRate = ((pedestrianTunnelPublished / pedestrianTunnelTotal) * 100).toFixed(2) + '%'
  const underpassTunnelRate = ((underpassTunnelPublished / underpassTunnelTotal) * 100).toFixed(2) + '%'

  return {
    roadTotal,
    roadPublished,
    roadMileage,
    roadPublishedMileage,
    roadMileageRate,
    roadRate,
    bridgeTotal,
    bridgePublished,
    pedestrianBridgeTotal,
    pedestrianBridgePublished,
    pedestrianBridgeRate,
    bridgeRate,
    tunnelTotal,
    tunnelPublished,
    pedestrianTunnelTotal,
    underpassTunnelTotal,
    pedestrianTunnelPublished,
    underpassTunnelPublished,
    pedestrianTunnelRate,
    underpassTunnelRate,
    tunnelRate,
  }
}

// 构造层级数据
const tableData = ref<RegionData[]>([
  {
    id: 'province',
    region: '全省(合计)',
    level: 'province',
    ...generateStats(),
    children: [
      {
        id: 'hangzhou',
        region: '杭州市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'hz-shangcheng', region: '上城区', level: 'district', ...generateStats() },
          { id: 'hz-gongshu', region: '拱墅区', level: 'district', ...generateStats() },
          { id: 'hz-xihu', region: '西湖区', level: 'district', ...generateStats() },
          { id: 'hz-xiaoshan', region: '萧山区', level: 'district', ...generateStats() },
          { id: 'hz-fuyang', region: '富阳区', level: 'district', ...generateStats() },
          { id: 'hz-linan', region: '临安区', level: 'district', ...generateStats() },
          { id: 'hz-linping', region: '临平区', level: 'district', ...generateStats() },
          { id: 'hz-tonglu', region: '桐庐县', level: 'district', ...generateStats() },
          { id: 'hz-chunan', region: '淳安县', level: 'district', ...generateStats() },
          { id: 'hz-jiande', region: '建德市', level: 'district', ...generateStats() },
        ],
      },
      {
        id: 'ningbo',
        region: '宁波市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'nb-haishu', region: '海曙区', level: 'district', ...generateStats() },
          { id: 'nb-jiangbei', region: '江北区', level: 'district', ...generateStats() },
          { id: 'nb-beilun', region: '北仑区', level: 'district', ...generateStats() },
          { id: 'nb-zhenhai', region: '镇海区', level: 'district', ...generateStats() },
          { id: 'nb-yinzhou', region: '鄞州区', level: 'district', ...generateStats() },
          { id: 'nb-fenghua', region: '奉化区', level: 'district', ...generateStats() },
          { id: 'nb-yuyao', region: '余姚市', level: 'district', ...generateStats() },
          { id: 'nb-cixi', region: '慈溪市', level: 'district', ...generateStats() },
          { id: 'nb-ninghai', region: '宁海县', level: 'district', ...generateStats() },
          { id: 'nb-xiangshan', region: '象山县', level: 'district', ...generateStats() },
        ],
      },
      {
        id: 'wenzhou',
        region: '温州市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'wz-lucheng', region: '鹿城区', level: 'district', ...generateStats() },
          { id: 'wz-longwan', region: '龙湾区', level: 'district', ...generateStats() },
          { id: 'wz-ouhai', region: '瓯海区', level: 'district', ...generateStats() },
          { id: 'wz-dongtou', region: '洞头区', level: 'district', ...generateStats() },
          { id: 'wz-yongjia', region: '永嘉县', level: 'district', ...generateStats() },
          { id: 'wz-pingyang', region: '平阳县', level: 'district', ...generateStats() },
          { id: 'wz-cangnan', region: '苍南县', level: 'district', ...generateStats() },
          { id: 'wz-wencheng', region: '文成县', level: 'district', ...generateStats() },
          { id: 'wz-taishun', region: '泰顺县', level: 'district', ...generateStats() },
          { id: 'wz-ruian', region: '瑞安市', level: 'district', ...generateStats() },
          { id: 'wz-leqing', region: '乐清市', level: 'district', ...generateStats() },
          { id: 'wz-longgang', region: '龙港市', level: 'district', ...generateStats() },
        ],
      },
      {
        id: 'jiaxing',
        region: '嘉兴市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'jx-nanhu', region: '南湖区', level: 'district', ...generateStats() },
          { id: 'jx-xiuzhou', region: '秀洲区', level: 'district', ...generateStats() },
          { id: 'jx-jiasan', region: '嘉善县', level: 'district', ...generateStats() },
          { id: 'jx-pinghu', region: '平湖市', level: 'district', ...generateStats() },
          { id: 'jx-haining', region: '海宁市', level: 'district', ...generateStats() },
          { id: 'jx-haiyan', region: '海盐县', level: 'district', ...generateStats() },
          { id: 'jx-tongxiang', region: '桐乡市', level: 'district', ...generateStats() },
        ],
      },
      {
        id: 'huzhou',
        region: '湖州市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'hz-wuxing', region: '吴兴区', level: 'district', ...generateStats() },
          { id: 'hz-nanxun', region: '南浔区', level: 'district', ...generateStats() },
          { id: 'hz-deqing', region: '德清县', level: 'district', ...generateStats() },
          { id: 'hz-changxing', region: '长兴县', level: 'district', ...generateStats() },
          { id: 'hz-anji', region: '安吉县', level: 'district', ...generateStats() },
        ],
      },
      {
        id: 'shaoxing',
        region: '绍兴市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'sx-yuecheng', region: '越城区', level: 'district', ...generateStats() },
          { id: 'sx-keqiao', region: '柯桥区', level: 'district', ...generateStats() },
          { id: 'sx-shangyu', region: '上虞区', level: 'district', ...generateStats() },
          { id: 'sx-xinchang', region: '新昌县', level: 'district', ...generateStats() },
          { id: 'sx-zhuji', region: '诸暨市', level: 'district', ...generateStats() },
          { id: 'sx-shengzhou', region: '州市', level: 'district', ...generateStats() },
        ],
      },
      {
        id: 'jinhua',
        region: '金华市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'jh-wucheng', region: '婺城区', level: 'district', ...generateStats() },
          { id: 'jh-jindong', region: '金东区', level: 'district', ...generateStats() },
          { id: 'jh-wuyi', region: '武义县', level: 'district', ...generateStats() },
          { id: 'jh-pujiang', region: '浦江县', level: 'district', ...generateStats() },
          { id: 'jh-panan', region: '磐安县', level: 'district', ...generateStats() },
          { id: 'jh-lanxi', region: '兰溪市', level: 'district', ...generateStats() },
          { id: 'jh-yiwu', region: '义乌市', level: 'district', ...generateStats() },
          { id: 'jh-dongyang', region: '东阳市', level: 'district', ...generateStats() },
          { id: 'jh-yongkang', region: '永康市', level: 'district', ...generateStats() },
        ],
      },
      {
        id: 'quzhou',
        region: '衢州市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'qz-kocheng', region: '柯城区', level: 'district', ...generateStats() },
          { id: 'qz-qujiang', region: '衢江区', level: 'district', ...generateStats() },
          { id: 'qz-changshan', region: '常山县', level: 'district', ...generateStats() },
          { id: 'qz-kaihua', region: '开化县', level: 'district', ...generateStats() },
          { id: 'qz-longyou', region: '龙游县', level: 'district', ...generateStats() },
          { id: 'qz-jiangshan', region: '江山市', level: 'district', ...generateStats() },
        ],
      },
      {
        id: 'zhoushan',
        region: '舟山市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'zs-dinghai', region: '定海区', level: 'district', ...generateStats() },
          { id: 'zs-putuo', region: '普陀区', level: 'district', ...generateStats() },
          { id: 'zs-daishan', region: '岱山县', level: 'district', ...generateStats() },
          { id: 'zs-shengsi', region: '嵊泗县', level: 'district', ...generateStats() },
        ],
      },
      {
        id: 'taizhou',
        region: '台州市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'tz-jiaojiang', region: '椒江区', level: 'district', ...generateStats() },
          { id: 'tz-huangyan', region: '黄岩区', level: 'district', ...generateStats() },
          { id: 'tz-luqiao', region: '路桥区', level: 'district', ...generateStats() },
          { id: 'tz-yuhuan', region: '玉环市', level: 'district', ...generateStats() },
          { id: 'tz-sanmen', region: '三门县', level: 'district', ...generateStats() },
          { id: 'tz-tiantai', region: '天台县', level: 'district', ...generateStats() },
          { id: 'tz-xianju', region: '仙居县', level: 'district', ...generateStats() },
          { id: 'tz-wenling', region: '温岭市', level: 'district', ...generateStats() },
          { id: 'tz-linhai', region: '临海市', level: 'district', ...generateStats() },
        ],
      },
      {
        id: 'lishui',
        region: '丽水市',
        level: 'city',
        ...generateStats(),
        children: [
          { id: 'ls-liandu', region: '莲都区', level: 'district', ...generateStats() },
          { id: 'ls-qingtian', region: '青田县', level: 'district', ...generateStats() },
          { id: 'ls-jinyun', region: '缙云县', level: 'district', ...generateStats() },
          { id: 'ls-suichang', region: '遂昌县', level: 'district', ...generateStats() },
          { id: 'ls-songyang', region: '松阳县', level: 'district', ...generateStats() },
          { id: 'ls-yunhe', region: '云和县', level: 'district', ...generateStats() },
          { id: 'ls-qingyuan', region: '庆元县', level: 'district', ...generateStats() },
          { id: 'ls-jingning', region: '景宁畲族自治县', level: 'district', ...generateStats() },
          { id: 'ls-longquan', region: '龙泉市', level: 'district', ...generateStats() },
        ],
      },
    ],
  },
])

// 处理展开/折叠
const handleExpand = (expanded: boolean, record: RegionData) => {
  if (expanded) {
    expandedRowKeys.value.push(record.id)
  } else {
    expandedRowKeys.value = expandedRowKeys.value.filter((key) => key !== record.id)
  }
}

// 导入功能
const handleImport = () => {
  console.log('导入数据')
  // TODO: 实现导入逻辑
}

// 导出功能
const handleExport = () => {
  console.log('导出数据')
  // TODO: 实现导出逻辑
}
</script>

<style scoped lang="scss">
.facility-statistics-page {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 64px);

  .breadcrumb-wrapper {
    margin-bottom: 16px;
  }

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
    padding: 20px;
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

    .page-title {
      font-size: 24px;
      font-weight: 600;
      color: #1d2129;
      margin: 0;
    }

    .update-time {
      font-size: 14px;
      color: #86909c;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }
  }

  .filter-section {
    margin-bottom: 16px;
    padding: 16px;
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .table-container {
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    padding: 16px;

    :deep(.ant-table) {
      .ant-table-thead > tr > th {
        background: #f7f8fa;
        font-weight: 600;
        color: #1d2129;
        text-align: center;
      }

      // 第一行分组标题样式
      .ant-table-thead > tr:first-child > th {
        background: #f7f8fa;
        font-size: 15px;
        font-weight: 700;
      }

      .ant-table-tbody > tr > td {
        padding: 12px 16px;
        text-align: center;
      }

      // 省级行样式
      .province-row {
        font-weight: 600;
        color: #165dff;
      }

      // 市级行样式
      .city-row {
        font-weight: 500;
        color: #1d2129;
      }
    }
  }
}
</style>
