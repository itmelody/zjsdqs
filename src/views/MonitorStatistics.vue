<template>
  <div class="monitor-statistics-page">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-wrapper">
      <a-breadcrumb>
        <a-breadcrumb-item>
          <HomeOutlined />
          <span>物联监管</span>
        </a-breadcrumb-item>
        <a-breadcrumb-item>监测统计</a-breadcrumb-item>
      </a-breadcrumb>
    </div>

    <!-- 标题区域 -->
    <div class="page-header">
      <h2 class="page-title">监测统计</h2>
      <div class="update-time">更新时间：{{ updateTime }}</div>
      <div class="header-actions">
        <a-range-picker
          v-model:value="dateRange"
          :presets="datePresets"
          @change="handleDateChange"
          style="margin-right: 12px"
        />
        <a-button type="primary" @click="handleImport">导入</a-button>
        <a-button type="primary" @click="handleExport">导出</a-button>
      </div>
    </div>

    <!-- 页签切换 -->
    <div class="tabs-container">
      <a-tabs v-model:activeKey="activeTab" @change="handleTabChange">
        <a-tab-pane key="road" tab="道路" />
        <a-tab-pane key="bridge" tab="桥梁" />
        <a-tab-pane key="tunnel" tab="隧道" />
      </a-tabs>
    </div>

    <!-- 统计表格 -->
    <div class="table-container">
      <a-table
        :columns="currentColumns"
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
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'

// 日期范围
const dateRange = ref<[Dayjs, Dayjs] | null>(null)

// 日期快捷选项
const datePresets = [
  {
    label: '最近7天',
    value: () => [dayjs().subtract(7, 'day'), dayjs()],
  },
  {
    label: '最近30天',
    value: () => [dayjs().subtract(30, 'day'), dayjs()],
  },
  {
    label: '本月',
    value: () => [dayjs().startOf('month'), dayjs().endOf('day')],
  },
  {
    label: '上月',
    value: () => [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')],
  },
]

// 更新时间
const updateTime = computed(() => {
  return dayjs().format('YYYY-MM-DD HH:mm:ss')
})

// 当前页签
const activeTab = ref<string>('road')

// 展开的行
const expandedRowKeys = ref<string[]>([])

// 道路统计列定义
const roadColumns = [
  {
    title: '地区',
    dataIndex: 'region',
    key: 'region',
    width: 180,
    fixed: 'left' as const,
  },
  {
    title: '监测道路统计',
    children: [
      { title: '已监测道路数', dataIndex: 'monitoredCount', key: 'monitoredCount', width: 140 },
      { title: '已对接道路数', dataIndex: 'connectedCount', key: 'connectedCount', width: 140 },
      { title: '对接率', dataIndex: 'connectedRate', key: 'connectedRate', width: 120 },
    ],
  },
  {
    title: '监测设备统计',
    children: [
      { title: '已接入设备总数', dataIndex: 'deviceTotal', key: 'deviceTotal', width: 120 },
      { title: '在线设备数', dataIndex: 'deviceOnline', key: 'deviceOnline', width: 120 },
      { title: '离线设备数', dataIndex: 'deviceOffline', key: 'deviceOffline', width: 120 },
      { title: '设备在线率', dataIndex: 'deviceOnlineRate', key: 'deviceOnlineRate', width: 120 },
    ],
  },
  {
    title: '监测数据统计分类',
    children: [
      { title: '推送数据(条)', dataIndex: 'monthDataCount', key: 'monthDataCount', width: 150 },
      { title: '报警次数', dataIndex: 'monthAlertCount', key: 'monthAlertCount', width: 120 },
      { title: '已处置次数', dataIndex: 'alertProcessed', key: 'alertProcessed', width: 130 },
      { title: '报警处置率', dataIndex: 'alertProcessRate', key: 'alertProcessRate', width: 120 },
    ],
  },
]

// 桥梁统计列定义
const bridgeColumns = [
  {
    title: '地区',
    dataIndex: 'region',
    key: 'region',
    width: 180,
    fixed: 'left' as const,
  },
  {
    title: '监测桥梁统计',
    children: [
      { title: '已监测桥梁数', dataIndex: 'monitoredCount', key: 'monitoredCount', width: 140 },
      { title: '已对接桥梁数', dataIndex: 'connectedCount', key: 'connectedCount', width: 140 },
      { title: '对接率', dataIndex: 'connectedRate', key: 'connectedRate', width: 120 },
    ],
  },
  {
    title: '监测设备统计',
    children: [
      { title: '已接入设备总数', dataIndex: 'deviceTotal', key: 'deviceTotal', width: 120 },
      { title: '在线设备数', dataIndex: 'deviceOnline', key: 'deviceOnline', width: 120 },
      { title: '离线设备数', dataIndex: 'deviceOffline', key: 'deviceOffline', width: 120 },
      { title: '设备在线率', dataIndex: 'deviceOnlineRate', key: 'deviceOnlineRate', width: 120 },
    ],
  },
  {
    title: '监测数据统计分类',
    children: [
      { title: '推送数据(条)', dataIndex: 'monthDataCount', key: 'monthDataCount', width: 150 },
      { title: '报警次数', dataIndex: 'monthAlertCount', key: 'monthAlertCount', width: 120 },
      { title: '已处置次数', dataIndex: 'alertProcessed', key: 'alertProcessed', width: 130 },
      { title: '报警处置率', dataIndex: 'alertProcessRate', key: 'alertProcessRate', width: 120 },
    ],
  },
]

// 隧道统计列定义
const tunnelColumns = [
  {
    title: '地区',
    dataIndex: 'region',
    key: 'region',
    width: 180,
    fixed: 'left' as const,
  },
  {
    title: '监测隧道统计',
    children: [
      { title: '已监测隧道数', dataIndex: 'monitoredCount', key: 'monitoredCount', width: 140 },
      { title: '已对接隧道数', dataIndex: 'connectedCount', key: 'connectedCount', width: 140 },
      { title: '对接率', dataIndex: 'connectedRate', key: 'connectedRate', width: 120 },
    ],
  },
  {
    title: '监测设备统计',
    children: [
      { title: '已接入设备总数', dataIndex: 'deviceTotal', key: 'deviceTotal', width: 120 },
      { title: '在线设备数', dataIndex: 'deviceOnline', key: 'deviceOnline', width: 120 },
      { title: '离线设备数', dataIndex: 'deviceOffline', key: 'deviceOffline', width: 120 },
      { title: '设备在线率', dataIndex: 'deviceOnlineRate', key: 'deviceOnlineRate', width: 120 },
    ],
  },
  {
    title: '监测数据统计分类',
    children: [
      { title: '推送数据(条)', dataIndex: 'monthDataCount', key: 'monthDataCount', width: 150 },
      { title: '报警次数', dataIndex: 'monthAlertCount', key: 'monthAlertCount', width: 120 },
      { title: '已处置次数', dataIndex: 'alertProcessed', key: 'alertProcessed', width: 130 },
      { title: '报警处置率', dataIndex: 'alertProcessRate', key: 'alertProcessRate', width: 120 },
    ],
  },
]

// 根据页签获取当前列定义
const currentColumns = computed(() => {
  if (activeTab.value === 'road') return roadColumns
  if (activeTab.value === 'bridge') return bridgeColumns
  return tunnelColumns
})

// 模拟数据接口
interface RegionData {
  id: string
  region: string
  level: 'province' | 'city' | 'district'
  // 监测设施统计
  monitoredCount: number
  connectedCount: number
  connectedRate: string
  // 监测设备统计
  deviceTotal: number
  deviceOnline: number
  deviceOffline: number
  deviceOnlineRate: string
  // 监测数据
  monthDataCount: number
  // 监测报警
  monthAlertCount: number
  alertProcessed: number
  alertProcessRate: string
  children?: RegionData[]
}

// 生成随机统计数据
const generateStats = () => {
  const deviceTotal = Math.floor(Math.random() * 2000) + 500
  const deviceOnline = Math.floor(deviceTotal * (Math.random() * 0.15 + 0.85))
  const deviceOffline = deviceTotal - deviceOnline
  const deviceOnlineRate = ((deviceOnline / deviceTotal) * 100).toFixed(2) + '%'

  const monitoredCount = Math.floor(Math.random() * 400) + 100
  const connectedCount = Math.floor(monitoredCount * (Math.random() * 0.25 + 0.75))
  const connectedRate = ((connectedCount / monitoredCount) * 100).toFixed(2) + '%'

  const monthDataCount = Math.floor(Math.random() * 1500000) + 300000

  const monthAlertCount = Math.floor(Math.random() * 500) + 100
  const alertProcessed = Math.floor(monthAlertCount * (Math.random() * 0.2 + 0.75))
  const alertProcessRate = ((alertProcessed / monthAlertCount) * 100).toFixed(2) + '%'

  return {
    monitoredCount,
    connectedCount,
    connectedRate,
    deviceTotal,
    deviceOnline,
    deviceOffline,
    deviceOnlineRate,
    monthDataCount,
    monthAlertCount,
    alertProcessed,
    alertProcessRate,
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
          { id: 'sx-shengzhou', region: '嵊州市', level: 'district', ...generateStats() },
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

// 页签切换
const handleTabChange = () => {
  expandedRowKeys.value = []
}

// 日期范围变化
const handleDateChange = (dates: any) => {
  if (dates && dates.length === 2) {
    console.log('选择的时间范围:', dates[0]?.format('YYYY-MM-DD'), '至', dates[1]?.format('YYYY-MM-DD'))
    // TODO: 根据时间范围重新加载数据
    // 这里可以调用API获取指定时间范围的数据
  } else {
    console.log('清空时间范围')
    // TODO: 重新加载默认数据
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
.monitor-statistics-page {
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
      align-items: center;
    }
  }

  .tabs-container {
    margin-bottom: 16px;
    padding: 12px 16px 0;
    background: #fff;
    border-radius: 4px 4px 0 0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .table-container {
    background: #fff;
    border-radius: 0 0 4px 4px;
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
