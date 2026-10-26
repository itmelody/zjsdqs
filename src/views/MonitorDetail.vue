<template>
  <div class="monitor-detail-page">
    <!-- 顶部导航栏 -->
    <div class="page-header">
      <div class="header-left">
        <a-button type="link" @click="goBack">
          <template #icon><ArrowLeftOutlined /></template>
          返回驾驶舱
        </a-button>
        <h2 class="page-title">物联监管详情</h2>
      </div>
    </div>

    <!-- 主要内容区 -->
    <div class="page-content">
     <div class="panel-row">
      <!-- 左侧：设备列表 + 超限报警统计 -->
      <div class="panel monitor-left">
        <div class="dark-card monitor-device-card">
          <div class="card-title-row">
            <div class="card-title">设备列表</div>
          </div>
          <div class="device-list">
            <table class="dark-table">
              <thead>
                <tr>
                  <th style="width:36px">序号</th>
                  <th>归属地区</th>
                  <th>设施名称</th>
                  <th>结构安全设备数（台）</th>
                  <th>称重设备数（台）</th>
                  <th>防撞设备数（台）</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="d in monitorDevices" :key="d.key">
                  <td>{{ d.key }}</td>
                  <td>{{ d.district }}</td>
                  <td>{{ d.name }}</td>
                  <td>{{ d.structureSafeCount }}</td>
                  <td>{{ d.overweightCount }}</td>
                  <td>{{ d.collisionAvoidanceCount }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="device-footer">
            <span>共 <b>9099</b> 条数据</span>
            <a class="link-btn" @click="showDeviceDetailModal = true">查看设备详情 &gt;</a>
          </div>
        </div>
        <div class="dark-card alarm-stats-card">
          <div class="card-title-row">
            <div class="card-title">结构安全报警统计</div>
          </div>
          <div class="alarm-cards">
            <div class="alarm-card">
              <div class="alarm-label">报警总数</div>
              <div class="alarm-value blue">65</div>
            </div>
            <div class="alarm-card">
              <div class="alarm-label">处置总数</div>
              <div class="alarm-value cyan">57</div>
            </div>
            <div class="alarm-card">
              <div class="alarm-label">处置率</div>
              <div class="alarm-value green">87.7%</div>
            </div>
          </div>
          <div class="alarm-chart-legend">
            <span class="legend-dot red"></span>一级报警
            <span class="legend-dot orange"></span>二级报警
            <span class="legend-dot green"></span>三级报警
          </div>
          <div class="chart-section-title">近七天报警数据</div>
          <div ref="alarmTrendChartRef" class="alarm-trend-chart"></div>
          <div class="alarm-footer">
            <a class="link-btn" @click="showAlarmDetailModal = true">结构安全报警详情 &gt;</a>
          </div>
        </div>
      </div>

      <!-- 中部：地图 -->
      <div class="panel monitor-center">
        <div class="dark-card monitor-map-card">
          <div class="monitor-map-toolbar">
            <!-- 道路/桥梁/隧道 切换页签 -->
            <div class="structure-type-tabs">
              <span class="structure-tab disabled">道路</span>
              <span class="structure-tab active">桥梁</span>
              <span class="structure-tab disabled">隧道</span>
            </div>
            <!-- 标准地图/卫星地图切换 + 浙江省选择器 -->
            <div class="map-controls-row">
              <div class="map-type-toggle" @click="toggleMapType">
                <span :class="{ active: mapStyle === 'standard' }">标准地图</span>
                <span :class="{ active: mapStyle === 'satellite' }">卫星地图</span>
              </div>
              <div class="map-selector" @click="showMonitorCityDropdown = !showMonitorCityDropdown">
                <span class="selector-text">{{ monitorCity }}</span>
                <span class="selector-arrow" :class="{ open: showMonitorCityDropdown }">&#9662;</span>
                <div class="city-dropdown" v-show="showMonitorCityDropdown" @click.stop>
                  <div class="dropdown-item" :class="{ active: monitorCity === '浙江省' }" @click="monitorCity = '浙江省'; showMonitorCityDropdown = false">浙江省</div>
                  <div class="dropdown-item" v-for="city in cityList" :key="city" :class="{ active: monitorCity === city }" @click="monitorCity = city; showMonitorCityDropdown = false">
                    {{ city }}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- 地图上方指标模块 -->
          <div class="bridge-monitor-stats">
            <div class="bridge-stats-card">
              <div class="bridge-stats-grid">
                <div class="bridge-stat-item">
                  <div class="bridge-stat-label">接入桥梁数</div>
                  <div class="bridge-stat-value blue">856<span class="bridge-stat-unit"> 座</span></div>
                </div>
                <div class="bridge-stat-item">
                  <div class="bridge-stat-label">设备总数</div>
                  <div class="bridge-stat-value cyan">1,286<span class="bridge-stat-unit"> 台</span></div>
                </div>
                <div class="bridge-stat-item">
                  <div class="bridge-stat-label">结构安全设备数</div>
                  <div class="bridge-stat-value green">472<span class="bridge-stat-unit"> 台</span></div>
                </div>
                <div class="bridge-stat-item">
                  <div class="bridge-stat-label">称重设备数</div>
                  <div class="bridge-stat-value orange">128<span class="bridge-stat-unit"> 台</span></div>
                </div>
                <div class="bridge-stat-item">
                  <div class="bridge-stat-label">防撞设备数</div>
                  <div class="bridge-stat-value purple">86<span class="bridge-stat-unit"> 台</span></div>
                </div>
              </div>
            </div>
          </div>
          <div class="map-placeholder">
            <div ref="monitorMapRef" class="amap-container"></div>
            <!-- 图例覆盖在地图右上角 -->
            <div class="map-legend-overlay">
              <div class="legend-control-panel">
                <div class="sub-layer-btns">
                  <span class="radio-item" :class="{ selected: monitorSubLayer === 'type' }" @click="monitorSubLayer = 'type'"><span class="radio-dot"></span>{{ layerNameMap[monitorLayer] }}类型</span>
                  <span class="radio-item" :class="{ selected: monitorSubLayer === 'eval' }" @click="monitorSubLayer = 'eval'"><span class="radio-dot"></span>{{ layerNameMap[monitorLayer] }}评价</span>
                </div>
              </div>
              <div class="legend-checkbox-panel">
                <template v-if="monitorSubLayer === 'type'">
                  <label class="checkbox-item" v-for="rt in monitorTypeLegend" :key="rt.key">
                    <span class="custom-checkbox" :class="{ checked: (monitorTypeChecked as any)[rt.key] }" @click="(monitorTypeChecked as any)[rt.key] = !(monitorTypeChecked as any)[rt.key]">
                      <svg v-if="(monitorTypeChecked as any)[rt.key]" viewBox="0 0 12 12" class="check-icon"><path d="M2,6 L5,9 L10,3" stroke="#5b8ff9" stroke-width="2" fill="none"/></svg>
                    </span>
                    <span class="legend-line" :style="{ background: rt.color }"></span>
                    <span class="checkbox-label">{{ rt.name }}</span>
                  </label>
                </template>
                <template v-else>
                  <label class="checkbox-item" v-for="re in monitorEvalLegend" :key="re.key">
                    <span class="custom-checkbox" :class="{ checked: (monitorEvalChecked as any)[re.key] }" @click="(monitorEvalChecked as any)[re.key] = !(monitorEvalChecked as any)[re.key]">
                      <svg v-if="(monitorEvalChecked as any)[re.key]" viewBox="0 0 12 12" class="check-icon"><path d="M2,6 L5,9 L10,3" stroke="#5b8ff9" stroke-width="2" fill="none"/></svg>
                    </span>
                    <span class="legend-line" :style="{ background: re.color }"></span>
                    <span class="checkbox-label">{{ re.name }}</span>
                  </label>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：称重统计 + 防撞统计 -->
      <div class="panel monitor-right">
        <div class="dark-card weigh-alarm-card">
          <div class="card-title-row">
            <div class="card-title">称重报警统计</div>
          </div>
          <div class="weigh-alarm-cards">
            <div class="weigh-alarm-card">
              <div class="weigh-alarm-label">超重总数</div>
              <div class="weigh-alarm-value blue">286</div>
            </div>
            <div class="weigh-alarm-card">
              <div class="weigh-alarm-label">处置总数</div>
              <div class="weigh-alarm-value cyan">248</div>
            </div>
            <div class="weigh-alarm-card">
              <div class="weigh-alarm-label">处置率</div>
              <div class="weigh-alarm-value green">86.7%</div>
            </div>
          </div>
          <div class="weigh-alarm-chart-legend">
            <span class="legend-dot red"></span>超重
          </div>
          <div class="chart-section-title">近七天超重数据</div>
          <div ref="weighAlarmChartRef" class="weigh-alarm-trend-chart"></div>
          <div class="alarm-footer">
            <a class="link-btn" @click="showWeighAlarmDetailModal = true">称重详情 &gt;</a>
          </div>
        </div>
        
        <div class="dark-card collision-alarm-card">
          <div class="card-title-row">
            <div class="card-title">防撞报警统计</div>
          </div>
          <div class="collision-alarm-cards">
            <div class="collision-alarm-card">
              <div class="collision-alarm-label">事件总数</div>
              <div class="collision-alarm-value blue">156</div>
            </div>
            <div class="collision-alarm-card">
              <div class="collision-alarm-label">偏航数</div>
              <div class="collision-alarm-value orange">98</div>
            </div>
            <div class="collision-alarm-card">
              <div class="collision-alarm-label">超高数</div>
              <div class="collision-alarm-value cyan">58</div>
            </div>
            <div class="collision-alarm-card">
              <div class="collision-alarm-label">处置总数</div>
              <div class="collision-alarm-value green">142</div>
            </div>
            <div class="collision-alarm-card">
              <div class="collision-alarm-label">处置率</div>
              <div class="collision-alarm-value green">91.0%</div>
            </div>
          </div>
          <div class="collision-alarm-chart-legend">
            <span class="legend-dot orange"></span>偏航数
            <span class="legend-dot cyan"></span>超高数
          </div>
          <div class="chart-section-title">近七天防撞数据</div>
          <div ref="collisionAlarmChartRef" class="collision-alarm-trend-chart"></div>
          <div class="alarm-footer">
            <a class="link-btn" @click="showCollisionAlarmDetailModal = true">防撞详情 &gt;</a>
          </div>
        </div>
      </div>
     </div><!-- end panel-row -->

    <!-- 底部：报警列表 -->
    <div class="iot-alert-list-section">
      <div class="iot-alert-list-tabs">
        <span class="iot-alert-tab" :class="{ active: activeAlertTab === 'structure' }" @click="activeAlertTab = 'structure'">结构安全报警</span>
        <span class="iot-alert-tab" :class="{ active: activeAlertTab === 'weigh' }" @click="activeAlertTab = 'weigh'">称重报警</span>
        <span class="iot-alert-tab" :class="{ active: activeAlertTab === 'collision' }" @click="activeAlertTab = 'collision'">防撞报警</span>
      </div>
      <div class="iot-alert-table-wrap">
        <table class="iot-alert-table">
          <thead>
            <tr>
              <template v-if="activeAlertTab === 'structure'">
                <th>归属地区</th>
                <th>设施名称</th>
                <th>设备名称</th>
                <th>监测项</th>
                <th>测点编号</th>
                <th>报警内容</th>
                <th>点位名称</th>
                <th>报警开始时间</th>
                <th>报警结束时间</th>
                <th>报警值</th>
                <th>报警等级</th>
                <th>处置状态</th>
                <th>处置内容</th>
                <th>处置完成时间</th>
                <th>处置人</th>
                <th>操作</th>
              </template>
              <template v-else-if="activeAlertTab === 'weigh'">
                <th>归属地区</th>
                <th>车牌号</th>
                <th>线路站点</th>
                <th>过车时间</th>
                <th>总重(吨)</th>
                <th>超重量(吨)</th>
                <th>超重率(%)</th>
                <th>速度(km/h)</th>
                <th>状态</th>
                <th>处置状态</th>
                <th>处置内容</th>
                <th>处置完成时间</th>
                <th>处置人</th>
                <th>操作</th>
              </template>
              <template v-else-if="activeAlertTab === 'collision'">
                <th>归属地区</th>
                <th>设施名称</th>
                <th>船号</th>
                <th>船舶名称</th>
                <th>通航时间</th>
                <th>触发位置</th>
                <th>状态</th>
                <th>处置状态</th>
                <th>处置内容</th>
                <th>处置完成时间</th>
                <th>处置人</th>
              </template>
            </tr>
          </thead>
          <tbody>
            <template v-if="activeAlertTab === 'structure'">
              <tr v-for="(item, idx) in iotAlertList" :key="idx">
                <td>{{ item.district }}</td>
                <td>{{ item.facilityName }}</td>
                <td>{{ item.deviceName }}</td>
                <td>{{ item.monitorItem }}</td>
                <td>{{ item.pointCode || '-' }}</td>
                <td>{{ item.alertContent || '-' }}</td>
                <td>{{ item.pointName }}</td>
                <td>{{ item.alertStartTime }}</td>
                <td>{{ item.alertEndTime || '-' }}</td>
                <td>{{ item.alertValue }}</td>
                <td><span class="alert-level-tag" :class="'level-' + item.alertLevel">{{ item.alertLevelText }}</span></td>
                <td><span class="status-tag" :class="item.status === '已处置' ? 'status-done' : 'status-undone'">{{ item.status }}</span></td>
                <td>{{ item.handleContent || '-' }}</td>
                <td>{{ item.disposalTime || '-' }}</td>
                <td>{{ item.handler || '-' }}</td>
                <td><a-button size="small" type="link" class="view-btn" @click="viewIotAlertDetail(item)">查看</a-button></td>
              </tr>
            </template>
            <template v-else-if="activeAlertTab === 'weigh'">
              <tr v-for="(item, idx) in weighAlarmTableData" :key="idx">
                <td>{{ item.city }}</td>
                <td>{{ item.plateNo }}</td>
                <td>{{ item.station }}</td>
                <td>{{ item.passTime }}</td>
                <td>{{ item.totalWeight }}</td>
                <td>{{ item.overWeight }}</td>
                <td>{{ item.overRate }}</td>
                <td>{{ item.speed }}</td>
                <td><span class="status-tag" :class="item.status === '超重' ? 'status-overweight' : 'status-normal'">{{ item.status }}</span></td>
                <td><span class="status-tag" :class="item.disposalStatus === '已处置' ? 'status-done' : 'status-undone'">{{ item.disposalStatus }}</span></td>
                <td>{{ item.disposalContent || '-' }}</td>
                <td>{{ item.disposalTime || '-' }}</td>
                <td>{{ item.disposalHandler || '-' }}</td>
                <td><a-button size="small" type="link" class="view-btn" @click="viewWeighDetail(item)">查看</a-button></td>
              </tr>
            </template>
            <template v-else-if="activeAlertTab === 'collision'">
              <tr v-for="(item, idx) in collisionAlarmTableData" :key="idx">
                <td>{{ item.region }}</td>
                <td>{{ item.facilityName }}</td>
                <td>{{ item.shipNo }}</td>
                <td>{{ item.shipName }}</td>
                <td>{{ item.passTime }}</td>
                <td>{{ item.triggerPos }}</td>
                <td><span class="status-tag" :class="item.status === '偏航' ? 'status-deviation' : item.status === '超高' ? 'status-overheight' : 'status-normal'">{{ item.status }}</span></td>
                <td><span class="status-tag" :class="item.disposalStatus === '已处置' ? 'status-done' : 'status-undone'">{{ item.disposalStatus }}</span></td>
                <td>{{ item.disposalContent || '-' }}</td>
                <td>{{ item.doneTime || '-' }}</td>
                <td>{{ item.handler || '-' }}</td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 查看监测报警详情弹窗 -->
    <a-modal v-model:open="iotAlertDetailVisible" title="查看监测报警" width="700px" :footer="null">
      <a-descriptions :column="2" bordered size="small" style="margin-top: 12px">
        <a-descriptions-item label="归属地区">{{ currentIotAlert?.district }}</a-descriptions-item>
        <a-descriptions-item label="设施名称">{{ currentIotAlert?.facilityName }}</a-descriptions-item>
        <a-descriptions-item label="设备名称">{{ currentIotAlert?.deviceName }}</a-descriptions-item>
        <a-descriptions-item label="监测项">{{ currentIotAlert?.monitorItem }}</a-descriptions-item>
        <a-descriptions-item label="测点编号">{{ currentIotAlert?.pointCode }}</a-descriptions-item>
        <a-descriptions-item label="报警内容">{{ currentIotAlert?.alertContent }}</a-descriptions-item>
        <a-descriptions-item label="点位名称" :span="2">{{ currentIotAlert?.pointName }}</a-descriptions-item>
        <a-descriptions-item label="报警开始时间">{{ currentIotAlert?.alertStartTime }}</a-descriptions-item>
        <a-descriptions-item label="报警结束时间">{{ currentIotAlert?.alertEndTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="报警值">{{ currentIotAlert?.alertValue }}</a-descriptions-item>
        <a-descriptions-item label="报警等级">
          <a-tag :color="currentIotAlert?.alertLevel === 1 ? 'red' : currentIotAlert?.alertLevel === 2 ? 'orange' : 'blue'">
            {{ currentIotAlert?.alertLevelText }}报警
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置状态">
          <a-tag :color="currentIotAlert?.status === '已处置' ? 'green' : 'orange'">
            {{ currentIotAlert?.status }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置内容">{{ currentIotAlert?.handleContent || '-' }}</a-descriptions-item>
        <a-descriptions-item label="处置完成时间">{{ currentIotAlert?.disposalTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="处置人">{{ currentIotAlert?.handler || '-' }}</a-descriptions-item>
      </a-descriptions>
      <div style="text-align: right; margin-top: 16px">
        <a-button @click="iotAlertDetailVisible = false">关闭</a-button>
      </div>
    </a-modal>
    </div><!-- end page-content -->

    <!-- 设备详情弹窗 -->
    <a-modal v-model:open="showDeviceDetailModal" title="设备列表" width="1200px" :footer="null" class="device-detail-modal">
      <div class="modal-filter-bar device-filter-bar">
        <div class="filter-item">
          <span class="filter-label">归属地区</span>
          <select class="filter-select"><option>请选择</option></select>
        </div>
        <div class="filter-item">
          <span class="filter-label">设施名称</span>
          <input class="filter-input" placeholder="请输入" />
        </div>
        <div class="filter-item">
          <span class="filter-label">设备名称</span>
          <input class="filter-input" placeholder="请输入" />
        </div>
      </div>
      <a-table :columns="deviceDetailColumns" :data-source="deviceDetailData" :pagination="{ pageSize: 20 }" size="small" :scroll="{ x: 'max-content', y: 460 }" bordered />
    </a-modal>

    <!-- 桥梁设备详情弹窗 -->
    <a-modal v-model:open="showBridgeDeviceDetail" title="桥梁设备详情" width="1200px" :footer="null" class="bridge-device-detail-modal">
      <div v-if="bridgeDeviceDrillDown" class="drill-down-header" style="margin-bottom: 12px;">
        <a-button size="small" @click="bridgeDeviceDrillDown = false">
          <template #icon><ArrowLeftOutlined /></template>
          返回
        </a-button>
        <span class="drill-down-title">桥梁结构监测设备详情</span>
      </div>
      <a-table v-if="!bridgeDeviceDrillDown" :columns="bridgeDeviceDetailColumns" :data-source="bridgeDeviceDetailData" :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }" size="small" :scroll="{ x: 'max-content', y: 460 }" bordered />
      <a-table v-else :columns="bridgeDrillColumns" :data-source="bridgeDrillData" :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }" size="small" :scroll="{ y: 460 }" bordered />
    </a-modal>

    <!-- 道路设备详情弹窗 -->
    <a-modal v-model:open="showRoadDeviceDetail" title="道路设备详情" width="1000px" :footer="null" class="road-device-detail-modal">
      <a-table :columns="roadDeviceDetailColumns" :data-source="roadDeviceDetailData" :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }" size="small" :scroll="{ x: 'max-content', y: 460 }" bordered />
    </a-modal>

    <!-- 隧道设备详情弹窗 -->
    <a-modal v-model:open="showTunnelDeviceDetail" title="隧道设备详情" width="1100px" :footer="null" class="tunnel-device-detail-modal">
      <a-table :columns="tunnelDeviceDetailColumns" :data-source="tunnelDeviceDetailData" :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }" size="small" :scroll="{ x: 'max-content', y: 460 }" bordered />
    </a-modal>

    <!-- 报警详情弹窗 -->
    <a-modal v-model:open="showAlarmDetailModal" title="结构安全报警详情" width="1200px" :footer="null" class="alarm-detail-modal">
      <a-table :columns="alarmDetailColumns" :data-source="alarmDetailData" :pagination="{ pageSize: 15, showTotal: (t: number) => `共${t}条` }" size="small" :scroll="{ x: 'max-content', y: 460 }" bordered />
    </a-modal>

    <!-- 称重报警详情弹窗 -->
    <a-modal v-model:open="showWeighAlarmDetailModal" title="称重详情" width="1200px" :footer="null" class="alarm-detail-modal weigh-summary-modal">
      <div class="weigh-summary-content">
        <table class="weigh-summary-table">
          <thead>
            <tr>
              <th>归属地区</th>
              <th>超重总数</th>
              <th>处置总数</th>
              <th>处置率</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in weighPaginatedData" :key="idx">
              <td>{{ item.city }}</td>
              <td>{{ item.overweightCount }}</td>
              <td>{{ item.disposedCount }}</td>
              <td>{{ item.disposalRate }}%</td>
            </tr>
          </tbody>
        </table>
        <div class="weigh-summary-footer">
          <span class="total-count">共搜索到 {{ weighTotalCount }} 条数据</span>
          <a-pagination
            v-model:current="weighCurrentPage"
            :page-size="weighPageSize"
            :total="weighTotalCount"
            size="small"
            show-less-items
          />
        </div>
      </div>
    </a-modal>

    <!-- 查看称重监测详情弹窗 -->
    <a-modal v-model:open="weighDetailVisible" title="查看称重监测详情" width="700px" :footer="null">
      <a-descriptions :column="2" bordered size="small" style="margin-top: 12px">
        <a-descriptions-item label="车牌号">{{ weighDetailRecord.plateNo }}</a-descriptions-item>
        <a-descriptions-item label="车辆颜色">{{ weighDetailRecord.vehicleColor }}</a-descriptions-item>
        <a-descriptions-item label="车辆所有人">{{ weighDetailRecord.owner }}</a-descriptions-item>
        <a-descriptions-item label="联系人">{{ weighDetailRecord.contact }}</a-descriptions-item>
        <a-descriptions-item label="车型">{{ weighDetailRecord.vehicleType }}</a-descriptions-item>
        <a-descriptions-item label="车轴数">{{ weighDetailRecord.axleCount }}</a-descriptions-item>
        <a-descriptions-item label="线路站点">{{ weighDetailRecord.station }}</a-descriptions-item>
        <a-descriptions-item label="过车时间">{{ weighDetailRecord.passTime }}</a-descriptions-item>
        <a-descriptions-item label="总重（吨）">{{ weighDetailRecord.totalWeight }}</a-descriptions-item>
        <a-descriptions-item label="超重量（吨）">{{ weighDetailRecord.overWeight }}</a-descriptions-item>
        <a-descriptions-item label="超重率（%）">{{ weighDetailRecord.overRate }}</a-descriptions-item>
        <a-descriptions-item label="速度（km/h）">{{ weighDetailRecord.speed }}</a-descriptions-item>
        <a-descriptions-item label="长（MM）">{{ weighDetailRecord.length }}</a-descriptions-item>
        <a-descriptions-item label="宽（MM）">{{ weighDetailRecord.width }}</a-descriptions-item>
        <a-descriptions-item label="高（MM）">{{ weighDetailRecord.height }}</a-descriptions-item>
        <a-descriptions-item label="联系地址">{{ weighDetailRecord.address }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="weighDetailRecord.status === '超重' ? 'red' : 'green'">{{ weighDetailRecord.status }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置状态">
          <a-tag :color="weighDetailRecord.disposalStatus === '已处置' ? 'green' : weighDetailRecord.disposalStatus === '待处置' ? 'orange' : 'default'">
            {{ weighDetailRecord.disposalStatus }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置内容">{{ weighDetailRecord.disposalContent }}</a-descriptions-item>
        <a-descriptions-item label="处置完成时间">{{ weighDetailRecord.disposalTime }}</a-descriptions-item>
        <a-descriptions-item label="处置人">{{ weighDetailRecord.disposalHandler }}</a-descriptions-item>
      </a-descriptions>
      <!-- 抓拍照片区域 -->
      <div class="photo-section" style="margin-top: 20px;">
        <div class="photo-title" style="font-size: 15px; font-weight: 500; margin-bottom: 14px;">抓拍照片</div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px;">
          <div style="text-align: center;" v-for="p in weighPhotoList" :key="p.label">
            <div style="width: 100%; height: 120px; border-radius: 6px; overflow: hidden; border: 1px solid #e8e8e8; background: #f5f5f5; display: flex; align-items: center; justify-content: center;">
              <img v-if="p.url" :src="p.url" :alt="p.label" style="width: 100%; height: 100%; object-fit: cover;" />
              <span v-else style="color: #bbb; font-size: 13px;">暂无照片</span>
            </div>
            <div style="margin-top: 6px; font-size: 13px; color: #1a3a6d; font-weight: 500; background: #e8f0fe; border-radius: 4px; padding: 2px 0;">{{ p.label }}</div>
          </div>
        </div>
      </div>
      <div style="text-align: right; margin-top: 16px">
        <a-button @click="weighDetailVisible = false">关闭</a-button>
      </div>
    </a-modal>

    <!-- 查看桥梁防撞监测报警详情弹窗 -->
    <a-modal v-model:open="collisionDetailVisible" title="查看桥梁防撞监测报警详情" width="700px" :footer="null">
      <a-descriptions :column="2" bordered size="small" style="margin-top: 12px">
        <a-descriptions-item label="归属地区">{{ collisionDetailRecord.region }}</a-descriptions-item>
        <a-descriptions-item label="设施名称">{{ collisionDetailRecord.facilityName }}</a-descriptions-item>
        <a-descriptions-item label="船号">{{ collisionDetailRecord.shipNo }}</a-descriptions-item>
        <a-descriptions-item label="船舶名称">{{ collisionDetailRecord.shipName }}</a-descriptions-item>
        <a-descriptions-item label="通航时间">{{ collisionDetailRecord.passTime }}</a-descriptions-item>
        <a-descriptions-item label="触发位置">{{ collisionDetailRecord.triggerPos }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="collisionDetailRecord.status === '超高' ? 'orange' : collisionDetailRecord.status === '偏航' ? 'gold' : 'default'">
            {{ collisionDetailRecord.status }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置状态">
          <a-tag :color="collisionDetailRecord.disposalStatus === '已处置' ? 'green' : collisionDetailRecord.disposalStatus === '待处置' ? 'orange' : 'default'">
            {{ collisionDetailRecord.disposalStatus }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置内容">{{ collisionDetailRecord.disposalContent }}</a-descriptions-item>
        <a-descriptions-item label="处置完成时间">{{ collisionDetailRecord.doneTime }}</a-descriptions-item>
        <a-descriptions-item label="处置人">{{ collisionDetailRecord.handler }}</a-descriptions-item>
      </a-descriptions>
      <div style="text-align: right; margin-top: 16px">
        <a-button @click="collisionDetailVisible = false">关闭</a-button>
      </div>
    </a-modal>

    <!-- 防撞报警详情弹窗（原有） -->
    <a-modal v-model:open="showCollisionAlarmDetailModal" title="防撞详情" width="1200px" :footer="null" class="alarm-detail-modal collision-summary-modal">
      <div class="collision-summary-content">
        <table class="collision-summary-table">
          <thead>
            <tr>
              <th>归属地区</th>
              <th>事件总数</th>
              <th>偏航数</th>
              <th>超高数</th>
              <th>处置总数</th>
              <th>处置率</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in collisionPaginatedData" :key="idx">
              <td>{{ item.region }}</td>
              <td>{{ item.totalEvents }}</td>
              <td>{{ item.deviationCount }}</td>
              <td>{{ item.overheightCount }}</td>
              <td>{{ item.disposedCount }}</td>
              <td>{{ item.disposalRate }}%</td>
            </tr>
          </tbody>
        </table>
        <div class="collision-summary-footer">
          <span class="total-count">共搜索到 {{ collisionTotalCount }} 条数据</span>
          <a-pagination
            v-model:current="collisionCurrentPage"
            :page-size="collisionPageSize"
            :total="collisionTotalCount"
            size="small"
            show-less-items
          />
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, h, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'
import type { TableColumnsType } from 'ant-design-vue'
import * as echarts from 'echarts'

const router = useRouter()

// 底部报警列表页签切换
const activeAlertTab = ref<'structure' | 'weigh' | 'collision'>('structure')

// 物联监测列表数据（结构安全报警）
const iotAlertList = [
  { district: '杭州市西湖区', deviceName: '钱塘江大桥应变设备', facilityName: '钱塘江大桥', monitorItem: '应变', pointCode: 'MC-001', alertContent: '应变值超过阈值', pointName: '主跨1/4截面应变监测点', alertValue: '2.15', alertLevel: 1, alertLevelText: '一级', alertStartTime: '2026-05-12 08:30:00', alertEndTime: '2026-05-12 14:20:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-05-13 10:00:00', handler: '张伟' },
  { district: '越城区', deviceName: '新型GNSS', facilityName: '常禧桥', monitorItem: '北位移', pointCode: 'MC-002', alertContent: '位移值超过预警线', pointName: '西侧拱顶-GNSS', alertValue: '11.9mm', alertLevel: 1, alertLevelText: '一级', alertStartTime: '2026-08-04 18:00', alertEndTime: '2026-08-05 03:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-08-05 08:00', handler: '系统消警' },
  { district: '越城区', deviceName: '新型GNSS', facilityName: '常禧桥', monitorItem: '北位移', pointCode: 'MC-003', alertContent: '位移值持续增大', pointName: '西侧拱顶-GNSS', alertValue: '11.5mm', alertLevel: 2, alertLevelText: '二级', alertStartTime: '2026-08-04 23:00', alertEndTime: '2026-08-05 03:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-08-05 09:00', handler: '系统消警' },
  { district: '越城区', deviceName: '新型GNSS', facilityName: '常禧桥', monitorItem: '北位移', pointCode: 'MC-004', alertContent: '位移值接近阈值', pointName: '西侧拱顶-GNSS', alertValue: '10.4mm', alertLevel: 3, alertLevelText: '三级', alertStartTime: '2026-08-05 01:00', alertEndTime: '2026-08-05 03:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-08-05 10:00', handler: '系统消警' },
  { district: '越城区', deviceName: '应变计', facilityName: '常禧桥', monitorItem: '应变', pointCode: 'MC-005', alertContent: '应变异常波动', pointName: '西侧拱顶-YB', alertValue: '24658.36με', alertLevel: 1, alertLevelText: '一级', alertStartTime: '2026-08-04 20:00', alertEndTime: '', status: '待处置', handleContent: '', disposalTime: '', handler: '' },
  { district: '越城区', deviceName: '新型GNSS', facilityName: '常禧桥', monitorItem: '东位移', pointCode: 'MC-006', alertContent: '东向位移超限', pointName: '东侧拱顶-GNSS', alertValue: '12.1mm', alertLevel: 1, alertLevelText: '一级', alertStartTime: '2026-08-04 14:00', alertEndTime: '2026-08-04 16:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-08-04 17:00', handler: '系统消警' },
  { district: '越城区', deviceName: '静力水准仪', facilityName: '昌安立交桥', monitorItem: 'y轴位移', pointCode: 'MC-007', alertContent: '竖向位移异常', pointName: 'F-CJ-02', alertValue: '4.32mm', alertLevel: 3, alertLevelText: '三级', alertStartTime: '2026-08-04 10:00', alertEndTime: '2026-08-04 12:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-08-04 13:00', handler: '系统消警' },
  { district: '越城区', deviceName: '倾角传感器', facilityName: '昌安立交桥', monitorItem: '角度y', pointCode: 'MC-008', alertContent: '倾斜角度超限', pointName: 'F-QX-04', alertValue: '0.1149°', alertLevel: 3, alertLevelText: '三级', alertStartTime: '2026-08-04 09:00', alertEndTime: '', status: '待处置', handleContent: '', disposalTime: '', handler: '' },
  { district: '越城区', deviceName: '位移传感器', facilityName: '昌安立交桥', monitorItem: '位移', pointCode: 'MC-009', alertContent: '横向位移超标', pointName: '西侧梁底-LF', alertValue: '10.8mm', alertLevel: 2, alertLevelText: '二级', alertStartTime: '2026-08-03 22:00', alertEndTime: '2026-08-04 06:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-08-04 08:00', handler: '系统消警' },
  { district: '越城区', deviceName: '应变计', facilityName: '昌安立交桥', monitorItem: '位移', pointCode: 'MC-010', alertContent: '吊杆位移异常', pointName: '西侧吊杆-YB-05', alertValue: '59.54με', alertLevel: 3, alertLevelText: '三级', alertStartTime: '2026-08-03 18:00', alertEndTime: '', status: '待处置', handleContent: '', disposalTime: '', handler: '' },
]

// 称重报警列表数据
const WEIGH_IMG = {
  plate: 'https://picsum.photos/seed/plate1/500/300',
  front: 'https://picsum.photos/seed/front1/500/300',
  side: 'https://picsum.photos/seed/side1/500/300',
  rear: 'https://picsum.photos/seed/rear1/500/300',
}

const weighAlarmTableData = [
  { city: '杭州市萧山区', plateNo: '浙A·12345', station: '景御桥', passTime: '2026-09-24 08:32:15', totalWeight: 52.5, overWeight: 2.5, overRate: '5.0', speed: 65, status: '超重', disposalStatus: '已处置', disposalContent: '已通知车主整改', disposalTime: '2026-09-24 09:00', disposalHandler: '张三', vehicleColor: '蓝色', owner: '张建国', contact: '138****5521', vehicleType: '货车', axleCount: '6', length: '12000', width: '2500', height: '3800', address: '浙江省杭州市萧山区市心南路88号', platePhoto: WEIGH_IMG.plate, frontPhoto: WEIGH_IMG.front, sidePhoto: WEIGH_IMG.side, rearPhoto: WEIGH_IMG.rear },
  { city: '金华市婺城区', plateNo: '浙G·33211', station: '临丁桥东向西', passTime: '2026-09-24 10:05:22', totalWeight: 61.8, overWeight: 11.8, overRate: '23.6', speed: 58, status: '超重', disposalStatus: '待处置', disposalContent: '/', disposalTime: '/', disposalHandler: '/', vehicleColor: '红色', owner: '王建军', contact: '137****4456', vehicleType: '货车', axleCount: '8', length: '16000', width: '2600', height: '4000', address: '浙江省金华市婺城区八一北街56号' },
  { city: '嘉兴市南湖区', plateNo: '浙F·22345', station: '石祥路西向东', passTime: '2026-09-24 14:50:33', totalWeight: 58.2, overWeight: 8.2, overRate: '16.4', speed: 55, status: '超重', disposalStatus: '已处置', disposalContent: '已记录并放行', disposalTime: '2026-09-24 15:30', disposalHandler: '李四', vehicleColor: '黑色', owner: '刘德华', contact: '133****6678', vehicleType: '货车', axleCount: '6', length: '13000', width: '2550', height: '3900', address: '浙江省嘉兴市南湖区勤俭路100号' },
  { city: '杭州市西湖区', plateNo: '浙A·67890', station: '文三路桥', passTime: '2026-09-24 16:20:10', totalWeight: 48.3, overWeight: 1.3, overRate: '2.8', speed: 70, status: '超重', disposalStatus: '已处置', disposalContent: '已劝返', disposalTime: '2026-09-24 16:45', disposalHandler: '王五', vehicleColor: '白色', owner: '赵敏', contact: '139****7788', vehicleType: '货车', axleCount: '4', length: '10000', width: '2400', height: '3600', address: '浙江省杭州市西湖区文三路120号' },
  { city: '宁波市鄞州区', plateNo: '浙B·11223', station: '天童路桥', passTime: '2026-09-24 18:15:45', totalWeight: 53.7, overWeight: 3.7, overRate: '7.4', speed: 62, status: '超重', disposalStatus: '待处置', disposalContent: '/', disposalTime: '/', disposalHandler: '/', vehicleColor: '黄色', owner: '孙丽', contact: '136****9900', vehicleType: '货车', axleCount: '6', length: '12500', width: '2500', height: '3700', address: '浙江省宁波市州区天童南路66号' },
]

// 防撞报警列表数据
const collisionAlarmTableData = [
  { region: '绍兴市越城区', facilityName: '昌安立交桥', shipNo: '浙海货001', shipName: '远航一号', passTime: '2026-06-08 08:15:32', triggerPos: '主通航孔北侧', status: '超高', disposalStatus: '已处置', disposalContent: '已通知船主整改', doneTime: '2026-06-08 10:00', handler: '张三' },
  { region: '绍兴市越城区', facilityName: '常禧桥', shipNo: '浙绍货002', shipName: '顺达三号', passTime: '2026-06-08 09:45:18', triggerPos: '辅通航孔东侧', status: '偏航', disposalStatus: '待处置', disposalContent: '/', doneTime: '/', handler: '/' },
  { region: '杭州市上城区', facilityName: '武林桥', shipNo: '浙海客005', shipName: '快速渡轮', passTime: '2026-06-08 11:20:55', triggerPos: '主通航孔南侧', status: '超高', disposalStatus: '已处置', disposalContent: '已记录并放行', doneTime: '2026-06-08 12:00', handler: '李四' },
  { region: '杭州市西湖区', facilityName: '文晖大桥', shipNo: '浙海货056', shipName: '运输六号', passTime: '2026-06-08 14:30:42', triggerPos: '辅通航孔西侧', status: '偏航', disposalStatus: '待处置', disposalContent: '/', doneTime: '/', handler: '/' },
  { region: '宁波市海曙区', facilityName: '灵桥', shipNo: '浙海客010', shipName: '观光八号', passTime: '2026-06-07 10:35:18', triggerPos: '主通航孔北侧', status: '超高', disposalStatus: '已处置', disposalContent: '已劝返', doneTime: '2026-06-07 11:00', handler: '王五' },
]

// 物联监测详情弹窗
const iotAlertDetailVisible = ref(false)
const currentIotAlert = ref<any>(null)
function viewIotAlertDetail(item: any) {
  currentIotAlert.value = item
  iotAlertDetailVisible.value = true
}

// 防撞报警详情查看
const collisionDetailVisible = ref(false)
const collisionDetailRecord = ref<any>({})
function viewCollisionDetail(record: any) {
  collisionDetailRecord.value = record
  collisionDetailVisible.value = true
}

// 返回驾驶舱 - 跳转到安全隐患排查整治页面
function goBack() {
  router.push({ path: '/cockpit', query: { tab: 'monitor' } })
}

// 设备列表数据
const monitorDevices = ref([
  { key: 1, district: '杭州市', name: '钱塘江大桥', structureSafeCount: 48, overweightCount: 12, collisionAvoidanceCount: 8 },
  { key: 2, district: '杭州市', name: '复兴大桥', structureSafeCount: 36, overweightCount: 8, collisionAvoidanceCount: 6 },
  { key: 3, district: '宁波市', name: '灵桥', structureSafeCount: 24, overweightCount: 5, collisionAvoidanceCount: 4 },
  { key: 4, district: '温州市', name: '瓯江大桥', structureSafeCount: 52, overweightCount: 15, collisionAvoidanceCount: 10 },
  { key: 5, district: '绍兴市', name: '鉴湖大桥', structureSafeCount: 30, overweightCount: 6, collisionAvoidanceCount: 5 },
])

const deviceSuffix = ref('监测设备')
const monitorItemLabel = ref('结构安全监测')

// 模态框控制
const showDeviceDetailModal = ref(false)
const showAlarmDetailModal = ref(false)
const showWeighAlarmDetailModal = ref(false)
// 称重详情分页
const weighCurrentPage = ref(1)
const weighPageSize = 11
const weighTotalCount = computed(() => weighSummaryData.value.length)
const showCollisionAlarmDetailModal = ref(false)
// 防撞详情分页
const collisionCurrentPage = ref(1)
const collisionPageSize = 11
const collisionTotalCount = computed(() => collisionSummaryData.value.length)
const showRoadDeviceDetail = ref(false)
const showBridgeDeviceDetail = ref(false)
const showTunnelDeviceDetail = ref(false)
const bridgeDeviceDrillDown = ref(false)

// 地图相关
let monitorMap: any = null
let monitorMapOverlays: any[] = []
let monitorMapInfoWindow: any = null
const monitorLayer = ref<'bridge' | 'road' | 'tunnel'>('bridge')
const mapStyle = ref<'standard' | 'satellite'>('standard')
const monitorCity = ref('浙江省')
const showMonitorCityDropdown = ref(false)
const monitorMapRef = ref<HTMLDivElement>()
const monitorSubLayer = ref<'type' | 'eval'>('type')

const cityList = ['杭州市', '宁波市', '温州市', '绍兴市', '湖州市', '嘉兴市', '金华市', '衢州市', '台州市', '丽水市', '舟山市']
const cityCoords: Record<string, [number, number]> = {
  '浙江省': [120.15, 30.27], '杭州市': [120.15, 30.27], '宁波市': [121.55, 29.87],
  '温州市': [120.70, 28.00], '绍兴市': [120.58, 30.00], '湖州市': [120.08, 30.87],
  '嘉兴市': [120.76, 30.75], '金华市': [119.65, 29.08], '衢州市': [118.87, 28.94],
  '台州市': [121.42, 28.66], '丽水市': [119.92, 28.47], '舟山市': [122.11, 30.02],
}

// 图层名称映射
const layerNameMap: Record<string, string> = {
  bridge: '桥梁',
  road: '道路',
  tunnel: '隧道',
}

// 桥梁/道路/隧道类型图例
const monitorTypeLegend = [
  { key: 'special', name: '特大桥', color: '#e86452' },
  { key: 'large', name: '大桥', color: '#f6a816' },
  { key: 'medium', name: '中桥', color: '#c477eb' },
  { key: 'small', name: '小桥', color: '#ff8c42' },
  { key: 'elevated', name: '高架桥', color: '#5b8ff9' },
  { key: 'interchange', name: '立交桥', color: '#5ad8a6' },
  { key: 'specialStructure', name: '特殊结构', color: '#ff9845' },
  { key: 'other', name: '其他', color: '#96a6ca' },
  { key: 'pedestrianBridge', name: '人行天桥', color: '#6dc8ec' },
]

// 桥梁/道路/隧道评价图例
const monitorEvalLegend = [
  { key: 'pass', name: '合格', color: '#5ad8a6' },
  { key: 'fail', name: '不合格', color: '#e86452' },
  { key: 'A', name: 'A类', color: '#5ad8a6' },
  { key: 'B', name: 'B类', color: '#5b8ff9' },
  { key: 'C', name: 'C类', color: '#f6a816' },
  { key: 'D', name: 'D类', color: '#e86452' },
  { key: 'E', name: 'E类', color: '#96a6ca' },
]

// 复选框状态
const monitorTypeChecked = ref({ special: true, large: true, medium: true, small: true, elevated: true, interchange: true, specialStructure: true, other: true, pedestrianBridge: true })
const monitorEvalChecked = ref({ pass: true, fail: true, A: true, B: true, C: true, D: true, E: true })

function toggleMapType() {
  mapStyle.value = mapStyle.value === 'standard' ? 'satellite' : 'standard'
}

// 图表引用
const alarmTrendChartRef = ref<HTMLDivElement>()
const weighAlarmChartRef = ref<HTMLDivElement>()
const collisionAlarmChartRef = ref<HTMLDivElement>()
let alarmTrendChart: echarts.ECharts | null = null
let weighAlarmChart: echarts.ECharts | null = null
let collisionAlarmChart: echarts.ECharts | null = null

// 初始化高德地图
onMounted(() => {
  // 点位监测弹窗跳转
  ;(window as any).__goBridgePointMonitor = (name?: string) => router.push({ path: '/bridge-point-monitor', query: { name: name || '' } })
  loadAMap().then(() => {
    initMonitorMap()
    nextTick(() => { initMonitorCharts() })
  })
})

onUnmounted(() => {
  if (monitorMap) monitorMap.destroy()
  if (alarmTrendChart) alarmTrendChart.dispose()
  if (weighAlarmChart) weighAlarmChart.dispose()
  if (collisionAlarmChart) collisionAlarmChart.dispose()
  delete (window as any).__goBridgePointMonitor
})

function loadAMap(): Promise<void> {
  return new Promise((resolve) => {
    if ((window as any).AMap) { resolve(); return }
    const script = document.createElement('script')
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${import.meta.env.VITE_AMAP_KEY}`
    script.onload = () => resolve()
    script.onerror = () => console.error('高德地图脚本加载失败')
    document.head.appendChild(script)
  })
}

function initMonitorMap() {
  const AMap = (window as any).AMap
  if (!monitorMapRef.value || !AMap) return
  if (monitorMap) monitorMap.destroy()
  const layers: any[] = []
  if (mapStyle.value === 'satellite') {
    layers.push(new AMap.TileLayer.Satellite())
    layers.push(new AMap.TileLayer.RoadNet())
  }
  monitorMap = new AMap.Map(monitorMapRef.value, {
    zoom: 10, center: [120.15, 30.27], layers,
    viewMode: '2D', dragEnable: true, zoomEnable: true,
    mapStyle: 'amap://styles/dark',
  })
  initMonitorMapOverlays()
}

function initMonitorMapOverlays() {
  const AMap = (window as any).AMap
  if (!monitorMap || !AMap) return
  monitorMapOverlays.forEach(o => monitorMap.remove(o))
  monitorMapOverlays = []
  if (monitorMapInfoWindow) { monitorMapInfoWindow.close(); monitorMapInfoWindow = null }
  const facilities = monitorLayer.value === 'road' ? roadFacilities
    : monitorLayer.value === 'bridge' ? bridgeFacilities : tunnelFacilities
  monitorMapInfoWindow = new AMap.InfoWindow({ isCustom: true, autoMove: true, offset: new AMap.Pixel(0, -10) })
  facilities.forEach((fac: any, idx: number) => {
    const polyline = new AMap.Polyline({
      path: fac.path.map((p: [number, number]) => new AMap.LngLat(p[0], p[1])),
      strokeColor: fac.color, strokeWeight: 4, strokeOpacity: 0.9,
      lineJoin: 'round', lineCap: 'round', cursor: 'pointer', extData: { fac, idx },
    })
    polyline.on('mouseover', () => polyline.setOptions({ strokeWeight: 7, strokeOpacity: 1 }))
    polyline.on('mouseout', () => polyline.setOptions({ strokeWeight: 4, strokeOpacity: 0.9 }))
    polyline.on('click', () => {
      const mid = fac.path[Math.floor(fac.path.length / 2)]
      const gradeColor = (g: string) => ({ A: '#5b8ff9', B: '#5ad8a6', C: '#f6bd16', D: '#e86452', E: '#e86452' }[g] || '#fff')
      let html = `<div class="map-info-popup"><div class="popup-row"><span class="popup-label">归属地区</span><span class="popup-value">${fac.info['归属地区']}</span></div>`
      for (const [k, v] of Object.entries(fac.info)) {
        if (k === '归属地区') continue
        if (k.includes('等级')) {
          html += `<div class="popup-row"><span class="popup-label">${k}</span><span class="popup-value grade" style="color:${gradeColor(v as string)}">${v}</span></div>`
        } else {
          html += `<div class="popup-row"><span class="popup-label">${k}</span><span class="popup-value">${v}</span></div>`
        }
      }
      if (monitorLayer.value === 'bridge') {
        const bridgeName = (fac.info as any)['桥梁名称'] || ''
        html += `<div class="popup-row" style="justify-content:flex-end;margin-top:6px;"><span class="popup-monitor-btn" onclick="window.__goBridgePointMonitor && window.__goBridgePointMonitor('${bridgeName}')">查看点位监测 &gt;</span></div>`
      } else {
        html += `<div class="popup-row" style="justify-content:flex-end;margin-top:6px;"><span class="popup-monitor-btn" style="opacity:0.5;cursor:default;">查看点位监测 &gt;</span></div>`
      }
      html += '</div>'
      monitorMapInfoWindow.setContent(html)
      monitorMapInfoWindow.open(monitorMap, new AMap.LngLat(mid[0], mid[1]))
    })
    monitorMap.add(polyline)
    monitorMapOverlays.push(polyline)
  })
}

watch(monitorLayer, () => {
  initMonitorMapOverlays()
  nextTick(() => { initMonitorCharts() })
})

watch(mapStyle, () => {
  initMonitorMap()
})

watch(monitorCity, (city) => {
  const coords = cityCoords[city]
  if (coords && monitorMap) {
    monitorMap.setCenter(coords)
  }
})

// 设施点位数据
interface FacilityPoint {
  name: string; region?: string; level?: string; type?: string; navigable?: string;
  roadClass?: string; underground?: string; grade?: string; checkTime?: string;
  dataComplete?: string; publishStatus?: string; overdue?: string;
  path: [number, number][]; color: string; info: Record<string, string>
}
const roadFacilities: FacilityPoint[] = [
  { name: '鲲鹏路', region: '杭州市上城区', level: '主干路', grade: 'A', path: [[120.160, 30.250], [120.165, 30.252], [120.170, 30.248], [120.175, 30.250]], color: '#f6bd16', info: { '归属地区': '杭州市上城区', '道路名称': '鲲鹏路', '道路等级': '主干路', '综合评价等级': 'A', '检测时间': '2025-06-15' } },
  { name: '姚江路', region: '杭州市拱墅区', level: '次干路', grade: 'B', path: [[120.148, 30.310], [120.153, 30.312], [120.158, 30.308], [120.163, 30.310]], color: '#5b8ff9', info: { '归属地区': '杭州市拱墅区', '道路名称': '姚江路', '道路等级': '次干路', '综合评价等级': 'B', '检测时间': '2025-05-20' } },
  { name: '环城西路', region: '杭州市西湖区', level: '城市快速路', grade: 'A', path: [[120.158, 30.270], [120.156, 30.275], [120.159, 30.280], [120.158, 30.285]], color: '#5ad8a6', info: { '归属地区': '杭州市西湖区', '道路名称': '环城西路', '道路等级': '城市快速路', '综合评价等级': 'A', '检测时间': '2025-07-01' } },
  { name: '复兴大道', region: '杭州市滨江区', level: '主干路', grade: 'B', path: [[120.185, 30.218], [120.192, 30.221], [120.200, 30.216], [120.210, 30.218]], color: '#e86452', info: { '归属地区': '杭州市滨江区', '道路名称': '复兴大道', '道路等级': '主干路', '综合评价等级': 'B', '检测时间': '2025-04-10' } },
  { name: '中山西路', region: '宁波市海曙区', level: '主干路', grade: 'A', path: [[121.540, 29.865], [121.545, 29.867], [121.550, 29.863], [121.555, 29.865]], color: '#945fb9', info: { '归属地区': '宁波市海曙区', '道路名称': '中山西路', '道路等级': '主干路', '综合评价等级': 'A', '检测时间': '2025-06-28' } },
  { name: '人民路', region: '温州市鹿城区', level: '次干路', grade: 'C', path: [[120.690, 28.005], [120.695, 28.007], [120.700, 28.003], [120.705, 28.005]], color: '#6dc8ec', info: { '归属地区': '温州市鹿城区', '道路名称': '人民路', '道路等级': '次干路', '综合评价等级': 'C', '检测时间': '2025-03-15' } },
  { name: '解放路', region: '绍兴市越城区', level: '主干路', grade: 'B', path: [[120.570, 30.005], [120.575, 30.007], [120.580, 30.003], [120.585, 30.005]], color: '#f6bd16', info: { '归属地区': '绍兴市越城区', '道路名称': '解放路', '道路等级': '主干路', '综合评价等级': 'B', '检测时间': '2025-05-08' } },
  { name: '红旗路', region: '湖州市吴兴区', level: '支路', grade: 'A', path: [[120.075, 30.865], [120.080, 30.867], [120.085, 30.863], [120.090, 30.865]], color: '#5b8ff9', info: { '归属地区': '湖州市吴兴区', '道路名称': '红旗路', '道路等级': '支路', '综合评价等级': 'A', '检测时间': '2025-06-20' } },
]
const bridgeFacilities: FacilityPoint[] = [
  { name: '武林桥', region: '杭州市西湖区', type: '拱桥', grade: 'B', path: [[120.160, 30.265], [120.165, 30.267], [120.170, 30.263], [120.175, 30.265]], color: '#e86452', info: { '归属地区': '杭州市西湖区', '桥梁名称': '武林桥', '桥梁类型': '拱桥', '综合评价等级': 'B', '检测时间': '2025-06-15' } },
  { name: '复兴大桥', region: '杭州市滨江区', type: '斜拉桥', grade: 'A', path: [[120.175, 30.215], [120.180, 30.218], [120.185, 30.213], [120.190, 30.215]], color: '#5b8ff9', info: { '归属地区': '杭州市滨江区', '桥梁名称': '复兴大桥', '桥梁类型': '斜拉桥', '综合评价等级': 'A', '检测时间': '2025-05-20' } },
  { name: '备塘河桥', region: '杭州市上城区', type: '梁桥', grade: 'C', path: [[120.110, 30.295], [120.115, 30.297], [120.120, 30.293], [120.125, 30.295]], color: '#5ad8a6', info: { '归属地区': '杭州市上城区', '桥梁名称': '备塘河桥', '桥梁类型': '梁桥', '综合评价等级': 'C', '检测时间': '2025-04-10' } },
  { name: '半山桥', region: '杭州市拱墅区', type: '梁桥', grade: 'A', path: [[120.135, 30.325], [120.140, 30.327], [120.145, 30.323], [120.150, 30.325]], color: '#f6bd16', info: { '归属地区': '杭州市拱墅区', '桥梁名称': '半山桥', '桥梁类型': '梁桥', '综合评价等级': 'A', '检测时间': '2025-07-01' } },
  { name: '明州大桥', region: '宁波市鄞州区', type: '斜拉桥', grade: 'A', path: [[121.560, 29.835], [121.565, 29.837], [121.570, 29.833], [121.575, 29.835]], color: '#945fb9', info: { '归属地区': '宁波市鄞州区', '桥梁名称': '明州大桥', '桥梁类型': '斜拉桥', '综合评价等级': 'A', '检测时间': '2025-06-28' } },
  { name: '温州大桥', region: '温州市瓯海区', type: '悬索桥', grade: 'B', path: [[120.660, 27.985], [120.665, 27.987], [120.670, 27.983], [120.675, 27.985]], color: '#6dc8ec', info: { '归属地区': '温州市瓯海区', '桥梁名称': '温州大桥', '桥梁类型': '悬索桥', '综合评价等级': 'B', '检测时间': '2025-03-15' } },
  { name: '柯桥大桥', region: '绍兴市柯桥区', type: '拱桥', grade: 'B', path: [[120.480, 30.075], [120.485, 30.077], [120.490, 30.073], [120.495, 30.075]], color: '#f6bd16', info: { '归属地区': '绍兴市柯桥区', '桥梁名称': '柯桥大桥', '桥梁类型': '拱桥', '综合评价等级': 'B', '检测时间': '2025-05-08' } },
  { name: '南浔大桥', region: '湖州市南浔区', type: '梁桥', grade: 'C', path: [[120.440, 30.355], [120.445, 30.357], [120.450, 30.353], [120.455, 30.355]], color: '#5b8ff9', info: { '归属地区': '湖州市南浔区', '桥梁名称': '南浔大桥', '桥梁类型': '梁桥', '综合评价等级': 'C', '检测时间': '2025-06-20' } },
]
const tunnelFacilities: FacilityPoint[] = [
  { name: '紫金港北路下穿道', region: '杭州市西湖区', type: '人行地道', grade: 'B', path: [[120.088, 30.310], [120.093, 30.312], [120.098, 30.308], [120.103, 30.310]], color: '#e86452', info: { '归属地区': '杭州市西湖区', '隧道名称': '紫金港北路下穿道', '隧道类型': '人行地道', '城市道路隧道分类': '-', '综合评价等级': 'B', '检测时间': '2025-06-15' } },
  { name: '苏嘉路下穿道', region: '杭州市上城区', type: '城市道路隧道', grade: 'E', path: [[120.168, 30.248], [120.173, 30.250], [120.178, 30.246], [120.183, 30.248]], color: '#5b8ff9', info: { '归属地区': '杭州市上城区', '隧道名称': '苏嘉路下穿道', '隧道类型': '城市道路隧道', '城市道路隧道分类': '特长隧道(L>3000m)', '综合评价等级': 'E', '检测时间': '2025-05-20' } },
  { name: '复兴路隧道', region: '杭州市滨江区', type: '人行地道', grade: 'A', path: [[120.172, 30.225], [120.177, 30.227], [120.182, 30.223], [120.187, 30.225]], color: '#5ad8a6', info: { '归属地区': '杭州市滨江区', '隧道名称': '复兴路隧道', '隧道类型': '人行地道', '城市道路隧道分类': '-', '综合评价等级': 'A', '检测时间': '2025-04-10' } },
  { name: '环城北路隧道', region: '杭州市下城区', type: '城市道路隧道', grade: 'B', path: [[120.155, 30.278], [120.160, 30.280], [120.165, 30.276], [120.170, 30.278]], color: '#f6bd16', info: { '归属地区': '杭州市下城区', '隧道名称': '环城北路隧道', '隧道类型': '城市道路隧道', '城市道路隧道分类': '长隧道(1000m<L≤3000m)', '综合评价等级': 'B', '检测时间': '2025-07-01' } },
  { name: '半山隧道', region: '杭州市拱墅区', type: '人行地道', grade: 'C', path: [[120.138, 30.328], [120.143, 30.330], [120.148, 30.326], [120.153, 30.328]], color: '#945fb9', info: { '归属地区': '杭州市拱墅区', '隧道名称': '半山隧道', '隧道类型': '人行地道', '城市道路隧道分类': '-', '综合评价等级': 'C', '检测时间': '2025-06-28' } },
  { name: '天一隧道', region: '宁波市海曙区', type: '城市道路隧道', grade: 'A', path: [[121.548, 29.868], [121.553, 29.870], [121.558, 29.866], [121.563, 29.868]], color: '#6dc8ec', info: { '归属地区': '宁波市海曙区', '隧道名称': '天一隧道', '隧道类型': '城市道路隧道', '城市道路隧道分类': '中隧道(500m<L≤1000m)', '综合评价等级': 'A', '检测时间': '2025-03-15' } },
]

// 设备详情弹窗数据
const deviceDetailColumns: TableColumnsType = [
  { title: '序号', dataIndex: 'index', key: 'index', width: 60 },
  { title: '归属地区', dataIndex: 'area', key: 'area', width: 140 },
  { title: '设施名称', dataIndex: 'facName', key: 'facName', width: 160 },
  { title: '结构安全设备数（台）', dataIndex: 'structureSafeCount', key: 'structureSafeCount', width: 160 },
  { title: '称重设备数（台）', dataIndex: 'overweightCount', key: 'overweightCount', width: 140 },
  { title: '防撞设备数（台）', dataIndex: 'collisionAvoidanceCount', key: 'collisionAvoidanceCount', width: 140 },
]
const deviceDetailData = computed(() => {
  if (monitorLayer.value === 'road') {
    return [
      { key: 1, index: 1, area: '杭州市上城区', facName: '石贯子巷', structureSafeCount: 12, overweightCount: 3, collisionAvoidanceCount: 2 },
      { key: 2, index: 2, area: '杭州市滨江区', facName: '复兴大道', structureSafeCount: 8, overweightCount: 2, collisionAvoidanceCount: 1 },
      { key: 3, index: 3, area: '杭州市西湖区', facName: '环城西路', structureSafeCount: 10, overweightCount: 1, collisionAvoidanceCount: 1 },
    ]
  }
  if (monitorLayer.value === 'tunnel') {
    return [
      { key: 1, index: 1, area: '杭州市西湖区', facName: '紫金港北路下穿道', structureSafeCount: 15, overweightCount: 0, collisionAvoidanceCount: 0 },
      { key: 2, index: 2, area: '杭州市上城区', facName: '苏嘉路下穿道', structureSafeCount: 12, overweightCount: 0, collisionAvoidanceCount: 0 },
    ]
  }
  return [
    { key: 1, index: 1, area: '绍兴市越城区', facName: '沪德立交桥', structureSafeCount: 20, overweightCount: 5, collisionAvoidanceCount: 3 },
    { key: 2, index: 2, area: '杭州市滨江区', facName: '复兴大桥', structureSafeCount: 18, overweightCount: 4, collisionAvoidanceCount: 3 },
  ]
})

// 桥梁设备详情数据
const bridgeDeviceDetailColumns: TableColumnsType = [
  { title: '归属地区', dataIndex: 'city', key: 'city', width: 90 },
  { title: '设备总数', dataIndex: 'total', key: 'total', width: 80 },
  { title: '在线数', dataIndex: 'online', key: 'online', width: 80 },
  { title: '在线率', dataIndex: 'onlineRate', key: 'onlineRate', width: 80 },
  { title: '接入桥梁数', dataIndex: 'accessBridge', key: 'accessBridge', width: 100 },
  { title: '接入率', dataIndex: 'accessRate', key: 'accessRate', width: 80 },
  { title: '桥梁环境监测设备', dataIndex: 'envDevice', key: 'envDevice', width: 130 },
  { title: '桥梁作用监测设备', dataIndex: 'loadDevice', key: 'loadDevice', width: 130 },
  { title: '桥梁结构监测设备', dataIndex: 'structDevice', key: 'structDevice', width: 130, customRender: ({ text }: any) => h('a', { onClick: () => { bridgeDeviceDrillDown.value = true } }, text) },
]
const bridgeDrillColumns: TableColumnsType = [
  { title: '归属地区', dataIndex: 'city', key: 'city', width: 90 },
  { title: '吊杆索力振动设备', dataIndex: 'cable', key: 'cable', width: 130 },
  { title: '位移设备', dataIndex: 'displacement', key: 'displacement', width: 100 },
  { title: '挠度设备', dataIndex: 'deflection', key: 'deflection', width: 100 },
  { title: '应变设备', dataIndex: 'strain', key: 'strain', width: 100 },
  { title: '振动设备', dataIndex: 'vibration', key: 'vibration', width: 100 },
]
const bridgeDrillData = ref([
  { key: 0, city: '杭州市', cable: 86, displacement: 124, deflection: 98, strain: 156, vibration: 132 },
  { key: 1, city: '宁波市', cable: 68, displacement: 96, deflection: 76, strain: 120, vibration: 102 },
  { key: 2, city: '温州市', cable: 62, displacement: 88, deflection: 70, strain: 110, vibration: 94 },
])
const bridgeDeviceDetailData = ref([
  { key: 0, city: '杭州市', total: 1235, online: 1131, onlineRate: '91.6%', accessBridge: 986, accessRate: '79.8%', envDevice: 386, loadDevice: 452, structDevice: 397 },
  { key: 1, city: '宁波市', total: 956, online: 876, onlineRate: '91.6%', accessBridge: 762, accessRate: '79.7%', envDevice: 298, loadDevice: 350, structDevice: 308 },
  { key: 2, city: '温州市', total: 876, online: 802, onlineRate: '91.6%', accessBridge: 698, accessRate: '79.7%', envDevice: 274, loadDevice: 320, structDevice: 282 },
])

// 道路设备详情数据
const roadDeviceDetailColumns: TableColumnsType = [
  { title: '归属地区', dataIndex: 'city', key: 'city', width: 90 },
  { title: '设备总数', dataIndex: 'total', key: 'total', width: 80 },
  { title: '在线数', dataIndex: 'online', key: 'online', width: 80 },
  { title: '在线率', dataIndex: 'onlineRate', key: 'onlineRate', width: 80 },
  { title: '接入道路数', dataIndex: 'accessRoad', key: 'accessRoad', width: 100 },
  { title: '接入率', dataIndex: 'accessRate', key: 'accessRate', width: 80 },
  { title: '道路边坡监测设备', dataIndex: 'slopeDevice', key: 'slopeDevice', width: 140 },
]
const roadDeviceDetailData = ref([
  { key: 0, city: '杭州市', total: 486, online: 462, onlineRate: '95.1%', accessRoad: 412, accessRate: '84.8%', slopeDevice: 486 },
  { key: 1, city: '宁波市', total: 378, online: 358, onlineRate: '94.7%', accessRoad: 318, accessRate: '84.1%', slopeDevice: 378 },
  { key: 2, city: '温州市', total: 342, online: 326, onlineRate: '95.3%', accessRoad: 286, accessRate: '83.6%', slopeDevice: 342 },
])

// 隧道设备详情数据
const tunnelDeviceDetailColumns: TableColumnsType = [
  { title: '归属地区', dataIndex: 'city', key: 'city', width: 90 },
  { title: '设备总数', dataIndex: 'total', key: 'total', width: 80 },
  { title: '在线数', dataIndex: 'online', key: 'online', width: 80 },
  { title: '在线率', dataIndex: 'onlineRate', key: 'onlineRate', width: 80 },
  { title: '接入隧道数', dataIndex: 'accessTunnel', key: 'accessTunnel', width: 100 },
  { title: '接入率', dataIndex: 'accessRate', key: 'accessRate', width: 80 },
  { title: '隧道环境监测设备', dataIndex: 'envDevice', key: 'envDevice', width: 130 },
  { title: '隧道机电监测设备', dataIndex: 'mechDevice', key: 'mechDevice', width: 130 },
  { title: '隧道结构监测设备', dataIndex: 'structDevice', key: 'structDevice', width: 130 },
]
const tunnelDeviceDetailData = ref([
  { key: 0, city: '杭州市', total: 567, online: 549, onlineRate: '96.8%', accessTunnel: 412, accessRate: '72.7%', envDevice: 198, mechDevice: 215, structDevice: 154 },
  { key: 1, city: '宁波市', total: 438, online: 424, onlineRate: '96.8%', accessTunnel: 318, accessRate: '72.6%', envDevice: 154, mechDevice: 166, structDevice: 118 },
  { key: 2, city: '温州市', total: 398, online: 386, onlineRate: '97.0%', accessTunnel: 288, accessRate: '72.4%', envDevice: 140, mechDevice: 152, structDevice: 106 },
])

// 报警详情数据（从地图进入具体桥梁点位监测）
const alarmDetailColumns: TableColumnsType = [
  { title: '序号', dataIndex: 'index', key: 'index', width: 60 },
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '设施名称', dataIndex: 'facilityName', key: 'facilityName', width: 100 },
  { title: '设备名称', dataIndex: 'deviceName', key: 'deviceName', width: 150 },
  { title: '监测项', dataIndex: 'monitorItem', key: 'monitorItem', width: 80 },
  { title: '点位名称', dataIndex: 'pointName', key: 'pointName', width: 140 },
  { title: '报警开始时间', dataIndex: 'startTime', key: 'startTime', width: 160 },
  { title: '报警值', dataIndex: 'alarmValue', key: 'alarmValue', width: 100 },
  { title: '报警等级', dataIndex: 'alarmLevel', key: 'alarmLevel', width: 100 },
  { title: '报警内容', dataIndex: 'alarmContent', key: 'alarmContent', width: 180 },
  { title: '处置状态', dataIndex: 'handleStatus', key: 'handleStatus', width: 100 },
  { title: '处置内容', dataIndex: 'handleContent', key: 'handleContent', width: 180 },
  { title: '处置完成时间', dataIndex: 'completeTime', key: 'completeTime', width: 160 },
  { title: '处置人', dataIndex: 'handler', key: 'handler', width: 100 },
]

const alarmDetailData = computed(() => {
  return [
    { 
      index: 1, 
      region: '绍兴市越城区', 
      facilityName: '常禧桥', 
      deviceName: '8通道振弦采集仪', 
      monitorItem: '应变', 
      pointName: '西侧吊杆-YB-04', 
      startTime: '2026-09-03 12:20:00', 
      alarmValue: '159.24', 
      alarmLevel: '一级报警', 
      alarmContent: '发生累计值报警，...', 
      handleStatus: '已处置', 
      handleContent: '累计变化量报警消除',
      completeTime: '2026-09-03 12:30:00', 
      handler: '系统消警' 
    },
    { 
      index: 2, 
      region: '绍兴市越城区', 
      facilityName: '常禧桥', 
      deviceName: '新型GNSS', 
      monitorItem: '北位移', 
      pointName: '西侧拱顶-GNSS', 
      startTime: '2026-08-05 01:00:00', 
      alarmValue: '10.4', 
      alarmLevel: '三级报警', 
      alarmContent: '累计变化量报警等...', 
      handleStatus: '已处置', 
      handleContent: '累计变化量报警消除',
      completeTime: '2026-08-05 03:00:00', 
      handler: '系统消警' 
    },
    { 
      index: 3, 
      region: '绍兴市越城区', 
      facilityName: '常禧桥', 
      deviceName: '新型GNSS', 
      monitorItem: '北位移', 
      pointName: '西侧拱顶-GNSS', 
      startTime: '2026-08-04 23:00:00', 
      alarmValue: '11.5', 
      alarmLevel: '二级报警', 
      alarmContent: '累计变化量报警等...', 
      handleStatus: '已处置', 
      handleContent: '累计变化量报警消除',
      completeTime: '2026-08-05 03:00:00', 
      handler: '系统消警' 
    },
    { 
      index: 4, 
      region: '绍兴市越城区', 
      facilityName: '常禧桥', 
      deviceName: '新型GNSS', 
      monitorItem: '北位移', 
      pointName: '西侧拱顶-GNSS', 
      startTime: '2026-08-04 18:00:00', 
      alarmValue: '11.9', 
      alarmLevel: '一级报警', 
      alarmContent: '累计变化量报警等...', 
      handleStatus: '已处置', 
      handleContent: '累计变化量报警消除',
      completeTime: '2026-08-05 03:00:00', 
      handler: '系统消警' 
    },
    { 
      index: 5, 
      region: '绍兴市越城区', 
      facilityName: '常禧桥', 
      deviceName: '新型GNSS', 
      monitorItem: '北位移', 
      pointName: '西侧拱顶-GNSS', 
      startTime: '2026-08-04 16:00:00', 
      alarmValue: '11', 
      alarmLevel: '二级报警', 
      alarmContent: '累计变化量报警等...', 
      handleStatus: '已处置', 
      handleContent: '累计变化量报警消除',
      completeTime: '2026-08-05 03:00:00', 
      handler: '系统消警' 
    },
    { 
      index: 6, 
      region: '绍兴市越城区', 
      facilityName: '常禧桥', 
      deviceName: '新型GNSS', 
      monitorItem: '北位移', 
      pointName: '西侧拱顶-GNSS', 
      startTime: '2026-08-04 15:00:00', 
      alarmValue: '10.4', 
      alarmLevel: '三级报警', 
      alarmContent: '发生累计值报警，...', 
      handleStatus: '已处置', 
      handleContent: '累计变化量报警消除',
      completeTime: '2026-08-05 03:00:00', 
      handler: '系统消警' 
    },
    { 
      index: 7, 
      region: '绍兴市越城区', 
      facilityName: '常禧桥', 
      deviceName: '新型GNSS', 
      monitorItem: '北位移', 
      pointName: '西侧拱顶-GNSS', 
      startTime: '2026-08-03 21:00:00', 
      alarmValue: '10.7', 
      alarmLevel: '三级报警', 
      alarmContent: '累计变化量报警等...', 
      handleStatus: '已处置', 
      handleContent: '累计变化量报警消除',
      completeTime: '2026-08-04 02:00:00', 
      handler: '系统消警' 
    },
    { 
      index: 8, 
      region: '绍兴市越城区', 
      facilityName: '常禧桥', 
      deviceName: '新型GNSS', 
      monitorItem: '北位移', 
      pointName: '西侧拱顶-GNSS', 
      startTime: '2026-08-03 19:00:00', 
      alarmValue: '10.8', 
      alarmLevel: '二级报警', 
      alarmContent: '累计变化量报警等...', 
      handleStatus: '已处置', 
      handleContent: '累计变化量报警消除',
      completeTime: '2026-08-04 02:00:00', 
      handler: '系统消警' 
    },
    { 
      index: 9, 
      region: '绍兴市越城区', 
      facilityName: '常禧桥', 
      deviceName: '新型GNSS', 
      monitorItem: '北位移', 
      pointName: '西侧拱顶-GNSS', 
      startTime: '2026-08-03 16:00:00', 
      alarmValue: '10.1', 
      alarmLevel: '三级报警', 
      alarmContent: '发生累计值报警，...', 
      handleStatus: '已处置', 
      handleContent: '累计变化量报警消除',
      completeTime: '2026-08-04 02:00:00', 
      handler: '系统消警' 
    },
    { 
      index: 10, 
      region: '绍兴市越城区', 
      facilityName: '常禧桥', 
      deviceName: '8通道振弦采集仪', 
      monitorItem: '应变', 
      pointName: '西侧拱顶-YB', 
      startTime: '2026-08-03 02:20:00', 
      alarmValue: '24658.36', 
      alarmLevel: '一级报警', 
      alarmContent: '发生累计值报警，...', 
      handleStatus: '已处置', 
      handleContent: '累计变化量报警消除',
      completeTime: '2026-08-03 04:40:00', 
      handler: '系统消警' 
    },
  ]
})

// 称重报警详情数据（按地区汇总）
interface WeighSummaryItem {
  city: string
  overweightCount: number
  disposedCount: number
  disposalRate: string
}

const weighSummaryData = ref<WeighSummaryItem[]>([
  { city: '宁波市', overweightCount: 108, disposedCount: 94, disposalRate: '87.0' },
  { city: '温州市', overweightCount: 92, disposedCount: 80, disposalRate: '87.0' },
  { city: '绍兴市', overweightCount: 110, disposedCount: 90, disposalRate: '88.5' },
  { city: '杭州市', overweightCount: 120, disposedCount: 95, disposalRate: '89.0' },
  { city: '嘉兴市', overweightCount: 85, disposedCount: 78, disposalRate: '86.0' },
  { city: '台州市', overweightCount: 99, disposedCount: 85, disposalRate: '86.7' },
  { city: '金华市', overweightCount: 105, disposedCount: 88, disposalRate: '88.0' },
  { city: '丽水市', overweightCount: 70, disposedCount: 73, disposalRate: '84.5' },
  { city: '衢州市', overweightCount: 80, disposedCount: 75, disposalRate: '85.0' },
  { city: '舟山市', overweightCount: 60, disposedCount: 65, disposalRate: '82.0' },
  { city: '湖州市', overweightCount: 95, disposedCount: 81, disposalRate: '85.8' },
])

// 分页后的称重汇总数据
const weighPaginatedData = computed(() => {
  const start = (weighCurrentPage.value - 1) * weighPageSize
  const end = start + weighPageSize
  return weighSummaryData.value.slice(start, end)
})

// 称重详情查看弹窗
const weighDetailVisible = ref(false)
const weighDetailRecord = ref<any>({})
const IMG = {
  plate: 'https://picsum.photos/seed/plate1/500/300',
  front: 'https://picsum.photos/seed/front1/500/300',
  side: 'https://picsum.photos/seed/side1/500/300',
  rear: 'https://picsum.photos/seed/rear1/500/300',
}
const weighPhotoList = computed(() => [
  { label: '车牌', url: weighDetailRecord.value.platePhoto },
  { label: '前抓拍', url: weighDetailRecord.value.frontPhoto },
  { label: '侧抓拍', url: weighDetailRecord.value.sidePhoto },
  { label: '尾抓拍', url: weighDetailRecord.value.rearPhoto },
])
function viewWeighDetail(record: any) {
  weighDetailRecord.value = record
  weighDetailVisible.value = true
}

// 防撞报警详情数据
// 防撞报警详情数据（按地区汇总）
interface CollisionSummaryItem {
  region: string
  totalEvents: number
  deviationCount: number
  overheightCount: number
  disposedCount: number
  disposalRate: string
}

const collisionSummaryData = ref<CollisionSummaryItem[]>([
  { region: '宁波市', totalEvents: 108, deviationCount: 42, overheightCount: 50, disposedCount: 94, disposalRate: '87.0' },
  { region: '温州市', totalEvents: 92, deviationCount: 38, overheightCount: 40, disposedCount: 80, disposalRate: '87.0' },
  { region: '绍兴市', totalEvents: 110, deviationCount: 45, overheightCount: 55, disposedCount: 90, disposalRate: '88.5' },
  { region: '杭州市', totalEvents: 120, deviationCount: 50, overheightCount: 60, disposedCount: 95, disposalRate: '89.0' },
  { region: '嘉兴市', totalEvents: 85, deviationCount: 35, overheightCount: 45, disposedCount: 78, disposalRate: '86.0' },
  { region: '台州市', totalEvents: 99, deviationCount: 39, overheightCount: 48, disposedCount: 85, disposalRate: '86.7' },
  { region: '金华市', totalEvents: 105, deviationCount: 41, overheightCount: 52, disposedCount: 88, disposalRate: '88.0' },
  { region: '丽水市', totalEvents: 70, deviationCount: 30, overheightCount: 35, disposedCount: 73, disposalRate: '84.5' },
  { region: '衢州市', totalEvents: 80, deviationCount: 33, overheightCount: 39, disposedCount: 75, disposalRate: '85.0' },
  { region: '舟山市', totalEvents: 60, deviationCount: 27, overheightCount: 30, disposedCount: 65, disposalRate: '82.0' },
  { region: '湖州市', totalEvents: 95, deviationCount: 36, overheightCount: 44, disposedCount: 81, disposalRate: '85.8' },
])

// 分页后的防撞汇总数据
const collisionPaginatedData = computed(() => {
  const start = (collisionCurrentPage.value - 1) * collisionPageSize
  const end = start + collisionPageSize
  return collisionSummaryData.value.slice(start, end)
})

function initMonitorCharts() {
  // 结构安全报警趋势折线图（一周数据）
  if (alarmTrendChartRef.value) {
    if (alarmTrendChart) alarmTrendChart.dispose()
    alarmTrendChart = echarts.init(alarmTrendChartRef.value)
    
    // 生成最近7天的日期
    const today = new Date()
    const weekDates = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const month = date.getMonth() + 1
      const day = date.getDate()
      weekDates.push(`${month}月${day}日`)
    }
    
    alarmTrendChart.setOption({
      tooltip: { trigger: 'axis', backgroundColor: 'rgba(13,31,60,0.95)', borderColor: 'rgba(91,143,249,0.4)', textStyle: { color: '#fff', fontSize: 12 } },
      grid: { top: 10, right: 10, bottom: 24, left: 36 },
      xAxis: { type: 'category', data: weekDates, axisLine: { lineStyle: { color: 'rgba(100,160,255,0.2)' } }, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 10 } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(100,160,255,0.1)' } }, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 10 } },
      series: [
        { name: '一级', type: 'line', smooth: true, data: [3, 1, 2, 4, 2, 3, 1], lineStyle: { color: '#e86452' }, itemStyle: { color: '#e86452' }, symbol: 'circle', symbolSize: 6 },
        { name: '二级', type: 'line', smooth: true, data: [5, 2, 4, 3, 5, 2, 4], lineStyle: { color: '#f6a816' }, itemStyle: { color: '#f6a816' }, symbol: 'circle', symbolSize: 6 },
        { name: '三级', type: 'line', smooth: true, data: [2, 0, 1, 3, 1, 2, 0], lineStyle: { color: '#5ad8a6' }, itemStyle: { color: '#5ad8a6' }, symbol: 'circle', symbolSize: 6 },
      ],
    })
  }
  
  // 称重报警趋势折线图（近七天）
  if (weighAlarmChartRef.value) {
    if (weighAlarmChart) weighAlarmChart.dispose()
    weighAlarmChart = echarts.init(weighAlarmChartRef.value)
    
    // 生成最近7天的日期
    const today = new Date()
    const weekDates = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const month = date.getMonth() + 1
      const day = date.getDate()
      weekDates.push(`${month}月${day}日`)
    }
    
    weighAlarmChart.setOption({
      tooltip: { trigger: 'axis', backgroundColor: 'rgba(13,31,60,0.95)', borderColor: 'rgba(91,143,249,0.4)', textStyle: { color: '#fff', fontSize: 12 } },
      grid: { top: 10, right: 10, bottom: 24, left: 36 },
      xAxis: { type: 'category', data: weekDates, axisLine: { lineStyle: { color: 'rgba(100,160,255,0.2)' } }, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 10 } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(100,160,255,0.1)' } }, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 10 } },
      series: [
        { 
          name: '超重总数', 
          type: 'line', 
          smooth: true, 
          data: [45, 38, 52, 41, 36, 48, 26], 
          lineStyle: { color: '#e86452', width: 2 }, 
          itemStyle: { color: '#e86452' }, 
          symbol: 'circle', 
          symbolSize: 6,
          areaStyle: { 
            color: { 
              type: 'linear', 
              x: 0, y: 0, x2: 0, y2: 1, 
              colorStops: [
                { offset: 0, color: 'rgba(232,100,82,0.3)' }, 
                { offset: 1, color: 'rgba(232,100,82,0)' }
              ] 
            } 
          }
        },
      ],
    })
  }
  
  // 防撞报警趋势折线图（近七天）
  if (collisionAlarmChartRef.value) {
    if (collisionAlarmChart) collisionAlarmChart.dispose()
    collisionAlarmChart = echarts.init(collisionAlarmChartRef.value)
    
    // 生成最近7天的日期
    const today = new Date()
    const weekDates = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const month = date.getMonth() + 1
      const day = date.getDate()
      weekDates.push(`${month}月${day}日`)
    }
    
    collisionAlarmChart.setOption({
      tooltip: { trigger: 'axis', backgroundColor: 'rgba(13,31,60,0.95)', borderColor: 'rgba(91,143,249,0.4)', textStyle: { color: '#fff', fontSize: 12 } },
      grid: { top: 10, right: 10, bottom: 24, left: 36 },
      xAxis: { type: 'category', data: weekDates, axisLine: { lineStyle: { color: 'rgba(100,160,255,0.2)' } }, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 10 } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(100,160,255,0.1)' } }, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 10 } },
      series: [
        { 
          name: '偏航报警', 
          type: 'line', 
          smooth: true, 
          data: [18, 12, 15, 20, 14, 11, 8], 
          lineStyle: { color: '#f6a816', width: 2 }, 
          itemStyle: { color: '#f6a816' }, 
          symbol: 'circle', 
          symbolSize: 6 
        },
        { 
          name: '超高报警', 
          type: 'line', 
          smooth: true, 
          data: [10, 8, 12, 9, 7, 6, 6], 
          lineStyle: { color: '#6dc8ec', width: 2 }, 
          itemStyle: { color: '#6dc8ec' }, 
          symbol: 'circle', 
          symbolSize: 6 
        },
      ],
    })
  }
}
</script>

<style scoped lang="scss">
.monitor-detail-page {
  width: 100%;
  height: 100vh;
  background: linear-gradient(180deg, #0a1e3d 0%, #0d2b5e 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-header {
  height: 60px;
  background: rgba(13, 31, 60, 0.95);
  border-bottom: 1px solid rgba(100, 160, 255, 0.12);
  display: flex;
  align-items: center;
  padding: 0 20px;
  flex-shrink: 0;
  
  .header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    
    .page-title {
      font-size: 18px;
      font-weight: bold;
      color: #fff;
      margin: 0;
    }
  }
}

.page-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  min-height: 0;
  overflow: hidden;
}

/* 三栏主内容行 */
.panel-row {
  display: flex;
  gap: 12px;
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
}

.panel-row > .panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  overflow: hidden;
  
  &.monitor-left {
    width: 440px;
    flex-shrink: 0;
  }
  
  &.monitor-center {
    flex: 1;
    min-width: 0;
  }
  
  &.monitor-right {
    width: 460px;
    flex-shrink: 0;
  }
}

.dark-card {
  background: linear-gradient(180deg, rgba(13, 31, 60, 0.95), rgba(10, 22, 40, 0.98));
  border: 1px solid rgba(100, 160, 255, 0.12);
  border-radius: 8px;
  padding: 10px;
}

.card-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  
  .card-title {
    font-size: 15px;
    font-weight: 700;
    color: #fff;
  }
}

.monitor-device-card { flex: 0 1 auto; display: flex; flex-direction: column; overflow: hidden; }
.alarm-stats-card { flex: 1; min-height: 0; }
.monitor-map-card { flex: 1; min-height: 200px; display: flex; flex-direction: column; position: relative; }

.device-list {
  flex: 1; overflow-y: auto; margin-top: 8px;
  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-thumb { background: rgba(91,143,249,0.4); border-radius: 3px; }
}

.dark-table {
  width: 100%; border-collapse: collapse; font-size: 12px;
  th {
    padding: 8px 6px; text-align: left; color: rgba(255,255,255,0.6);
    background: rgba(91,143,249,0.08); border-bottom: 1px solid rgba(100,160,255,0.15);
    font-weight: 500; white-space: nowrap;
  }
  td {
    padding: 7px 6px; color: rgba(255,255,255,0.75);
    border-bottom: 1px solid rgba(100,160,255,0.08);
  }
  tr:hover td { background: rgba(91,143,249,0.06); }
}

.device-footer {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 0 2px; border-top: 1px solid rgba(100,160,255,0.1); margin-top: 8px;
  font-size: 12px; color: rgba(255,255,255,0.5);
  b { color: #5b8ff9; }
  .link-btn { font-size: 12px; color: #5b8ff9; cursor: pointer; text-decoration: none; &:hover { text-decoration: underline; } }
}

.alarm-cards {
  display: flex; gap: 12px; margin: 8px 0;
}
.alarm-card {
  flex: 1; padding: 10px; border-radius: 6px;
  background: rgba(91,143,249,0.06); border: 1px solid rgba(100,160,255,0.1);
  text-align: center;
}
.alarm-label { font-size: 11px; color: rgba(255,255,255,0.5); margin-bottom: 4px; }
.alarm-value {
  font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums;
  &.blue { color: #5b8ff9; }
  &.cyan { color: #6dc8ec; }
  &.green { color: #5ad8a6; }
}

.alarm-chart-legend {
  display: flex; gap: 16px; font-size: 11px; color: rgba(255,255,255,0.5); margin-bottom: 6px;
  .legend-dot {
    display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; vertical-align: middle;
    &.red { background: #e86452; }
    &.blue { background: #5b8ff9; }
    &.orange { background: #f6a816; }
    &.green { background: #5ad8a6; }
  }
}

.chart-section-title {
  font-size: 13px; color: rgba(255,255,255,0.7); font-weight: 500; margin: 4px 0 0;
}

/* 称重统计样式 */
.weigh-alarm-card { flex: 1; min-height: 0; overflow: hidden; }
.weigh-alarm-cards {
  display: flex; gap: 12px; margin: 8px 0;
}
.weigh-alarm-card {
  flex: 1; padding: 10px; border-radius: 6px;
  background: rgba(91,143,249,0.06); border: 1px solid rgba(100,160,255,0.1);
  text-align: center;
}
.weigh-alarm-label { font-size: 11px; color: rgba(255,255,255,0.5); margin-bottom: 4px; }
.weigh-alarm-value {
  font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums;
  &.blue { color: #5b8ff9; }
  &.cyan { color: #6dc8ec; }
  &.green { color: #5ad8a6; }
}
.weigh-alarm-chart-legend {
  display: flex; gap: 16px; font-size: 11px; color: rgba(255,255,255,0.5); margin-bottom: 6px;
  .legend-dot {
    display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; vertical-align: middle;
    &.red { background: #e86452; }
  }
}
.weigh-alarm-trend-chart { height: 140px; }

/* 防撞统计样式 */
.collision-alarm-card { flex: 1; min-height: 0; overflow: hidden; margin-top: 12px; }
.collision-alarm-cards {
  display: flex; gap: 8px; margin: 8px 0; flex-wrap: wrap;
}
.collision-alarm-card {
  flex: 1; min-width: 80px; padding: 8px; border-radius: 6px;
  background: rgba(91,143,249,0.06); border: 1px solid rgba(100,160,255,0.1);
  text-align: center;
}
.collision-alarm-label { font-size: 10px; color: rgba(255,255,255,0.5); margin-bottom: 4px; }
.collision-alarm-value {
  font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums;
  &.blue { color: #5b8ff9; }
  &.orange { color: #f6a816; }
  &.cyan { color: #6dc8ec; }
  &.green { color: #5ad8a6; }
}
.collision-alarm-chart-legend {
  display: flex; gap: 16px; font-size: 11px; color: rgba(255,255,255,0.5); margin-bottom: 6px;
  .legend-dot {
    display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; vertical-align: middle;
    &.orange { background: #f6a816; }
    &.cyan { background: #6dc8ec; }
  }
}
.collision-alarm-trend-chart { height: 140px; }
.alarm-trend-chart { height: 140px; }
.alarm-footer {
  display: flex; justify-content: flex-end; margin-top: 6px;
  .link-btn { font-size: 12px; color: #5b8ff9; cursor: pointer; &:hover { text-decoration: underline; } }
}

.monitor-map-toolbar {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 8px;
  
  .map-layer-tabs-row {
    display: flex;
    justify-content: center;
    align-items: center;
  }
  
  .map-layer-tabs {
    display: flex;
    gap: 4px;
    
    .layer-tab {
      padding: 6px 16px;
      border-radius: 4px;
      background: rgba(0, 20, 40, 0.4);
      border: 1px solid rgba(100, 160, 255, 0.15);
      color: rgba(255, 255, 255, 0.7);
      cursor: pointer;
      font-size: 13px;
      transition: all 0.3s ease;
      
      &.active {
        background: rgba(0, 180, 255, 0.2);
        border-color: #00b4ff;
        color: #fff;
      }
      
      &:hover:not(.active) {
        border-color: rgba(0, 180, 255, 0.5);
      }
    }
  }
  
  .map-controls-row {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 12px;
  }
  
  .map-type-toggle {
    display: flex;
    gap: 4px;
    
    span {
      padding: 4px 12px;
      border-radius: 4px;
      background: rgba(0, 20, 40, 0.4);
      border: 1px solid rgba(100, 160, 255, 0.15);
      color: rgba(255, 255, 255, 0.7);
      cursor: pointer;
      font-size: 12px;
      transition: all 0.3s ease;
      
      &.active {
        background: rgba(0, 180, 255, 0.2);
        border-color: #00b4ff;
        color: #fff;
      }
      
      &:hover:not(.active) {
        border-color: rgba(0, 180, 255, 0.5);
      }
    }
  }
  
  .map-selector {
    position: relative;
    min-width: 120px;
    
    .selector-text {
      display: block;
      padding: 4px 24px 4px 12px;
      background: rgba(0, 20, 40, 0.4);
      border: 1px solid rgba(100, 160, 255, 0.15);
      border-radius: 4px;
      color: rgba(255, 255, 255, 0.9);
      font-size: 12px;
      cursor: pointer;
    }
    
    .selector-arrow {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      color: rgba(255, 255, 255, 0.7);
      font-size: 10px;
      transition: transform 0.3s ease;
      
      &.open {
        transform: translateY(-50%) rotate(180deg);
      }
    }
    
    .city-dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      background: rgba(13, 31, 60, 0.98);
      border: 1px solid rgba(100, 160, 255, 0.2);
      border-radius: 4px;
      max-height: 200px;
      overflow-y: auto;
      z-index: 100;
      
      .dropdown-item {
        padding: 6px 12px;
        color: rgba(255, 255, 255, 0.85);
        font-size: 12px;
        cursor: pointer;
        transition: background 0.2s ease;
        
        &:hover {
          background: rgba(0, 180, 255, 0.1);
        }
        
        &.active {
          background: rgba(0, 180, 255, 0.2);
          color: #fff;
        }
      }
    }
  }
}

.bridge-monitor-stats {
  position: relative;
  margin-bottom: 8px;
}
.structure-type-tabs {
  display: flex; justify-content: center;
  gap: 2px;
  background: rgba(10,22,40,0.85);
  border: 1px solid rgba(100,160,255,0.2);
  border-radius: 4px; padding: 2px;
  margin-bottom: 8px;
}
.structure-tab {
  padding: 4px 14px; font-size: 12px;
  color: rgba(255,255,255,0.5);
  border-radius: 2px; cursor: default;
  transition: all 0.2s;
  user-select: none;
}
.structure-tab.active {
  background: rgba(91,143,249,0.3);
  color: #5b8ff9;
  font-weight: 600;
}
.structure-tab.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.bridge-monitor-stats {
  position: relative;
  margin-bottom: 8px;
  .bridge-stats-card {
    background: rgba(12, 30, 65, 0.85); border: 1px solid rgba(42, 100, 255, 0.25);
    border-radius: 6px; padding: 12px 16px; display: flex; flex-direction: column;
  }
  .bridge-stats-grid {
    display: flex; flex-wrap: wrap; gap: 8px 16px; flex: 1;
  }
  .bridge-stat-item {
    min-width: 80px;
    .bridge-stat-label { font-size: 12px; color: rgba(255,255,255,0.65); margin-bottom: 4px; }
    .bridge-stat-value { font-size: 20px; font-weight: 600; line-height: 1.2;
      &.blue { color: #5b8ff9; }
      &.cyan { color: #5ad8a6; }
      &.green { color: #5ad8a6; }
      &.orange { color: #f6a816; }
      &.purple { color: #c477eb; }
    }
    .bridge-stat-unit { font-size: 12px; font-weight: 400; opacity: 0.7; }
  }
  .bridge-stats-footer {
    text-align: right; margin-top: 8px;
    .bridge-detail-btn {
      font-size: 12px; color: #5b8ff9; cursor: pointer;
      &:hover { color: #7ba7ff; text-decoration: underline; }
    }
  }
}

.map-placeholder { flex: 1; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
.map-placeholder .amap-container {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.time-flow-chart { height: 130px; }

/* 地图图例覆盖层（在地图右上角内部展示） */
.map-legend-overlay {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 10;
  background: rgba(10,22,40,0.92);
  border: 1px solid rgba(100,160,255,0.2);
  border-radius: 6px;
  padding: 10px;
  max-width: 200px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.legend-checkbox-panel {
  display: flex; flex-direction: column; gap: 4px;
}
.checkbox-item {
  display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;
}
.custom-checkbox {
  width: 14px; height: 14px; border-radius: 3px; flex-shrink: 0;
  border: 1.5px solid rgba(255,255,255,0.3); display: flex; align-items: center; justify-content: center;
  transition: all 0.2s;
  &.checked { border-color: #5b8ff9; background: rgba(91,143,249,0.15); }
}
.check-icon { width: 10px; height: 10px; }
.legend-line {
  width: 20px; height: 3px; border-radius: 2px; flex-shrink: 0;
}
.checkbox-label {
  font-size: 12px; color: rgba(255,255,255,0.7);
}
.legend-control-panel {
  display: flex; flex-direction: row; align-items: flex-start; gap: 10px;
}
.sub-layer-btns {
  display: flex; flex-direction: column; gap: 6px;
  .radio-item {
    display: flex; align-items: center; gap: 4px; font-size: 11px;
    color: rgba(255,255,255,0.5); cursor: pointer; transition: color 0.2s;
    &:hover { color: rgba(255,255,255,0.8); }
    &.selected { color: #5b8ff9; }
  }
  .radio-dot {
    width: 10px; height: 10px; border-radius: 50%;
    border: 1.5px solid rgba(255,255,255,0.3); position: relative;
    &::after { content: ''; position: absolute; inset: 1.5px; border-radius: 50%; background: transparent; transition: background 0.2s; }
  }
  .radio-item.selected .radio-dot {
    border-color: #5b8ff9;
    &::after { background: #5b8ff9; }
  }
}
.link-btn { font-size: 12px; color: #5b8ff9; cursor: pointer; text-decoration: none; &:hover { text-decoration: underline; } }

.map-info-popup {
  background: rgba(13, 31, 60, 0.96); border: 1px solid rgba(91, 143, 249, 0.4);
  border-radius: 6px; padding: 10px 14px; min-width: 200px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
  .popup-row {
    display: flex; align-items: baseline; gap: 6px; padding: 3px 0;
    font-size: 12px;
  }
  .popup-label { color: rgba(255, 255, 255, 0.55); white-space: nowrap; &::after { content: '：'; } }
  .popup-value { color: #fff; font-weight: 500;
    &.grade { font-weight: 700; }
  }
  .popup-monitor-btn {
    font-size: 12px; color: #5b8ff9; cursor: pointer;
    padding: 3px 10px; border: 1px solid rgba(91,143,249,0.3); border-radius: 3px;
    &:hover { background: rgba(91,143,249,0.15); color: #7da8fb; }
  }
}

.device-detail-modal, .alarm-detail-modal, .road-device-detail-modal, .bridge-device-detail-modal, .tunnel-device-detail-modal {
  :deep(.ant-modal-content) {
    background: linear-gradient(180deg, #0d1f3c, #0a1628);
    border: 1px solid rgba(100,160,255,0.15); border-radius: 10px;
  }
  :deep(.ant-modal-header) {
    background: transparent; border-bottom: 1px solid rgba(100,160,255,0.1);
    .ant-modal-title { color: rgba(255,255,255,0.9); font-size: 16px; font-weight: 600; }
  }
  :deep(.ant-modal-close) { color: rgba(255,255,255,0.4); &:hover { color: rgba(255,255,255,0.8); } }
  :deep(.ant-modal-body) { padding: 16px 20px; }
  :deep(.ant-table) {
    background: transparent; color: rgba(255,255,255,0.75);
    .ant-table-thead > tr > th {
      background: rgba(91,143,249,0.08); color: rgba(255,255,255,0.6);
      border-bottom: 1px solid rgba(100,160,255,0.15);
    }
    .ant-table-tbody > tr > td {
      background: transparent; color: rgba(255,255,255,0.75);
      border-bottom: 1px solid rgba(100,160,255,0.08);
    }
    .ant-table-tbody > tr:hover > td {
      background: rgba(91,143,249,0.06) !important;
    }
    .ant-table-placeholder { background: transparent; }
    .ant-empty-description { color: rgba(255,255,255,0.35); }
  }
}

/* 称重详情汇总弹窗样式 */
.weigh-summary-modal {
  :deep(.ant-modal-content) {
    background: #fff !important;
  }
  
  :deep(.ant-modal-header) {
    background: transparent !important;
    border-bottom: 1px solid #e8e8e8 !important;
    
    .ant-modal-title {
      color: #333 !important;
    }
  }
  
  :deep(.ant-modal-close) {
    color: #666 !important;
    
    &:hover {
      color: #333 !important;
    }
  }
  
  :deep(.ant-modal-body) {
    padding: 20px !important;
    background: #fff !important;
  }
}

.weigh-summary-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.weigh-summary-table {
  width: 100%;
  border-collapse: collapse;
  
  thead tr {
    background: #f5f5f5;
  }
  
  th {
    padding: 12px 16px;
    text-align: center;
    color: #333;
    font-size: 14px;
    font-weight: 600;
    border-bottom: 2px solid #e8e8e8;
  }
  
  tbody tr {
    border-bottom: 1px solid #e8e8e8;
    transition: background 0.2s;
    
    &:hover {
      background: #f0f7ff;
    }
  }
  
  td {
    padding: 12px 16px;
    text-align: center;
    color: #333;
    font-size: 14px;
  }
}

.weigh-summary-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  
  .total-count {
    color: #666;
    font-size: 13px;
  }
  
  :deep(.ant-pagination) {
    .ant-pagination-item {
      background: #fff;
      border-color: #d9d9d9;
      
      a {
        color: rgba(0, 0, 0, 0.85);
      }
      
      &.ant-pagination-item-active {
        background: #5b8ff9;
        border-color: #5b8ff9;
        
        a {
          color: #fff;
        }
      }
    }
    
    .ant-pagination-prev,
    .ant-pagination-next {
      button {
        background: #fff;
        border-color: #d9d9d9;
        color: rgba(0, 0, 0, 0.85);
      }
    }
  }
}

/* 防撞详情汇总弹窗样式 */
.collision-summary-modal {
  :deep(.ant-modal-content) {
    background: #fff !important;
  }
  
  :deep(.ant-modal-header) {
    background: transparent !important;
    border-bottom: 1px solid #e8e8e8 !important;
    
    .ant-modal-title {
      color: #333 !important;
    }
  }
  
  :deep(.ant-modal-close) {
    color: #666 !important;
    
    &:hover {
      color: #333 !important;
    }
  }
  
  :deep(.ant-modal-body) {
    padding: 20px !important;
    background: #fff !important;
  }
}

.collision-summary-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.collision-summary-table {
  width: 100%;
  border-collapse: collapse;
  
  thead tr {
    background: #f5f5f5;
  }
  
  th {
    padding: 12px 16px;
    text-align: center;
    color: #333;
    font-size: 14px;
    font-weight: 600;
    border-bottom: 2px solid #e8e8e8;
  }
  
  tbody tr {
    border-bottom: 1px solid #e8e8e8;
    transition: background 0.2s;
    
    &:hover {
      background: #f0f7ff;
    }
  }
  
  td {
    padding: 12px 16px;
    text-align: center;
    color: #333;
    font-size: 14px;
  }
}

.collision-summary-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  
  .total-count {
    color: #666;
    font-size: 13px;
  }
  
  :deep(.ant-pagination) {
    .ant-pagination-item {
      background: #fff;
      border-color: #d9d9d9;
      
      a {
        color: rgba(0, 0, 0, 0.85);
      }
      
      &.ant-pagination-item-active {
        background: #5b8ff9;
        border-color: #5b8ff9;
        
        a {
          color: #fff;
        }
      }
    }
    
    .ant-pagination-prev,
    .ant-pagination-next {
      button {
        background: #fff;
        border-color: #d9d9d9;
        color: rgba(0, 0, 0, 0.85);
      }
    }
  }
}

/* 物联监测列表 */
.iot-alert-list-section {
  flex-shrink: 0;
  height: 240px;
  display: flex;
  flex-direction: column;
  background: rgba(13,31,60,0.6);
  border: 1px solid rgba(100,160,255,0.15);
  border-radius: 6px;
  overflow: hidden;
}
.iot-alert-list-tabs {
  display: flex;
  gap: 4px;
  padding: 6px 10px 0;
  flex-shrink: 0;
}
.iot-alert-tab {
  padding: 4px 16px;
  font-size: 16px;
  color: rgba(255,255,255,0.5);
  background: transparent;
  border: 1px solid transparent;
  border-bottom: none;
  border-radius: 4px 4px 0 0;
  cursor: pointer;
  transition: all 0.2s;
}
.iot-alert-tab:hover {
  color: rgba(255,255,255,0.8);
}
.iot-alert-tab.active {
  color: #5b8ff9;
  background: rgba(91,143,249,0.12);
  border: 1px solid rgba(91,143,249,0.3);
  border-bottom-color: transparent;
  font-weight: 600;
}
.iot-alert-table-wrap {
  flex: 1;
  overflow-y: auto;
  overflow-x: auto;
  &::-webkit-scrollbar { width: 6px; height: 6px; }
  &::-webkit-scrollbar-thumb { background: rgba(91,143,249,0.4); border-radius: 3px; }
}
.iot-alert-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  table-layout: auto;
  thead {
    position: sticky;
    top: 0;
    z-index: 2;
    tr {
      th {
        background: rgba(20,40,70,0.95);
        color: rgba(255,255,255,0.85);
        font-weight: 500;
        padding: 6px 10px;
        text-align: left;
        white-space: nowrap;
        border-bottom: 1px solid rgba(100,160,255,0.2);
      }
    }
  }
  tbody {
    tr {
      &:nth-child(odd) { background: rgba(13,31,60,0.3); }
      &:nth-child(even) { background: rgba(13,31,60,0.15); }
      &:hover { background: rgba(91,143,249,0.12); }
      td {
        padding: 5px 10px;
        color: rgba(255,255,255,0.75);
        white-space: nowrap;
        border-bottom: 1px solid rgba(100,160,255,0.06);
      }
    }
  }
}
.view-btn {
  color: #5b8ff9 !important;
  font-size: 13px !important;
  padding: 0 4px !important;
  &:hover { color: #7baaf7 !important; }
}
.alert-level-tag {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 13px;
  white-space: nowrap;
  &.level-1 { color: #ff4d4f; background: rgba(255,77,79,0.15); border: 1px solid rgba(255,77,79,0.3); }
  &.level-2 { color: #faad14; background: rgba(250,173,20,0.15); border: 1px solid rgba(250,173,20,0.3); }
  &.level-3 { color: #52c41a; background: rgba(82,196,26,0.15); border: 1px solid rgba(82,196,26,0.3); }
}
.status-tag {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 13px;
  white-space: nowrap;
  &.status-done { color: #52c41a; background: rgba(82,196,26,0.15); border: 1px solid rgba(82,196,26,0.3); }
  &.status-undone { color: #faad14; background: rgba(250,173,20,0.15); border: 1px solid rgba(250,173,20,0.3); }
  &.status-overweight { color: #e86452; background: rgba(232,100,82,0.15); border: 1px solid rgba(232,100,82,0.3); }
  &.status-normal { color: #5ad8a6; background: rgba(90,216,166,0.15); border: 1px solid rgba(90,216,166,0.3); }
  &.status-deviation { color: #f6a816; background: rgba(246,168,22,0.15); border: 1px solid rgba(246,168,22,0.3); }
  &.status-overheight { color: #6dc8ec; background: rgba(109,200,236,0.15); border: 1px solid rgba(109,200,236,0.3); }
}

/* 详情信息网格 */
.detail-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px 24px;
  padding: 8px 0;
}
.detail-item {
  display: flex;
  align-items: center;
  font-size: 14px;
}
.detail-item.full {
  grid-column: 1 / -1;
}
.detail-item label {
  color: rgba(255,255,255,0.5);
  min-width: 100px;
  flex-shrink: 0;
}
.detail-item span {
  color: rgba(255,255,255,0.9);
}

/* 物联监测详情弹窗样式 */
.iot-alert-detail-modal .ant-modal-content {
  background: linear-gradient(180deg, #0b1a2e 0%, #0f2442 50%, #0b1a2e 100%) !important;
  border: 1px solid rgba(64,158,255,0.3) !important;
  box-shadow: 0 0 40px rgba(64,158,255,0.2), inset 0 0 60px rgba(0,100,200,0.1) !important;
}
.iot-alert-detail-modal .ant-modal-header {
  background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, transparent 50%, rgba(64,158,255,0.1) 100%) !important;
  border-bottom: 2px solid rgba(64,158,255,0.4) !important;
  padding: 18px 24px !important;
}
.iot-alert-detail-modal .ant-modal-title {
  color: #fff !important;
  font-size: 24px !important;
  font-weight: bold !important;
  text-shadow: 0 0 10px rgba(64,158,255,0.5) !important;
  letter-spacing: 2px !important;
}
.iot-alert-detail-modal .ant-modal-close {
  color: rgba(255,255,255,0.7) !important;
  &:hover { color: #409eff !important; text-shadow: 0 0 8px rgba(64,158,255,0.8) !important; }
}
.iot-alert-detail-modal .ant-modal-body {
  padding: 24px !important;
  max-height: calc(100vh - 220px) !important;
  overflow-y: auto !important;
  background: radial-gradient(ellipse at center, rgba(64,158,255,0.05) 0%, transparent 70%) !important;
}
.iot-alert-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.iot-alert-form .form-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}
.iot-alert-form .form-item {
  display: flex;
  align-items: center;
  min-height: 40px;
}
.iot-alert-form .form-item label {
  color: rgba(255,255,255,0.85) !important;
  font-size: 15px !important;
  white-space: nowrap;
  margin-right: 12px;
  min-width: 110px;
  text-align: right;
}
.iot-alert-form .form-item span {
  color: #fff !important;
  font-size: 15px !important;
  flex: 1;
  word-break: break-all;
}
.modal-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid rgba(64,158,255,0.2);
}
.modal-footer .ant-btn {
  background: linear-gradient(180deg, rgba(64,158,255,0.2) 0%, rgba(64,158,255,0.1) 100%) !important;
  border: 1px solid rgba(64,158,255,0.4) !important;
  color: #fff !important;
  font-size: 15px !important;
  padding: 8px 24px !important;
  transition: all 0.3s ease !important;
  &:hover {
    background: linear-gradient(180deg, rgba(64,158,255,0.3) 0%, rgba(64,158,255,0.2) 100%) !important;
    border-color: rgba(64,158,255,0.6) !important;
    box-shadow: 0 0 15px rgba(64,158,255,0.3) !important;
  }
}
</style>
