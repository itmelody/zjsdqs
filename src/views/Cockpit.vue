<template>
  <div class="cockpit-page">
    <!-- 顶部子导航 -->
    <div class="cockpit-header">
      <div class="cockpit-tabs">
        <!-- 风险提示按钮 -->
        <div class="risk-hint-btn" @click="showTrendRiskModal = true">
          <span class="risk-hint-icon">!</span>提醒
        </div>
        <div class="cockpit-tab" :class="{ active: cockpitTab === 'summary' }" @click="cockpitTab = 'summary'">总览</div>
        <div class="cockpit-tab" :class="{ active: cockpitTab === 'facility' }" @click="cockpitTab = 'facility'">设施概览</div>
        <div class="cockpit-tab" :class="{ active: cockpitTab === 'industry' }" @click="cockpitTab = 'industry'">行业概况</div>
        <div class="cockpit-tab" :class="{ active: cockpitTab === 'monitor' }" @click="cockpitTab = 'monitor'">隐患排查</div>
        <div class="cockpit-tab" :class="{ active: cockpitTab === 'project' }" @click="cockpitTab = 'project'">项目管理</div>
        <div class="cockpit-tab" :class="{ active: cockpitTab === 'emergency' }" @click="cockpitTab = 'emergency'">应急处置</div>
      </div>
      <div class="cockpit-center">
        <div class="cockpit-title">浙江省城市道桥隧安全监管</div>
        <div class="cockpit-backup-tabs">
          <div class="cockpit-tab" :class="{ active: cockpitTab === 'trend' }" @click="cockpitTab = 'trend'">总体态势（备用）</div>
          <div class="cockpit-tab" :class="{ active: cockpitTab === 'overview' }" @click="cockpitTab = 'overview'">行业概况（备用）</div>
        </div>
      </div>
      <div class="cockpit-nav">
        <span class="nav-link" @click="handleGoToDashboard">工作台</span>
        <span class="nav-link" @click="router.push('/portal')">统一入口</span>
      </div>
    </div>

    <!-- 总览主体内容区 -->
    <div class="cockpit-body" v-show="cockpitTab === 'summary'">
      <!-- 左侧面板 -->
      <div class="panel panel-left">
        <!-- 设施概况 -->
        <div class="card dark-card stat-card-compact">
          <div class="card-title-row">
            <div class="card-title">设施概况</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid-vertical">
              <div class="stat-block">
                <div class="stat-label">道路总长</div>
                <div class="stat-value blue">{{ summaryData.facility.roadLength }}<span class="stat-unit"> km</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">桥梁总数</div>
                <div class="stat-value cyan">{{ summaryData.facility.bridgeCount }}<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">隧道总数</div>
                <div class="stat-value green">{{ summaryData.facility.tunnelCount }}<span class="stat-unit"> 座</span></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 机构人员 -->
        <div class="card dark-card stat-card-compact">
          <div class="card-title-row">
            <div class="card-title">机构人员</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">日常养护单位数</div>
                <div class="stat-value blue">{{ summaryData.org.maintenanceOrgCount }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">从业人员总数</div>
                <div class="stat-value cyan">{{ summaryData.org.maintenancePersonnel }}<span class="stat-unit"> 人</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">今日在岗人数</div>
                <div class="stat-value green">{{ summaryData.org.maintenanceOnDuty }}<span class="stat-unit"> 人</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">检测单位数</div>
                <div class="stat-value blue">{{ summaryData.org.testingOrgCount }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">从业人员总数</div>
                <div class="stat-value cyan">{{ summaryData.org.testingPersonnel }}<span class="stat-unit"> 人</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">安全评估单位数</div>
                <div class="stat-value blue">{{ summaryData.org.assessmentOrgCount }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">从业人员总数</div>
                <div class="stat-value cyan">{{ summaryData.org.assessmentPersonnel }}<span class="stat-unit"> 人</span></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 安全动态 -->
        <div class="card dark-card stat-card-compact">
          <div class="card-title-row">
            <div class="card-title">安全动态</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">问题总数</div>
                <div class="stat-value red">{{ summaryData.safety.totalProblems }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">整改数</div>
                <div class="stat-value green">{{ summaryData.safety.resolved }}<span class="stat-unit"> 个</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">今日新增问题数</div>
                <div class="stat-value red">{{ summaryData.safety.todayNewProblems }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">今日整改数</div>
                <div class="stat-value green">{{ summaryData.safety.todayResolved }}<span class="stat-unit"> 个</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间地图区（同总体态势） -->
      <div class="panel panel-center">
        <div class="card dark-card map-card">
          <!-- 地图标题 -->
          <div class="map-title">浙江省城市道桥隧安全监管</div>
          <div class="map-toolbar">
            <div class="map-type-toggle" @click="toggleMapType">
              <span :class="{ active: mapStyle === 'standard' }">标准地图</span>
              <span :class="{ active: mapStyle === 'satellite' }">卫星地图</span>
            </div>
            <div class="map-selector" @click="showCityDropdown = !showCityDropdown">
              <span class="selector-text">{{ currentCity }}</span>
              <span class="selector-arrow" :class="{ open: showCityDropdown }">&#9662;</span>
              <div class="city-dropdown" v-show="showCityDropdown" @click.stop>
                <div class="dropdown-item" :class="{ active: currentCity === '浙江省' }" @click="selectCity('浙江省')">浙江省</div>
                <div class="dropdown-item" v-for="city in cityList" :key="city" :class="{ active: currentCity === city }" @click="selectCity(city)">
                  {{ city }}
                </div>
              </div>
            </div>
          </div>
          <div class="map-area">
            <!-- 静态地图 -->
            <div class="static-map-container trend-static-map">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
            </div>
          </div>

          <!-- 地图下方预警列表 -->
          <div class="summary-alert-list">
            <div class="summary-alert-tabs">
              <span class="summary-alert-tab" :class="{ active: summaryAlertTab === 'structure' }" @click="summaryAlertTab = 'structure'">结构安全报警</span>
              <span class="summary-alert-tab" :class="{ active: summaryAlertTab === 'weigh' }" @click="summaryAlertTab = 'weigh'">称重报警</span>
              <span class="summary-alert-tab" :class="{ active: summaryAlertTab === 'collision' }" @click="summaryAlertTab = 'collision'">防撞报警</span>
            </div>
            <div class="summary-alert-table-wrap">
              <!-- 结构安全报警列表 -->
              <table class="summary-alert-table structure-table" v-show="summaryAlertTab === 'structure'">
                <thead>
                  <tr>
                    <th>市区县</th>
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
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, idx) in summaryStructureAlertList" :key="idx">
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
                    <td><a-button size="small" type="link" class="view-btn" @click="viewSummaryIotAlertDetail(item)">查看</a-button></td>
                  </tr>
                </tbody>
              </table>
              <!-- 称重报警列表 -->
              <table class="summary-alert-table weigh-table" v-show="summaryAlertTab === 'weigh'">
                <thead>
                  <tr>
                    <th>市区县</th>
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
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, idx) in summaryWeighAlertList" :key="idx">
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
                    <td><a-button size="small" type="link" class="view-btn" @click="viewSummaryWeighDetail(item)">查看</a-button></td>
                  </tr>
                </tbody>
              </table>
              <!-- 防撞报警列表 -->
              <table class="summary-alert-table collision-table" v-show="summaryAlertTab === 'collision'">
                <thead>
                  <tr>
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
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, idx) in summaryCollisionAlertList" :key="idx">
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
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧面板 -->
      <div class="panel panel-right">
        <!-- 安全评估 -->
        <div class="card dark-card stat-card-compact">
          <div class="card-title-row">
            <div class="card-title">安全评估</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-item-large">
                  <div class="stat-label">应评数</div>
                  <div class="stat-value-large blue">{{ summaryData.assessment.shouldAssess }}<span class="stat-unit"> 个</span></div>
                </div>
                <div class="stat-item-large">
                  <div class="stat-label">已评数</div>
                  <div class="stat-value-large green">{{ summaryData.assessment.assessed }}<span class="stat-unit"> 个</span></div>
                </div>
                <div class="stat-item-large">
                  <div class="stat-label">评估完成率</div>
                  <div class="stat-value-large green">{{ summaryData.assessment.completionRate }}<span class="stat-unit"> %</span></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 设施检测 -->
          <div class="card-title-row" style="margin-top: 12px;">
            <div class="card-title">设施检测</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-item-large">
                  <div class="stat-label">检测完成率</div>
                  <div class="stat-value-large green">{{ summaryData.detection.completionRate }}<span class="stat-unit"> %</span></div>
                </div>
                <div class="stat-item-large">
                  <div class="stat-label">D级道路</div>
                  <div class="stat-value-large orange">{{ summaryData.detection.gradeDRoad }}<span class="stat-unit"> km</span></div>
                </div>
              </div>
              <div class="stat-block">
                <div class="stat-item-large">
                  <div class="stat-label">D、E级/不合格桥梁</div>
                  <div class="stat-value-large red">{{ summaryData.detection.deRisks }}<span class="stat-unit"> 座</span></div>
                </div>
                <div class="stat-item-large">
                  <div class="stat-label">D、E级隧道</div>
                  <div class="stat-value-large purple">{{ summaryData.detection.deTunnels }}<span class="stat-unit"> 座</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 项目管理 -->
        <div class="card dark-card stat-card-compact">
          <div class="card-title-row">
            <div class="card-title">项目管理</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">项目总数</div>
                <div class="stat-value blue">{{ summaryData.project.totalProjects }}<span class="stat-unit"> 个</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">已开工数</div>
                <div class="stat-value green">{{ summaryData.project.ongoingProjects }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">已完工数</div>
                <div class="stat-value orange">{{ summaryData.project.completedProjects }}<span class="stat-unit"> 个</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">项目总投资</div>
                <div class="stat-value orange">{{ summaryData.project.totalInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">累计完成投资</div>
                <div class="stat-value green">{{ summaryData.project.completedInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 总体态势主体内容区 -->
    <div class="cockpit-body" v-show="overviewActive || cockpitTab === 'trend'">
      <!-- 左侧面板 -->
      <div class="panel panel-left">
        <!-- ===== 总体态势：隐患排查 ===== -->
        <template v-if="cockpitTab === 'trend'">
          <!-- 隐患排查卡片 -->
          <div class="card dark-card stat-card-compact trend-clickable-card" :class="{ 'trend-card-highlighted': trendActiveModule === 'hazard' }" @click="cockpitTab = 'monitor'">
            <div class="card-title-row">
              <div class="card-title">隐患排查</div>
            </div>
            <div class="trend-hazard-tabs">
              <span class="hazard-tab" :class="{ active: hazardTab === '桥梁' }" @click.stop="hazardTab = '桥梁'">桥梁</span>
              <span class="hazard-tab" :class="{ active: hazardTab === '道路' }" @click.stop="hazardTab = '道路'">道路</span>
              <span class="hazard-tab" :class="{ active: hazardTab === '隧道' }" @click.stop="hazardTab = '隧道'">隧道</span>
            </div>
            <div class="road-stats compact" v-show="hazardTab === '桥梁'">
              <!-- 物联监管 -->
              <div class="hazard-module-title">物联监管</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">接入桥梁数</div><div class="stat-value blue">3,908<span class="stat-unit"> 座</span></div></div>
                <div class="stat-block"><div class="stat-label">报警总数</div><div class="stat-value yellow">526<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">已处置数</div><div class="stat-value cyan">481<span class="stat-unit"> 个</span></div></div>
              </div>
              <!-- 设施检测 -->
              <div class="hazard-module-title">设施检测</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">应检数</div><div class="stat-value blue">3,908<span class="stat-unit"> 座</span></div></div>
                <div class="stat-block"><div class="stat-label">已检数</div><div class="stat-value green">3,878<span class="stat-unit"> 座</span></div></div>
                <div class="stat-block"><div class="stat-label">风险总数</div><div class="stat-value yellow">128<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">已处置数</div><div class="stat-value cyan">95<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">D/E级、不合格桥梁数</div><div class="stat-value red">128<span class="stat-unit"> 座</span></div></div>
              </div>
              <!-- 日常巡检 -->
              <div class="hazard-module-title">日常巡检</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">排查总数</div><div class="stat-value blue">3,908</div></div>
                <div class="stat-block"><div class="stat-label">排查已完成</div><div class="stat-value green">3,878</div></div>
                <div class="stat-block"><div class="stat-label">整改中重大隐患数</div><div class="stat-value orange">15<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">整改中隐患数</div><div class="stat-value yellow">33<span class="stat-unit"> 个</span></div></div>
              </div>
              <!-- 安全评估 -->
              <div class="hazard-module-title">安全评估</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">应评数</div><div class="stat-value blue">3,908</div></div>
                <div class="stat-block"><div class="stat-label">已评数</div><div class="stat-value green">3,878</div></div>
                <div class="stat-block"><div class="stat-label">整改中重大隐患数</div><div class="stat-value red">15<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">整改中隐患数</div><div class="stat-value yellow">33<span class="stat-unit"> 个</span></div></div>
              </div>
            </div>
            <div class="road-stats compact" v-show="hazardTab === '道路'">
              <!-- 物联监管 -->
              <div class="hazard-module-title">物联监管</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">接入道路数</div><div class="stat-value blue">1,256<span class="stat-unit"> 条</span></div></div>
                <div class="stat-block"><div class="stat-label">报警总数</div><div class="stat-value yellow">312<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">已处置数</div><div class="stat-value cyan">289<span class="stat-unit"> 个</span></div></div>
              </div>
              <!-- 设施检测 -->
              <div class="hazard-module-title">设施检测</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">应检数</div><div class="stat-value blue">1,256<span class="stat-unit"> 条</span></div></div>
                <div class="stat-block"><div class="stat-label">已检数</div><div class="stat-value green">1,198<span class="stat-unit"> 条</span></div></div>
                <div class="stat-block"><div class="stat-label">风险总数</div><div class="stat-value yellow">86<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">已处置数</div><div class="stat-value cyan">72<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">D级道路数</div><div class="stat-value red">58<span class="stat-unit"> 条</span></div></div>
              </div>
              <!-- 日常巡检 -->
              <div class="hazard-module-title">日常巡检</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">排查总数</div><div class="stat-value blue">1,256<span class="stat-unit"> 条</span></div></div>
                <div class="stat-block"><div class="stat-label">排查已完成</div><div class="stat-value green">1,198<span class="stat-unit"> 条</span></div></div>
                <div class="stat-block"><div class="stat-label">整改中重大隐患数</div><div class="stat-value orange">8<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">整改中隐患数</div><div class="stat-value yellow">22<span class="stat-unit"> 个</span></div></div>
              </div>
              <!-- 安全评估 -->
              <div class="hazard-module-title">安全评估</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">应评数</div><div class="stat-value blue">1,256</div></div>
                <div class="stat-block"><div class="stat-label">已评数</div><div class="stat-value green">1,198</div></div>
                <div class="stat-block"><div class="stat-label">整改中重大隐患数</div><div class="stat-value red">8<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">整改中隐患数</div><div class="stat-value yellow">22<span class="stat-unit"> 个</span></div></div>
              </div>
            </div>
            <div class="road-stats compact" v-show="hazardTab === '隧道'">
              <!-- 物联监管 -->
              <div class="hazard-module-title">物联监管</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">接入隧道数</div><div class="stat-value blue">436<span class="stat-unit"> 座</span></div></div>
                <div class="stat-block"><div class="stat-label">报警总数</div><div class="stat-value yellow">186<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">已处置数</div><div class="stat-value cyan">172<span class="stat-unit"> 个</span></div></div>
              </div>
              <!-- 设施检测 -->
              <div class="hazard-module-title">设施检测</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">应检数</div><div class="stat-value blue">436<span class="stat-unit"> 座</span></div></div>
                <div class="stat-block"><div class="stat-label">已检数</div><div class="stat-value green">418<span class="stat-unit"> 座</span></div></div>
                <div class="stat-block"><div class="stat-label">风险总数</div><div class="stat-value yellow">42<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">已处置数</div><div class="stat-value cyan">35<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">D/E级、不合格隧道数</div><div class="stat-value red">18<span class="stat-unit"> 座</span></div></div>
              </div>
              <!-- 日常巡检 -->
              <div class="hazard-module-title">日常巡检</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">排查总数</div><div class="stat-value blue">436</div></div>
                <div class="stat-block"><div class="stat-label">排查已完成</div><div class="stat-value green">418</div></div>
                <div class="stat-block"><div class="stat-label">整改中重大隐患数</div><div class="stat-value orange">5<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">整改中隐患数</div><div class="stat-value yellow">12<span class="stat-unit"> 个</span></div></div>
              </div>
              <!-- 安全评估 -->
              <div class="hazard-module-title">安全评估</div>
              <div class="stat-grid">
                <div class="stat-block"><div class="stat-label">应评数</div><div class="stat-value blue">436</div></div>
                <div class="stat-block"><div class="stat-label">已评数</div><div class="stat-value green">418</div></div>
                <div class="stat-block"><div class="stat-label">整改中重大隐患数</div><div class="stat-value red">5<span class="stat-unit"> 个</span></div></div>
                <div class="stat-block"><div class="stat-label">整改中隐患数</div><div class="stat-value yellow">12<span class="stat-unit"> 个</span></div></div>
              </div>
            </div>
          </div>
        </template>

        <!-- ===== 行业情况：主管单位 + 公安交警 + 日常养护单位（左侧） ===== -->
        <template v-else-if="cockpitTab === 'industry'">
        <!-- 上半部分：主管单位 + 公安交警 -->
        <div class="industry-top-group">
          <!-- 行业主管单位 -->
          <div class="card dark-card stat-card-compact industry-module-card">
            <div class="card-title-row">
              <div class="card-title">行业主管单位</div>
            </div>
            <div class="road-stats compact">
              <div class="stat-grid">
                <div class="stat-block" :class="{ 'indicator-active': activeIndustryModule === 'supervisor' && industryIndicatorType === 'unitCount' }" @click.stop="toggleIndustryModule('supervisor', 'unitCount')" @dblclick.stop="openSupervisorList(currentCityForMap)">
                  <div class="stat-label">单位总数</div>
                  <div class="stat-value blue">{{ industryData.supervisor.totalUnits }}<span class="stat-unit"> 个</span></div>
                </div>
              </div>
            </div>
          </div>
          <!-- 设施管理单位 -->
          <div class="card dark-card stat-card-compact industry-module-card">
            <div class="card-title-row">
              <div class="card-title">设施管理单位</div>
            </div>
            <div class="road-stats compact">
              <div class="stat-grid">
                <div class="stat-block" :class="{ 'indicator-active': activeIndustryModule === 'traffic' && industryIndicatorType === 'unitCount' }" @click.stop="toggleIndustryModule('traffic', 'unitCount')" @dblclick.stop="openTrafficList(currentCityForMap)">
                  <div class="stat-label">单位总数</div>
                  <div class="stat-value blue">{{ industryData.traffic.orgCount }}<span class="stat-unit"> 个</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- 下半部分：日常养护单位 -->
        <div class="card dark-card stat-card-compact industry-module-card">
          <div class="card-title-row">
            <div class="card-title">日常养护单位</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block" :class="{ 'indicator-active': activeEnterpriseCard === 'maintenance' && enterpriseIndicatorType === 'unitCount' }" @click.stop="toggleEnterpriseCard('maintenance', 'unitCount')" @dblclick.stop="openMaintenanceList(currentCityForMap)">
                <div class="stat-label">企业总数</div>
                <div class="stat-value blue">{{ enterpriseOverview.maintenanceUnits }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block" :class="{ 'indicator-active': activeEnterpriseCard === 'maintenance' && enterpriseIndicatorType === 'staffCount' }" @click.stop="toggleEnterpriseCard('maintenance', 'staffCount')">
                <div class="stat-label">从业人员总数</div>
                <div class="stat-value cyan">{{ enterpriseOverview.maintenanceStaff }}<span class="stat-unit"> 人</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">今日巡检人员数</div>
                <div class="stat-value green">{{ enterpriseOverview.maintenanceTodayInspectionStaff }}<span class="stat-unit"> 人</span></div>
              </div>
            </div>
            <!-- 工种分布 -->
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">工种分布</div>
                <div class="pie-chart-container">
                  <div id="maintenance-job-pie" style="width: 100%; height: 120px;"></div>
                </div>
              </div>
            </div>
            <!-- 学历分布 -->
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">学历分布</div>
                <div class="pie-chart-container">
                  <div id="maintenance-education-pie" style="width: 100%; height: 120px;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </template>

        <!-- ===== 行业概况（备用）：设施概况 + 企业概况 ===== -->
        <template v-else-if="cockpitTab === 'overview'">
        <div class="facility-section-title">设施概况</div>
        <!-- 道路概览卡片 -->
        <div class="card dark-card stat-card-compact facility-card" :class="{ 'card-active': activeFacilityCard === 'road' }" @click="activeFacilityCard = 'road'">
          <div class="card-title-row">
            <div class="card-title">道路概览</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-block">
              <div class="stat-label">道路里程</div>
              <div class="stat-value blue">1,256.8<span class="stat-unit"> km</span></div>
            </div>
          </div>
        </div>

        <!-- 桥梁概览卡片 -->
        <div class="card dark-card stat-card-compact facility-card" :class="{ 'card-active': activeFacilityCard === 'bridge' }" @click="activeFacilityCard = 'bridge'">
          <div class="card-title-row">
            <div class="card-title">桥梁概览</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">桥梁总数</div>
                <div class="stat-value blue">3,908<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">城市道路桥梁</div>
                <div class="stat-value cyan">3,652<span class="stat-unit"> 座</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">人行天桥</div>
                <div class="stat-value green">256<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">30年以上桥梁</div>
                <div class="stat-value orange">256<span class="stat-unit"> 座</span></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 隧道概览卡片 -->
        <div class="card dark-card stat-card-compact facility-card" :class="{ 'card-active': activeFacilityCard === 'tunnel' }" @click="activeFacilityCard = 'tunnel'">
          <div class="card-title-row">
            <div class="card-title">隧道概览</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">隧道总数</div>
                <div class="stat-value blue">436<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">城市道路隧道</div>
                <div class="stat-value cyan">398<span class="stat-unit"> 座</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">人行地道</div>
                <div class="stat-value green">38<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">下穿通道</div>
                <div class="stat-value orange">52<span class="stat-unit"> 座</span></div>
              </div>
            </div>
          </div>
        </div>
        <!-- 企业概况 -->
        <div class="card dark-card enterprise-overview-card">
          <div class="card-title-row">
            <div class="card-title">企业概况</div>
          </div>
          <div class="enterprise-stats">
            <div class="enterprise-item" :class="{ 'enterprise-active': activeEnterpriseCard === 'maintenance' }" @click="toggleEnterpriseCard('maintenance')">
              <div class="enterprise-label">日常养护单位</div>
              <div class="enterprise-row">
                <div class="enterprise-stat">
                  <div class="enterprise-num blue">{{ enterpriseOverview.maintenanceUnits }}</div>
                  <div class="enterprise-desc">单位数</div>
                </div>
                <div class="enterprise-stat">
                  <div class="enterprise-num cyan">{{ enterpriseOverview.maintenanceStaff }}</div>
                  <div class="enterprise-desc">从业人员数</div>
                </div>
              </div>
            </div>
            <div class="enterprise-item" :class="{ 'enterprise-active': activeEnterpriseCard === 'testing' }" @click="toggleEnterpriseCard('testing')">
              <div class="enterprise-label">检测单位</div>
              <div class="enterprise-row">
                <div class="enterprise-stat">
                  <div class="enterprise-num blue">{{ enterpriseOverview.testingUnits }}</div>
                  <div class="enterprise-desc">单位数</div>
                </div>
                <div class="enterprise-stat">
                  <div class="enterprise-num cyan">{{ enterpriseOverview.testingStaff }}</div>
                  <div class="enterprise-desc">从业人员数</div>
                </div>
              </div>
            </div>
            <div class="enterprise-item" :class="{ 'enterprise-active': activeEnterpriseCard === 'assessment' }" @click="toggleEnterpriseCard('assessment')">
              <div class="enterprise-label">安全评估单位</div>
              <div class="enterprise-row">
                <div class="enterprise-stat">
                  <div class="enterprise-num blue">{{ enterpriseOverview.assessmentUnits }}</div>
                  <div class="enterprise-desc">单位数</div>
                </div>
                <div class="enterprise-stat">
                  <div class="enterprise-num cyan">{{ enterpriseOverview.assessmentStaff }}</div>
                  <div class="enterprise-desc">从业人员数</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </template>

        <!-- ===== 设施情况：仅设施概况 ===== -->
        <template v-else>
        <div class="facility-section-title">设施概况</div>
        <!-- 道路概览卡片 -->
        <div class="card dark-card stat-card-compact facility-card" :class="{ 'card-active': activeFacilityCard === 'road' }" @click="activeFacilityCard = 'road'">
          <div class="card-title-row">
            <div class="card-title">道路概览</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-block">
              <div class="stat-label">道路里程</div>
              <div class="stat-value blue">1,256.8<span class="stat-unit"> km</span></div>
            </div>
          </div>
        </div>

        <!-- 桥梁概览卡片 -->
        <div class="card dark-card stat-card-compact facility-card" :class="{ 'card-active': activeFacilityCard === 'bridge' }" @click="activeFacilityCard = 'bridge'">
          <div class="card-title-row">
            <div class="card-title">桥梁概览</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">桥梁总数</div>
                <div class="stat-value blue">3,908<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">城市道路桥梁</div>
                <div class="stat-value cyan">3,652<span class="stat-unit"> 座</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">人行天桥</div>
                <div class="stat-value green">256<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">30年以上桥梁</div>
                <div class="stat-value orange">256<span class="stat-unit"> 座</span></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 隧道概览卡片 -->
        <div class="card dark-card stat-card-compact facility-card" :class="{ 'card-active': activeFacilityCard === 'tunnel' }" @click="activeFacilityCard = 'tunnel'">
          <div class="card-title-row">
            <div class="card-title">隧道概览</div>
          </div>
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">隧道总数</div>
                <div class="stat-value blue">436<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">城市道路隧道</div>
                <div class="stat-value cyan">398<span class="stat-unit"> 座</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">人行地道</div>
                <div class="stat-value green">38<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">下穿通道</div>
                <div class="stat-value orange">52<span class="stat-unit"> 座</span></div>
              </div>
            </div>
          </div>
        </div>
        </template>
      </div>

      <!-- 中间地图区 -->
      <div class="panel panel-center">
        <div class="card dark-card map-card">
          <!-- 地图上方指标模块（仅总体态势显示） -->
          <div v-if="cockpitTab === 'trend'" class="map-indicator-modules">
            <div class="indicator-module indicator-side-by-side" :class="{ 'indicator-active': trendActiveModule === 'industry' }" @click="cockpitTab = 'overview'">
              <div class="module-stats-group">
                <div class="module-stats-title">设施概况</div>
                <div class="module-stats module-stats-vertical">
                  <div class="stat-item"><div class="stat-label">道路总长</div><div class="stat-value blue">{{ totalRoadMileage }}<span class="stat-unit"> km</span></div></div>
                  <div class="stat-item"><div class="stat-label">城市桥梁总数</div><div class="stat-value cyan">{{ totalBridgeCount }}<span class="stat-unit"> 座</span></div></div>
                  <div class="stat-item"><div class="stat-label">城市隧道总数</div><div class="stat-value green">{{ totalTunnelCount }}<span class="stat-unit"> 座</span></div></div>
                </div>
              </div>
              <div class="module-stats-divider"></div>
              <div class="module-stats-group">
                <div class="module-stats-title">企业概况</div>
                <div class="module-stats">
                  <div class="stat-item"><div class="stat-label">企业总数</div><div class="stat-value blue">{{ totalEnterpriseCount }}<span class="stat-unit"> 家</span></div></div>
                  <div class="stat-item"><div class="stat-label">从业人员总数</div><div class="stat-value cyan">{{ totalPersonnelCount }}<span class="stat-unit"> 人</span></div></div>
                </div>
              </div>
            </div>
          </div>
          <!-- 地图标题 -->
          <div v-if="cockpitTab !== 'industry' && overviewActive && activeLayer === 'road' && !activeEnterpriseCard" class="map-title">道路概览</div>
          <div v-if="cockpitTab !== 'industry' && overviewActive && activeLayer === 'bridge' && !activeEnterpriseCard" class="map-title">桥梁概览</div>
          <div v-if="cockpitTab !== 'industry' && overviewActive && activeLayer === 'tunnel' && !activeEnterpriseCard" class="map-title">隧道概览</div>
          <div v-if="cockpitTab !== 'industry' && overviewActive && activeEnterpriseCard === 'maintenance'" class="map-title">日常养护单位</div>
          <div v-if="cockpitTab !== 'industry' && overviewActive && activeEnterpriseCard === 'testing'" class="map-title">检测单位</div>
          <div v-if="cockpitTab !== 'industry' && overviewActive && activeEnterpriseCard === 'assessment'" class="map-title">安全评估单位</div>
          <!-- 行业情况页地图标题 -->
          <div v-if="cockpitTab === 'industry' && activeIndustryModule === 'supervisor' && !activeEnterpriseCard" class="map-title">行业主管单位</div>
          <div v-if="cockpitTab === 'industry' && activeIndustryModule === 'traffic' && !activeEnterpriseCard" class="map-title">设施管理单位</div>
          <div v-if="cockpitTab === 'industry' && activeEnterpriseCard === 'maintenance'" class="map-title">日常养护单位</div>
          <div v-if="cockpitTab === 'industry' && activeEnterpriseCard === 'testing'" class="map-title">检测单位</div>
          <div v-if="cockpitTab === 'industry' && activeEnterpriseCard === 'assessment'" class="map-title">安全评估单位</div>
          <div class="map-toolbar">
            <div class="map-type-toggle" @click="toggleMapType">
              <span :class="{ active: mapStyle === 'standard' }">标准地图</span>
              <span :class="{ active: mapStyle === 'satellite' }">卫星地图</span>
            </div>
            <div class="map-selector" @click="showCityDropdown = !showCityDropdown">
              <span class="selector-text">{{ currentCity }}</span>
              <span class="selector-arrow" :class="{ open: showCityDropdown }">&#9662;</span>
              <div class="city-dropdown" v-show="showCityDropdown" @click.stop>
                <div class="dropdown-item" :class="{ active: currentCity === '浙江省' }" @click="selectCity('浙江省')">浙江省</div>
                <div class="dropdown-item" v-for="city in cityList" :key="city" :class="{ active: currentCity === city }" @click="selectCity(city)">
                  {{ city }}
                </div>
              </div>
            </div>
          </div>
          <div class="map-area">
            <!-- 总体态势页面：浙江省静态地图 -->
            <div v-if="cockpitTab === 'trend'" class="static-map-container trend-static-map">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
            </div>
            <!-- 道路统计图层：静态地图+各市里程标注 -->
            <div v-show="cockpitTab !== 'industry' && overviewActive && activeLayer === 'road' && roadMapMode === 'stats' && activeEnterpriseCard === null" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityRoadMileage" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openCityRoadList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.mileage }}<span class="mileage-unit">km</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 桥梁统计图层：静态地图+各市数量标注 -->
            <div v-show="cockpitTab !== 'industry' && overviewActive && activeLayer === 'bridge' && bridgeMapMode === 'stats' && activeEnterpriseCard === null" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityBridgeCount" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openCityBridgeList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">座</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 隧道统计图层：静态地图+各市数量标注 -->
            <div v-show="cockpitTab !== 'industry' && overviewActive && activeLayer === 'tunnel' && tunnelMapMode === 'stats' && activeEnterpriseCard === null" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityTunnelCount" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openCityTunnelList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">座</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 日常养护单位图层：静态地图+各市数量标注 -->
            <div v-show="cockpitTab !== 'industry' && overviewActive && activeEnterpriseCard === 'maintenance'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityMaintenanceCount" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openMaintenanceList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">个</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 检测单位图层：静态地图+各市数量标注 -->
            <div v-show="cockpitTab !== 'industry' && overviewActive && activeEnterpriseCard === 'testing'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityTestingCount" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openTestingList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">个</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 安全评估单位图层：静态地图+各市数量标注 -->
            <div v-show="cockpitTab !== 'industry' && overviewActive && activeEnterpriseCard === 'assessment'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityAssessmentCount" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openAssessmentList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">个</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 行业情况页 - 主管单位图层：静态地图+各市人数标注 -->
            <div v-show="cockpitTab === 'industry' && activeIndustryModule === 'supervisor' && industryIndicatorType === 'staffCount'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in citySupervisorStaff" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openSupervisorStaffList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">人</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 行业情况页 - 主管单位图层：静态地图+各市单位数量标注 -->
            <div v-show="cockpitTab === 'industry' && activeIndustryModule === 'supervisor' && industryIndicatorType === 'unitCount'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in citySupervisorCount" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openSupervisorList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">个</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 行业情况页 - 公安交警图层：静态地图+各市人数标注 -->
            <div v-show="cockpitTab === 'industry' && activeIndustryModule === 'traffic' && industryIndicatorType === 'staffCount'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityTrafficStaff" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openTrafficStaffList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">人</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 行业情况页 - 公安交警图层：静态地图+各市单位数量标注 -->
            <div v-show="cockpitTab === 'industry' && activeIndustryModule === 'traffic' && industryIndicatorType === 'unitCount'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityTrafficCount" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openTrafficList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">个</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 行业情况页 - 日常养护单位图层：静态地图+各市人数标注 -->
            <!-- 行业情况页 - 日常养护单位图层：静态地图+各市人员数量标注 -->
            <div v-show="cockpitTab === 'industry' && activeEnterpriseCard === 'maintenance' && enterpriseIndicatorType === 'staffCount'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityMaintenanceStaff" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openMaintenanceStaffList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">人</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 行业情况页 - 日常养护单位图层：静态地图+各市企业数量标注 -->
            <div v-show="cockpitTab === 'industry' && activeEnterpriseCard === 'maintenance' && enterpriseIndicatorType === 'unitCount'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityMaintenanceCount" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openMaintenanceList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">个</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 行业情况页 - 检测单位图层：静态地图+各市人员数量标注 -->
            <div v-show="cockpitTab === 'industry' && activeEnterpriseCard === 'testing' && enterpriseIndicatorType === 'staffCount'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityTestingStaff" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openTestingStaffList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">人</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 行业情况页 - 检测单位图层：静态地图+各市企业数量标注 -->
            <div v-show="cockpitTab === 'industry' && activeEnterpriseCard === 'testing' && enterpriseIndicatorType === 'unitCount'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityTestingCount" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openTestingList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">个</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 行业情况页 - 安全评估单位图层：静态地图+各市人员数量标注 -->
            <div v-show="cockpitTab === 'industry' && activeEnterpriseCard === 'assessment' && enterpriseIndicatorType === 'staffCount'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityAssessmentStaff" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openAssessmentStaffList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">人</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 行业情况页 - 安全评估单位图层：静态地图+各市企业数量标注 -->
            <div v-show="cockpitTab === 'industry' && activeEnterpriseCard === 'assessment' && enterpriseIndicatorType === 'unitCount'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityAssessmentCount" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="currentCityForMap = cityName; openAssessmentList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">个</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 路网分布/桥梁分布/隧道分布图层：高德地图（始终存在，用v-show控制显隐） -->
            <div v-show="cockpitTab !== 'trend' && cockpitTab !== 'industry' && !(overviewActive && ((activeLayer === 'road' && roadMapMode === 'stats') || (activeLayer === 'bridge' && bridgeMapMode === 'stats') || (activeLayer === 'tunnel' && tunnelMapMode === 'stats') || activeEnterpriseCard !== null))" ref="overviewMapRef" class="amap-container"></div>
            <!-- 底部图例控制面板（透明底，放在.map-area内定位在GIS地图下方） -->
            <div v-show="cockpitTab !== 'industry' && !(overviewActive && ((activeLayer === 'road' && roadMapMode === 'stats') || (activeLayer === 'bridge' && bridgeMapMode === 'stats') || (activeLayer === 'tunnel' && tunnelMapMode === 'stats') || activeEnterpriseCard !== null))" class="map-legend">
              <div v-if="(activeLayer === 'road' && roadMapMode === 'network') || (activeLayer === 'bridge' && bridgeMapMode === 'network') || (activeLayer === 'tunnel' && tunnelMapMode === 'network')" class="legend-checkbox-panel">
                <label class="checkbox-item" v-for="rt in currentTypeLegend" :key="rt.key">
                  <span class="custom-checkbox" :class="{ checked: (currentTypeChecked as any)[rt.key] }" @click="(currentTypeChecked as any)[rt.key] = !(currentTypeChecked as any)[rt.key]">
                    <svg v-if="(currentTypeChecked as any)[rt.key]" viewBox="0 0 12 12" class="check-icon"><path d="M2,6 L5,9 L10,3" stroke="#5b8ff9" stroke-width="2" fill="none"/></svg>
                  </span>
                  <span class="legend-line" :style="{ background: rt.color }"></span>
                  <span class="checkbox-label">{{ rt.name }}</span>
                </label>
              </div>
            </div>
          </div>
          <!-- 路网分布/道路统计图层切换按钮 -->
          <div v-if="cockpitTab !== 'industry' && overviewActive && activeLayer === 'road' && !activeEnterpriseCard" class="road-mode-toggle-below">
            <span class="mode-btn" :class="{ active: roadMapMode === 'network' }" @click="switchRoadMapMode('network')">路网分布</span>
            <span class="mode-btn" :class="{ active: roadMapMode === 'stats' }" @click="switchRoadMapMode('stats')">道路统计</span>
          </div>
          <!-- 桥梁分布/桥梁统计图层切换按钮 -->
          <div v-if="cockpitTab !== 'industry' && overviewActive && activeLayer === 'bridge' && !activeEnterpriseCard" class="road-mode-toggle-below">
            <span class="mode-btn" :class="{ active: bridgeMapMode === 'network' }" @click="switchBridgeMapMode('network')">桥梁分布</span>
            <span class="mode-btn" :class="{ active: bridgeMapMode === 'stats' }" @click="switchBridgeMapMode('stats')">桥梁统计</span>
          </div>
          <!-- 隧道分布/隧道统计图层切换按钮 -->
          <div v-if="cockpitTab !== 'industry' && overviewActive && activeLayer === 'tunnel' && !activeEnterpriseCard" class="road-mode-toggle-below">
            <span class="mode-btn" :class="{ active: tunnelMapMode === 'network' }" @click="switchTunnelMapMode('network')">隧道分布</span>
            <span class="mode-btn" :class="{ active: tunnelMapMode === 'stats' }" @click="switchTunnelMapMode('stats')">隧道统计</span>
            <!-- 隧道施工方法筛选 -->
            <div v-if="tunnelMapMode === 'network'" class="tunnel-method-filter">
              <span class="filter-label">施工方法：</span>
              <label class="method-checkbox" v-for="m in tunnelMethodLegend" :key="m.key">
                <input type="checkbox" v-model="tunnelMethodChecked[m.key]" />
                <span>{{ m.name }}</span>
              </label>
            </div>
          </div>
          <!-- 类型圆环图卡片条（桥梁：规模+结构并排，养护类别作为规模的页签） -->
          <div v-if="cockpitTab !== 'industry' && overviewActive && !activeEnterpriseCard" class="ring-card-strip">
            <template v-if="activeLayer === 'bridge'">
              <!-- 左侧：桥梁规模（含养护类别页签） -->
              <div class="ring-card-group-half">
                <div class="ring-card-tabs-small">
                  <span class="ring-card-tab-small" :class="{ active: bridgeRingTab === 'scale' }" @click="bridgeRingTab = 'scale'">桥梁规模</span>
                  <span class="ring-card-tab-small" :class="{ active: bridgeRingTab === 'maintenance' }" @click="bridgeRingTab = 'maintenance'">养护类别</span>
                </div>
                <div class="ring-card-group-items">
                  <div class="ring-card-item" v-for="(c, idx) in currentBridgeScaleItems" :key="idx">
                    <div class="ring-card-ring">
                      <svg viewBox="0 0 80 80" width="60" height="60">
                        <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(100,160,255,0.1)" stroke-width="7"/>
                        <circle cx="40" cy="40" r="32" fill="none" :stroke="c.color" stroke-width="7"
                          :stroke-dasharray="getRingDasharray(c, currentBridgeScaleItems)"
                          transform="rotate(-90 40 40)"
                          stroke-linecap="round"/>
                      </svg>
                      <div class="ring-card-percent">{{ getRingPercent(c, currentBridgeScaleItems) }}%</div>
                    </div>
                    <div class="ring-card-name">{{ c.name }}</div>
                    <div class="ring-card-value">{{ c.value }}</div>
                  </div>
                </div>
              </div>
              <!-- 右侧：结构类型 -->
              <div class="ring-card-group-half">
                <div class="ring-card-group-title">结构类型</div>
                <div class="ring-card-group-items">
                  <div class="ring-card-item" v-for="(c, idx) in filteredBridgeStructure" :key="idx">
                    <div class="ring-card-ring">
                      <svg viewBox="0 0 80 80" width="60" height="60">
                        <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(100,160,255,0.1)" stroke-width="7"/>
                        <circle cx="40" cy="40" r="32" fill="none" :stroke="c.color" stroke-width="7"
                          :stroke-dasharray="getRingDasharray(c, filteredBridgeStructure)"
                          transform="rotate(-90 40 40)"
                          stroke-linecap="round"/>
                      </svg>
                      <div class="ring-card-percent">{{ getRingPercent(c, filteredBridgeStructure) }}%</div>
                    </div>
                    <div class="ring-card-name">{{ c.name }}</div>
                    <div class="ring-card-value">{{ c.value }}</div>
                  </div>
                </div>
              </div>
            </template>
            <template v-else>
              <div class="ring-card-group-items">
                <div class="ring-card-item" v-for="(c, idx) in currentCategories" :key="idx">
                  <div class="ring-card-ring">
                    <svg viewBox="0 0 80 80" width="60" height="60">
                      <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(100,160,255,0.1)" stroke-width="7"/>
                      <circle cx="40" cy="40" r="32" fill="none" :stroke="c.color" stroke-width="7"
                        :stroke-dasharray="getRingDasharray(c, currentCategories)"
                        transform="rotate(-90 40 40)"
                        stroke-linecap="round"/>
                    </svg>
                    <div class="ring-card-percent">{{ getRingPercent(c, currentCategories) }}%</div>
                  </div>
                  <div class="ring-card-name">{{ c.name }}</div>
                  <div class="ring-card-value">{{ c.value }}</div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- 右侧面板 -->
      <div class="panel panel-right">
        <!-- ===== 总体态势：项目管理 ===== -->
        <template v-if="cockpitTab === 'trend'">
          <div class="card dark-card stat-card-compact trend-clickable-card" :class="{ 'trend-card-highlighted': trendActiveModule === 'project' }" @click="cockpitTab = 'project'">
            <div class="card-title-row">
              <div class="card-title">项目管理</div>
            </div>
            <div class="trend-hazard-tabs">
              <span class="hazard-tab" :class="{ active: projectTab === '桥梁' }" @click.stop="projectTab = '桥梁'">桥梁</span>
              <span class="hazard-tab" :class="{ active: projectTab === '道路' }" @click.stop="projectTab = '道路'">道路</span>
              <span class="hazard-tab" :class="{ active: projectTab === '隧道' }" @click.stop="projectTab = '隧道'">隧道</span>
            </div>
            <!-- 桥梁项目 -->
            <div class="road-stats compact" v-show="projectTab === '桥梁'">
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">项目总数</div>
                  <div class="stat-value blue">{{ trendProjectData.bridge.totalProjects }}<span class="stat-unit"> 个</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">前期数量</div>
                  <div class="stat-value yellow">{{ trendProjectData.bridge.preliminaryProjects }}<span class="stat-unit"> 个</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">已开工数量</div>
                  <div class="stat-value cyan">{{ trendProjectData.bridge.ongoingProjects }}<span class="stat-unit"> 个</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">已完工数量</div>
                  <div class="stat-value green">{{ trendProjectData.bridge.completedProjects }}<span class="stat-unit"> 个</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">计划改造桥梁长度</div>
                  <div class="stat-value blue">{{ trendProjectData.bridge.planRebuildLength }}<span class="stat-unit"> 公里</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">已完成改造桥梁长度</div>
                  <div class="stat-value green">{{ trendProjectData.bridge.completedRebuildLength }}<span class="stat-unit"> 公里</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">计划新建桥梁长度</div>
                  <div class="stat-value cyan">{{ trendProjectData.bridge.planNewLength }}<span class="stat-unit"> 公里</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">已完成新建桥梁长度</div>
                  <div class="stat-value yellow">{{ trendProjectData.bridge.completedNewLength }}<span class="stat-unit"> 公里</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">项目总投资</div>
                  <div class="stat-value orange">{{ trendProjectData.bridge.totalInvestment }}<span class="stat-unit"> 万元</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">累计完成投资</div>
                  <div class="stat-value red">{{ trendProjectData.bridge.completedInvestment }}<span class="stat-unit"> 万元</span></div>
                </div>
              </div>
            </div>
            <!-- 道路项目 -->
            <div class="road-stats compact" v-show="projectTab === '道路'">
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">项目总数</div>
                  <div class="stat-value blue">{{ trendProjectData.road.totalProjects }}<span class="stat-unit"> 个</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">前期数量</div>
                  <div class="stat-value yellow">{{ trendProjectData.road.preliminaryProjects }}<span class="stat-unit"> 个</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">已开工数量</div>
                  <div class="stat-value cyan">{{ trendProjectData.road.ongoingProjects }}<span class="stat-unit"> 个</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">已完工数量</div>
                  <div class="stat-value green">{{ trendProjectData.road.completedProjects }}<span class="stat-unit"> 个</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">计划改造道路长度</div>
                  <div class="stat-value blue">{{ trendProjectData.road.planRebuildLength }}<span class="stat-unit"> 公里</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">已完成改造道路长度</div>
                  <div class="stat-value green">{{ trendProjectData.road.completedRebuildLength }}<span class="stat-unit"> 公里</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">计划新建道路长度</div>
                  <div class="stat-value cyan">{{ trendProjectData.road.planNewLength }}<span class="stat-unit"> 公里</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">已完成新建道路长度</div>
                  <div class="stat-value yellow">{{ trendProjectData.road.completedNewLength }}<span class="stat-unit"> 公里</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">项目总投资</div>
                  <div class="stat-value orange">{{ trendProjectData.road.totalInvestment }}<span class="stat-unit"> 万元</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">累计完成投资</div>
                  <div class="stat-value red">{{ trendProjectData.road.completedInvestment }}<span class="stat-unit"> 万元</span></div>
                </div>
              </div>
            </div>
            <!-- 隧道项目 -->
            <div class="road-stats compact" v-show="projectTab === '隧道'">
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">项目总数</div>
                  <div class="stat-value blue">{{ trendProjectData.tunnel.totalProjects }}<span class="stat-unit"> 个</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">前期数量</div>
                  <div class="stat-value yellow">{{ trendProjectData.tunnel.preliminaryProjects }}<span class="stat-unit"> 个</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">已开工数量</div>
                  <div class="stat-value cyan">{{ trendProjectData.tunnel.ongoingProjects }}<span class="stat-unit"> 个</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">已完工数量</div>
                  <div class="stat-value green">{{ trendProjectData.tunnel.completedProjects }}<span class="stat-unit"> 个</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">计划改造隧道长度</div>
                  <div class="stat-value blue">{{ trendProjectData.tunnel.planRebuildLength }}<span class="stat-unit"> 公里</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">已完成改造隧道长度</div>
                  <div class="stat-value green">{{ trendProjectData.tunnel.completedRebuildLength }}<span class="stat-unit"> 公里</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">计划新建隧道长度</div>
                  <div class="stat-value cyan">{{ trendProjectData.tunnel.planNewLength }}<span class="stat-unit"> 公里</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">已完成新建隧道长度</div>
                  <div class="stat-value yellow">{{ trendProjectData.tunnel.completedNewLength }}<span class="stat-unit"> 公里</span></div>
                </div>
              </div>
              <div class="stat-grid">
                <div class="stat-block">
                  <div class="stat-label">项目总投资</div>
                  <div class="stat-value orange">{{ trendProjectData.tunnel.totalInvestment }}<span class="stat-unit"> 万元</span></div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">累计完成投资</div>
                  <div class="stat-value red">{{ trendProjectData.tunnel.completedInvestment }}<span class="stat-unit"> 万元</span></div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- ===== 行业情况：检测单位 + 安全评估单位（仅行业情况页右侧显示） ===== -->
        <template v-else-if="cockpitTab === 'industry'">
        <!-- 检测单位 -->
        <div class="card dark-card stat-card-compact industry-module-card">
          <div class="card-title-row">
            <div class="card-title">检测单位</div>
          </div>
          <div class="road-stats compact">
            <!-- 第一行：企业总数 + 建设工程质量检验检测资质企业数 -->
            <div class="stat-grid">
              <div class="stat-block" :class="{ 'indicator-active': activeEnterpriseCard === 'testing' && enterpriseIndicatorType === 'unitCount' }" @click.stop="toggleEnterpriseCard('testing', 'unitCount')" @dblclick.stop="openTestingList(currentCityForMap)">
                <div class="stat-label">企业总数</div>
                <div class="stat-value blue">{{ enterpriseOverview.testingUnits }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">建设工程质量检验检测资质企业数</div>
                <div class="stat-value yellow">{{ enterpriseOverview.testingQualificationCount }}<span class="stat-unit"> 个</span></div>
              </div>
            </div>
            <!-- 从业人员总数（单独一行） -->
            <div class="stat-grid">
              <div class="stat-block" :class="{ 'indicator-active': activeEnterpriseCard === 'testing' && enterpriseIndicatorType === 'staffCount' }" @click.stop="toggleEnterpriseCard('testing', 'staffCount')">
                <div class="stat-label">从业人员总数</div>
                <div class="stat-value cyan">{{ enterpriseOverview.testingStaff }}<span class="stat-unit"> 人</span></div>
              </div>
            </div>
            <!-- 高级职称、中级职称 -->
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">高级职称人员数</div>
                <div class="stat-value green">{{ enterpriseOverview.testingSeniorTitleCount }}<span class="stat-unit"> 人</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">中级职称人员数</div>
                <div class="stat-value yellow">{{ enterpriseOverview.testingIntermediateTitleCount }}<span class="stat-unit"> 人</span></div>
              </div>
            </div>
          </div>
        </div>
        <!-- 安全评估单位 -->
        <div class="card dark-card stat-card-compact industry-module-card">
          <div class="card-title-row">
            <div class="card-title">安全评估单位</div>
          </div>
          <div class="road-stats compact">
            <!-- 第一行：企业总数（单独一行） -->
            <div class="stat-grid">
              <div class="stat-block" :class="{ 'indicator-active': activeEnterpriseCard === 'assessment' && enterpriseIndicatorType === 'unitCount' }" @click.stop="toggleEnterpriseCard('assessment', 'unitCount')" @dblclick.stop="openAssessmentList(currentCityForMap)">
                <div class="stat-label">企业总数</div>
                <div class="stat-value blue">{{ enterpriseOverview.assessmentUnits }}<span class="stat-unit"> 个</span></div>
              </div>
            </div>
            <!-- 资质资格等级饼图 -->
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">资质资格等级</div>
                <div class="pie-chart-container">
                  <div id="assessment-qualification-pie" style="width: 100%; height: 120px;"></div>
                </div>
              </div>
            </div>
            <!-- 从业人员总数（单独一行） -->
            <div class="stat-grid">
              <div class="stat-block" :class="{ 'indicator-active': activeEnterpriseCard === 'assessment' && enterpriseIndicatorType === 'staffCount' }" @click.stop="toggleEnterpriseCard('assessment', 'staffCount')">
                <div class="stat-label">从业人员总数</div>
                <div class="stat-value cyan">{{ enterpriseOverview.assessmentStaff }}<span class="stat-unit"> 人</span></div>
              </div>
            </div>
            <!-- 第四行：职称类指标 -->
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">高级职称人员数</div>
                <div class="stat-value green">{{ enterpriseOverview.seniorTitleCount }}<span class="stat-unit"> 人</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">中级职称人员数</div>
                <div class="stat-value yellow">{{ enterpriseOverview.intermediateTitleCount }}<span class="stat-unit"> 人</span></div>
              </div>
            </div>
            <!-- 第五行：人员资格证书指标 -->
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">注册土木工程师（道路工程或岩土工程）职业资格证书人员数</div>
                <div class="stat-value blue">{{ enterpriseOverview.civilEngineerCount }}<span class="stat-unit"> 人</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">注册结构工程师职业资格证书人员数</div>
                <div class="stat-value cyan">{{ enterpriseOverview.structuralEngineerCount }}<span class="stat-unit"> 人</span></div>
              </div>
            </div>
          </div>
        </div>
        </template>
        <template v-else-if="cockpitTab === 'facility'">
          <!-- 路网情况 -->
          <div class="card dark-card stat-card-compact yearbook-card">
            <div class="card-title-row">
              <div class="card-title">路网情况</div>
            </div>
            <div class="yearbook-indicators">
              <div 
                class="yearbook-item" 
                :class="{ active: selectedYearbookIndicator === ind.key }"
                v-for="ind in yearbookIndicators" 
                :key="ind.key"
                @click="handleYearbookClick(ind.key)">
                <div class="yearbook-label">{{ ind.label }}</div>
                <div class="yearbook-value">{{ ind.value }}<span class="yearbook-unit"> {{ ind.unit }}</span></div>
              </div>
            </div>
            <!-- 地市综合排名图表（联动显示） -->
            <div class="city-rank-chart-section" v-show="showCityRankChart">
              <div class="chart-title">{{ currentChartTitle }}</div>
              <div class="city-rank-chart">
                <div v-for="(item, idx) in filteredCityRankData" :key="idx" class="rank-bar-item">
                  <span class="rank-index" :class="{ top3: idx < 3 }">{{ idx + 1 }}</span>
                  <span class="city-name">{{ item.city }}</span>
                  <div class="bar-container">
                    <div class="bar-fill" :style="{ width: getCityRankBarWidth(item.value) + '%' }"></div>
                  </div>
                  <span class="bar-value">{{ item.display }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- 安全隐患排查整治主体内容区 -->
    <div class="cockpit-body monitor-body" v-show="cockpitTab === 'monitor'">
      <!-- 左侧：日常巡检 + 设施检测 -->
      <div class="panel monitor-left">
        <!-- 日常巡检模块 -->
        <div class="dark-card stat-card-compact hazard-module-card" :class="{ 'module-highlighted': highlightedModule === 'patrol' }" @click="highlightModule('patrol')">
          <div class="card-title-row">
            <div class="card-title">日常巡检</div>
            <a-button type="link" size="small" class="detail-btn" @click.stop="openPatrolDetailModal">详情 &gt;</a-button>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">排查总数</div>
            <div class="stat-value blue">3,908</div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">排查已完成</div>
            <div class="stat-value green">3,878</div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">完成率</div>
            <div class="stat-value cyan">99.2%</div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">隐患处置情况</div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">隐患总数</div>
                <div class="stat-value orange">128<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">重大隐患数</div>
                <div class="stat-value red">15<span class="stat-unit"> 个</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">整改中隐患数</div>
                <div class="stat-value yellow">33<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">整改中重大隐患数</div>
                <div class="stat-value red">15<span class="stat-unit"> 个</span></div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 设施检测模块 -->
        <div class="dark-card stat-card-compact hazard-module-card" :class="{ 'module-highlighted': highlightedModule === 'inspect' }" @click="highlightModule('inspect')">
          <div class="card-title-row">
            <div class="card-title">设施检测</div>
            <a-button type="link" size="small" class="detail-btn" @click.stop="goToInspectionDetail">详情 &gt;</a-button>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">应检数</div>
            <div class="stat-value blue">3,908<span class="stat-unit"> 座</span></div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">已检数</div>
            <div class="stat-value green">3,878<span class="stat-unit"> 座</span></div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">检测完成率</div>
            <div class="stat-value cyan">99.2%</div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">隐患整改</div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">隐患总数</div>
                <div class="stat-value orange">128<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">已处置数</div>
                <div class="stat-value green">95<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">处置率</div>
                <div class="stat-value blue">74.2%</div>
              </div>
            </div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">检测等级分布</div>
            <div class="inspection-level-list">
              <div class="level-item" v-for="(item, index) in inspectionLevelData" :key="index">
                <span class="level-dot" :style="{ backgroundColor: item.color }"></span>
                <span class="level-name">{{ item.name }}</span>
                <span class="level-value">{{ item.value }}<span class="level-unit"> 座</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中部：地图 -->
      <div class="panel monitor-center">
        <div class="dark-card monitor-map-card">
          <div class="monitor-map-toolbar">
            <div class="map-layer-tabs">
              <span class="layer-tab" :class="{ active: monitorLayer === 'bridge' }" @click="monitorLayer = 'bridge'">桥梁</span>
              <span class="layer-tab disabled">道路</span>
              <span class="layer-tab disabled">隧道</span>
            </div>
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
          <!-- 地图标题（放在页签下面） -->
          <div class="map-title-bar" v-if="highlightedModule === 'monitor' || highlightedModule === 'inspect' || highlightedModule === 'patrol' || highlightedModule === 'assess'">
            <span class="map-title-text">{{ highlightedModule === 'monitor' ? '物联监管' : highlightedModule === 'inspect' ? '设施检测' : highlightedModule === 'patrol' ? '日常巡检' : '安全评估' }}</span>
          </div>
          <div class="map-placeholder">
            <!-- 物联监管：显示浙江省静态地图+各市桥梁数量 -->
            <div v-show="highlightedModule === 'monitor'" class="static-map-container">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-mileage-overlay">
                <div v-for="(data, cityName) in cityBridgeCountForMonitor" :key="cityName" 
                     class="city-mileage-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @click="showCityBridgeList(cityName)">
                  <div class="mileage-box">
                    <div class="mileage-value">{{ data.count }}<span class="mileage-unit">座</span></div>
                  </div>
                  <div class="city-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
            </div>
            <!-- 设施检测：显示浙江省静态地图+柱状图 -->
            <div v-show="highlightedModule === 'inspect'" class="static-map-container static-map-with-bars">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-bars-overlay">
                <div v-for="(data, cityName) in cityInspectionStats" :key="cityName" 
                     class="city-bar-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @mouseenter="showInspectionTooltip(cityName, data)"
                     @mouseleave="hideInspectionTooltip"
                     @mousemove="updateInspectionTooltipPosition">
                  <div class="bar-chart-wrapper">
                    <div class="bar-group">
                      <div class="bar bar-should-check" :style="{ height: (data.shouldCheck / maxInspectionValue * 100) + 'px' }">
                        <span class="bar-value">{{ data.shouldCheck }}</span>
                      </div>
                      <div class="bar bar-checked" :style="{ height: (data.checked / maxInspectionValue * 100) + 'px' }">
                        <span class="bar-value">{{ data.checked }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="city-name-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
              <!-- 悬浮提示框 -->
              <div v-if="showInspectionTip" 
                   class="inspection-tooltip"
                   :style="{ left: tooltipX + 'px', top: tooltipY + 'px' }">
                <div class="tooltip-header">
                  <span class="tooltip-city">{{ currentTooltipCity }}</span>
                  <button class="tooltip-close" @click="hideInspectionTooltip">×</button>
                </div>
                <div class="tooltip-content">
                  <div class="tooltip-item">
                    <div class="tooltip-label">应检数（座）</div>
                    <div class="tooltip-value should-check">{{ currentTooltipData?.shouldCheck || 0 }}</div>
                  </div>
                  <div class="tooltip-item">
                    <div class="tooltip-label">已检数（座）</div>
                    <div class="tooltip-value checked">{{ currentTooltipData?.checked || 0 }}</div>
                  </div>
                </div>
              </div>
              <!-- 图例 -->
              <div class="bar-legend">
                <div class="legend-item">
                  <span class="legend-color legend-should"></span>
                  <span class="legend-text">应检数（座）</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color legend-checked"></span>
                  <span class="legend-text">已检数（座）</span>
                </div>
              </div>
            </div>
            <!-- 日常巡检：显示浙江省静态地图+柱状图 -->
            <div v-show="highlightedModule === 'patrol'" class="static-map-container static-map-with-bars">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-bars-overlay">
                <div v-for="(data, cityName) in cityPatrolStats" :key="cityName" 
                     class="city-bar-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @mouseenter="showPatrolTooltip(cityName, data, $event)"
                     @mouseleave="hidePatrolTooltip">
                  <div class="bar-chart-wrapper">
                    <div class="bar-group">
                      <div class="bar bar-major-hazard" :style="{ height: (data.majorHazard / maxPatrolValue * 100) + 'px' }">
                        <span class="bar-value">{{ data.majorHazard }}</span>
                      </div>
                      <div class="bar bar-hazard" :style="{ height: (data.hazard / maxPatrolValue * 100) + 'px' }">
                        <span class="bar-value">{{ data.hazard }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="city-name-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
              <!-- 悬浮提示框（fixed定位，直接跟随柱状图） -->
              <div v-if="showPatrolTip" 
                   class="patrol-tooltip"
                   :style="{ left: patrolTooltipX + 'px', top: patrolTooltipY + 'px', position: 'fixed' }">
                <button class="tooltip-close-btn" @click="hidePatrolTooltip">×</button>
                <div class="tooltip-item-box major-hazard-box">
                  <div class="item-label">整改中重大隐患数</div>
                  <div class="item-value">{{ currentPatrolTooltipData?.majorHazard || 0 }}</div>
                  <div class="item-bar major-hazard-bar"></div>
                </div>
                <div class="tooltip-item-box hazard-box">
                  <div class="item-label">整改中隐患数</div>
                  <div class="item-value">{{ currentPatrolTooltipData?.hazard || 0 }}</div>
                  <div class="item-bar hazard-bar"></div>
                </div>
              </div>
              <!-- 图例 -->
              <div class="bar-legend">
                <div class="legend-item">
                  <span class="legend-color legend-major-hazard"></span>
                  <span class="legend-text">整改中重大隐患数（个）</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color legend-hazard"></span>
                  <span class="legend-text">整改中隐患数（个）</span>
                </div>
              </div>
            </div>
            <!-- 安全评估：显示浙江省静态地图+柱状图 -->
            <div v-show="highlightedModule === 'assess'" class="static-map-container static-map-with-bars">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-bars-overlay">
                <div v-for="(data, cityName) in cityAssessStats" :key="cityName" 
                     class="city-bar-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @mouseenter="showAssessTooltip(cityName, data, $event)"
                     @mouseleave="hideAssessTooltip">
                  <div class="bar-chart-wrapper">
                    <div class="bar-group">
                      <div class="bar bar-assess-evaluated" :style="{ height: (data.evaluated / maxAssessValue * 100) + 'px' }">
                        <span class="bar-value">{{ data.evaluated }}</span>
                      </div>
                      <div class="bar bar-assess-total" :style="{ height: (data.total / maxAssessValue * 100) + 'px' }">
                        <span class="bar-value">{{ data.total }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="city-name-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
              <!-- 悬浮提示框（fixed定位，直接跟随柱状图） -->
              <div v-if="showAssessTip" 
                   class="assess-tooltip"
                   :style="{ left: assessTooltipX + 'px', top: assessTooltipY + 'px', position: 'fixed' }">
                <button class="tooltip-close-btn" @click="hideAssessTooltip">×</button>
                <div class="tooltip-item-box evaluated-box">
                  <div class="item-label">已评数</div>
                  <div class="item-value">{{ currentAssessTooltipData?.evaluated || 0 }}</div>
                  <div class="item-bar evaluated-bar"></div>
                </div>
                <div class="tooltip-item-box total-box">
                  <div class="item-label">应评数</div>
                  <div class="item-value">{{ currentAssessTooltipData?.total || 0 }}</div>
                  <div class="item-bar total-bar"></div>
                </div>
              </div>
              <!-- 图例 -->
              <div class="bar-legend">
                <div class="legend-item">
                  <span class="legend-color legend-assess-evaluated"></span>
                  <span class="legend-text">已评数（个）</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color legend-assess-total"></span>
                  <span class="legend-text">应评数（个）</span>
                </div>
              </div>
            </div>
            <!-- 其他模块：显示AMap容器 -->
            <div ref="monitorMapRef" v-show="highlightedModule !== 'monitor' && highlightedModule !== 'inspect' && highlightedModule !== 'patrol' && highlightedModule !== 'assess'" class="amap-container"></div>
          </div>
        </div>
      </div>

      <!-- 右侧：物联监管 + 安全评估 -->
      <div class="panel monitor-right">
        <!-- 物联监管模块 -->
        <div class="dark-card stat-card-compact hazard-module-card" :class="{ 'module-highlighted': highlightedModule === 'monitor' }" @click="highlightModule('monitor')">
          <div class="card-title-row">
            <div class="card-title">物联监管</div>
            <a-button type="link" size="small" class="detail-btn" @click.stop="goToMonitorDetail">详情 &gt;</a-button>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">接入桥梁数</div>
            <div class="stat-value blue">3,908<span class="stat-unit"> 座</span></div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">设备总数</div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">结构安全设备数</div>
                <div class="stat-value cyan">1,286<span class="stat-unit"> 台</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">称重设备数</div>
                <div class="stat-value yellow">428<span class="stat-unit"> 台</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">防撞设备数</div>
                <div class="stat-value purple">186<span class="stat-unit"> 台</span></div>
              </div>
            </div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">监测预警</div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">报警总数</div>
                <div class="stat-value orange">526<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">已处置数</div>
                <div class="stat-value green">481<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">处置率</div>
                <div class="stat-value blue">91.4%</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 安全评估模块 -->
        <div class="dark-card stat-card-compact hazard-module-card" :class="{ 'module-highlighted': highlightedModule === 'assess' }" @click="highlightModule('assess')">
          <div class="card-title-row">
            <div class="card-title">安全评估</div>
            <a-button type="link" size="small" class="detail-btn" @click.stop="openAssessmentDetailModal">详情 &gt;</a-button>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">应评数</div>
            <div class="stat-value blue">3,908</div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">已评数</div>
            <div class="stat-value green">3,878</div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">评估覆盖率</div>
            <div class="stat-value cyan">99.2%</div>
          </div>
          <div class="hazard-section">
            <div class="hazard-sub-title">隐患处置情况</div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">隐患总数</div>
                <div class="stat-value orange">128<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">重大隐患数</div>
                <div class="stat-value red">15<span class="stat-unit"> 个</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">整改中隐患数</div>
                <div class="stat-value yellow">33<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">整改中重大隐患数</div>
                <div class="stat-value red">15<span class="stat-unit"> 个</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 应急处置页面 -->
    <div class="cockpit-body emergency-body" v-show="cockpitTab === 'emergency'">
      <!-- 左侧面板：应急基地 + 应急演练统计 -->
      <div class="panel panel-left">
        <!-- 应急情况 -->
        <div class="card dark-card stat-card-compact">
          <div class="card-title-row">
            <div class="card-title">应急情况</div>
            <a-button type="link" size="small" class="detail-link-btn" @click="emergencyDetailVisible = true">查看详情</a-button>
          </div>
          <div class="emergency-indicator-grid">
            <div class="emergency-indicator-item">
              <div class="ei-value blue">{{ emergencyBases.length }}</div>
              <div class="ei-label">基地数</div>
            </div>
            <div class="emergency-indicator-item">
              <div class="ei-value cyan">{{ emergencyPersonnelTotal }}</div>
              <div class="ei-label">应急人员数</div>
            </div>
            <div class="emergency-indicator-item">
              <div class="ei-value green">{{ emergencyEquipmentTotal }}</div>
              <div class="ei-label">应急设备数</div>
            </div>
          </div>
        </div>

        <!-- 设区市年度应急演练统计 -->
        <div class="card dark-card stat-card-compact">
          <div class="card-title-row">
            <div class="card-title">设区市年度应急演练统计</div>
          </div>
          <div class="emergency-drill-filters">
            <span class="drill-filter-btn" :class="{ active: emergencyDrillFilter === 'all' }" @click="emergencyDrillFilter = 'all'">全部</span>
            <span class="drill-filter-btn" :class="{ active: emergencyDrillFilter === 'antiFreeze' }" @click="emergencyDrillFilter = 'antiFreeze'">抗雪防冻</span>
            <span class="drill-filter-btn" :class="{ active: emergencyDrillFilter === 'flood' }" @click="emergencyDrillFilter = 'flood'">防汛排涝</span>
            <span class="drill-filter-btn" :class="{ active: emergencyDrillFilter === 'roadCollapse' }" @click="emergencyDrillFilter = 'roadCollapse'">道路塌陷</span>
            <span class="drill-filter-btn" :class="{ active: emergencyDrillFilter === 'trafficAccident' }" @click="emergencyDrillFilter = 'trafficAccident'">交通事故</span>
            <span class="drill-filter-btn" :class="{ active: emergencyDrillFilter === 'powerFailure' }" @click="emergencyDrillFilter = 'powerFailure'">供电故障</span>
            <span class="drill-filter-btn" :class="{ active: emergencyDrillFilter === 'shipCollision' }" @click="emergencyDrillFilter = 'shipCollision'">船撞</span>
            <span class="drill-filter-btn" :class="{ active: emergencyDrillFilter === 'fire' }" @click="emergencyDrillFilter = 'fire'">火灾</span>
            <span class="drill-filter-btn" :class="{ active: emergencyDrillFilter === 'other' }" @click="emergencyDrillFilter = 'other'">其他突发事件</span>
          </div>
          <div class="emergency-drill-chart">
            <div v-for="(item, idx) in filteredEmergencyDrills" :key="idx" class="drill-bar-item">
              <span class="city-name">{{ item.city }}</span>
              <div class="bar-container">
                <div class="bar-fill" :style="{ width: getBarWidth(item.count) + '%' }"></div>
              </div>
              <span class="bar-value">{{ item.count }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 中央地图区域 -->
      <div class="panel panel-center">
        <div class="card dark-card map-card">
          <!-- 顶部桥梁/道路/隧道页签 -->
          <div class="emergency-structure-tabs">
            <span class="structure-tab active">桥梁</span>
            <span class="structure-tab disabled">道路</span>
            <span class="structure-tab disabled">隧道</span>
          </div>
          
          <!-- 地图控制层（标准/卫星 + 市区县） -->
          <div class="emergency-map-controls">
            <div class="map-type-toggle">
              <span class="toggle-btn active">标准地图</span>
              <span class="toggle-btn disabled">卫星地图</span>
            </div>
            <a-select v-model:value="emergencyCityFilter" style="width: 120px;" size="small" class="city-filter-select">
              <a-select-option value="浙江省">浙江省</a-select-option>
              <a-select-option value="杭州市">杭州市</a-select-option>
              <a-select-option value="宁波市">宁波市</a-select-option>
              <a-select-option value="温州市">温州市</a-select-option>
              <a-select-option value="绍兴市">绍兴市</a-select-option>
              <a-select-option value="湖州市">湖州市</a-select-option>
              <a-select-option value="嘉兴市">嘉兴市</a-select-option>
              <a-select-option value="金华市">金华市</a-select-option>
              <a-select-option value="衢州市">衢州市</a-select-option>
              <a-select-option value="台州市">台州市</a-select-option>
              <a-select-option value="丽水市">丽水市</a-select-option>
              <a-select-option value="舟山市">舟山市</a-select-option>
            </a-select>
          </div>
          
          <div class="map-area">
            <!-- 高德地图 -->
            <div id="emergency-amap-container" class="amap-container"></div>
          </div>
        </div>
      </div>

      <!-- 右侧面板：复盘案例列表 -->
      <div class="panel panel-right">
        <div class="card dark-card">
          <div class="card-title-row">
            <div class="card-title">复盘案例列表</div>
            <a-button type="primary" size="small" class="add-case-btn" @click="handleAddCase">+ 新增</a-button>
          </div>
          <!-- 搜索和筛选 -->
          <div class="case-search-row">
            <a-input v-model:value="caseSearchKeyword" placeholder="请输入搜索内容" size="small" class="case-search-input">
              <template #prefix><SearchOutlined /></template>
            </a-input>
            <a-select v-model:value="caseCityFilter" style="width: 120px;" size="small" class="city-filter-select">
              <a-select-option value="浙江省">浙江省</a-select-option>
              <a-select-option value="杭州市">杭州市</a-select-option>
              <a-select-option value="宁波市">宁波市</a-select-option>
              <a-select-option value="温州市">温州市</a-select-option>
              <a-select-option value="绍兴市">绍兴市</a-select-option>
              <a-select-option value="湖州市">湖州市</a-select-option>
              <a-select-option value="嘉兴市">嘉兴市</a-select-option>
              <a-select-option value="金华市">金华市</a-select-option>
              <a-select-option value="衢州市">衢州市</a-select-option>
              <a-select-option value="台州市">台州市</a-select-option>
              <a-select-option value="丽水市">丽水市</a-select-option>
              <a-select-option value="舟山市">舟山市</a-select-option>
            </a-select>
          </div>
          <div class="case-date-row">
            <a-range-picker v-model:value="caseDateRange" size="small" style="width: 100%;" />
          </div>
          <!-- 表格容器 -->
          <div class="emergency-table-container">
            <a-table :columns="caseColumns" :data-source="filteredCaseList" :pagination="casePagination" size="small" bordered :customRow="(record) => ({ onClick: () => handleCaseRowClick(record) })">
              <template #bodyCell="{ column, record, index }">
                <template v-if="column.key === 'index'">
                  {{ (casePagination.current - 1) * casePagination.pageSize + index + 1 }}
                </template>
              </template>
            </a-table>
          </div>
        </div>
      </div>
    </div>

    <!-- 复盘案例详情弹窗 -->
    <a-modal v-model:open="caseDetailVisible" title="案例详情" :footer="null" width="1000px" centered wrap-class-name="case-detail-modal">
      <div class="case-detail-content" v-if="selectedCase">
        <!-- 顶部基本信息 -->
        <div class="case-info-section">
          <div class="info-row">
            <span class="label">◆ 案例名称：</span>
            <span class="value highlight">{{ selectedCase.name }}</span>
          </div>
          <div class="info-row">
            <span class="label">◆ 发生时间：</span>
            <span class="value">{{ selectedCase.date }}</span>
          </div>
          <div class="info-row">
            <span class="label">◆ 复盘时间：</span>
            <span class="value">{{ selectedCase.reviewDate }}</span>
          </div>
          <div class="info-row">
            <span class="label">◆ 所在位置：</span>
            <span class="value">{{ selectedCase.location }}</span>
          </div>
          <div class="info-row">
            <span class="label">◆ 所在地区：</span>
            <span class="value">{{ selectedCase.city }}</span>
          </div>
          <div class="info-row">
            <span class="label">◆ 详细地址：</span>
            <span class="value">{{ selectedCase.address }}</span>
          </div>
        </div>

        <!-- 事件经过时间轴 -->
        <div class="case-timeline-section">
          <div class="timeline-title">事件经过</div>
          <div class="timeline-container">
            <div v-for="(item, idx) in selectedCase.timeline" :key="idx" class="timeline-item">
              <div class="timeline-left">
                <div class="timeline-badge" :class="item.status"></div>
                <div class="timeline-time">{{ item.time }}</div>
              </div>
              <div class="timeline-right">
                <div class="timeline-status" :class="item.status">
                  {{ getStatusText(item.status) }}
                </div>
                <div class="timeline-content">{{ item.content }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 事件成因和处置情况 -->
        <div class="case-analysis-section">
          <div class="analysis-row">
            <div class="analysis-label">事件成因</div>
            <div class="analysis-value">{{ selectedCase.cause || '暂无数据' }}</div>
          </div>
          <div class="analysis-row">
            <div class="analysis-label">处置情况</div>
            <div class="analysis-value">{{ selectedCase.disposal || '暂无数据' }}</div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 复盘案例新增弹窗 -->
    <a-modal v-model:open="caseAddVisible" title="新增复盘案例" :footer="null" width="1000px" centered wrap-class-name="case-detail-modal">
      <div class="case-detail-content">
        <!-- 顶部基本信息表单 -->
        <div class="case-info-section">
          <div class="case-form-grid">
            <div class="case-form-item">
              <span class="case-form-label">◆ 案例名称：</span>
              <a-input v-model:value="caseForm.name" placeholder="请输入案例名称" class="case-form-input" />
            </div>
            <div class="case-form-item">
              <span class="case-form-label">◆ 发生时间：</span>
              <a-input v-model:value="caseForm.date" placeholder="如 2026-08-01" class="case-form-input" />
            </div>
            <div class="case-form-item">
              <span class="case-form-label">◆ 复盘时间：</span>
              <a-input v-model:value="caseForm.reviewDate" placeholder="如 2026-08-10" class="case-form-input" />
            </div>
            <div class="case-form-item">
              <span class="case-form-label">◆ 所在位置：</span>
              <a-input v-model:value="caseForm.location" placeholder="格式 POINT(经度 纬度)，如 POINT(120.15 30.28)" class="case-form-input" />
            </div>
            <div class="case-form-item">
              <span class="case-form-label">◆ 所在地区：</span>
              <a-select v-model:value="caseForm.city" class="case-form-input case-form-select">
                <a-select-option value="浙江省">浙江省</a-select-option>
                <a-select-option value="杭州市">杭州市</a-select-option>
                <a-select-option value="宁波市">宁波市</a-select-option>
                <a-select-option value="温州市">温州市</a-select-option>
                <a-select-option value="绍兴市">绍兴市</a-select-option>
                <a-select-option value="湖州市">湖州市</a-select-option>
                <a-select-option value="嘉兴市">嘉兴市</a-select-option>
                <a-select-option value="金华市">金华市</a-select-option>
                <a-select-option value="衢州市">衢州市</a-select-option>
                <a-select-option value="台州市">台州市</a-select-option>
                <a-select-option value="丽水市">丽水市</a-select-option>
                <a-select-option value="舟山市">舟山市</a-select-option>
              </a-select>
            </div>
            <div class="case-form-item case-form-item-full">
              <span class="case-form-label">◆ 详细地址：</span>
              <a-input v-model:value="caseForm.address" placeholder="请输入详细地址" class="case-form-input" />
            </div>
          </div>
        </div>

        <!-- 事件经过时间轴 -->
        <div class="case-timeline-section">
          <div class="timeline-title">事件经过</div>
          <div class="timeline-add-row">
            <a-input v-model:value="newTimelineTime" placeholder="时间，如 2025-08-01 13:56:30" class="timeline-add-time" size="small" />
            <a-select v-model:value="newTimelineStatus" class="timeline-add-status" size="small">
              <a-select-option value="alert">触发报警</a-select-option>
              <a-select-option value="handling">处置中</a-select-option>
              <a-select-option value="completed">办结</a-select-option>
            </a-select>
            <a-input v-model:value="newTimelineContent" placeholder="内容描述" style="flex: 1;" size="small" />
            <a-button type="primary" size="small" @click="addTimelineItem">添加</a-button>
          </div>
          <div v-if="caseForm.timeline.length > 0" class="timeline-edit-list">
            <div v-for="(item, idx) in caseForm.timeline" :key="idx" class="timeline-edit-item">
              <span class="timeline-edit-time">{{ item.time }}</span>
              <span class="timeline-edit-status" :class="item.status">{{ getStatusText(item.status) }}</span>
              <span class="timeline-edit-content">{{ item.content }}</span>
              <a-button type="text" size="small" danger @click="removeTimelineItem(idx)">删除</a-button>
            </div>
          </div>
        </div>

        <!-- 事件成因和处置情况 -->
        <div class="case-analysis-section">
          <div class="analysis-row">
            <div class="analysis-label">事件成因</div>
            <a-textarea v-model:value="caseForm.cause" placeholder="请输入事件成因" :rows="2" class="case-form-textarea" />
          </div>
          <div class="analysis-row">
            <div class="analysis-label">处置情况</div>
            <a-textarea v-model:value="caseForm.disposal" placeholder="请输入处置情况" :rows="3" class="case-form-textarea" />
          </div>
        </div>

        <!-- 底部操作按钮 -->
        <div class="case-form-actions">
          <a-button @click="caseAddVisible = false">取消</a-button>
          <a-button type="primary" @click="handleSaveCase">保存</a-button>
        </div>
      </div>
    </a-modal>

    <!-- 应急情况详情弹窗 -->
    <a-modal v-model:open="emergencyDetailVisible" title="应急情况详情" :footer="null" width="900px" centered wrap-class-name="case-detail-modal">
      <div class="emergency-detail-filters">
        <a-form layout="inline" :model="emergencyDetailFilters" style="margin-bottom: 12px;">
          <a-form-item label="归属地区">
            <a-select v-model:value="emergencyDetailFilters.region" placeholder="请选择" allow-clear style="width: 180px">
              <a-select-option value="">全部</a-select-option>
              <a-select-option value="杭州市-拱墅区">杭州市-拱墅区</a-select-option>
              <a-select-option value="杭州市-市本级">杭州市-市本级</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="基地名称">
            <a-input v-model:value="emergencyDetailFilters.name" placeholder="请输入基地名称" allow-clear style="width: 200px" />
          </a-form-item>
        </a-form>
      </div>
      <div class="emergency-detail-table">
        <a-table :columns="emergencyDetailColumns" :data-source="filteredEmergencyBases" :pagination="false" size="small" bordered>
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'index'">
              {{ index + 1 }}
            </template>
          </template>
        </a-table>
      </div>
    </a-modal>

    <!-- 安全隐患排查整治子页签 -->
    <div class="ops2-sub-tabs" v-show="cockpitTab === 'ops2'">
      <div 
        v-for="tab in ops2SubTabs" 
        :key="tab" 
        class="ops2-sub-tab" 
        :class="{ active: ops2SubTab === tab }" 
        @click="ops2SubTab = tab"
      >{{ tab }}</div>
    </div>

    <!-- 定期检测 -->
    <div class="cockpit-body ops2-body" v-show="cockpitTab === 'ops2' && ops2SubTab === '定期检测'">
      <!-- 城市道路 -->
      <div class="ops2-card road-card">
        <div class="ops2-card-header">
          <span class="header-icon">▌</span>
          <span class="header-title">城市道路</span>
          <span class="header-icon">▌</span>
        </div>
        <div class="ops2-card-content">
          <!-- 常规检测 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-arrow">▶</span>
              <span class="section-name">常规检测</span>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-road"><path d="M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">应检数</div>
                  <div class="item-value digital">3329.07<span class="unit">km</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-chart"><path d="M3 13h2v8H3zm4-6h2v14H7zm4 4h2v10h-2zm4-8h2v18h-2zm4 6h2v12h-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">本年度累计检测</div>
                  <div class="item-value">2,774.09<span class="unit">km</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-clock"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">即将超期(不足30天)</div>
                  <div class="item-value digital">170.16<span class="unit">km</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">超期未检</div>
                  <div class="item-value warning">554.82<span class="unit">km</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-clipboard"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">应检未检数</div>
                  <div class="item-value warning">554.98<span class="unit">km</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-check"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">检测完成率</div>
                  <div class="item-value highlight">83.33<span class="unit">%</span></div>
                </div>
              </div>
            </div>
          </div>
          <!-- 路段分级情况统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">路段分级情况统计</span>
            </div>
            <div class="grade-stats">
              <div class="ring-chart-wrapper">
                <div class="ring-chart road-ring" @click="showRingTooltip('road', $event)">
                  <div class="ring-center">
                    <div class="center-text">道路<br/>数据占比</div>
                  </div>
                </div>
                <div class="ring-labels">
                  <div class="label-item"><span class="label-dot a"></span>A级 49.97%</div>
                  <div class="label-item"><span class="label-dot b"></span>B级 47.87%</div>
                  <div class="label-item"><span class="label-dot c"></span>C级 1.3%</div>
                  <div class="label-item"><span class="label-dot d"></span>D级 0.86%</div>
                </div>
              </div>
              <div class="grade-list">
                <div class="grade-row"><span class="grade-label">A级</span><span class="grade-value">1831.60km</span></div>
                <div class="grade-row"><span class="grade-label">B级</span><span class="grade-value">1754.46km</span></div>
                <div class="grade-row"><span class="grade-label">C级</span><span class="grade-value">47.80km</span></div>
                <div class="grade-row"><span class="grade-label">D级</span><span class="grade-value">31.53km</span></div>
              </div>
            </div>
          </div>
          <!-- 设区市数据统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">设区市数据统计</span>
            </div>
            <div class="ops2-table-wrapper">
              <table class="ops2-table">
                <thead>
                  <tr>
                    <th>设区市</th>
                    <th>应检数<br/>(km)</th>
                    <th>即将超期<br/>(km)</th>
                    <th>超期未检<br/>(km)</th>
                    <th>检测完成率<br/>(%)</th>
                    <th>A级路段<br/>(km)</th>
                    <th>B级路段<br/>(km)</th>
                    <th>C级路段<br/>(km)</th>
                    <th>D级路段<br/>(km)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>杭州市</td><td>1020</td><td>52.0</td><td>170.2</td><td>85.0</td><td>510.5</td><td>497.2</td><td>10.6</td><td>8.0</td></tr>
                  <tr><td>宁波市</td><td>520</td><td>26.5</td><td>86.7</td><td>83.5</td><td>260.3</td><td>255.8</td><td>5.4</td><td>4.1</td></tr>
                  <tr><td>温州市</td><td>230</td><td>11.7</td><td>38.4</td><td>83.8</td><td>115.1</td><td>91.8</td><td>51.3</td><td>21.1</td></tr>
                  <tr><td>嘉兴市</td><td>71</td><td>3.6</td><td>11.9</td><td>83.2</td><td>35.5</td><td>0</td><td>0</td><td>0</td></tr>
                  <tr><td>湖州市</td><td>212</td><td>10.8</td><td>35.4</td><td>83.3</td><td>106.3</td><td>0</td><td>0</td><td>0</td></tr>
                  <tr><td>绍兴市</td><td>351</td><td>17.9</td><td>58.6</td><td>83.3</td><td>175.7</td><td>125.3</td><td>1.8</td><td>0</td></tr>
                  <tr><td>金华市</td><td>375</td><td>19.1</td><td>62.5</td><td>83.3</td><td>188.4</td><td>150.5</td><td>18.9</td><td>7.1</td></tr>
                  <tr><td>衢州市</td><td>175</td><td>8.9</td><td>29.1</td><td>83.3</td><td>87.4</td><td>69.1</td><td>15.6</td><td>5.1</td></tr>
                  <tr><td>舟山市</td><td>95</td><td>4.8</td><td>15.8</td><td>83.3</td><td>47.4</td><td>36.9</td><td>8.8</td><td>2.1</td></tr>
                  <tr><td>台州市</td><td>320</td><td>16.3</td><td>53.5</td><td>83.3</td><td>160.2</td><td>128.0</td><td>22.1</td><td>6.0</td></tr>
                  <tr><td>丽水市</td><td>196</td><td>10.0</td><td>32.8</td><td>83.3</td><td>98.1</td><td>73.7</td><td>18.4</td><td>7.3</td></tr>
                  <tr class="total-row"><td>合计</td><td>3565</td><td>181.6</td><td>594.8</td><td>83.3</td><td>1784.9</td><td>1428.3</td><td>152.7</td><td>60.8</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- 城市桥梁 -->
      <div class="ops2-card bridge-card">
        <div class="ops2-card-header">
          <span class="header-icon">▌</span>
          <span class="header-title">城市桥梁</span>
          <span class="header-icon">▌</span>
        </div>
        <div class="ops2-card-content">
          <!-- 常规检测 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-arrow">▶</span>
              <span class="section-name">常规检测</span>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-bridge"><path d="M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">应检数</div>
                  <div class="item-value digital">05128<span class="unit">座</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-chart"><path d="M3 13h2v8H3zm4-6h2v14H7zm4 4h2v10h-2zm4-8h2v18h-2zm4 6h2v12h-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">本年度累计检测</div>
                  <div class="item-value digital">03513<span class="unit">座</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-clock"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">即将超期(不足30天)</div>
                  <div class="item-value digital">00855<span class="unit">座</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">超期未检</div>
                  <div class="item-value digital">00703<span class="unit">座</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-clipboard"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">应检未检数</div>
                  <div class="item-value warning">1615<span class="unit">座</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-check"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">检测完成率</div>
                  <div class="item-value highlight">68.73<span class="unit">%</span></div>
                </div>
              </div>
            </div>
          </div>
          <!-- 桥梁分级情况统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">桥梁分级情况统计</span>
            </div>
            <div class="grade-stats">
              <div class="ring-chart-wrapper">
                <div class="ring-chart bridge-ring" @click="showRingTooltip('bridge', $event)">
                  <div class="ring-center">
                    <div class="center-text">桥梁<br/>数据占比</div>
                  </div>
                </div>
                <div class="ring-labels">
                  <div class="label-item"><span class="label-dot a"></span>A级 44.89%</div>
                  <div class="label-item"><span class="label-dot b"></span>B级 48.34%</div>
                  <div class="label-item"><span class="label-dot c"></span>C级 6.23%</div>
                  <div class="label-item"><span class="label-dot d"></span>D级 0.54%</div>
                  <div class="label-item"><span class="label-dot e"></span>E级 0%</div>
                  <div class="label-item"><span class="label-dot pass"></span>合格 99.46%</div>
                  <div class="label-item"><span class="label-dot fail"></span>不合格 0.54%</div>
                </div>
              </div>
              <div class="grade-list">
                <div class="grade-row"><span class="grade-label">A级</span><span class="grade-value">2095座</span></div>
                <div class="grade-row"><span class="grade-label">B级</span><span class="grade-value">2256座</span></div>
                <div class="grade-row"><span class="grade-label">C级</span><span class="grade-value">291座</span></div>
                <div class="grade-row"><span class="grade-label">D级</span><span class="grade-value">25座</span></div>
                <div class="grade-row"><span class="grade-label">E级</span><span class="grade-value">0座</span></div>
                <div class="grade-row"><span class="grade-label">合格</span><span class="grade-value">4646座</span></div>
                <div class="grade-row"><span class="grade-label">不合格</span><span class="grade-value">25座</span></div>
              </div>
            </div>
          </div>
          <!-- 设区市数据统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">设区市数据统计</span>
            </div>
            <div class="ops2-table-wrapper">
              <table class="ops2-table">
                <thead>
                  <tr>
                    <th>设区市</th>
                    <th>应检数<br/>(座)</th>
                    <th>即将超期<br/>(座)</th>
                    <th>超期未检<br/>(座)</th>
                    <th>检测完成率<br/>(%)</th>
                    <th>合格桥梁<br/>(座)</th>
                    <th>不合格桥梁<br/>(座)</th>
                    <th>A级桥梁<br/>(座)</th>
                    <th>B级桥梁<br/>(座)</th>
                    <th>C级桥梁<br/>(座)</th>
                    <th>D级桥梁<br/>(座)</th>
                    <th>E级桥梁<br/>(座)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>杭州市</td><td>500</td><td>48</td><td>80</td><td>72.0</td><td>478</td><td>2</td><td>111</td><td>99</td><td>21</td><td>0</td><td>0</td></tr>
                  <tr><td>宁波市</td><td>420</td><td>40</td><td>67</td><td>72.1</td><td>405</td><td>1</td><td>37</td><td>33</td><td>7</td><td>0</td><td>0</td></tr>
                  <tr><td>温州市</td><td>400</td><td>38</td><td>63</td><td>72.3</td><td>383</td><td>1</td><td>82</td><td>167</td><td>27</td><td>5</td><td>0</td></tr>
                  <tr><td>嘉兴市</td><td>620</td><td>60</td><td>99</td><td>72.3</td><td>598</td><td>2</td><td>680</td><td>552</td><td>64</td><td>7</td><td>0</td></tr>
                  <tr><td>湖州市</td><td>300</td><td>29</td><td>48</td><td>72.0</td><td>288</td><td>1</td><td>247</td><td>225</td><td>10</td><td>1</td><td>0</td></tr>
                  <tr><td>绍兴市</td><td>500</td><td>48</td><td>80</td><td>72.0</td><td>480</td><td>2</td><td>350</td><td>606</td><td>89</td><td>6</td><td>0</td></tr>
                  <tr><td>金华市</td><td>460</td><td>44</td><td>74</td><td>72.2</td><td>442</td><td>1</td><td>289</td><td>312</td><td>45</td><td>8</td><td>0</td></tr>
                  <tr><td>衢州市</td><td>240</td><td>23</td><td>38</td><td>72.5</td><td>230</td><td>1</td><td>156</td><td>178</td><td>22</td><td>3</td><td>0</td></tr>
                  <tr><td>舟山市</td><td>180</td><td>17</td><td>28</td><td>72.2</td><td>173</td><td>1</td><td>98</td><td>112</td><td>15</td><td>2</td><td>0</td></tr>
                  <tr><td>台州市</td><td>430</td><td>41</td><td>69</td><td>72.1</td><td>414</td><td>1</td><td>267</td><td>289</td><td>38</td><td>4</td><td>0</td></tr>
                  <tr><td>丽水市</td><td>280</td><td>27</td><td>45</td><td>72.1</td><td>268</td><td>1</td><td>178</td><td>195</td><td>28</td><td>6</td><td>0</td></tr>
                  <tr class="total-row"><td>合计</td><td>4330</td><td>415</td><td>691</td><td>72.2</td><td>4079</td><td>14</td><td>2495</td><td>2768</td><td>366</td><td>42</td><td>0</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- 城市隧道 -->
      <div class="ops2-card tunnel-card">
        <div class="ops2-card-header">
          <span class="header-icon"></span>
          <span class="header-title">城市隧道</span>
          <span class="header-icon">▌</span>
        </div>
        <div class="ops2-card-content">
          <!-- 常规检测 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-arrow">▶</span>
              <span class="section-name">常规检测</span>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-tunnel"><path d="M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">应检数</div>
                  <div class="item-value digital">00225<span class="unit">座</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-chart"><path d="M3 13h2v8H3zm4-6h2v14H7zm4 4h2v10h-2zm4-8h2v18h-2zm4 6h2v12h-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">本年度累计检测</div>
                  <div class="item-value digital">00178<span class="unit">座</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-clock"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">即将超期(不足30天)</div>
                  <div class="item-value digital">00047<span class="unit">座</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">超期未检</div>
                  <div class="item-value digital">00058<span class="unit">座</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-clipboard"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">应检未检数</div>
                  <div class="item-value warning">00047<span class="unit">座</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-check"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">检测完成率</div>
                  <div class="item-value highlight">73.78<span class="unit">%</span></div>
                </div>
              </div>
            </div>
          </div>
          <!-- 隧道分级情况统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">隧道分级情况统计</span>
            </div>
            <div class="grade-stats">
              <div class="ring-chart-wrapper">
                <div class="ring-chart tunnel-ring" @click="showRingTooltip('tunnel', $event)">
                  <div class="ring-center">
                    <div class="center-text">隧道<br/>数据占比</div>
                  </div>
                </div>
                <div class="ring-labels">
                  <div class="label-item"><span class="label-dot a"></span>A级 50.41%</div>
                  <div class="label-item"><span class="label-dot b"></span>B级 33.61%</div>
                  <div class="label-item"><span class="label-dot c"></span>C级 15.98%</div>
                  <div class="label-item"><span class="label-dot d"></span>D级 0%</div>
                  <div class="label-item"><span class="label-dot e"></span>E级 0%</div>
                </div>
              </div>
              <div class="grade-list">
                <div class="grade-row"><span class="grade-label">A级</span><span class="grade-value">123座</span></div>
                <div class="grade-row"><span class="grade-label">B级</span><span class="grade-value">82座</span></div>
                <div class="grade-row"><span class="grade-label">C级</span><span class="grade-value">39座</span></div>
                <div class="grade-row"><span class="grade-label">D级</span><span class="grade-value">0座</span></div>
                <div class="grade-row"><span class="grade-label">E级</span><span class="grade-value">0座</span></div>
              </div>
            </div>
          </div>
          <!-- 设区市数据统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">设区市数据统计</span>
            </div>
            <div class="ops2-table-wrapper">
              <table class="ops2-table">
                <thead>
                  <tr>
                    <th>设区市</th>
                    <th>应检数<br/>(座)</th>
                    <th>即将超期<br/>(座)</th>
                    <th>超期未检<br/>(座)</th>
                    <th>检测完成率<br/>(%)</th>
                    <th>A级隧道<br/>(座)</th>
                    <th>B级隧道<br/>(座)</th>
                    <th>C级隧道<br/>(座)</th>
                    <th>D级隧道<br/>(座)</th>
                    <th>E级隧道<br/>(座)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>杭州市</td><td>25</td><td>3</td><td>5</td><td>76.0</td><td>19</td><td>11</td><td>7</td><td>0</td><td>0</td></tr>
                  <tr><td>宁波市</td><td>20</td><td>2</td><td>4</td><td>75.0</td><td>7</td><td>2</td><td>0</td><td>0</td><td>0</td></tr>
                  <tr><td>温州市</td><td>12</td><td>1</td><td>3</td><td>75.0</td><td>2</td><td>2</td><td>0</td><td>0</td><td>0</td></tr>
                  <tr><td>嘉兴市</td><td>4</td><td>1</td><td>1</td><td>75.0</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
                  <tr><td>湖州市</td><td>4</td><td>1</td><td>1</td><td>75.0</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
                  <tr><td>绍兴市</td><td>6</td><td>1</td><td>1</td><td>83.3</td><td>0</td><td>4</td><td>1</td><td>0</td><td>0</td></tr>
                  <tr><td>金华市</td><td>12</td><td>1</td><td>2</td><td>83.3</td><td>5</td><td>2</td><td>1</td><td>0</td><td>0</td></tr>
                  <tr><td>衢州市</td><td>5</td><td>1</td><td>1</td><td>80.0</td><td>2</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
                  <tr><td>舟山市</td><td>3</td><td>0</td><td>1</td><td>66.7</td><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
                  <tr><td>台州市</td><td>8</td><td>1</td><td>1</td><td>87.5</td><td>3</td><td>2</td><td>0</td><td>0</td><td>0</td></tr>
                  <tr><td>丽水市</td><td>5</td><td>1</td><td>1</td><td>80.0</td><td>2</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
                  <tr class="total-row"><td>合计</td><td>104</td><td>14</td><td>21</td><td>79.8</td><td>43</td><td>26</td><td>9</td><td>0</td><td>0</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 项目管理页面 -->
    <div class="cockpit-body project-body" v-show="cockpitTab === 'project'">
      <!-- 左侧面板：改造项目 -->
      <div class="panel panel-left">
        <!-- 地图视图：改造项目模块 -->
        <template v-if="projectViewMode === 'map'">
          <!-- 改造项目 - 道路 -->
          <div class="card dark-card new-project-card" :class="{ 'module-highlighted': projectActiveModule === 'ops-road' }" @click="setProjectActiveModule('ops-road')">
            <div class="new-project-title">改造项目 - 道路</div>
            <div class="new-project-stats-grid scrollable-grid">
              <div class="new-stat-item">
                <div class="new-stat-label">待改造道路项目数(个)</div>
                <div class="new-stat-value blue">{{ projectRebuildData.road.pendingProjectCount }}<span class="new-stat-unit"> 个</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">待改造道路数（条）</div>
                <div class="new-stat-value cyan">{{ projectRebuildData.road.pendingRoadCount }}<span class="new-stat-unit"> 条</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">待改造道路长度</div>
                <div class="new-stat-value cyan">{{ projectRebuildData.road.pendingLength }}<span class="new-stat-unit"> 公里</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">已完成改造道路长度</div>
                <div class="new-stat-value green">{{ projectRebuildData.road.completedLength }}<span class="new-stat-unit"> 公里</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">完成率</div>
                <div class="new-stat-value yellow">{{ projectRebuildData.road.completionRate }}%</div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">总投资</div>
                <div class="new-stat-value orange">{{ projectRebuildData.road.totalInvestment }}<span class="new-stat-unit"> 万元</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">本年度计划投资</div>
                <div class="new-stat-value red">{{ projectRebuildData.road.yearPlanInvestment }}<span class="new-stat-unit"> 万元</span></div>
              </div>
              <div class="new-stat-item full-width">
                <div class="new-stat-label">累计完成投资</div>
                <div class="new-stat-value pink">{{ projectRebuildData.road.completedInvestment }}<span class="new-stat-unit"> 万元</span></div>
              </div>
            </div>
          </div>

          <!-- 改造项目 - 桥梁 -->
          <div class="card dark-card new-project-card" :class="{ 'module-highlighted': projectActiveModule === 'ops-bridge' }" @click="setProjectActiveModule('ops-bridge')">
            <div class="new-project-title">改造项目 - 桥梁</div>
            <div class="new-project-stats-grid scrollable-grid">
              <div class="new-stat-item">
                <div class="new-stat-label">待改造桥梁项目数(个)</div>
                <div class="new-stat-value blue">{{ projectRebuildData.bridge.pendingProjectCount }}<span class="new-stat-unit"> 个</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">待改造桥梁数(座)</div>
                <div class="new-stat-value cyan">{{ projectRebuildData.bridge.pendingBridgeCount }}<span class="new-stat-unit"> 座</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">已完成改造桥梁数</div>
                <div class="new-stat-value green">{{ projectRebuildData.bridge.completedCount }}<span class="new-stat-unit"> 座</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">完成率</div>
                <div class="new-stat-value yellow">{{ projectRebuildData.bridge.completionRate }}%</div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">总投资</div>
                <div class="new-stat-value orange">{{ projectRebuildData.bridge.totalInvestment }}<span class="new-stat-unit"> 万元</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">本年度计划投资</div>
                <div class="new-stat-value red">{{ projectRebuildData.bridge.yearPlanInvestment }}<span class="new-stat-unit"> 万元</span></div>
              </div>
              <div class="new-stat-item full-width">
                <div class="new-stat-label">累计完成投资</div>
                <div class="new-stat-value pink">{{ projectRebuildData.bridge.completedInvestment }}<span class="new-stat-unit"> 万元</span></div>
              </div>
            </div>
          </div>

          <!-- 改造项目 - 隧道 -->
          <div class="card dark-card new-project-card" :class="{ 'module-highlighted': projectActiveModule === 'ops-tunnel' }" @click="setProjectActiveModule('ops-tunnel')">
            <div class="new-project-title">改造项目 - 隧道</div>
            <div class="new-project-stats-grid scrollable-grid">
              <div class="new-stat-item">
                <div class="new-stat-label">待改造隧道项目数（个）</div>
                <div class="new-stat-value blue">{{ projectRebuildData.tunnel.pendingProjectCount }}<span class="new-stat-unit"> 个</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">待改造隧道数（座）</div>
                <div class="new-stat-value cyan">{{ projectRebuildData.tunnel.pendingTunnelCount }}<span class="new-stat-unit"> 座</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">已完成改造隧道数</div>
                <div class="new-stat-value green">{{ projectRebuildData.tunnel.completedCount }}<span class="new-stat-unit"> 座</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">完成率</div>
                <div class="new-stat-value yellow">{{ projectRebuildData.tunnel.completionRate }}%</div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">总投资</div>
                <div class="new-stat-value orange">{{ projectRebuildData.tunnel.totalInvestment }}<span class="new-stat-unit"> 万元</span></div>
              </div>
              <div class="new-stat-item">
                <div class="new-stat-label">本年度计划投资</div>
                <div class="new-stat-value red">{{ projectRebuildData.tunnel.yearPlanInvestment }}<span class="new-stat-unit"> 万元</span></div>
              </div>
              <div class="new-stat-item full-width">
                <div class="new-stat-label">累计完成投资</div>
                <div class="new-stat-value pink">{{ projectRebuildData.tunnel.completedInvestment }}<span class="new-stat-unit"> 万元</span></div>
              </div>
            </div>
          </div>
        </template>
        
        <!-- 列表视图：运维项目列表 -->
        <template v-else>
          <div class="card dark-card stat-card-compact list-card">
            <div class="list-header">
              <h3 class="list-title">运维项目列表</h3>
              <div class="list-stats">
                <span class="stat-item"><strong>{{ opsProjectStats.total }}</strong> 总数</span>
                <span class="stat-item"><strong>{{ opsProjectStats.early }}</strong> 前期</span>
                <span class="stat-item"><strong>{{ opsProjectStats.started }}</strong> 已开工</span>
                <span class="stat-item"><strong>{{ opsProjectStats.completed }}</strong> 已完成</span>
              </div>
            </div>
            <div class="list-table-wrapper">
              <table class="project-table">
                <thead>
                  <tr>
                    <th>序号</th>
                    <th>归属地区</th>
                    <th>项目名称</th>
                    <th>类型</th>
                    <th>项目状态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in opsProjectList" :key="item.id" @click="viewOpsProjectDetail(item)">
                    <td>{{ index + 1 }}</td>
                    <td>{{ item.region }}</td>
                    <td>{{ item.name }}</td>
                    <td>{{ item.type }}</td>
                    <td><span :class="['status-badge', 'status-' + getStatusClass(item.status)]">{{ item.status }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>
      </div>

      <!-- 中间地图区 -->
      <div class="panel panel-center">
        <!-- 地图上方指标模块（列表视图和地图视图都显示） -->
        <div class="map-indicator-modules-outside">
            <div class="indicator-module" :class="{ 'module-highlighted': projectActiveModule === 'overview' }" @click="setProjectActiveModule('overview')" style="cursor:pointer;">
              <div class="module-title">项目概况</div>
              <div class="module-stats">
                <div class="stat-item"><div class="stat-label">项目总数</div><div class="stat-value blue">{{ projectOverviewData.totalProjects }}<span class="stat-unit"> 个</span></div></div>
                <div class="stat-item"><div class="stat-label">前期数量</div><div class="stat-value yellow">{{ projectOverviewData.preliminaryProjects }}<span class="stat-unit"> 个</span></div></div>
                <div class="stat-item"><div class="stat-label">已开工数量</div><div class="stat-value cyan">{{ projectOverviewData.ongoingProjects }}<span class="stat-unit"> 个</span></div></div>
                <div class="stat-item"><div class="stat-label">已完工数量</div><div class="stat-value green">{{ projectOverviewData.completedProjects }}<span class="stat-unit"> 个</span></div></div>
              </div>
            </div>
            <div class="indicator-module" :class="{ 'module-highlighted': projectActiveModule === 'investment' }" @click="setProjectActiveModule('investment')" style="cursor:pointer;">
              <div class="module-title">投资概况</div>
              <div class="module-stats">
                <div class="stat-item"><div class="stat-label">项目总投资</div><div class="stat-value orange">{{ projectOverviewData.totalInvestment }}<span class="stat-unit"> 万元</span></div></div>
                <div class="stat-item"><div class="stat-label">本年度计划投资</div><div class="stat-value yellow">{{ projectOverviewData.yearPlanInvestment }}<span class="stat-unit"> 万元</span></div></div>
                <div class="stat-item"><div class="stat-label">累计完成投资</div><div class="stat-value red">{{ projectOverviewData.completedInvestment }}<span class="stat-unit"> 万元</span></div></div>
              </div>
            </div>
          </div>
        
        <div class="card dark-card map-card">
          <!-- 地图工具栏（行政区划选择 + 标准/卫星地图切换） -->
          <div class="map-toolbar">
            <div class="map-type-toggle" @click="toggleProjectMapType">
              <span :class="{ active: projectMapStyle === 'standard' }">标准地图</span>
              <span :class="{ active: projectMapStyle === 'satellite' }">卫星地图</span>
            </div>
            <div class="map-selector" @click="showProjectCityDropdown = !showProjectCityDropdown">
              <span class="selector-text">{{ projectCurrentCity }}</span>
              <span class="selector-arrow" :class="{ open: showProjectCityDropdown }">&#9662;</span>
              <div class="city-dropdown" v-show="showProjectCityDropdown" @click.stop>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '浙江省' }" @click="selectProjectCity('浙江省')">浙江省</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '杭州市' }" @click="selectProjectCity('杭州市')">杭州市</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '宁波市' }" @click="selectProjectCity('宁波市')">宁波市</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '温州市' }" @click="selectProjectCity('温州市')">温州市</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '绍兴市' }" @click="selectProjectCity('绍兴市')">绍兴市</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '湖州市' }" @click="selectProjectCity('湖州市')">湖州市</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '嘉兴市' }" @click="selectProjectCity('嘉兴市')">嘉兴市</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '金华市' }" @click="selectProjectCity('金华市')">金华市</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '衢州市' }" @click="selectProjectCity('衢州市')">衢州市</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '台州市' }" @click="selectProjectCity('台州市')">台州市</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '丽水市' }" @click="selectProjectCity('丽水市')">丽水市</div>
                <div class="dropdown-item" :class="{ active: projectCurrentCity === '舟山市' }" @click="selectProjectCity('舟山市')">舟山市</div>
              </div>
            </div>
            <!-- 视图切换按钮 -->
            <button class="view-toggle-btn" @click="toggleProjectView" title="切换视图">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
              </svg>
              <span class="toggle-label">{{ projectViewMode === 'map' ? '列表视图' : '地图视图' }}</span>
            </button>
          </div>
          
          <!-- 地图视图 -->
          <template v-if="projectViewMode === 'map'">
            <div class="static-map-container static-map-with-bars">
              <img src="/zhejiang-province-map.png" alt="浙江省地图" class="static-map-bg" />
              <div class="city-bars-overlay">
                <div v-for="(data, cityName) in cityProjectStats" :key="cityName" 
                     class="city-bar-item"
                     :style="{ left: getCityPosition(cityName).x + '%', top: getCityPosition(cityName).y + '%' }"
                     @mouseenter="showProjectTooltip(cityName, data, $event)"
                     @mouseleave="hideProjectTooltip">
                  <div class="bar-chart-wrapper">
                    <div class="bar-group">
                      <div class="bar bar-project-total" :style="{ height: (data.total / maxProjectValue * 100) + 'px' }">
                        <span class="bar-value">{{ data.total }}</span>
                      </div>
                      <div class="bar bar-project-ongoing" :style="{ height: (data.ongoing / maxProjectValue * 100) + 'px' }">
                        <span class="bar-value">{{ data.ongoing }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="city-name-label">{{ cityName.replace('市', '') }}</div>
                </div>
              </div>
              <!-- 悬浮提示框（fixed定位） -->
              <div v-if="showProjectTip"
                   class="project-tooltip"
                   :style="{ left: projectTooltipX + 'px', top: projectTooltipY + 'px', position: 'fixed' }">
                <button class="tooltip-close-btn" @click="hideProjectTooltip">×</button>
                <div class="tooltip-item-box total-box">
                  <div class="item-label">{{ projectTooltipLabels.total }}</div>
                  <div class="item-value">{{ currentProjectTooltipData?.total || 0 }}</div>
                  <div class="item-bar total-bar"></div>
                </div>
                <div class="tooltip-item-box ongoing-box">
                  <div class="item-label">{{ projectTooltipLabels.ongoing }}</div>
                  <div class="item-value">{{ currentProjectTooltipData?.ongoing || 0 }}</div>
                  <div class="item-bar ongoing-bar"></div>
                </div>
              </div>
              <!-- 图例 -->
              <div class="bar-legend">
                <div class="legend-item">
                  <span class="legend-color legend-project-total"></span>
                  <span class="legend-text">{{ projectTooltipLabels.total }}</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color legend-project-ongoing"></span>
                  <span class="legend-text">{{ projectTooltipLabels.ongoing }}</span>
                </div>
              </div>
            </div>
          </template>
          
          <!-- 列表视图：高德地图 -->
          <template v-else>
            <div ref="projectMapRef" class="amap-container" style="height: calc(100% - 80px); margin-top: 8px;"></div>
            <!-- 项目点位图例 -->
            <div class="project-map-legend">
              <div class="legend-items">
                <div class="legend-item"><span class="legend-line road-ops"></span>道路运维项目</div>
                <div class="legend-item"><span class="legend-line bridge-ops"></span>桥梁运维项目</div>
                <div class="legend-item"><span class="legend-line tunnel-ops"></span>隧道运维项目</div>
                <div class="legend-item"><span class="legend-line road-new"></span>道路新建项目</div>
                <div class="legend-item"><span class="legend-line bridge-new"></span>桥梁新建项目</div>
                <div class="legend-item"><span class="legend-line tunnel-new"></span>隧道新建项目</div>
              </div>
            </div>
        </template>

      </div>
    </div>

      <!-- 右侧面板：新建项目 -->
      <div class="panel panel-right">
        <!-- 地图视图：新建项目模块 -->
        <template v-if="projectViewMode === 'map'">
          <!-- 新建项目 - 道路 -->
        <div class="card dark-card stat-card-compact hazard-module-card" :class="{ 'module-highlighted': projectActiveModule === 'new-road' }" @click="setProjectActiveModule('new-road')">
          <div class="card-title-row">
            <div class="card-title">新建项目 - 道路</div>
          </div>
          
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">新建道路项目数</div>
                <div class="stat-value blue">{{ projectNewData.road.newProjectCount }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">计划新增道路数</div>
                <div class="stat-value green">{{ projectNewData.road.planNewRoadCount }}<span class="stat-unit"> 条</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">计划新建道路长度</div>
                <div class="stat-value cyan">{{ projectNewData.road.planNewLength }}<span class="stat-unit"> 公里</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">已完成新建道路长度</div>
                <div class="stat-value yellow">{{ projectNewData.road.completedNewLength }}<span class="stat-unit"> 公里</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">完成率</div>
                <div class="stat-value orange">{{ projectNewData.road.completionRate }}%</div>
              </div>
              <div class="stat-block">
                <div class="stat-label">总投资</div>
                <div class="stat-value red">{{ projectNewData.road.totalInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">本年度计划投资</div>
                <div class="stat-value purple">{{ projectNewData.road.yearPlanInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">累计完成投资</div>
                <div class="stat-value pink">{{ projectNewData.road.completedInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 新建项目 - 桥梁 -->
        <div class="card dark-card stat-card-compact hazard-module-card" :class="{ 'module-highlighted': projectActiveModule === 'new-bridge' }" @click="setProjectActiveModule('new-bridge')">
          <div class="card-title-row">
            <div class="card-title">新建项目 - 桥梁</div>
          </div>
          
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">新建桥梁项目数</div>
                <div class="stat-value blue">{{ projectNewData.bridge.newProjectCount }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">计划新建桥梁数</div>
                <div class="stat-value green">{{ projectNewData.bridge.planNewLength }}<span class="stat-unit"> 座</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">已完成新建桥梁数</div>
                <div class="stat-value cyan">{{ projectNewData.bridge.completedNewLength }}<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">完成率</div>
                <div class="stat-value yellow">{{ projectNewData.bridge.completionRate }}%</div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">总投资</div>
                <div class="stat-value orange">{{ projectNewData.bridge.totalInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">本年度计划投资</div>
                <div class="stat-value red">{{ projectNewData.bridge.yearPlanInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">累计完成投资</div>
                <div class="stat-value purple">{{ projectNewData.bridge.completedInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 新建项目 - 隧道 -->
        <div class="card dark-card stat-card-compact hazard-module-card" :class="{ 'module-highlighted': projectActiveModule === 'new-tunnel' }" @click="setProjectActiveModule('new-tunnel')">
          <div class="card-title-row">
            <div class="card-title">新建项目 - 隧道</div>
          </div>
          
          <div class="road-stats compact">
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">新建隧道项目数</div>
                <div class="stat-value blue">{{ projectNewData.tunnel.newProjectCount }}<span class="stat-unit"> 个</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">计划新建隧道数</div>
                <div class="stat-value green">{{ projectNewData.tunnel.planNewLength }}<span class="stat-unit"> 座</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">已完成新建隧道数</div>
                <div class="stat-value cyan">{{ projectNewData.tunnel.completedNewLength }}<span class="stat-unit"> 座</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">完成率</div>
                <div class="stat-value yellow">{{ projectNewData.tunnel.completionRate }}%</div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">总投资</div>
                <div class="stat-value orange">{{ projectNewData.tunnel.totalInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
              <div class="stat-block">
                <div class="stat-label">本年度计划投资</div>
                <div class="stat-value red">{{ projectNewData.tunnel.yearPlanInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-block">
                <div class="stat-label">累计完成投资</div>
                <div class="stat-value purple">{{ projectNewData.tunnel.completedInvestment }}<span class="stat-unit"> 万元</span></div>
              </div>
            </div>
          </div>
        </div>
        </template>
        
        <!-- 列表视图：新建项目列表 -->
        <template v-else>
          <div class="card dark-card stat-card-compact list-card">
            <div class="list-header">
              <h3 class="list-title">新建项目列表</h3>
              <div class="list-stats">
                <span class="stat-item"><strong>{{ newProjectStats.total }}</strong> 总数</span>
                <span class="stat-item"><strong>{{ newProjectStats.early }}</strong> 前期</span>
                <span class="stat-item"><strong>{{ newProjectStats.started }}</strong> 已开工</span>
                <span class="stat-item"><strong>{{ newProjectStats.completed }}</strong> 已完成</span>
              </div>
            </div>
            <div class="list-table-wrapper">
              <table class="project-table">
                <thead>
                  <tr>
                    <th>序号</th>
                    <th>归属地区</th>
                    <th>项目名称</th>
                    <th>类型</th>
                    <th>项目状态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in newProjectList" :key="item.id" @click="viewNewProjectDetail(item)">
                    <td>{{ index + 1 }}</td>
                    <td>{{ item.region }}</td>
                    <td>{{ item.name }}</td>
                    <td>{{ item.type }}</td>
                    <td><span :class="['status-badge', 'status-' + getStatusClass(item.status)]">{{ item.status }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- 日常巡检 -->
    <div class="cockpit-body ops2-body" v-show="cockpitTab === 'ops2' && ops2SubTab === '日常巡检'">
      <!-- 城市道路 -->
      <div class="ops2-card road-card hazard-layout">
        <div class="ops2-card-header">
          <span class="header-icon">▌</span>
          <span class="header-title">城市道路</span>
          <span class="header-icon">▌</span>
        </div>
        <div class="ops2-card-content">
          <!-- 排查指标 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-arrow">▶</span>
              <span class="section-name">排查情况</span>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-road"><path d="M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">排查总数</div>
                  <div class="item-value digital">3580.25<span class="unit">km</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-chart"><path d="M3 13h2v8H3zm4-6h2v14H7zm4 4h2v10h-2zm4-8h2v18h-2zm4 6h2v12h-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">排查已完成</div>
                  <div class="item-value">2,985.12<span class="unit">km</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">超期未巡</div>
                  <div class="item-value warning">595.13<span class="unit">km</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-check"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">完成率</div>
                  <div class="item-value highlight">83.38<span class="unit">%</span></div>
                </div>
              </div>
            </div>
          </div>
          <!-- 设区市数据统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">设区市数据统计</span>
            </div>
            <!-- 列表视图 -->
            <div class="ops2-table-wrapper">
              <table class="ops2-table">
                <thead>
                  <tr>
                    <th>设区市</th>
                    <th>排查总数<br/>(km)</th>
                    <th>排查已完成<br/>(km)</th>
                    <th>排查未完成<br/>(km)</th>
                    <th>超期未巡<br/>(km)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>杭州市</td><td>1095</td><td>912</td><td>183</td><td>180</td></tr>
                  <tr><td>宁波市</td><td>560</td><td>468</td><td>92</td><td>90</td></tr>
                  <tr><td>温州市</td><td>248</td><td>207</td><td>41</td><td>40</td></tr>
                  <tr><td>嘉兴市</td><td>76</td><td>63</td><td>13</td><td>13</td></tr>
                  <tr><td>湖州市</td><td>228</td><td>190</td><td>38</td><td>37</td></tr>
                  <tr><td>绍兴市</td><td>378</td><td>315</td><td>63</td><td>62</td></tr>
                  <tr><td>金华市</td><td>404</td><td>337</td><td>67</td><td>66</td></tr>
                  <tr><td>衢州市</td><td>188</td><td>157</td><td>31</td><td>30</td></tr>
                  <tr><td>舟山市</td><td>102</td><td>85</td><td>17</td><td>17</td></tr>
                  <tr><td>台州市</td><td>344</td><td>287</td><td>57</td><td>56</td></tr>
                  <tr><td>丽水市</td><td>211</td><td>176</td><td>35</td><td>34</td></tr>
                  <tr class="total-row"><td>合计</td><td>3834</td><td>3197</td><td>637</td><td>625</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- 城市桥梁 -->
      <div class="ops2-card bridge-card hazard-layout">
        <div class="ops2-card-header">
          <span class="header-icon">▌</span>
          <span class="header-title">城市桥梁</span>
          <span class="header-icon">▌</span>
        </div>
        <div class="ops2-card-content">
          <!-- 排查指标 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-arrow">▶</span>
              <span class="section-name">排查情况</span>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-bridge"><path d="M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">排查总数</div>
                  <div class="item-value digital">05520<span class="unit">座</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-chart"><path d="M3 13h2v8H3zm4-6h2v14H7zm4 4h2v10h-2zm4-8h2v18h-2zm4 6h2v12h-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">排查已完成</div>
                  <div class="item-value digital">04598<span class="unit">座</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">超期未巡</div>
                  <div class="item-value warning">00922<span class="unit">座</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-check"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">完成率</div>
                  <div class="item-value highlight">83.30<span class="unit">%</span></div>
                </div>
              </div>
            </div>
          </div>
          <!-- 设区市数据统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">设区市数据统计</span>
            </div>
            <!-- 列表视图 -->
            <div class="ops2-table-wrapper">
              <table class="ops2-table">
                <thead>
                  <tr>
                    <th>设区市</th>
                    <th>排查总数<br/>(座)</th>
                    <th>排查已完成<br/>(座)</th>
                    <th>排查未完成<br/>(座)</th>
                    <th>超期未巡<br/>(座)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>杭州市</td><td>538</td><td>448</td><td>90</td><td>88</td></tr>
                  <tr><td>宁波市</td><td>452</td><td>377</td><td>75</td><td>73</td></tr>
                  <tr><td>温州市</td><td>430</td><td>359</td><td>71</td><td>70</td></tr>
                  <tr><td>嘉兴市</td><td>668</td><td>557</td><td>111</td><td>109</td></tr>
                  <tr><td>湖州市</td><td>323</td><td>270</td><td>53</td><td>52</td></tr>
                  <tr><td>绍兴市</td><td>538</td><td>449</td><td>89</td><td>87</td></tr>
                  <tr><td>金华市</td><td>495</td><td>413</td><td>82</td><td>80</td></tr>
                  <tr><td>衢州市</td><td>258</td><td>215</td><td>43</td><td>42</td></tr>
                  <tr><td>舟山市</td><td>194</td><td>162</td><td>32</td><td>31</td></tr>
                  <tr><td>台州市</td><td>463</td><td>386</td><td>77</td><td>75</td></tr>
                  <tr><td>丽水市</td><td>301</td><td>251</td><td>50</td><td>49</td></tr>
                  <tr class="total-row"><td>合计</td><td>4660</td><td>3887</td><td>773</td><td>756</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- 城市隧道 -->
      <div class="ops2-card tunnel-card hazard-layout">
        <div class="ops2-card-header">
          <span class="header-icon">▌</span>
          <span class="header-title">城市隧道</span>
          <span class="header-icon">▌</span>
        </div>
        <div class="ops2-card-content">
          <!-- 排查指标 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-arrow">▶</span>
              <span class="section-name">排查情况</span>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-tunnel"><path d="M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">排查总数</div>
                  <div class="item-value digital">00242<span class="unit">座</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-chart"><path d="M3 13h2v8H3zm4-6h2v14H7zm4 4h2v10h-2zm4-8h2v18h-2zm4 6h2v12h-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">排查已完成</div>
                  <div class="item-value digital">00201<span class="unit">座</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">超期未巡</div>
                  <div class="item-value digital">00041<span class="unit">座</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-check"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">完成率</div>
                  <div class="item-value highlight">83.06<span class="unit">%</span></div>
                </div>
              </div>
            </div>
          </div>
          <!-- 设区市数据统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">设区市数据统计</span>
            </div>
            <!-- 列表视图 -->
            <div class="ops2-table-wrapper">
              <table class="ops2-table">
                <thead>
                  <tr>
                    <th>设区市</th>
                    <th>排查总数<br/>(座)</th>
                    <th>排查已完成<br/>(座)</th>
                    <th>排查未完成<br/>(座)</th>
                    <th>超期未巡<br/>(座)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>杭州市</td><td>27</td><td>22</td><td>5</td><td>5</td></tr>
                  <tr><td>宁波市</td><td>22</td><td>18</td><td>4</td><td>4</td></tr>
                  <tr><td>温州市</td><td>13</td><td>11</td><td>2</td><td>2</td></tr>
                  <tr><td>嘉兴市</td><td>4</td><td>3</td><td>1</td><td>1</td></tr>
                  <tr><td>湖州市</td><td>4</td><td>3</td><td>1</td><td>1</td></tr>
                  <tr><td>绍兴市</td><td>6</td><td>5</td><td>1</td><td>1</td></tr>
                  <tr><td>金华市</td><td>13</td><td>11</td><td>2</td><td>2</td></tr>
                  <tr><td>衢州市</td><td>5</td><td>4</td><td>1</td><td>1</td></tr>
                  <tr><td>舟山市</td><td>3</td><td>3</td><td>0</td><td>0</td></tr>
                  <tr><td>台州市</td><td>9</td><td>7</td><td>2</td><td>2</td></tr>
                  <tr><td>丽水市</td><td>5</td><td>4</td><td>1</td><td>1</td></tr>
                  <tr class="total-row"><td>合计</td><td>111</td><td>91</td><td>20</td><td>20</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 病害处理 -->
    <div class="cockpit-body ops2-body disease-body" v-show="cockpitTab === 'ops2' && ops2SubTab === '病害处理'">
      <!-- 城市道路 -->
      <div class="ops2-card disease-card">
        <div class="disease-card-header">
          <span class="header-deco">▌</span>
          <span class="header-title">城市道路</span>
          <span class="header-deco">▌▌</span>
        </div>
        <!-- 子页签 -->
        <div class="disease-sub-tabs">
          <div class="sub-tab" :class="{ active: diseaseRoadSubTab === '隐患排查' }" @click="diseaseRoadSubTab = '隐患排查'">隐患排查</div>
          <div class="sub-tab" :class="{ active: diseaseRoadSubTab === '设施检测' }" @click="diseaseRoadSubTab = '设施检测'">设施检测</div>
          <div class="sub-tab" :class="{ active: diseaseRoadSubTab === '设备监控' }" @click="diseaseRoadSubTab = '设备监控'">设备监控</div>
          <div class="sub-tab" :class="{ active: diseaseRoadSubTab === '安全评估' }" @click="diseaseRoadSubTab = '安全评估'">安全评估</div>
        </div>
        <div class="disease-card-content">
          <template v-if="diseaseRoadSubTab === '隐患排查'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">隐患总数</div>
                  <div class="metric-value large"><span class="num">512</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已整改</div>
                  <div class="metric-value rate"><span class="num">447</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">整改率</div>
                  <div class="metric-value rate"><span class="num">87.36</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">整改率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in roadHazardRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>隐患分级统计图</span>
                <span class="title-deco">▌▌</span>
              </div>
              <div class="risk-levels-row three-level">
                <div class="risk-level-item general"><span class="risk-label">一般隐患</span><span class="risk-count">168</span></div>
                <div class="risk-level-item larger"><span class="risk-label">较大隐患</span><span class="risk-count">21</span></div>
                <div class="risk-level-item major"><span class="risk-label">重大隐患</span><span class="risk-count">17</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment general" style="width:81.55%"></div>
                <div class="risk-bar-segment larger" style="width:10.19%"></div>
                <div class="risk-bar-segment major" style="width:8.25%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">隐患列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: diseaseRoadCaseFilter === '未整改' }" @click="diseaseRoadCaseFilter = '未整改'">▶ 未整改</div>
                  <div class="case-filter-tab" :class="{ active: diseaseRoadCaseFilter === '已整改' }" @click="diseaseRoadCaseFilter = '已整改'">▶ 已整改</div>
                  <div class="case-filter-tab" :class="{ active: diseaseRoadCaseFilter === '全部' }" @click="diseaseRoadCaseFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in roadHazardList" :key="ci" class="case-item hazard-item">
                  <div class="case-info hazard-info">
                    <div class="case-info-row"><span class="info-label">检查对象：</span><span>{{ c.roadName }}</span></div>
                    <div class="case-info-row"><span class="info-label">检查项目：</span><span>{{ c.checkItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报时间：</span><span>{{ c.time }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报内容：</span><span>{{ c.content }}</span></div>
                    <div class="case-info-row"><span class="info-label">隐患等级：</span><span class="hazard-level" :class="'level-' + c.level">{{ c.level }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改状态：</span><span class="status-pending">{{ c.rectifyStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="隐患照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openHazardDetail(c, 'road')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <template v-else-if="diseaseRoadSubTab === '设施检测'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">D级道路数</div>
                  <div class="metric-value large"><span class="num">28</span><span class="unit">条</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已维修整治</div>
                  <div class="metric-value rate"><span class="num">18</span><span class="unit">条</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已拆除或完全封控</div>
                  <div class="metric-value timely"><span class="num">5</span><span class="unit">条</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">整改率</div>
                  <div class="metric-value rate"><span class="num">82.14</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">整改率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in roadInspectRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>问题分级统计图</span>
                <span class="title-deco">▌</span>
              </div>
              <div class="risk-levels-row inspect-levels">
                <div class="risk-level-item d-level"><span class="risk-label">D级道路</span><span class="risk-count">28</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment d-level" style="width:100%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">问题列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: roadInspectFilter === '未整改' }" @click="roadInspectFilter = '未整改'">▶ 未整改</div>
                  <div class="case-filter-tab" :class="{ active: roadInspectFilter === '已整改' }" @click="roadInspectFilter = '已整改'">▶ 已整改</div>
                  <div class="case-filter-tab" :class="{ active: roadInspectFilter === '全部' }" @click="roadInspectFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in roadInspectList" :key="ci" class="case-item inspect-item">
                  <div class="case-info inspect-info">
                    <div class="case-info-row"><span class="info-label">道路名称：</span><span>{{ c.roadName }}</span></div>
                    <div class="case-info-row"><span class="info-label">检测项目：</span><span>{{ c.checkItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">检测时间：</span><span>{{ c.checkTime }}</span></div>
                    <div class="case-info-row"><span class="info-label">综合评价等级：</span><span class="inspect-grade" :class="'grade-' + c.grade">{{ c.grade }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改类型：</span><span>{{ c.rectifyType }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改状态：</span><span class="status-pending">{{ c.rectifyStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="问题照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openInspectDetail(c, 'road')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <template v-else-if="diseaseRoadSubTab === '设备监控'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">风险总数</div>
                  <div class="metric-value large"><span class="num">156</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已处置</div>
                  <div class="metric-value rate"><span class="num">128</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">处置率</div>
                  <div class="metric-value rate"><span class="num">82.05</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">处置率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in roadMonitorRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>风险分级统计图</span>
                <span class="title-deco">▌</span>
              </div>
              <div class="risk-levels-row three-level">
                <div class="risk-level-item level1"><span class="risk-label">一级预警</span><span class="risk-count">45</span></div>
                <div class="risk-level-item level2"><span class="risk-label">二级预警</span><span class="risk-count">68</span></div>
                <div class="risk-level-item level3"><span class="risk-label">三级预警</span><span class="risk-count">43</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment level1" style="width:29%"></div>
                <div class="risk-bar-segment level2" style="width:44%"></div>
                <div class="risk-bar-segment level3" style="width:27%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">预警列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: roadMonitorFilter === '未完成' }" @click="roadMonitorFilter = '未完成'">▶ 未完成</div>
                  <div class="case-filter-tab" :class="{ active: roadMonitorFilter === '已完成' }" @click="roadMonitorFilter = '已完成'">▶ 已完成</div>
                  <div class="case-filter-tab" :class="{ active: roadMonitorFilter === '全部' }" @click="roadMonitorFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in roadMonitorList" :key="ci" class="case-item monitor-item">
                  <div class="case-info monitor-info">
                    <div class="case-info-row"><span class="info-label">设施名称：</span><span>{{ c.facilityName }}</span></div>
                    <div class="case-info-row"><span class="info-label">设备名称：</span><span>{{ c.deviceName }}</span></div>
                    <div class="case-info-row"><span class="info-label">点位名称：</span><span>{{ c.pointName }}</span></div>
                    <div class="case-info-row"><span class="info-label">监测项：</span><span>{{ c.monitorItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">预警等级：</span><span class="alert-level" :class="'level-' + c.alertLevel">{{ c.alertLevel }}</span></div>
                    <div class="case-info-row"><span class="info-label">处置状态：</span><span class="status-pending">{{ c.handleStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="监测照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openDeviceMonitorDetail(c, 'road')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <template v-else-if="diseaseRoadSubTab === '安全评估'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">隐患总数</div>
                  <div class="metric-value large"><span class="num">512</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已整改</div>
                  <div class="metric-value rate"><span class="num">447</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">整改率</div>
                  <div class="metric-value rate"><span class="num">87.36</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">整改率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in roadHazardRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>隐患分级统计图</span>
                <span class="title-deco">▌▌</span>
              </div>
              <div class="risk-levels-row three-level">
                <div class="risk-level-item general"><span class="risk-label">一般隐患</span><span class="risk-count">168</span></div>
                <div class="risk-level-item larger"><span class="risk-label">较大隐患</span><span class="risk-count">21</span></div>
                <div class="risk-level-item major"><span class="risk-label">重大隐患</span><span class="risk-count">17</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment general" style="width:81.55%"></div>
                <div class="risk-bar-segment larger" style="width:10.19%"></div>
                <div class="risk-bar-segment major" style="width:8.25%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">隐患列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: roadAssessFilter === '未整改' }" @click="roadAssessFilter = '未整改'">▶ 未整改</div>
                  <div class="case-filter-tab" :class="{ active: roadAssessFilter === '已整改' }" @click="roadAssessFilter = '已整改'">▶ 已整改</div>
                  <div class="case-filter-tab" :class="{ active: roadAssessFilter === '全部' }" @click="roadAssessFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in roadHazardList" :key="ci" class="case-item hazard-item">
                  <div class="case-info hazard-info">
                    <div class="case-info-row"><span class="info-label">评估单元：</span><span>{{ c.roadName }}</span></div>
                    <div class="case-info-row"><span class="info-label">评估项目：</span><span>{{ c.checkItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报时间：</span><span>{{ c.time }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报内容：</span><span>{{ c.content }}</span></div>
                    <div class="case-info-row"><span class="info-label">隐患等级：</span><span class="hazard-level" :class="'level-' + c.level">{{ c.level }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改状态：</span><span class="status-pending">{{ c.rectifyStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="隐患照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openHazardDetail(c, 'road', 'assess')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <div v-else class="sub-tab-placeholder"><div class="placeholder-text">{{ diseaseRoadSubTab }}模块开发中...</div></div>
        </div>
      </div>

      <!-- 城市桥梁 -->
      <div class="ops2-card disease-card">
        <div class="disease-card-header">
          <span class="header-deco">▌▌</span>
          <span class="header-title">城市桥梁</span>
          <span class="header-deco">▌▌</span>
        </div>
        <div class="disease-sub-tabs">
          <div class="sub-tab" :class="{ active: diseaseBridgeSubTab === '隐患排查' }" @click="diseaseBridgeSubTab = '隐患排查'">隐患排查</div>
          <div class="sub-tab" :class="{ active: diseaseBridgeSubTab === '设施检测' }" @click="diseaseBridgeSubTab = '设施检测'">设施检测</div>
          <div class="sub-tab" :class="{ active: diseaseBridgeSubTab === '设备监控' }" @click="diseaseBridgeSubTab = '设备监控'">设备监控</div>
          <div class="sub-tab" :class="{ active: diseaseBridgeSubTab === '安全评估' }" @click="diseaseBridgeSubTab = '安全评估'">安全评估</div>
        </div>
        <div class="disease-card-content">
          <template v-if="diseaseBridgeSubTab === '隐患排查'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">隐患总数</div>
                  <div class="metric-value large"><span class="num">356</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已整改</div>
                  <div class="metric-value rate"><span class="num">306</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">整改率</div>
                  <div class="metric-value rate"><span class="num">85.95</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">整改率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in bridgeHazardRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>隐患分级统计图</span>
                <span class="title-deco">▌▌</span>
              </div>
              <div class="risk-levels-row three-level">
                <div class="risk-level-item general"><span class="risk-label">一般隐患</span><span class="risk-count">85</span></div>
                <div class="risk-level-item larger"><span class="risk-label">较大隐患</span><span class="risk-count">37</span></div>
                <div class="risk-level-item major"><span class="risk-label">重大隐患</span><span class="risk-count">33</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment general" style="width:54.84%"></div>
                <div class="risk-bar-segment larger" style="width:23.87%"></div>
                <div class="risk-bar-segment major" style="width:21.29%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">隐患列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: diseaseBridgeCaseFilter === '未整改' }" @click="diseaseBridgeCaseFilter = '未整改'">▶ 未整改</div>
                  <div class="case-filter-tab" :class="{ active: diseaseBridgeCaseFilter === '已整改' }" @click="diseaseBridgeCaseFilter = '已整改'">▶ 已整改</div>
                  <div class="case-filter-tab" :class="{ active: diseaseBridgeCaseFilter === '全部' }" @click="diseaseBridgeCaseFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in bridgeHazardList" :key="ci" class="case-item hazard-item">
                  <div class="case-info hazard-info">
                    <div class="case-info-row"><span class="info-label">检查对象：</span><span>{{ c.roadName }}</span></div>
                    <div class="case-info-row"><span class="info-label">检查项目：</span><span>{{ c.checkItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报时间：</span><span>{{ c.time }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报内容：</span><span>{{ c.content }}</span></div>
                    <div class="case-info-row"><span class="info-label">隐患等级：</span><span class="hazard-level" :class="'level-' + c.level">{{ c.level }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改状态：</span><span class="status-pending">{{ c.rectifyStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="隐患照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openHazardDetail(c, 'bridge')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <template v-else-if="diseaseBridgeSubTab === '设施检测'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">D、E级桥梁数</div>
                  <div class="metric-value large"><span class="num">45</span><span class="unit">座</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">不合格桥梁数</div>
                  <div class="metric-value large"><span class="num">12</span><span class="unit">座</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已维修整治</div>
                  <div class="metric-value rate"><span class="num">30</span><span class="unit">座</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已拆除或完全封控</div>
                  <div class="metric-value timely"><span class="num">8</span><span class="unit">座</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">整改率</div>
                  <div class="metric-value rate"><span class="num">75.56</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">整改率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in bridgeInspectRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>问题分级统计图</span>
                <span class="title-deco">▌</span>
              </div>
              <div class="risk-levels-row inspect-levels three-level">
                <div class="risk-level-item d-level"><span class="risk-label">D级桥梁</span><span class="risk-count">25</span></div>
                <div class="risk-level-item e-level"><span class="risk-label">E级桥梁</span><span class="risk-count">20</span></div>
                <div class="risk-level-item unqualified"><span class="risk-label">不合格桥梁</span><span class="risk-count">12</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment d-level" style="width:43%"></div>
                <div class="risk-bar-segment e-level" style="width:34%"></div>
                <div class="risk-bar-segment unqualified" style="width:23%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">问题列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: bridgeInspectFilter === '未整改' }" @click="bridgeInspectFilter = '未整改'">▶ 未整改</div>
                  <div class="case-filter-tab" :class="{ active: bridgeInspectFilter === '已整改' }" @click="bridgeInspectFilter = '已整改'">▶ 已整改</div>
                  <div class="case-filter-tab" :class="{ active: bridgeInspectFilter === '全部' }" @click="bridgeInspectFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in bridgeInspectList" :key="ci" class="case-item inspect-item">
                  <div class="case-info inspect-info">
                    <div class="case-info-row"><span class="info-label">桥梁名称：</span><span>{{ c.bridgeName }}</span></div>
                    <div class="case-info-row"><span class="info-label">检测项目：</span><span>{{ c.checkItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">检测时间：</span><span>{{ c.checkTime }}</span></div>
                    <div class="case-info-row"><span class="info-label">综合评价等级：</span><span class="inspect-grade" :class="'grade-' + c.grade">{{ c.grade }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改类型：</span><span>{{ c.rectifyType }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改状态：</span><span class="status-pending">{{ c.rectifyStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="问题照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openInspectDetail(c, 'bridge')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <template v-else-if="diseaseBridgeSubTab === '设备监控'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">风险总数</div>
                  <div class="metric-value large"><span class="num">203</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已处置</div>
                  <div class="metric-value rate"><span class="num">175</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">处置率</div>
                  <div class="metric-value rate"><span class="num">86.21</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">处置率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in bridgeMonitorRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>风险分级统计图</span>
                <span class="title-deco">▌</span>
              </div>
              <div class="risk-levels-row three-level">
                <div class="risk-level-item level1"><span class="risk-label">一级预警</span><span class="risk-count">58</span></div>
                <div class="risk-level-item level2"><span class="risk-label">二级预警</span><span class="risk-count">89</span></div>
                <div class="risk-level-item level3"><span class="risk-label">三级预警</span><span class="risk-count">56</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment level1" style="width:29%"></div>
                <div class="risk-bar-segment level2" style="width:44%"></div>
                <div class="risk-bar-segment level3" style="width:27%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">预警列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: bridgeMonitorFilter === '未完成' }" @click="bridgeMonitorFilter = '未完成'">▶ 未完成</div>
                  <div class="case-filter-tab" :class="{ active: bridgeMonitorFilter === '已完成' }" @click="bridgeMonitorFilter = '已完成'">▶ 已完成</div>
                  <div class="case-filter-tab" :class="{ active: bridgeMonitorFilter === '全部' }" @click="bridgeMonitorFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in bridgeMonitorList" :key="ci" class="case-item monitor-item">
                  <div class="case-info monitor-info">
                    <div class="case-info-row"><span class="info-label">设施名称：</span><span>{{ c.facilityName }}</span></div>
                    <div class="case-info-row"><span class="info-label">设备名称：</span><span>{{ c.deviceName }}</span></div>
                    <div class="case-info-row"><span class="info-label">点位名称：</span><span>{{ c.pointName }}</span></div>
                    <div class="case-info-row"><span class="info-label">监测项：</span><span>{{ c.monitorItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">预警等级：</span><span class="alert-level" :class="'level-' + c.alertLevel">{{ c.alertLevel }}</span></div>
                    <div class="case-info-row"><span class="info-label">处置状态：</span><span class="status-pending">{{ c.handleStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="监测照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openDeviceMonitorDetail(c, 'bridge')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <template v-else-if="diseaseBridgeSubTab === '安全评估'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">隐患总数</div>
                  <div class="metric-value large"><span class="num">356</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已整改</div>
                  <div class="metric-value rate"><span class="num">306</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">整改率</div>
                  <div class="metric-value rate"><span class="num">85.95</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">整改率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in bridgeHazardRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>隐患分级统计图</span>
                <span class="title-deco">▌▌</span>
              </div>
              <div class="risk-levels-row three-level">
                <div class="risk-level-item general"><span class="risk-label">一般隐患</span><span class="risk-count">85</span></div>
                <div class="risk-level-item larger"><span class="risk-label">较大隐患</span><span class="risk-count">37</span></div>
                <div class="risk-level-item major"><span class="risk-label">重大隐患</span><span class="risk-count">33</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment general" style="width:54.84%"></div>
                <div class="risk-bar-segment larger" style="width:23.87%"></div>
                <div class="risk-bar-segment major" style="width:21.29%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">隐患列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: bridgeAssessFilter === '未整改' }" @click="bridgeAssessFilter = '未整改'">▶ 未整改</div>
                  <div class="case-filter-tab" :class="{ active: bridgeAssessFilter === '已整改' }" @click="bridgeAssessFilter = '已整改'">▶ 已整改</div>
                  <div class="case-filter-tab" :class="{ active: bridgeAssessFilter === '全部' }" @click="bridgeAssessFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in bridgeHazardList" :key="ci" class="case-item hazard-item">
                  <div class="case-info hazard-info">
                    <div class="case-info-row"><span class="info-label">评估单元：</span><span>{{ c.roadName }}</span></div>
                    <div class="case-info-row"><span class="info-label">评估项目：</span><span>{{ c.checkItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报时间：</span><span>{{ c.time }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报内容：</span><span>{{ c.content }}</span></div>
                    <div class="case-info-row"><span class="info-label">隐患等级：</span><span class="hazard-level" :class="'level-' + c.level">{{ c.level }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改状态：</span><span class="status-pending">{{ c.rectifyStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="隐患照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openHazardDetail(c, 'bridge', 'assess')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <div v-else class="sub-tab-placeholder"><div class="placeholder-text">{{ diseaseBridgeSubTab }}模块开发中...</div></div>
        </div>
      </div>

      <!-- 城市隧道 -->
      <div class="ops2-card disease-card">
        <div class="disease-card-header">
          <span class="header-deco">▌▌</span>
          <span class="header-title">城市隧道</span>
          <span class="header-deco">▌▌</span>
        </div>
        <div class="disease-sub-tabs">
          <div class="sub-tab" :class="{ active: diseaseTunnelSubTab === '隐患排查' }" @click="diseaseTunnelSubTab = '隐患排查'">隐患排查</div>
          <div class="sub-tab" :class="{ active: diseaseTunnelSubTab === '设施检测' }" @click="diseaseTunnelSubTab = '设施检测'">设施检测</div>
          <div class="sub-tab" :class="{ active: diseaseTunnelSubTab === '设备监控' }" @click="diseaseTunnelSubTab = '设备监控'">设备监控</div>
          <div class="sub-tab" :class="{ active: diseaseTunnelSubTab === '安全评估' }" @click="diseaseTunnelSubTab = '安全评估'">安全评估</div>
        </div>
        <div class="disease-card-content">
          <template v-if="diseaseTunnelSubTab === '隐患排查'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">隐患总数</div>
                  <div class="metric-value large"><span class="num">414</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已整改</div>
                  <div class="metric-value rate"><span class="num">360</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">整改率</div>
                  <div class="metric-value rate"><span class="num">86.95</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">整改率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in tunnelHazardRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>隐患分级统计图</span>
                <span class="title-deco">▌▌</span>
              </div>
              <div class="risk-levels-row three-level">
                <div class="risk-level-item general"><span class="risk-label">一般隐患</span><span class="risk-count">94</span></div>
                <div class="risk-level-item larger"><span class="risk-label">较大隐患</span><span class="risk-count">38</span></div>
                <div class="risk-level-item major"><span class="risk-label">重大隐患</span><span class="risk-count">26</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment general" style="width:59.49%"></div>
                <div class="risk-bar-segment larger" style="width:24.05%"></div>
                <div class="risk-bar-segment major" style="width:16.46%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">隐患列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: diseaseTunnelCaseFilter === '未整改' }" @click="diseaseTunnelCaseFilter = '未整改'">▶ 未整改</div>
                  <div class="case-filter-tab" :class="{ active: diseaseTunnelCaseFilter === '已整改' }" @click="diseaseTunnelCaseFilter = '已整改'">▶ 已整改</div>
                  <div class="case-filter-tab" :class="{ active: diseaseTunnelCaseFilter === '全部' }" @click="diseaseTunnelCaseFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in tunnelHazardList" :key="ci" class="case-item hazard-item">
                  <div class="case-info hazard-info">
                    <div class="case-info-row"><span class="info-label">检查对象：</span><span>{{ c.roadName }}</span></div>
                    <div class="case-info-row"><span class="info-label">检查项目：</span><span>{{ c.checkItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报时间：</span><span>{{ c.time }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报内容：</span><span>{{ c.content }}</span></div>
                    <div class="case-info-row"><span class="info-label">隐患等级：</span><span class="hazard-level" :class="'level-' + c.level">{{ c.level }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改状态：</span><span class="status-pending">{{ c.rectifyStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="隐患照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openHazardDetail(c, 'tunnel')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <template v-else-if="diseaseTunnelSubTab === '设施检测'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">D、E级隧道数</div>
                  <div class="metric-value large"><span class="num">18</span><span class="unit">座</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已维修整治</div>
                  <div class="metric-value rate"><span class="num">12</span><span class="unit">座</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已拆除或完全封控</div>
                  <div class="metric-value timely"><span class="num">3</span><span class="unit">座</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">整改率</div>
                  <div class="metric-value rate"><span class="num">83.33</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">整改率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in tunnelInspectRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>问题分级统计图</span>
                <span class="title-deco">▌</span>
              </div>
              <div class="risk-levels-row inspect-levels two-level">
                <div class="risk-level-item d-level"><span class="risk-label">D级隧道</span><span class="risk-count">10</span></div>
                <div class="risk-level-item e-level"><span class="risk-label">E级隧道</span><span class="risk-count">8</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment d-level" style="width:56%"></div>
                <div class="risk-bar-segment e-level" style="width:44%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">问题列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: tunnelInspectFilter === '未整改' }" @click="tunnelInspectFilter = '未整改'">▶ 未整改</div>
                  <div class="case-filter-tab" :class="{ active: tunnelInspectFilter === '已整改' }" @click="tunnelInspectFilter = '已整改'">▶ 已整改</div>
                  <div class="case-filter-tab" :class="{ active: tunnelInspectFilter === '全部' }" @click="tunnelInspectFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in tunnelInspectList" :key="ci" class="case-item inspect-item">
                  <div class="case-info inspect-info">
                    <div class="case-info-row"><span class="info-label">隧道名称：</span><span>{{ c.tunnelName }}</span></div>
                    <div class="case-info-row"><span class="info-label">检测项目：</span><span>{{ c.checkItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">检测时间：</span><span>{{ c.checkTime }}</span></div>
                    <div class="case-info-row"><span class="info-label">综合评价等级：</span><span class="inspect-grade" :class="'grade-' + c.grade">{{ c.grade }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改类型：</span><span>{{ c.rectifyType }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改状态：</span><span class="status-pending">{{ c.rectifyStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="问题照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openInspectDetail(c, 'tunnel')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <template v-else-if="diseaseTunnelSubTab === '设备监控'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">风险总数</div>
                  <div class="metric-value large"><span class="num">98</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已处置</div>
                  <div class="metric-value rate"><span class="num">82</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">处置率</div>
                  <div class="metric-value rate"><span class="num">83.67</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">处置率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in tunnelMonitorRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>风险分级统计图</span>
                <span class="title-deco">▌</span>
              </div>
              <div class="risk-levels-row three-level">
                <div class="risk-level-item level1"><span class="risk-label">一级预警</span><span class="risk-count">28</span></div>
                <div class="risk-level-item level2"><span class="risk-label">二级预警</span><span class="risk-count">42</span></div>
                <div class="risk-level-item level3"><span class="risk-label">三级预警</span><span class="risk-count">28</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment level1" style="width:29%"></div>
                <div class="risk-bar-segment level2" style="width:43%"></div>
                <div class="risk-bar-segment level3" style="width:28%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">预警列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: tunnelMonitorFilter === '未完成' }" @click="tunnelMonitorFilter = '未完成'">▶ 未完成</div>
                  <div class="case-filter-tab" :class="{ active: tunnelMonitorFilter === '已完成' }" @click="tunnelMonitorFilter = '已完成'">▶ 已完成</div>
                  <div class="case-filter-tab" :class="{ active: tunnelMonitorFilter === '全部' }" @click="tunnelMonitorFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in tunnelMonitorList" :key="ci" class="case-item monitor-item">
                  <div class="case-info monitor-info">
                    <div class="case-info-row"><span class="info-label">设施名称：</span><span>{{ c.facilityName }}</span></div>
                    <div class="case-info-row"><span class="info-label">设备名称：</span><span>{{ c.deviceName }}</span></div>
                    <div class="case-info-row"><span class="info-label">点位名称：</span><span>{{ c.pointName }}</span></div>
                    <div class="case-info-row"><span class="info-label">监测项：</span><span>{{ c.monitorItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">预警等级：</span><span class="alert-level" :class="'level-' + c.alertLevel">{{ c.alertLevel }}</span></div>
                    <div class="case-info-row"><span class="info-label">处置状态：</span><span class="status-pending">{{ c.handleStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="监测照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openDeviceMonitorDetail(c, 'tunnel')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <template v-else-if="diseaseTunnelSubTab === '安全评估'">
            <div class="disease-top-row">
              <div class="disease-metrics">
                <div class="metric-item">
                  <div class="metric-label">隐患总数</div>
                  <div class="metric-value large"><span class="num">414</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">已整改</div>
                  <div class="metric-value rate"><span class="num">360</span><span class="unit">项</span></div>
                </div>
                <div class="metric-item">
                  <div class="metric-label">整改率</div>
                  <div class="metric-value rate"><span class="num">86.95</span><span class="unit">%</span></div>
                </div>
              </div>
              <div class="disease-ranking">
                <div class="ranking-title">整改率排名：</div>
                <div class="ranking-grid">
                  <div v-for="(item, idx) in tunnelHazardRanking" :key="idx" class="ranking-item">
                    <span class="rank-badge" :class="'rank-' + (idx+1)">no.{{ idx+1 }}</span>
                    <span class="rank-city">{{ item.city }}</span>
                    <span class="rank-rate">{{ item.rate }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="disease-risk-section">
              <div class="risk-section-title">
                <span class="title-deco">▌▌</span>
                <span>隐患分级统计图</span>
                <span class="title-deco">▌▌</span>
              </div>
              <div class="risk-levels-row three-level">
                <div class="risk-level-item general"><span class="risk-label">一般隐患</span><span class="risk-count">94</span></div>
                <div class="risk-level-item larger"><span class="risk-label">较大隐患</span><span class="risk-count">38</span></div>
                <div class="risk-level-item major"><span class="risk-label">重大隐患</span><span class="risk-count">26</span></div>
              </div>
              <div class="risk-bar-track">
                <div class="risk-bar-segment general" style="width:59.49%"></div>
                <div class="risk-bar-segment larger" style="width:24.05%"></div>
                <div class="risk-bar-segment major" style="width:16.46%"></div>
              </div>
            </div>
            <div class="disease-case-section">
              <div class="case-section-header">
                <div class="case-title-row">
                  <span class="case-diamond">◆</span>
                  <span class="case-title-text">隐患列表</span>
                </div>
                <div class="case-filters">
                  <div class="case-filter-tab" :class="{ active: tunnelAssessFilter === '未整改' }" @click="tunnelAssessFilter = '未整改'">▶ 未整改</div>
                  <div class="case-filter-tab" :class="{ active: tunnelAssessFilter === '已整改' }" @click="tunnelAssessFilter = '已整改'">▶ 已整改</div>
                  <div class="case-filter-tab" :class="{ active: tunnelAssessFilter === '全部' }" @click="tunnelAssessFilter = '全部'">▶ 全部</div>
                  <select class="case-province-select"><option>浙江省</option></select>
                </div>
              </div>
              <div class="case-list">
                <div v-for="(c, ci) in tunnelHazardList" :key="ci" class="case-item hazard-item">
                  <div class="case-info hazard-info">
                    <div class="case-info-row"><span class="info-label">评估单元：</span><span>{{ c.roadName }}</span></div>
                    <div class="case-info-row"><span class="info-label">评估项目：</span><span>{{ c.checkItem }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报时间：</span><span>{{ c.time }}</span></div>
                    <div class="case-info-row"><span class="info-label">上报内容：</span><span>{{ c.content }}</span></div>
                    <div class="case-info-row"><span class="info-label">隐患等级：</span><span class="hazard-level" :class="'level-' + c.level">{{ c.level }}</span></div>
                    <div class="case-info-row"><span class="info-label">整改状态：</span><span class="status-pending">{{ c.rectifyStatus }}</span></div>
                  </div>
                  <div class="hazard-right">
                    <div class="hazard-photo"><img :src="c.photo" alt="隐患照片" /></div>
                    <button class="detail-btn hazard-detail-btn" @click="openHazardDetail(c, 'tunnel', 'assess')">详情</button>
                  </div>
                </div>
              </div>
              <div class="case-pagination">
                <span class="pagination-info">共搜索到3条数据</span>
                <div class="pagination-btns">
                  <button class="page-btn">&lt;</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">&gt;</button>
                </div>
              </div>
            </div>
          </template>
          <div v-else class="sub-tab-placeholder"><div class="placeholder-text">{{ diseaseTunnelSubTab }}模块开发中...</div></div>
        </div>
      </div>
    </div>

    <!-- 隐患详情弹窗 -->
    <a-modal v-model:open="showHazardDetail" :title="hazardDetailSource === 'assess' ? (hazardDetailType === 'road' ? '道路安全评估详情' : hazardDetailType === 'bridge' ? '桥梁安全评估详情' : '隧道安全评估详情') : (hazardDetailType === 'road' ? '道路隐患详情' : hazardDetailType === 'bridge' ? '桥梁隐患详情' : '隧道隐患详情')" width="900px" :footer="null" class="hazard-detail-modal" v-if="currentHazardDetail">
      <div class="hazard-detail-body">
        <div class="hazard-detail-top">
          <div class="hazard-detail-photo-label">图片记录：</div>
          <div class="hazard-detail-photo"><img :src="currentHazardDetail.photo" alt="隐患照片" /></div>
        </div>
        <div class="hazard-detail-fields">
          <div class="detail-field">
            <span class="field-label">{{ hazardDetailSource === 'assess' ? '评估单元' : '检查对象' }}：</span>
            <span class="field-value">{{ currentHazardDetail.roadName }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">所属地区：</span>
            <span class="field-value">{{ currentHazardDetail.region }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">{{ hazardDetailSource === 'assess' ? '评估项目' : '检查项目' }}：</span>
            <span class="field-value">{{ currentHazardDetail.checkItem }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">上报时间：</span>
            <span class="field-value">{{ currentHazardDetail.time }}</span>
          </div>
          <div class="detail-field full-width">
            <span class="field-label">上报内容：</span>
            <span class="field-value">{{ currentHazardDetail.content }}</span>
          </div>
          <div class="detail-field" v-if="hazardDetailSource === 'assess'">
            <span class="field-label">评估单位：</span>
            <span class="field-value">{{ currentHazardDetail.assessUnit || '-' }}</span>
          </div>
          <div class="detail-field full-width" v-if="hazardDetailSource === 'assess'">
            <span class="field-label">隐患排查方式：</span>
            <span class="field-value">{{ currentHazardDetail.checkMethod || '-' }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">隐患等级：</span>
            <span class="field-value hazard-level" :class="'level-' + currentHazardDetail.level">{{ currentHazardDetail.level }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">整改状态：</span>
            <span class="field-value status-pending">{{ currentHazardDetail.rectifyStatus }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">整改完成时间：</span>
            <span class="field-value">{{ currentHazardDetail.rectifyTime }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">整改人：</span>
            <span class="field-value">{{ currentHazardDetail.rectifyPerson }}</span>
          </div>
        </div>
        <div class="hazard-detail-attachments">
          <div class="attachments-title">相关附件</div>
          <div class="attachments-content">
            <span v-if="!currentHazardDetail.attachments || currentHazardDetail.attachments.length === 0" class="no-data">暂无数据</span>
            <div v-else class="attachment-list">
              <div v-for="(att, ai) in currentHazardDetail.attachments" :key="ai" class="attachment-item">{{ att }}</div>
            </div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 设施检测详情弹窗 -->
    <a-modal v-model:open="showInspectDetail" :title="inspectDetailType === 'road' ? '道路检测详情' : inspectDetailType === 'bridge' ? '桥梁检测详情' : '隧道检测详情'" width="900px" :footer="null" class="hazard-detail-modal" v-if="currentInspectDetail">
      <div class="hazard-detail-body">
        <div class="hazard-detail-top">
          <div class="hazard-detail-photo-label">图片记录：</div>
          <div class="hazard-detail-photo"><img :src="currentInspectDetail.photo" alt="检测照片" /></div>
        </div>
        <div class="hazard-detail-fields">
          <div class="detail-field">
            <span class="field-label">所属区域：</span>
            <span class="field-value">{{ currentInspectDetail.region }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">检测名称：</span>
            <span class="field-value">{{ currentInspectDetail.checkName }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">{{ inspectDetailType === 'road' ? '道路' : inspectDetailType === 'bridge' ? '桥梁' : '隧道' }}名称：</span>
            <span class="field-value">{{ inspectDetailType === 'road' ? currentInspectDetail.roadName : inspectDetailType === 'bridge' ? currentInspectDetail.bridgeName : currentInspectDetail.tunnelName }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">检测时间：</span>
            <span class="field-value">{{ currentInspectDetail.checkTime }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">检测类型：</span>
            <span class="field-value">{{ currentInspectDetail.checkType }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">综合评价等级：</span>
            <span class="field-value inspect-grade" :class="'grade-' + currentInspectDetail.grade">{{ currentInspectDetail.grade }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">整改类型：</span>
            <span class="field-value">{{ currentInspectDetail.rectifyType }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">整改完成状态：</span>
            <span class="field-value status-pending">{{ currentInspectDetail.rectifyStatus }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">整改销号日期：</span>
            <span class="field-value">{{ currentInspectDetail.rectifyFinishDate }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">整改后评级：</span>
            <span class="field-value">{{ currentInspectDetail.rectifyGrade }}</span>
          </div>
        </div>
        <div class="hazard-detail-attachments">
          <div class="attachments-title">相关附件</div>
          <div class="attachments-content">
            <span class="no-data">暂无数据</span>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 设备监控详情弹窗 -->
    <a-modal v-model:open="showDeviceMonitorDetail" :title="deviceMonitorDetailType === 'road' ? '道路设备监控详情' : deviceMonitorDetailType === 'bridge' ? '桥梁设备监控详情' : '隧道设备监控详情'" width="900px" :footer="null" class="hazard-detail-modal" v-if="currentDeviceMonitorDetail">
      <div class="hazard-detail-body">
        <div class="hazard-detail-top">
          <div class="hazard-detail-photo-label">图片记录：</div>
          <div class="hazard-detail-photo"><img :src="currentDeviceMonitorDetail.photo" alt="监控照片" /></div>
        </div>
        <div class="hazard-detail-fields">
          <div class="detail-field">
            <span class="field-label">所属区域：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.region }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">设施名称：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.facilityName }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">设备名称：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.deviceName }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">点位名称：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.pointName }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">监测项：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.monitorItem }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">报警开始时间：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.alertStartTime }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">报警结束时间：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.alertEndTime }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">预警值：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.alertValue }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">预警等级：</span>
            <span class="field-value"><span class="alert-level" :class="'level-' + currentDeviceMonitorDetail.alertLevel">{{ currentDeviceMonitorDetail.alertLevel }}</span></span>
          </div>
          <div class="detail-field">
            <span class="field-label">处置状态：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.handleStatus }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">处置内容：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.handleContent || '无' }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">处置完成时间：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.handleFinishTime }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">处置人：</span>
            <span class="field-value">{{ currentDeviceMonitorDetail.handlePerson }}</span>
          </div>
        </div>
        <div class="hazard-detail-attachments">
          <div class="attachments-title">相关附件</div>
          <div class="attachments-content">
            <span class="no-data">暂无数据</span>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 安全评估详情弹窗 -->
    <a-modal v-model:open="showAssessDetail" :title="assessDetailType === 'road' ? '道路安全评估详情' : assessDetailType === 'bridge' ? '桥梁安全评估详情' : '隧道安全评估详情'" width="900px" :footer="null" class="hazard-detail-modal" v-if="currentAssessDetail">
      <div class="hazard-detail-body">
        <div class="hazard-detail-top">
          <div class="hazard-detail-photo-label">图片记录：</div>
          <div class="hazard-detail-photo"><img :src="currentAssessDetail.photo" alt="评估照片" /></div>
        </div>
        <div class="hazard-detail-fields">
          <div class="detail-field">
            <span class="field-label">所属区域：</span>
            <span class="field-value">{{ currentAssessDetail.region }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">{{ assessDetailType === 'road' ? '道路' : assessDetailType === 'bridge' ? '桥梁' : '隧道' }}名称：</span>
            <span class="field-value">{{ assessDetailType === 'road' ? currentAssessDetail.roadName : assessDetailType === 'bridge' ? currentAssessDetail.bridgeName : currentAssessDetail.tunnelName }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">检查项目：</span>
            <span class="field-value">{{ currentAssessDetail.checkItem }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">评估时间：</span>
            <span class="field-value">{{ currentAssessDetail.time }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">评估内容：</span>
            <span class="field-value">{{ currentAssessDetail.content }}</span>
          </div>
          <div class="detail-field">
            <span class="field-label">安全等级：</span>
            <span class="field-value"><span class="hazard-level" :class="'level-' + currentAssessDetail.level">{{ currentAssessDetail.level }}</span></span>
          </div>
          <div class="detail-field">
            <span class="field-label">完成状态：</span>
            <span class="field-value">{{ currentAssessDetail.status }}</span>
          </div>
        </div>
        <div class="hazard-detail-attachments">
          <div class="attachments-title">相关附件</div>
          <div class="attachments-content">
            <span class="no-data">暂无数据</span>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 安全评估 -->
    <div class="cockpit-body ops2-body" v-show="cockpitTab === 'ops2' && ops2SubTab === '安全评估'">
      <!-- 城市道路 -->
      <div class="ops2-card road-card assess-layout">
        <div class="ops2-card-header">
          <span class="header-icon">▌</span>
          <span class="header-title">城市道路</span>
          <span class="header-icon">▌</span>
        </div>
        <div class="ops2-card-content">
          <!-- 评估指标 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-arrow">▶</span>
              <span class="section-name">评估情况</span>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-road"><path d="M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">评估单元总数</div>
                  <div class="item-value digital">3580<span class="unit">个</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-chart"><path d="M3 13h2v8H3zm4-6h2v14H7zm4 4h2v10h-2zm4-8h2v18h-2zm4 6h2v12h-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">评估已完成</div>
                  <div class="item-value">2985<span class="unit">个</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-check"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">评估覆盖率</div>
                  <div class="item-value highlight">83.38<span class="unit">%</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">重要风险源</div>
                  <div class="item-value warning">126<span class="unit">处</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">超期未评</div>
                  <div class="item-value warning">595<span class="unit">个</span></div>
                </div>
              </div>
              <div class="inspection-item"></div>
            </div>
          </div>
          <!-- 设区市数据统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">设区市数据统计</span>
            </div>
            <!-- 列表视图 -->
            <div class="ops2-table-wrapper">
              <table class="ops2-table">
                <thead>
                  <tr>
                    <th>设区市</th>
                    <th>评估单元<br/>(个)</th>
                    <th>评估已完成<br/>(个)</th>
                    <th>评估未完成<br/>(个)</th>
                    <th>超期未评<br/>(个)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>杭州市</td><td>1095</td><td>912</td><td>183</td><td>180</td></tr>
                  <tr><td>宁波市</td><td>560</td><td>468</td><td>92</td><td>90</td></tr>
                  <tr><td>温州市</td><td>248</td><td>207</td><td>41</td><td>40</td></tr>
                  <tr><td>嘉兴市</td><td>76</td><td>63</td><td>13</td><td>13</td></tr>
                  <tr><td>湖州市</td><td>228</td><td>190</td><td>38</td><td>37</td></tr>
                  <tr><td>绍兴市</td><td>378</td><td>315</td><td>63</td><td>62</td></tr>
                  <tr><td>金华市</td><td>404</td><td>337</td><td>67</td><td>66</td></tr>
                  <tr><td>衢州市</td><td>188</td><td>157</td><td>31</td><td>30</td></tr>
                  <tr><td>舟山市</td><td>102</td><td>85</td><td>17</td><td>17</td></tr>
                  <tr><td>台州市</td><td>344</td><td>287</td><td>57</td><td>56</td></tr>
                  <tr><td>丽水市</td><td>211</td><td>176</td><td>35</td><td>34</td></tr>
                  <tr class="total-row"><td>合计</td><td>3834</td><td>3197</td><td>637</td><td>625</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- 城市桥梁 -->
      <div class="ops2-card bridge-card assess-layout">
        <div class="ops2-card-header">
          <span class="header-icon">▌</span>
          <span class="header-title">城市桥梁</span>
          <span class="header-icon">▌</span>
        </div>
        <div class="ops2-card-content">
          <!-- 评估指标 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-arrow">▶</span>
              <span class="section-name">评估情况</span>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-bridge"><path d="M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">评估单元总数</div>
                  <div class="item-value digital">05520<span class="unit">个</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-chart"><path d="M3 13h2v8H3zm4-6h2v14H7zm4 4h2v10h-2zm4-8h2v18h-2zm4 6h2v12h-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">评估已完成</div>
                  <div class="item-value digital">04598<span class="unit">个</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-check"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">评估覆盖率</div>
                  <div class="item-value highlight">83.30<span class="unit">%</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">重要风险源</div>
                  <div class="item-value warning">89<span class="unit">处</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">超期未评</div>
                  <div class="item-value warning">00922<span class="unit">个</span></div>
                </div>
              </div>
              <div class="inspection-item"></div>
            </div>
          </div>
          <!-- 设区市数据统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">设区市数据统计</span>
            </div>
            <!-- 列表视图 -->
            <div class="ops2-table-wrapper">
              <table class="ops2-table">
                <thead>
                  <tr>
                    <th>设区市</th>
                    <th>评估单元<br/>(个)</th>
                    <th>评估已完成<br/>(个)</th>
                    <th>评估未完成<br/>(个)</th>
                    <th>超期未评<br/>(个)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>杭州市</td><td>538</td><td>448</td><td>90</td><td>88</td></tr>
                  <tr><td>宁波市</td><td>452</td><td>377</td><td>75</td><td>73</td></tr>
                  <tr><td>温州市</td><td>430</td><td>359</td><td>71</td><td>70</td></tr>
                  <tr><td>嘉兴市</td><td>668</td><td>557</td><td>111</td><td>109</td></tr>
                  <tr><td>湖州市</td><td>323</td><td>270</td><td>53</td><td>52</td></tr>
                  <tr><td>绍兴市</td><td>538</td><td>449</td><td>89</td><td>87</td></tr>
                  <tr><td>金华市</td><td>495</td><td>413</td><td>82</td><td>80</td></tr>
                  <tr><td>衢州市</td><td>258</td><td>215</td><td>43</td><td>42</td></tr>
                  <tr><td>舟山市</td><td>194</td><td>162</td><td>32</td><td>31</td></tr>
                  <tr><td>台州市</td><td>463</td><td>386</td><td>77</td><td>75</td></tr>
                  <tr><td>丽水市</td><td>301</td><td>251</td><td>50</td><td>49</td></tr>
                  <tr class="total-row"><td>合计</td><td>4660</td><td>3887</td><td>773</td><td>756</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- 城市隧道 -->
      <div class="ops2-card tunnel-card assess-layout">
        <div class="ops2-card-header">
          <span class="header-icon">▌</span>
          <span class="header-title">城市隧道</span>
          <span class="header-icon">▌</span>
        </div>
        <div class="ops2-card-content">
          <!-- 评估指标 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-arrow">▶</span>
              <span class="section-name">评估情况</span>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-tunnel"><path d="M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">评估单元总数</div>
                  <div class="item-value digital">00242<span class="unit">个</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-chart"><path d="M3 13h2v8H3zm4-6h2v14H7zm4 4h2v10h-2zm4-8h2v18h-2zm4 6h2v12h-2z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">评估已完成</div>
                  <div class="item-value digital">00201<span class="unit">个</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box">
                  <svg viewBox="0 0 24 24" class="icon-check"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="#00e5ff"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">评估覆盖率</div>
                  <div class="item-value highlight">83.06<span class="unit">%</span></div>
                </div>
              </div>
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">重要风险源</div>
                  <div class="item-value warning">18<span class="unit">处</span></div>
                </div>
              </div>
            </div>
            <div class="inspection-row">
              <div class="inspection-item">
                <div class="item-icon-box warning">
                  <svg viewBox="0 0 24 24" class="icon-alert"><path d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 5v4h2v-4h-2zm0 6v2h2v-2h-2z" fill="#ffeb3b"/></svg>
                </div>
                <div class="item-content">
                  <div class="item-label">超期未评</div>
                  <div class="item-value warning">00041<span class="unit">个</span></div>
                </div>
              </div>
              <div class="inspection-item"></div>
            </div>
          </div>
          <!-- 设区市数据统计 -->
          <div class="ops2-section">
            <div class="section-header">
              <span class="section-diamond">◆</span>
              <span class="section-name">设区市数据统计</span>
            </div>
            <!-- 列表视图 -->
            <div class="ops2-table-wrapper">
              <table class="ops2-table">
                <thead>
                  <tr>
                    <th>设区市</th>
                    <th>评估单元<br/>(个)</th>
                    <th>评估已完成<br/>(个)</th>
                    <th>评估未完成<br/>(个)</th>
                    <th>超期未评<br/>(个)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>杭州市</td><td>27</td><td>22</td><td>5</td><td>5</td></tr>
                  <tr><td>宁波市</td><td>22</td><td>18</td><td>4</td><td>4</td></tr>
                  <tr><td>温州市</td><td>13</td><td>11</td><td>2</td><td>2</td></tr>
                  <tr><td>嘉兴市</td><td>4</td><td>3</td><td>1</td><td>1</td></tr>
                  <tr><td>湖州市</td><td>4</td><td>3</td><td>1</td><td>1</td></tr>
                  <tr><td>绍兴市</td><td>6</td><td>5</td><td>1</td><td>1</td></tr>
                  <tr><td>金华市</td><td>13</td><td>11</td><td>2</td><td>2</td></tr>
                  <tr><td>衢州市</td><td>5</td><td>4</td><td>1</td><td>1</td></tr>
                  <tr><td>舟山市</td><td>3</td><td>3</td><td>0</td><td>0</td></tr>
                  <tr><td>台州市</td><td>9</td><td>7</td><td>2</td><td>2</td></tr>
                  <tr><td>丽水市</td><td>5</td><td>4</td><td>1</td><td>1</td></tr>
                  <tr class="total-row"><td>合计</td><td>111</td><td>91</td><td>20</td><td>20</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>


    <!-- 预警详情弹窗 -->
    <a-modal v-model:open="showAlarmDetailModal" :title="`${layerNameMap[monitorLayer]}报警详情`" width="1000px" :footer="null" class="alarm-detail-modal">
      <a-table :columns="alarmSummaryColumns" :data-source="alarmSummaryData" :pagination="{ pageSize: 15, showTotal: (t: number) => `共${t}条` }" size="small" :scroll="{ x: 'max-content', y: 460 }" bordered />
    </a-modal>

    <!-- 报警下钻明细弹窗 -->
    <a-modal v-model:open="showAlarmDrillDownModal" :title="`${drillDownCity}${getDrillDownTitle()}明细`" width="1400px" :footer="null" class="alarm-drilldown-modal">
      <div class="modal-filter-bar drilldown-filter-bar">
        <a-form layout="inline" :model="drillDownFilters" style="margin-bottom: 12px;">
          <a-form-item label="设施名称" :label-style="{ color: '#fff' }">
            <a-input v-model:value="drillDownFilters.facilityName" placeholder="请输入" allow-clear style="width: 180px" />
          </a-form-item>
          <a-form-item label="监测项" :label-style="{ color: '#fff' }">
            <a-select v-model:value="drillDownFilters.monitorItem" placeholder="请选择" allow-clear style="width: 160px">
              <a-select-option value="">请选择</a-select-option>
              <a-select-option v-if="monitorLayer === 'road'" value="路面状况">路面状况</a-select-option>
              <a-select-option v-if="monitorLayer === 'bridge'" value="应变">应变</a-select-option>
              <a-select-option v-if="monitorLayer === 'bridge'" value="位移">位移</a-select-option>
              <a-select-option v-if="monitorLayer === 'bridge'" value="加速度">加速度</a-select-option>
              <a-select-option v-if="monitorLayer === 'bridge'" value="吊杆索力振动">吊杆索力振动</a-select-option>
              <a-select-option v-if="monitorLayer === 'bridge'" value="挠度">挠度</a-select-option>
              <a-select-option v-if="monitorLayer === 'tunnel'" value="位移">位移</a-select-option>
              <a-select-option v-if="monitorLayer === 'tunnel'" value="沉降">沉降</a-select-option>
              <a-select-option v-if="monitorLayer === 'tunnel'" value="收敛">收敛</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="处置状态" :label-style="{ color: '#fff' }">
            <a-select v-model:value="drillDownFilters.handleStatus" placeholder="请选择" allow-clear style="width: 140px">
              <a-select-option value="">请选择</a-select-option>
              <a-select-option value="已完成">已完成</a-select-option>
              <a-select-option value="未完成">未完成</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button @click="resetDrillDownFilters">重置</a-button>
              <a-button type="primary" @click="handleDrillDownSearch">搜索</a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>
      <a-table :columns="alarmDrillDownColumns" :data-source="filteredDrillDownData" :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }" size="small" :scroll="{ x: 'max-content', y: 460 }" bordered />
    </a-modal>

    <!-- 总体态势风险隐患表和提示单弹窗 -->
    <a-modal v-model:open="showTrendRiskModal" title="风险隐患表和提示单" width="900px" :footer="null" class="risk-hint-modal">
      <div class="risk-hint-tabs">
        <div class="risk-hint-tab" :class="{ active: trendRiskTab === 'road' }" @click="trendRiskTab = 'road'">道路</div>
        <div class="risk-hint-tab" :class="{ active: trendRiskTab === 'bridge' }" @click="trendRiskTab = 'bridge'">桥梁</div>
        <div class="risk-hint-tab" :class="{ active: trendRiskTab === 'tunnel' }" @click="trendRiskTab = 'tunnel'">隧道</div>
        <span class="risk-hint-download" @click="handleRiskHintDownload">
          <span class="download-icon">↓</span> 下载
        </span>
      </div>
      <div class="risk-hint-content">
        <div class="risk-section">
          <div class="risk-section-title">设施检测</div>
          <div class="risk-section-body">
            <p v-if="trendRiskTab === 'road'">
              全省开展设施检测，应检测道路<strong>{{ riskHintData[trendRiskTab].facilityInspection.shouldInspect }}</strong>条，已检测<strong class="text-blue">{{ riskHintData[trendRiskTab].facilityInspection.inspected }}</strong>条，应检未检<strong class="text-orange">{{ riskHintData[trendRiskTab].facilityInspection.uninspected }}</strong>条，超期未检<strong class="text-red">{{ riskHintData[trendRiskTab].facilityInspection.overdue }}</strong>条，检测出D级道路<strong class="text-red">{{ (riskHintData[trendRiskTab].facilityInspection as any).gradeD }}</strong>条，应修未修<strong class="text-orange">{{ riskHintData[trendRiskTab].facilityInspection.shouldRepair }}</strong>条。
            </p>
            <p v-else-if="trendRiskTab === 'bridge'">
              全省开展设施检测，应检测桥梁<strong>{{ riskHintData[trendRiskTab].facilityInspection.shouldInspect }}</strong>座，已检测<strong class="text-blue">{{ riskHintData[trendRiskTab].facilityInspection.inspected }}</strong>座，应检未检<strong class="text-orange">{{ riskHintData[trendRiskTab].facilityInspection.uninspected }}</strong>座，超期未检<strong class="text-red">{{ riskHintData[trendRiskTab].facilityInspection.overdue }}</strong>座，检测出D、E级桥梁<strong class="text-red">{{ (riskHintData[trendRiskTab].facilityInspection as any).gradeDE }}</strong>座，不合格<strong class="text-red">{{ (riskHintData[trendRiskTab].facilityInspection as any).unqualified }}</strong>座，应修未修<strong class="text-orange">{{ riskHintData[trendRiskTab].facilityInspection.shouldRepair }}</strong>座。
            </p>
            <p v-else>
              全省开展设施检测，应检测隧道<strong>{{ riskHintData[trendRiskTab].facilityInspection.shouldInspect }}</strong>座，已检测<strong class="text-blue">{{ riskHintData[trendRiskTab].facilityInspection.inspected }}</strong>座，应检未检<strong class="text-orange">{{ riskHintData[trendRiskTab].facilityInspection.uninspected }}</strong>座，超期未检<strong class="text-red">{{ riskHintData[trendRiskTab].facilityInspection.overdue }}</strong>座，检测出D、E级隧道<strong class="text-red">{{ (riskHintData[trendRiskTab].facilityInspection as any).gradeDE }}</strong>座，应修未修<strong class="text-orange">{{ riskHintData[trendRiskTab].facilityInspection.shouldRepair }}</strong>座。
            </p>
          </div>
        </div>
        <div class="risk-section">
          <div class="risk-section-title">隐患排查</div>
          <div class="risk-section-body">
            <p>
              全省开展隐患排查，应排查{{ trendRiskTab === 'road' ? '道路' : trendRiskTab === 'bridge' ? '桥梁' : '隧道' }}<strong>{{ riskHintData[trendRiskTab].hiddenDanger.shouldCheck }}</strong>{{ trendRiskTab === 'road' ? '条' : '座' }}，已排查<strong class="text-blue">{{ riskHintData[trendRiskTab].hiddenDanger.checked }}</strong>{{ trendRiskTab === 'road' ? '条' : '座' }}。排查出问题隐患<strong class="text-orange">{{ riskHintData[trendRiskTab].hiddenDanger.totalHazards }}</strong>个，一般隐患<strong>{{ riskHintData[trendRiskTab].hiddenDanger.general }}</strong>个，较大隐患<strong class="text-orange">{{ riskHintData[trendRiskTab].hiddenDanger.larger }}</strong>个，重大隐患<strong class="text-red">{{ riskHintData[trendRiskTab].hiddenDanger.major }}</strong>个，已整改问题隐患<strong class="text-green">{{ riskHintData[trendRiskTab].hiddenDanger.fixed }}</strong>个。
            </p>
          </div>
        </div>
        <div class="risk-section">
          <div class="risk-section-title">设备监测</div>
          <div class="risk-section-body">
            <p>
              全省应接入监测设备{{ trendRiskTab === 'road' ? '道路' : trendRiskTab === 'bridge' ? '桥梁' : '隧道' }}<strong>{{ riskHintData[trendRiskTab].deviceMonitor.shouldConnect }}</strong>{{ trendRiskTab === 'road' ? '条' : '座' }}，已接入<strong class="text-blue">{{ riskHintData[trendRiskTab].deviceMonitor.connected }}</strong>{{ trendRiskTab === 'road' ? '条' : '座' }}，接入率<strong class="text-blue">{{ riskHintData[trendRiskTab].deviceMonitor.connectRate }}%</strong>，监测设备总数<strong>{{ riskHintData[trendRiskTab].deviceMonitor.totalDevices }}</strong>个，在线数<strong class="text-green">{{ riskHintData[trendRiskTab].deviceMonitor.online }}</strong>个，在线率<strong class="text-green">{{ riskHintData[trendRiskTab].deviceMonitor.onlineRate }}%</strong>。监测出预警<strong class="text-orange">{{ riskHintData[trendRiskTab].deviceMonitor.warnings }}</strong>条，一级预警<strong class="text-red">{{ riskHintData[trendRiskTab].deviceMonitor.warningLevel1 }}</strong>条，二级预警<strong class="text-orange">{{ riskHintData[trendRiskTab].deviceMonitor.warningLevel2 }}</strong>条，三级预警<strong>{{ riskHintData[trendRiskTab].deviceMonitor.warningLevel3 }}</strong>条。已处置预警<strong class="text-green">{{ riskHintData[trendRiskTab].deviceMonitor.handled }}</strong>条。
            </p>
          </div>
        </div>
        <div class="risk-section">
          <div class="risk-section-title">安全评估</div>
          <div class="risk-section-body">
            <p>
              全省开展安全评估，应评估{{ trendRiskTab === 'road' ? '道路' : trendRiskTab === 'bridge' ? '桥梁' : '隧道' }}单元<strong>{{ riskHintData[trendRiskTab].safetyAssess.shouldAssess }}</strong>个，已评估单元<strong class="text-blue">{{ riskHintData[trendRiskTab].safetyAssess.assessed }}</strong>个。评估出问题隐患<strong class="text-orange">{{ riskHintData[trendRiskTab].safetyAssess.totalHazards }}</strong>个，一般隐患<strong>{{ riskHintData[trendRiskTab].safetyAssess.general }}</strong>个，较大隐患<strong class="text-orange">{{ riskHintData[trendRiskTab].safetyAssess.larger }}</strong>个，重大隐患<strong class="text-red">{{ riskHintData[trendRiskTab].safetyAssess.major }}</strong>个，已整改问题隐患<strong class="text-green">{{ riskHintData[trendRiskTab].safetyAssess.fixed }}</strong>个。
            </p>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 城市道路列表弹窗 -->
    <a-modal 
      v-model:open="showCityRoadListModal" 
      :title="`${currentCityForRoads}道路列表`"
      width="900px"
      :footer="null"
      class="dark-modal city-road-list-modal">
      <!-- 筛选区域 -->
      <div class="filter-section">
        <a-space size="middle" align="center">
          <div class="filter-item">
            <span class="filter-label">所属区域：</span>
            <a-select
              v-model:value="roadListFilter.region"
              placeholder="请选择"
              style="width: 120px"
              allowClear>
              <a-select-option value="杭州市">杭州市</a-select-option>
              <a-select-option value="宁波市">宁波市</a-select-option>
              <a-select-option value="温州市">温州市</a-select-option>
              <a-select-option value="嘉兴市">嘉兴市</a-select-option>
              <a-select-option value="湖州市">湖州市</a-select-option>
              <a-select-option value="绍兴市">绍兴市</a-select-option>
              <a-select-option value="金华市">金华市</a-select-option>
              <a-select-option value="衢州市">衢州市</a-select-option>
              <a-select-option value="舟山市">舟山市</a-select-option>
              <a-select-option value="台州市">台州市</a-select-option>
              <a-select-option value="丽水市">丽水市</a-select-option>
            </a-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">道路名称：</span>
            <a-input
              v-model:value="roadListFilter.name"
              placeholder="请输入"
              style="width: 150px"
              allowClear />
          </div>
          <div class="filter-item">
            <span class="filter-label">道路等级：</span>
            <a-select
              v-model:value="roadListFilter.grade"
              placeholder="请选择"
              style="width: 120px"
              allowClear>
              <a-select-option value="主干路">主干路</a-select-option>
              <a-select-option value="次干路">次干路</a-select-option>
              <a-select-option value="支路">支路</a-select-option>
              <a-select-option value="城市快速路">城市快速路</a-select-option>
            </a-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">综合评价等级：</span>
            <a-select
              v-model:value="roadListFilter.evalGrade"
              placeholder="请选择"
              style="width: 140px"
              allowClear>
              <a-select-option value="A">A</a-select-option>
              <a-select-option value="B">B</a-select-option>
              <a-select-option value="C">C</a-select-option>
              <a-select-option value="D">D</a-select-option>
            </a-select>
          </div>
        </a-space>
      </div>
      <a-table 
        :columns="cityRoadColumns" 
        :data-source="filteredCityRoadListData"
        :pagination="false"
        row-key="name">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'evalGrade'">
            <span :class="['grade-badge', `grade-${record.evalGrade}`]">{{ record.evalGrade }}</span>
          </template>
          <template v-if="column.key === 'overdue'">
            <span :class="record.overdue === '是' ? 'text-red' : 'text-green'">{{ record.overdue }}</span>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" size="small" @click="viewRoadDetail(record)">查看</a-button>
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- 城市桥梁列表弹窗 -->
    <a-modal 
      v-model:open="showCityBridgeListModal" 
      :title="`${currentCityForBridges}桥梁列表`"
      width="900px"
      :footer="null"
      class="dark-modal city-road-list-modal">
      <!-- 筛选区域 -->
      <div class="filter-section">
        <a-space size="middle" align="center">
          <div class="filter-item">
            <span class="filter-label">归属地区：</span>
            <a-select
              v-model:value="bridgeListFilter.region"
              placeholder="请选择"
              style="width: 120px"
              allowClear>
              <a-select-option value="杭州市">杭州市</a-select-option>
              <a-select-option value="宁波市">宁波市</a-select-option>
              <a-select-option value="温州市">温州市</a-select-option>
              <a-select-option value="嘉兴市">嘉兴市</a-select-option>
              <a-select-option value="湖州市">湖州市</a-select-option>
              <a-select-option value="绍兴市">绍兴市</a-select-option>
              <a-select-option value="金华市">金华市</a-select-option>
              <a-select-option value="衢州市">衢州市</a-select-option>
              <a-select-option value="舟山市">舟山市</a-select-option>
              <a-select-option value="台州市">台州市</a-select-option>
              <a-select-option value="丽水市">丽水市</a-select-option>
            </a-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">桥梁名称：</span>
            <a-input
              v-model:value="bridgeListFilter.name"
              placeholder="请输入"
              style="width: 150px"
              allowClear />
          </div>
          <div class="filter-item">
            <span class="filter-label">桥梁类型：</span>
            <a-select
              v-model:value="bridgeListFilter.type"
              placeholder="请选择"
              style="width: 120px"
              allowClear>
              <a-select-option value="特大桥">特大桥</a-select-option>
              <a-select-option value="大桥">大桥</a-select-option>
              <a-select-option value="中桥">中桥</a-select-option>
              <a-select-option value="小桥">小桥</a-select-option>
              <a-select-option value="立交桥">立交桥</a-select-option>
            </a-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">是否涉航桥梁：</span>
            <a-select
              v-model:value="bridgeListFilter.isNavigation"
              placeholder="请选择"
              style="width: 140px"
              allowClear>
              <a-select-option value="是">是</a-select-option>
              <a-select-option value="否">否</a-select-option>
            </a-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">综合评价等级：</span>
            <a-select
              v-model:value="bridgeListFilter.evalGrade"
              placeholder="请选择"
              style="width: 140px"
              allowClear>
              <a-select-option value="A">A</a-select-option>
              <a-select-option value="B">B</a-select-option>
              <a-select-option value="C">C</a-select-option>
              <a-select-option value="D">D</a-select-option>
            </a-select>
          </div>
        </a-space>
      </div>
      <a-table 
        :columns="cityBridgeColumns" 
        :data-source="filteredCityBridgeListData"
        :pagination="false"
        row-key="name">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'isNavigation'">
            <a-tag :color="record.isNavigation === '是' ? 'blue' : 'default'">{{ record.isNavigation }}</a-tag>
          </template>
          <template v-if="column.key === 'evalGrade'">
            <span :class="['grade-badge', `grade-${record.evalGrade}`]">{{ record.evalGrade }}</span>
          </template>
          <template v-if="column.key === 'overdue'">
            <span :class="record.overdue === '是' ? 'text-red' : 'text-green'">{{ record.overdue }}</span>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" size="small" @click="viewBridgeDetail(record)">查看</a-button>
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- 城市隧道列表弹窗 -->
    <a-modal 
      v-model:open="showCityTunnelListModal" 
      :title="`${currentCityForTunnels}隧道列表`"
      width="900px"
      :footer="null"
      class="dark-modal city-road-list-modal">
      <!-- 筛选区域 -->
      <div class="filter-section">
        <a-space size="middle" align="center">
          <div class="filter-item">
            <span class="filter-label">归属地区：</span>
            <a-select
              v-model:value="tunnelListFilter.region"
              placeholder="请选择"
              style="width: 120px"
              allowClear>
              <a-select-option value="杭州市">杭州市</a-select-option>
              <a-select-option value="宁波市">宁波市</a-select-option>
              <a-select-option value="温州市">温州市</a-select-option>
              <a-select-option value="嘉兴市">嘉兴市</a-select-option>
              <a-select-option value="湖州市">湖州市</a-select-option>
              <a-select-option value="绍兴市">绍兴市</a-select-option>
              <a-select-option value="金华市">金华市</a-select-option>
              <a-select-option value="衢州市">衢州市</a-select-option>
              <a-select-option value="舟山市">舟山市</a-select-option>
              <a-select-option value="台州市">台州市</a-select-option>
              <a-select-option value="丽水市">丽水市</a-select-option>
            </a-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">隧道名称：</span>
            <a-input
              v-model:value="tunnelListFilter.name"
              placeholder="请输入"
              style="width: 150px"
              allowClear />
          </div>
          <div class="filter-item">
            <span class="filter-label">隧道类型：</span>
            <a-select
              v-model:value="tunnelListFilter.type"
              placeholder="请选择"
              style="width: 140px"
              allowClear>
              <a-select-option value="城市道路隧道">城市道路隧道</a-select-option>
              <a-select-option value="人行地道">人行地道</a-select-option>
            </a-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">城市道路隧道分类：</span>
            <a-select
              v-model:value="tunnelListFilter.roadClass"
              placeholder="请选择"
              style="width: 180px"
              allowClear>
              <a-select-option value="特长隧道(L&gt;3000m)">特长隧道(L&gt;3000m)</a-select-option>
              <a-select-option value="长隧道(1000m&lt;L≤3000m)">长隧道(1000m&lt;L≤3000m)</a-select-option>
              <a-select-option value="中隧道(500m&lt;L≤1000m)">中隧道(500m&lt;L≤1000m)</a-select-option>
              <a-select-option value="短隧道(L≤500m)">短隧道(L≤500m)</a-select-option>
            </a-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">综合评价等级：</span>
            <a-select
              v-model:value="tunnelListFilter.evalGrade"
              placeholder="请选择"
              style="width: 140px"
              allowClear>
              <a-select-option value="A">A</a-select-option>
              <a-select-option value="B">B</a-select-option>
              <a-select-option value="C">C</a-select-option>
              <a-select-option value="D">D</a-select-option>
            </a-select>
          </div>
        </a-space>
      </div>
      <a-table 
        :columns="cityTunnelColumns" 
        :data-source="filteredCityTunnelListData"
        :pagination="false"
        row-key="name">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'roadClass'">
            <span>{{ record.roadClass }}</span>
          </template>
          <template v-if="column.key === 'underground'">
            <a-tag :color="record.underground === '是' ? 'blue' : 'default'">{{ record.underground }}</a-tag>
          </template>
          <template v-if="column.key === 'evalGrade'">
            <span :class="['grade-badge', `grade-${record.evalGrade}`]">{{ record.evalGrade }}</span>
          </template>
          <template v-if="column.key === 'overdue'">
            <span :class="record.overdue === '是' ? 'text-red' : 'text-green'">{{ record.overdue }}</span>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" size="small" @click="viewTunnelDetail(record)">查看</a-button>
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- 日常巡检详情弹窗 -->
    <a-modal 
      v-model:open="showPatrolDetailModal" 
      title="日常巡检详情"
      width="1200px"
      :footer="null"
      class="dark-modal patrol-detail-modal">
      <a-table 
        :columns="patrolDetailColumns" 
        :data-source="patrolDetailData"
        :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }"
        size="small"
        bordered>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'region'">
            <span>{{ record.region }}</span>
          </template>
          <template v-if="column.key === 'bridgeName'">
            <span>{{ record.bridgeName }}</span>
          </template>
          <template v-if="column.key === 'totalHazards'">
            <span class="text-orange">{{ record.totalHazards }}</span>
          </template>
          <template v-if="column.key === 'generalHazards'">
            <span>{{ record.generalHazards }}</span>
          </template>
          <template v-if="column.key === 'largerHazards'">
            <span>{{ record.largerHazards }}</span>
          </template>
          <template v-if="column.key === 'majorHazards'">
            <span class="text-red">{{ record.majorHazards }}</span>
          </template>
          <template v-if="column.key === 'rectifyingMajorHazards'">
            <span class="text-orange">{{ record.rectifyingMajorHazards }}</span>
          </template>
          <template v-if="column.key === 'rectifiedHazards'">
            <span class="text-green">{{ record.rectifiedHazards }}</span>
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- 安全评估详情弹窗 -->
    <a-modal 
      v-model:open="showAssessmentDetailModalNew" 
      title="安全评估详情"
      width="1200px"
      :footer="null"
      class="dark-modal assessment-detail-modal">
      <div class="modal-filter-bar assessment-filter-bar">
        <a-form layout="inline" :model="assessmentDetailFilters" style="margin-bottom: 12px;">
          <a-form-item label="归属地区" :label-style="{ color: '#fff' }">
            <a-select v-model:value="assessmentDetailFilters.region" placeholder="请选择" allow-clear style="width: 160px" :dropdown-class-name="'assessment-dark-dropdown'">
              <a-select-option v-for="r in assessmentRegionOptions" :key="r" :value="r">{{ r }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="年份" :label-style="{ color: '#fff' }">
            <a-select v-model:value="assessmentDetailFilters.year" placeholder="请选择" allow-clear style="width: 120px" :dropdown-class-name="'assessment-dark-dropdown'">
              <a-select-option v-for="y in assessmentYearOptions" :key="y" :value="y">{{ y }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="委托单位名称" :label-style="{ color: '#fff' }">
            <a-select v-model:value="assessmentDetailFilters.unitName" placeholder="请选择" allow-clear style="width: 220px" :dropdown-class-name="'assessment-dark-dropdown'">
              <a-select-option v-for="u in assessmentUnitOptions" :key="u" :value="u">{{ u }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button @click="resetAssessmentDetailFilters">重置</a-button>
              <a-button type="primary" @click="handleAssessmentDetailSearch">搜索</a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>
      <div class="assessment-stat-row">
        <div class="assessment-stat-item clickable" :class="{ active: assessmentStatTab === 'assessed' }" @click="assessmentStatTab = 'assessed'">
          <span class="assessment-stat-label">已评数</span>
          <span class="assessment-stat-value green">3,878</span>
        </div>
        <div class="assessment-stat-item clickable" :class="{ active: assessmentStatTab === 'unassessed' }" @click="assessmentStatTab = 'unassessed'">
          <span class="assessment-stat-label">未评数</span>
          <span class="assessment-stat-value orange">30</span>
        </div>
        <div class="assessment-stat-item">
          <span class="assessment-stat-label">评估覆盖率</span>
          <span class="assessment-stat-value cyan">99.2%</span>
        </div>
      </div>
      <!-- 未评数时的页签 -->
      <div v-if="assessmentStatTab === 'unassessed'" class="assessment-unassessed-tabs-left">
        <span class="unassessed-tab" :class="{ active: unassessedStatusTab === 'started' }" @click="unassessedStatusTab = 'started'">已开始</span>
        <span class="unassessed-tab" :class="{ active: unassessedStatusTab === 'notStarted' }" @click="unassessedStatusTab = 'notStarted'">未开始</span>
      </div>
      <a-table 
        :columns="currentAssessmentColumns" 
        :data-source="filteredAssessmentDetailData"
        :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }"
        size="small"
        bordered>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'region'">
            <span>{{ record.region }}</span>
          </template>
          <template v-if="column.key === 'year'">
            <span>{{ record.year }}</span>
          </template>
          <template v-if="column.key === 'entrustUnit'">
            <span>{{ record.entrustUnit }}</span>
          </template>
          <template v-if="column.key === 'unitName'">
            <span>{{ record.unitName }}</span>
          </template>
          <template v-if="column.key === 'status'">
            <span>{{ record.status }}</span>
          </template>
          <template v-if="column.key === 'totalHazards'">
            <span class="text-orange">{{ record.totalHazards }}</span>
          </template>
          <template v-if="column.key === 'generalHazards'">
            <span>{{ record.generalHazards }}</span>
          </template>
          <template v-if="column.key === 'largerHazards'">
            <span>{{ record.largerHazards }}</span>
          </template>
          <template v-if="column.key === 'majorHazards'">
            <span class="text-red">{{ record.majorHazards }}</span>
          </template>
          <template v-if="column.key === 'rectifyingMajorHazards'">
            <span class="text-orange">{{ record.rectifyingMajorHazards }}</span>
          </template>
          <template v-if="column.key === 'rectifiedHazards'">
            <span class="text-green">{{ record.rectifiedHazards }}</span>
          </template>
          <template v-if="column.key === 'action'">
            <span class="action-links">
              <a class="action-link">查看</a>
              <span class="action-divider">|</span>
              <a class="action-link">下载</a>
            </span>
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- 道路详情深色弹窗 -->
    <a-modal 
      v-model:open="showRoadDetailModal" 
      title="查看道路"
      width="1200px"
      :footer="null"
      class="dark-modal road-detail-modal">
      <div class="road-detail-content">
        <!-- Tab切换 -->
        <a-tabs default-active-key="basic" class="dark-tabs">
          <a-tab-pane key="basic" tab="基础信息">
            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>道路名称：</label><span>{{ currentRoadDetail?.name || '' }}</span></div>
                <div class="form-item"><label><span class="required">*</span>道路等级：</label><span>{{ currentRoadDetail?.grade || '' }}</span></div>
              </div>
              <div class="form-row">
                <div class="form-item full"><label><span class="required">*</span>归属地区：</label><span>{{ currentRoadDetail?.region || '' }}</span></div>
              </div>
              <div class="form-row">
                <div class="form-item full"><label><span class="required">*</span>道路位置：</label><span>MULTILINESTRING((120.0319728 30.2926037,120.0327415 30.2928523...))</span><a-button type="primary" size="small" style="margin-left: 10px;">查看点位位置</a-button></div>
              </div>
            </div>

            <h3 class="section-title">三级责任体系：</h3>
            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>行业主管单位：</label><span>浙江省-省政府机构-省建设厅-城市建设处</span></div>
                <div class="form-item"><label><span class="required">*</span>责任人：</label><span>王雨晴</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>17360312375</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>设施管理单位：</label><span>浙江省-省政府机构-省建设厅-城市建设处</span></div>
                <div class="form-item"><label><span class="required">*</span>责任人：</label><span>王雨晴</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>17360312375</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>设施养护单位：</label><span>林木养护公司</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>责任人：</label><span>李四</span></div>
                <div class="form-item"><label><span class="required">*</span>责任人联系方式：</label><span>18419970005</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>公安交警联动单位：</label><span>余杭区公安分局交警大队</span></div>
                <div class="form-item"><label><span class="required">*</span>联系人：</label><span>张慧超</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>13777374512</span></div>
              </div>
            </div>
          </a-tab-pane>

          <a-tab-pane key="info" tab="道路资料卡">
            <div class="detail-section">
              <a-button size="small">资料卡下载</a-button>
              <div class="form-row" style="margin-top: 10px;">
                <div class="form-item"><label>制表单位：</label><span>测试</span></div>
              </div>
            </div>

            <h3 class="section-title">一般资料</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>道路名称</label><span>测试道路-同顺街</span></div>
              <div class="grid-item"><label>道路编号</label><span>test001111</span></div>
              <div class="grid-item"><label>道路走向</label><span>道路走向</span></div>
              <div class="grid-item"><label>起点</label><span>测试起点</span></div>
              <div class="grid-item"><label>终点</label><span>测试重点</span></div>
              <div class="grid-item"><label>设计单位</label><span>设计单位33</span></div>
              <div class="grid-item"><label>施工单位</label><span>施工单位22</span></div>
              <div class="grid-item"><label>道路等级</label><span>次干路</span></div>
              <div class="grid-item"><label>路面等级</label><span>路面等级</span></div>
              <div class="grid-item"><label>设计时速</label><span>50</span></div>
              <div class="grid-item"><label>路幅宽度范围</label><span>道幅宽度范围445</span></div>
              <div class="grid-item"><label>道路长度</label><span>20<span class="unit">公里</span></span></div>
              <div class="grid-item"><label>道路面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>AADT</label><span><input type="number" /></span></div>
              <div class="grid-item"><label>交通量等级</label><span><input type="number" /></span></div>
              <div class="grid-item"><label>所属乡镇</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>管理分类</label><span><select><option>请选择</option></select></span></div>
              <div class="grid-item"><label>管理单位</label><span>浙江省-省政府机构-省建设厅-城市建设处</span></div>
              <div class="grid-item"><label>养护单位</label><span>林木养护公司</span></div>
              <div class="grid-item"><label>建造年月</label><span><input type="date" /></span></div>
            </div>

            <h3 class="section-title">车行道</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>路面类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>路面厚度</label><span><input type="number" /> cm</span></div>
              <div class="grid-item"><label>基层类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>基层厚度</label><span><input type="number" /> cm</span></div>
              <div class="grid-item"><label>车道数</label><span><input type="number" /> 条</span></div>
              <div class="grid-item"><label>通行方向</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>机动车道宽范围</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>左侧非机动车道宽度范围</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>右侧非机动车道宽度范围</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>车行道面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>有无公交车专用道</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>侧石类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>侧石长度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>平石类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>平石长度</label><span><input type="number" /> m</span></div>
            </div>

            <h3 class="section-title">人行道-左侧</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>铺面类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>长度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>宽度范围</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>直线面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>交叉口面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>盲道长度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>无障碍通道面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>绿化带面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>侧石类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>平石类型</label><span><input type="text" /></span></div>
            </div>

            <h3 class="section-title">人行道-右侧</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>铺面类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>长度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>宽度范围</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>直线面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>交叉口面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>盲道长度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>无障碍通道面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>绿化带面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>侧石类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>平石类型</label><span><input type="text" /></span></div>
            </div>

            <h3 class="section-title">分隔带-左侧</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>人行护栏长度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>人行护栏高度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>人行护栏类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>长度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>宽度范围</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>类型</label><span><input type="text" /></span></div>
            </div>

            <h3 class="section-title">分隔带-中央</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>护栏高度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>护栏类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>长度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>宽度范围</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>类型</label><span><input type="text" /></span></div>
            </div>

            <h3 class="section-title">分隔带-右侧</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>人行护栏长度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>人行护栏高度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>人行护栏类型</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>长度</label><span><input type="number" /> m</span></div>
              <div class="grid-item"><label>宽度范围</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>类型</label><span><input type="text" /></span></div>
            </div>

            <h3 class="section-title">附属设施</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>检查井数量</label><span><input type="number" /> 个</span></div>
              <div class="grid-item"><label>雨水口数量</label><span><input type="number" /> 个</span></div>
              <div class="grid-item"><label>路名牌数量</label><span><input type="number" /> 个</span></div>
              <div class="grid-item"><label>标志牌数量</label><span><input type="number" /> 个</span></div>
              <div class="grid-item"><label>树池面积</label><span><input type="number" /> m²</span></div>
              <div class="grid-item"><label>其他</label><span><input type="text" /></span></div>
            </div>

            <div class="form-row full-width">
              <div class="form-item full"><label>道路概况：</label><textarea rows="3"></textarea><span class="char-count">0 / 200</span></div>
            </div>

            <div class="form-row">
              <div class="form-item"><label>结构简图：</label><span></span></div>
            </div>
            <div class="form-row">
              <div class="form-item"><label>附照：</label><span></span></div>
            </div>

            <h3 class="section-title">制表信息</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>审定：</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>复核：</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>制表：</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>日期：</label><span><input type="date" /></span></div>
            </div>
          </a-tab-pane>

          <a-tab-pane key="check" tab="检测整改记录">
            <a-table 
              :columns="roadCheckColumns" 
              :data-source="roadCheckData"
              :pagination="false"
              row-key="id">
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'type'">
                  <a-tag>{{ record.type }}</a-tag>
                </template>
                <template v-if="column.key === 'evalGrade'">
                  <span :class="['grade-badge', `grade-${record.evalGrade}`]">{{ record.evalGrade }}</span>
                </template>
                <template v-if="column.key === 'action'">
                  <a-button type="link" size="small">定期检测报告</a-button>
                </template>
              </template>
            </a-table>
          </a-tab-pane>
        </a-tabs>
      </div>
    </a-modal>

    <!-- 桥梁详情深色弹窗 -->
    <a-modal 
      v-model:open="showBridgeDetailModal" 
      title="查看桥梁"
      width="1200px"
      :footer="null"
      class="dark-modal road-detail-modal bridge-detail-modal">
      <div class="road-detail-content">
        <a-tabs default-active-key="bridge-basic" class="dark-tabs">
          <!-- Tab1: 基础信息 -->
          <a-tab-pane key="bridge-basic" tab="基础信息">
            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>桥梁名称：</label><span>{{ currentBridgeDetail?.name || '' }}</span></div>
                <div class="form-item"><label><span class="required">*</span>桥梁类型：</label><span>{{ currentBridgeDetail?.type || '' }}</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>归属地区：</label><span>{{ currentBridgeDetail?.region || '' }}</span></div>
                <div class="form-item"><label><span class="required">*</span>是否涉航桥梁：</label><span>{{ currentBridgeDetail?.isNavigation || '' }}</span></div>
              </div>
              <div class="form-row">
                <div class="form-item full"><label><span class="required">*</span>桥梁位置：</label><span>{{ currentBridgeDetail?.location || '' }}</span><a-button type="primary" size="small" style="margin-left: 10px;">查看点位位置</a-button></div>
              </div>
            </div>

            <h3 class="section-title">三级责任体系：</h3>
            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>行业主管单位：</label><span>{{ currentBridgeDetail?.industryUnit || '' }}</span></div>
                <div class="form-item"><label><span class="required">*</span>责任人：</label><span>{{ currentBridgeDetail?.industryPerson || '' }}</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>{{ currentBridgeDetail?.industryContact || '' }}</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>设施管理单位：</label><span>{{ currentBridgeDetail?.manageUnit || '' }}</span></div>
                <div class="form-item"><label><span class="required">*</span>责任人：</label><span>{{ currentBridgeDetail?.managePerson || '' }}</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>{{ currentBridgeDetail?.manageContact || '' }}</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>设施养护单位：</label><span>{{ currentBridgeDetail?.maintainUnit || '' }}</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>责任人：</label><span>{{ currentBridgeDetail?.maintainPerson || '' }}</span></div>
                <div class="form-item"><label><span class="required">*</span>责任人联系方式：</label><span>{{ currentBridgeDetail?.maintainContact || '' }}</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>公安交警联动单位：</label><span>{{ currentBridgeDetail?.policeUnit || '' }}</span></div>
                <div class="form-item"><label><span class="required">*</span>联系人：</label><span>{{ currentBridgeDetail?.policePerson || '' }}</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>{{ currentBridgeDetail?.policeContact || '' }}</span></div>
              </div>
            </div>
          </a-tab-pane>

          <!-- Tab2: 桥梁资料卡 -->
          <a-tab-pane key="bridge-card" tab="桥梁资料卡">
            <div class="detail-section">
              <a-button size="small">资料卡下载</a-button>
              <div class="form-row" style="margin-top: 10px;">
                <div class="form-item"><label>制表单位：</label><span>测试</span></div>
              </div>
            </div>

            <h3 class="section-title">一般资料</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>桥梁名称</label><span>{{ currentBridgeDetail?.name || '' }}</span></div>
              <div class="grid-item"><label>桥梁编号</label><span>bridge001</span></div>
              <div class="grid-item"><label>桥梁类型</label><span>{{ currentBridgeDetail?.type || '' }}</span></div>
              <div class="grid-item"><label>跨径组合</label><span>3×20m</span></div>
              <div class="grid-item"><label>桥梁全长</label><span>65<span class="unit">米</span></span></div>
              <div class="grid-item"><label>桥面宽度</label><span>24<span class="unit">米</span></span></div>
              <div class="grid-item"><label>设计荷载</label><span>公路-Ⅰ级</span></div>
              <div class="grid-item"><label>起点</label><span>K0+000</span></div>
              <div class="grid-item"><label>终点</label><span>K0+065</span></div>
              <div class="grid-item"><label>设计单位</label><span>浙江省交通规划设计院</span></div>
              <div class="grid-item"><label>施工单位</label><span>浙江路桥建设集团</span></div>
              <div class="grid-item"><label>建成年月</label><span>2010-06</span></div>
              <div class="grid-item"><label>管理单位</label><span>浙江省-省政府机构-省建设厅-城市建设处</span></div>
              <div class="grid-item"><label>养护单位</label><span>林木养护公司</span></div>
            </div>

            <h3 class="section-title">上部结构</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>结构类型</label><span>预应力混凝土连续箱梁</span></div>
              <div class="grid-item"><label>材料</label><span>C50混凝土</span></div>
              <div class="grid-item"><label>跨数</label><span>3 跨</span></div>
              <div class="grid-item"><label>最大跨径</label><span>20 m</span></div>
            </div>

            <h3 class="section-title">下部结构</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>墩台类型</label><span>柱式墩</span></div>
              <div class="grid-item"><label>基础类型</label><span>桩基础</span></div>
              <div class="grid-item"><label>桥台类型</label><span>肋板式桥台</span></div>
              <div class="grid-item"><label>支座类型</label><span>板式橡胶支座</span></div>
            </div>

            <h3 class="section-title">桥面系</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>铺装类型</label><span>沥青混凝土</span></div>
              <div class="grid-item"><label>铺装厚度</label><span>10 cm</span></div>
              <div class="grid-item"><label>防水层</label><span>有</span></div>
              <div class="grid-item"><label>伸缩缝类型</label><span>模数式伸缩缝</span></div>
              <div class="grid-item"><label>护栏类型</label><span>防撞护栏</span></div>
              <div class="grid-item"><label>护栏长度</label><span>130 m</span></div>
            </div>

            <h3 class="section-title">制表信息</h3>
            <div class="detail-grid">
              <div class="grid-item"><label>审定：</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>复核：</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>制表：</label><span><input type="text" /></span></div>
              <div class="grid-item"><label>日期：</label><span><input type="date" /></span></div>
            </div>
          </a-tab-pane>

          <!-- Tab3: 通航资料卡 -->
          <a-tab-pane key="bridge-navigation" tab="通航资料卡">
            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>桥梁名称：</label><span>{{ currentBridgeDetail?.name || '' }}</span></div>
                <div class="form-item"><label><span class="required">*</span>桥梁编号：</label><span>bridge001</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>桥梁功能类型：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>是否为非限制性桥梁：</label><span><a-radio-group><a-radio value="否">否</a-radio><a-radio value="是">是</a-radio></a-radio-group></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>省：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>市：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>县：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item full"><label><span class="required">*</span>所在四横四纵两网航道、沿海桥梁所在海域：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item full"><label><span class="required">*</span>所在四横四纵两网航道航段、沿海桥梁所跨航道：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item full"><label><span class="required">*</span>沿海桥梁所跨航道代表船型：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>所在内河航道现状等级：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>所在内河航道规划等级：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>日均断面船舶流量：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>桥梁通航孔孔径及布置：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>桥区航道维护尺度：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>桥区水域范围：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>主通航孔通航方式：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>主通航孔通航净空高度：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>主通航孔通航净空宽度：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>设计最高通航水位：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>桥梁桥墩防撞能力：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>通航孔桥墩防撞设施设置情况：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>是否设置主动预警系统：</label><span><a-radio-group><a-radio value="否">否</a-radio><a-radio value="是">是</a-radio></a-radio-group></span></div>
                <div class="form-item"><label><span class="required">*</span>是否设置桥梁助航标志：</label><span><a-radio-group><a-radio value="否">否</a-radio><a-radio value="是">是</a-radio></a-radio-group></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>是否设置桥区水上专用航标：</label><span><a-radio-group><a-radio value="否">否</a-radio><a-radio value="是">是</a-radio></a-radio-group></span></div>
                <div class="form-item"><label><span class="required">*</span>桥梁建设单位：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>桥梁运营管理单位：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>桥梁运营管理单位联系方式：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>海事管理机构：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>航道养护单位：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>是否制定防范船舶碰撞桥梁次生事故应急预案：</label><span><a-radio-group><a-radio value="否">否</a-radio><a-radio value="是">是</a-radio></a-radio-group></span></div>
                <div class="form-item"><label><span class="required">*</span>防范船舶碰撞桥梁次生事故应急预案是否纳入属地突发事件应急预案体系：</label><span><a-radio-group><a-radio value="否">否</a-radio><a-radio value="是">是</a-radio></a-radio-group></span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>四类桥梁功能类型：</label><span><input type="text" /></span></div>
                <div class="form-item"><label><span class="required">*</span>沿海内河桥梁类型：</label><span><input type="text" /></span></div>
              </div>
              <div class="form-row">
                <div class="form-item full"><label><span class="required">*</span>备注：</label><textarea rows="3"></textarea></div>
              </div>
            </div>
          </a-tab-pane>

          <!-- Tab4: 检测整改记录 -->
          <a-tab-pane key="bridge-inspect" tab="检测整改记录">
            <a-table 
              :columns="bridgeCheckColumns" 
              :data-source="bridgeCheckData"
              :pagination="false"
              row-key="id">
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'type'">
                  <a-tag>{{ record.type }}</a-tag>
                </template>
                <template v-if="column.key === 'evalGrade'">
                  <span :class="['grade-badge', `grade-${record.evalGrade}`]">{{ record.evalGrade }}</span>
                </template>
                <template v-if="column.key === 'action'">
                  <a-button type="link" size="small">定期检测报告</a-button>
                </template>
              </template>
            </a-table>
          </a-tab-pane>
        </a-tabs>
      </div>
    </a-modal>

    <!-- 隧道详情深色弹窗 -->
    <a-modal 
      v-model:open="showTunnelDetailModal" 
      title="查看隧道"
      width="1200px"
      :footer="null"
      class="dark-modal road-detail-modal tunnel-detail-modal">
      <div class="road-detail-content">
        <a-tabs default-active-key="tunnel-basic" class="dark-tabs">
          <!-- Tab1: 基础信息 -->
          <a-tab-pane key="tunnel-basic" tab="基础信息">
            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>隧道名称：</label><span>{{ currentTunnelDetail?.name || '' }}</span></div>
                <div class="form-item"><label><span class="required">*</span>隧道类型：</label><span>{{ currentTunnelDetail?.type || '' }}</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>衬砌类型：</label><span>复合式衬砌</span></div>
                <div class="form-item"><label><span class="required">*</span>归属地区：</label><span>{{ currentTunnelDetail?.region || '' }}</span></div>
              </div>
              <div class="form-row">
                <div class="form-item full"><label><span class="required">*</span>隧道位置：</label><span>LINESTRING(120.03748082799731 30.288233531258566,120.0387772248802 30.288573277952064)</span><a-button type="primary" size="small" style="margin-left: 10px;">查看点位位置</a-button></div>
              </div>
            </div>

            <h3 class="section-title">三级责任体系：</h3>
            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>行业主管单位：</label><span>浙江省-省政府机构-省建设厅-城市建设处</span></div>
                <div class="form-item"><label><span class="required">*</span>责任人：</label><span>王雨晴</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>17360312375</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>设施管理单位：</label><span>浙江省-省政府机构-省建设厅-城市建设处</span></div>
                <div class="form-item"><label><span class="required">*</span>责任人：</label><span>王雨晴</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>17360312375</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>设施养护单位：</label><span>养护单位001</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>责任人：</label><span>测试余杭</span></div>
                <div class="form-item"><label><span class="required">*</span>责任人联系方式：</label><span>15678945678</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>公安交警联动单位：</label><span>杭州市公安局交警支队</span></div>
                <div class="form-item"><label><span class="required">*</span>联系人：</label><span>李俊琦</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>13567194276</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>公安交警联动单位：</label><span>杭州市公安局交警支队</span></div>
                <div class="form-item"><label><span class="required">*</span>联系人：</label><span>任浩</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>13616559871</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>公安交警联动单位：</label><span>杭州市公安局交警支队</span></div>
                <div class="form-item"><label><span class="required">*</span>联系人：</label><span>袁正品</span></div>
              </div>
              <div class="form-row">
                <div class="form-item"><label><span class="required">*</span>联系方式：</label><span>13958129229</span></div>
              </div>
            </div>

            <div class="detail-section">
              <div class="form-row">
                <div class="form-item full"><label><span class="required">*</span>是否有多个隧道单元：</label><a-radio-group><a-radio value="否">否</a-radio><a-radio value="是">是</a-radio></a-radio-group></div>
              </div>
            </div>
          </a-tab-pane>

          <!-- Tab2: 隧道资料卡 -->
          <a-tab-pane key="tunnel-card" tab="隧道资料卡">
            <div class="detail-section">
              <a-button size="small">资料卡下载</a-button>
            </div>
            <h3 class="section-title">行政识别</h3>
            <div class="detail-section">
              <div class="detail-grid">
                <div class="grid-item"><label><span class="required">*</span>隧道名称</label><span>测试隧道2</span></div>
                <div class="grid-item"><label>所在路名</label><span>-</span></div>
                <div class="grid-item"><label>管养单位</label><span>浙江省-省政府机构-省建设厅-城市建设处</span></div>
                <div class="grid-item"><label>养护单位</label><span>养护单位001</span></div>
                <div class="grid-item"><label>建设单位</label><span>-</span></div>
                <div class="grid-item"><label>设计单位</label><span>-</span></div>
                <div class="grid-item"><label>监理单位</label><span>-</span></div>
                <div class="grid-item"><label>施工单位</label><span>-</span></div>
                <div class="grid-item"><label>穿越</label><span>-</span></div>
                <div class="grid-item"><label>建成年月</label><span>-</span></div>
                <div class="grid-item"><label>总造价</label><span>-</span></div>
                <div class="grid-item"><label>养护类别</label><span>-</span></div>
                <div class="grid-item"><label>养护等级</label><span>-</span></div>
                <div class="grid-item"><label>道路等级</label><span>-</span></div>
              </div>
            </div>
            <h3 class="section-title">结构技术</h3>
            <div class="detail-section">
              <div class="detail-grid">
                <div class="grid-item"><label>岩层地质</label><span>-</span></div>
                <div class="grid-item"><label><span class="required">*</span>衬砌类型</label><span>复合式衬砌</span></div>
                <div class="grid-item"><label>衬砌厚度</label><span>-<span class="unit">m</span></span></div>
                <div class="grid-item"><label>长度</label><span>-<span class="unit">m</span></span></div>
                <div class="grid-item"><label>净宽</label><span>-<span class="unit">m</span></span></div>
                <div class="grid-item"><label>净高</label><span>-<span class="unit">m</span></span></div>
                <div class="grid-item"><label>车行道净宽</label><span>-<span class="unit">m</span></span></div>
                <div class="grid-item"><label>人行道净宽</label><span>-<span class="unit">m</span></span></div>
                <div class="grid-item"><label>洞内纵坡</label><span>-</span></div>
                <div class="grid-item"><label>门洞形式</label><span>-</span></div>
                <div class="grid-item"><label>路面类型</label><span>-</span></div>
              </div>
            </div>
            <h3 class="section-title">附属设施</h3>
            <div class="detail-section">
              <div class="detail-grid">
                <div class="grid-item"><label>照明设施</label><span>-</span></div>
                <div class="grid-item"><label>通风设施</label><span>-</span></div>
                <div class="grid-item"><label>消防与救援设施</label><span>-</span></div>
                <div class="grid-item"><label>监控设施</label><span>-</span></div>
                <div class="grid-item"><label>供配电设施</label><span>-</span></div>
                <div class="grid-item"><label>隧道标志</label><span>-</span></div>
                <div class="grid-item"><label>限高标志</label><span>-</span></div>
                <div class="grid-item"><label>紧急电话</label><span>-</span></div>
                <div class="grid-item"><label>消防设备</label><span>-</span></div>
                <div class="grid-item"><label>给水管</label><span>-</span></div>
                <div class="grid-item"><label>燃气管</label><span>-</span></div>
                <div class="grid-item"><label>行人横洞</label><span>-</span></div>
                <div class="grid-item"><label>行车横洞</label><span>-</span></div>
                <div class="grid-item"><label>紧急停车带</label><span>-</span></div>
                <div class="grid-item"><label>疏散指示标</label><span>-</span></div>
                <div class="grid-item"><label>道路标线</label><span>-</span></div>
                <div class="grid-item"><label>凸起路标</label><span>-</span></div>
                <div class="grid-item"><label>轮廓标</label><span>-</span></div>
                <div class="grid-item"><label>洞内排水沟</label><span>-</span></div>
                <div class="grid-item"><label>洞顶排水沟</label><span>-</span></div>
                <div class="grid-item"><label>电力缆</label><span>-</span></div>
                <div class="grid-item"><label>通信电缆</label><span>-</span></div>
              </div>
            </div>
            <h3 class="section-title">档案资料</h3>
            <div class="detail-section">
              <div class="detail-grid">
                <div class="grid-item"><label>档案号</label><span>-</span></div>
                <div class="grid-item"><label>建档时间</label><span>-</span></div>
              </div>
              <div class="form-item full"><label>隧道概况：</label><span>-</span></div>
              <div class="detail-grid">
                <div class="grid-item"><label>设计文件：</label><span>-</span></div>
                <div class="grid-item"><label>施工文件：</label><span>-</span></div>
                <div class="grid-item"><label>竣工图纸：</label><span>-</span></div>
                <div class="grid-item"><label>常规定期检测报告：</label><span>-</span></div>
                <div class="grid-item"><label>结构定期检测报告：</label><span>-</span></div>
                <div class="grid-item"><label>特殊检测报告：</label><span>-</span></div>
                <div class="grid-item"><label>历次维修资料：</label><span>-</span></div>
                <div class="grid-item"><label>验收文件：</label><span>-</span></div>
                <div class="grid-item"><label>结构简图：</label><span>-</span></div>
                <div class="grid-item"><label>附照：（隧道右洞进洞口）（隧道左洞进洞口）</label><div class="photo-upload-box">+</div></div>
              </div>
            </div>
            <h3 class="section-title">制表信息</h3>
            <div class="detail-section">
              <div class="detail-grid">
                <div class="grid-item"><label>审定：</label><span>-</span></div>
                <div class="grid-item"><label>复核：</label><span>-</span></div>
                <div class="grid-item"><label>制表：</label><span>-</span></div>
                <div class="grid-item"><label>日期：</label><span>-</span></div>
              </div>
            </div>
          </a-tab-pane>

          <!-- Tab3: 检测整改记录 -->
          <a-tab-pane key="tunnel-inspect" tab="检测整改记录">
            <a-table 
              :columns="tunnelCheckColumns" 
              :data-source="tunnelCheckData"
              :pagination="false"
              row-key="name">
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'type'">
                  <a-tag>{{ record.type }}</a-tag>
                </template>
                <template v-if="column.key === 'evalGrade'">
                  <span :class="['grade-badge', `grade-${record.evalGrade}`]">{{ record.evalGrade }}</span>
                </template>
                <template v-if="column.key === 'action'">
                  <a-button type="link" size="small">定期检测报告</a-button>
                </template>
              </template>
            </a-table>
          </a-tab-pane>
        </a-tabs>
      </div>
    </a-modal>

    <!-- ===== 主管单位人员列表弹窗 ===== -->
    <a-modal v-model:open="showSupervisorStaffModal" :title="`${currentCityForSupervisorStaff}主管单位人员列表`" width="1400px" :footer="null" class="dark-modal supervisor-staff-modal">
      <div class="supervisor-staff-table-wrapper">
        <a-table 
          :columns="supervisorStaffColumns" 
          :data-source="supervisorStaffList" 
          :pagination="{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }"
          row-key="index"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'phone'">
              <span>{{ record.phone || '-' }}</span>
            </template>
          </template>
        </a-table>
      </div>
    </a-modal>

    <!-- ===== 公安交警人员列表弹窗 ===== -->
    <a-modal v-model:open="showTrafficStaffModal" :title="`${currentCityForTrafficStaff}公安交警人员列表`" width="1400px" :footer="null" class="dark-modal supervisor-staff-modal">
      <div class="supervisor-staff-table-wrapper">
        <a-table 
          :columns="trafficStaffColumns" 
          :data-source="trafficStaffList" 
          :pagination="{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }"
          row-key="index"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'phone'">
              <span>{{ record.phone || '-' }}</span>
            </template>
          </template>
        </a-table>
      </div>
    </a-modal>

    <!-- ===== 主管单位列表弹窗 ===== -->
    <a-modal v-model:open="showSupervisorListModal" :title="`${currentCityForSupervisor}主管单位列表`" width="1200px" :footer="null" class="dark-modal enterprise-list-modal">
      <a-table 
        :columns="supervisorColumns" 
        :data-source="supervisorList" 
        :pagination="{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }"
        row-key="index"
      />
    </a-modal>

    <!-- ===== 公安交警列表弹窗 ===== -->
    <a-modal v-model:open="showTrafficListModal" :title="`${currentCityForTraffic}公安交警组织列表`" width="1200px" :footer="null" class="dark-modal enterprise-list-modal">
      <a-table 
        :columns="trafficColumns" 
        :data-source="trafficList" 
        :pagination="{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }"
        row-key="index"
      />
    </a-modal>

    <!-- ===== 日常养护单位列表弹窗 ===== -->
    <a-modal v-model:open="showMaintenanceListModal" :title="`${currentCityForEnterprise.replace('市','')}日常养护单位列表`" width="1400px" :footer="null" class="dark-modal enterprise-list-modal">
      <a-table :columns="maintenanceColumns" :data-source="filteredMaintenanceList" :pagination="false" row-key="creditCode" :scroll="{ x: 1315 }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === '启用' ? 'green' : 'red'">{{ record.status }}</a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" size="small" @click="viewMaintenanceDetail(record)">查看</a-button>
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- ===== 检测单位列表弹窗 ===== -->
    <a-modal v-model:open="showTestingListModal" :title="`${currentCityForEnterprise.replace('市','')}检测单位列表`" width="1400px" :footer="null" class="dark-modal enterprise-list-modal">
      <a-table :columns="maintenanceColumns" :data-source="filteredTestingList" :pagination="false" row-key="creditCode" :scroll="{ x: 1315 }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === '启用' ? 'green' : 'red'">{{ record.status }}</a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" size="small" @click="viewTestingDetail(record)">查看</a-button>
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- ===== 安全评估单位列表弹窗 ===== -->
    <a-modal v-model:open="showAssessmentListModal" :title="`${currentCityForEnterprise.replace('市','')}安全评估单位列表`" width="1500px" :footer="null" class="dark-modal enterprise-list-modal">
      <a-table :columns="assessmentColumns" :data-source="filteredAssessmentList" :pagination="false" row-key="creditCode" :scroll="{ x: 1400 }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'verifyStatus'">
            <a-tag :color="record.verifyStatus === '校验成功' ? 'green' : record.verifyStatus === '校验失败' ? 'red' : record.verifyStatus === '校验中' ? 'blue' : 'default'">{{ record.verifyStatus }}</a-tag>
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === '启用' ? 'green' : 'red'">{{ record.status }}</a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" size="small" @click="viewAssessmentDetail(record)">查看</a-button>
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- ===== 日常养护单位从业人员列表弹窗 ===== -->
    <a-modal v-model:open="showMaintenanceStaffModal" :title="`${currentCityForMaintenanceStaff}日常养护单位从业人员列表`" width="1400px" :footer="null" class="dark-modal enterprise-staff-modal">
      <div class="enterprise-staff-table-wrapper">
        <a-table 
          :columns="maintenanceStaffColumns" 
          :data-source="maintenanceStaffList" 
          :pagination="{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }"
          row-key="index"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'phone'">
              <span>{{ record.phone || '-' }}</span>
            </template>
          </template>
        </a-table>
      </div>
    </a-modal>

    <!-- ===== 检测单位从业人员列表弹窗 ===== -->
    <a-modal v-model:open="showTestingStaffModal" :title="`${currentCityForTestingStaff}检测单位从业人员列表`" width="100%" :footer="null" class="dark-modal enterprise-staff-modal">
      <div class="enterprise-staff-table-wrapper">
        <a-table 
          :columns="testingStaffColumns" 
          :data-source="testingStaffList" 
          :pagination="{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }"
          row-key="index"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'phone'">
              <span>{{ record.phone || '-' }}</span>
            </template>
            <template v-else-if="column.key === 'titleAction'">
              <a class="action-link">查看</a>
            </template>
            <template v-else-if="column.key === 'certAction'">
              <a class="action-link">查看</a>
            </template>
            <template v-else-if="column.key === 'titleStatus'">
              <span :class="record.titleStatus === '未过期' ? 'status-valid' : 'status-expired'">{{ record.titleStatus || '-' }}</span>
            </template>
            <template v-else-if="column.key === 'certStatus'">
              <span :class="record.certStatus === '未过期' ? 'status-valid' : 'status-expired'">{{ record.certStatus }}</span>
            </template>
          </template>
        </a-table>
      </div>
    </a-modal>

    <!-- ===== 安全评估单位从业人员列表弹窗 ===== -->
    <a-modal v-model:open="showAssessmentStaffModal" :title="`${currentCityForAssessmentStaff}安全评估单位从业人员列表`" width="100%" :footer="null" class="dark-modal enterprise-staff-modal">
      <div class="enterprise-staff-table-wrapper">
        <a-table 
          :columns="assessmentStaffColumns" 
          :data-source="assessmentStaffList" 
          :pagination="{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }"
          row-key="index"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'phone'">
              <span>{{ record.phone || '-' }}</span>
            </template>
            <template v-else-if="column.key === 'titleAction'">
              <a class="action-link">查看</a>
            </template>
            <template v-else-if="column.key === 'certAction'">
              <a class="action-link">查看</a>
            </template>
            <template v-else-if="column.key === 'titleStatus'">
              <span :class="record.titleStatus === '未过期' ? 'status-valid' : 'status-expired'">{{ record.titleStatus || '-' }}</span>
            </template>
            <template v-else-if="column.key === 'certStatus'">
              <span :class="record.certStatus === '未过期' ? 'status-valid' : 'status-expired'">{{ record.certStatus }}</span>
            </template>
          </template>
        </a-table>
      </div>
    </a-modal>

    <!-- ===== 日常养护单位查看详情弹窗 ===== -->
    <a-modal v-model:open="showMaintenanceDetailModal" title="查看日常养护单位" width="800px" :footer="null" class="dark-modal enterprise-detail-modal" v-if="currentMaintenanceUnit">
      <div class="enterprise-detail-content">
        <div class="detail-grid">
          <div class="grid-item"><label>单位名称</label><span>{{ currentMaintenanceUnit.name }}</span></div>
          <div class="grid-item"><label>统一社会信用代码</label><span>{{ currentMaintenanceUnit.creditCode }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item full"><label>单位详细地址</label><span>{{ currentMaintenanceUnit.address }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>法定代表人</label><span>{{ currentMaintenanceUnit.legalPerson }}</span></div>
          <div class="grid-item"><label>法人联系方式</label><span>{{ currentMaintenanceUnit.legalContact }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>单位负责人</label><span>{{ currentMaintenanceUnit.unitLeader }}</span></div>
          <div class="grid-item"><label>负责人联系方式</label><span>{{ currentMaintenanceUnit.leaderContact }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>日常联系人</label><span>{{ currentMaintenanceUnit.dailyContact }}</span></div>
          <div class="grid-item"><label>联系方式</label><span>{{ currentMaintenanceUnit.contactPhone }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>当前状态</label><span><a-tag :color="currentMaintenanceUnit.status === '启用' ? 'green' : 'red'">{{ currentMaintenanceUnit.status }}</a-tag></span></div>
          <div class="grid-item"><label>行业主管单位</label><span>{{ currentMaintenanceUnit.industryUnit }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item full"><label>备注</label><span>{{ currentMaintenanceUnit.remark || '无' }}</span></div>
        </div>
      </div>
    </a-modal>

    <!-- ===== 检测单位查看详情弹窗 ===== -->
    <a-modal v-model:open="showTestingDetailModal" title="查看检测单位" width="800px" :footer="null" class="dark-modal enterprise-detail-modal" v-if="currentTestingUnit">
      <div class="enterprise-detail-content">
        <div class="detail-grid">
          <div class="grid-item"><label>单位名称</label><span>{{ currentTestingUnit.name }}</span></div>
          <div class="grid-item"><label>统一社会信用代码</label><span>{{ currentTestingUnit.creditCode }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item full"><label>单位详细地址</label><span>{{ currentTestingUnit.address }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>法定代表人</label><span>{{ currentTestingUnit.legalPerson }}</span></div>
          <div class="grid-item"><label>法人联系方式</label><span>{{ currentTestingUnit.legalContact }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>单位负责人</label><span>{{ currentTestingUnit.unitLeader }}</span></div>
          <div class="grid-item"><label>负责人联系方式</label><span>{{ currentTestingUnit.leaderContact }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>日常联系人</label><span>{{ currentTestingUnit.dailyContact }}</span></div>
          <div class="grid-item"><label>联系方式</label><span>{{ currentTestingUnit.contactPhone }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>当前状态</label><span><a-tag :color="currentTestingUnit.status === '启用' ? 'green' : 'red'">{{ currentTestingUnit.status }}</a-tag></span></div>
          <div class="grid-item"><label>行业主管单位</label><span>{{ currentTestingUnit.industryUnit }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item full"><label>备注</label><span>{{ currentTestingUnit.remark || '无' }}</span></div>
        </div>
      </div>
    </a-modal>

    <!-- ===== 安全评估单位查看详情弹窗 ===== -->
    <a-modal v-model:open="showAssessmentDetailModal" title="查看安全评估单位" width="800px" :footer="null" class="dark-modal enterprise-detail-modal" v-if="currentAssessmentUnit">
      <div class="enterprise-detail-content">
        <div class="detail-grid">
          <div class="grid-item"><label>单位名称</label><span>{{ currentAssessmentUnit.name }}</span></div>
          <div class="grid-item"><label>统一社会信用代码</label><span>{{ currentAssessmentUnit.creditCode }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item full"><label>单位详细地址</label><span>{{ currentAssessmentUnit.address }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>法定代表人</label><span>{{ currentAssessmentUnit.legalPerson }}</span></div>
          <div class="grid-item"><label>法人联系方式</label><span>{{ currentAssessmentUnit.legalContact }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>单位负责人</label><span>{{ currentAssessmentUnit.unitLeader }}</span></div>
          <div class="grid-item"><label>负责人联系方式</label><span>{{ currentAssessmentUnit.leaderContact }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>日常联系人</label><span>{{ currentAssessmentUnit.dailyContact }}</span></div>
          <div class="grid-item"><label>联系方式</label><span>{{ currentAssessmentUnit.contactPhone }}</span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>校验状态</label><span><a-tag :color="currentAssessmentUnit.verifyStatus === '校验成功' ? 'green' : currentAssessmentUnit.verifyStatus === '校验失败' ? 'red' : currentAssessmentUnit.verifyStatus === '校验中' ? 'blue' : 'default'">{{ currentAssessmentUnit.verifyStatus }}</a-tag></span></div>
          <div class="grid-item"><label>当前状态</label><span><a-tag :color="currentAssessmentUnit.status === '启用' ? 'green' : 'red'">{{ currentAssessmentUnit.status }}</a-tag></span></div>
        </div>
        <div class="detail-grid">
          <div class="grid-item"><label>行业主管单位</label><span>{{ currentAssessmentUnit.industryUnit }}</span></div>
          <div class="grid-item"><label>备注</label><span>{{ currentAssessmentUnit.remark || '无' }}</span></div>
        </div>
      </div>
    </a-modal>

    <!-- ===== 安全隐患排查整治 - 城市桥梁列表弹窗 ===== -->
    <a-modal v-model:open="showMonitorCityBridgeModal" :title="currentMonitorCity + '接入桥梁列表'" width="1000px" :footer="null" class="dark-modal bridge-list-modal">
      <div class="bridge-list-table-wrapper">
        <a-table 
          :columns="monitorBridgeColumns" 
          :data-source="monitorCityBridges" 
          :pagination="{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }"
          :scroll="{ y: 400 }"
          row-key="index"
          size="small"
        />
      </div>
    </a-modal>

    <!-- ===== 项目管理 - 运维道路详情弹窗 ===== -->
    <a-modal v-model:open="showOpsRoadDetail" title="查看详情" width="1200px" :footer="null" class="dark-modal project-detail-modal">
      <div class="project-detail-content">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h4 class="section-title">基本信息</h4>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目名称：</span><span class="field-value">{{ currentProjectDetail?.name }}</span></div>
            <div class="detail-field"><span class="field-label">归属地区：</span><span class="field-value">{{ currentProjectDetail?.region }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目年份：</span><span class="field-value">2024</span></div>
            <div class="detail-field"><span class="field-label">建设单位：</span><span class="field-value">杭州市西湖区城管局</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">建设单位责任人：</span><span class="field-value">张三</span></div>
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138001</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">施工单位：</span><span class="field-value">杭州市政工程有限公司</span></div>
            <div class="detail-field"><span class="field-label">施工单位责任人：</span><span class="field-value">李四</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138002</span></div>
            <div class="detail-field"><span class="field-label">项目状态：</span><span class="field-value">{{ currentProjectDetail?.status }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">计划开工时间：</span><span class="field-value">2024-03-01</span></div>
            <div class="detail-field"><span class="field-label">计划完工时间：</span><span class="field-value">2024-12-31</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">实际开工时间：</span><span class="field-value">2024-03-15</span></div>
            <div class="detail-field"><span class="field-label">实际完工时间：</span><span class="field-value">选填</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">开工相关附件：</span><span class="field-value link">开工报告.pdf</span></div>
            <div class="detail-field"><span class="field-label">完工相关附件：</span><span class="field-value">无附件</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">关联设施：</span><span class="field-value link">文一路</span></div>
          </div>
        </div>

        <!-- 进度信息 -->
        <div class="detail-section">
          <h4 class="section-title">进度信息</h4>
          <div class="progress-table-wrapper">
            <table class="detail-table">
              <thead>
                <tr>
                  <th style="width: 40px;"></th>
                  <th>道路名称</th>
                  <th>需改造长度(m)</th>
                  <th>已改造长度(m)</th>
                  <th>形象进度</th>
                  <th>状态描述</th>
                  <th>计划投资额(万元)</th>
                  <th>累计完成投资(万元)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="expand-cell" @click="progressExpanded = !progressExpanded">
                    <span class="expand-toggle">{{ progressExpanded ? '−' : '+' }}</span>
                  </td>
                  <td>文一路</td>
                  <td>1800</td>
                  <td>1200</td>
                  <td>66.7%</td>
                  <td>施工中</td>
                  <td>5000</td>
                  <td>3500</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 展开的年份明细 -->
          <div v-if="progressExpanded" class="progress-sub-table">
            <div class="progress-table-wrapper">
              <table class="detail-table">
                <thead>
                  <tr>
                    <th>年份</th>
                    <th>需改造长度(m)</th>
                    <th>已改造长度(m)</th>
                    <th>形象进度</th>
                    <th>状态描述</th>
                    <th>计划投资额(万元)</th>
                    <th>累计完成投资(万元)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>2024</td>
                    <td>1800</td>
                    <td>200</td>
                    <td>16.67</td>
                    <td>施工中</td>
                    <td>1000</td>
                    <td>1000</td>
                  </tr>
                  <tr>
                    <td>2025</td>
                    <td>0</td>
                    <td>200</td>
                    <td>16.67</td>
                    <td>施工中</td>
                    <td>1000</td>
                    <td>1000</td>
                  </tr>
                  <tr>
                    <td>2026</td>
                    <td>0</td>
                    <td>800</td>
                    <td>66.66</td>
                    <td>已完工</td>
                    <td>3000</td>
                    <td>3000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- ===== 项目管理 - 运维桥梁详情弹窗 ===== -->
    <a-modal v-model:open="showOpsBridgeDetail" title="查看详情" width="1200px" :footer="null" class="dark-modal project-detail-modal">
      <div class="project-detail-content">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h4 class="section-title">基本信息</h4>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目名称：</span><span class="field-value">{{ currentProjectDetail?.name }}</span></div>
            <div class="detail-field"><span class="field-label">归属地区：</span><span class="field-value">{{ currentProjectDetail?.region }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目年份：</span><span class="field-value">2024</span></div>
            <div class="detail-field"><span class="field-label">建设单位：</span><span class="field-value">杭州市上城区城管局</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">建设单位责任人：</span><span class="field-value">孙七</span></div>
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138005</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">施工单位：</span><span class="field-value">杭州桥梁工程有限公司</span></div>
            <div class="detail-field"><span class="field-label">施工单位责任人：</span><span class="field-value">周八</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138006</span></div>
            <div class="detail-field"><span class="field-label">项目状态：</span><span class="field-value">{{ currentProjectDetail?.status }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">计划开工时间：</span><span class="field-value">2024-05-01</span></div>
            <div class="detail-field"><span class="field-label">计划完工时间：</span><span class="field-value">2025-04-30</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">实际开工时间：</span><span class="field-value">2024-05-15</span></div>
            <div class="detail-field"><span class="field-label">实际完工时间：</span><span class="field-value">选填</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">开工相关附件：</span><span class="field-value link">施工方案.pdf</span></div>
            <div class="detail-field"><span class="field-label">完工相关附件：</span><span class="field-value">无附件</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">关联设施：</span><span class="field-value link">秋石高架桥</span></div>
          </div>
        </div>

        <!-- 进度信息 -->
        <div class="detail-section">
          <h4 class="section-title">进度信息</h4>
          <div class="progress-table-wrapper">
            <table class="detail-table">
              <thead>
                <tr>
                  <th style="width: 40px;"></th>
                  <th>桥梁名称</th>
                  <th>形象进度</th>
                  <th>状态描述</th>
                  <th>计划投资额(万元)</th>
                  <th>累计完成投资(万元)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="expand-cell" @click="progressExpanded = !progressExpanded">
                    <span class="expand-toggle">{{ progressExpanded ? '−' : '+' }}</span>
                  </td>
                  <td>秋石高架桥</td>
                  <td>66.7%</td>
                  <td>施工中</td>
                  <td>5000</td>
                  <td>3500</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 展开的年份明细 -->
          <div v-if="progressExpanded" class="progress-sub-table">
            <div class="progress-table-wrapper">
              <table class="detail-table">
                <thead>
                  <tr>
                    <th>年份</th>
                    <th>形象进度</th>
                    <th>状态描述</th>
                    <th>计划投资额(万元)</th>
                    <th>累计完成投资(万元)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>2024</td>
                    <td>16.67</td>
                    <td>施工中</td>
                    <td>1000</td>
                    <td>1000</td>
                  </tr>
                  <tr>
                    <td>2025</td>
                    <td>16.67</td>
                    <td>施工中</td>
                    <td>1000</td>
                    <td>1000</td>
                  </tr>
                  <tr>
                    <td>2026</td>
                    <td>66.66</td>
                    <td>已完工</td>
                    <td>3000</td>
                    <td>3000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- ===== 项目管理 - 运维隧道详情弹窗 ===== -->
    <a-modal v-model:open="showOpsTunnelDetail" title="查看详情" width="1200px" :footer="null" class="dark-modal project-detail-modal">
      <div class="project-detail-content">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h4 class="section-title">基本信息</h4>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目名称：</span><span class="field-value">{{ currentProjectDetail?.name }}</span></div>
            <div class="detail-field"><span class="field-label">归属地区：</span><span class="field-value">{{ currentProjectDetail?.region }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目年份：</span><span class="field-value">2024</span></div>
            <div class="detail-field"><span class="field-label">建设单位：</span><span class="field-value">杭州市萧山区城管局</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">建设单位责任人：</span><span class="field-value">吴九</span></div>
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138007</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">施工单位：</span><span class="field-value">浙江隧道工程有限公司</span></div>
            <div class="detail-field"><span class="field-label">施工单位责任人：</span><span class="field-value">郑十</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138008</span></div>
            <div class="detail-field"><span class="field-label">项目状态：</span><span class="field-value">{{ currentProjectDetail?.status }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">计划开工时间：</span><span class="field-value">2024-06-01</span></div>
            <div class="detail-field"><span class="field-label">计划完工时间：</span><span class="field-value">2025-05-31</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">实际开工时间：</span><span class="field-value">2024-06-10</span></div>
            <div class="detail-field"><span class="field-label">实际完工时间：</span><span class="field-value">选填</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">开工相关附件：</span><span class="field-value link">安全评估报告.pdf</span></div>
            <div class="detail-field"><span class="field-label">完工相关附件：</span><span class="field-value">无附件</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">关联设施：</span><span class="field-value link">萧山机场隧道</span></div>
          </div>
        </div>

        <!-- 进度信息 -->
        <div class="detail-section">
          <h4 class="section-title">进度信息</h4>
          <div class="progress-table-wrapper">
            <table class="detail-table">
              <thead>
                <tr>
                  <th style="width: 40px;"></th>
                  <th>隧道名称</th>
                  <th>形象进度</th>
                  <th>状态描述</th>
                  <th>计划投资额(万元)</th>
                  <th>累计完成投资(万元)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="expand-cell" @click="progressExpanded = !progressExpanded">
                    <span class="expand-toggle">{{ progressExpanded ? '−' : '+' }}</span>
                  </td>
                  <td>萧山机场隧道</td>
                  <td>66.7%</td>
                  <td>施工中</td>
                  <td>5000</td>
                  <td>3500</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 展开的年份明细 -->
          <div v-if="progressExpanded" class="progress-sub-table">
            <div class="progress-table-wrapper">
              <table class="detail-table">
                <thead>
                  <tr>
                    <th>年份</th>
                    <th>形象进度</th>
                    <th>状态描述</th>
                    <th>计划投资额(万元)</th>
                    <th>累计完成投资(万元)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>2024</td>
                    <td>16.67</td>
                    <td>施工中</td>
                    <td>1000</td>
                    <td>1000</td>
                  </tr>
                  <tr>
                    <td>2025</td>
                    <td>16.67</td>
                    <td>施工中</td>
                    <td>1000</td>
                    <td>1000</td>
                  </tr>
                  <tr>
                    <td>2026</td>
                    <td>66.66</td>
                    <td>已完工</td>
                    <td>3000</td>
                    <td>3000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- ===== 项目管理 - 新建道路详情弹窗 ===== -->
    <a-modal v-model:open="showNewRoadDetail" title="查看详情" width="1200px" :footer="null" class="dark-modal project-detail-modal">
      <div class="project-detail-content">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h4 class="section-title">基本信息</h4>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目名称：</span><span class="field-value">{{ currentProjectDetail?.name }}</span></div>
            <div class="detail-field"><span class="field-label">归属地区：</span><span class="field-value">{{ currentProjectDetail?.region }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目年份：</span><span class="field-value">2024</span></div>
            <div class="detail-field"><span class="field-label">建设单位：</span><span class="field-value">杭州市西湖区城管局</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">建设单位责任人：</span><span class="field-value">张三</span></div>
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138001</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">施工单位：</span><span class="field-value">杭州道路建设有限公司</span></div>
            <div class="detail-field"><span class="field-label">施工单位责任人：</span><span class="field-value">李四</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138002</span></div>
            <div class="detail-field"><span class="field-label">项目状态：</span><span class="field-value">{{ currentProjectDetail?.status }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">计划开工时间：</span><span class="field-value">2024-03-01</span></div>
            <div class="detail-field"><span class="field-label">计划完工时间：</span><span class="field-value">2025-02-28</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">实际开工时间：</span><span class="field-value">2024-03-10</span></div>
            <div class="detail-field"><span class="field-label">实际完工时间：</span><span class="field-value">选填</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">开工相关附件：</span><span class="field-value link">施工许可证.pdf</span></div>
            <div class="detail-field"><span class="field-label">完工相关附件：</span><span class="field-value">无附件</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">关联设施：</span><span class="field-value link">文一路延伸段、钱江新城道路</span></div>
          </div>
        </div>

        <!-- 进度信息 -->
        <div class="detail-section">
          <h4 class="section-title">进度信息</h4>
          <div class="progress-table-wrapper">
            <table class="detail-table">
              <thead>
                <tr>
                  <th style="width: 40px;"></th>
                  <th>道路名称</th>
                  <th>目标建设长度(m)</th>
                  <th>已建设长度(m)</th>
                  <th>形象进度</th>
                  <th>状态描述</th>
                  <th>计划投资额(万元)</th>
                  <th>累计完成投资(万元)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="expand-cell" @click="progressExpanded = !progressExpanded">
                    <span class="expand-toggle">{{ progressExpanded ? '−' : '+' }}</span>
                  </td>
                  <td>文一路</td>
                  <td><input class="editable-input" value="1800" /></td>
                  <td>1200</td>
                  <td><input class="editable-input" value="66.7%" /></td>
                  <td><input class="editable-input" value="施工中" /></td>
                  <td><input class="editable-input" value="5000" /></td>
                  <td>5000</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 展开的年份明细 -->
          <div v-if="progressExpanded" class="progress-sub-table">
            <div class="progress-table-wrapper">
              <table class="detail-table">
                <thead>
                  <tr>
                    <th>年份</th>
                    <th>目标建设长度(m)</th>
                    <th>已建设长度(m)</th>
                    <th>形象进度</th>
                    <th>状态描述</th>
                    <th>计划投资额(万元)</th>
                    <th>累计完成投资(万元)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>2024</td>
                    <td><input class="editable-input" value="1800" /></td>
                    <td><input class="editable-input" value="200" /></td>
                    <td><input class="editable-input" value="16.67" /></td>
                    <td><input class="editable-input" value="施工中" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                  </tr>
                  <tr>
                    <td>2025</td>
                    <td><input class="editable-input" value="0" /></td>
                    <td><input class="editable-input" value="200" /></td>
                    <td><input class="editable-input" value="16.67" /></td>
                    <td><input class="editable-input" value="施工中" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                  </tr>
                  <tr>
                    <td>2026</td>
                    <td><input class="editable-input" value="0" /></td>
                    <td><input class="editable-input" value="800" /></td>
                    <td><input class="editable-input" value="66.66" /></td>
                    <td><input class="editable-input" value="已完工" /></td>
                    <td><input class="editable-input" value="3000" /></td>
                    <td><input class="editable-input" value="3000" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- ===== 项目管理 - 新建桥梁详情弹窗 ===== -->
    <a-modal v-model:open="showNewBridgeDetail" title="查看详情" width="1200px" :footer="null" class="dark-modal project-detail-modal">
      <div class="project-detail-content">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h4 class="section-title">基本信息</h4>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目名称：</span><span class="field-value">{{ currentProjectDetail?.name }}</span></div>
            <div class="detail-field"><span class="field-label">归属地区：</span><span class="field-value">{{ currentProjectDetail?.region }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目年份：</span><span class="field-value">2023</span></div>
            <div class="detail-field"><span class="field-label">建设单位：</span><span class="field-value">杭州市上城区城管局</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">建设单位责任人：</span><span class="field-value">王五</span></div>
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138003</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">施工单位：</span><span class="field-value">浙江桥梁工程有限公司</span></div>
            <div class="detail-field"><span class="field-label">施工单位责任人：</span><span class="field-value">赵六</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138004</span></div>
            <div class="detail-field"><span class="field-label">项目状态：</span><span class="field-value">{{ currentProjectDetail?.status }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">计划开工时间：</span><span class="field-value">2023-01-01</span></div>
            <div class="detail-field"><span class="field-label">计划完工时间：</span><span class="field-value">2024-12-31</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">实际开工时间：</span><span class="field-value">2023-01-15</span></div>
            <div class="detail-field"><span class="field-label">实际完工时间：</span><span class="field-value">2024-11-30</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">开工相关附件：</span><span class="field-value link">开工报告.pdf</span></div>
            <div class="detail-field"><span class="field-label">完工相关附件：</span><span class="field-value link">竣工验收报告.pdf</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">关联设施：</span><span class="field-value link">钱江新城大桥</span></div>
          </div>
        </div>

        <!-- 进度信息 -->
        <div class="detail-section">
          <h4 class="section-title">进度信息</h4>
          <div class="progress-table-wrapper">
            <table class="detail-table">
              <thead>
                <tr>
                  <th style="width: 40px;"></th>
                  <th>桥梁名称</th>
                  <th>形象进度</th>
                  <th>状态描述</th>
                  <th>计划投资额(万元)</th>
                  <th>累计完成投资(万元)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="expand-cell" @click="progressExpanded = !progressExpanded">
                    <span class="expand-toggle">{{ progressExpanded ? '−' : '+' }}</span>
                  </td>
                  <td>钱江新城大桥</td>
                  <td><input class="editable-input" value="如：66.7%" /></td>
                  <td><input class="editable-input" value="请输入状态描述" /></td>
                  <td><input class="editable-input" value="0" /></td>
                  <td><input class="editable-input" value="0" /></td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 展开的年份明细 -->
          <div v-if="progressExpanded" class="progress-sub-table">
            <div class="progress-table-wrapper">
              <table class="detail-table">
                <thead>
                  <tr>
                    <th>年份</th>
                    <th>形象进度</th>
                    <th>状态描述</th>
                    <th>计划投资额(万元)</th>
                    <th>累计完成投资(万元)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>2024</td>
                    <td><input class="editable-input" value="16.67" /></td>
                    <td><input class="editable-input" value="施工中" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                  </tr>
                  <tr>
                    <td>2025</td>
                    <td><input class="editable-input" value="16.67" /></td>
                    <td><input class="editable-input" value="施工中" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                  </tr>
                  <tr>
                    <td>2026</td>
                    <td><input class="editable-input" value="66.66" /></td>
                    <td><input class="editable-input" value="已完工" /></td>
                    <td><input class="editable-input" value="3000" /></td>
                    <td><input class="editable-input" value="3000" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- ===== 项目管理 - 新建隧道详情弹窗 ===== -->
    <a-modal v-model:open="showNewTunnelDetail" title="查看详情" width="1200px" :footer="null" class="dark-modal project-detail-modal">
      <div class="project-detail-content">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h4 class="section-title">基本信息</h4>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目名称：</span><span class="field-value">{{ currentProjectDetail?.name }}</span></div>
            <div class="detail-field"><span class="field-label">归属地区：</span><span class="field-value">{{ currentProjectDetail?.region }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">项目年份：</span><span class="field-value">2024</span></div>
            <div class="detail-field"><span class="field-label">建设单位：</span><span class="field-value">杭州市萧山区城管局</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">建设单位责任人：</span><span class="field-value">孙七</span></div>
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138005</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">施工单位：</span><span class="field-value">浙江隧道工程有限公司</span></div>
            <div class="detail-field"><span class="field-label">施工单位责任人：</span><span class="field-value">周八</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">责任人联系方式：</span><span class="field-value">13800138006</span></div>
            <div class="detail-field"><span class="field-label">项目状态：</span><span class="field-value">{{ currentProjectDetail?.status }}</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">计划开工时间：</span><span class="field-value">2024-06-01</span></div>
            <div class="detail-field"><span class="field-label">计划完工时间：</span><span class="field-value">2026-05-31</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">实际开工时间：</span><span class="field-value">请选择实际开工日期</span></div>
            <div class="detail-field"><span class="field-label">实际完工时间：</span><span class="field-value">选填</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">开工相关附件：</span><span class="field-value link">可行性研究.pdf</span></div>
            <div class="detail-field"><span class="field-label">完工相关附件：</span><span class="field-value">无附件</span></div>
          </div>
          <div class="detail-row">
            <div class="detail-field"><span class="field-label">关联设施：</span><span class="field-value link">萧山新建隧道</span></div>
          </div>
        </div>

        <!-- 进度信息 -->
        <div class="detail-section">
          <h4 class="section-title">进度信息</h4>
          <div class="progress-table-wrapper">
            <table class="detail-table">
              <thead>
                <tr>
                  <th style="width: 40px;"></th>
                  <th>隧道名称</th>
                  <th>形象进度</th>
                  <th>状态描述</th>
                  <th>计划投资额(万元)</th>
                  <th>累计完成投资(万元)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="expand-cell" @click="progressExpanded = !progressExpanded">
                    <span class="expand-toggle">{{ progressExpanded ? '−' : '+' }}</span>
                  </td>
                  <td>萧山新建隧道</td>
                  <td><input class="editable-input" value="如：66.7%" /></td>
                  <td><input class="editable-input" value="请输入状态描述" /></td>
                  <td><input class="editable-input" value="0" /></td>
                  <td><input class="editable-input" value="0" /></td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 展开的年份明细 -->
          <div v-if="progressExpanded" class="progress-sub-table">
            <div class="progress-table-wrapper">
              <table class="detail-table">
                <thead>
                  <tr>
                    <th>年份</th>
                    <th>形象进度</th>
                    <th>状态描述</th>
                    <th>计划投资额(万元)</th>
                    <th>累计完成投资(万元)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>2024</td>
                    <td><input class="editable-input" value="16.67" /></td>
                    <td><input class="editable-input" value="施工中" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                  </tr>
                  <tr>
                    <td>2025</td>
                    <td><input class="editable-input" value="16.67" /></td>
                    <td><input class="editable-input" value="施工中" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                    <td><input class="editable-input" value="1000" /></td>
                  </tr>
                  <tr>
                    <td>2026</td>
                    <td><input class="editable-input" value="66.66" /></td>
                    <td><input class="editable-input" value="已完工" /></td>
                    <td><input class="editable-input" value="3000" /></td>
                    <td><input class="editable-input" value="3000" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 查看监测报警详情弹窗 -->
    <a-modal v-model:open="summaryIotAlertDetailVisible" title="查看监测报警" width="700px" :footer="null">
      <a-descriptions :column="2" bordered size="small" style="margin-top: 12px">
        <a-descriptions-item label="市区县">{{ summaryCurrentIotAlert?.district }}</a-descriptions-item>
        <a-descriptions-item label="设施名称">{{ summaryCurrentIotAlert?.facilityName }}</a-descriptions-item>
        <a-descriptions-item label="设备名称">{{ summaryCurrentIotAlert?.deviceName }}</a-descriptions-item>
        <a-descriptions-item label="监测项">{{ summaryCurrentIotAlert?.monitorItem }}</a-descriptions-item>
        <a-descriptions-item label="测点编号">{{ summaryCurrentIotAlert?.pointCode }}</a-descriptions-item>
        <a-descriptions-item label="报警内容">{{ summaryCurrentIotAlert?.alertContent }}</a-descriptions-item>
        <a-descriptions-item label="点位名称" :span="2">{{ summaryCurrentIotAlert?.pointName }}</a-descriptions-item>
        <a-descriptions-item label="报警开始时间">{{ summaryCurrentIotAlert?.alertStartTime }}</a-descriptions-item>
        <a-descriptions-item label="报警结束时间">{{ summaryCurrentIotAlert?.alertEndTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="报警值">{{ summaryCurrentIotAlert?.alertValue }}</a-descriptions-item>
        <a-descriptions-item label="报警等级">
          <a-tag :color="summaryCurrentIotAlert?.alertLevel === 1 ? 'red' : summaryCurrentIotAlert?.alertLevel === 2 ? 'orange' : 'blue'">
            {{ summaryCurrentIotAlert?.alertLevelText }}报警
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置状态">
          <a-tag :color="summaryCurrentIotAlert?.status === '已处置' ? 'green' : 'orange'">
            {{ summaryCurrentIotAlert?.status }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置内容">{{ summaryCurrentIotAlert?.handleContent || '-' }}</a-descriptions-item>
        <a-descriptions-item label="处置完成时间">{{ summaryCurrentIotAlert?.disposalTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="处置人">{{ summaryCurrentIotAlert?.handler || '-' }}</a-descriptions-item>
      </a-descriptions>
      <div style="text-align: right; margin-top: 16px">
        <a-button @click="summaryIotAlertDetailVisible = false">关闭</a-button>
      </div>
    </a-modal>

    <!-- 查看称重监测详情弹窗 -->
    <a-modal v-model:open="summaryWeighDetailVisible" title="查看称重监测详情" width="700px" :footer="null">
      <a-descriptions :column="2" bordered size="small" style="margin-top: 12px">
        <a-descriptions-item label="车牌号">{{ summaryWeighDetailRecord.plateNo }}</a-descriptions-item>
        <a-descriptions-item label="车辆颜色">{{ summaryWeighDetailRecord.vehicleColor || '-' }}</a-descriptions-item>
        <a-descriptions-item label="车辆所有人">{{ summaryWeighDetailRecord.owner || '-' }}</a-descriptions-item>
        <a-descriptions-item label="联系人">{{ summaryWeighDetailRecord.contact || '-' }}</a-descriptions-item>
        <a-descriptions-item label="车型">{{ summaryWeighDetailRecord.vehicleType || '-' }}</a-descriptions-item>
        <a-descriptions-item label="车轴数">{{ summaryWeighDetailRecord.axleCount || '-' }}</a-descriptions-item>
        <a-descriptions-item label="线路站点">{{ summaryWeighDetailRecord.station }}</a-descriptions-item>
        <a-descriptions-item label="过车时间">{{ summaryWeighDetailRecord.passTime }}</a-descriptions-item>
        <a-descriptions-item label="总重（吨）">{{ summaryWeighDetailRecord.totalWeight }}</a-descriptions-item>
        <a-descriptions-item label="超重量（吨）">{{ summaryWeighDetailRecord.overWeight }}</a-descriptions-item>
        <a-descriptions-item label="超重率（%）">{{ summaryWeighDetailRecord.overRate }}</a-descriptions-item>
        <a-descriptions-item label="速度（km/h）">{{ summaryWeighDetailRecord.speed }}</a-descriptions-item>
        <a-descriptions-item label="长（MM）">{{ summaryWeighDetailRecord.length || '-' }}</a-descriptions-item>
        <a-descriptions-item label="宽（MM）">{{ summaryWeighDetailRecord.width || '-' }}</a-descriptions-item>
        <a-descriptions-item label="高（MM）">{{ summaryWeighDetailRecord.height || '-' }}</a-descriptions-item>
        <a-descriptions-item label="联系地址">{{ summaryWeighDetailRecord.address || '-' }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="summaryWeighDetailRecord.status === '超重' ? 'red' : 'green'">{{ summaryWeighDetailRecord.status }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置状态">
          <a-tag :color="summaryWeighDetailRecord.disposalStatus === '已处置' ? 'green' : summaryWeighDetailRecord.disposalStatus === '待处置' ? 'orange' : 'default'">
            {{ summaryWeighDetailRecord.disposalStatus }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置内容">{{ summaryWeighDetailRecord.disposalContent }}</a-descriptions-item>
        <a-descriptions-item label="处置完成时间">{{ summaryWeighDetailRecord.disposalTime }}</a-descriptions-item>
        <a-descriptions-item label="处置人">{{ summaryWeighDetailRecord.disposalHandler }}</a-descriptions-item>
      </a-descriptions>
      <div style="text-align: right; margin-top: 16px">
        <a-button @click="summaryWeighDetailVisible = false">关闭</a-button>
      </div>
    </a-modal>

    <!-- 查看桥梁防撞监测报警详情弹窗 -->
    <a-modal v-model:open="summaryCollisionDetailVisible" title="查看桥梁防撞监测报警详情" width="700px" :footer="null">
      <a-descriptions :column="2" bordered size="small" style="margin-top: 12px">
        <a-descriptions-item label="归属地区">{{ summaryCollisionDetailRecord.region }}</a-descriptions-item>
        <a-descriptions-item label="设施名称">{{ summaryCollisionDetailRecord.facilityName }}</a-descriptions-item>
        <a-descriptions-item label="船号">{{ summaryCollisionDetailRecord.shipNo }}</a-descriptions-item>
        <a-descriptions-item label="船舶名称">{{ summaryCollisionDetailRecord.shipName }}</a-descriptions-item>
        <a-descriptions-item label="通航时间">{{ summaryCollisionDetailRecord.passTime }}</a-descriptions-item>
        <a-descriptions-item label="触发位置">{{ summaryCollisionDetailRecord.triggerPos }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="summaryCollisionDetailRecord.status === '超高' ? 'orange' : summaryCollisionDetailRecord.status === '偏航' ? 'gold' : 'default'">
            {{ summaryCollisionDetailRecord.status }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置状态">
          <a-tag :color="summaryCollisionDetailRecord.disposalStatus === '已处置' ? 'green' : summaryCollisionDetailRecord.disposalStatus === '待处置' ? 'orange' : 'default'">
            {{ summaryCollisionDetailRecord.disposalStatus }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处置内容">{{ summaryCollisionDetailRecord.disposalContent }}</a-descriptions-item>
        <a-descriptions-item label="处置完成时间">{{ summaryCollisionDetailRecord.doneTime }}</a-descriptions-item>
        <a-descriptions-item label="处置人">{{ summaryCollisionDetailRecord.handler }}</a-descriptions-item>
      </a-descriptions>
      <div style="text-align: right; margin-top: 16px">
        <a-button @click="summaryCollisionDetailVisible = false">关闭</a-button>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef, reactive, computed, watch, nextTick, onMounted, onUnmounted, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Modal as AModal, Table as ATable } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import * as echarts from 'echarts'

// 高德地图全局类型声明
declare global {
  interface Window {
    AMap: any
    AMapLoader: any
  }
}

const router = useRouter()
const route = useRoute()

const statsChartRef = ref<HTMLElement | null>(null)
const bridgeStatsChartRef = ref<HTMLElement | null>(null)
const tunnelStatsChartRef = ref<HTMLElement | null>(null)
const riskChartRef = ref<HTMLElement | null>(null)
let statsChart: echarts.ECharts | null = null
let bridgeStatsChart: echarts.ECharts | null = null
let tunnelStatsChart: echarts.ECharts | null = null
let riskChart: echarts.ECharts | null = null

// 监测模块图表引用
const onlineRingRef = ref<HTMLElement | null>(null)
const accessRingRef = ref<HTMLElement | null>(null)
const deviceSubChartRef = ref<HTMLElement | null>(null)
const bridgeDrillChartRef = ref<HTMLElement | null>(null)
let onlineRingChart: echarts.ECharts | null = null
let accessRingChart: echarts.ECharts | null = null
let deviceSubChart: echarts.ECharts | null = null
let bridgeDrillChart: echarts.ECharts | null = null
const bridgeDeviceDrillDown = ref(false)

// 任务清单图表引用
const hazardRateRef = ref<HTMLElement | null>(null)
const inspectRateRef = ref<HTMLElement | null>(null)
const assessRateRef = ref<HTMLElement | null>(null)
const inspectBarRef = ref<HTMLElement | null>(null)
let hazardRateChart: echarts.ECharts | null = null
let inspectRateChart: echarts.ECharts | null = null
let assessRateChart: echarts.ECharts | null = null
let inspectBarChart: echarts.ECharts | null = null

// 安全隐患排查整治页面 - 检测等级分布图表
const inspectionLevelChartRef = ref<HTMLElement | null>(null)
let inspectionLevelChart: echarts.ECharts | null = null

const activeLayer = ref<'road' | 'bridge' | 'tunnel'>('road')
const subLayer = ref<'type' | 'eval'>('type')
const bridgeRingTab = ref<'scale' | 'maintenance' | 'structure'>('scale')  // 桥梁圆环图页签
const cockpitTab = ref<'summary' | 'trend' | 'overview' | 'facility' | 'industry' | 'monitor' | 'project' | 'emergency'>('summary')  // 默认显示总览页面
const overviewActive = computed(() => cockpitTab.value === 'overview' || cockpitTab.value === 'facility' || cockpitTab.value === 'industry')  // 设施情况、行业概况或行业情况
const trendActiveModule = ref<'industry' | 'hazard' | 'project' | null>(null)  // 总体态势页模块高亮
const hazardTab = ref<'桥梁' | '道路' | '隧道'>('桥梁')  // 安全隐患排查整治页签
const projectTab = ref<'桥梁' | '道路' | '隧道'>('桥梁')  // 项目管理页签
// 总览页面页签变量已移除（安全动态/安全评估/设施检测/项目管理不再使用页签）
const summaryAlertTab = ref<'structure' | 'weigh' | 'collision' | 'inspection'>('structure')  // 总览地图下方预警列表页签
const ops2SubTab = ref('日常巡检')
const ops2SubTabs = ['日常巡检', '安全评估', '定期检测']

// 应急处置子页签（桥梁、道路、隧道）
const emergencySubTabs = ['桥梁', '道路', '隧道']

// 设施概况卡片选中状态
const activeFacilityCard = ref<'road' | 'bridge' | 'tunnel' | null>('road')

// 地图上方指标数据（总体态势）
const totalRoadMileage = computed(() => '1,256.8')
const totalBridgeCount = computed(() => '3,908')
const totalTunnelCount = computed(() => '436')
const totalEnterpriseCount = computed(() => '286')
const totalPersonnelCount = computed(() => '12,580')

// 企业概况数据
const enterpriseOverview = {
  maintenanceUnits: 128,
  maintenanceStaff: 3650,
  maintenanceTodayInspectionStaff: 86,  // 今日巡检人员数
  maintenanceVerifiedUnits: 112,  // 四库一平台已校验单位数
  maintenanceVerifiedStaff: 3200,  // 四库一平台已校验人数
  testingUnits: 45,
  testingStaff: 860,
  testingVerifiedUnits: 38,  // 四库一平台已校验单位数
  testingVerifiedStaff: 720,  // 四库一平台已校验人数
  testingQualificationCount: 35,  // 建设工程质量检验检测资质企业数
  testingSeniorTitleCount: 120,  // 高级职称人员数
  testingIntermediateTitleCount: 280,  // 中级职称人员数
  assessmentUnits: 32,
  assessmentStaff: 520,
  assessmentVerifiedUnits: 28,  // 四库一平台已校验单位数
  assessmentVerifiedStaff: 456,  // 四库一平台已校验人员数
  assessmentTodayAssessmentStaff: 15,  // 今日评估人员数
  roadBridgeTunnelDesignQualification: 18,  // 拥有市政行业（道路工程/桥梁工程/城市隧道工程）专业设计资质企业数
  roadEngineeringDesignQualification: 6,  // 拥有市政行业（道路工程）专业设计资质企业数
  bridgeEngineeringDesignQualification: 7,  // 拥有市政行业（桥梁工程）专业设计资质企业数
  tunnelEngineeringDesignQualification: 5,  // 拥有市政行业（城市隧道工程）专业设计资质企业数
  municipalDesignQualification: 25,  // 拥有市政行业设计资质企业数
  comprehensiveEngineeringDesignQualification: 8,  // 拥有工程设计综合资质企业数
  civilEngineerCount: 156,  // 注册土木工程师（道路工程或岩土工程）人员数
  structuralEngineerCount: 89,  // 注册结构工程师执业资格证书人员数
  seniorTitleCount: 234,  // 桥隧类专业高级职称人员数
  intermediateTitleCount: 412,  // 桥隧类专业中级职称人员数
}

// 行业情况页 - 主管单位 & 公安交警数据
const industryData = {
  supervisor: {
    totalUnits: 56,   // 主管单位 - 单位总数
    totalStaff: 1280, // 主管单位 - 单位总人数
  },
  traffic: {
    orgCount: 42,     // 公安交警 - 组织总数
    totalStaff: 860,  // 公安交警 - 总人数
  },
}

// 行业情况页当前选中的模块（默认主管单位）
const activeIndustryModule = ref<'supervisor' | 'traffic'>('supervisor')

// 行业情况页当前显示的指标类型（unitCount: 单位数量, staffCount: 人员数量）
const industryIndicatorType = ref<'unitCount' | 'staffCount'>('staffCount')

// 当前地图选中的城市（用于双击打开列表弹窗）
const currentCityForMap = ref('')

// 切换行业情况模块选中状态（同时清除企业模块高亮）
// module: 'supervisor' | 'traffic'
// indicatorType: 'unitCount' | 'staffCount' - 控制地图显示单位数量还是人员数量
function toggleIndustryModule(module: 'supervisor' | 'traffic', indicatorType?: 'unitCount' | 'staffCount') {
  activeEnterpriseCard.value = null  // 清除企业模块高亮
  
  // 如果传入了indicatorType，更新指标类型
  if (indicatorType) {
    industryIndicatorType.value = indicatorType
  }
  
  // 再次点击同一个模块则取消选中
  if (activeIndustryModule.value === module) {
    activeIndustryModule.value = null as any
  } else {
    activeIndustryModule.value = module
  }
}

// 主管单位人员列表弹窗状态
const showSupervisorStaffModal = ref(false)
const currentCityForSupervisorStaff = ref('')
const supervisorStaffList = ref<any[]>([])

// 主管单位列表弹窗状态
const showSupervisorListModal = ref(false)
const currentCityForSupervisor = ref('')
const supervisorList = ref<any[]>([])

// 公安交警列表弹窗状态
const showTrafficListModal = ref(false)
const currentCityForTraffic = ref('')
const trafficList = ref<any[]>([])

// 公安交警人员列表弹窗状态
const showTrafficStaffModal = ref(false)
const currentCityForTrafficStaff = ref('')
const trafficStaffList = ref<any[]>([])

// 当前选中的企业模块
const activeEnterpriseCard = ref<'maintenance' | 'testing' | 'assessment' | null>(null)

// 企业模块当前显示的指标类型（unitCount: 单位数量, staffCount: 人员数量）
const enterpriseIndicatorType = ref<'unitCount' | 'staffCount'>('staffCount')

// 切换企业模块选中状态（同时清除行业模块高亮和设施卡片）
// card: 'maintenance' | 'testing' | 'assessment'
// indicatorType: 'unitCount' | 'staffCount' - 控制地图显示单位数量还是人员数量
function toggleEnterpriseCard(card: 'maintenance' | 'testing' | 'assessment', indicatorType?: 'unitCount' | 'staffCount') {
  activeFacilityCard.value = null  // 先清除设施卡片
  activeIndustryModule.value = null as any  // 清除行业模块高亮
  
  // 如果传入了indicatorType，更新指标类型
  if (indicatorType) {
    enterpriseIndicatorType.value = indicatorType
  }
  
  // 再次点击同一个模块则取消选中
  if (activeEnterpriseCard.value === card) {
    activeEnterpriseCard.value = null
  } else {
    activeEnterpriseCard.value = card  // 设置企业模块
  }
}

// 打开主管单位人员列表弹窗
function openSupervisorStaffList(cityName: string) {
  currentCityForSupervisorStaff.value = cityName
  // 根据城市筛选人员数据
  const cityKey = cityName.replace('市', '')
  supervisorStaffList.value = generateMockSupervisorStaff(cityKey)
  showSupervisorStaffModal.value = true
}

// 打开主管单位列表弹窗
function openSupervisorList(cityName: string) {
  currentCityForSupervisor.value = cityName
  // 根据城市筛选主管单位数据
  const cityKey = cityName.replace('市', '')
  supervisorList.value = generateMockSupervisorUnits(cityKey)
  showSupervisorListModal.value = true
}

// 打开公安交警列表弹窗
function openTrafficList(cityName: string) {
  currentCityForTraffic.value = cityName
  // 根据城市筛选公安交警数据
  const cityKey = cityName.replace('市', '')
  trafficList.value = generateMockTrafficOrgs(cityKey)
  showTrafficListModal.value = true
}

// 打开公安交警人员列表弹窗
function openTrafficStaffList(cityName: string) {
  currentCityForTrafficStaff.value = cityName
  // 根据城市筛选公安交警人员数据
  const cityKey = cityName.replace('市', '')
  trafficStaffList.value = generateMockTrafficStaff(cityKey)
  showTrafficStaffModal.value = true
}

// 打开企业单位列表弹窗
function openMaintenanceList(cityName: string) {
  currentCityForEnterprise.value = cityName
  filteredMaintenanceList.value = maintenanceUnitList.filter(u => u.region.includes(cityName.replace('市', '')))
  showMaintenanceListModal.value = true
}

function openTestingList(cityName: string) {
  currentCityForEnterprise.value = cityName
  filteredTestingList.value = testingUnitList.filter(u => u.region.includes(cityName.replace('市', '')))
  showTestingListModal.value = true
}

function openAssessmentList(cityName: string) {
  currentCityForEnterprise.value = cityName
  filteredAssessmentList.value = assessmentUnitList.filter(u => u.region.includes(cityName.replace('市', '')))
  showAssessmentListModal.value = true
}

// 打开企业模块从业人员列表弹窗
function openMaintenanceStaffList(cityName: string) {
  currentCityForMaintenanceStaff.value = cityName
  const cityKey = cityName.replace('市', '')
  maintenanceStaffList.value = generateMockMaintenanceStaff(cityKey)
  showMaintenanceStaffModal.value = true
}

function openTestingStaffList(cityName: string) {
  currentCityForTestingStaff.value = cityName
  const cityKey = cityName.replace('市', '')
  testingStaffList.value = generateMockTestingStaff(cityKey).map((item, index) => ({
    ...item,
    titleStatus: index % 3 === 1 ? '已过期' : '未过期',
  }))
  showTestingStaffModal.value = true
}

function openAssessmentStaffList(cityName: string) {
  currentCityForAssessmentStaff.value = cityName
  const cityKey = cityName.replace('市', '')
  assessmentStaffList.value = generateMockAssessmentStaff(cityKey).map((item, index) => ({
    ...item,
    titleStatus: index % 3 === 1 ? '已过期' : '未过期',
  }))
  showAssessmentStaffModal.value = true
}

// 查看企业详情
function viewMaintenanceDetail(unit: any) {
  currentMaintenanceUnit.value = unit
  showMaintenanceListModal.value = false
  showMaintenanceDetailModal.value = true
}

function viewTestingDetail(unit: any) {
  currentTestingUnit.value = unit
  showTestingListModal.value = false
  showTestingDetailModal.value = true
}

function viewAssessmentDetail(unit: any) {
  currentAssessmentUnit.value = unit
  showAssessmentListModal.value = false
  showAssessmentDetailModal.value = true
}

// 生成主管单位人员mock数据
function generateMockSupervisorStaff(cityKey: string): any[] {
  const staffData: Record<string, any[]> = {
    '杭州': [
      { region: '杭州市', organization: '浙江省-地（市）-杭州市-县（市、区）-萧山区-政府机构-萧山区综合行政执法局-杭州市萧山区市政绿化养护保障中心-中心领导', department: '住房城乡建设部门', name: '倪宏伟', phone: '13800138001' },
      { region: '杭州市', organization: '浙江省-地（市）-杭州市-县（市、区）-萧山区-政府机构-萧山区综合行政执法局-杭州市萧山区市政绿化养护保障中心-中心领导', department: '住房城乡建设部门', name: '屠雯婷', phone: '13800138002' },
      { region: '杭州市', organization: '浙江省-地（市）-杭州市-县（市、区）-萧山区-政府机构-萧山区综合行政执法局-杭州市萧山区市政绿化养护保障中心-市政科', department: '住房城乡建设部门', name: '张朝暾', phone: '13800138003' },
      { region: '杭州市', organization: '浙江省-省政府机构-省建设厅-下属单位-浙江省城乡规划设计研究院-城建规划设计分院', department: '住房城乡建设部门', name: '张敏婕', phone: '' },
      { region: '杭州市', organization: '浙江省-地（市）-杭州市-政府机构-杭州市综合行政执法局（杭州市城市管理局）-下属单位-杭州市市政设施管理中心-中心领导', department: '住房城乡建设部门', name: '万罗为', phone: '' },
    ],
    '宁波': [
      { region: '宁波市', organization: '浙江省-地（市）-宁波市-政府机构-宁波市住建局-下属单位-宁波市市政设施中心（宁波市公用事业指导中心）-信息管理科', department: '住房城乡建设部门', name: '郑吉', phone: '' },
      { region: '宁波市', organization: '浙江省-地（市）-宁波市-政府机构-宁波市住建局-下属单位-宁波市市政设施中心（宁波市公用事业指导中心）-道隧管理科', department: '住房城乡建设部门', name: '俞斯达', phone: '13506885451' },
    ],
    '嘉兴': [
      { region: '嘉兴市海盐县', organization: '浙江省-地（市）-嘉兴市-县（市、区）-海盐县-乡镇（街道）-海盐县武原街道-武原环卫所', department: '住房城乡建设部门', name: '邹会初', phone: '' },
      { region: '嘉兴市', organization: '浙江省-地（市）-嘉兴市-企业单位-嘉兴市嘉通集团-浙江长三角城建有限公司-长三工', department: '住房城乡建设部门', name: '吴晓芳', phone: '' },
    ],
    '绍兴': [
      { region: '绍兴市诸暨市', organization: '浙江省-地（市）-绍兴市-县（市、区）-诸暨市-政府机构-诸暨市建设局-诸暨市市政管理中心', department: '住房城乡建设部门', name: '方迪斌', phone: '' },
    ],
    '温州': [
      { region: '温州市', organization: '浙江省-地（市）-温州市-政府机构-温州市住建局-下属单位-温州市市政管理中心-工程管理科', department: '住房城乡建设部门', name: '陈建国', phone: '13900139001' },
      { region: '温州市', organization: '浙江省-地（市）-温州市-政府机构-温州市住建局-下属单位-温州市市政管理中心-安全管理科', department: '住房城乡建设部门', name: '李伟明', phone: '13900139002' },
    ],
    '湖州': [
      { region: '湖州市', organization: '浙江省-地（市）-湖州市-政府机构-湖州市住建局-下属单位-湖州市市政设施管理中心-综合科', department: '住房城乡建设部门', name: '王建华', phone: '13700137001' },
    ],
    '金华': [
      { region: '金华市', organization: '浙江省-地（市）-金华市-政府机构-金华市住建局-下属单位-金华市市政设施管理中心-工程科', department: '住房城乡建设部门', name: '赵志强', phone: '13600136001' },
    ],
    '衢州': [
      { region: '衢州市', organization: '浙江省-地（市）-衢州市-政府机构-衢州市住建局-下属单位-衢州市市政设施管理中心-技术科', department: '住房城乡建设部门', name: '孙立军', phone: '13500135001' },
    ],
    '台州': [
      { region: '台州市', organization: '浙江省-地（市）-台州市-政府机构-台州市住建局-下属单位-台州市市政设施管理中心-管理科', department: '住房城乡建设部门', name: '周文杰', phone: '13400134001' },
    ],
    '丽水': [
      { region: '丽水市', organization: '浙江省-地（市）-丽水市-政府机构-丽水市住建局-下属单位-丽水市市政设施管理中心-综合科', department: '住房城乡建设部门', name: '吴晓东', phone: '13300133001' },
    ],
    '舟山': [
      { region: '舟山市', organization: '浙江省-地（市）-舟山市-政府机构-舟山市住建局-下属单位-舟山市市政设施管理中心-技术科', department: '住房城乡建设部门', name: '郑海洋', phone: '13200132001' },
    ],
  }
  return staffData[cityKey] || []
}

// 生成主管单位列表mock数据
function generateMockSupervisorUnits(cityKey: string): any[] {
  const unitData: Record<string, any[]> = {
    '杭州': [
      { region: '杭州市', name: '杭州市市政设施管理中心', address: '杭州市拱墅区XX路XX号', legalPerson: '张三', contact: '13800138001', status: '启用' },
      { region: '杭州市', name: '杭州市萧山区市政绿化养护保障中心', address: '杭州市萧山区XX路XX号', legalPerson: '李四', contact: '13800138002', status: '启用' },
      { region: '杭州市', name: '浙江省城乡规划设计研究院', address: '杭州市西湖区XX路XX号', legalPerson: '王五', contact: '13800138003', status: '启用' },
    ],
    '宁波': [
      { region: '宁波市', name: '宁波市市政设施中心', address: '宁波市鄞州区XX路XX号', legalPerson: '赵六', contact: '13800138004', status: '启用' },
    ],
    '温州': [
      { region: '温州市', name: '温州市市政管理中心', address: '温州市鹿城区XX路XX号', legalPerson: '钱七', contact: '13800138005', status: '启用' },
    ],
    '嘉兴': [
      { region: '嘉兴市', name: '嘉兴市市政设施管理中心', address: '嘉兴市南湖区XX路XX号', legalPerson: '孙八', contact: '13800138006', status: '启用' },
    ],
    '湖州': [
      { region: '湖州市', name: '湖州市市政设施管理中心', address: '湖州市吴兴区XX路XX号', legalPerson: '周九', contact: '13800138007', status: '启用' },
    ],
    '绍兴': [
      { region: '绍兴市', name: '绍兴市市政管理中心', address: '绍兴市越城区XX路XX号', legalPerson: '吴十', contact: '13800138008', status: '启用' },
    ],
    '金华': [
      { region: '金华市', name: '金华市市政设施管理中心', address: '金华市婺城区XX路XX号', legalPerson: '郑十一', contact: '13800138009', status: '启用' },
    ],
    '衢州': [
      { region: '衢州市', name: '衢州市市政设施管理中心', address: '衢州市柯城区XX路XX号', legalPerson: '冯十二', contact: '13800138010', status: '启用' },
    ],
    '台州': [
      { region: '台州市', name: '台州市市政设施管理中心', address: '台州市椒江区XX路XX号', legalPerson: '陈十三', contact: '13800138011', status: '启用' },
    ],
    '丽水': [
      { region: '丽水市', name: '丽水市市政设施管理中心', address: '丽水市莲都区XX路XX号', legalPerson: '褚十四', contact: '13800138012', status: '启用' },
    ],
    '舟山': [
      { region: '舟山市', name: '舟山市市政设施管理中心', address: '舟山市定海区XX路XX号', legalPerson: '卫十五', contact: '13800138013', status: '启用' },
    ],
  }
  return unitData[cityKey] || []
}

// 生成公安交警组织列表mock数据
function generateMockTrafficOrgs(cityKey: string): any[] {
  const orgData: Record<string, any[]> = {
    '杭州': [
      { region: '杭州市', name: '杭州市公安局交通警察支队', address: '杭州市上城区XX路XX号', leader: '张警官', contact: '13900139001', status: '启用' },
      { region: '杭州市', name: '杭州市公安局交通警察支队拱墅大队', address: '杭州市拱墅区XX路XX号', leader: '李警官', contact: '13900139002', status: '启用' },
    ],
    '宁波': [
      { region: '宁波市', name: '宁波市公安局交通警察局', address: '宁波市鄞州区XX路XX号', leader: '王警官', contact: '13900139003', status: '启用' },
    ],
    '温州': [
      { region: '温州市', name: '温州市公安局交通警察支队', address: '温州市鹿城区XX路XX号', leader: '赵警官', contact: '13900139004', status: '启用' },
    ],
    '嘉兴': [
      { region: '嘉兴市', name: '嘉兴市公安局交通警察支队', address: '嘉兴市南湖区XX路XX号', leader: '钱警官', contact: '13900139005', status: '启用' },
    ],
    '湖州': [
      { region: '湖州市', name: '湖州市公安局交通警察支队', address: '湖州市吴兴区XX路XX号', leader: '孙警官', contact: '13900139006', status: '启用' },
    ],
    '绍兴': [
      { region: '绍兴市', name: '绍兴市公安局交通警察支队', address: '绍兴市越城区XX路XX号', leader: '周警官', contact: '13900139007', status: '启用' },
    ],
    '金华': [
      { region: '金华市', name: '金华市公安局交通警察支队', address: '金华市婺城区XX路XX号', leader: '吴警官', contact: '13900139008', status: '启用' },
    ],
    '衢州': [
      { region: '衢州市', name: '衢州市公安局交通警察支队', address: '衢州市柯城区XX路XX号', leader: '郑警官', contact: '13900139009', status: '启用' },
    ],
    '台州': [
      { region: '台州市', name: '台州市公安局交通警察支队', address: '台州市椒江区XX路XX号', leader: '冯警官', contact: '13900139010', status: '启用' },
    ],
    '丽水': [
      { region: '丽水市', name: '丽水市公安局交通警察支队', address: '丽水市莲都区XX路XX号', leader: '陈警官', contact: '13900139011', status: '启用' },
    ],
    '舟山': [
      { region: '舟山市', name: '舟山市公安局交通警察支队', address: '舟山市定海区XX路XX号', leader: '褚警官', contact: '13900139012', status: '启用' },
    ],
  }
  return orgData[cityKey] || []
}

// 生成公安交警人员列表mock数据
function generateMockTrafficStaff(cityKey: string): any[] {
  const staffData: Record<string, any[]> = {
    '杭州': [
      { region: '杭州市', organization: '浙江省-地（市）-杭州市-政府机构-杭州市公安局交通警察支队-秩序大队', department: '浙江省-地（市）-杭州市-政府机构-杭州市公安局交通警察支队-秩序大队', name: '郑朴幸', phone: '13957734139' },
      { region: '杭州市', organization: '浙江省-地（市）-杭州市-政府机构-杭州市公安局交通警察支队-直属一大队', department: '浙江省-地（市）-杭州市-政府机构-杭州市公安局交通警察支队-直属一大队', name: '林新杨', phone: '15990768535' },
      { region: '杭州市', organization: '浙江省-地（市）-杭州市-政府机构-杭州市公安局交通警察支队-直属二大队', department: '浙江省-地（市）-杭州市-政府机构-杭州市公安局交通警察支队-直属二大队', name: '郭安达', phone: '13587651281' },
    ],
    '宁波': [
      { region: '宁波市', organization: '浙江省-地（市）-宁波市-政府机构-宁波市公安局交通警察局-直属一大队', department: '浙江省-地（市）-宁波市-政府机构-宁波市公安局交通警察局-直属一大队', name: '陈宏伟', phone: '13968888956' },
      { region: '宁波市', organization: '浙江省-地（市）-宁波市-政府机构-宁波市公安局交通警察局-直属二大队', department: '浙江省-地（市）-宁波市-政府机构-宁波市公安局交通警察局-直属二大队', name: '林彬', phone: '13857713892' },
    ],
    '温州': [
      { region: '温州市', organization: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局秩序大队', department: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局秩序大队', name: '郑朴幸', phone: '13957734139' },
      { region: '温州市', organization: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局直属一大队', department: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局直属一大队', name: '郭安达', phone: '13587651281' },
      { region: '温州市', organization: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局直属二大队', department: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局直属二大队', name: '陈宏伟', phone: '13968888956' },
      { region: '温州市', organization: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局直属三大队', department: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局直属三大队', name: '林彬', phone: '13857713892' },
      { region: '温州市', organization: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局直属四大队', department: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局直属四大队', name: '李杨杨', phone: '15825611615' },
      { region: '温州市', organization: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局直属五大队', department: '浙江省-地（市）-温州市-政府机构-温州市公安局交通管理局直属五大队', name: '马豪杰', phone: '15958701177' },
      { region: '温州市', organization: '浙江省-地（市）-温州市-县（市、区）-瓯海区-洞头区公安分局交警大队', department: '浙江省-地（市）-温州市-县（市、区）-瓯海区-洞头区公安分局交警大队', name: '易杰', phone: '15858833175' },
      { region: '温州市', organization: '浙江省-地（市）-温州市-县（市、区）-洞头区-洞头区公安分局交警大队', department: '浙江省-地（市）-温州市-县（市、区）-洞头区-洞头区公安分局交警大队', name: '蔡文忠', phone: '13868339057' },
      { region: '温州市', organization: '浙江省-地（市）-温州市-县（市、区）-洞头区-洞头区公安分局交警大队', department: '浙江省-地（市）-温州市-县（市、区）-洞头区-洞头区公安分局交警大队', name: '张翔', phone: '18757730200' },
    ],
    '嘉兴': [
      { region: '嘉兴市', organization: '浙江省-地（市）-嘉兴市-政府机构-嘉兴市公安局交通警察支队-直属大队', department: '浙江省-地（市）-嘉兴市-政府机构-嘉兴市公安局交通警察支队-直属大队', name: '王建国', phone: '13700137001' },
    ],
    '湖州': [
      { region: '湖州市', organization: '浙江省-地（市）-湖州市-政府机构-湖州市公安局交通警察支队-直属大队', department: '浙江省-地（市）-湖州市-政府机构-湖州市公安局交通警察支队-直属大队', name: '赵志强', phone: '13600136001' },
    ],
    '绍兴': [
      { region: '绍兴市', organization: '浙江省-地（市）-绍兴市-政府机构-绍兴市公安局交通警察支队-直属大队', department: '浙江省-地（市）-绍兴市-政府机构-绍兴市公安局交通警察支队-直属大队', name: '孙立军', phone: '13500135001' },
    ],
    '金华': [
      { region: '金华市', organization: '浙江省-地（市）-金华市-政府机构-金华市公安局交通警察支队-直属大队', department: '浙江省-地（市）-金华市-政府机构-金华市公安局交通警察支队-直属大队', name: '吴晓东', phone: '13300133001' },
    ],
    '衢州': [
      { region: '衢州市', organization: '浙江省-地（市）-衢州市-政府机构-衢州市公安局交通警察支队-直属大队', department: '浙江省-地（市）-衢州市-政府机构-衢州市公安局交通警察支队-直属大队', name: '郑海洋', phone: '13200132001' },
    ],
    '台州': [
      { region: '台州市', organization: '浙江省-地（市）-台州市-政府机构-台州市公安局交通警察支队-直属大队', department: '浙江省-地（市）-台州市-政府机构-台州市公安局交通警察支队-直属大队', name: '周文杰', phone: '13400134001' },
    ],
    '丽水': [
      { region: '丽水市', organization: '浙江省-地（市）-丽水市-政府机构-丽水市公安局交通警察支队-直属大队', department: '浙江省-地（市）-丽水市-政府机构-丽水市公安局交通警察支队-直属大队', name: '吴晓东', phone: '13300133001' },
    ],
    '舟山': [
      { region: '舟山市', organization: '浙江省-地（市）-舟山市-政府机构-舟山市公安局交通警察支队-直属大队', department: '浙江省-地（市）-舟山市-政府机构-舟山市公安局交通警察支队-直属大队', name: '郑海洋', phone: '13200132001' },
    ],
  }
  return staffData[cityKey] || []
}

// 生成日常养护单位从业人员mock数据
function generateMockMaintenanceStaff(cityKey: string): any[] {
  const staffData: Record<string, any[]> = {
    '杭州': [
      { region: '杭州市', unit: '杭州市路桥集团有限公司', name: '张三', idCard: '330124198802040622', phone: '18419970005', gender: '女', education: '本科', jobType: '项目经理（技术负责人）' },
      { region: '杭州市', unit: '杭州市路桥集团有限公司', name: '李四', idCard: '330124198802040623', phone: '18419970006', gender: '男', education: '大专', jobType: '巡查人员' },
      { region: '杭州市', unit: '杭州市路桥集团有限公司', name: '王五', idCard: '330124198802040624', phone: '18419970007', gender: '女', education: '本科', jobType: '安全员' },
    ],
    '宁波': [
      { region: '宁波市', unit: '宁波市市政设施养护中心', name: '赵六', idCard: '330212198903050711', phone: '13957441234', gender: '男', education: '大专', jobType: '项目经理（技术负责人）' },
      { region: '宁波市', unit: '宁波市市政设施养护中心', name: '钱七', idCard: '330212198903050712', phone: '13957441235', gender: '女', education: '本科', jobType: '巡查人员' },
    ],
    '温州': [
      { region: '温州市', unit: '温州市市政工程管理处', name: '孙八', idCard: '330302199004060821', phone: '13857712345', gender: '男', education: '中专', jobType: '操作人员' },
      { region: '温州市', unit: '温州市市政工程管理处', name: '周九', idCard: '330302199004060822', phone: '13857712346', gender: '女', education: '大专', jobType: '巡查人员' },
      { region: '温州市', unit: '温州市市政工程管理处', name: '吴十', idCard: '330302199004060823', phone: '13857712347', gender: '男', education: '本科', jobType: '安全员' },
    ],
    '嘉兴': [
      { region: '嘉兴市', unit: '嘉兴市市政工程有限公司', name: '郑十一', idCard: '330402199105070931', phone: '13705731234', gender: '女', education: '大专', jobType: '项目经理（技术负责人）' },
    ],
    '湖州': [
      { region: '湖州市', unit: '湖州市道路桥梁养护公司', name: '冯十二', idCard: '330502199206081041', phone: '13605721234', gender: '男', education: '本科', jobType: '操作人员' },
    ],
    '绍兴': [
      { region: '绍兴市', unit: '绍兴市市政养护有限公司', name: '陈十三', idCard: '330602199307091151', phone: '13505751234', gender: '女', education: '大专', jobType: '巡查人员' },
    ],
    '金华': [
      { region: '金华市', unit: '金华市路桥养护中心', name: '褚十四', idCard: '330702199408101261', phone: '13405791234', gender: '男', education: '中专', jobType: '操作人员' },
    ],
    '衢州': [
      { region: '衢州市', unit: '衢州市市政工程养护处', name: '卫十五', idCard: '330802199509111371', phone: '13305701234', gender: '女', education: '大专', jobType: '安全员' },
    ],
    '台州': [
      { region: '台州市', unit: '台州市路桥养护有限公司', name: '蒋十六', idCard: '331002199610121481', phone: '13205761234', gender: '男', education: '本科', jobType: '项目经理（技术负责人）' },
    ],
    '丽水': [
      { region: '丽水市', unit: '丽水市市政设施管理中心', name: '沈十七', idCard: '331102199711131591', phone: '13105781234', gender: '女', education: '大专', jobType: '巡查人员' },
    ],
    '舟山': [
      { region: '舟山市', unit: '舟山市道路养护中心', name: '韩十八', idCard: '330902199812141601', phone: '13005801234', gender: '男', education: '中专', jobType: '操作人员' },
    ],
  }
  return staffData[cityKey] || []
}

// 生成检测单位从业人员mock数据
function generateMockTestingStaff(cityKey: string): any[] {
  const staffData: Record<string, any[]> = {
    '杭州': [
      { region: '杭州市', unit: '杭州市工程质量检测中心', name: '杨十九', idCard: '330124198802040722', phone: '18419970015', gender: '男', education: '硕士', jobType: '检查人', titleMajor: '桥梁工程', titleLevel: '高级及以上', certName: '检测工程师证', certNo: 'JC2024001', certStatus: '未过期' },
      { region: '杭州市', unit: '杭州市工程质量检测中心', name: '朱二十', idCard: '330124198802040723', phone: '18419970016', gender: '女', education: '本科', jobType: '负责人', titleMajor: '道路工程', titleLevel: '中级', certName: '检测员证', certNo: 'JC2024002', certStatus: '已过期' },
    ],
    '宁波': [
      { region: '宁波市', unit: '宁波市建设工程质量检测站', name: '秦二一', idCard: '330212198903050811', phone: '13957441244', gender: '男', education: '硕士', jobType: '检查人', titleMajor: '隧道工程', titleLevel: '高级及以上', certName: '检测工程师证', certNo: 'JC2024003', certStatus: '未过期' },
    ],
    '温州': [
      { region: '温州市', unit: '温州市建筑工程检测中心', name: '尤二二', idCard: '330302199004060921', phone: '13857712355', gender: '女', education: '本科', jobType: '负责人', titleMajor: '结构工程', titleLevel: '中级', certName: '检测员证', certNo: 'JC2024004', certStatus: '未过期' },
      { region: '温州市', unit: '温州市建筑工程检测中心', name: '许二三', idCard: '330302199004060922', phone: '13857712356', gender: '男', education: '大专', jobType: '检查人', titleMajor: '材料工程', titleLevel: '中级', certName: '技术员证', certNo: 'JC2024005', certStatus: '已过期' },
    ],
    '嘉兴': [
      { region: '嘉兴市', unit: '嘉兴市工程检测有限公司', name: '何二四', idCard: '330402199105071031', phone: '13705731244', gender: '女', education: '本科', jobType: '负责人', titleMajor: '岩土工程', titleLevel: '高级及以上', certName: '检测工程师证', certNo: 'JC2024006', certStatus: '未过期' },
    ],
    '湖州': [
      { region: '湖州市', unit: '湖州市建设工程质量检测站', name: '吕二五', idCard: '330502199206081141', phone: '13605721244', gender: '男', education: '硕士', jobType: '检查人', titleMajor: '桥梁工程', titleLevel: '高级及以上', certName: '检测工程师证', certNo: 'JC2024007', certStatus: '未过期' },
    ],
    '绍兴': [
      { region: '绍兴市', unit: '绍兴市工程质量检测中心', name: '施二六', idCard: '330602199307091251', phone: '13505751244', gender: '女', education: '本科', jobType: '负责人', titleMajor: '道路工程', titleLevel: '中级', certName: '检测员证', certNo: 'JC2024008', certStatus: '未过期' },
    ],
    '金华': [
      { region: '金华市', unit: '金华市建设工程质量检测站', name: '张二七', idCard: '330702199408101361', phone: '13405791244', gender: '男', education: '大专', jobType: '检查人', titleMajor: '市政工程', titleLevel: '中级', certName: '技术员证', certNo: 'JC2024009', certStatus: '已过期' },
    ],
    '衢州': [
      { region: '衢州市', unit: '衢州市工程检测有限公司', name: '孔二八', idCard: '330802199509111471', phone: '13305701244', gender: '女', education: '本科', jobType: '负责人', titleMajor: '结构工程', titleLevel: '高级及以上', certName: '检测工程师证', certNo: 'JC2024010', certStatus: '未过期' },
    ],
    '台州': [
      { region: '台州市', unit: '台州市建设工程质量检测站', name: '曹二九', idCard: '331002199610121581', phone: '13205761244', gender: '男', education: '硕士', jobType: '检查人', titleMajor: '隧道工程', titleLevel: '高级及以上', certName: '检测工程师证', certNo: 'JC2024011', certStatus: '未过期' },
    ],
    '丽水': [
      { region: '丽水市', unit: '丽水市工程检测中心', name: '严三十', idCard: '331102199711131691', phone: '13105781244', gender: '女', education: '本科', jobType: '负责人', titleMajor: '桥梁工程', titleLevel: '中级', certName: '检测员证', certNo: 'JC2024012', certStatus: '未过期' },
    ],
    '舟山': [
      { region: '舟山市', unit: '舟山市建设工程质量检测站', name: '华三一', idCard: '330902199812141701', phone: '13005801244', gender: '男', education: '大专', jobType: '检查人', titleMajor: '道路工程', titleLevel: '中级', certName: '技术员证', certNo: 'JC2024013', certStatus: '已过期' },
    ],
  }
  return staffData[cityKey] || []
}

// 生成安全评估单位从业人员mock数据
function generateMockAssessmentStaff(cityKey: string): any[] {
  const staffData: Record<string, any[]> = {
    '杭州': [
      { region: '杭州市', unit: '杭州市桥梁安全评估中心', name: '金三二', idCard: '330124198802040822', phone: '18419970025', gender: '男', education: '博士', jobType: '评估专家', titleMajor: '道桥隧类专业', titleLevel: '高级及以上', certName: '注册土木工程师（道路工程或岩土工程）资格证书', certNo: 'AP2024001', certStatus: '未过期' },
      { region: '杭州市', unit: '杭州市桥梁安全评估中心', name: '魏三三', idCard: '330124198802040823', phone: '18419970026', gender: '女', education: '硕士', jobType: '评估工程师', titleMajor: '道桥隧类专业', titleLevel: '中级', certName: '注册结构工程师执业资格证书', certNo: 'AP2024002', certStatus: '已过期' },
    ],
    '宁波': [
      { region: '宁波市', unit: '宁波市结构安全评估研究院', name: '陶三四', idCard: '330212198903050911', phone: '13957441254', gender: '男', education: '博士', jobType: '评估专家', titleMajor: '道桥隧类专业', titleLevel: '高级及以上', certName: '注册土木工程师（道路工程或岩土工程）资格证书', certNo: 'AP2024003', certStatus: '未过期' },
    ],
    '温州': [
      { region: '温州市', unit: '温州市工程安全评估中心', name: '姜三五', idCard: '330302199004061021', phone: '13857712365', gender: '女', education: '硕士', jobType: '评估工程师', titleMajor: '道桥隧类专业', titleLevel: '高级及以上', certName: '注册结构工程师执业资格证书', certNo: 'AP2024004', certStatus: '未过期' },
      { region: '温州市', unit: '温州市工程安全评估中心', name: '戚三六', idCard: '330302199004061022', phone: '13857712366', gender: '男', education: '本科', jobType: '技术员', titleMajor: '道桥隧类专业', titleLevel: '中级', certName: '注册土木工程师（道路工程或岩土工程）资格证书', certNo: 'AP2024005', certStatus: '已过期' },
    ],
    '嘉兴': [
      { region: '嘉兴市', unit: '嘉兴市安全评估有限公司', name: '谢三七', idCard: '330402199105071131', phone: '13705731254', gender: '女', education: '硕士', jobType: '评估工程师', titleMajor: '道桥隧类专业', titleLevel: '高级及以上', certName: '注册结构工程师执业资格证书', certNo: 'AP2024006', certStatus: '未过期' },
    ],
    '湖州': [
      { region: '湖州市', unit: '湖州市结构安全评估中心', name: '邹三八', idCard: '330502199206081241', phone: '13605721254', gender: '男', education: '博士', jobType: '评估专家', titleMajor: '道桥隧类专业', titleLevel: '高级及以上', certName: '注册土木工程师（道路工程或岩土工程）资格证书', certNo: 'AP2024007', certStatus: '未过期' },
    ],
    '绍兴': [
      { region: '绍兴市', unit: '绍兴市工程安全评估研究院', name: '喻三九', idCard: '330602199307091351', phone: '13505751254', gender: '女', education: '硕士', jobType: '评估工程师', titleMajor: '道桥隧类专业', titleLevel: '中级', certName: '注册结构工程师执业资格证书', certNo: 'AP2024008', certStatus: '未过期' },
    ],
    '金华': [
      { region: '金华市', unit: '金华市结构安全评估中心', name: '柏四十', idCard: '330702199408101461', phone: '13405791254', gender: '男', education: '本科', jobType: '技术员', titleMajor: '道桥隧类专业', titleLevel: '中级', certName: '注册土木工程师（道路工程或岩土工程）资格证书', certNo: 'AP2024009', certStatus: '已过期' },
    ],
    '衢州': [
      { region: '衢州市', unit: '衢州市安全评估有限公司', name: '水四一', idCard: '330802199509111571', phone: '13305701254', gender: '女', education: '硕士', jobType: '评估工程师', titleMajor: '道桥隧类专业', titleLevel: '高级及以上', certName: '注册结构工程师执业资格证书', certNo: 'AP2024010', certStatus: '未过期' },
    ],
    '台州': [
      { region: '台州市', unit: '台州市工程安全评估中心', name: '窦四二', idCard: '331002199610121681', phone: '13205761254', gender: '男', education: '博士', jobType: '评估专家', titleMajor: '道桥隧类专业', titleLevel: '高级及以上', certName: '注册土木工程师（道路工程或岩土工程）资格证书', certNo: 'AP2024011', certStatus: '未过期' },
    ],
    '丽水': [
      { region: '丽水市', unit: '丽水市结构安全评估研究院', name: '章四三', idCard: '331102199711131791', phone: '13105781254', gender: '女', education: '硕士', jobType: '评估工程师', titleMajor: '道桥隧类专业', titleLevel: '中级', certName: '注册结构工程师执业资格证书', certNo: 'AP2024012', certStatus: '未过期' },
    ],
    '舟山': [
      { region: '舟山市', unit: '舟山市安全评估中心', name: '云四四', idCard: '330902199812141801', phone: '13005801254', gender: '男', education: '本科', jobType: '技术员', titleMajor: '道桥隧类专业', titleLevel: '中级', certName: '注册土木工程师（道路工程或岩土工程）资格证书', certNo: 'AP2024013', certStatus: '已过期' },
    ],
  }
  return staffData[cityKey] || []
}

// 各市日常养护单位数量
const cityMaintenanceCount: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 28, color: '#5b8ff9' },
  '宁波市': { count: 18, color: '#5ad8a6' },
  '温州市': { count: 15, color: '#f6bd16' },
  '绍兴市': { count: 12, color: '#e86452' },
  '湖州市': { count: 10, color: '#6dc8ec' },
  '嘉兴市': { count: 11, color: '#945fb9' },
  '金华市': { count: 13, color: '#5b8ff9' },
  '衢州市': { count: 6, color: '#5ad8a6' },
  '台州市': { count: 8, color: '#f6bd16' },
  '丽水市': { count: 4, color: '#e86452' },
  '舟山市': { count: 3, color: '#6dc8ec' },
}

// 各市检测单位数量
const cityTestingCount: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 12, color: '#5b8ff9' },
  '宁波市': { count: 8, color: '#5ad8a6' },
  '温州市': { count: 6, color: '#f6bd16' },
  '绍兴市': { count: 5, color: '#e86452' },
  '湖州市': { count: 4, color: '#6dc8ec' },
  '嘉兴市': { count: 3, color: '#945fb9' },
  '金华市': { count: 3, color: '#5b8ff9' },
  '衢州市': { count: 2, color: '#5ad8a6' },
  '台州市': { count: 1, color: '#f6bd16' },
  '丽水市': { count: 1, color: '#e86452' },
  '舟山市': { count: 0, color: '#6dc8ec' },
}

// 各市安全评估单位数量
const cityAssessmentCount: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 8, color: '#5b8ff9' },
  '宁波市': { count: 6, color: '#5ad8a6' },
  '温州市': { count: 5, color: '#f6bd16' },
  '绍兴市': { count: 3, color: '#e86452' },
  '湖州市': { count: 3, color: '#6dc8ec' },
  '嘉兴市': { count: 2, color: '#945fb9' },
  '金华市': { count: 2, color: '#5b8ff9' },
  '衢州市': { count: 1, color: '#5ad8a6' },
  '台州市': { count: 1, color: '#f6bd16' },
  '丽水市': { count: 1, color: '#e86452' },
  '舟山市': { count: 0, color: '#6dc8ec' },
}

// 各市主管单位数量（行业情况页）
const citySupervisorCount: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 28, color: '#5b8ff9' },
  '宁波市': { count: 18, color: '#5ad8a6' },
  '温州市': { count: 15, color: '#f6bd16' },
  '绍兴市': { count: 12, color: '#e86452' },
  '湖州市': { count: 10, color: '#6dc8ec' },
  '嘉兴市': { count: 11, color: '#945fb9' },
  '金华市': { count: 13, color: '#5b8ff9' },
  '衢州市': { count: 6, color: '#5ad8a6' },
  '台州市': { count: 8, color: '#f6bd16' },
  '丽水市': { count: 4, color: '#e86452' },
  '舟山市': { count: 3, color: '#6dc8ec' },
}

// 各市公安交警数量（行业情况页）
const cityTrafficCount: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 15, color: '#5b8ff9' },
  '宁波市': { count: 12, color: '#5ad8a6' },
  '温州市': { count: 10, color: '#f6bd16' },
  '绍兴市': { count: 8, color: '#e86452' },
  '湖州市': { count: 6, color: '#6dc8ec' },
  '嘉兴市': { count: 7, color: '#945fb9' },
  '金华市': { count: 9, color: '#5b8ff9' },
  '衢州市': { count: 4, color: '#5ad8a6' },
  '台州市': { count: 5, color: '#f6bd16' },
  '丽水市': { count: 3, color: '#e86452' },
  '舟山市': { count: 2, color: '#6dc8ec' },
}

// 各市主管单位人员数量（行业情况页）
const citySupervisorStaff: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 280, color: '#5b8ff9' },
  '宁波市': { count: 180, color: '#5ad8a6' },
  '温州市': { count: 150, color: '#f6bd16' },
  '绍兴市': { count: 120, color: '#e86452' },
  '湖州市': { count: 100, color: '#6dc8ec' },
  '嘉兴市': { count: 110, color: '#945fb9' },
  '金华市': { count: 130, color: '#5b8ff9' },
  '衢州市': { count: 60, color: '#5ad8a6' },
  '台州市': { count: 80, color: '#f6bd16' },
  '丽水市': { count: 40, color: '#e86452' },
  '舟山市': { count: 30, color: '#6dc8ec' },
}

// 各市公安交警人数（行业情况页）
const cityTrafficStaff: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 65, color: '#5b8ff9' },
  '宁波市': { count: 48, color: '#5ad8a6' },
  '温州市': { count: 42, color: '#f6bd16' },
  '绍兴市': { count: 35, color: '#e86452' },
  '湖州市': { count: 28, color: '#6dc8ec' },
  '嘉兴市': { count: 32, color: '#945fb9' },
  '金华市': { count: 38, color: '#5b8ff9' },
  '衢州市': { count: 20, color: '#5ad8a6' },
  '台州市': { count: 25, color: '#f6bd16' },
  '丽水市': { count: 15, color: '#e86452' },
  '舟山市': { count: 12, color: '#6dc8ec' },
}

// 各市日常养护单位从业人员数（行业情况页）
const cityMaintenanceStaff: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 850, color: '#5b8ff9' },
  '宁波市': { count: 580, color: '#5ad8a6' },
  '温州市': { count: 460, color: '#f6bd16' },
  '绍兴市': { count: 350, color: '#e86452' },
  '湖州市': { count: 280, color: '#6dc8ec' },
  '嘉兴市': { count: 310, color: '#945fb9' },
  '金华市': { count: 380, color: '#5b8ff9' },
  '衢州市': { count: 160, color: '#5ad8a6' },
  '台州市': { count: 220, color: '#f6bd16' },
  '丽水市': { count: 100, color: '#e86452' },
  '舟山市': { count: 60, color: '#6dc8ec' },
}

// 各市检测单位从业人员数（行业情况页）
const cityTestingStaff: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 210, color: '#5b8ff9' },
  '宁波市': { count: 145, color: '#5ad8a6' },
  '温州市': { count: 110, color: '#f6bd16' },
  '绍兴市': { count: 85, color: '#e86452' },
  '湖州市': { count: 68, color: '#6dc8ec' },
  '嘉兴市': { count: 55, color: '#945fb9' },
  '金华市': { count: 58, color: '#5b8ff9' },
  '衢州市': { count: 35, color: '#5ad8a6' },
  '台州市': { count: 28, color: '#f6bd16' },
  '丽水市': { count: 22, color: '#e86452' },
  '舟山市': { count: 10, color: '#6dc8ec' },
}

// 各市安全评估单位从业人员数（行业情况页）
const cityAssessmentStaff: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 120, color: '#5b8ff9' },
  '宁波市': { count: 88, color: '#5ad8a6' },
  '温州市': { count: 72, color: '#f6bd16' },
  '绍兴市': { count: 50, color: '#e86452' },
  '湖州市': { count: 45, color: '#6dc8ec' },
  '嘉兴市': { count: 35, color: '#945fb9' },
  '金华市': { count: 38, color: '#5b8ff9' },
  '衢州市': { count: 20, color: '#5ad8a6' },
  '台州市': { count: 18, color: '#f6bd16' },
  '丽水市': { count: 12, color: '#e86452' },
  '舟山市': { count: 8, color: '#6dc8ec' },
}

// 应急处置模式：各市问题数数据（整数，单位：个）
const cityEmergencyCount: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 45, color: '#5b8ff9' },
  '宁波市': { count: 38, color: '#5ad8a6' },
  '温州市': { count: 28, color: '#f6bd16' },
  '绍兴市': { count: 22, color: '#e86452' },
  '湖州市': { count: 18, color: '#6dc8ec' },
  '嘉兴市': { count: 15, color: '#945fb9' },
  '金华市': { count: 20, color: '#5b8ff9' },
  '衢州市': { count: 12, color: '#5ad8a6' },
  '台州市': { count: 25, color: '#f6bd16' },
  '丽水市': { count: 16, color: '#e86452' },
  '舟山市': { count: 8, color: '#6dc8ec' },
}

// ==================== 应急处置页面数据定义 ====================

// 应急处置子页签（桥梁、道路、隧道）
const emergencySubTab = ref<'bridge' | 'road' | 'tunnel'>('bridge')

// 当前激活的统计模块（iot、detection、inspection、assessment）
const emergencyActiveModule = ref<'iot' | 'detection' | 'inspection' | 'assessment'>('iot')

// 右侧问题列表子页签
const emergencyListTab = ref<'iot' | 'detection' | 'inspection' | 'assessment'>('iot')

// 悬浮提示框状态
const emergencyTooltip = ref({
  show: false,
  x: 0,
  y: 0,
  cityName: '',
  content: ''
})

// 桥梁统计数据
const emergencyBridgeStats = {
  iot: { total: 125, level1: 15, level2: 35, level3: 75 },
  detection: { total: 89, gradeD: 45, gradeE: 44 },
  inspection: { total: 256, general: 180, major: 56, critical: 20 },
  assessment: { total: 168, general: 120, major: 38, critical: 10 }
}

// 道路统计数据
const emergencyRoadStats = {
  iot: { total: 98, level1: 12, level2: 28, level3: 58 },
  detection: { total: 67, gradeD: 35, gradeE: 32 },
  inspection: { total: 198, general: 140, major: 42, critical: 16 },
  assessment: { total: 132, general: 95, major: 28, critical: 9 }
}

// ==================== 应急情况数据 ====================
const emergencyDetailVisible = ref(false)

interface EmergencyBase {
  name: string
  region: string
  personnelCount: number
  equipmentCount: number
}

const emergencyBases: EmergencyBase[] = [
  { name: '杭州桥隧养护基地', region: '杭州市-拱墅区', personnelCount: 45, equipmentCount: 12 },
  { name: '半山基地', region: '杭州市-拱墅区', personnelCount: 30, equipmentCount: 8 },
  { name: '北星桥基地', region: '杭州市-拱墅区', personnelCount: 25, equipmentCount: 6 },
  { name: '康桥基地', region: '杭州市-拱墅区', personnelCount: 35, equipmentCount: 10 },
  { name: '北星桥基地', region: '杭州市-拱墅区', personnelCount: 20, equipmentCount: 5 },
  { name: '康桥基地', region: '杭州市-拱墅区', personnelCount: 28, equipmentCount: 7 },
  { name: '新塘路隧道中控室', region: '杭州市-市本级', personnelCount: 15, equipmentCount: 4 },
  { name: '天城路隧道中控室', region: '杭州市-市本级', personnelCount: 18, equipmentCount: 5 },
  { name: '庆春隧道中控室', region: '杭州市-市本级', personnelCount: 22, equipmentCount: 6 },
  { name: '环城北路隧道中控室', region: '杭州市-市本级', personnelCount: 16, equipmentCount: 4 },
]

const emergencyPersonnelTotal = computed(() => emergencyBases.reduce((sum, b) => sum + b.personnelCount, 0))
const emergencyEquipmentTotal = computed(() => emergencyBases.reduce((sum, b) => sum + b.equipmentCount, 0))

// 应急情况详情筛选条件
interface EmergencyDetailFilters {
  region: string
  name: string
}
const emergencyDetailFilters = reactive<EmergencyDetailFilters>({
  region: '',
  name: ''
})

// 筛选后的应急基地列表
const filteredEmergencyBases = computed(() => {
  let result = [...emergencyBases]
  // 归属地区筛选
  if (emergencyDetailFilters.region) {
    result = result.filter(b => b.region === emergencyDetailFilters.region)
  }
  // 基地名称模糊搜索
  if (emergencyDetailFilters.name) {
    const keyword = emergencyDetailFilters.name.toLowerCase()
    result = result.filter(b => b.name.toLowerCase().includes(keyword))
  }
  return result
})

const emergencyDetailColumns = [
  { title: '序号', key: 'index', width: 60, align: 'center' as const },
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 160 },
  { title: '基地名称', dataIndex: 'name', key: 'name', width: 200 },
  { title: '应急人员数', dataIndex: 'personnelCount', key: 'personnelCount', width: 120 },
  { title: '应急设备数', dataIndex: 'equipmentCount', key: 'equipmentCount', width: 120 },
]

// ==================== 设区市年度应急演练统计 ====================
const emergencyDrillFilter = ref<'all' | 'antiFreeze' | 'flood' | 'roadCollapse' | 'trafficAccident' | 'powerFailure' | 'shipCollision' | 'fire' | 'other'>('all')

interface EmergencyDrillData {
  city: string
  antiFreeze: number
  flood: number
  roadCollapse: number
  trafficAccident: number
  powerFailure: number
  shipCollision: number
  fire: number
  other: number
}

const emergencyDrills: EmergencyDrillData[] = [
  { city: '丽水市', antiFreeze: 12, flood: 18, roadCollapse: 8, trafficAccident: 15, powerFailure: 5, shipCollision: 3, fire: 7, other: 8 },
  { city: '台州市', antiFreeze: 5, flood: 8, roadCollapse: 4, trafficAccident: 6, powerFailure: 2, shipCollision: 1, fire: 3, other: 4 },
  { city: '舟山市', antiFreeze: 8, flood: 12, roadCollapse: 6, trafficAccident: 9, powerFailure: 4, shipCollision: 2, fire: 5, other: 6 },
  { city: '衢州市', antiFreeze: 3, flood: 5, roadCollapse: 2, trafficAccident: 4, powerFailure: 1, shipCollision: 0, fire: 2, other: 3 },
  { city: '金华市', antiFreeze: 15, flood: 20, roadCollapse: 12, trafficAccident: 18, powerFailure: 8, shipCollision: 4, fire: 10, other: 12 },
  { city: '绍兴市', antiFreeze: 6, flood: 9, roadCollapse: 5, trafficAccident: 7, powerFailure: 3, shipCollision: 1, fire: 4, other: 5 },
  { city: '湖州市', antiFreeze: 14, flood: 18, roadCollapse: 10, trafficAccident: 15, powerFailure: 6, shipCollision: 3, fire: 9, other: 11 },
  { city: '嘉兴市', antiFreeze: 5, flood: 8, roadCollapse: 4, trafficAccident: 6, powerFailure: 2, shipCollision: 1, fire: 3, other: 4 },
  { city: '温州市', antiFreeze: 9, flood: 13, roadCollapse: 7, trafficAccident: 10, powerFailure: 4, shipCollision: 2, fire: 6, other: 7 },
  { city: '宁波市', antiFreeze: 8, flood: 12, roadCollapse: 6, trafficAccident: 9, powerFailure: 4, shipCollision: 2, fire: 5, other: 6 },
  { city: '杭州市', antiFreeze: 16, flood: 22, roadCollapse: 14, trafficAccident: 18, powerFailure: 8, shipCollision: 4, fire: 11, other: 13 },
]

const filteredEmergencyDrills = computed(() => {
  return emergencyDrills.map(drill => ({
    city: drill.city,
    count: emergencyDrillFilter.value === 'all' 
      ? drill.antiFreeze + drill.flood + drill.roadCollapse + drill.trafficAccident + drill.powerFailure + drill.shipCollision + drill.fire + drill.other
      : drill[emergencyDrillFilter.value]
  }))
})

function getBarWidth(count: number): number {
  const maxCount = Math.max(...filteredEmergencyDrills.value.map(d => d.count))
  return maxCount > 0 ? (count / maxCount) * 100 : 0
}

// ==================== 复盘案例列表 ====================
const caseSearchKeyword = ref('')
const caseCityFilter = ref<string>('浙江省')
const caseDateRange = ref<any>(null)

// 复盘案例详情弹窗
const caseDetailVisible = ref(false)
const selectedCase = ref<CaseItem | null>(null)

// 复盘案例新增弹窗
const caseAddVisible = ref(false)
const caseForm = reactive({
  name: '',
  date: '',
  reviewDate: '',
  location: '',
  address: '',
  city: '浙江省',
  timeline: [] as { time: string; status: string; content: string }[],
  cause: '',
  disposal: ''
})

// 新增时间轴条目输入
const newTimelineTime = ref('')
const newTimelineStatus = ref('alert')
const newTimelineContent = ref('')

// 打开新增弹窗
function handleAddCase() {
  // 重置表单
  caseForm.name = ''
  caseForm.date = ''
  caseForm.reviewDate = ''
  caseForm.location = ''
  caseForm.address = ''
  caseForm.city = '浙江省'
  caseForm.timeline = []
  caseForm.cause = ''
  caseForm.disposal = ''
  newTimelineTime.value = ''
  newTimelineStatus.value = 'alert'
  newTimelineContent.value = ''
  caseAddVisible.value = true
}

// 新增时间轴条目
function addTimelineItem() {
  if (!newTimelineTime.value || !newTimelineContent.value) return
  caseForm.timeline.push({
    time: newTimelineTime.value,
    status: newTimelineStatus.value,
    content: newTimelineContent.value
  })
  newTimelineTime.value = ''
  newTimelineStatus.value = 'alert'
  newTimelineContent.value = ''
}

// 删除时间轴条目
function removeTimelineItem(index: number) {
  caseForm.timeline.splice(index, 1)
}

// 保存新增案例
function handleSaveCase() {
  if (!caseForm.name) {
    return
  }
  const newCase: CaseItem = {
    name: caseForm.name,
    date: caseForm.date,
    city: caseForm.city,
    location: caseForm.location || 'POINT(120.15 30.28)',
    address: caseForm.address,
    reviewDate: caseForm.reviewDate,
    timeline: caseForm.timeline.map((item: any) => ({
      time: item.time,
      status: item.status,
      content: item.content
    })),
    cause: caseForm.cause,
    disposal: caseForm.disposal
  }
  caseList.push(newCase)
  casePagination.total = caseList.length
  caseAddVisible.value = false
}

interface CaseTimeline {
  time: string
  status: 'alert' | 'dispatch' | 'handling' | 'completed'
  content: string
}

interface CaseItem {
  name: string
  date: string
  city: string
  location: string // POINT(经度,纬度)
  address: string
  reviewDate: string
  timeline: CaseTimeline[]
  cause: string
  disposal: string
}

const caseList: CaseItem[] = [
  {
    name: '杭州湾跨海大桥台风"梅花"应急抢险',
    date: '2026-07-08',
    city: '宁波市',
    location: 'POINT(121.15 30.28)',
    address: '杭州湾跨海大桥',
    reviewDate: '2026-07-20',
    timeline: [
      { time: '2026-07-08 08:00:00', status: 'alert', content: '台风预警发布，大桥启动一级响应' },
      { time: '2026-07-08 10:30:00', status: 'dispatch', content: '负责人张工已紧急前往现场处置' },
      { time: '2026-07-08 12:00:00', status: 'handling', content: '已启动应急预案，封闭交通并加固桥面设施' },
      { time: '2026-07-09 18:00:00', status: 'completed', content: '台风影响消除，完成安全评估并恢复通车' }
    ],
    cause: '台风"梅花"正面影响杭州湾海域，风力达14级，桥面风速超限导致振动报警，部分桥面设施受损。',
    disposal: '立即启动防汛防台一级应急预案，组织抢险队伍赶赴现场，封闭大桥交通，加固桥面附属设施，持续监测桥梁结构响应。台风过境后开展结构安全评估，确认无损伤后恢复通车。'
  },
  { name: '钱塘江九堡大桥结构安全评估', date: '2025-09-13', city: '杭州市', location: 'POINT(120.25 30.25)', address: '钱塘江九堡大桥', reviewDate: '2025-09-25', timeline: [], cause: '', disposal: '' },
  { name: '宁波甬江大桥防撞设施升级改造', date: '2025-07-30', city: '宁波市', location: 'POINT(121.55 29.88)', address: '宁波甬江大桥', reviewDate: '2025-08-10', timeline: [], cause: '', disposal: '' },
  { name: '温州瓯江三桥病害整治工程', date: '2025-06-12', city: '温州市', location: 'POINT(120.65 28.02)', address: '温州瓯江三桥', reviewDate: '2025-06-25', timeline: [], cause: '', disposal: '' },
  { name: '绍兴鉴湖大桥荷载试验分析', date: '2025-05-20', city: '绍兴市', location: 'POINT(120.58 30.03)', address: '绍兴鉴湖大桥', reviewDate: '2025-06-01', timeline: [], cause: '', disposal: '' },
  { name: '湖州南浔古镇古桥保护修复', date: '2025-04-15', city: '湖州市', location: 'POINT(120.43 30.88)', address: '湖州南浔古镇古桥', reviewDate: '2025-04-28', timeline: [], cause: '', disposal: '' },
  { name: '嘉兴杭州湾北岸桥梁群养护', date: '2025-03-28', city: '嘉兴市', location: 'POINT(120.75 30.52)', address: '嘉兴杭州湾北岸桥梁群', reviewDate: '2025-04-10', timeline: [], cause: '', disposal: '' },
  { name: '金华婺江大桥伸缩缝更换', date: '2025-02-10', city: '金华市', location: 'POINT(119.65 29.08)', address: '金华婺江大桥', reviewDate: '2025-02-22', timeline: [], cause: '', disposal: '' },
  { name: '衢州信安湖大桥景观提升', date: '2025-01-18', city: '衢州市', location: 'POINT(118.88 28.95)', address: '衢州信安湖大桥', reviewDate: '2025-01-30', timeline: [], cause: '', disposal: '' },
  { name: '台州椒江二桥索塔检测', date: '2024-12-25', city: '台州市', location: 'POINT(121.42 28.68)', address: '台州椒江二桥', reviewDate: '2025-01-08', timeline: [], cause: '', disposal: '' },
  { name: '丽水瓯江大桥加固工程', date: '2024-11-30', city: '丽水市', location: 'POINT(119.92 28.45)', address: '丽水瓯江大桥', reviewDate: '2024-12-12', timeline: [], cause: '', disposal: '' },
]

const caseColumns = [
  { title: '序号', key: 'index', width: 60, align: 'center' as const },
  { title: '案例名称', dataIndex: 'name', key: 'name' },
  { title: '发生时间', dataIndex: 'date', key: 'date', width: 120, align: 'center' as const },
]

const casePagination = reactive({ current: 1, pageSize: 20, total: caseList.length })

const filteredCaseList = computed(() => {
  let result = [...caseList]
  
  // 搜索过滤
  if (caseSearchKeyword.value) {
    const keyword = caseSearchKeyword.value.toLowerCase()
    result = result.filter(item => 
      item.name.toLowerCase().includes(keyword) ||
      item.city.toLowerCase().includes(keyword)
    )
  }
  
  // 城市过滤
  if (caseCityFilter.value && caseCityFilter.value !== '浙江省') {
    result = result.filter(item => item.city === caseCityFilter.value)
  }
  
  // 日期范围过滤
  if (caseDateRange.value && caseDateRange.value.length === 2) {
    const [start, end] = caseDateRange.value
    result = result.filter(item => {
      const itemDate = new Date(item.date)
      return itemDate >= start && itemDate <= end
    })
  }
  
  return result
})

watch(filteredCaseList, (newVal) => {
  casePagination.total = newVal.length
  casePagination.current = 1
})

// 获取状态文本
function getStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    alert: '触发报警',
    dispatch: '处置',
    handling: '处置',
    completed: '办结'
  }
  return statusMap[status] || status
}

// 点击复盘案例行
async function handleCaseRowClick(record: CaseItem) {
  selectedCase.value = record
  caseDetailVisible.value = true
  
  // 解析坐标并定位到地图
  await nextTick()
  if (amapInstance && record.location) {
    // 解析 POINT(经度 纬度) 格式
    const match = record.location.match(/POINT\(([\d.]+)\s+([\d.]+)\)/)
    if (match) {
      const lng = parseFloat(match[1])
      const lat = parseFloat(match[2])
      
      // 设置地图中心点
      amapInstance.setCenter([lng, lat])
      amapInstance.setZoom(14)
      
      // 清除之前的标记
      clearAMapMarkers()
      
      // 添加当前案例的标记
      const marker = new window.AMap.Marker({
        position: [lng, lat],
        icon: new window.AMap.Icon({
          size: new window.AMap.Size(24, 24),
          image: 'data:image/svg+xml;base64,' + btoa(`
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="8" fill="#ff7a45" stroke="#fff" stroke-width="2"/>
              <circle cx="12" cy="12" r="3" fill="#fff"/>
            </svg>
          `),
          imageSize: new window.AMap.Size(24, 24)
        })
      })
      
      // 给标记添加点击事件
      marker.on('click', () => {
        selectedCase.value = record
        caseDetailVisible.value = true
      })
      
      amapInstance.add(marker)
      amapMarkers.push(marker)
    }
  }
}

// ==================== 高德地图相关 ====================

// 高德地图API Key
const AMAP_KEY = '11ff1e3bd0d19646144e5c8e116d486c'

// 地图模式：'distribution' = 问题分布（高德地图）
const emergencyMapMode = ref<'distribution'>('distribution')

// 地图类型：'standard' = 标准地图，'satellite' = 卫星地图
const emergencyMapType = ref<'standard' | 'satellite'>('standard')

// 市区县选择
const emergencyCityFilter = ref<string>('浙江省')

// 高德地图实例
let amapInstance: any = null
let amapMarkers: any[] = []
let amapInfoWindow: any = null

// 当前选中的点位
const selectedEmergencyPoint = ref<any>(null)

// 加载高德地图SDK
function loadAMapScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.AMap) {
      resolve()
      return
    }
    
    const script = document.createElement('script')
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${AMAP_KEY}`
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('高德地图SDK加载失败'))
    document.head.appendChild(script)
  })
}

// 初始化高德地图
async function initAMap() {
  try {
    await loadAMapScript()
    
    // 创建地图容器
    const mapContainer = document.getElementById('emergency-amap-container')
    if (!mapContainer) return
    
    // 初始化地图
    amapInstance = new window.AMap.Map(mapContainer, {
      zoom: 8,
      center: [120.15, 30.28], // 浙江省中心点（杭州附近）
      mapStyle: 'amap://styles/darkblue', // 深色主题
      viewMode: '2D'
    })
    
    // 根据当前地图类型设置图层
    if (emergencyMapType.value === 'standard') {
      // 标准地图图层
      const standardLayer = new window.AMap.TileLayer.Standard()
      amapInstance.add(standardLayer)
    } else if (emergencyMapType.value === 'satellite') {
      // 卫星地图图层
      const satelliteLayer = new window.AMap.TileLayer.Satellite()
      amapInstance.add(satelliteLayer)
    }
    
    console.log('✅ 高德地图初始化成功')
  } catch (error) {
    console.error('❌ 高德地图初始化失败:', error)
  }
}

// 清除所有标记
function clearAMapMarkers() {
  if (amapMarkers.length > 0) {
    amapInstance?.remove(amapMarkers)
    amapMarkers = []
  }
}

// 在地图上添加复盘案例点位标记
function addCaseMarkers() {
  if (!amapInstance) return
  
  clearAMapMarkers()
  
  caseList.forEach(record => {
    if (!record.location) return
    const match = record.location.match(/POINT\(([\d.]+)\s+([\d.]+)\)/)
    if (!match) return
    const lng = parseFloat(match[1])
    const lat = parseFloat(match[2])
    
    const marker = new window.AMap.Marker({
      position: [lng, lat],
      title: record.name,
      extData: record,
      icon: new window.AMap.Icon({
        size: new window.AMap.Size(24, 24),
        imageSize: new window.AMap.Size(24, 24),
        image: 'data:image/svg+xml;base64,' + btoa(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#ff7a45" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#fff"/></svg>`
        )
      })
    })
    
    marker.on('click', () => {
      selectedCase.value = record
      caseDetailVisible.value = true
    })
    
    amapMarkers.push(marker)
  })
  
  amapInstance.add(amapMarkers)
  
  if (amapMarkers.length > 0) {
    amapInstance.setFitView(amapMarkers)
  }
}

// 在地图上添加点位标记
function addAMapMarkers(points: any[]) {
  if (!amapInstance) return
  
  clearAMapMarkers()
  
  const module = emergencyListTab.value
  
  points.forEach(point => {
    // 根据模块和等级确定颜色
    let color = '#8ab4f8' // 默认蓝色
    
    if (module === 'iot') {
      // 物联监管：根据报警等级
      if (point.warningLevel === '一级报警') color = '#ff4d4f'
      else if (point.warningLevel === '二级报警') color = '#faad14'
      else if (point.warningLevel === '三级报警') color = '#52c41a'
    } else if (module === 'detection') {
      // 设施检测：根据评价等级
      if (point.grade === 'D级') color = '#faad14'
      else if (point.grade === 'E级') color = '#ff7a45'
      else if (point.grade === '不合格') color = '#ff4d4f'
    } else if (module === 'inspection' || module === 'assessment') {
      // 日常巡检/安全评估：根据隐患等级
      if (point.hazardLevel === '一般隐患') color = '#52c41a'
      else if (point.hazardLevel === '较大隐患') color = '#faad14'
      else if (point.hazardLevel === '重大隐患') color = '#ff4d4f'
    }
    
    const marker = new window.AMap.Marker({
      position: [point.lng, point.lat],
      title: point.name,
      extData: point, // 存储完整数据
      icon: new window.AMap.Icon({
        size: new window.AMap.Size(20, 20),
        imageSize: new window.AMap.Size(20, 20),
        image: `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="10" cy="10" r="8" fill="${color}" stroke="#fff" stroke-width="2"/></svg>`)}`
      })
    })
    
    // 点击标记事件
    marker.on('click', () => {
      showEmergencyPointPopup(point)
    })
    
    amapMarkers.push(marker)
  })
  
  amapInstance.add(amapMarkers)
  
  // 自动调整视野以显示所有标记
  if (amapMarkers.length > 0) {
    amapInstance.setFitView(amapMarkers)
  }
}

// 显示点位弹窗（使用高德地图 InfoWindow）
function showEmergencyPointPopup(point: any) {
  if (!amapInstance) return
  
  selectedEmergencyPoint.value = point
  
  // 关闭之前的弹窗
  if (amapInfoWindow) {
    amapInfoWindow.close()
  }
  
  const module = emergencyListTab.value
  let content = `<div class="emergency-point-popup"><div class="popup-title">${point.name}</div><div class="popup-body">`
  
  if (module === 'iot') {
    content += `<div>市区县：${point.district}</div>`
    content += `<div>设施名称：${point.name}</div>`
    content += `<div>设备名称：${point.deviceName}</div>`
    content += `<div>点位名称：${point.pointName}</div>`
    content += `<div>预警等级：${point.warningLevel}</div>`
    content += `<div>处置状态：${point.status}</div>`
  } else if (module === 'detection') {
    content += `<div>市区县：${point.district}</div>`
    content += `<div>检测对象：${point.name}</div>`
    content += `<div>评价等级：${point.grade}</div>`
    content += `<div>整改类型：${point.rectifyType}</div>`
    content += `<div>整改完成状态：${point.rectifyStatus}</div>`
    content += `<div>整改后评级：${point.afterGrade}</div>`
  } else if (module === 'inspection') {
    content += `<div>市区县：${point.district}</div>`
    content += `<div>巡检对象：${point.name}</div>`
    content += `<div>上报内容：${point.content}</div>`
    content += `<div>隐患等级：${point.hazardLevel}</div>`
    content += `<div>整改状态：${point.rectifyStatus}</div>`
  } else if (module === 'assessment') {
    content += `<div>市区县：${point.district}</div>`
    content += `<div>评估对象：${point.name}</div>`
    content += `<div>隐患问题描述：${point.description}</div>`
    content += `<div>隐患等级：${point.hazardLevel}</div>`
    content += `<div>整改状态：${point.rectifyStatus}</div>`
  }
  
  content += '</div></div>'
  
  amapInfoWindow = new window.AMap.InfoWindow({
    content,
    offset: new window.AMap.Pixel(0, -30)
  })
  
  amapInfoWindow.open(amapInstance, [point.lng, point.lat])
}

// 定位到指定点位并弹出
function locateToPointAndShow(point: any) {
  if (!amapInstance) return
  
  amapInstance.setCenter([point.lng, point.lat])
  amapInstance.setZoom(14)
  
  showEmergencyPointPopup(point)
}

// 切换右侧页签（触发问题分布模式）
// 左侧模块点击联动右侧页签
function switchEmergencyModule(module: 'iot' | 'detection' | 'inspection' | 'assessment') {
  emergencyActiveModule.value = module
  emergencyListTab.value = module
  // 默认保持问题统计模式，不切换到分布模式
}

async function switchEmergencyListTab(tab: 'iot' | 'detection' | 'inspection' | 'assessment') {
  emergencyListTab.value = tab
  // 联动左侧模块高亮状态
  emergencyActiveModule.value = tab
  emergencyMapMode.value = 'distribution'
  
  await nextTick()
  
  // 如果地图实例已存在，先销毁
  if (amapInstance) {
    amapInstance.destroy()
    amapInstance = null
    amapMarkers = []
    if (amapInfoWindow) {
      amapInfoWindow.close()
      amapInfoWindow = null
    }
  }
  
  // 重新初始化地图并添加标记
  await initAMap()
  await nextTick()
  updateDistributionMapMarkers()
}

// 手动切换地图模式
async function switchEmergencyMapMode(mode: 'distribution') {
  emergencyMapMode.value = mode
  
  if (mode === 'distribution') {
    // 切换到分布模式时，等待DOM更新后重新初始化地图
    await nextTick()
    
    // 如果地图实例已存在，先销毁
    if (amapInstance) {
      amapInstance.destroy()
      amapInstance = null
      amapMarkers = []
      if (amapInfoWindow) {
        amapInfoWindow.close()
        amapInfoWindow = null
      }
    }
    
    // 重新初始化地图并添加标记
    await initAMap()
    await nextTick()
    updateDistributionMapMarkers()
  } else {
    // 切换到统计模式时，关闭弹窗
    if (amapInfoWindow) {
      amapInfoWindow.close()
      amapInfoWindow = null
    }
  }
}

// 切换应急处置地图类型（标准/卫星）
async function switchEmergencyMapType(type: 'standard' | 'satellite') {
  emergencyMapType.value = type
  
  // 如果是问题分布模式，需要重新设置高德地图图层
  if (emergencyMapMode.value === 'distribution' && amapInstance) {
    // 移除当前所有图层
    const layers = amapInstance.getLayers()
    if (layers && layers.length > 0) {
      layers.forEach((layer: any) => {
        amapInstance.remove(layer)
      })
    }
    
    // 根据类型添加对应图层
    if (type === 'standard') {
      // 标准地图图层
      const standardLayer = new window.AMap.TileLayer.Standard()
      amapInstance.add(standardLayer)
    } else if (type === 'satellite') {
      // 卫星地图图层
      const satelliteLayer = new window.AMap.TileLayer.Satellite()
      amapInstance.add(satelliteLayer)
    }
  }
}

// 更新问题分布地图的点位标记
async function updateDistributionMapMarkers() {
  if (!amapInstance) {
    await initAMap()
  }
  if (!amapInstance) return
  
  // 关闭之前的弹窗
  if (amapInfoWindow) {
    amapInfoWindow.close()
    amapInfoWindow = null
  }
  
  let points: any[] = []
  const tab = emergencyListTab.value
  if (tab === 'iot') points = emergencyIotPoints
  else if (tab === 'detection') points = emergencyDetectionPoints
  else if (tab === 'inspection') points = emergencyInspectionPoints
  else if (tab === 'assessment') points = emergencyAssessmentPoints
  
  addAMapMarkers(points)
}

// 从列表点击定位到地图点位
async function locateEmergencyFromList(record: any) {
  // 仅在问题分布模式下才定位
  if (emergencyMapMode.value !== 'distribution') return
  
  // 如果地图实例已存在，先销毁
  if (amapInstance) {
    amapInstance.destroy()
    amapInstance = null
    amapMarkers = []
    if (amapInfoWindow) {
      amapInfoWindow.close()
      amapInfoWindow = null
    }
  }
  
  // 重新初始化地图
  await initAMap()
  await nextTick()
  
  // 查找对应的点位数据
  const tab = emergencyListTab.value
  let pointData: any[] = []
  if (tab === 'iot') pointData = emergencyIotPoints
  else if (tab === 'detection') pointData = emergencyDetectionPoints
  else if (tab === 'inspection') pointData = emergencyInspectionPoints
  else if (tab === 'assessment') pointData = emergencyAssessmentPoints
  
  // 通过名称匹配点位
  const point = pointData.find(p => p.name === record.name)
  if (point) {
    // 添加所有标记
    addAMapMarkers(pointData)
    // 然后定位到指定点位
    locateToPointAndShow(point)
  }
}

// ==================== 点位模拟数据 ====================

// 物联监管点位数据（同时作为表格数据源）
const emergencyIotPoints = [
  { id: 1, name: '西湖大桥振动传感器A', district: '杭州市', lng: 120.15, lat: 30.28, deviceName: '振动传感器A', pointName: '主跨中点', warningLevel: '一级报警', status: '已完成' },
  { id: 2, name: '甬江大桥位移计B', district: '宁波市', lng: 121.55, lat: 29.88, deviceName: '位移计B', pointName: '桥墩3号', warningLevel: '二级报警', status: '未完成' },
  { id: 3, name: '瓯江大桥应变计C', district: '温州市', lng: 120.65, lat: 28.02, deviceName: '应变计C', pointName: '梁体中部', warningLevel: '三级报警', status: '已完成' },
  { id: 4, name: '绍兴大桥加速度计D', district: '绍兴市', lng: 120.58, lat: 30.03, deviceName: '加速度计D', pointName: '拱顶', warningLevel: '一级报警', status: '未完成' },
  { id: 5, name: '湖州大桥倾角仪E', district: '湖州市', lng: 120.10, lat: 30.87, deviceName: '倾角仪E', pointName: '桥塔顶部', warningLevel: '二级报警', status: '未完成' },
  { id: 6, name: '嘉兴大桥速度计F', district: '嘉兴市', lng: 120.76, lat: 30.77, deviceName: '速度计F', pointName: '边跨', warningLevel: '三级报警', status: '已完成' },
  { id: 7, name: '金华大桥温度传感器G', district: '金华市', lng: 119.65, lat: 29.08, deviceName: '温度传感器G', pointName: '梁体端部', warningLevel: '二级报警', status: '未完成' },
  { id: 8, name: '衢州大桥风速仪H', district: '衢州市', lng: 118.87, lat: 28.97, deviceName: '风速仪H', pointName: '桥塔中部', warningLevel: '一级报警', status: '未完成' },
]

// 设施检测点位数据（同时作为表格数据源）
const emergencyDetectionPoints = [
  { id: 1, name: '钱江三桥', district: '杭州市', lng: 120.18, lat: 30.25, grade: 'D级', rectifyType: '维修整治', rectifyStatus: '已完成', afterGrade: '/' },
  { id: 2, name: '宁波绕城高速特大桥', district: '宁波市', lng: 121.52, lat: 29.92, grade: 'E级', rectifyType: '立项整治', rectifyStatus: '已立项', afterGrade: '/' },
  { id: 3, name: '温州瓯江特大桥', district: '温州市', lng: 120.68, lat: 28.05, grade: '不合格', rectifyType: '拆除或完全封控', rectifyStatus: '未完成', afterGrade: '/' },
  { id: 4, name: '绍兴鉴湖大桥', district: '绍兴市', lng: 120.55, lat: 30.00, grade: 'D级', rectifyType: '维修整治', rectifyStatus: '已完成', afterGrade: 'C级' },
  { id: 5, name: '湖州南浔大桥', district: '湖州市', lng: 120.12, lat: 30.85, grade: 'E级', rectifyType: '立项整治', rectifyStatus: '未完成', afterGrade: '/' },
  { id: 6, name: '嘉兴南湖大桥', district: '嘉兴市', lng: 120.76, lat: 30.77, grade: 'D级', rectifyType: '维修整治', rectifyStatus: '已完成', afterGrade: '/' },
  { id: 7, name: '金华婺江大桥', district: '金华市', lng: 119.65, lat: 29.08, grade: 'E级', rectifyType: '立项整治', rectifyStatus: '未完成', afterGrade: '/' },
]

// 日常巡检点位数据（同时作为表格数据源）
const emergencyInspectionPoints = [
  { id: 1, name: '复兴大桥', district: '杭州市', lng: 120.16, lat: 30.27, checkObject: '桥面铺装层', content: '桥面铺装层破损', hazardLevel: '一般隐患', rectifyStatus: '已整改' },
  { id: 2, name: '明州大桥', district: '宁波市', lng: 121.53, lat: 29.90, checkObject: '伸缩缝', content: '伸缩缝损坏', hazardLevel: '较大隐患', rectifyStatus: '待整改' },
  { id: 3, name: '温州大桥', district: '温州市', lng: 120.66, lat: 28.03, checkObject: '护栏', content: '护栏锈蚀严重', hazardLevel: '重大隐患', rectifyStatus: '待整改' },
  { id: 4, name: '柯桥互通立交桥', district: '绍兴市', lng: 120.56, lat: 30.02, checkObject: '支座', content: '支座位移超限', hazardLevel: '一般隐患', rectifyStatus: '已整改' },
  { id: 5, name: '德清高架桥', district: '湖州市', lng: 120.11, lat: 30.86, checkObject: '排水系统', content: '排水管堵塞', hazardLevel: '较大隐患', rectifyStatus: '待整改' },
  { id: 6, name: '嘉兴中环高架', district: '嘉兴市', lng: 120.76, lat: 30.77, checkObject: '桥面系', content: '桥面裂缝', hazardLevel: '一般隐患', rectifyStatus: '已整改' },
]

// 安全评估点位数据（同时作为表格数据源）
const emergencyAssessmentPoints = [
  { id: 1, name: '钱塘江二桥', district: '杭州市', lng: 120.17, lat: 30.26, assessObject: '桥梁整体', description: '承载能力不足，需限载通行', hazardLevel: '重大隐患', rectifyStatus: '待整改' },
  { id: 2, name: '杭州湾跨海大桥北接线', district: '宁波市', lng: 121.54, lat: 29.91, assessObject: '桥墩基础', description: '基础冲刷严重，存在安全隐患', hazardLevel: '较大隐患', rectifyStatus: '已整改' },
  { id: 3, name: '灵昆大桥', district: '温州市', lng: 120.67, lat: 28.04, assessObject: '上部结构', description: '梁体裂缝超限', hazardLevel: '一般隐患', rectifyStatus: '已整改' },
  { id: 4, name: '上虞曹娥江大桥', district: '绍兴市', lng: 120.57, lat: 30.01, assessObject: '索塔', description: '索塔倾斜度超标', hazardLevel: '重大隐患', rectifyStatus: '待整改' },
  { id: 5, name: '安吉天荒坪大桥', district: '湖州市', lng: 120.13, lat: 30.84, assessObject: '桥面系', description: '桥面防水层失效', hazardLevel: '一般隐患', rectifyStatus: '已整改' },
  { id: 6, name: '桐乡运河大桥', district: '嘉兴市', lng: 120.76, lat: 30.77, assessObject: '下部结构', description: '墩身混凝土剥落', hazardLevel: '较大隐患', rectifyStatus: '待整改' },
]

// 隧道统计数据
const emergencyTunnelStats = {
  iot: { total: 56, level1: 8, level2: 18, level3: 30 },
  detection: { total: 42, gradeD: 22, gradeE: 20 },
  inspection: { total: 145, general: 102, major: 32, critical: 11 },
  assessment: { total: 89, general: 65, major: 18, critical: 6 }
}

// 物联监管表格列定义
const emergencyIotColumns = [
  { title: '市区县', dataIndex: 'district', key: 'district', width: 100 },
  { title: '设施名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '设备名称', dataIndex: 'deviceName', key: 'deviceName', width: 120 },
  { title: '点位名称', dataIndex: 'pointName', key: 'pointName', width: 120 },
  { title: '预警等级', dataIndex: 'warningLevel', key: 'warningLevel', width: 100 },
  { title: '处置状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '操作', key: 'action', width: 80 }
]

// 设施检测表格列定义
const emergencyDetectionColumns = [
  { title: '市区县', dataIndex: 'district', key: 'district', width: 100 },
  { title: '检测对象', dataIndex: 'name', key: 'name', width: 150 },
  { title: '评价等级', dataIndex: 'grade', key: 'grade', width: 100 },
  { title: '整改类型', dataIndex: 'rectifyType', key: 'rectifyType', width: 120 },
  { title: '整改完成状态', dataIndex: 'rectifyStatus', key: 'rectifyStatus', width: 120 },
  { title: '整改后评级', dataIndex: 'afterGrade', key: 'afterGrade', width: 100 },
  { title: '操作', key: 'action', width: 80 }
]

// 日常巡检表格列定义
const emergencyInspectionColumns = [
  { title: '市区县', dataIndex: 'district', key: 'district', width: 100 },
  { title: '巡检对象', dataIndex: 'name', key: 'name', width: 150 },
  { title: '上报内容', dataIndex: 'content', key: 'content', width: 150 },
  { title: '隐患等级', dataIndex: 'hazardLevel', key: 'hazardLevel', width: 100 },
  { title: '整改状态', dataIndex: 'rectifyStatus', key: 'rectifyStatus', width: 100 },
  { title: '操作', key: 'action', width: 80 }
]

// 安全评估表格列定义
const emergencyAssessmentColumns = [
  { title: '市区县', dataIndex: 'district', key: 'district', width: 100 },
  { title: '评估对象', dataIndex: 'name', key: 'name', width: 150 },
  { title: '隐患问题描述', dataIndex: 'description', key: 'description', width: 180 },
  { title: '隐患等级', dataIndex: 'hazardLevel', key: 'hazardLevel', width: 100 },
  { title: '整改状态', dataIndex: 'rectifyStatus', key: 'rectifyStatus', width: 100 },
  { title: '操作', key: 'action', width: 80 }
]

// 获取应急处置城市数据（根据当前选中的模块动态计算）
function getEmergencyCityData(): Record<string, { count: number; color: string }> {
  // 根据 emergencySubTab 和 emergencyActiveModule 动态计算各市数据
  const subTab = emergencySubTab.value
  const module = emergencyActiveModule.value
  
  // Mock数据：各市各模块的问题数
  const cityModuleData: Record<string, Record<string, Record<string, number>>> = {
    'bridge': {
      'iot': { '杭州市': 25, '宁波市': 20, '温州市': 18, '绍兴市': 15, '湖州市': 12, '嘉兴市': 10, '金华市': 8, '衢州市': 7, '台州市': 6, '丽水市': 4, '舟山市': 3 },
      'detection': { '杭州市': 18, '宁波市': 15, '温州市': 12, '绍兴市': 10, '湖州市': 8, '嘉兴市': 7, '金华市': 6, '衢州市': 5, '台州市': 4, '丽水市': 3, '舟山市': 2 },
      'inspection': { '杭州市': 50, '宁波市': 42, '温州市': 35, '绍兴市': 28, '湖州市': 22, '嘉兴市': 18, '金华市': 15, '衢州市': 12, '台州市': 10, '丽水市': 8, '舟山市': 6 },
      'assessment': { '杭州市': 35, '宁波市': 28, '温州市': 22, '绍兴市': 18, '湖州市': 15, '嘉兴市': 12, '金华市': 10, '衢州市': 8, '台州市': 7, '丽水市': 5, '舟山市': 4 }
    },
    'road': {
      'iot': { '杭州市': 20, '宁波市': 16, '温州市': 14, '绍兴市': 12, '湖州市': 10, '嘉兴市': 8, '金华市': 7, '衢州市': 6, '台州市': 5, '丽水市': 4, '舟山市': 3 },
      'detection': { '杭州市': 14, '宁波市': 12, '温州市': 10, '绍兴市': 8, '湖州市': 7, '嘉兴市': 6, '金华市': 5, '衢州市': 4, '台州市': 3, '丽水市': 2, '舟山市': 2 },
      'inspection': { '杭州市': 40, '宁波市': 35, '温州市': 28, '绍兴市': 22, '湖州市': 18, '嘉兴市': 15, '金华市': 12, '衢州市': 10, '台州市': 8, '丽水市': 6, '舟山市': 5 },
      'assessment': { '杭州市': 28, '宁波市': 22, '温州市': 18, '绍兴市': 15, '湖州市': 12, '嘉兴市': 10, '金华市': 8, '衢州市': 7, '台州市': 6, '丽水市': 4, '舟山市': 3 }
    },
    'tunnel': {
      'iot': { '杭州市': 12, '宁波市': 10, '温州市': 8, '绍兴市': 7, '湖州市': 6, '嘉兴市': 5, '金华市': 4, '衢州市': 3, '台州市': 3, '丽水市': 2, '舟山市': 2 },
      'detection': { '杭州市': 8, '宁波市': 7, '温州市': 6, '绍兴市': 5, '湖州市': 4, '嘉兴市': 3, '金华市': 3, '衢州市': 2, '台州市': 2, '丽水市': 2, '舟山市': 1 },
      'inspection': { '杭州市': 28, '宁波市': 24, '温州市': 20, '绍兴市': 16, '湖州市': 12, '嘉兴市': 10, '金华市': 8, '衢州市': 7, '台州市': 6, '丽水市': 5, '舟山市': 4 },
      'assessment': { '杭州市': 18, '宁波市': 15, '温州市': 12, '绍兴市': 10, '湖州市': 8, '嘉兴市': 7, '金华市': 6, '衢州市': 5, '台州市': 4, '丽水市': 3, '舟山市': 2 }
    }
  }
  
  const moduleData = cityModuleData[subTab]?.[module] || {}
  const result: Record<string, { count: number; color: string }> = {}
  
  Object.keys(cityEmergencyCount).forEach(cityName => {
    result[cityName] = {
      count: moduleData[cityName] || 0,
      color: cityEmergencyCount[cityName].color
    }
  })
  
  return result
}

// 获取当前模块标题
function getEmergencyModuleTitle(): string {
  const moduleTitles: Record<string, string> = {
    'iot': '物联监管',
    'detection': '设施检测',
    'inspection': '日常巡检',
    'assessment': '安全评估'
  }
  return moduleTitles[emergencyActiveModule.value] || ''
}

// 显示悬浮提示框
function showEmergencyTooltip(event: MouseEvent, cityName: string, data: any) {
  const module = emergencyActiveModule.value
  let content = ''
  
  // 根据当前选中的子页签和模块动态生成内容
  const subTab = emergencySubTab.value
  if (subTab === 'bridge') {
    if (module === 'iot') {
      content = `
        <div class="tooltip-row"><span>一级预警：</span><span class="red">${emergencyBridgeStats.iot.level1}个</span></div>
        <div class="tooltip-row"><span>二级预警：</span><span class="orange">${emergencyBridgeStats.iot.level2}个</span></div>
        <div class="tooltip-row"><span>三级预警：</span><span class="yellow">${emergencyBridgeStats.iot.level3}个</span></div>
      `
    } else if (module === 'detection') {
      content = `
        <div class="tooltip-row"><span>D级：</span><span class="orange">${emergencyBridgeStats.detection.gradeD}个</span></div>
        <div class="tooltip-row"><span>E级/不合格：</span><span class="red">${emergencyBridgeStats.detection.gradeE}个</span></div>
      `
    } else if (module === 'inspection') {
      content = `
        <div class="tooltip-row"><span>一般隐患：</span><span class="green">${emergencyBridgeStats.inspection.general}个</span></div>
        <div class="tooltip-row"><span>较大隐患：</span><span class="orange">${emergencyBridgeStats.inspection.major}个</span></div>
        <div class="tooltip-row"><span>重大隐患：</span><span class="red">${emergencyBridgeStats.inspection.critical}个</span></div>
      `
    } else if (module === 'assessment') {
      content = `
        <div class="tooltip-row"><span>一般隐患：</span><span class="green">${emergencyBridgeStats.assessment.general}个</span></div>
        <div class="tooltip-row"><span>较大隐患：</span><span class="orange">${emergencyBridgeStats.assessment.major}个</span></div>
        <div class="tooltip-row"><span>重大隐患：</span><span class="red">${emergencyBridgeStats.assessment.critical}个</span></div>
      `
    }
  } else if (subTab === 'road') {
    if (module === 'iot') {
      content = `
        <div class="tooltip-row"><span>一级预警：</span><span class="red">${emergencyRoadStats.iot.level1}个</span></div>
        <div class="tooltip-row"><span>二级预警：</span><span class="orange">${emergencyRoadStats.iot.level2}个</span></div>
        <div class="tooltip-row"><span>三级预警：</span><span class="yellow">${emergencyRoadStats.iot.level3}个</span></div>
      `
    } else if (module === 'detection') {
      content = `
        <div class="tooltip-row"><span>D级：</span><span class="orange">${emergencyRoadStats.detection.gradeD}个</span></div>
        <div class="tooltip-row"><span>E级/不合格：</span><span class="red">${emergencyRoadStats.detection.gradeE}个</span></div>
      `
    } else if (module === 'inspection') {
      content = `
        <div class="tooltip-row"><span>一般隐患：</span><span class="green">${emergencyRoadStats.inspection.general}个</span></div>
        <div class="tooltip-row"><span>较大隐患：</span><span class="orange">${emergencyRoadStats.inspection.major}个</span></div>
        <div class="tooltip-row"><span>重大隐患：</span><span class="red">${emergencyRoadStats.inspection.critical}个</span></div>
      `
    } else if (module === 'assessment') {
      content = `
        <div class="tooltip-row"><span>一般隐患：</span><span class="green">${emergencyRoadStats.assessment.general}个</span></div>
        <div class="tooltip-row"><span>较大隐患：</span><span class="orange">${emergencyRoadStats.assessment.major}个</span></div>
        <div class="tooltip-row"><span>重大隐患：</span><span class="red">${emergencyRoadStats.assessment.critical}个</span></div>
      `
    }
  } else if (subTab === 'tunnel') {
    if (module === 'iot') {
      content = `
        <div class="tooltip-row"><span>一级预警：</span><span class="red">${emergencyTunnelStats.iot.level1}个</span></div>
        <div class="tooltip-row"><span>二级预警：</span><span class="orange">${emergencyTunnelStats.iot.level2}个</span></div>
        <div class="tooltip-row"><span>三级预警：</span><span class="yellow">${emergencyTunnelStats.iot.level3}个</span></div>
      `
    } else if (module === 'detection') {
      content = `
        <div class="tooltip-row"><span>D级：</span><span class="orange">${emergencyTunnelStats.detection.gradeD}个</span></div>
        <div class="tooltip-row"><span>E级/不合格：</span><span class="red">${emergencyTunnelStats.detection.gradeE}个</span></div>
      `
    } else if (module === 'inspection') {
      content = `
        <div class="tooltip-row"><span>一般隐患：</span><span class="green">${emergencyTunnelStats.inspection.general}个</span></div>
        <div class="tooltip-row"><span>较大隐患：</span><span class="orange">${emergencyTunnelStats.inspection.major}个</span></div>
        <div class="tooltip-row"><span>重大隐患：</span><span class="red">${emergencyTunnelStats.inspection.critical}个</span></div>
      `
    } else if (module === 'assessment') {
      content = `
        <div class="tooltip-row"><span>一般隐患：</span><span class="green">${emergencyTunnelStats.assessment.general}个</span></div>
        <div class="tooltip-row"><span>较大隐患：</span><span class="orange">${emergencyTunnelStats.assessment.major}个</span></div>
        <div class="tooltip-row"><span>重大隐患：</span><span class="red">${emergencyTunnelStats.assessment.critical}个</span></div>
      `
    }
  }
  
  // 计算弹窗位置：显示在鼠标旁边（右侧下方）
  const mapAreaEl = document.querySelector('.map-area') as HTMLElement
  const mapAreaRect = mapAreaEl?.getBoundingClientRect()
  
  if (mapAreaRect) {
    // 使用鼠标坐标相对于 .map-area 的位置
    let x = event.clientX - mapAreaRect.left + 15 // 鼠标右侧 + 15px间距
    let y = event.clientY - mapAreaRect.top + 15 // 鼠标下方 + 15px间距
    
    console.log('🖱️ 鼠标位置:', { clientX: event.clientX, clientY: event.clientY })
    console.log('   地图区域rect:', { left: mapAreaRect.left.toFixed(2), top: mapAreaRect.top.toFixed(2) })
    console.log('   初始弹窗位置:', { x: x.toFixed(2), y: y.toFixed(2) })
    
    // 确保弹窗不超出地图区域右边界
    const tooltipWidth = 240
    const mapWidth = mapAreaRect.width
    if (x + tooltipWidth > mapWidth) {
      x = event.clientX - mapAreaRect.left - tooltipWidth - 15 // 显示在鼠标左侧
      console.log('   ⚠️ 超出右边界，调整到左侧:', x.toFixed(2))
    }
    
    // 确保弹窗不超出地图区域下边界
    const tooltipHeight = 150
    const mapHeight = mapAreaRect.height
    if (y + tooltipHeight > mapHeight) {
      y = event.clientY - mapAreaRect.top - tooltipHeight - 15 // 显示在鼠标上方
      console.log('   ️ 超出下边界，调整到上方:', y.toFixed(2))
    }
    
    // 确保不超出上边界
    if (y < 0) {
      y = 10
      console.log('   ⚠️ 超出上边界，调整:', y.toFixed(2))
    }
    
    console.log('   ✅ 最终弹窗位置:', { x: x.toFixed(2), y: y.toFixed(2) })
    
    // 设置弹窗位置
    emergencyTooltip.value = {
      show: true,
      x: Math.round(x),
      y: Math.round(y),
      cityName,
      content
    }
    
    // 延迟一帧后验证位置是否正确应用
    setTimeout(() => {
      const tooltipEl = document.querySelector('.emergency-tooltip') as HTMLElement
      if (tooltipEl) {
        console.log('   📍 弹窗实际样式:', {
          left: tooltipEl.style.left,
          top: tooltipEl.style.top,
          offsetLeft: tooltipEl.offsetLeft,
          offsetTop: tooltipEl.offsetTop
        })
      } else {
        console.log('   ❌ 未找到 .emergency-tooltip 元素')
      }
    }, 10)
  } else {
    console.log('❌ 未找到 .map-area 元素')
  }
}

// 隐藏悬浮提示框
function hideEmergencyTooltip() {
  emergencyTooltip.value.show = false
}

// 打开应急处置列表弹窗
function openEmergencyList(cityName: string) {
  console.log('打开应急处置列表:', cityName)
  // TODO: 实现应急处置列表弹窗逻辑
}

// 企业单位列表弹窗状态
const showMaintenanceListModal = ref(false)
const showTestingListModal = ref(false)
const showAssessmentListModal = ref(false)
const currentCityForEnterprise = ref('')
const filteredMaintenanceList = ref<any[]>([])
const filteredTestingList = ref<any[]>([])
const filteredAssessmentList = ref<any[]>([])

// 企业模块从业人员列表弹窗状态
const showMaintenanceStaffModal = ref(false)
const showTestingStaffModal = ref(false)
const showAssessmentStaffModal = ref(false)
const currentCityForMaintenanceStaff = ref('')
const currentCityForTestingStaff = ref('')
const currentCityForAssessmentStaff = ref('')
const maintenanceStaffList = ref<any[]>([])
const testingStaffList = ref<any[]>([])
const assessmentStaffList = ref<any[]>([])

// 查看详情弹窗状态
const showMaintenanceDetailModal = ref(false)
const showTestingDetailModal = ref(false)
const showAssessmentDetailModal = ref(false)
const currentMaintenanceUnit = ref<any>(null)
const currentTestingUnit = ref<any>(null)
const currentAssessmentUnit = ref<any>(null)

// 日常养护/检测单位列表表头
const maintenanceColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 90 },
  { title: '单位名称', dataIndex: 'name', key: 'name', width: 140 },
  { title: '统一社会信用代码', dataIndex: 'creditCode', key: 'creditCode', width: 170 },
  { title: '单位详细地址', dataIndex: 'address', key: 'address', width: 180 },
  { title: '法定代表人', dataIndex: 'legalPerson', key: 'legalPerson', width: 85 },
  { title: '法人联系方式', dataIndex: 'legalContact', key: 'legalContact', width: 110 },
  { title: '单位负责人', dataIndex: 'unitLeader', key: 'unitLeader', width: 85 },
  { title: '负责人联系方式', dataIndex: 'leaderContact', key: 'leaderContact', width: 120 },
  { title: '日常联系人', dataIndex: 'dailyContact', key: 'dailyContact', width: 85 },
  { title: '联系方式', dataIndex: 'contactPhone', key: 'contactPhone', width: 110 },
  { title: '当前状态', dataIndex: 'status', key: 'status', width: 75 },
  { title: '操作', key: 'action', width: 65 },
]

// 主管单位人员列表表头
const supervisorStaffColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '组织架构', dataIndex: 'organization', key: 'organization', width: 400 },
  { title: '所在部门', dataIndex: 'department', key: 'department', width: 180 },
  { title: '真实姓名', dataIndex: 'name', key: 'name', width: 100 },
  { title: '手机号码', dataIndex: 'phone', key: 'phone', width: 120 },
]

// 公安交警人员列表表头（与主管单位人员列表相同）
const trafficStaffColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '组织架构', dataIndex: 'organization', key: 'organization', width: 400 },
  { title: '所在部门', dataIndex: 'department', key: 'department', width: 180 },
  { title: '真实姓名', dataIndex: 'name', key: 'name', width: 100 },
  { title: '手机号码', dataIndex: 'phone', key: 'phone', width: 120 },
]

// 主管单位列表表头
const supervisorColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '单位名称', dataIndex: 'name', key: 'name', width: 200 },
  { title: '单位详细地址', dataIndex: 'address', key: 'address', width: 250 },
  { title: '法定代表人', dataIndex: 'legalPerson', key: 'legalPerson', width: 100 },
  { title: '联系方式', dataIndex: 'contact', key: 'contact', width: 120 },
  { title: '当前状态', dataIndex: 'status', key: 'status', width: 80 },
]

// 公安交警列表表头
const trafficColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '组织名称', dataIndex: 'name', key: 'name', width: 200 },
  { title: '单位详细地址', dataIndex: 'address', key: 'address', width: 250 },
  { title: '负责人', dataIndex: 'leader', key: 'leader', width: 100 },
  { title: '联系方式', dataIndex: 'contact', key: 'contact', width: 120 },
  { title: '当前状态', dataIndex: 'status', key: 'status', width: 80 },
]

// 安全评估单位列表表头（多一个校验状态）
const assessmentColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 90 },
  { title: '单位名称', dataIndex: 'name', key: 'name', width: 140 },
  { title: '统一社会信用代码', dataIndex: 'creditCode', key: 'creditCode', width: 170 },
  { title: '单位详细地址', dataIndex: 'address', key: 'address', width: 180 },
  { title: '法定代表人', dataIndex: 'legalPerson', key: 'legalPerson', width: 85 },
  { title: '法人联系方式', dataIndex: 'legalContact', key: 'legalContact', width: 110 },
  { title: '单位负责人', dataIndex: 'unitLeader', key: 'unitLeader', width: 85 },
  { title: '负责人联系方式', dataIndex: 'leaderContact', key: 'leaderContact', width: 120 },
  { title: '日常联系人', dataIndex: 'dailyContact', key: 'dailyContact', width: 85 },
  { title: '联系方式', dataIndex: 'contactPhone', key: 'contactPhone', width: 110 },
  { title: '校验状态', dataIndex: 'verifyStatus', key: 'verifyStatus', width: 85 },
  { title: '当前状态', dataIndex: 'status', key: 'status', width: 75 },
  { title: '操作', key: 'action', width: 65 },
]

// 日常养护单位从业人员列表表头
const maintenanceStaffColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '所属单位', dataIndex: 'unit', key: 'unit', width: 200 },
  { title: '姓名', dataIndex: 'name', key: 'name', width: 100 },
  { title: '身份证号码', dataIndex: 'idCard', key: 'idCard', width: 180 },
  { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 120 },
  { title: '性别', dataIndex: 'gender', key: 'gender', width: 80 },
  { title: '学历', dataIndex: 'education', key: 'education', width: 100 },
  { title: '工种', dataIndex: 'jobType', key: 'jobType', width: 150 },
]

// 检测单位从业人员列表表头
const testingStaffColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '所属单位', dataIndex: 'unit', key: 'unit', width: 200 },
  { title: '姓名', dataIndex: 'name', key: 'name', width: 100 },
  { title: '身份证号码', dataIndex: 'idCard', key: 'idCard', width: 180 },
  { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 120 },
  { title: '性别', dataIndex: 'gender', key: 'gender', width: 80 },
  { title: '学历', dataIndex: 'education', key: 'education', width: 100 },
  { title: '工种', dataIndex: 'jobType', key: 'jobType', width: 100 },
  {
    title: '资质证信息',
    key: 'qualification',
    children: [
      { title: '职称专业', dataIndex: 'titleMajor', key: 'titleMajor', width: 120 },
      { title: '职称等级', dataIndex: 'titleLevel', key: 'titleLevel', width: 120 },
      { title: '操作', key: 'titleAction', width: 80, scopedSlots: { customRender: 'titleAction' } },
      { title: '状态', dataIndex: 'titleStatus', key: 'titleStatus', width: 100 },
      { title: '证书名称', dataIndex: 'certName', key: 'certName', width: 130 },
      { title: '证书编号', dataIndex: 'certNo', key: 'certNo', width: 130 },
      { title: '操作', key: 'certAction', width: 80, scopedSlots: { customRender: 'certAction' } },
      { title: '状态', dataIndex: 'certStatus', key: 'certStatus', width: 100 },
    ],
  },
]

// 安全评估单位从业人员列表表头
const assessmentStaffColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '所属单位', dataIndex: 'unit', key: 'unit', width: 200 },
  { title: '姓名', dataIndex: 'name', key: 'name', width: 100 },
  { title: '身份证号码', dataIndex: 'idCard', key: 'idCard', width: 180 },
  { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 120 },
  { title: '性别', dataIndex: 'gender', key: 'gender', width: 80 },
  { title: '学历', dataIndex: 'education', key: 'education', width: 100 },
  { title: '工种', dataIndex: 'jobType', key: 'jobType', width: 100 },
  {
    title: '资质证信息',
    key: 'qualification',
    children: [
      { title: '职称专业', dataIndex: 'titleMajor', key: 'titleMajor', width: 120 },
      { title: '职称等级', dataIndex: 'titleLevel', key: 'titleLevel', width: 120 },
      { title: '操作', key: 'titleAction', width: 80, scopedSlots: { customRender: 'titleAction' } },
      { title: '状态', dataIndex: 'titleStatus', key: 'titleStatus', width: 100 },
      { title: '证书名称', dataIndex: 'certName', key: 'certName', width: 130 },
      { title: '证书编号', dataIndex: 'certNo', key: 'certNo', width: 130 },
      { title: '操作', key: 'certAction', width: 80, scopedSlots: { customRender: 'certAction' } },
      { title: '状态', dataIndex: 'certStatus', key: 'certStatus', width: 100 },
    ],
  },
]

// 辅助函数：生成企业单位列表数据
function generateMaintenanceUnits() {
  const units: any[] = []
  const cityMap: Record<string, { count: number; prefix: string }> = {
    '杭州市': { count: 28, prefix: '杭州' },
    '宁波市': { count: 18, prefix: '宁波' },
    '温州市': { count: 15, prefix: '温州' },
    '绍兴市': { count: 12, prefix: '绍兴' },
    '湖州市': { count: 10, prefix: '湖州' },
    '嘉兴市': { count: 11, prefix: '嘉兴' },
    '金华市': { count: 13, prefix: '金华' },
    '衢州市': { count: 6, prefix: '衢州' },
    '台州市': { count: 8, prefix: '台州' },
    '丽水市': { count: 4, prefix: '丽水' },
    '舟山市': { count: 3, prefix: '舟山' },
  }
  let id = 1
  for (const [cityName, data] of Object.entries(cityMap)) {
    for (let i = 0; i < data.count; i++) {
      const status = Math.random() > 0.1 ? '启用' : '停用'
      units.push({
        region: cityName,
        name: `${data.prefix}市政养护${i + 1}号单位`,
        creditCode: `9133${String(id).padStart(10, '0')}MA${Math.floor(Math.random() * 100000000)}`,
        address: `浙江省${cityName.replace('市', '')}某街道${i + 1}号`,
        legalPerson: `法人${id}`,
        legalContact: `138${String(id).padStart(8, '0')}`,
        unitLeader: `负责人${id}`,
        leaderContact: `139${String(id).padStart(8, '0')}`,
        dailyContact: `联系人${id}`,
        contactPhone: `137${String(id).padStart(8, '0')}`,
        status,
        industryUnit: `${cityName.replace('市', '')}住建局`,
        remark: '',
      })
      id++
    }
  }
  return units
}

function generateTestingUnits() {
  const units: any[] = []
  const cityMap: Record<string, { count: number; prefix: string }> = {
    '杭州市': { count: 12, prefix: '杭州' },
    '宁波市': { count: 8, prefix: '宁波' },
    '温州市': { count: 6, prefix: '温州' },
    '绍兴市': { count: 5, prefix: '绍兴' },
    '湖州市': { count: 4, prefix: '湖州' },
    '嘉兴市': { count: 3, prefix: '嘉兴' },
    '金华市': { count: 3, prefix: '金华' },
    '衢州市': { count: 2, prefix: '衢州' },
    '台州市': { count: 1, prefix: '台州' },
    '丽水市': { count: 1, prefix: '丽水' },
    '舟山市': { count: 0, prefix: '舟山' },
  }
  let id = 1
  for (const [cityName, data] of Object.entries(cityMap)) {
    for (let i = 0; i < data.count; i++) {
      const status = Math.random() > 0.1 ? '启用' : '停用'
      units.push({
        region: cityName,
        name: `${data.prefix}工程质量检测${i + 1}中心`,
        creditCode: `9133${String(id).padStart(10, '0')}TEST${Math.floor(Math.random() * 100000000)}`,
        address: `浙江省${cityName.replace('市', '')}检测路${i + 1}号`,
        legalPerson: `检测法人${id}`,
        legalContact: `138${String(10000000 + id).slice(1)}`,
        unitLeader: `检测负责人${id}`,
        leaderContact: `139${String(10000000 + id).slice(1)}`,
        dailyContact: `检测联系人${id}`,
        contactPhone: `137${String(10000000 + id).slice(1)}`,
        status,
        industryUnit: `${cityName.replace('市', '')}交通局`,
        remark: '',
      })
      id++
    }
  }
  return units
}

function generateAssessmentUnits() {
  const units: any[] = []
  const cityMap: Record<string, { count: number; prefix: string }> = {
    '杭州市': { count: 8, prefix: '杭州' },
    '宁波市': { count: 6, prefix: '宁波' },
    '温州市': { count: 5, prefix: '温州' },
    '绍兴市': { count: 3, prefix: '绍兴' },
    '湖州市': { count: 3, prefix: '湖州' },
    '嘉兴市': { count: 2, prefix: '嘉兴' },
    '金华市': { count: 2, prefix: '金华' },
    '衢州市': { count: 1, prefix: '衢州' },
    '台州市': { count: 1, prefix: '台州' },
    '丽水市': { count: 1, prefix: '丽水' },
    '舟山市': { count: 0, prefix: '舟山' },
  }
  const verifyStatusOptions = ['无需校验', '未校验', '校验中', '校验成功', '校验失败']
  let id = 1
  for (const [cityName, data] of Object.entries(cityMap)) {
    for (let i = 0; i < data.count; i++) {
      const status = Math.random() > 0.1 ? '启用' : '停用'
      const verifyStatus = verifyStatusOptions[Math.floor(Math.random() * verifyStatusOptions.length)]
      units.push({
        region: cityName,
        name: `${data.prefix}安全评估${i + 1}事务所`,
        creditCode: `9133${String(id).padStart(10, '0')}ASSESS${Math.floor(Math.random() * 100000000)}`,
        address: `浙江省${cityName.replace('市', '')}评估大道${i + 1}号`,
        legalPerson: `评估法人${id}`,
        legalContact: `138${String(20000000 + id).slice(1)}`,
        unitLeader: `评估负责人${id}`,
        leaderContact: `139${String(20000000 + id).slice(1)}`,
        dailyContact: `评估联系人${id}`,
        contactPhone: `137${String(20000000 + id).slice(1)}`,
        status,
        verifyStatus,
        hasCertificate: Math.random() > 0.3,
        industryUnit: `${cityName.replace('市', '')}安监局`,
        remark: '',
      })
      id++
    }
  }
  return units
}

// 日常养护单位列表数据（128个）
const maintenanceUnitList = generateMaintenanceUnits()

// 检测单位列表数据（45个）
const testingUnitList = generateTestingUnits()

// 安全评估单位列表数据（32个）
const assessmentUnitList = generateAssessmentUnits()

// 总体态势 - 隐患排查页签
const trendHazardTab = ref<'road' | 'bridge' | 'tunnel'>('road')

// 总体态势 - 风险隐患表和提示单弹窗
const showTrendRiskModal = ref(false)
const trendRiskTab = ref<'road' | 'bridge' | 'tunnel'>('road')

// 总体态势 - 项目管理数据（按道路、桥梁、隧道分类）
const trendProjectData = {
  road: {
    totalProjects: 89,  // 项目总数
    preliminaryProjects: 23,  // 前期数量
    ongoingProjects: 45,  // 已开工数量
    completedProjects: 21,  // 已完工数量
    planRebuildLength: '125.6',  // 计划改造道路长度
    completedRebuildLength: '89.3',  // 已完成改造道路长度
    planNewLength: '78.4',  // 计划新建道路长度
    completedNewLength: '56.2',  // 已完成新建道路长度
    totalInvestment: '12500',  // 项目总投资（万元）
    completedInvestment: '8900'  // 累计完成投资（万元）
  },
  bridge: {
    totalProjects: 56,  // 项目总数
    preliminaryProjects: 15,  // 前期数量
    ongoingProjects: 28,  // 已开工数量
    completedProjects: 13,  // 已完工数量
    planRebuildLength: '45.8',  // 计划改造桥梁长度
    completedRebuildLength: '32.1',  // 已完成改造桥梁长度
    planNewLength: '28.6',  // 计划新建桥梁长度
    completedNewLength: '19.4',  // 已完成新建桥梁长度
    totalInvestment: '8600',  // 项目总投资（万元）
    completedInvestment: '5800'  // 累计完成投资（万元）
  },
  tunnel: {
    totalProjects: 32,  // 项目总数
    preliminaryProjects: 8,  // 前期数量
    ongoingProjects: 16,  // 已开工数量
    completedProjects: 8,  // 已完工数量
    planRebuildLength: '18.2',  // 计划改造隧道长度
    completedRebuildLength: '12.5',  // 已完成改造隧道长度
    planNewLength: '15.3',  // 计划新建隧道长度
    completedNewLength: '9.8',  // 已完成新建隧道长度
    totalInvestment: '5200',  // 项目总投资（万元）
    completedInvestment: '3400'  // 累计完成投资（万元）
  }
}

// 项目管理页面 - 改造项目数据（问题设施改造统计）
interface RebuildDataItem {
  pendingProjectCount: number
  pendingRoadCount?: number
  pendingBridgeCount?: number
  pendingTunnelCount?: number
  pendingLength?: number
  pendingCount?: number
  completedLength?: number
  completedCount: number
  completionRate: number
  totalInvestment: string
  yearPlanInvestment: string
  completedInvestment: string
}

const projectRebuildData: Record<string, RebuildDataItem> = {
  road: {
    pendingProjectCount: 125,  // 待改造道路项目数
    pendingRoadCount: 347,  // 待改造道路数
    pendingLength: 125.6,  // 待改造道路长度
    completedLength: 89.3,  // 已完成改造道路长度
    completionRate: 71.1,  // 完成率
    totalInvestment: '12500',  // 总投资
    yearPlanInvestment: '8900',  // 本年度计划投资
    completedInvestment: '6200'  // 累计完成投资
  },
  bridge: {
    pendingProjectCount: 125,  // 待改造桥梁项目数
    pendingBridgeCount: 347,  // 待改造桥梁数
    pendingCount: 46,  // 待改造桥梁数
    completedCount: 32,  // 已完成座数
    completionRate: 70.1,  // 完成率
    totalInvestment: '8600',  // 总投资
    yearPlanInvestment: '5800',  // 本年度计划投资
    completedInvestment: '4100'  // 累计完成投资
  },
  tunnel: {
    pendingProjectCount: 28,  // 待改造隧道项目数
    pendingTunnelCount: 18,  // 待改造隧道数
    pendingCount: 18,  // 待改造隧道数
    completedCount: 13,  // 已完成座数
    completionRate: 68.7,  // 完成率
    totalInvestment: '5300',  // 总投资
    yearPlanInvestment: '3400',  // 本年度计划投资
    completedInvestment: '2300'  // 累计完成投资
  }
}

// 项目管理页面 - 新建项目数据（新建设施统计）
const projectNewData = {
  road: {
    newProjectCount: 78,  // 新建道路项目数
    planNewRoadCount: 156,  // 计划新增道路数
    planNewLength: '78.4',  // 计划新建道路长度
    completedNewLength: '56.2',  // 已完成新建道路长度
    completionRate: 71.7,  // 完成率
    totalInvestment: '12500',  // 总投资
    yearPlanInvestment: '8900',  // 本年度计划投资
    completedInvestment: '6200'  // 累计完成投资
  },
  bridge: {
    newProjectCount: 28,  // 新建桥梁项目数
    planNewLength: 29,  // 计划新建桥梁数（座）
    completedNewLength: 19,  // 已完成新建桥梁数（座）
    completionRate: 67.8,  // 完成率
    totalInvestment: '8600',  // 总投资
    yearPlanInvestment: '5800',  // 本年度计划投资
    completedInvestment: '4100'  // 累计完成投资
  },
  tunnel: {
    newProjectCount: 15,  // 新建隧道项目数
    planNewLength: 15,  // 计划新建隧道数（座）
    completedNewLength: 10,  // 已完成新建隧道数（座）
    completionRate: 64.1,  // 完成率
    totalInvestment: '5200',  // 总投资
    yearPlanInvestment: '3400',  // 本年度计划投资
    completedInvestment: '2300'  // 累计完成投资
  }
}

// 总览页面数据
const summaryData = {
  // 设施概况
  facility: {
    roadLength: '1,256.8',  // 道路总长(km)
    bridgeCount: '3,908',  // 桥梁总数(座)
    tunnelCount: '436'  // 隧道总数(座)
  },
  // 机构人员
  org: {
    maintenanceOrgCount: 156,  // 日常养护单位数
    maintenancePersonnel: 2345,  // 从业人员总数
    maintenanceOnDuty: 1876,  // 今日在岗人数
    testingOrgCount: 78,  // 检测单位数
    testingPersonnel: 1234,  // 从业人员总数
    assessmentOrgCount: 52,  // 安全评估单位数
    assessmentPersonnel: 876  // 从业人员总数
  },
  // 安全动态（总览）
  safety: {
    totalProblems: 1520,  // 问题总数
    resolved: 1086,  // 整改数
    todayNewProblems: 100,  // 今日新增问题数
    todayResolved: 72  // 今日整改数
  },
  // 安全评估（总览）
  assessment: {
    shouldAssess: 480,  // 应评数
    assessed: 444,  // 已评数
    completionRate: '92.5'  // 评估完成率
  },
  // 设施检测（总览）
  detection: {
    completionRate: '88.6',  // 检测完成率
    gradeDRoad: 125.8,  // D级道路(km)
    deRisks: 312,  // D、E级/不合格桥梁(座)
    deTunnels: 45  // D、E级隧道(座)
  },
  // 项目管理（总览）
  project: {
    totalProjects: 177,  // 项目总数
    preliminaryProjects: 42,  // 前期数量
    ongoingProjects: 86,  // 已开工数量
    completedProjects: 49,  // 已完工数量
    totalInvestment: '26300',  // 项目总投资(万元)
    completedInvestment: '12600'  // 累计完成投资(万元)
  }
}

// 总览页面 - 地图下方结构安全报警列表
const summaryStructureAlertList = [
  { district: '杭州市西湖区', deviceName: '钱塘江大桥应变设备', facilityName: '钱塘江大桥', monitorItem: '应变', pointCode: 'MC-001', alertContent: '应变值超过阈值', pointName: '主跨1/4截面应变监测点', alertValue: '2.15', alertLevel: 1, alertLevelText: '一级', alertStartTime: '2026-05-12 08:30:00', alertEndTime: '2026-05-12 14:20:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-05-13 10:00:00', handler: '张伟' },
  { district: '越城区', deviceName: '新型GNSS', facilityName: '常禧桥', monitorItem: '北位移', pointCode: 'MC-002', alertContent: '位移值超过预警线', pointName: '西侧拱顶-GNSS', alertValue: '11.9mm', alertLevel: 1, alertLevelText: '一级', alertStartTime: '2026-08-04 18:00', alertEndTime: '2026-08-05 03:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-08-05 08:00', handler: '系统消警' },
  { district: '越城区', deviceName: '新型GNSS', facilityName: '常禧桥', monitorItem: '北位移', pointCode: 'MC-003', alertContent: '位移值持续增大', pointName: '西侧拱顶-GNSS', alertValue: '11.5mm', alertLevel: 2, alertLevelText: '二级', alertStartTime: '2026-08-04 23:00', alertEndTime: '2026-08-05 03:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-08-05 09:00', handler: '系统消警' },
  { district: '越城区', deviceName: '应变计', facilityName: '常禧桥', monitorItem: '应变', pointCode: 'MC-005', alertContent: '应变异常波动', pointName: '西侧拱顶-YB', alertValue: '24658.36με', alertLevel: 1, alertLevelText: '一级', alertStartTime: '2026-08-04 20:00', alertEndTime: '', status: '待处置', handleContent: '', disposalTime: '', handler: '' },
  { district: '越城区', deviceName: '新型GNSS', facilityName: '常禧桥', monitorItem: '东位移', pointCode: 'MC-006', alertContent: '东向位移超限', pointName: '东侧拱顶-GNSS', alertValue: '12.1mm', alertLevel: 1, alertLevelText: '一级', alertStartTime: '2026-08-04 14:00', alertEndTime: '2026-08-04 16:00', status: '已处置', handleContent: '累计变化量报警消除', disposalTime: '2026-08-04 17:00', handler: '系统消警' },
]

// 总览页面 - 地图下方称重报警列表
const summaryWeighAlertList = [
  { city: '杭州市萧山区', plateNo: '浙A·12345', station: '景御桥', passTime: '2026-09-24 08:32:15', totalWeight: 52.5, overWeight: 2.5, overRate: '5.0', speed: 65, status: '超重', disposalStatus: '已处置', disposalContent: '已通知车主整改', disposalTime: '2026-09-24 09:00', disposalHandler: '张三' },
  { city: '金华市婺城区', plateNo: '浙G·33211', station: '临丁桥东向西', passTime: '2026-09-24 10:05:22', totalWeight: 61.8, overWeight: 11.8, overRate: '23.6', speed: 58, status: '超重', disposalStatus: '待处置', disposalContent: '/', disposalTime: '/', disposalHandler: '/' },
  { city: '嘉兴市南湖区', plateNo: '浙F·22345', station: '石祥路西向东', passTime: '2026-09-24 14:50:33', totalWeight: 58.2, overWeight: 8.2, overRate: '16.4', speed: 55, status: '超重', disposalStatus: '已处置', disposalContent: '已记录并放行', disposalTime: '2026-09-24 15:30', disposalHandler: '李四' },
  { city: '杭州市西湖区', plateNo: '浙A·67890', station: '文三路桥', passTime: '2026-09-24 16:20:10', totalWeight: 48.3, overWeight: 1.3, overRate: '2.8', speed: 70, status: '超重', disposalStatus: '已处置', disposalContent: '已劝返', disposalTime: '2026-09-24 16:45', disposalHandler: '王五' },
  { city: '宁波市鄞州区', plateNo: '浙B·11223', station: '天童路桥', passTime: '2026-09-24 18:15:45', totalWeight: 53.7, overWeight: 3.7, overRate: '7.4', speed: 62, status: '超重', disposalStatus: '待处置', disposalContent: '/', disposalTime: '/', disposalHandler: '/' },
]

// 总览页面 - 地图下方防撞报警列表
const summaryCollisionAlertList = [
  { region: '绍兴市越城区', facilityName: '昌安立交桥', shipNo: '浙海货001', shipName: '远航一号', passTime: '2026-06-08 08:15:32', triggerPos: '主通航孔北侧', status: '超高', disposalStatus: '已处置', disposalContent: '已通知船主整改', doneTime: '2026-06-08 10:00', handler: '张三' },
  { region: '绍兴市越城区', facilityName: '常禧桥', shipNo: '浙绍货002', shipName: '顺达三号', passTime: '2026-06-08 09:45:18', triggerPos: '辅通航孔东侧', status: '偏航', disposalStatus: '待处置', disposalContent: '/', doneTime: '/', handler: '/' },
  { region: '杭州市上城区', facilityName: '武林桥', shipNo: '浙海客005', shipName: '快速渡轮', passTime: '2026-06-08 11:20:55', triggerPos: '主通航孔南侧', status: '超高', disposalStatus: '已处置', disposalContent: '已记录并放行', doneTime: '2026-06-08 12:00', handler: '李四' },
  { region: '杭州市西湖区', facilityName: '文晖大桥', shipNo: '浙海货056', shipName: '运输六号', passTime: '2026-06-08 14:30:42', triggerPos: '辅通航孔西侧', status: '偏航', disposalStatus: '待处置', disposalContent: '/', doneTime: '/', handler: '/' },
  { region: '宁波市海曙区', facilityName: '灵桥', shipNo: '浙海客010', shipName: '观光八号', passTime: '2026-06-07 10:35:18', triggerPos: '主通航孔北侧', status: '超高', disposalStatus: '已处置', disposalContent: '已劝返', doneTime: '2026-06-07 11:00', handler: '王五' },
]

// 总览页面 - 地图下方日常巡检隐患列表
const summaryInspectionAlertList = [
  { city: '杭州市西湖区', reportTime: '2026-05-20 09:30', scene: '道路检查', facilityName: '杭州市西湖区文三路路段', inspector: '张三', reportContent: '路面出现多处裂缝，长度约15米，宽度约2cm，存在安全隐患', hazardLevel: '较大隐患', status: '已整改' },
  { city: '宁波市鄞州区', reportTime: '2026-05-27 14:15', scene: '桥梁检查', facilityName: '宁波市鄞州区甬江大桥', inspector: '王五', reportContent: '桥梁伸缩缝处出现渗水现象，下部结构有水渍', hazardLevel: '重大隐患', status: '待整改' },
  { city: '温州市鹿城区', reportTime: '2026-06-01 10:45', scene: '隧道检查', facilityName: '温州市鹿城区大罗山隧道', inspector: '赵六', reportContent: '隧道内照明灯具损坏3处，能见度不足', hazardLevel: '一般隐患', status: '待整改' },
  { city: '绍兴市越城区', reportTime: '2026-06-02 08:20', scene: '道路检查', facilityName: '绍兴市越城区解放路主干道', inspector: '钱七', reportContent: '道路标线磨损严重，部分路段已无法辨识', hazardLevel: '较大隐患', status: '已整改' },
  { city: '湖州市吴兴区', reportTime: '2026-06-03 16:30', scene: '桥梁检查', facilityName: '湖州市吴兴区苕溪桥', inspector: '周九', reportContent: '桥面护栏有2处松动，存在行人安全风险', hazardLevel: '一般隐患', status: '待整改' },
  { city: '嘉兴市南湖区', reportTime: '2026-04-15 11:00', scene: '隧道检查', facilityName: '嘉兴市南湖区南湖隧道', inspector: '吴十', reportContent: '隧道内壁出现渗水裂缝，长约3米', hazardLevel: '重大隐患', status: '待整改' },
  { city: '金华市婺城区', reportTime: '2026-06-05 09:00', scene: '桥梁检查', facilityName: '金华市婺城区婺江大桥', inspector: '郑十一', reportContent: '桥墩表面存在混凝土剥落，面积约0.5平方米', hazardLevel: '较大隐患', status: '已整改' },
  { city: '衢州市柯城区', reportTime: '2026-06-06 14:30', scene: '道路检查', facilityName: '衢州市柯城区衢江路', inspector: '王十二', reportContent: '道路井盖下沉4处，车辆经过有明显颠簸', hazardLevel: '一般隐患', status: '待整改' },
  { city: '舟山市定海区', reportTime: '2026-06-07 10:15', scene: '桥梁检查', facilityName: '舟山市定海区跨海大桥', inspector: '李十三', reportContent: '桥梁支座老化开裂，需更换处理', hazardLevel: '重大隐患', status: '待整改' },
  { city: '台州市椒江区', reportTime: '2026-06-08 15:45', scene: '隧道检查', facilityName: '台州市椒江区白云隧道', inspector: '陈十四', reportContent: '隧道排水沟堵塞，雨天存在积水隐患', hazardLevel: '一般隐患', status: '已整改' },
]

// 查看结构安全报警详情
const summaryIotAlertDetailVisible = ref(false)
const summaryCurrentIotAlert = ref<any>(null)
function viewSummaryIotAlertDetail(item: any) {
  summaryCurrentIotAlert.value = item
  summaryIotAlertDetailVisible.value = true
}

// 查看称重报警详情
const summaryWeighDetailVisible = ref(false)
const summaryWeighDetailRecord = ref<any>({})
function viewSummaryWeighDetail(record: any) {
  summaryWeighDetailRecord.value = record
  summaryWeighDetailVisible.value = true
}

// 查看防撞报警详情
const summaryCollisionDetailVisible = ref(false)
const summaryCollisionDetailRecord = ref<any>({})
function viewSummaryCollisionDetail(record: any) {
  summaryCollisionDetailRecord.value = record
  summaryCollisionDetailVisible.value = true
}

// 查看日常巡检详情
function viewInspectionAlertDetail(item: any) {
  console.log('查看日常巡检详情:', item)
}

// 项目管理页面 - 地图上方指标数据
const projectOverviewData = {
  totalProjects: 209,  // 项目总数
  preliminaryProjects: 38,  // 前期数量
  ongoingProjects: 152,  // 已开工数量
  completedProjects: 57,  // 已完工数量
  totalInvestment: '26300',  // 项目总投资
  yearPlanInvestment: '18100',  // 本年度计划投资
  completedInvestment: '12600'  // 累计完成投资
}

// 项目管理页面 - 各市项目统计数据（根据当前高亮模块动态切换）
const cityProjectStats = computed(() => {
  const stats: Record<string, { total: number; preliminary: number; ongoing: number }> = {}
  
  // 根据当前高亮模块返回不同的数据
  switch (projectActiveModule.value) {
    case 'investment':
      // 投资概况：项目总投资、本年度计划投资
      cities.forEach(city => {
        stats[city.name + '市'] = {
          total: Math.floor(Math.random() * 8000) + 4000,  // 项目总投资（万元）
          preliminary: 0,
          ongoing: Math.floor(Math.random() * 6000) + 2000  // 本年度计划投资（万元）
        }
      })
      break
    case 'preliminary':
      // 项目前期：项目总投资、本年度计划投资
      cities.forEach(city => {
        stats[city.name + '市'] = {
          total: Math.floor(Math.random() * 8000) + 4000,  // 项目总投资（万元）
          preliminary: 0,
          ongoing: Math.floor(Math.random() * 6000) + 2000  // 本年度计划投资（万元）
        }
      })
      break
    case 'ops-road':
      // 运维项目-道路：计划改造长度、已完成改造长度
      cities.forEach(city => {
        stats[city.name + '市'] = {
          total: Math.floor(Math.random() * 80) + 40,  // 计划改造道路长度（公里）
          preliminary: Math.floor(Math.random() * 20) + 5,  // 前期道路长度（公里）
          ongoing: Math.floor(Math.random() * 60) + 20  // 已完成改造道路长度（公里）
        }
      })
      break
    case 'ops-bridge':
      // 运维项目-桥梁：计划改造数、已完成改造数
      cities.forEach(city => {
        stats[city.name + '市'] = {
          total: Math.floor(Math.random() * 30) + 10,  // 计划改造桥梁数（座）
          preliminary: Math.floor(Math.random() * 8) + 2,   // 前期桥梁数（座）
          ongoing: Math.floor(Math.random() * 20) + 5   // 已完成改造桥梁数（座）
        }
      })
      break
    case 'ops-tunnel':
      // 运维项目-隧道：计划改造数、已完成改造数
      cities.forEach(city => {
        stats[city.name + '市'] = {
          total: Math.floor(Math.random() * 15) + 5,  // 计划改造隧道数（座）
          preliminary: Math.floor(Math.random() * 5) + 1,   // 前期隧道数（座）
          ongoing: Math.floor(Math.random() * 10) + 2  // 已完成改造隧道数（座）
        }
      })
      break
    case 'new-road':
      // 新建项目-道路：计划新建长度、已完成新建长度
      cities.forEach(city => {
        stats[city.name + '市'] = {
          total: Math.floor(Math.random() * 50) + 25,  // 计划新建道路长度（公里）
          preliminary: Math.floor(Math.random() * 15) + 5,  // 前期道路长度（公里）
          ongoing: Math.floor(Math.random() * 40) + 15  // 已完成新建道路长度（公里）
        }
      })
      break
    case 'new-bridge':
      // 新建项目-桥梁：计划新建数、已完成新建数
      cities.forEach(city => {
        stats[city.name + '市'] = {
          total: Math.floor(Math.random() * 20) + 8,  // 计划新建桥梁数（座）
          preliminary: Math.floor(Math.random() * 6) + 2,  // 前期桥梁数（座）
          ongoing: Math.floor(Math.random() * 15) + 4  // 已完成新建桥梁数（座）
        }
      })
      break
    case 'new-tunnel':
      // 新建项目-隧道：计划新建数、已完成新建数
      cities.forEach(city => {
        stats[city.name + '市'] = {
          total: Math.floor(Math.random() * 12) + 4,  // 计划新建隧道数（座）
          preliminary: Math.floor(Math.random() * 4) + 1,   // 前期隧道数（座）
          ongoing: Math.floor(Math.random() * 8) + 2   // 已完成新建隧道数（座）
        }
      })
      break
    default:
      // 默认显示项目总数和在建数量
      cities.forEach(city => {
        const total = Math.floor(Math.random() * 30) + 15
        const preliminary = Math.floor(Math.random() * 8) + 2   // 前期数量
        const ongoing = Math.floor(Math.random() * 20) + 5
        stats[city.name + '市'] = { total, preliminary, ongoing }
      })
  }
  
  return stats
})

const maxProjectValue = computed(() => {
  let max = 0
  Object.values(cityProjectStats.value).forEach(data => {
    if (data.total > max) max = data.total
    if (data.ongoing > max) max = data.ongoing
  })
  return max || 1
})

// 项目管理页面 - 悬浮提示框状态
const showProjectTip = ref(false)
const currentProjectTooltipCity = ref('')
const currentProjectTooltipData = ref<{ total: number; preliminary: number; ongoing: number } | null>(null)
const projectTooltipX = ref(0)
const projectTooltipY = ref(0)

// 项目管理页面 - Tooltip标签（根据当前模块动态显示）
const projectTooltipLabels = computed(() => {
  switch (projectActiveModule.value) {
    case 'investment':
      return { total: '项目总投资（万元）', ongoing: '本年度计划投资（万元）' }
    case 'preliminary':
      return { total: '项目总投资（万元）', ongoing: '本年度计划投资（万元）' }
    case 'ops-road':
      return { total: '计划改造道路长度（公里）', ongoing: '已完成改造道路长度（公里）' }
    case 'ops-bridge':
      return { total: '计划改造桥梁数（座）', ongoing: '已完成改造桥梁数（座）' }
    case 'ops-tunnel':
      return { total: '计划改造隧道数（座）', ongoing: '已完成改造隧道数（座）' }
    case 'new-road':
      return { total: '计划新建道路长度（公里）', ongoing: '已完成新建道路长度（公里）' }
    case 'new-bridge':
      return { total: '计划新建桥梁数（座）', ongoing: '已完成新建桥梁数（座）' }
    case 'new-tunnel':
      return { total: '计划新建隧道数（座）', ongoing: '已完成新建隧道数（座）' }
    default:
      return { total: '项目总数（个）', ongoing: '已开工数量（个）' }
  }
})

// 项目管理页面 - 地图样式切换
const projectMapStyle = ref<'standard' | 'satellite'>('standard')
const showProjectCityDropdown = ref(false)
const projectCurrentCity = ref('浙江省')

// 项目管理页面 - 视图模式（map: 地图视图, list: 列表视图）
const projectViewMode = ref<'map' | 'list'>('map')

// 切换项目管理页面地图类型
function toggleProjectMapType() {
  projectMapStyle.value = projectMapStyle.value === 'standard' ? 'satellite' : 'standard'
}

// 选择项目管理页面城市
function selectProjectCity(city: string) {
  projectCurrentCity.value = city
  showProjectCityDropdown.value = false
}

// 切换项目管理页面视图（地图/列表）
function toggleProjectView() {
  projectViewMode.value = projectViewMode.value === 'map' ? 'list' : 'map'
}

// 项目管理页面 - 运维项目列表数据
const opsProjectList = ref([
  { id: 1, region: '杭州市', name: '文一路改造工程', type: '道路运维', status: '已开工', lng: 120.1538, lat: 30.2741, path: [[120.1438, 30.2641], [120.1538, 30.2741], [120.1638, 30.2841]] },
  { id: 2, region: '杭州市', name: '秋石高架桥加固工程', type: '桥梁运维', status: '前期', lng: 120.1695, lat: 30.2865, path: [[120.1595, 30.2765], [120.1695, 30.2865], [120.1795, 30.2965]] },
  { id: 3, region: '宁波市', name: '中山路快速化改造', type: '道路运维', status: '已完工', lng: 121.5440, lat: 29.8683, path: [[121.5340, 29.8583], [121.5440, 29.8683], [121.5540, 29.8783]] },
  { id: 4, region: '温州市', name: '江大桥维修工程', type: '桥梁运维', status: '已开工', lng: 120.6994, lat: 28.0006, path: [[120.6894, 27.9906], [120.6994, 28.0006], [120.7094, 28.0106]] },
  { id: 5, region: '绍兴市', name: '萧山机场隧道修缮工程', type: '隧道运维', status: '前期', lng: 120.5822, lat: 30.2285, path: [[120.5722, 30.2185], [120.5822, 30.2285], [120.5922, 30.2385]] },
  { id: 6, region: '湖州市', name: '杭宁高速路面养护', type: '道路运维', status: '已完工', lng: 120.0933, lat: 30.8946, path: [[120.0833, 30.8846], [120.0933, 30.8946], [120.1033, 30.9046]] },
  { id: 7, region: '嘉兴市', name: '钱江三桥加固', type: '桥梁运维', status: '已开工', lng: 120.7555, lat: 30.7467, path: [[120.7455, 30.7367], [120.7555, 30.7467], [120.7655, 30.7567]] },
  { id: 8, region: '金华市', name: '义乌隧道维护', type: '隧道运维', status: '前期', lng: 120.0759, lat: 29.3089, path: [[120.0659, 29.2989], [120.0759, 29.3089], [120.0859, 29.3189]] },
])

// 项目管理页面 - 新建项目列表数据
const newProjectList = ref([
  { id: 1, region: '杭州市', name: '文一路延伸工程', type: '道路新建', status: '已开工', lng: 120.1420, lat: 30.2680, path: [[120.1320, 30.2580], [120.1420, 30.2680], [120.1520, 30.2780]] },
  { id: 2, region: '杭州市', name: '秋石高架桥新建工程', type: '桥梁新建', status: '已完工', lng: 120.1750, lat: 30.2920, path: [[120.1650, 30.2820], [120.1750, 30.2920], [120.1850, 30.3020]] },
  { id: 3, region: '宁波市', name: '环城南路快速路', type: '道路新建', status: '前期', lng: 121.5580, lat: 29.8520, path: [[121.5480, 29.8420], [121.5580, 29.8520], [121.5680, 29.8620]] },
  { id: 4, region: '温州市', name: '瓯江新城大桥', type: '桥梁新建', status: '已开工', lng: 120.7150, lat: 28.0180, path: [[120.7050, 28.0080], [120.7150, 28.0180], [120.7250, 28.0280]] },
  { id: 5, region: '绍兴市', name: '萧山新建隧道', type: '隧道新建', status: '前期', lng: 120.5980, lat: 30.2450, path: [[120.5880, 30.2350], [120.5980, 30.2450], [120.6080, 30.2550]] },
  { id: 6, region: '湖州市', name: '湖杭高速连接线', type: '道路新建', status: '已完工', lng: 120.1080, lat: 30.9120, path: [[120.0980, 30.9020], [120.1080, 30.9120], [120.1180, 30.9220]] },
  { id: 7, region: '嘉兴市', name: '钱江新城大桥', type: '桥梁新建', status: '已开工', lng: 120.7720, lat: 30.7620, path: [[120.7620, 30.7520], [120.7720, 30.7620], [120.7820, 30.7720]] },
  { id: 8, region: '金华市', name: '金义东市域铁路隧道', type: '隧道新建', status: '前期', lng: 120.0920, lat: 29.3250, path: [[120.0820, 29.3150], [120.0920, 29.3250], [120.1020, 30.3350]] },
])

// 项目管理页面 - 运维项目统计
const opsProjectStats = computed(() => {
  const total = opsProjectList.value.length
  const early = opsProjectList.value.filter(p => p.status === '前期').length
  const started = opsProjectList.value.filter(p => p.status === '已开工').length
  const completed = opsProjectList.value.filter(p => p.status === '已完工').length
  return { total, early, started, completed }
})

// 项目管理页面 - 新建项目统计
const newProjectStats = computed(() => {
  const total = newProjectList.value.length
  const early = newProjectList.value.filter(p => p.status === '前期').length
  const started = newProjectList.value.filter(p => p.status === '已开工').length
  const completed = newProjectList.value.filter(p => p.status === '已完工').length
  return { total, early, started, completed }
})

// 获取状态样式类
function getStatusClass(status: string): string {
  switch (status) {
    case '前期': return 'early'
    case '已开工': return 'started'
    case '已完工': return 'completed'
    default: return ''
  }
}

// 项目管理页面 - 详情弹窗状态
const showOpsRoadDetail = ref(false)
const showOpsBridgeDetail = ref(false)
const showOpsTunnelDetail = ref(false)
const showNewRoadDetail = ref(false)
const showNewBridgeDetail = ref(false)
const showNewTunnelDetail = ref(false)
const currentProjectDetail = ref<any>(null)
const progressExpanded = ref(true) // 进度信息默认展开

// 查看运维项目详情
function viewOpsProjectDetail(item: any) {
  currentProjectDetail.value = item
  if (item.type === '道路运维') {
    showOpsRoadDetail.value = true
  } else if (item.type === '桥梁运维') {
    showOpsBridgeDetail.value = true
  } else if (item.type === '隧道运维') {
    showOpsTunnelDetail.value = true
  }
}

// 查看新建项目详情
function viewNewProjectDetail(item: any) {
  currentProjectDetail.value = item
  if (item.type === '道路新建') {
    showNewRoadDetail.value = true
  } else if (item.type === '桥梁新建') {
    showNewBridgeDetail.value = true
  } else if (item.type === '隧道新建') {
    showNewTunnelDetail.value = true
  }
}

function showProjectTooltip(cityName: string, data: { total: number; preliminary: number; ongoing: number }, event: MouseEvent) {
  showProjectTip.value = true
  currentProjectTooltipCity.value = cityName.replace('市', '')
  currentProjectTooltipData.value = data
  const target = event.currentTarget as HTMLElement
  if (!target) return
  const targetRect = target.getBoundingClientRect()
  projectTooltipX.value = targetRect.right + 8
  projectTooltipY.value = targetRect.top + targetRect.height / 2 - 60
}

function hideProjectTooltip() {
  showProjectTip.value = false
  currentProjectTooltipCity.value = ''
  currentProjectTooltipData.value = null
}

// 隐患排查页签状态（道路、桥梁、隧道）
const hazardRoadView = ref<'chart' | 'list'>('chart')
const hazardBridgeView = ref<'chart' | 'list'>('chart')
const hazardTunnelView = ref<'chart' | 'list'>('chart')

// 隐患排查数据
const roadHazardData = [
  { city: '杭州市', total: 1095, completed: 912, incomplete: 183, overdue: 180 },
  { city: '宁波市', total: 560, completed: 468, incomplete: 92, overdue: 90 },
  { city: '温州市', total: 248, completed: 207, incomplete: 41, overdue: 40 },
  { city: '嘉兴市', total: 76, completed: 63, incomplete: 13, overdue: 13 },
  { city: '湖州市', total: 228, completed: 190, incomplete: 38, overdue: 37 },
  { city: '绍兴市', total: 378, completed: 315, incomplete: 63, overdue: 62 },
  { city: '金华市', total: 404, completed: 337, incomplete: 67, overdue: 66 },
  { city: '衢州市', total: 188, completed: 157, incomplete: 31, overdue: 30 },
  { city: '舟山市', total: 102, completed: 85, incomplete: 17, overdue: 17 },
  { city: '台州市', total: 344, completed: 287, incomplete: 57, overdue: 56 },
  { city: '丽水市', total: 211, completed: 176, incomplete: 35, overdue: 34 }
]

const bridgeHazardData = [
  { city: '杭州市', total: 538, completed: 448, incomplete: 90, overdue: 88 },
  { city: '宁波市', total: 452, completed: 377, incomplete: 75, overdue: 73 },
  { city: '温州市', total: 430, completed: 359, incomplete: 71, overdue: 70 },
  { city: '嘉兴市', total: 668, completed: 557, incomplete: 111, overdue: 109 },
  { city: '湖州市', total: 323, completed: 270, incomplete: 53, overdue: 52 },
  { city: '绍兴市', total: 538, completed: 449, incomplete: 89, overdue: 87 },
  { city: '金华市', total: 495, completed: 413, incomplete: 82, overdue: 80 },
  { city: '衢州市', total: 258, completed: 215, incomplete: 43, overdue: 42 },
  { city: '舟山市', total: 194, completed: 162, incomplete: 32, overdue: 31 },
  { city: '台州市', total: 463, completed: 386, incomplete: 77, overdue: 75 },
  { city: '丽水市', total: 301, completed: 251, incomplete: 50, overdue: 49 }
]

const tunnelHazardData = [
  { city: '杭州市', total: 27, completed: 22, incomplete: 5, overdue: 5 },
  { city: '宁波市', total: 22, completed: 18, incomplete: 4, overdue: 4 },
  { city: '温州市', total: 13, completed: 11, incomplete: 2, overdue: 2 },
  { city: '嘉兴市', total: 4, completed: 3, incomplete: 1, overdue: 1 },
  { city: '湖州市', total: 4, completed: 3, incomplete: 1, overdue: 1 },
  { city: '绍兴市', total: 6, completed: 5, incomplete: 1, overdue: 1 },
  { city: '金华市', total: 13, completed: 11, incomplete: 2, overdue: 2 },
  { city: '衢州市', total: 5, completed: 4, incomplete: 1, overdue: 1 },
  { city: '舟山市', total: 3, completed: 3, incomplete: 0, overdue: 0 },
  { city: '台州市', total: 9, completed: 7, incomplete: 2, overdue: 2 },
  { city: '丽水市', total: 5, completed: 4, incomplete: 1, overdue: 1 }
]

// 安全评估页签状态（道路、桥梁、隧道）
const assessRoadView = ref<'chart' | 'list'>('chart')
const assessBridgeView = ref<'chart' | 'list'>('chart')
const assessTunnelView = ref<'chart' | 'list'>('chart')

// 安全评估设区市数据
const roadAssessData = [
  { city: '杭州市', total: 1095, completed: 912, incomplete: 183, overdue: 180 },
  { city: '宁波市', total: 560, completed: 468, incomplete: 92, overdue: 90 },
  { city: '温州市', total: 248, completed: 207, incomplete: 41, overdue: 40 },
  { city: '嘉兴市', total: 76, completed: 63, incomplete: 13, overdue: 13 },
  { city: '湖州市', total: 228, completed: 190, incomplete: 38, overdue: 37 },
  { city: '绍兴市', total: 378, completed: 315, incomplete: 63, overdue: 62 },
  { city: '金华市', total: 404, completed: 337, incomplete: 67, overdue: 66 },
  { city: '衢州市', total: 188, completed: 157, incomplete: 31, overdue: 30 },
  { city: '舟山市', total: 102, completed: 85, incomplete: 17, overdue: 17 },
  { city: '台州市', total: 344, completed: 287, incomplete: 57, overdue: 56 },
  { city: '丽水市', total: 211, completed: 176, incomplete: 35, overdue: 34 }
]

const bridgeAssessData = [
  { city: '杭州市', total: 538, completed: 448, incomplete: 90, overdue: 88 },
  { city: '宁波市', total: 452, completed: 377, incomplete: 75, overdue: 73 },
  { city: '温州市', total: 430, completed: 359, incomplete: 71, overdue: 70 },
  { city: '嘉兴市', total: 668, completed: 557, incomplete: 111, overdue: 109 },
  { city: '湖州市', total: 323, completed: 270, incomplete: 53, overdue: 52 },
  { city: '绍兴市', total: 538, completed: 449, incomplete: 89, overdue: 87 },
  { city: '金华市', total: 495, completed: 413, incomplete: 82, overdue: 80 },
  { city: '衢州市', total: 258, completed: 215, incomplete: 43, overdue: 42 },
  { city: '舟山市', total: 194, completed: 162, incomplete: 32, overdue: 31 },
  { city: '台州市', total: 463, completed: 386, incomplete: 77, overdue: 75 },
  { city: '丽水市', total: 301, completed: 251, incomplete: 50, overdue: 49 }
]

const tunnelAssessData = [
  { city: '杭州市', total: 27, completed: 22, incomplete: 5, overdue: 5 },
  { city: '宁波市', total: 22, completed: 18, incomplete: 4, overdue: 4 },
  { city: '温州市', total: 13, completed: 11, incomplete: 2, overdue: 2 },
  { city: '嘉兴市', total: 4, completed: 3, incomplete: 1, overdue: 1 },
  { city: '湖州市', total: 4, completed: 3, incomplete: 1, overdue: 1 },
  { city: '绍兴市', total: 6, completed: 5, incomplete: 1, overdue: 1 },
  { city: '金华市', total: 13, completed: 11, incomplete: 2, overdue: 2 },
  { city: '衢州市', total: 5, completed: 4, incomplete: 1, overdue: 1 },
  { city: '舟山市', total: 3, completed: 3, incomplete: 0, overdue: 0 },
  { city: '台州市', total: 9, completed: 7, incomplete: 2, overdue: 2 },
  { city: '丽水市', total: 5, completed: 4, incomplete: 1, overdue: 1 }
]

// 病害处理视图状态
const diseaseRoadSubTab = ref<'隐患排查' | '设施检测' | '设备监控' | '安全评估'>('隐患排查')
const diseaseBridgeSubTab = ref<'隐患排查' | '设施检测' | '设备监控' | '安全评估'>('隐患排查')
const diseaseTunnelSubTab = ref<'隐患排查' | '设施检测' | '设备监控' | '安全评估'>('隐患排查')
const diseaseRoadCaseFilter = ref<'未整改' | '已整改' | '全部'>('未整改')
const diseaseBridgeCaseFilter = ref<'未整改' | '已整改' | '全部'>('未整改')
const diseaseTunnelCaseFilter = ref<'未整改' | '已整改' | '全部'>('未整改')

// 病害处理地市整改率排名数据
const roadHazardRanking = [
  { city: '温州', rate: '92.50' }, { city: '宁波', rate: '92.00' },
  { city: '温州', rate: '90.50' }, { city: '湖州', rate: '89.00' },
  { city: '嘉兴', rate: '87.50' }, { city: '绍兴', rate: '87.00' },
  { city: '金华', rate: '86.00' }, { city: '衢州', rate: '86.00' },
  { city: '舟山', rate: '85.50' }, { city: '台州', rate: '83.50' },
  { city: '丽水', rate: '81.50' }
]
const bridgeHazardRanking = [
  { city: '嘉兴', rate: '90.50' }, { city: '绍兴', rate: '88.00' },
  { city: '金华', rate: '88.00' }, { city: '衢州', rate: '87.50' },
  { city: '舟山', rate: '86.50' }, { city: '台州', rate: '86.50' },
  { city: '丽水', rate: '86.50' }, { city: '杭州', rate: '86.00' },
  { city: '宁波', rate: '83.00' }, { city: '温州', rate: '82.00' },
  { city: '湖州', rate: '81.00' }
]
const tunnelHazardRanking = [
  { city: '金华', rate: '92.50' }, { city: '衢州', rate: '92.00' },
  { city: '舟山', rate: '89.00' }, { city: '台州', rate: '89.00' },
  { city: '丽水', rate: '88.50' }, { city: '杭州', rate: '88.00' },
  { city: '宁波', rate: '86.00' }, { city: '温州', rate: '84.00' },
  { city: '湖州', rate: '84.00' }, { city: '嘉兴', rate: '82.00' },
  { city: '绍兴', rate: '82.00' }
]

// SVG业务照片生成
const mkPhoto = (bg: string, accent: string, icon: string, label: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="120" viewBox="0 0 200 120"><rect width="200" height="120" fill="${bg}"/><rect x="5" y="5" width="190" height="110" rx="4" fill="none" stroke="${accent}" stroke-width="1" opacity="0.5"/><text x="100" y="40" text-anchor="middle" font-size="28">${icon}</text><text x="100" y="72" text-anchor="middle" fill="white" font-size="13" font-family="sans-serif">${label}</text><text x="100" y="105" text-anchor="middle" fill="${accent}" font-size="9" font-family="sans-serif" opacity="0.7">现场影像</text></svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

// 隐患排查照片
const hpRoad1 = mkPhoto('#1a3050', '#ff9800', '⚠', '路面纵向裂缝')
const hpRoad2 = mkPhoto('#1a3050', '#ffc107', '⚠', '路面横向裂缝')
const hpRoad3 = mkPhoto('#1a3050', '#f44336', '⚠', '路面网状龟裂')
const hpBridge1 = mkPhoto('#0d2844', '#42a5f5', '🌉', '桥梁支座锈蚀')
const hpBridge2 = mkPhoto('#0d2844', '#66bb6a', '🌉', '桥面面层网裂')
const hpBridge3 = mkPhoto('#0d2844', '#ffa726', '🌉', '桥面栏杆破损')
const hpTunnel1 = mkPhoto('#0d2d2d', '#26c6da', '🚇', '隧道衬砌裂缝')
const hpTunnel2 = mkPhoto('#0d2d2d', '#ffca28', '🚇', '隧道照明损坏')
const hpTunnel3 = mkPhoto('#0d2d2d', '#66bb6a', '🚇', '隧道衬砌渗水')

// 设施检测照片
const ssRoad1 = mkPhoto('#1a3050', '#ff9800', '🔍', '路面平整度检测')
const ssRoad2 = mkPhoto('#1a3050', '#ffc107', '🔍', '路面结构强度检测')
const ssRoad3 = mkPhoto('#1a3050', '#f44336', '🔍', '路基沉降检测')
const ssBridge1 = mkPhoto('#0d2844', '#42a5f5', '🔍', '桥梁支座检测')
const ssBridge2 = mkPhoto('#0d2844', '#66bb6a', '🔍', '桥梁结构检测')
const ssBridge3 = mkPhoto('#0d2844', '#ffa726', '🔍', '桥梁荷载检测')
const ssTunnel1 = mkPhoto('#0d2d2d', '#26c6da', '🔍', '衬砌裂缝检测')
const ssTunnel2 = mkPhoto('#0d2d2d', '#ffca28', '🔍', '渗漏水检测')
const ssTunnel3 = mkPhoto('#0d2d2d', '#66bb6a', '🔍', '通风系统检测')

// 设备监控照片
const sbRoad1 = mkPhoto('#1a3050', '#ff9800', '📡', '路基沉降监测')
const sbRoad2 = mkPhoto('#1a3050', '#ffc107', '📡', '路面裂缝监测')
const sbRoad3 = mkPhoto('#1a3050', '#f44336', '📡', '边坡位移监测')
const sbBridge1 = mkPhoto('#0d2844', '#42a5f5', '📡', '结构应变监测')
const sbBridge2 = mkPhoto('#0d2844', '#66bb6a', '📡', '结构振动监测')
const sbBridge3 = mkPhoto('#0d2844', '#ffa726', '📡', '桥梁挠度监测')
const sbTunnel1 = mkPhoto('#0d2d2d', '#26c6da', '📡', 'CO浓度监测')
const sbTunnel2 = mkPhoto('#0d2d2d', '#ffca28', '📡', '温湿度监测')
const sbTunnel3 = mkPhoto('#0d2d2d', '#66bb6a', '📡', '通风风速监测')

// 安全评估照片
const aqRoad1 = mkPhoto('#1a2040', '#ab47bc', '📝', '路面安全评估')
const aqRoad2 = mkPhoto('#1a2040', '#7e57c2', '📝', '路基安全评估')
const aqRoad3 = mkPhoto('#1a2040', '#ef5350', '📝', '交通安全评估')
const aqBridge1 = mkPhoto('#0d2040', '#ab47bc', '📝', '结构安全评估')
const aqBridge2 = mkPhoto('#0d2040', '#7e57c2', '📝', '耐久性评估')
const aqBridge3 = mkPhoto('#0d2040', '#ef5350', '📝', '抗震安全评估')
const aqTunnel1 = mkPhoto('#0d2030', '#ab47bc', '📝', '结构安全评估')
const aqTunnel2 = mkPhoto('#0d2030', '#7e57c2', '📝', '通风安全评估')
const aqTunnel3 = mkPhoto('#0d2030', '#ef5350', '📝', '电气安全评估')

// 病害处理隐患列表数据
const roadHazardList = [
  { roadName: '鲲鹏路', checkItem: '路面裂缝检查', time: '2023-11-28 16:14:10', content: '路面出现多处纵向裂缝，长度约50m，宽度2-5mm', level: '一般隐患', rectifyStatus: '未整改', photo: hpRoad1, region: '杭州市上城区', rectifyTime: '-', rectifyPerson: '-', attachments: [], assessUnit: '浙江安盛检测有限公司', checkMethod: '查阅检测报告、查阅文件、分析监测数据、现场检查' },
  { roadName: '姚江路', checkItem: '路面裂缝检查', time: '2023-11-28 16:11:50', content: '路面出现横向裂缝，长度约30m，宽度3-8mm', level: '较大隐患', rectifyStatus: '未整改', photo: hpRoad2, region: '杭州市拱墅区', rectifyTime: '-', rectifyPerson: '-', attachments: [], assessUnit: '杭州市政工程检测中心', checkMethod: '查阅检测报告、现场检查' },
  { roadName: '东教路(绍兴路-石祥路)', checkItem: '路面龟裂检查', time: '2023-11-28 15:58:07', content: '路面出现网状龟裂，面积约20㎡，深度15mm', level: '重大隐患', rectifyStatus: '未整改', photo: hpRoad3, region: '杭州市拱墅区', rectifyTime: '-', rectifyPerson: '-', attachments: [], assessUnit: '浙江中检工程技术有限公司', checkMethod: '查阅检测报告、分析监测数据、现场检查' }
]
const bridgeHazardList = [
  { roadName: '衍家桥', checkItem: '土建结构检查', time: '2023-11-28 14:29:15', content: '桥梁支座出现明显锈蚀，部分支座垫石开裂', level: '重大隐患', rectifyStatus: '未整改', photo: hpBridge1, region: '杭州市西湖区', rectifyTime: '-', rectifyPerson: '-', attachments: [], assessUnit: '杭州道桥检测有限公司', checkMethod: '查阅检测报告、查阅文件、现场检查' },
  { roadName: '轻纺桥', checkItem: '桥面系检查', time: '2023-11-28 13:58:13', content: '人行道面层出现网裂，面积约5㎡', level: '一般隐患', rectifyStatus: '未整改', photo: hpBridge2, region: '杭州市滨江区', rectifyTime: '-', rectifyPerson: '-', attachments: [], assessUnit: '浙江省建设工程质量检测站', checkMethod: '现场检查' },
  { roadName: '登云大桥', checkItem: '桥面系检查', time: '2023-11-28 13:56:41', content: '人行道面层出现网裂，面积约8㎡，栏杆局部破损', level: '较大隐患', rectifyStatus: '未整改', photo: hpBridge3, region: '杭州市余杭区', rectifyTime: '-', rectifyPerson: '-', attachments: [], assessUnit: '浙江安盛检测有限公司', checkMethod: '查阅检测报告、现场检查' }
]
const tunnelHazardList = [
  { roadName: '五老峰隧道', checkItem: '土建结构检查', time: '2023-11-28 15:22:24', content: '隧道衬砌出现裂缝，宽度约3mm，长度约2m', level: '重大隐患', rectifyStatus: '未整改', photo: hpTunnel1, region: '杭州市西湖区', rectifyTime: '-', rectifyPerson: '-', attachments: [], assessUnit: '杭州市政工程检测中心', checkMethod: '查阅检测报告、查阅文件、现场检查' },
  { roadName: '灵溪隧道', checkItem: '强电系统检查', time: '2023-11-28 15:07:07', content: '照明灯具损坏3盏，应急照明系统部分失效', level: '较大隐患', rectifyStatus: '未整改', photo: hpTunnel2, region: '杭州市上城区', rectifyTime: '-', rectifyPerson: '-', attachments: [], assessUnit: '浙江中检工程技术有限公司', checkMethod: '分析监测数据、现场检查' },
  { roadName: '新天地街隧道', checkItem: '土建结构检查', time: '2023-11-28 13:57:22', content: '隧道衬砌局部渗水，面积约1.5㎡', level: '一般隐患', rectifyStatus: '未整改', photo: hpTunnel3, region: '杭州市拱墅区', rectifyTime: '-', rectifyPerson: '-', attachments: [], assessUnit: '杭州道桥检测有限公司', checkMethod: '查阅检测报告、现场检查' }
]

// 设施检测页签数据
const roadInspectFilter = ref<'未整改' | '已整改' | '全部'>('未整改')
const bridgeInspectFilter = ref<'未整改' | '已整改' | '全部'>('未整改')
const tunnelInspectFilter = ref<'未整改' | '已整改' | '全部'>('未整改')

const roadInspectRanking = [
  { city: '绍兴', rate: '95.00' }, { city: '金华', rate: '92.50' },
  { city: '衢州', rate: '90.00' }, { city: '舟山', rate: '88.00' },
  { city: '台州', rate: '87.50' }, { city: '丽水', rate: '86.00' },
  { city: '杭州', rate: '85.00' }, { city: '宁波', rate: '84.00' },
  { city: '温州', rate: '82.00' }, { city: '湖州', rate: '80.00' },
  { city: '嘉兴', rate: '78.00' }
]
const bridgeInspectRanking = [
  { city: '绍兴', rate: '93.00' }, { city: '金华', rate: '90.50' },
  { city: '衢州', rate: '88.00' }, { city: '舟山', rate: '86.00' },
  { city: '台州', rate: '85.50' }, { city: '丽水', rate: '84.00' },
  { city: '杭州', rate: '82.00' }, { city: '宁波', rate: '80.00' },
  { city: '温州', rate: '78.00' }, { city: '湖州', rate: '76.00' },
  { city: '嘉兴', rate: '74.00' }
]
const tunnelInspectRanking = [
  { city: '绍兴', rate: '96.00' }, { city: '金华', rate: '93.50' },
  { city: '衢州', rate: '91.00' }, { city: '舟山', rate: '89.00' },
  { city: '台州', rate: '88.50' }, { city: '丽水', rate: '87.00' },
  { city: '杭州', rate: '86.00' }, { city: '宁波', rate: '85.00' },
  { city: '温州', rate: '83.00' }, { city: '湖州', rate: '81.00' },
  { city: '嘉兴', rate: '79.00' }
]

const roadInspectList = [
  { roadName: '鲲鹏路', grade: 'D级', rectifyType: '维修整治', rectifyStatus: '未完成', checkItem: '路面平整度检测', checkName: '鲲鹏路常规检测', checkTime: '2023-11-20 10:30:00', checkType: '常规检测', rectifyFinishDate: '-', rectifyGrade: '-', region: '杭州市上城区', photo: ssRoad1 },
  { roadName: '姚江路', grade: 'D级', rectifyType: '拆除或完全封控', rectifyStatus: '未完成', checkItem: '路面结构强度检测', checkName: '姚江路结构检测', checkTime: '2023-11-21 14:20:00', checkType: '结构检测', rectifyFinishDate: '-', rectifyGrade: '-', region: '杭州市拱墅区', photo: ssRoad2 },
  { roadName: '东教路(绍兴路-石祥路)', grade: 'D级', rectifyType: '维修整治', rectifyStatus: '未完成', checkItem: '路基沉降检测', checkName: '东教路特殊检测', checkTime: '2023-11-22 09:15:00', checkType: '特殊检测', rectifyFinishDate: '-', rectifyGrade: '-', region: '杭州市拱墅区', photo: ssRoad3 }
]
const bridgeInspectList = [
  { bridgeName: '衍家桥', grade: 'D级', rectifyType: '维修整治', rectifyStatus: '未完成', checkItem: '桥梁支座检测', checkName: '衍家桥常规检测', checkTime: '2023-11-18 11:00:00', checkType: '常规检测', rectifyFinishDate: '-', rectifyGrade: '-', region: '杭州市西湖区', photo: ssBridge1 },
  { bridgeName: '轻纺桥', grade: 'E级', rectifyType: '拆除或完全封控', rectifyStatus: '未完成', checkItem: '桥梁结构检测', checkName: '轻纺桥结构检测', checkTime: '2023-11-19 15:30:00', checkType: '结构检测', rectifyFinishDate: '-', rectifyGrade: '-', region: '杭州市滨江区', photo: ssBridge2 },
  { bridgeName: '登云大桥', grade: '不合格', rectifyType: '拆除或完全封控', rectifyStatus: '未完成', checkItem: '桥梁荷载检测', checkName: '登云大桥特殊检测', checkTime: '2023-11-20 08:45:00', checkType: '特殊检测', rectifyFinishDate: '-', rectifyGrade: '-', region: '杭州市余杭区', photo: ssBridge3 }
]
const tunnelInspectList = [
  { tunnelName: '五老峰隧道', grade: 'D级', rectifyType: '维修整治', rectifyStatus: '未完成', checkItem: '衬砌裂缝检测', checkName: '五老峰隧道常规检测', checkTime: '2023-11-15 10:00:00', checkType: '常规检测', rectifyFinishDate: '-', rectifyGrade: '-', region: '杭州市西湖区', photo: ssTunnel1 },
  { tunnelName: '灵溪隧道', grade: 'E级', rectifyType: '拆除或完全封控', rectifyStatus: '未完成', checkItem: '渗漏水检测', checkName: '灵溪隧道结构检测', checkTime: '2023-11-16 14:30:00', checkType: '结构检测', rectifyFinishDate: '-', rectifyGrade: '-', region: '杭州市上城区', photo: ssTunnel2 },
  { tunnelName: '新天地街隧道', grade: 'D级', rectifyType: '维修整治', rectifyStatus: '未完成', checkItem: '通风系统检测', checkName: '新天地街隧道常规检测', checkTime: '2023-11-17 09:20:00', checkType: '常规检测', rectifyFinishDate: '-', rectifyGrade: '-', region: '杭州市拱墅区', photo: ssTunnel3 }
]

// 道路/桥梁/隧道列表详情弹窗
const showRoadListModal = ref(false)
const showBridgeListModal = ref(false)
const showTunnelListModal = ref(false)
const roadFilter = reactive({ region: '', name: '', level: '', grade: '', status: '', dataComplete: '', publishStatus: '', overdue: '' })
const bridgeFilter = reactive({ region: '', name: '', type: '', navigable: '', grade: '', status: '', dataComplete: '', publishStatus: '', overdue: '' })
const tunnelFilter = reactive({ region: '', name: '', type: '', roadClass: '', underground: '', grade: '', status: '', dataComplete: '', publishStatus: '', overdue: '' })

// 点击列表查看按钮：切换地图图层、定位并弹出设施详情
// 行选中：定位到地图并高亮
function handleRowSelect(record: any, type: 'road' | 'bridge' | 'tunnel') {
  selectedFacility.value = record
  // 切换到对应图层
  activeLayer.value = type
  
  // 等待地图 overlays 重新渲染后定位并弹出详情
  nextTick(() => {
    nextTick(() => {
      const AMap = (window as any).AMap
      if (!overviewMap || !AMap || !record.path) return
      // 根据归属地区确定缩放中心
      const regionKey = Object.keys(cityCoords).find(k => record.region?.includes(k.replace('市', '')))
      const center = regionKey ? cityCoords[regionKey] : [record.path[0][0], record.path[0][1]]
      overviewMap.setZoomAndCenter(14, new AMap.LngLat(center[0], center[1]))
      // 使用 record.info 构建弹窗内容（与地图设施点位数据一致）
      const gradeColor = (g: string) => ({ A: '#5b8ff9', B: '#5ad8a6', C: '#f6bd16', D: '#e86452', E: '#e86452' }[g] || '#fff')
      const info: Record<string, string> = record.info || {}
      let html = '<div class="map-info-popup">'
      for (const [k, v] of Object.entries(info)) {
        if (k.includes('等级')) {
          html += `<div class="popup-row"><span class="popup-label">${k}</span><span class="popup-value grade" style="color:${gradeColor(v)}">${v}</span></div>`
        } else {
          html += `<div class="popup-row"><span class="popup-label">${k}</span><span class="popup-value">${v}</span></div>`
        }
      }
      html += '</div>'
      if (!mapInfoWindow) {
        mapInfoWindow = new AMap.InfoWindow({ isCustom: true, autoMove: true, offset: new AMap.Pixel(0, -10) })
      }
      const mid = record.path[Math.floor(record.path.length / 2)]
      // 高亮对应的 polyline
      const matched = mapOverlays.find(o => o.extData?.fac?.name === record.name)
      if (matched) highlightPolyline(matched)
      mapInfoWindow.setContent(html)
      mapInfoWindow.open(overviewMap, new AMap.LngLat(mid[0], mid[1]))
    })
  })
}

function handleFacilityView(record: any, type: 'road' | 'bridge' | 'tunnel') {
  // 关闭列表弹窗
  if (type === 'road') showRoadListModal.value = false
  else if (type === 'bridge') showBridgeListModal.value = false
  else showTunnelListModal.value = false
  
  // 调用行选中逻辑（复用）
  handleRowSelect(record, type)
}

const roadListModalColumns = [
  { title: '归属地区', dataIndex: 'region', width: 120 },
  { title: '道路名称', dataIndex: 'name', width: 100 },
  { title: '道路等级', dataIndex: 'level', width: 100 },
  { title: '综合评价等级', dataIndex: 'grade', width: 100 },
  { title: '检测时间', dataIndex: 'checkTime', width: 110 },
  { title: '数据是否完善', dataIndex: 'dataComplete', width: 100 },
  { title: '发布状态', dataIndex: 'publishStatus', width: 90 },
  { title: '检测是否超期', dataIndex: 'overdue', width: 100 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
]
const bridgeListModalColumns = [
  { title: '归属地区', dataIndex: 'region', width: 120 },
  { title: '桥梁名称', dataIndex: 'name', width: 100 },
  { title: '桥梁类型', dataIndex: 'type', width: 90 },
  { title: '是否涉航桥梁', dataIndex: 'navigable', width: 100 },
  { title: '综合评价等级', dataIndex: 'grade', width: 100 },
  { title: '检测时间', dataIndex: 'checkTime', width: 110 },
  { title: '数据是否完善', dataIndex: 'dataComplete', width: 100 },
  { title: '发布状态', dataIndex: 'publishStatus', width: 90 },
  { title: '检测是否超期', dataIndex: 'overdue', width: 100 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
]
const tunnelListModalColumns = [
  { title: '归属地区', dataIndex: 'region', width: 120 },
  { title: '隧道名称', dataIndex: 'name', width: 120 },
  { title: '隧道类型', dataIndex: 'type', width: 110 },
  { title: '城市道路隧道分类', dataIndex: 'roadClass', width: 140 },
  { title: '是否地下隧道', dataIndex: 'underground', width: 110 },
  { title: '综合评价等级', dataIndex: 'grade', width: 100 },
  { title: '检测时间', dataIndex: 'checkTime', width: 110 },
  { title: '数据是否完善', dataIndex: 'dataComplete', width: 100 },
  { title: '发布状态', dataIndex: 'publishStatus', width: 90 },
  { title: '检测是否超期', dataIndex: 'overdue', width: 100 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
]

// 导出功能
const exportToCsv = (columns: { title: string; dataIndex?: string }[], data: any[], filename: string) => {
  const header = columns.map(c => c.title).join(',')
  const rows = data.map(row => columns.map(c => {
    if (!c.dataIndex) return ''
    const val = row[c.dataIndex] ?? ''
    return typeof val === 'string' && val.includes(',') ? `"${val}"` : val
  }).join(','))
  const csv = '\uFEFF' + [header, ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
const exportRoadList = () => exportToCsv(roadListModalColumns as any, filteredRoadList.value, '道路列表')
const exportBridgeList = () => exportToCsv(bridgeListModalColumns as any, filteredBridgeList.value, '桥梁列表')
const exportTunnelList = () => exportToCsv(tunnelListModalColumns as any, filteredTunnelList.value, '隧道列表')

// 设备监控页签数据
const roadMonitorFilter = ref<'未完成' | '已完成' | '全部'>('未完成')
const bridgeMonitorFilter = ref<'未完成' | '已完成' | '全部'>('未完成')
const tunnelMonitorFilter = ref<'未完成' | '已完成' | '全部'>('未完成')

const roadMonitorRanking = [
  { city: '绍兴', rate: '95.00' }, { city: '金华', rate: '90.50' },
  { city: '衢州', rate: '88.00' }, { city: '舟山', rate: '85.00' },
  { city: '台州', rate: '84.50' }, { city: '丽水', rate: '82.00' },
  { city: '杭州', rate: '80.00' }, { city: '宁波', rate: '78.00' },
  { city: '温州', rate: '76.00' }, { city: '湖州', rate: '74.00' },
  { city: '嘉兴', rate: '72.00' }
]
const bridgeMonitorRanking = [
  { city: '绍兴', rate: '93.00' }, { city: '金华', rate: '88.50' },
  { city: '衢州', rate: '86.00' }, { city: '舟山', rate: '84.00' },
  { city: '台州', rate: '83.50' }, { city: '丽水', rate: '81.00' },
  { city: '杭州', rate: '79.00' }, { city: '宁波', rate: '77.00' },
  { city: '温州', rate: '75.00' }, { city: '湖州', rate: '73.00' },
  { city: '嘉兴', rate: '71.00' }
]
const tunnelMonitorRanking = [
  { city: '绍兴', rate: '92.00' }, { city: '金华', rate: '87.50' },
  { city: '衢州', rate: '85.00' }, { city: '舟山', rate: '83.00' },
  { city: '台州', rate: '82.50' }, { city: '丽水', rate: '80.00' },
  { city: '杭州', rate: '78.00' }, { city: '宁波', rate: '76.00' },
  { city: '温州', rate: '74.00' }, { city: '湖州', rate: '72.00' },
  { city: '嘉兴', rate: '70.00' }
]

const roadMonitorList = [
  { facilityName: '鲲鹏路', deviceName: '沉降监测仪-001', pointName: 'KP-K001', monitorItem: '路基沉降', alertLevel: '一级预警', handleStatus: '未完成', handleContent: '累计变化量报警消除', photo: sbRoad1, region: '杭州市上城区', alertStartTime: '2023-11-25 08:30:00', alertEndTime: '-', alertValue: '15.2mm', handleFinishTime: '-', handlePerson: '-' },
  { facilityName: '姚江路', deviceName: '裂缝监测仪-002', pointName: 'YJ-L002', monitorItem: '路面裂缝', alertLevel: '二级预警', handleStatus: '未完成', handleContent: '累计变化量报警消除', photo: sbRoad2, region: '杭州市拱墅区', alertStartTime: '2023-11-26 10:15:00', alertEndTime: '-', alertValue: '8.5mm', handleFinishTime: '-', handlePerson: '-' },
  { facilityName: '东教路', deviceName: '位移监测仪-003', pointName: 'DJ-W003', monitorItem: '边坡位移', alertLevel: '三级预警', handleStatus: '未完成', handleContent: '累计变化量报警消除', photo: sbRoad3, region: '杭州市拱墅区', alertStartTime: '2023-11-27 14:20:00', alertEndTime: '-', alertValue: '12.8mm', handleFinishTime: '-', handlePerson: '-' }
]
const bridgeMonitorList = [
  { facilityName: '衍家桥', deviceName: '应变监测仪-001', pointName: 'YJ-S001', monitorItem: '结构应变', alertLevel: '一级预警', handleStatus: '未完成', handleContent: '累计变化量报警消除', photo: sbBridge1, region: '杭州市西湖区', alertStartTime: '2023-11-24 09:00:00', alertEndTime: '-', alertValue: '1200με', handleFinishTime: '-', handlePerson: '-' },
  { facilityName: '轻纺桥', deviceName: '振动监测仪-002', pointName: 'QF-V002', monitorItem: '结构振动', alertLevel: '二级预警', handleStatus: '未完成', handleContent: '累计变化量报警消除', photo: sbBridge2, region: '杭州市滨江区', alertStartTime: '2023-11-25 11:30:00', alertEndTime: '-', alertValue: '0.85m/s²', handleFinishTime: '-', handlePerson: '-' },
  { facilityName: '登云大桥', deviceName: '挠度监测仪-003', pointName: 'DY-D003', monitorItem: '桥梁挠度', alertLevel: '三级预警', handleStatus: '未完成', handleContent: '累计变化量报警消除', photo: sbBridge3, region: '杭州市余杭区', alertStartTime: '2023-11-26 16:45:00', alertEndTime: '-', alertValue: 'L/850', handleFinishTime: '-', handlePerson: '-' }
]
const tunnelMonitorList = [
  { facilityName: '五老峰隧道', deviceName: '气体监测仪-001', pointName: 'WLF-G001', monitorItem: 'CO浓度', alertLevel: '一级预警', handleStatus: '未完成', handleContent: '累计变化量报警消除', photo: sbTunnel1, region: '杭州市西湖区', alertStartTime: '2023-11-23 07:20:00', alertEndTime: '-', alertValue: '85ppm', handleFinishTime: '-', handlePerson: '-' },
  { facilityName: '灵溪隧道', deviceName: '温湿度监测仪-002', pointName: 'LX-T002', monitorItem: '环境温湿度', alertLevel: '二级预警', handleStatus: '未完成', handleContent: '累计变化量报警消除', photo: sbTunnel2, region: '杭州市上城区', alertStartTime: '2023-11-24 13:10:00', alertEndTime: '-', alertValue: '92%RH', handleFinishTime: '-', handlePerson: '-' },
  { facilityName: '新天地街隧道', deviceName: '风速监测仪-003', pointName: 'XTD-W003', monitorItem: '通风风速', alertLevel: '三级预警', handleStatus: '未完成', handleContent: '累计变化量报警消除', photo: sbTunnel3, region: '杭州市拱墅区', alertStartTime: '2023-11-25 15:30:00', alertEndTime: '-', alertValue: '2.8m/s', handleFinishTime: '-', handlePerson: '-' }
]

// 安全评估页签数据
const roadAssessFilter = ref<'未整改' | '已整改' | '全部'>('未整改')
const bridgeAssessFilter = ref<'未整改' | '已整改' | '全部'>('未整改')
const tunnelAssessFilter = ref<'未整改' | '已整改' | '全部'>('未整改')

const roadAssessRanking = [
  { city: '绍兴', rate: '95.00' }, { city: '金华', rate: '92.50' },
  { city: '衢州', rate: '90.00' }, { city: '舟山', rate: '88.00' },
  { city: '台州', rate: '87.50' }, { city: '丽水', rate: '86.00' },
  { city: '杭州', rate: '85.00' }, { city: '宁波', rate: '84.00' },
  { city: '温州', rate: '82.00' }, { city: '湖州', rate: '80.00' },
  { city: '嘉兴', rate: '78.00' }
]
const bridgeAssessRanking = [
  { city: '绍兴', rate: '93.00' }, { city: '金华', rate: '90.50' },
  { city: '衢州', rate: '88.00' }, { city: '舟山', rate: '86.00' },
  { city: '台州', rate: '85.50' }, { city: '丽水', rate: '83.00' },
  { city: '杭州', rate: '82.00' }, { city: '宁波', rate: '80.00' },
  { city: '温州', rate: '78.00' }, { city: '湖州', rate: '76.00' },
  { city: '嘉兴', rate: '74.00' }
]
const tunnelAssessRanking = [
  { city: '绍兴', rate: '92.00' }, { city: '金华', rate: '89.50' },
  { city: '衢州', rate: '87.00' }, { city: '舟山', rate: '85.00' },
  { city: '台州', rate: '84.50' }, { city: '丽水', rate: '82.00' },
  { city: '杭州', rate: '81.00' }, { city: '宁波', rate: '79.00' },
  { city: '温州', rate: '77.00' }, { city: '湖州', rate: '75.00' },
  { city: '嘉兴', rate: '73.00' }
]

const roadAssessList = [
  { roadName: '鲲鹏路', checkItem: '路面安全评估', time: '2023-11-20 10:30:00', content: '路面平整度、抗滑性能综合评估', level: '优良', status: '已完成', photo: aqRoad1, region: '杭州市上城区', assessUnit: '浙江安盛检测有限公司', checkMethod: '查阅检测报告、查阅文件、分析监测数据、现场检查' },
  { roadName: '姚江路', checkItem: '路基安全评估', time: '2023-11-21 14:20:00', content: '路基沉降、边坡稳定性评估', level: '合格', status: '已完成', photo: aqRoad2, region: '杭州市拱墅区', assessUnit: '杭州市政工程检测中心', checkMethod: '查阅检测报告、现场检查' },
  { roadName: '东教路(绍兴路-石祥路)', checkItem: '交通安全评估', time: '2023-11-22 09:15:00', content: '交通标志标线、安全设施评估', level: '不合格', status: '未完成', photo: aqRoad3, region: '杭州市拱墅区', assessUnit: '浙江中检工程技术有限公司', checkMethod: '查阅检测报告、分析监测数据、现场检查' }
]
const bridgeAssessList = [
  { bridgeName: '衍家桥', checkItem: '结构安全评估', time: '2023-11-18 11:00:00', content: '桥梁主体结构承载能力评估', level: '优良', status: '已完成', photo: aqBridge1, region: '杭州市西湖区', assessUnit: '杭州道桥检测有限公司', checkMethod: '查阅检测报告、查阅文件、现场检查' },
  { bridgeName: '轻纺桥', checkItem: '耐久性评估', time: '2023-11-19 15:30:00', content: '混凝土碳化、钢筋锈蚀评估', level: '合格', status: '已完成', photo: aqBridge2, region: '杭州市滨江区', assessUnit: '浙江省建设工程质量检测站', checkMethod: '现场检查' },
  { bridgeName: '登云大桥', checkItem: '抗震安全评估', time: '2023-11-20 08:45:00', content: '抗震性能、支座状态评估', level: '不合格', status: '未完成', photo: aqBridge3, region: '杭州市余杭区', assessUnit: '浙江安盛检测有限公司', checkMethod: '查阅检测报告、现场检查' }
]
const tunnelAssessList = [
  { tunnelName: '五老峰隧道', checkItem: '结构安全评估', time: '2023-11-15 10:00:00', content: '衬砌结构、防水系统综合评估', level: '优良', status: '已完成', photo: aqTunnel1, region: '杭州市西湖区', assessUnit: '杭州市政工程检测中心', checkMethod: '查阅检测报告、查阅文件、现场检查' },
  { tunnelName: '灵溪隧道', checkItem: '通风安全评估', time: '2023-11-16 14:30:00', content: '通风系统、消防系统评估', level: '合格', status: '已完成', photo: aqTunnel2, region: '杭州市上城区', assessUnit: '浙江中检工程技术有限公司', checkMethod: '分析监测数据、现场检查' },
  { tunnelName: '新天地街隧道', checkItem: '电气安全评估', time: '2023-11-17 09:20:00', content: '供配电系统、应急电源评估', level: '不合格', status: '未完成', photo: aqTunnel3, region: '杭州市拱墅区', assessUnit: '杭州道桥检测有限公司', checkMethod: '查阅检测报告、现场检查' }
]

// 隐患详情弹窗
const showHazardDetail = ref(false)
const currentHazardDetail = ref<any>(null)
const hazardDetailType = ref<'road' | 'bridge' | 'tunnel'>('road')
const hazardDetailSource = ref<'hazard' | 'assess'>('hazard')

const openHazardDetail = (item: any, type: 'road' | 'bridge' | 'tunnel', source: 'hazard' | 'assess' = 'hazard') => {
  currentHazardDetail.value = item
  hazardDetailType.value = type
  hazardDetailSource.value = source
  showHazardDetail.value = true
}

// 设施检测详情弹窗
const showInspectDetail = ref(false)
const currentInspectDetail = ref<any>(null)
const inspectDetailType = ref<'road' | 'bridge' | 'tunnel'>('road')

const openInspectDetail = (item: any, type: 'road' | 'bridge' | 'tunnel') => {
  currentInspectDetail.value = item
  inspectDetailType.value = type
  showInspectDetail.value = true
}

// 设备监控详情弹窗
const showDeviceMonitorDetail = ref(false)
const currentDeviceMonitorDetail = ref<any>(null)
const deviceMonitorDetailType = ref<'road' | 'bridge' | 'tunnel'>('road')

const openDeviceMonitorDetail = (item: any, type: 'road' | 'bridge' | 'tunnel') => {
  currentDeviceMonitorDetail.value = item
  deviceMonitorDetailType.value = type
  showDeviceMonitorDetail.value = true
}

// 安全评估详情弹窗
const showAssessDetail = ref(false)
const currentAssessDetail = ref<any>(null)
const assessDetailType = ref<'road' | 'bridge' | 'tunnel'>('road')

const openAssessDetail = (item: any, type: 'road' | 'bridge' | 'tunnel') => {
  currentAssessDetail.value = item
  assessDetailType.value = type
  showAssessDetail.value = true
}

// 隧道详情弹窗
const showTunnelDetailModal = ref(false)
const currentTunnelDetail = ref<any>(null)

// 隧道检测记录数据
const tunnelCheckData = ref([
  { name: '测试检测', checkTime: '2026-06-26', type: '常规检测', evalGrade: 'A', result: '-' },
])

// 隧道检测记录表格列定义
const tunnelCheckColumns = [
  { title: '检测名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '检测时间', dataIndex: 'checkTime', key: 'checkTime', width: 120 },
  { title: '检测类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '评价等级', dataIndex: 'evalGrade', key: 'evalGrade', width: 100 },
  { title: '整改销号结果', dataIndex: 'result', key: 'result', width: 150 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' as const },
]

// 高德地图
const overviewMapRef = ref<HTMLElement | null>(null)
const monitorMapRef = ref<HTMLElement | null>(null)
const projectMapRef = ref<HTMLElement | null>(null)
const opsMapRef = ref<HTMLElement | null>(null)
const mapStyle = ref<'standard' | 'satellite'>('standard')
let overviewMap: any = null
let monitorMap: any = null
let opsMap: any = null
let projectMap: any = null
let projectMapOverlays: any[] = []
let projectMapInfoWindow: any = null
let opsMapOverlays: any[] = []
let opsMapInfoWindow: any = null
let monitorMapOverlays: any[] = []
let monitorMapInfoWindow: any = null
const zjCenter: [number, number] = [120.15, 30.27]
const cityCoords: Record<string, [number, number]> = {
  '浙江省': [120.15, 30.27], '杭州市': [120.15, 30.27], '宁波市': [121.55, 29.87],
  '温州市': [120.70, 28.00], '绍兴市': [120.58, 30.00], '湖州市': [120.08, 30.87],
  '嘉兴市': [120.76, 30.75], '金华市': [119.65, 29.08], '衢州市': [118.87, 28.94],
  '台州市': [121.42, 28.66], '丽水市': [119.92, 28.47], '舟山市': [122.11, 30.02],
}

// 道路统计模式：各市道路里程数据
const roadMapMode = ref<'stats' | 'network'>('network')
const cityRoadMileage: Record<string, { mileage: number; color: string }> = {
  '杭州市': { mileage: 286.5, color: '#5b8ff9' },
  '宁波市': { mileage: 198.3, color: '#5ad8a6' },
  '温州市': { mileage: 156.8, color: '#f6bd16' },
  '绍兴市': { mileage: 142.6, color: '#e86452' },
  '湖州市': { mileage: 108.4, color: '#6dc8ec' },
  '嘉兴市': { mileage: 96.2, color: '#945fb9' },
  '金华市': { mileage: 112.7, color: '#5b8ff9' },
  '衢州市': { mileage: 78.5, color: '#5ad8a6' },
  '台州市': { mileage: 134.9, color: '#f6bd16' },
  '丽水市': { mileage: 89.3, color: '#e86452' },
  '舟山市': { mileage: 52.6, color: '#6dc8ec' },
}

// 桥梁统计模式：各市桥梁数量数据（整数，单位：座）
const bridgeMapMode = ref<'stats' | 'network'>('network')
const cityBridgeCount: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 520, color: '#5b8ff9' },
  '宁波市': { count: 480, color: '#5ad8a6' },
  '温州市': { count: 390, color: '#f6bd16' },
  '绍兴市': { count: 350, color: '#e86452' },
  '湖州市': { count: 280, color: '#6dc8ec' },
  '嘉兴市': { count: 260, color: '#945fb9' },
  '金华市': { count: 310, color: '#5b8ff9' },
  '衢州市': { count: 180, color: '#5ad8a6' },
  '台州市': { count: 340, color: '#f6bd16' },
  '丽水市': { count: 220, color: '#e86452' },
  '舟山市': { count: 168, color: '#6dc8ec' },
}

// 隧道统计模式：各市隧道数量数据（整数，单位：座）
const tunnelMapMode = ref<'stats' | 'network'>('network')
const cityTunnelCount: Record<string, { count: number; color: string }> = {
  '杭州市': { count: 45, color: '#5b8ff9' },
  '宁波市': { count: 38, color: '#5ad8a6' },
  '温州市': { count: 28, color: '#f6bd16' },
  '绍兴市': { count: 22, color: '#e86452' },
  '湖州市': { count: 18, color: '#6dc8ec' },
  '嘉兴市': { count: 15, color: '#945fb9' },
  '金华市': { count: 20, color: '#5b8ff9' },
  '衢州市': { count: 12, color: '#5ad8a6' },
  '台州市': { count: 25, color: '#f6bd16' },
  '丽水市': { count: 16, color: '#e86452' },
  '舟山市': { count: 8, color: '#6dc8ec' },
}

// 各城市在静态地图上的百分比位置（基于浙江省地图）
const cityPositions: Record<string, { x: number; y: number }> = {
  '杭州市': { x: 35, y: 45 },
  '宁波市': { x: 65, y: 40 },
  '温州市': { x: 55, y: 75 },
  '绍兴市': { x: 45, y: 42 },
  '湖州市': { x: 38, y: 30 },
  '嘉兴市': { x: 40, y: 28 },
  '金华市': { x: 40, y: 55 },
  '衢州市': { x: 28, y: 52 },
  '台州市': { x: 60, y: 60 },
  '丽水市': { x: 35, y: 65 },
  '舟山市': { x: 72, y: 38 },
}

function getCityPosition(cityName: string): { x: number; y: number } {
  return cityPositions[cityName] || { x: 50, y: 50 }
}

// 城市道路列表弹窗
const showCityRoadListModal = ref(false)
const currentCityForRoads = ref('')
const cityRoadListData = ref<any[]>([])

// 道路列表筛选条件
const roadListFilter = reactive({
  region: '',
  name: '',
  grade: '',
  evalGrade: ''
})

// 过滤后的道路列表数据
const filteredCityRoadListData = computed(() => {
  return cityRoadListData.value.filter(item => {
    if (roadListFilter.region && item.region !== roadListFilter.region) return false
    if (roadListFilter.name && !item.name.includes(roadListFilter.name)) return false
    if (roadListFilter.grade && item.grade !== roadListFilter.grade) return false
    if (roadListFilter.evalGrade && item.evalGrade !== roadListFilter.evalGrade) return false
    return true
  })
})

// 城市道路列表表格列定义
const cityRoadColumns = [
  { title: '所属区域', dataIndex: 'region', key: 'region', width: 120 },
  { title: '道路名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '道路等级', dataIndex: 'grade', key: 'grade', width: 100 },
  { title: '综合评价等级', dataIndex: 'evalGrade', key: 'evalGrade', width: 120 },
  { title: '检测时间', dataIndex: 'checkTime', key: 'checkTime', width: 120 },
  { title: '检测是否超期', dataIndex: 'overdue', key: 'overdue', width: 120 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
]

// 道路检测记录数据
const roadCheckData = ref([
  { id: 1, name: '测试', checkTime: '2026-08-05', type: '常规检测', evalGrade: 'A', result: '' },
  { id: 2, name: '测试名称', checkTime: '2026-06-22', type: '常规检测', evalGrade: 'B', result: '' },
])

// 道路检测记录表格列定义
const roadCheckColumns = [
  { title: '检测名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '检测时间', dataIndex: 'checkTime', key: 'checkTime', width: 120 },
  { title: '检测类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '评价等级', dataIndex: 'evalGrade', key: 'evalGrade', width: 100 },
  { title: '整改销号结果', dataIndex: 'result', key: 'result', width: 150 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' as const },
]

// 打开城市道路列表
function openCityRoadList(cityName: string) {
  currentCityForRoads.value = cityName
  // 模拟数据：根据城市生成道路列表
  const mockRoads = [
    { region: cityName, name: `${cityName.replace('市', '')}大道`, grade: '主干路', evalGrade: 'A', checkTime: '2025-06-15', overdue: '否' },
    { region: cityName, name: `${cityName.replace('市', '')}路`, grade: '次干路', evalGrade: 'B', checkTime: '2025-05-20', overdue: '否' },
    { region: cityName, name: `${cityName.replace('市', '')}街`, grade: '支路', evalGrade: 'A', checkTime: '2025-04-10', overdue: '是' },
    { region: cityName, name: `${cityName.replace('市', '')}快速路`, grade: '城市快速路', evalGrade: 'A', checkTime: '2025-07-01', overdue: '否' },
  ]
  cityRoadListData.value = mockRoads
  showCityRoadListModal.value = true
}

// 查看道路详情
function viewRoadDetail(road: any) {
  currentRoadDetail.value = road
  showRoadDetailModal.value = true
  showCityRoadListModal.value = false
}

// 城市桥梁列表弹窗
const showCityBridgeListModal = ref(false)
const currentCityForBridges = ref('')
const cityBridgeListData = ref<any[]>([])

// 桥梁列表筛选条件
const bridgeListFilter = reactive({
  region: '',
  name: '',
  type: '',
  isNavigation: '',
  evalGrade: ''
})

// 过滤后的桥梁列表数据
const filteredCityBridgeListData = computed(() => {
  return cityBridgeListData.value.filter(item => {
    if (bridgeListFilter.region && item.region !== bridgeListFilter.region) return false
    if (bridgeListFilter.name && !item.name.includes(bridgeListFilter.name)) return false
    if (bridgeListFilter.type && item.type !== bridgeListFilter.type) return false
    if (bridgeListFilter.isNavigation && item.isNavigation !== bridgeListFilter.isNavigation) return false
    if (bridgeListFilter.evalGrade && item.evalGrade !== bridgeListFilter.evalGrade) return false
    return true
  })
})

// 城市桥梁列表表格列定义
const cityBridgeColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '桥梁名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '桥梁类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '是否涉航桥梁', dataIndex: 'isNavigation', key: 'isNavigation', width: 120 },
  { title: '综合评价等级', dataIndex: 'evalGrade', key: 'evalGrade', width: 120 },
  { title: '检测时间', dataIndex: 'checkTime', key: 'checkTime', width: 120 },
  { title: '检测是否超期', dataIndex: 'overdue', key: 'overdue', width: 120 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
]

// 打开城市桥梁列表
function openCityBridgeList(cityName: string) {
  currentCityForBridges.value = cityName
  // 模拟数据：根据城市生成桥梁列表
  const mockBridges = [
    { region: cityName, name: `${cityName.replace('市', '')}大桥`, type: '特大桥', isNavigation: '是', evalGrade: 'A', checkTime: '2025-06-15', overdue: '否' },
    { region: cityName, name: `${cityName.replace('市', '')}中桥`, type: '中桥', isNavigation: '否', evalGrade: 'B', checkTime: '2025-05-20', overdue: '否' },
    { region: cityName, name: `${cityName.replace('市', '')}小桥`, type: '小桥', isNavigation: '否', evalGrade: 'A', checkTime: '2025-04-10', overdue: '是' },
    { region: cityName, name: `${cityName.replace('市', '')}立交桥`, type: '立交桥', isNavigation: '否', evalGrade: 'A', checkTime: '2025-07-01', overdue: '否' },
  ]
  cityBridgeListData.value = mockBridges
  showCityBridgeListModal.value = true
}

// 查看桥梁详情
function viewBridgeDetail(bridge: any) {
  currentBridgeDetail.value = bridge
  showBridgeDetailModal.value = true
  showCityBridgeListModal.value = false
}

// 城市隧道列表弹窗
const showCityTunnelListModal = ref(false)
const currentCityForTunnels = ref('')
const cityTunnelListData = ref<any[]>([])

// 隧道列表筛选条件
const tunnelListFilter = reactive({
  region: '',
  name: '',
  type: '',
  roadClass: '',
  evalGrade: ''
})

// 过滤后的隧道列表数据
const filteredCityTunnelListData = computed(() => {
  return cityTunnelListData.value.filter(item => {
    if (tunnelListFilter.region && item.region !== tunnelListFilter.region) return false
    if (tunnelListFilter.name && !item.name.includes(tunnelListFilter.name)) return false
    if (tunnelListFilter.type && item.type !== tunnelListFilter.type) return false
    if (tunnelListFilter.roadClass && item.roadClass !== tunnelListFilter.roadClass) return false
    if (tunnelListFilter.evalGrade && item.evalGrade !== tunnelListFilter.evalGrade) return false
    return true
  })
})

// 城市隧道列表表格列定义
const cityTunnelColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '隧道名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '隧道类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '城市道路隧道分类', dataIndex: 'roadClass', key: 'roadClass', width: 180 },
  { title: '是否地下隧道', dataIndex: 'underground', key: 'underground', width: 120 },
  { title: '综合评价等级', dataIndex: 'evalGrade', key: 'evalGrade', width: 120 },
  { title: '检测时间', dataIndex: 'checkTime', key: 'checkTime', width: 120 },
  { title: '检测是否超期', dataIndex: 'overdue', key: 'overdue', width: 120 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
]

// 打开城市隧道列表
function openCityTunnelList(cityName: string) {
  currentCityForTunnels.value = cityName
  // 模拟数据：根据城市生成隧道列表
  const mockTunnels = [
    { region: cityName, name: `${cityName.replace('市', '')}隧道`, type: '城市道路隧道', roadClass: '特长隧道(L>3000m)', underground: '是', evalGrade: 'A', checkTime: '2025-06-15', overdue: '否' },
    { region: cityName, name: `${cityName.replace('市', '')}下穿道`, type: '人行地道', roadClass: '-', underground: '否', evalGrade: 'B', checkTime: '2025-05-20', overdue: '否' },
    { region: cityName, name: `${cityName.replace('市', '')}快速路隧道`, type: '城市道路隧道', roadClass: '长隧道(1000m<L≤3000m)', underground: '是', evalGrade: 'A', checkTime: '2025-04-10', overdue: '是' },
    { region: cityName, name: `${cityName.replace('市', '')}短隧道`, type: '城市道路隧道', roadClass: '短隧道(L≤500m)', underground: '是', evalGrade: 'B', checkTime: '2025-07-01', overdue: '否' },
  ]
  cityTunnelListData.value = mockTunnels
  showCityTunnelListModal.value = true
}

// 查看隧道详情
function viewTunnelDetail(tunnel: any) {
  currentTunnelDetail.value = tunnel
  showTunnelDetailModal.value = true
  showCityTunnelListModal.value = false
}

// 日常巡检详情弹窗
const showPatrolDetailModal = ref(false)
const patrolDetailData = ref<any[]>([])

// 日常巡检详情表格列定义
const patrolDetailColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '桥梁名称', dataIndex: 'bridgeName', key: 'bridgeName', width: 150 },
  { title: '隐患总数', dataIndex: 'totalHazards', key: 'totalHazards', width: 100 },
  { title: '一般隐患数', dataIndex: 'generalHazards', key: 'generalHazards', width: 100 },
  { title: '较大隐患数', dataIndex: 'largerHazards', key: 'largerHazards', width: 100 },
  { title: '重大隐患数', dataIndex: 'majorHazards', key: 'majorHazards', width: 100 },
  { title: '整改中重大隐患数', dataIndex: 'rectifyingMajorHazards', key: 'rectifyingMajorHazards', width: 140 },
  { title: '已整改隐患数', dataIndex: 'rectifiedHazards', key: 'rectifiedHazards', width: 120 },
]

// 打开日常巡检详情弹窗
function openPatrolDetailModal() {
  // 模拟数据：生成日常巡检详情列表
  const mockPatrolData = [
    { region: '杭州市', bridgeName: '半山桥', totalHazards: 5, generalHazards: 3, largerHazards: 1, majorHazards: 1, rectifyingMajorHazards: 1, rectifiedHazards: 3 },
    { region: '杭州市', bridgeName: '钱塘江大桥', totalHazards: 8, generalHazards: 5, largerHazards: 2, majorHazards: 1, rectifyingMajorHazards: 0, rectifiedHazards: 5 },
    { region: '宁波市', bridgeName: '宁波大桥', totalHazards: 3, generalHazards: 2, largerHazards: 1, majorHazards: 0, rectifyingMajorHazards: 0, rectifiedHazards: 2 },
    { region: '温州市', bridgeName: '温州大桥', totalHazards: 6, generalHazards: 4, largerHazards: 1, majorHazards: 1, rectifyingMajorHazards: 1, rectifiedHazards: 4 },
    { region: '嘉兴市', bridgeName: '嘉兴大桥', totalHazards: 2, generalHazards: 2, largerHazards: 0, majorHazards: 0, rectifyingMajorHazards: 0, rectifiedHazards: 2 },
    { region: '湖州市', bridgeName: '湖州大桥', totalHazards: 4, generalHazards: 3, largerHazards: 1, majorHazards: 0, rectifyingMajorHazards: 0, rectifiedHazards: 3 },
    { region: '绍兴市', bridgeName: '绍兴大桥', totalHazards: 7, generalHazards: 4, largerHazards: 2, majorHazards: 1, rectifyingMajorHazards: 1, rectifiedHazards: 4 },
    { region: '金华市', bridgeName: '金华大桥', totalHazards: 3, generalHazards: 2, largerHazards: 1, majorHazards: 0, rectifyingMajorHazards: 0, rectifiedHazards: 2 },
    { region: '衢州市', bridgeName: '衢州大桥', totalHazards: 5, generalHazards: 3, largerHazards: 1, majorHazards: 1, rectifyingMajorHazards: 0, rectifiedHazards: 3 },
    { region: '舟山市', bridgeName: '舟山大桥', totalHazards: 2, generalHazards: 1, largerHazards: 1, majorHazards: 0, rectifyingMajorHazards: 0, rectifiedHazards: 1 },
    { region: '台州市', bridgeName: '台州大桥', totalHazards: 4, generalHazards: 3, largerHazards: 0, majorHazards: 1, rectifyingMajorHazards: 1, rectifiedHazards: 3 },
    { region: '丽水市', bridgeName: '丽水大桥', totalHazards: 6, generalHazards: 4, largerHazards: 1, majorHazards: 1, rectifyingMajorHazards: 0, rectifiedHazards: 4 },
  ]
  patrolDetailData.value = mockPatrolData
  showPatrolDetailModal.value = true
}

// 安全评估详情弹窗
const showAssessmentDetailModalNew = ref(false)
const assessmentStatTab = ref<'assessed' | 'unassessed'>('assessed')  // 已评数/未评数切换
const unassessedStatusTab = ref<'started' | 'notStarted'>('started')  // 未评数时的已开始/未开始页签
const assessmentDetailData = ref<any[]>([])

// 安全评估详情表格列定义（已评数）
const assessmentDetailColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '年份', dataIndex: 'year', key: 'year', width: 90 },
  { title: '委托单位名称', dataIndex: 'entrustUnit', key: 'entrustUnit', width: 200 },
  { title: '技术安评机构名称', dataIndex: 'unitName', key: 'unitName', width: 200 },
  { title: '隐患总数', dataIndex: 'totalHazards', key: 'totalHazards', width: 100 },
  { title: '一般隐患数', dataIndex: 'generalHazards', key: 'generalHazards', width: 100 },
  { title: '较大隐患数', dataIndex: 'largerHazards', key: 'largerHazards', width: 100 },
  { title: '重大隐患数', dataIndex: 'majorHazards', key: 'majorHazards', width: 100 },
  { title: '整改中重大隐患数', dataIndex: 'rectifyingMajorHazards', key: 'rectifyingMajorHazards', width: 140 },
  { title: '已整改隐患数', dataIndex: 'rectifiedHazards', key: 'rectifiedHazards', width: 120 },
  { title: '操作', key: 'action', width: 110, fixed: 'right' as const },
]

// 未评数表格列定义
const unassessedColumns = [
  { title: '归属地区', dataIndex: 'region', key: 'region', width: 120 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '年份', dataIndex: 'year', key: 'year', width: 90 },
  { title: '委托单位名称', dataIndex: 'entrustUnit', key: 'entrustUnit', width: 200 },
]

// 当前显示的列定义（根据统计页签动态切换）
const currentAssessmentColumns = computed(() => {
  if (assessmentStatTab.value === 'unassessed') return unassessedColumns
  return assessmentDetailColumns
})

// 打开安全评估详情弹窗
function openAssessmentDetailModal() {
  // 模拟数据：生成安全评估详情列表
  const mockAssessmentData = [
    { region: '杭州市', year: 2023, entrustUnit: '杭州市市政设施管理中心', unitName: '杭州市城乡建设设计院股份有限公司', totalHazards: 6, generalHazards: 4, largerHazards: 1, majorHazards: 1, rectifyingMajorHazards: 1, rectifiedHazards: 5 },
    { region: '温州市', year: 2023, entrustUnit: '温州市市政设施管理中心', unitName: '温州市建筑设计研究院有限公司', totalHazards: 7, generalHazards: 5, largerHazards: 1, majorHazards: 1, rectifyingMajorHazards: 1, rectifiedHazards: 5 },
    { region: '湖州市', year: 2023, entrustUnit: '湖州市市政设施管理中心', unitName: '湖州市规划设计研究院有限公司', totalHazards: 5, generalHazards: 4, largerHazards: 1, majorHazards: 0, rectifyingMajorHazards: 0, rectifiedHazards: 4 },
    { region: '舟山市', year: 2024, entrustUnit: '舟山市市政设施管理中心', unitName: '舟山市建筑设计有限公司', totalHazards: 3, generalHazards: 2, largerHazards: 1, majorHazards: 0, rectifyingMajorHazards: 0, rectifiedHazards: 2 },
    { region: '宁波市', year: 2024, entrustUnit: '宁波市市政设施管理中心', unitName: '宁波市城建设计研究院有限公司', totalHazards: 4, generalHazards: 3, largerHazards: 1, majorHazards: 0, rectifyingMajorHazards: 0, rectifiedHazards: 3 },
    { region: '嘉兴市', year: 2024, entrustUnit: '嘉兴市市政设施管理中心', unitName: '嘉兴市建筑设计研究院有限公司', totalHazards: 3, generalHazards: 2, largerHazards: 1, majorHazards: 0, rectifyingMajorHazards: 0, rectifiedHazards: 2 },
    { region: '绍兴市', year: 2024, entrustUnit: '绍兴市市政设施管理中心', unitName: '绍兴市建筑设计研究院有限公司', totalHazards: 5, generalHazards: 3, largerHazards: 1, majorHazards: 1, rectifyingMajorHazards: 1, rectifiedHazards: 4 },
    { region: '金华市', year: 2025, entrustUnit: '金华市市政设施管理中心', unitName: '金华市市政设计院有限公司', totalHazards: 4, generalHazards: 3, largerHazards: 1, majorHazards: 0, rectifyingMajorHazards: 0, rectifiedHazards: 3 },
    { region: '衢州市', year: 2025, entrustUnit: '衢州市市政设施管理中心', unitName: '衢州市规划设计院有限公司', totalHazards: 6, generalHazards: 4, largerHazards: 1, majorHazards: 1, rectifyingMajorHazards: 0, rectifiedHazards: 5 },
    { region: '台州市', year: 2025, entrustUnit: '台州市市政设施管理中心', unitName: '台州市城乡规划设计研究院有限公司', totalHazards: 5, generalHazards: 4, largerHazards: 0, majorHazards: 1, rectifyingMajorHazards: 1, rectifiedHazards: 4 },
    { region: '丽水市', year: 2025, entrustUnit: '丽水市市政设施管理中心', unitName: '丽水市城市建设设计院有限公司', totalHazards: 7, generalHazards: 5, largerHazards: 1, majorHazards: 1, rectifyingMajorHazards: 0, rectifiedHazards: 5 },
    { region: '宁波市', year: 2023, entrustUnit: '宁波市市政设施管理中心', unitName: '宁波华东安全科技有限公司', totalHazards: 8, generalHazards: 5, largerHazards: 2, majorHazards: 1, rectifyingMajorHazards: 1, rectifiedHazards: 6 },
  ]
  assessmentDetailData.value = mockAssessmentData
  assessmentDetailFilters.value = { region: undefined, year: undefined, unitName: undefined }
  showAssessmentDetailModalNew.value = true
}

// 安全评估详情弹窗筛选
interface AssessmentDetailFilters {
  region?: string
  year?: number
  unitName?: string
}

const assessmentDetailFilters = ref<AssessmentDetailFilters>({
  region: undefined,
  year: undefined,
  unitName: undefined,
})

// 筛选选项（从数据去重生成）
const assessmentRegionOptions = computed(() => Array.from(new Set(assessmentDetailData.value.map(item => item.region))) as string[])
const assessmentYearOptions = computed(() => Array.from(new Set(assessmentDetailData.value.map(item => item.year))).sort((a: number, b: number) => b - a) as number[])
const assessmentUnitOptions = computed(() => Array.from(new Set(assessmentDetailData.value.map(item => item.unitName))) as string[])

function resetAssessmentDetailFilters() {
  assessmentDetailFilters.value = { region: undefined, year: undefined, unitName: undefined }
}

function handleAssessmentDetailSearch() {
  // 搜索逻辑由computed自动处理
}

// 过滤后的安全评估详情数据
const filteredAssessmentDetailData = computed(() => {
  if (assessmentStatTab.value === 'assessed') {
    // 已评数：显示现有数据
    return assessmentDetailData.value.filter(row => {
      if (assessmentDetailFilters.value.region && row.region !== assessmentDetailFilters.value.region) return false
      if (assessmentDetailFilters.value.year && row.year !== assessmentDetailFilters.value.year) return false
      if (assessmentDetailFilters.value.unitName && row.unitName !== assessmentDetailFilters.value.unitName) return false
      return true
    })
  } else {
    // 未评数：根据状态页签筛选
    const statusFilter = unassessedStatusTab.value === 'started' ? '已开始' : '未开始'
    return unassessedDetailData.value.filter(row => {
      if (row.status !== statusFilter) return false
      if (assessmentDetailFilters.value.region && row.region !== assessmentDetailFilters.value.region) return false
      if (assessmentDetailFilters.value.year && row.year !== assessmentDetailFilters.value.year) return false
      if (assessmentDetailFilters.value.unitName && row.entrustUnit !== assessmentDetailFilters.value.unitName) return false
      return true
    })
  }
})

// 未评数数据源
const unassessedDetailData = ref<any[]>([
  { region: '杭州市', status: '已开始', year: 2024, entrustUnit: '杭州市市政设施管理中心' },
  { region: '宁波市', status: '已开始', year: 2024, entrustUnit: '宁波市市政设施管理中心' },
  { region: '温州市', status: '未开始', year: 2025, entrustUnit: '温州市市政设施管理中心' },
  { region: '嘉兴市', status: '未开始', year: 2025, entrustUnit: '嘉兴市市政设施管理中心' },
  { region: '湖州市', status: '已开始', year: 2024, entrustUnit: '湖州市市政设施管理中心' },
  { region: '绍兴市', status: '未开始', year: 2025, entrustUnit: '绍兴市市政设施管理中心' },
  { region: '金华市', status: '已开始', year: 2024, entrustUnit: '金华市市政设施管理中心' },
  { region: '衢州市', status: '未开始', year: 2025, entrustUnit: '衢州市市政设施管理中心' },
  { region: '舟山市', status: '已开始', year: 2024, entrustUnit: '舟山市市政设施管理中心' },
  { region: '台州市', status: '未开始', year: 2025, entrustUnit: '台州市市政设施管理中心' },
  { region: '丽水市', status: '已开始', year: 2024, entrustUnit: '丽水市市政设施管理中心' },
])

// 道路详情弹窗
const showRoadDetailModal = ref(false)
const currentRoadDetail = ref<any>(null)

// 桥梁详情弹窗
const showBridgeDetailModal = ref(false)
const currentBridgeDetail = ref<any>(null)

// 桥梁检测记录数据
const bridgeCheckData = ref([
  { id: 1, name: '桥梁定期检测', checkTime: '2025-06-15', type: '定期检测', evalGrade: 'A', result: '' },
  { id: 2, name: '桥梁特殊检测', checkTime: '2025-03-20', type: '特殊检测', evalGrade: 'B', result: '' },
])

// 桥梁检测记录表格列定义
const bridgeCheckColumns = [
  { title: '检测名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '检测时间', dataIndex: 'checkTime', key: 'checkTime', width: 120 },
  { title: '检测类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '评价等级', dataIndex: 'evalGrade', key: 'evalGrade', width: 100 },
  { title: '整改销号结果', dataIndex: 'result', key: 'result', width: 150 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' as const },
]

// 设施点位数据（高德地图坐标）
interface FacilityPoint {
  name: string; region?: string; level?: string; type?: string; navigable?: string;
  roadClass?: string; underground?: string; grade?: string; checkTime?: string;
  dataComplete?: string; publishStatus?: string; overdue?: string;
  path: [number, number][]; color: string; info: Record<string, string>
  roadType?: string; bridgeType?: string; bridgeClass?: string; tunnelType?: string; tunnelClass?: string
}
const roadFacilities: FacilityPoint[] = [
  { name: '鲲鹏路', region: '杭州市上城区', level: '主干路', grade: 'A', checkTime: '2025-06-15', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.160, 30.250], [120.165, 30.252], [120.170, 30.248], [120.175, 30.250]], color: '#f6bd16', info: { '归属地区': '杭州市上城区', '道路名称': '鲲鹏路', '道路等级': '主干路', '综合评价等级': 'A', '检测时间': '2025-06-15' } },
  { name: '姚江路', region: '杭州市拱墅区', level: '次干路', grade: 'B', checkTime: '2025-05-20', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.148, 30.310], [120.153, 30.312], [120.158, 30.308], [120.163, 30.310]], color: '#5b8ff9', info: { '归属地区': '杭州市拱墅区', '道路名称': '姚江路', '道路等级': '次干路', '综合评价等级': 'B', '检测时间': '2025-05-20' } },
  { name: '环城西路', region: '杭州市西湖区', level: '城市快速路', grade: 'A', checkTime: '2025-07-01', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.158, 30.270], [120.156, 30.275], [120.159, 30.280], [120.158, 30.285]], color: '#5ad8a6', info: { '归属地区': '杭州市西湖区', '道路名称': '环城西路', '道路等级': '城市快速路', '综合评价等级': 'A', '检测时间': '2025-07-01' } },
  { name: '复兴大道', region: '杭州市滨江区', level: '主干路', grade: 'B', checkTime: '2025-04-10', dataComplete: '否', publishStatus: '已发布', overdue: '是', path: [[120.185, 30.218], [120.192, 30.221], [120.200, 30.216], [120.210, 30.218]], color: '#e86452', info: { '归属地区': '杭州市滨江区', '道路名称': '复兴大道', '道路等级': '主干路', '综合评价等级': 'B', '检测时间': '2025-04-10' } },
  { name: '中山西路', region: '宁波市海曙区', level: '主干路', grade: 'A', checkTime: '2025-06-28', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[121.540, 29.865], [121.545, 29.867], [121.550, 29.863], [121.555, 29.865]], color: '#945fb9', info: { '归属地区': '宁波市海曙区', '道路名称': '中山西路', '道路等级': '主干路', '综合评价等级': 'A', '检测时间': '2025-06-28' } },
  { name: '人民路', region: '温州市鹿城区', level: '次干路', grade: 'C', checkTime: '2025-03-15', dataComplete: '是', publishStatus: '已发布', overdue: '是', path: [[120.690, 28.005], [120.695, 28.007], [120.700, 28.003], [120.705, 28.005]], color: '#6dc8ec', info: { '归属地区': '温州市鹿城区', '道路名称': '人民路', '道路等级': '次干路', '综合评价等级': 'C', '检测时间': '2025-03-15' } },
  { name: '解放路', region: '绍兴市越城区', level: '主干路', grade: 'B', checkTime: '2025-05-08', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.570, 30.005], [120.575, 30.007], [120.580, 30.003], [120.585, 30.005]], color: '#f6bd16', info: { '归属地区': '绍兴市越城区', '道路名称': '解放路', '道路等级': '主干路', '综合评价等级': 'B', '检测时间': '2025-05-08' } },
  { name: '红旗路', region: '湖州市吴兴区', level: '支路', grade: 'A', checkTime: '2025-06-20', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.075, 30.865], [120.080, 30.867], [120.085, 30.863], [120.090, 30.865]], color: '#5b8ff9', info: { '归属地区': '湖州市吴兴区', '道路名称': '红旗路', '道路等级': '支路', '综合评价等级': 'A', '检测时间': '2025-06-20' } },
  { name: '中环南路', region: '嘉兴市南湖区', level: '主干路', grade: 'B', checkTime: '2025-04-25', dataComplete: '否', publishStatus: '已发布', overdue: '是', path: [[120.750, 30.745], [120.755, 30.747], [120.760, 30.743], [120.765, 30.745]], color: '#5ad8a6', info: { '归属地区': '嘉兴市南湖区', '道路名称': '中环南路', '道路等级': '主干路', '综合评价等级': 'B', '检测时间': '2025-04-25' } },
  { name: '宾虹路', region: '金华市婺城区', level: '次干路', grade: 'C', checkTime: '2025-07-05', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[119.640, 29.085], [119.645, 29.087], [119.650, 29.083], [119.655, 29.085]], color: '#e86452', info: { '归属地区': '金华市婺城区', '道路名称': '宾虹路', '道路等级': '次干路', '综合评价等级': 'C', '检测时间': '2025-07-05' } },
  { name: '衢化路', region: '衢州市柯城区', level: '支路', grade: 'B', checkTime: '2025-06-12', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[118.860, 28.945], [118.865, 28.947], [118.870, 28.943], [118.875, 28.945]], color: '#945fb9', info: { '归属地区': '衢州市柯城区', '道路名称': '衢化路', '道路等级': '支路', '综合评价等级': 'B', '检测时间': '2025-06-12' } },
  { name: '丽阳路', region: '丽水市莲都区', level: '主干路', grade: 'A', checkTime: '2025-05-18', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[119.910, 28.475], [119.915, 28.477], [119.920, 28.473], [119.925, 28.475]], color: '#6dc8ec', info: { '归属地区': '丽水市莲都区', '道路名称': '丽阳路', '道路等级': '主干路', '综合评价等级': 'A', '检测时间': '2025-05-18' } },
  { name: '望梅路', region: '杭州市临平区', level: '次干路', grade: 'B', checkTime: '2025-04-22', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.290, 30.425], [120.295, 30.427], [120.300, 30.423], [120.305, 30.425]], color: '#f6bd16', info: { '归属地区': '杭州市临平区', '道路名称': '望梅路', '道路等级': '次干路', '综合评价等级': 'B', '检测时间': '2025-04-22' } },
  { name: '江北大道', region: '宁波市江北区', level: '城市快速路', grade: 'A', checkTime: '2025-03-28', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[121.540, 29.895], [121.545, 29.897], [121.550, 29.893], [121.555, 29.895]], color: '#5b8ff9', info: { '归属地区': '宁波市江北区', '道路名称': '江北大道', '道路等级': '城市快速路', '综合评价等级': 'A', '检测时间': '2025-03-28' } },
  { name: '永强路', region: '温州市龙湾区', level: '主干路', grade: 'C', checkTime: '2025-06-05', dataComplete: '否', publishStatus: '已发布', overdue: '是', path: [[120.800, 27.945], [120.805, 27.947], [120.810, 27.943], [120.815, 27.945]], color: '#5ad8a6', info: { '归属地区': '温州市龙湾区', '道路名称': '永强路', '道路等级': '主干路', '综合评价等级': 'C', '检测时间': '2025-06-05' } },
  { name: '百官街道', region: '绍兴市上虞区', level: '次干路', grade: 'B', checkTime: '2025-07-10', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.860, 30.045], [120.865, 30.047], [120.870, 30.043], [120.875, 30.045]], color: '#e86452', info: { '归属地区': '绍兴市上虞区', '道路名称': '百官街道', '道路等级': '次干路', '综合评价等级': 'B', '检测时间': '2025-07-10' } },
  { name: '市心中路', region: '杭州市萧山区', level: '主干路', grade: 'A', checkTime: '2025-05-30', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.260, 30.175], [120.265, 30.177], [120.270, 30.173], [120.275, 30.175]], color: '#945fb9', info: { '归属地区': '杭州市萧山区', '道路名称': '市心中路', '道路等级': '主干路', '综合评价等级': 'A', '检测时间': '2025-05-30' } },
  { name: '武康路', region: '湖州市德清县', level: '支路', grade: 'B', checkTime: '2025-04-15', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.180, 30.545], [120.185, 30.547], [120.190, 30.543], [120.195, 30.545]], color: '#6dc8ec', info: { '归属地区': '湖州市德清县', '道路名称': '武康路', '道路等级': '支路', '综合评价等级': 'B', '检测时间': '2025-04-15' } },
]
const bridgeFacilities: FacilityPoint[] = [
  { name: '武林桥', region: '杭州市西湖区', type: '拱桥', navigable: '否', grade: 'B', checkTime: '2025-06-15', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.160, 30.265], [120.165, 30.267], [120.170, 30.263], [120.175, 30.265]], color: '#e86452', info: { '归属地区': '杭州市西湖区', '桥梁名称': '武林桥', '桥梁类型': '拱桥', '综合评价等级': 'B', '检测时间': '2025-06-15' } },
  { name: '复兴大桥', region: '杭州市滨江区', type: '斜拉桥', navigable: '是', grade: 'A', checkTime: '2025-05-20', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.175, 30.215], [120.180, 30.218], [120.185, 30.213], [120.190, 30.215]], color: '#5b8ff9', info: { '归属地区': '杭州市滨江区', '桥梁名称': '复兴大桥', '桥梁类型': '斜拉桥', '综合评价等级': 'A', '检测时间': '2025-05-20' } },
  { name: '备塘河桥', region: '杭州市上城区', type: '梁桥', navigable: '否', grade: 'C', checkTime: '2025-04-10', dataComplete: '是', publishStatus: '草稿', overdue: '是', path: [[120.110, 30.295], [120.115, 30.297], [120.120, 30.293], [120.125, 30.295]], color: '#5ad8a6', info: { '归属地区': '杭州市上城区', '桥梁名称': '备塘河桥', '桥梁类型': '梁桥', '综合评价等级': 'C', '检测时间': '2025-04-10' } },
  { name: '半山桥', region: '杭州市拱墅区', type: '梁桥', navigable: '否', grade: 'A', checkTime: '2025-07-01', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.135, 30.325], [120.140, 30.327], [120.145, 30.323], [120.150, 30.325]], color: '#f6bd16', info: { '归属地区': '杭州市拱墅区', '桥梁名称': '半山桥', '桥梁类型': '梁桥', '综合评价等级': 'A', '检测时间': '2025-07-01' } },
  { name: '明州大桥', region: '宁波市鄞州区', type: '斜拉桥', navigable: '是', grade: 'A', checkTime: '2025-06-28', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[121.560, 29.835], [121.565, 29.837], [121.570, 29.833], [121.575, 29.835]], color: '#945fb9', info: { '归属地区': '宁波市鄞州区', '桥梁名称': '明州大桥', '桥梁类型': '斜拉桥', '综合评价等级': 'A', '检测时间': '2025-06-28' } },
  { name: '温州大桥', region: '温州市瓯海区', type: '悬索桥', navigable: '是', grade: 'B', checkTime: '2025-03-15', dataComplete: '否', publishStatus: '已发布', overdue: '是', path: [[120.660, 27.985], [120.665, 27.987], [120.670, 27.983], [120.675, 27.985]], color: '#6dc8ec', info: { '归属地区': '温州市瓯海区', '桥梁名称': '温州大桥', '桥梁类型': '悬索桥', '综合评价等级': 'B', '检测时间': '2025-03-15' } },
  { name: '柯桥大桥', region: '绍兴市柯桥区', type: '拱桥', navigable: '是', grade: 'B', checkTime: '2025-05-08', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.480, 30.075], [120.485, 30.077], [120.490, 30.073], [120.495, 30.075]], color: '#f6bd16', info: { '归属地区': '绍兴市柯桥区', '桥梁名称': '柯桥大桥', '桥梁类型': '拱桥', '综合评价等级': 'B', '检测时间': '2025-05-08' } },
  { name: '南浔大桥', region: '湖州市南浔区', type: '梁桥', navigable: '否', grade: 'C', checkTime: '2025-06-20', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.440, 30.355], [120.445, 30.357], [120.450, 30.353], [120.455, 30.355]], color: '#5b8ff9', info: { '归属地区': '湖州市南浔区', '桥梁名称': '南浔大桥', '桥梁类型': '梁桥', '综合评价等级': 'C', '检测时间': '2025-06-20' } },
  { name: '秀洲大桥', region: '嘉兴市秀洲区', type: '梁桥', navigable: '否', grade: 'B', checkTime: '2025-04-25', dataComplete: '是', publishStatus: '已发布', overdue: '是', path: [[120.680, 30.775], [120.685, 30.777], [120.690, 30.773], [120.695, 30.775]], color: '#5ad8a6', info: { '归属地区': '嘉兴市秀洲区', '桥梁名称': '秀洲大桥', '桥梁类型': '梁桥', '综合评价等级': 'B', '检测时间': '2025-04-25' } },
  { name: '金东大桥', region: '金华市金东区', type: '拱桥', navigable: '否', grade: 'A', checkTime: '2025-07-05', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[119.680, 29.085], [119.685, 29.087], [119.690, 29.083], [119.695, 29.085]], color: '#e86452', info: { '归属地区': '金华市金东区', '桥梁名称': '金东大桥', '桥梁类型': '拱桥', '综合评价等级': 'A', '检测时间': '2025-07-05' } },
  { name: '椒江大桥', region: '台州市椒江区', type: '斜拉桥', navigable: '是', grade: 'B', checkTime: '2025-06-12', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[121.430, 28.685], [121.435, 28.687], [121.440, 28.683], [121.445, 28.685]], color: '#945fb9', info: { '归属地区': '台州市椒江区', '桥梁名称': '椒江大桥', '桥梁类型': '斜拉桥', '综合评价等级': 'B', '检测时间': '2025-06-12' } },
  { name: '紫金大桥', region: '丽水市莲都区', type: '拱桥', navigable: '否', grade: 'A', checkTime: '2025-05-18', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[119.930, 28.465], [119.935, 28.467], [119.940, 28.463], [119.945, 28.465]], color: '#6dc8ec', info: { '归属地区': '丽水市莲都区', '桥梁名称': '紫金大桥', '桥梁类型': '拱桥', '综合评价等级': 'A', '检测时间': '2025-05-18' } },
  { name: '临平大桥', region: '杭州市临平区', type: '梁桥', navigable: '否', grade: 'B', checkTime: '2025-04-22', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.310, 30.415], [120.315, 30.417], [120.320, 30.413], [120.325, 30.415]], color: '#f6bd16', info: { '归属地区': '杭州市临平区', '桥梁名称': '临平大桥', '桥梁类型': '梁桥', '综合评价等级': 'B', '检测时间': '2025-04-22' } },
  { name: '江北大桥', region: '宁波市江北区', type: '斜拉桥', navigable: '是', grade: 'A', checkTime: '2025-03-28', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[121.530, 29.895], [121.535, 29.897], [121.540, 29.893], [121.545, 29.895]], color: '#5b8ff9', info: { '归属地区': '宁波市江北区', '桥梁名称': '江北大桥', '桥梁类型': '斜拉桥', '综合评价等级': 'A', '检测时间': '2025-03-28' } },
  { name: '龙湾大桥', region: '温州市龙湾区', type: '梁桥', navigable: '是', grade: 'C', checkTime: '2025-06-05', dataComplete: '否', publishStatus: '已发布', overdue: '是', path: [[120.820, 27.935], [120.825, 27.937], [120.830, 27.933], [120.835, 27.935]], color: '#5ad8a6', info: { '归属地区': '温州市龙湾区', '桥梁名称': '龙湾大桥', '桥梁类型': '梁桥', '综合评价等级': 'C', '检测时间': '2025-06-05' } },
  { name: '上虞大桥', region: '绍兴市上虞区', type: '拱桥', navigable: '否', grade: 'B', checkTime: '2025-07-10', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.870, 30.025], [120.875, 30.027], [120.880, 30.023], [120.885, 30.025]], color: '#e86452', info: { '归属地区': '绍兴市上虞区', '桥梁名称': '上虞大桥', '桥梁类型': '拱桥', '综合评价等级': 'B', '检测时间': '2025-07-10' } },
  { name: '萧山大桥', region: '杭州市萧山区', type: '梁桥', navigable: '是', grade: 'A', checkTime: '2025-05-30', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.270, 30.165], [120.275, 30.167], [120.280, 30.163], [120.285, 30.165]], color: '#945fb9', info: { '归属地区': '杭州市萧山区', '桥梁名称': '萧山大桥', '桥梁类型': '梁桥', '综合评价等级': 'A', '检测时间': '2025-05-30' } },
  { name: '德清大桥', region: '湖州市德清县', type: '拱桥', navigable: '否', grade: 'B', checkTime: '2025-04-15', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.190, 30.535], [120.195, 30.537], [120.200, 30.533], [120.205, 30.535]], color: '#6dc8ec', info: { '归属地区': '湖州市德清县', '桥梁名称': '德清大桥', '桥梁类型': '拱桥', '综合评价等级': 'B', '检测时间': '2025-04-15' } },
]
const tunnelFacilities: FacilityPoint[] = [
  { name: '紫金港北路下穿道', region: '杭州市西湖区', type: 'short', roadClass: '-', underground: '否', grade: 'B', checkTime: '2025-06-15', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.088, 30.310], [120.093, 30.312], [120.098, 30.308], [120.103, 30.310]], color: '#e86452', info: { '归属地区': '杭州市西湖区', '隧道名称': '紫金港北路下穿道', '隧道类型': '短隧道(L≤500m)', '城市道路隧道分类': '-', '综合评价等级': 'B', '检测时间': '2025-06-15' } },
  { name: '苏嘉路下穿道', region: '杭州市上城区', type: 'extraLong', roadClass: '特长隧道(L>3000m)', underground: '否', grade: 'E', checkTime: '2025-05-20', dataComplete: '是', publishStatus: '已发布', overdue: '是', path: [[120.168, 30.248], [120.173, 30.250], [120.178, 30.246], [120.183, 30.248]], color: '#5b8ff9', info: { '归属地区': '杭州市上城区', '隧道名称': '苏嘉路下穿道', '隧道类型': '特长隧道(L>3000m)', '城市道路隧道分类': '特长隧道(L>3000m)', '综合评价等级': 'E', '检测时间': '2025-05-20' } },
  { name: '复兴路隧道', region: '杭州市滨江区', type: 'short', roadClass: '-', underground: '否', grade: 'A', checkTime: '2025-04-10', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.172, 30.225], [120.177, 30.227], [120.182, 30.223], [120.187, 30.225]], color: '#5ad8a6', info: { '归属地区': '杭州市滨江区', '隧道名称': '复兴路隧道', '隧道类型': '短隧道(L≤500m)', '城市道路隧道分类': '-', '综合评价等级': 'A', '检测时间': '2025-04-10' } },
  { name: '环城北路隧道', region: '杭州市下城区', type: 'long', roadClass: '长隧道(1000m<L≤3000m)', underground: '是', grade: 'B', checkTime: '2025-07-01', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.155, 30.278], [120.160, 30.280], [120.165, 30.276], [120.170, 30.278]], color: '#f6bd16', info: { '归属地区': '杭州市下城区', '隧道名称': '环城北路隧道', '隧道类型': '长隧道(1000m<L≤3000m)', '城市道路隧道分类': '长隧道(1000m<L≤3000m)', '综合评价等级': 'B', '检测时间': '2025-07-01' } },
  { name: '半山隧道', region: '杭州市拱墅区', type: 'short', roadClass: '-', underground: '否', grade: 'C', checkTime: '2025-06-28', dataComplete: '否', publishStatus: '已发布', overdue: '是', path: [[120.138, 30.328], [120.143, 30.330], [120.148, 30.326], [120.153, 30.328]], color: '#945fb9', info: { '归属地区': '杭州市拱墅区', '隧道名称': '半山隧道', '隧道类型': '短隧道(L≤500m)', '城市道路隧道分类': '-', '综合评价等级': 'C', '检测时间': '2025-06-28' } },
  { name: '天一隧道', region: '宁波市海曙区', type: 'medium', roadClass: '中隧道(500m<L≤1000m)', underground: '是', grade: 'A', checkTime: '2025-03-15', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[121.548, 29.868], [121.553, 29.870], [121.558, 29.866], [121.563, 29.868]], color: '#6dc8ec', info: { '归属地区': '宁波市海曙区', '隧道名称': '天一隧道', '隧道类型': '中隧道(500m<L≤1000m)', '城市道路隧道分类': '中隧道(500m<L≤1000m)', '综合评价等级': 'A', '检测时间': '2025-03-15' } },
  { name: '五马隧道', region: '温州市鹿城区', type: 'extraLong', roadClass: '特长隧道(L>3000m)', underground: '是', grade: 'B', checkTime: '2025-05-08', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.688, 28.008], [120.693, 28.010], [120.698, 28.006], [120.703, 28.008]], color: '#f6bd16', info: { '归属地区': '温州市鹿城区', '隧道名称': '五马隧道', '隧道类型': '特长隧道(L>3000m)', '城市道路隧道分类': '特长隧道(L>3000m)', '综合评价等级': 'B', '检测时间': '2025-05-08' } },
  { name: '鲁迅路隧道', region: '绍兴市越城区', type: 'short', roadClass: '短隧道(L≤500m)', underground: '是', grade: 'B', checkTime: '2025-06-20', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.578, 30.008], [120.583, 30.010], [120.588, 30.006], [120.593, 30.008]], color: '#5b8ff9', info: { '归属地区': '绍兴市越城区', '隧道名称': '鲁迅路隧道', '隧道类型': '短隧道(L≤500m)', '城市道路隧道分类': '短隧道(L≤500m)', '综合评价等级': 'B', '检测时间': '2025-06-20' } },
  { name: '太湖隧道', region: '湖州市吴兴区', type: 'extraLong', roadClass: '特长隧道(L>3000m)', underground: '是', grade: 'A', checkTime: '2025-04-25', dataComplete: '是', publishStatus: '已发布', overdue: '是', path: [[120.078, 30.868], [120.083, 30.870], [120.088, 30.866], [120.093, 30.868]], color: '#5ad8a6', info: { '归属地区': '湖州市吴兴区', '隧道名称': '太湖隧道', '隧道类型': '特长隧道(L>3000m)', '城市道路隧道分类': '特长隧道(L>3000m)', '综合评价等级': 'A', '检测时间': '2025-04-25' } },
  { name: '南湖隧道', region: '嘉兴市南湖区', type: 'short', roadClass: '-', underground: '否', grade: 'C', checkTime: '2025-07-05', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.758, 30.748], [120.763, 30.750], [120.768, 30.746], [120.773, 30.748]], color: '#e86452', info: { '归属地区': '嘉兴市南湖区', '隧道名称': '南湖隧道', '隧道类型': '短隧道(L≤500m)', '城市道路隧道分类': '-', '综合评价等级': 'C', '检测时间': '2025-07-05' } },
  { name: '双龙隧道', region: '金华市婺城区', type: 'medium', roadClass: '中隧道(500m<L≤1000m)', underground: '是', grade: 'B', checkTime: '2025-06-12', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[119.648, 29.088], [119.653, 29.090], [119.658, 29.086], [119.663, 29.088]], color: '#945fb9', info: { '归属地区': '金华市婺城区', '隧道名称': '双龙隧道', '隧道类型': '中隧道(500m<L≤1000m)', '城市道路隧道分类': '中隧道(500m<L≤1000m)', '综合评价等级': 'B', '检测时间': '2025-06-12' } },
  { name: '紫金隧道', region: '丽水市莲都区', type: 'extraLong', roadClass: '特长隧道(L>3000m)', underground: '是', grade: 'A', checkTime: '2025-05-18', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[119.918, 28.478], [119.923, 28.480], [119.928, 28.476], [119.933, 28.478]], color: '#6dc8ec', info: { '归属地区': '丽水市莲都区', '隧道名称': '紫金隧道', '隧道类型': '特长隧道(L>3000m)', '城市道路隧道分类': '特长隧道(L>3000m)', '综合评价等级': 'A', '检测时间': '2025-05-18' } },
  { name: '临平下穿道', region: '杭州市临平区', type: 'short', roadClass: '-', underground: '否', grade: 'B', checkTime: '2025-04-22', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.298, 30.418], [120.303, 30.420], [120.308, 30.416], [120.313, 30.418]], color: '#f6bd16', info: { '归属地区': '杭州市临平区', '隧道名称': '临平下穿道', '隧道类型': '短隧道(L≤500m)', '城市道路隧道分类': '-', '综合评价等级': 'B', '检测时间': '2025-04-22' } },
  { name: '江北隧道', region: '宁波市江北区', type: 'extraLong', roadClass: '特长隧道(L>3000m)', underground: '是', grade: 'A', checkTime: '2025-03-28', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[121.538, 29.888], [121.543, 29.890], [121.548, 29.886], [121.553, 29.888]], color: '#5b8ff9', info: { '归属地区': '宁波市江北区', '隧道名称': '江北隧道', '隧道类型': '特长隧道(L>3000m)', '城市道路隧道分类': '特长隧道(L>3000m)', '综合评价等级': 'A', '检测时间': '2025-03-28' } },
  { name: '龙湾下穿道', region: '温州市龙湾区', type: 'short', roadClass: '-', underground: '否', grade: 'C', checkTime: '2025-06-05', dataComplete: '否', publishStatus: '已发布', overdue: '是', path: [[120.808, 27.938], [120.813, 27.940], [120.818, 27.936], [120.823, 27.938]], color: '#5ad8a6', info: { '归属地区': '温州市龙湾区', '隧道名称': '龙湾下穿道', '隧道类型': '短隧道(L≤500m)', '城市道路隧道分类': '-', '综合评价等级': 'C', '检测时间': '2025-06-05' } },
  { name: '上虞隧道', region: '绍兴市上虞区', type: 'short', roadClass: '短隧道(L≤500m)', underground: '是', grade: 'B', checkTime: '2025-07-10', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.868, 30.028], [120.873, 30.030], [120.878, 30.026], [120.883, 30.028]], color: '#e86452', info: { '归属地区': '绍兴市上虞区', '隧道名称': '上虞隧道', '隧道类型': '短隧道(L≤500m)', '城市道路隧道分类': '短隧道(L≤500m)', '综合评价等级': 'B', '检测时间': '2025-07-10' } },
  { name: '萧山隧道', region: '杭州市萧山区', type: 'extraLong', roadClass: '特长隧道(L>3000m)', underground: '是', grade: 'A', checkTime: '2025-05-30', dataComplete: '是', publishStatus: '已发布', overdue: '否', path: [[120.268, 30.168], [120.273, 30.170], [120.278, 30.166], [120.283, 30.168]], color: '#945fb9', info: { '归属地区': '杭州市萧山区', '隧道名称': '萧山隧道', '隧道类型': '特长隧道(L>3000m)', '城市道路隧道分类': '特长隧道(L>3000m)', '综合评价等级': 'A', '检测时间': '2025-05-30' } },
  { name: '德清下穿道', region: '湖州市德清县', type: 'short', roadClass: '-', underground: '否', grade: 'B', checkTime: '2025-04-15', dataComplete: '是', publishStatus: '草稿', overdue: '否', path: [[120.188, 30.538], [120.193, 30.540], [120.198, 30.536], [120.203, 30.538]], color: '#6dc8ec', info: { '归属地区': '湖州市德清县', '隧道名称': '德清下穿道', '隧道类型': '短隧道(L≤500m)', '城市道路隧道分类': '-', '综合评价等级': 'B', '检测时间': '2025-04-15' } },
]

// 设施概览右侧列表数据（引用地图设施点位数据，单一数据源）
const overviewRoadList = roadFacilities
const overviewBridgeList = bridgeFacilities
const overviewTunnelList = tunnelFacilities

// ===== 设施情况页右侧列表数据（补充 roadType/bridgeType/bridgeClass/tunnelType/tunnelClass 字段）=====
// 道路类型映射：城市快速路→快速路，其余保持原值
roadFacilities.forEach(r => { r.roadType = r.level === '城市快速路' ? '快速路' : r.level })
// 桥梁类型与分类（城市道路桥梁/人行天桥，特大桥/大桥/中桥/小桥/立交桥/高架桥/其他）
const bridgeTypeMap: Record<string, string> = {}
const bridgeClassAssign = ['特大桥', '大桥', '中桥', '小桥', '立交桥', '高架桥', '其他', '特大桥', '大桥', '中桥', '小桥', '立交桥', '高架桥', '其他', '特大桥', '大桥', '中桥', '小桥']
bridgeFacilities.forEach((b, i) => {
  // 按名称分配类型（大部分为城市道路桥梁，少数为人行天桥）
  b.bridgeType = b.navigable === '否' && (i % 5 === 0) ? '人行天桥' : '城市道路桥梁'
  b.bridgeClass = bridgeClassAssign[i % bridgeClassAssign.length]
})
// 隧道类型与分类（城市道路隧道/人行地道，特长隧道/长隧道/中隧道/短隧道）
const tunnelTypeAssign = ['城市道路隧道', '城市道路隧道', '城市道路隧道', '城市道路隧道', '城市道路隧道', '城市道路隧道', '城市道路隧道', '人行地道', '城市道路隧道', '人行地道', '城市道路隧道', '城市道路隧道', '城市道路隧道', '城市道路隧道', '人行地道', '城市道路隧道', '城市道路隧道', '人行地道']
const tunnelClassAssign = ['短隧道', '特长隧道', '短隧道', '长隧道', '短隧道', '中隧道', '特长隧道', '短隧道', '特长隧道', '短隧道', '中隧道', '特长隧道', '短隧道', '特长隧道', '短隧道', '短隧道', '特长隧道', '短隧道']
// 隧道施工方法
const tunnelMethodAssign = ['shield', 'mining', 'openCut', 'immersedTube', 'mining', 'shield', 'mining', 'openCut', 'shield', 'none', 'mining', 'immersedTube', 'other', 'mining', 'openCut', 'shield', 'mining', 'none']
tunnelFacilities.forEach((t, i) => {
  t.tunnelType = tunnelTypeAssign[i] || '城市道路隧道'
  t.tunnelClass = tunnelClassAssign[i] || '短隧道'
  t.constructionMethod = tunnelMethodAssign[i] || 'shield'
})

// ===== 设施情况页右侧地市综合排名数据 =====
// 指标：人均城市道路面积(m²)、建成区路网密度(km/km²)、建成区道路面积率(%)、建成区道路长度(km)、道路面积(万m²)、人行道面积(万m²)、建成区道路面积(万m²)

// ===== 统计年鉴数据（7个指标全省汇总值） =====
const yearbookIndicators = [
  { key: 'perCapitaRoadArea', label: '人均城市道路面积', value: '14.2', unit: 'm²' },
  { key: 'networkDensity', label: '建成区路网密度', value: '5.7', unit: 'km/km²' },
  { key: 'roadAreaRate', label: '建成区道路面积率', value: '13.8', unit: '%' },
  { key: 'roadLength', label: '建成区道路长度', value: '1,543.2', unit: 'km' },
  { key: 'roadArea', label: '道路面积', value: '14,250.6', unit: '万m²' },
  { key: 'sidewalkArea', label: '人行道面积', value: '2,892.3', unit: '万m²' },
  { key: 'builtRoadArea', label: '建成区道路面积', value: '9,956.8', unit: '万m²' },
]
interface CityRankData {
  city: string
  perCapitaRoadArea: number   // 人均城市道路面积 m²
  networkDensity: number      // 建成区路网密度 km/km²
  roadAreaRate: number        // 建成区道路面积率 %
  roadLength: number          // 建成区道路长度 km
  roadArea: number            // 道路面积 万m²
  sidewalkArea: number        // 人行道面积 万m²
  builtRoadArea: number       // 建成区道路面积 万m²
}

const cityRankData: CityRankData[] = [
  { city: '杭州市', perCapitaRoadArea: 18.6, networkDensity: 7.8, roadAreaRate: 18.5, roadLength: 286.5, roadArea: 3186.5, sidewalkArea: 638.2, builtRoadArea: 2150.3 },
  { city: '宁波市', perCapitaRoadArea: 17.2, networkDensity: 7.2, roadAreaRate: 17.1, roadLength: 198.3, roadArea: 2283.6, sidewalkArea: 462.1, builtRoadArea: 1586.4 },
  { city: '温州市', perCapitaRoadArea: 15.8, networkDensity: 6.5, roadAreaRate: 15.6, roadLength: 156.8, roadArea: 1568.9, sidewalkArea: 318.5, builtRoadArea: 1098.2 },
  { city: '绍兴市', perCapitaRoadArea: 14.6, networkDensity: 6.1, roadAreaRate: 14.8, roadLength: 142.6, roadArea: 1287.4, sidewalkArea: 269.8, builtRoadArea: 918.6 },
  { city: '湖州市', perCapitaRoadArea: 13.9, networkDensity: 5.8, roadAreaRate: 14.2, roadLength: 96.2, roadArea: 892.5, sidewalkArea: 185.6, builtRoadArea: 638.4 },
  { city: '嘉兴市', perCapitaRoadArea: 13.2, networkDensity: 5.6, roadAreaRate: 13.8, roadLength: 108.4, roadArea: 968.3, sidewalkArea: 198.2, builtRoadArea: 685.7 },
  { city: '金华市', perCapitaRoadArea: 12.8, networkDensity: 5.3, roadAreaRate: 13.2, roadLength: 112.7, roadArea: 1024.6, sidewalkArea: 205.4, builtRoadArea: 726.8 },
  { city: '台州市', perCapitaRoadArea: 12.4, networkDensity: 5.1, roadAreaRate: 12.6, roadLength: 134.9, roadArea: 1158.2, sidewalkArea: 236.5, builtRoadArea: 812.5 },
  { city: '丽水市', perCapitaRoadArea: 11.8, networkDensity: 4.8, roadAreaRate: 12.1, roadLength: 89.3, roadArea: 726.4, sidewalkArea: 148.6, builtRoadArea: 528.9 },
  { city: '衢州市', perCapitaRoadArea: 11.2, networkDensity: 4.5, roadAreaRate: 11.5, roadLength: 78.5, roadArea: 658.9, sidewalkArea: 132.4, builtRoadArea: 468.2 },
  { city: '舟山市', perCapitaRoadArea: 10.6, networkDensity: 4.2, roadAreaRate: 10.8, roadLength: 52.6, roadArea: 486.7, sidewalkArea: 98.5, builtRoadArea: 356.3 },
]

// 当前选中的排名指标
const cityRankIndicator = ref<keyof CityRankData>('perCapitaRoadArea')

// 统计年鉴中选中的指标（用于联动）
const selectedYearbookIndicator = ref<string>('')

// 是否显示地市排名图表
const showCityRankChart = computed(() => !!selectedYearbookIndicator.value)

// 当前图表标题
const currentChartTitle = computed(() => {
  const indicator = yearbookIndicators.find(ind => ind.key === selectedYearbookIndicator.value)
  return indicator ? `${indicator.label} - 地市排名` : '地市排名'
})

// 指标显示单位
const cityRankUnitMap: Record<string, string> = {
  perCapitaRoadArea: 'm²',
  networkDensity: 'km/km²',
  roadAreaRate: '%',
  roadLength: 'km',
  roadArea: '万m²',
  sidewalkArea: '万m²',
  builtRoadArea: '万m²',
}

// 筛选后的地市排名数据（按指标值降序排列）
const filteredCityRankData = computed(() => {
  const key = cityRankIndicator.value
  const unit = cityRankUnitMap[key] || ''
  return [...cityRankData]
    .sort((a, b) => b[key] - a[key])
    .map(item => ({
      city: item.city,
      value: item[key] as number,
      display: `${item[key]} ${unit}`,
    }))
})

// 地市综合排名条形宽度计算
function getCityRankBarWidth(value: number): number {
  const maxValue = filteredCityRankData.value.length > 0 ? filteredCityRankData.value[0].value : 0
  return maxValue > 0 ? (value / maxValue) * 100 : 0
}

// 统计年鉴指标点击处理（联动地市排名图表）
function handleYearbookClick(key: string) {
  selectedYearbookIndicator.value = key
  // 同步更新 cityRankIndicator 以刷新图表数据
  if (key in cityRankUnitMap) {
    cityRankIndicator.value = key as keyof CityRankData
  }
}

// 设施情况页筛选状态
const facilityRoadFilter = reactive({ roadType: '', name: '' })
const facilityBridgeFilter = reactive({ bridgeType: '', bridgeClass: '', name: '' })
const facilityTunnelFilter = reactive({ tunnelType: '', tunnelClass: '', name: '' })

// 设施情况页筛选后列表
const filteredFacilityRoadList = computed(() => {
  return roadFacilities.filter(r => {
    if (facilityRoadFilter.roadType && r.roadType !== facilityRoadFilter.roadType) return false
    if (facilityRoadFilter.name && !r.name.includes(facilityRoadFilter.name)) return false
    return true
  })
})
const filteredFacilityBridgeList = computed(() => {
  return bridgeFacilities.filter(b => {
    if (facilityBridgeFilter.bridgeType && b.bridgeType !== facilityBridgeFilter.bridgeType) return false
    if (facilityBridgeFilter.bridgeClass && b.bridgeClass !== facilityBridgeFilter.bridgeClass) return false
    if (facilityBridgeFilter.name && !b.name.includes(facilityBridgeFilter.name)) return false
    return true
  })
})
const filteredFacilityTunnelList = computed(() => {
  return tunnelFacilities.filter(t => {
    if (facilityTunnelFilter.tunnelType && t.tunnelType !== facilityTunnelFilter.tunnelType) return false
    if (facilityTunnelFilter.tunnelClass && t.tunnelClass !== facilityTunnelFilter.tunnelClass) return false
    if (facilityTunnelFilter.name && !t.name.includes(facilityTunnelFilter.name)) return false
    return true
  })
})

const filteredRoadList = computed(() => {
  return overviewRoadList.filter(r => {
    if (roadFilter.region && !r.region?.includes(roadFilter.region)) return false
    if (roadFilter.name && !r.name.includes(roadFilter.name)) return false
    if (roadFilter.level && r.level !== roadFilter.level) return false
    if (roadFilter.grade && r.grade !== roadFilter.grade) return false
    if (roadFilter.dataComplete && r.dataComplete !== roadFilter.dataComplete) return false
    if (roadFilter.publishStatus && r.publishStatus !== roadFilter.publishStatus) return false
    return true
  })
})
const filteredBridgeList = computed(() => {
  return overviewBridgeList.filter(b => {
    if (bridgeFilter.region && !b.region?.includes(bridgeFilter.region)) return false
    if (bridgeFilter.name && !b.name.includes(bridgeFilter.name)) return false
    if (bridgeFilter.type && b.type !== bridgeFilter.type) return false
    if (bridgeFilter.navigable && b.navigable !== bridgeFilter.navigable) return false
    if (bridgeFilter.grade && b.grade !== bridgeFilter.grade) return false
    if (bridgeFilter.dataComplete && b.dataComplete !== bridgeFilter.dataComplete) return false
    if (bridgeFilter.publishStatus && b.publishStatus !== bridgeFilter.publishStatus) return false
    return true
  })
})
const filteredTunnelList = computed(() => {
  return overviewTunnelList.filter(t => {
    if (tunnelFilter.region && !t.region?.includes(tunnelFilter.region)) return false
    if (tunnelFilter.name && !t.name.includes(tunnelFilter.name)) return false
    if (tunnelFilter.type && t.type !== tunnelFilter.type) return false
    if (tunnelFilter.roadClass && t.roadClass !== tunnelFilter.roadClass) return false
    if (tunnelFilter.underground && t.underground !== tunnelFilter.underground) return false
    if (tunnelFilter.grade && t.grade !== tunnelFilter.grade) return false
    if (tunnelFilter.dataComplete && t.dataComplete !== tunnelFilter.dataComplete) return false
    if (tunnelFilter.publishStatus && t.publishStatus !== tunnelFilter.publishStatus) return false
    return true
  })
})

let mapOverlays: any[] = []
let mapInfoWindow: any = null
let highlightedOverlay: any = null
const selectedFacility = shallowRef<any>(null)

// 高亮指定 polyline，重置其余
function highlightPolyline(target: any) {
  mapOverlays.forEach(o => {
    if (o === target) {
      o.setOptions({ strokeWeight: 10, strokeOpacity: 1, strokeColor: '#FFD700' })
    } else {
      const fac = o.extData?.fac
      o.setOptions({ strokeWeight: 4, strokeOpacity: 0.9, strokeColor: fac?.color || '#1890ff' })
    }
  })
  highlightedOverlay = target
}

function initOverviewMap() {
  const AMap = (window as any).AMap
  if (!overviewMapRef.value || !AMap) return
  // 如果容器不可见（道路统计模式），不初始化高德地图
  const isStatsMode = cockpitTab.value === 'overview' && roadMapMode.value === 'stats'
  if (isStatsMode) return
  if (overviewMap) overviewMap.destroy()
  const layers: any[] = []
  if (mapStyle.value === 'satellite') {
    layers.push(new AMap.TileLayer.Satellite())
    layers.push(new AMap.TileLayer.RoadNet())
  }
  const zoom = 11
  const center: [number, number] = [120.15, 30.27]
  overviewMap = new AMap.Map(overviewMapRef.value, {
    zoom, center, layers,
    viewMode: '2D', dragEnable: true, zoomEnable: true,
    mapStyle: 'amap://styles/dark',
  })
  addCityMarkers()
  initMapOverlays()
}

// 项目管理页面 - 初始化项目地图
function initProjectMap() {
  const AMap = (window as any).AMap
  if (!projectMapRef.value || !AMap) return
  if (projectMap) projectMap.destroy()
  
  const layers: any[] = []
  if (projectMapStyle.value === 'satellite') {
    layers.push(new AMap.TileLayer.Satellite())
    layers.push(new AMap.TileLayer.RoadNet())
  }
  
  const zoom = 8
  const center: [number, number] = [120.15, 29.5]
  projectMap = new AMap.Map(projectMapRef.value, {
    zoom, center, layers,
    viewMode: '2D', dragEnable: true, zoomEnable: true,
    mapStyle: 'amap://styles/dark',
  })
  
  // 添加项目点位标记
  addProjectMarkers()
  
  // 初始化信息窗口
  projectMapInfoWindow = new AMap.InfoWindow({
    isCustom: true,
    autoMove: true,
    offset: new AMap.Pixel(0, -10),
  })
}

// 项目管理页面 - 添加项目点位标记
function addProjectMarkers() {
  const AMap = (window as any).AMap
  if (!projectMap || !AMap) return
  
  // 清除旧标记
  if (projectMapOverlays.length > 0) {
    projectMap.remove(projectMapOverlays)
    projectMapOverlays = []
  }
  
  // 定义不同项目类型的颜色
  const typeConfig: Record<string, { color: string }> = {
    '道路运维': { color: '#5b8ff9' },
    '桥梁运维': { color: '#5ad8a6' },
    '隧道运维': { color: '#f6bd16' },
    '道路新建': { color: '#e86452' },
    '桥梁新建': { color: '#6dc8ec' },
    '隧道新建': { color: '#945fb9' },
  }
  
  // 合并所有项目数据
  const allProjects = [...opsProjectList.value, ...newProjectList.value]
  
  allProjects.forEach(project => {
    if (!project.path || project.path.length < 2) return
    
    const config = typeConfig[project.type] || { color: '#5b8ff9' }
    
    // 创建折线
    const polyline = new AMap.Polyline({
      path: project.path.map((p: [number, number]) => new AMap.LngLat(p[0], p[1])),
      strokeColor: config.color,
      strokeWeight: 5,
      strokeOpacity: 0.9,
      lineJoin: 'round',
      lineCap: 'round',
      cursor: 'pointer',
    })
    
    // 点击事件：显示详情弹窗
    polyline.on('click', () => {
      if (project.type.includes('运维')) {
        viewOpsProjectDetail(project)
      } else {
        viewNewProjectDetail(project)
      }
    })
    
    projectMap.add(polyline)
    projectMapOverlays.push(polyline)
  })
}

function addCityMarkers() {
  const AMap = (window as any).AMap
  if (!overviewMap || !AMap) return
  const cityList = [
    { name: '杭州', pos: [120.15, 30.27], color: '#5b8ff9' },
    { name: '宁波', pos: [121.55, 29.87], color: '#5ad8a6' },
    { name: '温州', pos: [120.70, 28.00], color: '#f6bd16' },
    { name: '绍兴', pos: [120.58, 30.00], color: '#e86452' },
    { name: '湖州', pos: [120.08, 30.87], color: '#6dc8ec' },
    { name: '嘉兴', pos: [120.76, 30.75], color: '#945fb9' },
    { name: '金华', pos: [119.65, 29.08], color: '#5b8ff9' },
    { name: '衢州', pos: [118.87, 28.94], color: '#5ad8a6' },
    { name: '台州', pos: [121.42, 28.66], color: '#f6bd16' },
    { name: '丽水', pos: [119.92, 28.47], color: '#e86452' },
    { name: '舟山', pos: [122.11, 30.02], color: '#6dc8ec' },
  ]
  cityList.forEach(c => {
    const marker = new AMap.Marker({
      position: c.pos,
      content: `<div style="display:flex;align-items:center;gap:4px;pointer-events:none">
        <div style="width:10px;height:10px;border-radius:50%;background:${c.color};box-shadow:0 0 8px ${c.color}"></div>
        <span style="color:#8ab4f8;font-size: 15px;text-shadow:0 1px 3px rgba(0,0,0,0.8)">${c.name}</span>
      </div>`,
      offset: new AMap.Pixel(0, 0),
    })
    overviewMap.add(marker)
  })
}

// 道路统计模式：各市道路里程标注
function addCityRoadMileageMarkers() {
  const AMap = (window as any).AMap
  if (!overviewMap || !AMap) return
  const cities = [
    { name: '杭州市', pos: [120.15, 30.27] },
    { name: '宁波市', pos: [121.55, 29.87] },
    { name: '温州市', pos: [120.70, 28.00] },
    { name: '绍兴市', pos: [120.58, 30.00] },
    { name: '湖州市', pos: [120.08, 30.87] },
    { name: '嘉兴市', pos: [120.76, 30.75] },
    { name: '金华市', pos: [119.65, 29.08] },
    { name: '衢州市', pos: [118.87, 28.94] },
    { name: '台州市', pos: [121.42, 28.66] },
    { name: '丽水市', pos: [119.92, 28.47] },
    { name: '舟山市', pos: [122.11, 30.02] },
  ]
  cities.forEach(city => {
    const data = cityRoadMileage[city.name]
    if (!data) return
    const marker = new AMap.Marker({
      position: city.pos,
      content: `<div class="city-mileage-marker">
        <div class="mileage-dot" style="background:${data.color};box-shadow:0 0 10px ${data.color}"></div>
        <div class="mileage-label">
          <div class="city-name">${city.name.replace('市', '')}</div>
          <div class="mileage-value">${data.mileage}<span class="mileage-unit">km</span></div>
        </div>
      </div>`,
      offset: new AMap.Pixel(0, 0),
    })
    overviewMap.add(marker)
  })
}

function initMapOverlays() {
  const AMap = (window as any).AMap
  if (!overviewMap || !AMap) return
  mapOverlays.forEach(o => overviewMap.remove(o))
  mapOverlays = []
  highlightedOverlay = null
  if (mapInfoWindow) { mapInfoWindow.close(); mapInfoWindow = null }
  let facilities = activeLayer.value === 'road' ? roadFacilities
    : activeLayer.value === 'bridge' ? bridgeFacilities : tunnelFacilities
  
  // 隧道图层根据施工方法筛选
  if (activeLayer.value === 'tunnel' && tunnelMapMode.value === 'network') {
    facilities = facilities.filter(fac => {
      const method = (fac as any).constructionMethod || 'shield'
      return tunnelMethodChecked[method]
    })
  }
  
  mapInfoWindow = new AMap.InfoWindow({ isCustom: true, autoMove: true, offset: new AMap.Pixel(0, -10) })
  facilities.forEach((fac, idx) => {
    const polyline = new AMap.Polyline({
      path: fac.path.map((p: [number, number]) => new AMap.LngLat(p[0], p[1])),
      strokeColor: fac.color, strokeWeight: 4, strokeOpacity: 0.9,
      lineJoin: 'round', lineCap: 'round', cursor: 'pointer', extData: { fac, idx },
    })
    polyline.on('mouseover', () => {
      if (polyline !== highlightedOverlay) polyline.setOptions({ strokeWeight: 7, strokeOpacity: 1 })
    })
    polyline.on('mouseout', () => {
      if (polyline !== highlightedOverlay) polyline.setOptions({ strokeWeight: 4, strokeOpacity: 0.9 })
    })
    polyline.on('click', () => {
      highlightPolyline(polyline)
      // 如果是道路图层，点击后弹出道路详情弹窗
      if (activeLayer.value === 'road') {
        const roadData = {
          name: fac.info['道路名称'] || fac.name,
          grade: fac.info['道路等级'] || '',
          region: fac.info['归属地区'] || '',
          location: fac.path ? `MULTILINESTRING(${JSON.stringify(fac.path)})` : '',
          industryUnit: '浙江省-省政府机构-省建设厅-城市建设处',
          industryPerson: '王雨晴',
          industryContact: '17360312375',
          manageUnit: '浙江省-省政府机构-省建设厅-城市建设处',
          managePerson: '王雨晴',
          manageContact: '17360312375',
          maintainUnit: '林木养护公司',
          maintainPerson: '李四',
          maintainContact: '18419970005',
          policeUnit: '余杭区公安分局交警大队',
          policePerson: '张慧超',
          policeContact: '13777374512',
        }
        viewRoadDetail(roadData)
      } else if (activeLayer.value === 'bridge') {
        // 桥梁图层，点击后弹出桥梁详情弹窗
        const bridgeData = {
          name: fac.info['桥梁名称'] || fac.name,
          type: fac.info['桥梁类型'] || '',
          region: fac.info['归属地区'] || '',
          isNavigation: (fac as any).navigable || '',
          evalGrade: fac.info['综合评价等级'] || '',
          checkTime: fac.info['检测时间'] || '',
          overdue: (fac as any).overdue || '',
          location: fac.path ? `MULTILINESTRING(${JSON.stringify(fac.path)})` : '',
          industryUnit: '浙江省-省政府机构-省建设厅-城市建设处',
          industryPerson: '王雨晴',
          industryContact: '17360312375',
          manageUnit: '浙江省-省政府机构-省建设厅-城市建设处',
          managePerson: '王雨晴',
          manageContact: '17360312375',
          maintainUnit: '林木养护公司',
          maintainPerson: '李四',
          maintainContact: '18419970005',
          policeUnit: '余杭区公安分局交警大队',
          policePerson: '张慧超',
          policeContact: '13777374512',
        }
        viewBridgeDetail(bridgeData)
      } else if (activeLayer.value === 'tunnel') {
        // 隧道图层，点击后弹出隧道详情弹窗
        const tunnelData = {
          name: fac.info['隧道名称'] || fac.name,
          type: fac.info['隧道类型'] || '',
          region: fac.info['归属地区'] || '',
          roadClass: (fac as any).roadClass || '',
          underground: (fac as any).underground || '',
          evalGrade: fac.info['综合评价等级'] || '',
          checkTime: fac.info['检测时间'] || '',
          overdue: (fac as any).overdue || '',
          location: fac.path ? `MULTILINESTRING(${JSON.stringify(fac.path)})` : '',
          industryUnit: '浙江省-省政府机构-省建设厅-城市建设处',
          industryPerson: '王雨晴',
          industryContact: '17360312375',
          manageUnit: '浙江省-省政府机构-省建设厅-城市建设处',
          managePerson: '王雨晴',
          manageContact: '17360312375',
          maintainUnit: '养护单位001',
          maintainPerson: '测试余杭',
          maintainContact: '15678945678',
          policeUnit: '杭州市公安局交警支队',
          policePerson: '李俊琦',
          policeContact: '13567194276',
        }
        viewTunnelDetail(tunnelData)
      } else {
        // 其他情况显示原有InfoWindow
        const mid = fac.path[Math.floor(fac.path.length / 2)]
        const gradeColor = (g: string) => ({ A: '#5b8ff9', B: '#5ad8a6', C: '#f6bd16', D: '#e86452', E: '#e86452' }[g] || '#fff')
        let html = `<div class="map-info-popup"><div class="popup-row"><span class="popup-label">归属地区</span><span class="popup-value">${fac.info['归属地区']}</span></div>`
        for (const [k, v] of Object.entries(fac.info)) {
          if (k === '归属地区') continue
          if (k.includes('等级')) {
            html += `<div class="popup-row"><span class="popup-label">${k}</span><span class="popup-value grade" style="color:${gradeColor(v)}">${v}</span></div>`
          } else {
            html += `<div class="popup-row"><span class="popup-label">${k}</span><span class="popup-value">${v}</span></div>`
          }
        }
        html += '</div>'
        mapInfoWindow.setContent(html)
        mapInfoWindow.open(overviewMap, new AMap.LngLat(mid[0], mid[1]))
      }
    })
    overviewMap.add(polyline)
    mapOverlays.push(polyline)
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

// ===== 运维管理 =====
const opsLayer = ref<'road' | 'bridge' | 'tunnel'>('road')
const opsSubLayer = ref<'type' | 'eval'>('type')
const showOpsInspectDetail = ref(false)
const showOpsHiddenDetail = ref(false)
const showOpsAssessDetail = ref(false)

// 运维管理2环形图悬浮展示
const showRingTooltip = (type: string, e?: MouseEvent) => {
  // 关闭已有的tooltip
  const existing = document.querySelector('.ring-tooltip')
  if (existing) existing.remove()
  
  let title = ''
  let items: any[] = []
  
  if (type === 'road') {
    title = '道路分级情况统计'
    items = [
      { grade: 'A级', count: 1831.60, unit: 'km', percent: 49.97, color: '#5b8ff9' },
      { grade: 'B级', count: 1754.46, unit: 'km', percent: 47.87, color: '#5ad8a6' },
      { grade: 'C级', count: 47.80, unit: 'km', percent: 1.3, color: '#f6bd16' },
      { grade: 'D级', count: 31.54, unit: 'km', percent: 0.86, color: '#e86452' }
    ]
  } else if (type === 'bridge') {
    title = '桥梁分级情况统计'
    items = [
      { grade: 'A级', count: 2095, unit: '座', percent: 44.89, color: '#5b8ff9' },
      { grade: 'B级', count: 2256, unit: '座', percent: 48.34, color: '#5ad8a6' },
      { grade: 'C级', count: 291, unit: '座', percent: 6.23, color: '#f6bd16' },
      { grade: 'D级', count: 25, unit: '座', percent: 0.54, color: '#e86452' },
      { grade: 'E级', count: 0, unit: '座', percent: 0, color: '#945fb9' },
      { grade: '合格', count: 4646, unit: '座', percent: 99.46, color: '#52c41a' },
      { grade: '不合格', count: 25, unit: '座', percent: 0.54, color: '#ff4d4f' }
    ]
  } else if (type === 'tunnel') {
    title = '隧道分级情况统计'
    items = [
      { grade: 'A级', count: 123, unit: '座', percent: 50.41, color: '#5b8ff9' },
      { grade: 'B级', count: 82, unit: '座', percent: 33.61, color: '#5ad8a6' },
      { grade: 'C级', count: 39, unit: '座', percent: 15.98, color: '#f6bd16' },
      { grade: 'D级', count: 0, unit: '座', percent: 0, color: '#e86452' },
      { grade: 'E级', count: 0, unit: '座', percent: 0, color: '#945fb9' }
    ]
  }
  
  // 创建悬浮提示框
  const tooltip = document.createElement('div')
  tooltip.className = 'ring-tooltip'
  tooltip.innerHTML = `
    <div class="tooltip-title">${title}</div>
    ${items.map(item => `
      <div class="tooltip-item">
        <span class="tooltip-dot" style="background: ${item.color}"></span>
        <span class="tooltip-label">${item.grade}</span>
        <span class="tooltip-value">${item.count}${item.unit} (${item.percent}%)</span>
      </div>
    `).join('')}
  `
  
  // 添加到页面
  document.body.appendChild(tooltip)
  
  // 定位到点击位置附近
  if (e) {
    const x = e.clientX
    const y = e.clientY
    tooltip.style.left = `${x + 15}px`
    tooltip.style.top = `${y - 10}px`
  }
  
  // 点击其他区域关闭
  const closeHandler = (ev: MouseEvent) => {
    if (!tooltip.contains(ev.target as Node)) {
      tooltip.remove()
      document.removeEventListener('click', closeHandler)
    }
  }
  setTimeout(() => {
    document.addEventListener('click', closeHandler)
  }, 100)
  
  // 5秒后自动关闭
  setTimeout(() => {
    if (document.body.contains(tooltip)) {
      tooltip.remove()
    }
  }, 5000)
}

// 风险提示自动弹窗
let hasShownRiskHint = false // 标记是否已显示过

// 页面加载后自动弹出风险提示
onMounted(() => {
  // 延迟执行，确保DOM完全渲染
  nextTick(() => {
    setTimeout(() => {
      if (!hasShownRiskHint) {
        showTrendRiskModal.value = true
        hasShownRiskHint = true
        console.log('自动弹出风险提示弹窗')
      }
    }, 1000)
  })
})

// 风险隐患表和提示单下载
const handleRiskHintDownload = () => {
  const tabLabel = { road: '道路', bridge: '桥梁', tunnel: '隧道' }[trendRiskTab.value]
  const data = riskHintData[trendRiskTab.value]
  let content = `风险隐患表和提示单 - ${tabLabel}\n`
  content += '='.repeat(50) + '\n\n'
  // 设施检测
  const fi = data.facilityInspection
  content += `【设施检测】\n应检测: ${fi.shouldInspect}条, 已检测: ${fi.inspected}条, 应检未检: ${fi.uninspected}条, 超期未检: ${fi.overdue}条`
  if ('gradeD' in fi) content += `, D级: ${fi.gradeD}条`
  if ('gradeDE' in fi) content += `, D/E级: ${fi.gradeDE}条`
  if ('unqualified' in fi) content += `, 不合格: ${fi.unqualified}条`
  content += `, 应修未修: ${fi.shouldRepair}条\n\n`
  // 隐患排查
  const hd = data.hiddenDanger
  content += `【隐患排查】\n应排查: ${hd.shouldCheck}条, 已排查: ${hd.checked}条, 问题隐患: ${hd.totalHazards}个, 一般隐患: ${hd.general}个, 较大隐患: ${hd.larger}个, 重大隐患: ${hd.major}个, 已整改: ${hd.fixed}个\n\n`
  // 设备监测
  const dm = data.deviceMonitor
  content += `【设备监测】\n应接入: ${dm.shouldConnect}条, 已接入: ${dm.connected}条, 接入率: ${dm.connectRate}%, 设备总数: ${dm.totalDevices}个, 在线: ${dm.online}个, 在线率: ${dm.onlineRate}%\n预警: ${dm.warnings}条 (一级: ${dm.warningLevel1}, 二级: ${dm.warningLevel2}, 三级: ${dm.warningLevel3}), 已处置: ${dm.handled}条\n\n`
  // 安全评估
  const sa = data.safetyAssess
  content += `【安全评估】\n应评估: ${sa.shouldAssess}条, 已评估: ${sa.assessed}条, 问题隐患: ${sa.totalHazards}个, 一般隐患: ${sa.general}个, 较大隐患: ${sa.larger}个, 重大隐患: ${sa.major}个, 已整改: ${sa.fixed}个\n`
  // 下载
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `风险隐患表和提示单_${tabLabel}.txt`
  a.click()
  URL.revokeObjectURL(url)
}
const opsInspectChartRef = ref<HTMLElement | null>(null)
const opsExpiringChartRef = ref<HTMLElement | null>(null)
const opsGradeChartRef = ref<HTMLElement | null>(null)
const opsHiddenChartRef = ref<HTMLElement | null>(null)
const opsAssessChartRef = ref<HTMLElement | null>(null)
let opsInspectChart: echarts.ECharts | null = null
let opsExpiringChart: echarts.ECharts | null = null
let opsGradeChart: echarts.ECharts | null = null
let opsHiddenChart: echarts.ECharts | null = null
let opsAssessChart: echarts.ECharts | null = null

// 运维管理地市选择
const opsCity = ref('浙江省')
const showOpsCityDropdown = ref(false)
const selectOpsCity = (city: string) => { opsCity.value = city; showOpsCityDropdown.value = false }

// 运维管理图例
const opsTypeLegend = computed(() => opsLayer.value === 'bridge' ? bridgeTypeLegend : opsLayer.value === 'tunnel' ? tunnelTypeLegend : roadTypeLegend)
const opsEvalLegend = computed(() => opsLayer.value === 'bridge' ? bridgeEvalLegend : opsLayer.value === 'tunnel' ? tunnelEvalLegend : roadEvalLegend)
const opsTypeChecked = reactive({ main: true, sub: true, branch: true, highway: true, cable: true, arch: true, beam: true, pier: true, env: true, mech: true, struct: true })
const opsEvalChecked = reactive({ A: true, B: true, C: true, D: true })

// 运维管理-设施检测列表（同总体态势风险清单设施检测列表）
const opsInspectList = [
  { id: 1, area: '上城区', name: '石贯子巷', inspectName: '石贯子巷常规检测', inspectTime: '2026-01-15', inspectType: '常规检测', grade: 'D', rectype: '维修整治', status: '已完成', doneTime: '2026-03-20', afterGrade: 'C' },
  { id: 2, area: '上城区', name: '中山中路', inspectName: '中山中路结构检测', inspectTime: '2026-02-20', inspectType: '结构检测', grade: 'D', rectype: '维修整治', status: '已完成', doneTime: '2026-04-15', afterGrade: 'C' },
  { id: 3, area: '拱墅区', name: '环城北路', inspectName: '环城北路特殊检测', inspectTime: '2025-12-10', inspectType: '特殊检测', grade: 'D', rectype: '拆除或完全封控', status: '已完成', doneTime: '2026-02-10', afterGrade: '-' },
  { id: 4, area: '西湖区', name: '文三路', inspectName: '文三路常规检测', inspectTime: '2026-03-05', inspectType: '常规检测', grade: 'D', rectype: '维修整治', status: '未完成', doneTime: '-', afterGrade: '-' },
  { id: 5, area: '滨江区', name: '江南大道', inspectName: '江南大道结构检测', inspectTime: '2025-11-25', inspectType: '结构检测', grade: 'D', rectype: '拆除或完全封控', status: '已完成', doneTime: '2026-01-25', afterGrade: '-' },
  { id: 6, area: '上城区', name: '解放路', inspectName: '解放路常规检测', inspectTime: '2026-04-10', inspectType: '常规检测', grade: 'D', rectype: '维修整治', status: '已完成', doneTime: '2026-05-08', afterGrade: 'C' },
]

// 运维管理-设施检测详情（同工作台检测管理详情）
const opsInspectDetailTab = ref<'road' | 'bridge' | 'tunnel'>('road')
const opsInspectDrillType = ref<string | null>(null)
const opsInspectDrillCity = ref('')

const opsInspectDrillTitle = computed(() => {
  const t = opsInspectDrillType.value
  const tab = opsInspectDetailTab.value
  if (t === 'overdue') return `${opsInspectDrillCity.value} - 超期未检${tab === 'bridge' ? '桥梁' : tab === 'tunnel' ? '隧道' : '道路'}详情`
  if (t === 'expiringSoon') return `${opsInspectDrillCity.value} - 即将超期${tab === 'bridge' ? '桥梁' : tab === 'tunnel' ? '隧道' : '道路'}详情`
  const map: Record<string, string> = { gradeD: 'D级道路详情', gradeDE: 'D、E级详情', unqualified: '不合格桥梁详情' }
  return `${opsInspectDrillCity.value} - ${map[t || ''] || ''}`
})

function openOpsInspectDetail() {
  opsInspectDetailTab.value = opsLayer.value
  opsInspectDrillType.value = null
  showOpsInspectDetail.value = true
}

function enterOpsDrill(field: string, cityName: string) {
  opsInspectDrillType.value = field
  opsInspectDrillCity.value = cityName
}

// 运维管理检测管理列（同工作台detectionColumns，支持下钻）
const opsClickLink = (field: string) => ({ customRender: ({ text, record }: any) => ({ children: h('a', { onClick: () => enterOpsDrill(field, record.city) }, text) }) })
const opsInspectColumns = {
  road: [{ title: '地市', dataIndex: 'city', key: 'city', width: 70 }, { title: '道路总数(条)', dataIndex: 'total', key: 'total', width: 90 }, { title: '已检测', dataIndex: 'detected', key: 'detected', width: 70 }, { title: '检测率', dataIndex: 'rate', key: 'rate', width: 70 }, { title: 'D级道路', dataIndex: 'gradeD', key: 'gradeD', width: 70, ...opsClickLink('gradeD') }, { title: '已维修整治', dataIndex: 'repaired', key: 'repaired', width: 90 }, { title: '已拆除或完全封控', dataIndex: 'removed', key: 'removed', width: 95 }, { title: '超期未检', dataIndex: 'overdue', key: 'overdue', width: 80, ...opsClickLink('overdue') }, { title: '即将超期\n(不足30天)', dataIndex: 'expiringSoon', key: 'expiringSoon', width: 100, ...opsClickLink('expiringSoon') }],
  bridge: [{ title: '地市', dataIndex: 'city', key: 'city', width: 70 }, { title: '桥梁总数(座)', dataIndex: 'total', key: 'total', width: 95 }, { title: '已检测', dataIndex: 'detected', key: 'detected', width: 70 }, { title: '检测率', dataIndex: 'rate', key: 'rate', width: 70 }, { title: 'D、E级桥梁', dataIndex: 'gradeDE', key: 'gradeDE', width: 90, ...opsClickLink('gradeDE') }, { title: '不合格桥梁', dataIndex: 'unqualified', key: 'unqualified', width: 90, ...opsClickLink('unqualified') }, { title: '已维修整治', dataIndex: 'repaired', key: 'repaired', width: 90 }, { title: '已拆除或完全封控', dataIndex: 'removed', key: 'removed', width: 95 }, { title: '超期未检', dataIndex: 'overdue', key: 'overdue', width: 80, ...opsClickLink('overdue') }, { title: '即将超期\n(不足30天)', dataIndex: 'expiringSoon', key: 'expiringSoon', width: 100, ...opsClickLink('expiringSoon') }],
  tunnel: [{ title: '地市', dataIndex: 'city', key: 'city', width: 70 }, { title: '隧道总数(座)', dataIndex: 'total', key: 'total', width: 95 }, { title: '已检测', dataIndex: 'detected', key: 'detected', width: 70 }, { title: '检测率', dataIndex: 'rate', key: 'rate', width: 70 }, { title: 'D、E级隧道', dataIndex: 'gradeDE', key: 'gradeDE', width: 90, ...opsClickLink('gradeDE') }, { title: '已维修整治', dataIndex: 'repaired', key: 'repaired', width: 90 }, { title: '已拆除或完全封控', dataIndex: 'removed', key: 'removed', width: 95 }, { title: '超期未检', dataIndex: 'overdue', key: 'overdue', width: 80, ...opsClickLink('overdue') }, { title: '即将超期\n(不足30天)', dataIndex: 'expiringSoon', key: 'expiringSoon', width: 100, ...opsClickLink('expiringSoon') }],
}

// 运维管理检测数据（同工作台detectionData）
const opsInspectDrillData = computed(() => {
  const cities = ['杭州市', '宁波市', '温州市', '绍兴市', '湖州市', '嘉兴市', '金华市', '衢州市', '台州市', '丽水市', '舟山市']
  const tab = opsInspectDetailTab.value
  if (tab === 'road') return cities.map((c: string, i: number) => ({ key: i, city: c, total: [86, 72, 64, 48, 32, 42, 38, 28, 45, 22, 14][i], detected: [78, 65, 58, 42, 28, 38, 34, 24, 40, 19, 12][i], rate: ['90.7%', '90.3%', '90.6%', '87.5%', '87.5%', '90.5%', '89.5%', '85.7%', '88.9%', '86.4%', '85.7%'][i], gradeD: [5, 3, 4, 2, 1, 2, 2, 1, 3, 1, 0][i], repaired: [3, 1, 2, 1, 0, 1, 0, 0, 2, 0, 0][i], removed: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0][i], overdue: [4, 3, 2, 2, 1, 2, 1, 1, 2, 1, 1][i], expiringSoon: [6, 4, 4, 3, 2, 2, 2, 2, 3, 1, 1][i] }))
  if (tab === 'bridge') return cities.map((c: string, i: number) => ({ key: i, city: c, total: [567, 423, 389, 256, 178, 234, 198, 145, 267, 123, 87][i], detected: [512, 382, 351, 228, 158, 210, 176, 128, 238, 108, 76][i], rate: ['90.3%', '90.3%', '90.2%', '89.1%', '88.8%', '89.7%', '88.9%', '88.3%', '89.1%', '87.8%', '87.4%'][i], gradeDE: [28, 21, 18, 12, 8, 11, 10, 7, 14, 6, 4][i], unqualified: [15, 11, 9, 6, 4, 6, 5, 3, 7, 3, 2][i], repaired: [18, 12, 10, 6, 4, 6, 5, 3, 8, 3, 2][i], removed: [5, 4, 3, 2, 1, 2, 1, 1, 3, 1, 0][i], overdue: [18, 13, 12, 8, 6, 8, 7, 5, 10, 5, 4][i], expiringSoon: [24, 18, 16, 10, 7, 10, 8, 6, 12, 5, 4][i] }))
  return cities.map((c: string, i: number) => ({ key: i, city: c, total: [98, 76, 68, 45, 32, 41, 35, 26, 48, 21, 14][i], detected: [89, 68, 62, 40, 28, 37, 31, 23, 43, 18, 12][i], rate: ['90.8%', '89.5%', '91.2%', '88.9%', '87.5%', '90.2%', '88.6%', '88.5%', '89.6%', '85.7%', '85.7%'][i], gradeDE: [6, 4, 4, 2, 2, 2, 2, 1, 3, 1, 1][i], repaired: [3, 2, 2, 1, 0, 1, 0, 0, 1, 0, 0][i], removed: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0][i], overdue: [5, 4, 3, 2, 2, 2, 2, 1, 3, 2, 1][i], expiringSoon: [7, 5, 5, 3, 2, 3, 2, 2, 4, 2, 1][i] }))
})

// 运维管理下钻列
const opsDrillColumns = computed(() => {
  const t = opsInspectDrillType.value
  if (t === 'overdue' || t === 'expiringSoon') {
    const nameTitle = opsInspectDetailTab.value === 'bridge' ? '桥梁名称' : opsInspectDetailTab.value === 'tunnel' ? '隧道名称' : '道路名称'
    return [{ title: '地市', dataIndex: 'city', key: 'city', width: 80 }, { title: nameTitle, dataIndex: 'name', key: 'name', width: 150 }, { title: '最新检测时间', dataIndex: 'lastInspectDate', key: 'lastInspectDate', width: 120 }, { title: '检测周期', dataIndex: 'cycle', key: 'cycle', width: 90 }, { title: '检测到期时间', dataIndex: 'expireDate', key: 'expireDate', width: 120 }]
  }
  const tab = opsInspectDetailTab.value
  const nameTitle = tab === 'bridge' ? '桥梁名称' : tab === 'tunnel' ? '隧道名称' : '道路名称'
  const resultTitle = tab === 'bridge' ? '桥梁整改销号结果' : tab === 'tunnel' ? '隧道整改销号结果' : '道路整改销号结果'
  return [{ title: '地市', dataIndex: 'city', key: 'city', width: 80 }, { title: '检测名称', dataIndex: 'inspectName', key: 'inspectName', width: 120 }, { title: '检测时间', dataIndex: 'inspectDate', key: 'inspectDate', width: 110 }, { title: '检测类型', dataIndex: 'inspectType', key: 'inspectType', width: 90 }, { title: nameTitle, dataIndex: 'name', key: 'name', width: 120 }, { title: '综合评价等级', dataIndex: 'grade', key: 'grade', width: 100 }, { title: resultTitle, dataIndex: 'result', key: 'result', width: 240 }]
})

// 运维管理下钻数据
const opsDrillData = computed(() => {
  const city = opsInspectDrillCity.value
  const t = opsInspectDrillType.value
  const tab = opsInspectDetailTab.value
  const data = opsInspectDrillData.value
  const row = data.find((r: any) => r.city === city)
  if (!row) return []
  const count = (row as any)?.[t === 'overdue' ? 'overdue' : t === 'expiringSoon' ? 'expiringSoon' : t === 'gradeD' ? 'gradeD' : t === 'unqualified' ? 'unqualified' : 'gradeDE'] ?? 2
  const namePrefix = { road: '路段', bridge: '桥梁', tunnel: '隧道' }
  const inspectionCycles = ['一年', '两年', '三年']
  if (t === 'overdue') {
    return Array.from({ length: count }, (_, i) => {
      const cycle = inspectionCycles[i % 3]
      const years = cycle === '一年' ? 1 : cycle === '两年' ? 2 : 3
      const lastYear = 2024 - years - 1
      const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')
      const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')
      return { key: i, city, name: `${city}${namePrefix[tab as 'road' | 'bridge' | 'tunnel']}${String(i + 1).padStart(3, '0')}`, lastInspectDate: `${lastYear}-${month}-${day}`, cycle, expireDate: `${lastYear + years}-${month}-${day}` }
    })
  }
  if (t === 'expiringSoon') {
    const today = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    return Array.from({ length: count }, (_, i) => {
      const cycle = inspectionCycles[i % 3]
      const years = cycle === '一年' ? 1 : cycle === '两年' ? 2 : 3
      const offsetDays = 1 + (i * 29 / Math.max(count, 1)) | 0
      const expireDate = new Date(today.getTime() + offsetDays * 86400000)
      const expStr = `${expireDate.getFullYear()}-${pad(expireDate.getMonth() + 1)}-${pad(expireDate.getDate())}`
      const lastDate = new Date(expireDate)
      lastDate.setFullYear(lastDate.getFullYear() - years)
      return { key: i, city, name: `${city}${namePrefix[tab as 'road' | 'bridge' | 'tunnel']}${String(i + 1).padStart(3, '0')}`, lastInspectDate: `${lastDate.getFullYear()}-${pad(lastDate.getMonth() + 1)}-${pad(lastDate.getDate())}`, cycle, expireDate: expStr }
    })
  }
  const typeMap: Record<string, string> = { road: '常规检测', bridge: '常规检测', tunnel: '常规检测', unqualified: '专项检测' }
  const results = ['未完成', '已完成（销号日期2024-08-19；新评级A）', '已完成（销号日期2024-08-19；拆除或完全封控）']
  const grades = ['D', 'D', 'E', 'D', 'E']
  const newGrades = ['A', 'B', 'C']
  return Array.from({ length: count }, (_, i) => ({
    key: i, city,
    inspectName: `${city}${namePrefix[tab as 'road' | 'bridge' | 'tunnel']}检测-2024-${String(i + 1).padStart(3, '0')}`,
    inspectDate: `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
    inspectType: typeMap[t || 'road'],
    name: `${city}${namePrefix[tab as 'road' | 'bridge' | 'tunnel']}${String(i + 1).padStart(3, '0')}`,
    grade: t === 'unqualified' ? '不合格' : tab === 'road' ? 'D' : grades[i % grades.length],
    result: (() => { const r = results[i % results.length]; if (r.includes('新评级') && t !== 'unqualified') { const g = newGrades[i % newGrades.length]; return r.replace(/新评级[A-Z]/, `新评级${g}`) } return r })(),
  }))
})

// 运维管理-隐患排查列表（按区域统计）
const opsHiddenList = [
  { id: 1, area: '上城区', checkTotal: 20, checkDone: 18, hiddenTotal: 15, fixedCount: 12, fixRate: 80.0 },
  { id: 2, area: '拱墅区', checkTotal: 18, checkDone: 14, hiddenTotal: 12, fixedCount: 9, fixRate: 75.0 },
  { id: 3, area: '西湖区', checkTotal: 16, checkDone: 12, hiddenTotal: 10, fixedCount: 8, fixRate: 80.0 },
  { id: 4, area: '滨江区', checkTotal: 14, checkDone: 10, hiddenTotal: 8, fixedCount: 6, fixRate: 75.0 },
  { id: 5, area: '萧山区', checkTotal: 12, checkDone: 8, hiddenTotal: 6, fixedCount: 4, fixRate: 66.7 },
  { id: 6, area: '余杭区', checkTotal: 10, checkDone: 6, hiddenTotal: 5, fixedCount: 3, fixRate: 60.0 },
  { id: 7, area: '临平区', checkTotal: 8, checkDone: 5, hiddenTotal: 4, fixedCount: 2, fixRate: 50.0 },
  { id: 8, area: '钱塘区', checkTotal: 6, checkDone: 4, hiddenTotal: 3, fixedCount: 2, fixRate: 66.7 },
]

function getFixRateClass(rate: number) {
  return rate >= 80 ? 'rate-high' : rate >= 60 ? 'rate-mid' : 'rate-low'
}

// 风险隐患表和提示单数据
const riskHintData = {
  road: {
    facilityInspection: {
      shouldInspect: 1076,
      inspected: 620,
      uninspected: 456,
      overdue: 65,
      gradeD: 78,
      shouldRepair: 56,
    },
    hiddenDanger: {
      shouldCheck: 980,
      checked: 900,
      totalHazards: 98,
      general: 67,
      larger: 18,
      major: 13,
      fixed: 87,
    },
    deviceMonitor: {
      shouldConnect: 980,
      connected: 960,
      connectRate: 98.0,
      totalDevices: 3467,
      online: 3400,
      onlineRate: 99.0,
      warnings: 87,
      warningLevel1: 12,
      warningLevel2: 20,
      warningLevel3: 55,
      handled: 60,
    },
    safetyAssess: {
      shouldAssess: 980,
      assessed: 900,
      totalHazards: 98,
      general: 67,
      larger: 18,
      major: 13,
      fixed: 87,
    },
  },
  bridge: {
    facilityInspection: {
      shouldInspect: 856,
      inspected: 520,
      uninspected: 336,
      overdue: 45,
      gradeDE: 58,
      unqualified: 32,
      shouldRepair: 42,
    },
    hiddenDanger: {
      shouldCheck: 780,
      checked: 720,
      totalHazards: 76,
      general: 52,
      larger: 14,
      major: 10,
      fixed: 68,
    },
    deviceMonitor: {
      shouldConnect: 780,
      connected: 760,
      connectRate: 97.4,
      totalDevices: 2856,
      online: 2800,
      onlineRate: 98.0,
      warnings: 65,
      warningLevel1: 8,
      warningLevel2: 15,
      warningLevel3: 42,
      handled: 48,
    },
    safetyAssess: {
      shouldAssess: 780,
      assessed: 720,
      totalHazards: 76,
      general: 52,
      larger: 14,
      major: 10,
      fixed: 68,
    },
  },
  tunnel: {
    facilityInspection: {
      shouldInspect: 656,
      inspected: 420,
      uninspected: 236,
      overdue: 35,
      gradeDE: 42,
      shouldRepair: 28,
    },
    hiddenDanger: {
      shouldCheck: 580,
      checked: 540,
      totalHazards: 54,
      general: 38,
      larger: 10,
      major: 6,
      fixed: 48,
    },
    deviceMonitor: {
      shouldConnect: 580,
      connected: 560,
      connectRate: 96.6,
      totalDevices: 1856,
      online: 1820,
      onlineRate: 98.1,
      warnings: 42,
      warningLevel1: 5,
      warningLevel2: 10,
      warningLevel3: 27,
      handled: 32,
    },
    safetyAssess: {
      shouldAssess: 580,
      assessed: 540,
      totalHazards: 54,
      general: 38,
      larger: 10,
      major: 6,
      fixed: 48,
    },
  },
}

// 运维管理-安全评估列表
const opsAssessList = [
  { id: 1, area: '上城区', name: '石贯子巷', project: '道路设施', level: 3, fixed: true },
  { id: 2, area: '拱墅区', name: '环城北路', project: '道路设施', level: 3, fixed: false },
  { id: 3, area: '西湖区', name: '文三路', project: '道路照明设施', level: 1, fixed: true },
  { id: 4, area: '滨江区', name: '江南大道', project: '道路设施', level: 1, fixed: true },
  { id: 5, area: '上城区', name: '解放路', project: '道路照明设施', level: 2, fixed: false },
  { id: 6, area: '拱墅区', name: '莫干山路', project: '道路设施', level: 3, fixed: true },
]

function initOpsMap() {
  const AMap = (window as any).AMap
  if (!opsMapRef.value || !AMap) return
  if (opsMap) opsMap.destroy()
  const layers: any[] = []
  if (mapStyle.value === 'satellite') {
    layers.push(new AMap.TileLayer.Satellite())
    layers.push(new AMap.TileLayer.RoadNet())
  }
  opsMap = new AMap.Map(opsMapRef.value, {
    zoom: 11, center: [120.15, 30.27], layers,
    viewMode: '2D', dragEnable: true, zoomEnable: true,
    mapStyle: 'amap://styles/dark',
  })
  initOpsMapOverlays()
}

function initOpsMapOverlays() {
  const AMap = (window as any).AMap
  if (!opsMap || !AMap) return
  opsMapOverlays.forEach(o => opsMap.remove(o))
  opsMapOverlays = []
  if (opsMapInfoWindow) { opsMapInfoWindow.close(); opsMapInfoWindow = null }
  const facilities = opsLayer.value === 'road' ? roadFacilities
    : opsLayer.value === 'bridge' ? bridgeFacilities : tunnelFacilities
  opsMapInfoWindow = new AMap.InfoWindow({ isCustom: true, autoMove: true, offset: new AMap.Pixel(0, -10) })
  facilities.forEach((fac: any, idx: number) => {
    const polyline = new AMap.Polyline({
      path: fac.path.map((p: [number, number]) => new AMap.LngLat(p[0], p[1])),
      strokeColor: fac.color, strokeWeight: 4, strokeOpacity: 0.9,
      lineJoin: 'round', lineCap: 'round', cursor: 'pointer', extData: { fac, idx },
    })
    polyline.on('mouseover', () => polyline.setOptions({ strokeWeight: 7, strokeOpacity: 1 }))
    polyline.on('mouseout', () => polyline.setOptions({ strokeWeight: 4, strokeOpacity: 0.9 }))
    polyline.on('click', () => {
      const gradeColor = (g: string) => ({ A: '#5b8ff9', B: '#5ad8a6', C: '#f6bd16', D: '#e86452', E: '#e86452' }[g] || '#fff')
      let html = '<div class="map-popup">'
      Object.entries(fac.info).forEach(([k, v]) => {
        if (k.includes('等级')) {
          html += `<div class="popup-row"><span class="popup-label">${k}</span><span class="popup-value grade" style="color:${gradeColor(String(v))}">${v}</span></div>`
        } else {
          html += `<div class="popup-row"><span class="popup-label">${k}</span><span class="popup-value">${v}</span></div>`
        }
      })
      html += '</div>'
      const path = fac.path
      const mid = path[Math.floor(path.length / 2)]
      opsMapInfoWindow!.setContent(html)
      opsMapInfoWindow!.open(opsMap, new AMap.LngLat(mid[0], mid[1]))
    })
    opsMap.add(polyline)
    opsMapOverlays.push(polyline)
  })
}

// 各地市D级/DE级数据
const opsGradeData = {
  road: {
    title: 'D级道路',
    cities: ['杭州', '宁波', '温州', '绍兴', '湖州', '嘉兴', '金华', '衢州', '台州', '丽水', '舟山'],
    series: [{ name: 'D级道路', type: 'bar', data: [5, 4, 3, 2, 2, 2, 2, 1, 3, 1, 0], itemStyle: { color: '#e86452' }, barWidth: 12 }],
  },
  bridge: {
    title: 'D、E级桥梁 / 不合格桥梁',
    cities: ['杭州', '宁波', '温州', '绍兴', '湖州', '嘉兴', '金华', '衢州', '台州', '丽水', '舟山'],
    series: [
      { name: 'D、E级桥梁', type: 'bar', stack: 'grade', data: [3, 3, 2, 2, 1, 2, 1, 1, 2, 1, 0], itemStyle: { color: '#e86452' }, barWidth: 12 },
      { name: '不合格桥梁', type: 'bar', stack: 'grade', data: [2, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0], itemStyle: { color: '#f6bd16' }, barWidth: 12 },
    ],
  },
  tunnel: {
    title: 'D、E级隧道',
    cities: ['杭州', '宁波', '温州', '绍兴', '湖州', '嘉兴', '金华', '衢州', '台州', '丽水', '舟山'],
    series: [{ name: 'D、E级隧道', type: 'bar', data: [2, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0], itemStyle: { color: '#e86452' }, barWidth: 12 }],
  },
}

function updateOpsGradeChart() {
  if (!opsGradeChartRef.value) return
  if (opsGradeChart) opsGradeChart.dispose()
  opsGradeChart = echarts.init(opsGradeChartRef.value)
  const layer = opsLayer.value as 'road' | 'bridge' | 'tunnel'
  const data = opsGradeData[layer]
  opsGradeChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: layer === 'bridge' ? { top: 0, right: 0, textStyle: { color: 'rgba(255,255,255,0.6)', fontSize: 12 }, itemWidth: 10, itemHeight: 8 } : undefined,
    grid: { top: layer === 'bridge' ? 18 : 6, right: 10, bottom: 18, left: 30 },
    xAxis: { type: 'category', data: data.cities, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, rotate: 15 }, axisLine: { lineStyle: { color: 'rgba(100,160,255,0.15)' } } },
    yAxis: { type: 'value', axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11 }, splitLine: { lineStyle: { color: 'rgba(100,160,255,0.08)' } } },
    series: data.series,
  })
}

function initOpsCharts() {
  const cities = ['杭州', '宁波', '温州', '绍兴', '湖州', '嘉兴', '金华', '衢州', '台州', '丽水', '舟山']
  // 设施检测柱状图（11地市）
  if (opsInspectChartRef.value) {
    if (opsInspectChart) opsInspectChart.dispose()
    opsInspectChart = echarts.init(opsInspectChartRef.value)
    opsInspectChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { top: 10, right: 10, bottom: 20, left: 40 },
      xAxis: { type: 'category', data: cities, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 12, rotate: 15 }, axisLine: { lineStyle: { color: 'rgba(100,160,255,0.15)' } } },
      yAxis: { type: 'value', axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 12 }, splitLine: { lineStyle: { color: 'rgba(100,160,255,0.08)' } } },
      series: [
        { name: '应检', type: 'bar', data: [86, 72, 64, 48, 32, 42, 38, 28, 45, 22, 14], itemStyle: { color: '#5b8ff9' }, barWidth: 10 },
        { name: '已检', type: 'bar', data: [78, 65, 58, 42, 28, 38, 34, 24, 40, 19, 12], itemStyle: { color: '#5ad8a6' }, barWidth: 10 },
      ],
    })
  }
  // 即将超期/超期未检柱状图
  if (opsExpiringChartRef.value) {
    if (opsExpiringChart) opsExpiringChart.dispose()
    opsExpiringChart = echarts.init(opsExpiringChartRef.value)
    opsExpiringChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '2%', right: '12%', top: '10%', bottom: '8%', containLabel: true },
      xAxis: {
        type: 'value',
        axisLabel: { fontSize: 12, color: 'rgba(255,255,255,0.4)' },
        splitLine: { lineStyle: { color: 'rgba(100,160,255,0.08)', type: 'dashed' } },
      },
      yAxis: {
        type: 'category', data: ['超期未检', '即将超期（不足30天）'],
        axisLabel: { fontSize: 12, color: 'rgba(255,255,255,0.5)', interval: 0 },
        axisTick: { show: false },
        axisLine: { show: false },
      },
      series: [{
        type: 'bar', data: [
          { value: 10, itemStyle: { color: '#e86452' } },
          { value: 30, itemStyle: { color: '#f6bd16' } },
        ],
        barWidth: '45%', itemStyle: { borderRadius: [0, 3, 3, 0] },
      }],
    })
  }
  // D级/DE级等级柱状图
  setTimeout(() => {
    if (opsGradeChartRef.value) {
      updateOpsGradeChart()
    }
  }, 200)
  // 隐患排查饼图（同总体态势风险清单隐患排查饼图）
  if (opsHiddenChartRef.value) {
    if (opsHiddenChart) opsHiddenChart.dispose()
    opsHiddenChart = echarts.init(opsHiddenChartRef.value)
    opsHiddenChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: 0, textStyle: { color: 'rgba(255,255,255,0.6)', fontSize: 12 }, itemWidth: 10, itemHeight: 10 },
      series: [{
        type: 'pie', radius: ['40%', '65%'], center: ['50%', '45%'],
        label: { show: true, position: 'inside', fontSize: 13, fontWeight: 700, color: '#fff', formatter: '{c}' },
        data: [
          { name: '一般隐患', value: 52, itemStyle: { color: '#5b8ff9' } },
          { name: '较大隐患', value: 32, itemStyle: { color: '#f6bd16' } },
          { name: '重大隐患', value: 12, itemStyle: { color: '#e86452' } },
        ],
      }],
    })
  }
  // 安全评估饼图
  if (opsAssessChartRef.value) {
    if (opsAssessChart) opsAssessChart.dispose()
    opsAssessChart = echarts.init(opsAssessChartRef.value)
    opsAssessChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0, textStyle: { color: 'rgba(255,255,255,0.6)', fontSize: 12 } },
      series: [{
        type: 'pie', radius: ['40%', '65%'], center: ['50%', '45%'],
        label: { show: false },
        data: [
          { value: 30, name: 'A级', itemStyle: { color: '#5ad8a6' } },
          { value: 25, name: 'B级', itemStyle: { color: '#5b8ff9' } },
          { value: 20, name: 'C级', itemStyle: { color: '#f6bd16' } },
          { value: 11, name: 'D级', itemStyle: { color: '#e86452' } },
        ],
      }],
    })
  }
}

function toggleMapType() {
  mapStyle.value = mapStyle.value === 'standard' ? 'satellite' : 'standard'
  initOverviewMap()
  if (cockpitTab.value === 'monitor') initMonitorMap()

}

// 道路统计/路网分布模式切换
function switchRoadMapMode(mode: 'stats' | 'network') {
  roadMapMode.value = mode
  nextTick(() => {
    initOverviewMap()
  })
}

// 桥梁统计/桥梁分布模式切换
function switchBridgeMapMode(mode: 'stats' | 'network') {
  bridgeMapMode.value = mode
  nextTick(() => {
    initOverviewMap()
  })
}

function switchTunnelMapMode(mode: 'stats' | 'network') {
  tunnelMapMode.value = mode
  nextTick(() => {
    initOverviewMap()
  })
}

// 道路图例复选框
const roadTypeChecked = reactive({ main: true, sub: true, branch: true, highway: true })
const roadEvalChecked = reactive({ A: true, B: true, C: true, D: true })
// 桥梁图例复选框
const bridgeTypeChecked = reactive({ extraLarge: true, large: true, mediumBridge: true, smallBridge: true, overpass: true, viaduct: true, special: true, other: true, pedestrian: true })
const bridgeEvalChecked = reactive({ pass: true, fail: true, A: true, B: true, C: true, D: true, E: true })
// 隧道图例复选框
const tunnelTypeChecked = reactive({ extraLong: true, long: true, medium: true, short: true, pedUnderpass: true, underCrossing: true })
// 隧道施工方法复选框
const tunnelMethodChecked = reactive({ mining: true, openCut: true, shield: true, immersedTube: true, other: true, none: true })
const tunnelEvalChecked = reactive({ A: true, B: true, C: true, D: true, E: true })

// 图层名称映射
const layerNameMap: Record<string, string> = { road: '道路', bridge: '桥梁', tunnel: '隧道' }

// 地市选择
const showCityDropdown = ref(false)
const showMonitorCityDropdown = ref(false)
const currentCity = ref('浙江省')
const cityList = ['杭州市', '宁波市', '温州市', '绍兴市', '湖州市', '嘉兴市', '金华市', '衢州市', '台州市', '丽水市', '舟山市']
const selectCity = (city: string) => {
  currentCity.value = city
  showCityDropdown.value = false
  if (overviewMap) {
    const coord = cityCoords[city] || zjCenter
    const zoom = city === '浙江省' ? 7 : 11
    overviewMap.setZoomAndCenter(zoom, coord, false, 500)
  }
}

// 市级数据弹窗
const showFacilityModal = ref(false)
const showBridgeModal = ref(false)
const showTunnelModal = ref(false)

// 设备详情弹窗
const showDeviceDetailModal = ref(false)
const deviceDetailColumns: TableColumnsType = [
  { title: '市区县', dataIndex: 'area', key: 'area', width: 120 },
  { title: '设施ID', dataIndex: 'facId', key: 'facId', width: 70 },
  { title: '设施名称', dataIndex: 'facName', key: 'facName', width: 120 },
  { title: '设备ID', dataIndex: 'devId', key: 'devId', width: 70 },
  { title: '设备名称', dataIndex: 'devName', key: 'devName', width: 160 },
  { title: '设备类型', dataIndex: 'devType', key: 'devType', width: 90 },
  { title: '监测项', dataIndex: 'monitorItem', key: 'monitorItem', width: 70 },
  { title: '点位名称', dataIndex: 'pointName', key: 'pointName', width: 280 },
  { title: '是否在线', dataIndex: 'isOnline', key: 'isOnline', width: 80 },
  { title: '点位值最新时间', dataIndex: 'lastTime', key: 'lastTime', width: 160 },
  { title: '点位最新值', dataIndex: 'lastValue', key: 'lastValue', width: 100 },
]
const deviceDetailData = computed(() => {
  if (monitorLayer.value === 'road') {
    return [
      { key: 1, facId: '001', facName: '石贯子巷', devId: '001', devName: '石贯子巷变形设备', devType: '变形计', monitorItem: '变形', pointName: 'K0+200·北侧变形·第1段路面中分点', area: '杭州市上城区', isOnline: '在线', lastTime: '2026-5-9 10:40:00', lastValue: -0.52 },
      { key: 2, facId: '002', facName: '复兴大道', devId: '002', devName: '复兴大道变形设备', devType: '变形计', monitorItem: '变形', pointName: 'K1+500·南侧变形·第3段路面中分点', area: '杭州市滨江区', isOnline: '在线', lastTime: '2026-5-9 11:20:00', lastValue: -1.18 },
      { key: 3, facId: '003', facName: '环城西路', devId: '003', devName: '环城西路变形设备', devType: '变形计', monitorItem: '变形', pointName: 'K0+800·东侧变形·第2段路面中分点', area: '杭州市西湖区', isOnline: '离线', lastTime: '2026-5-8 16:30:00', lastValue: 0.34 },
      { key: 4, facId: '004', facName: '拱墅路', devId: '004', devName: '拱墅路变形设备', devType: '变形计', monitorItem: '变形', pointName: 'K2+100·西侧变形·第4段路面中分点', area: '杭州市拱墅区', isOnline: '在线', lastTime: '2026-5-9 09:15:00', lastValue: -0.87 },
      { key: 5, facId: '005', facName: '乌桥路', devId: '005', devName: '乌桥路变形设备', devType: '变形计', monitorItem: '变形', pointName: 'K0+600·北侧变形·第1段路面边线点', area: '杭州市上城区', isOnline: '离线', lastTime: '2026-5-7 14:50:00', lastValue: 1.22 },
    ]
  }
  if (monitorLayer.value === 'tunnel') {
    return [
      { key: 1, facId: '001', facName: '紫金港北路下穿道', devId: '001', devName: '紫金港北路下穿道位移设备', devType: '位移计', monitorItem: '位移', pointName: 'K0+150·北侧位移·第1段拱顶中分点', area: '杭州市西湖区', isOnline: '在线', lastTime: '2026-5-9 10:40:00', lastValue: -2.15 },
      { key: 2, facId: '002', facName: '苏嘉路下穿道', devId: '002', devName: '苏嘉路下穿道位移设备', devType: '位移计', monitorItem: '位移', pointName: 'K0+300·南侧位移·第2段拱腰中分点', area: '杭州市上城区', isOnline: '离线', lastTime: '2026-5-8 15:20:00', lastValue: -3.42 },
      { key: 3, facId: '003', facName: '复兴路隧道', devId: '003', devName: '复兴路隧道位移设备', devType: '位移计', monitorItem: '位移', pointName: 'K1+200·东侧位移·第3段拱顶中分点', area: '杭州市滨江区', isOnline: '在线', lastTime: '2026-5-9 11:10:00', lastValue: 0.78 },
      { key: 4, facId: '004', facName: '环城北路隧道', devId: '004', devName: '环城北路隧道位移设备', devType: '位移计', monitorItem: '位移', pointName: 'K0+900·西侧位移·第2段拱脚中分点', area: '杭州市上城区', isOnline: '在线', lastTime: '2026-5-9 08:45:00', lastValue: -1.56 },
      { key: 5, facId: '005', facName: '半山隧道', devId: '005', devName: '半山隧道位移设备', devType: '位移计', monitorItem: '位移', pointName: 'K2+500·北侧位移·第4段拱顶中分点', area: '杭州市拱墅区', isOnline: '离线', lastTime: '2026-5-7 16:30:00', lastValue: 2.08 },
    ]
  }
  return [
    { key: 1, facId: '001', facName: '沪德立交桥', devId: '001', devName: '沪德立交桥应变设备', devType: '应变计', monitorItem: '应变', pointName: '25-北侧应变·第2跨拱肋截面1/2等分点', area: '绍兴市越城区', isOnline: '在线', lastTime: '2026-5-9 10:40:00', lastValue: -1.07 },
    { key: 2, facId: '002', facName: '复兴大桥', devId: '002', devName: '复兴大桥应变设备', devType: '应变计', monitorItem: '应变', pointName: '18-南侧应变·第1跨拱肋截面1/3等分点', area: '杭州市滨江区', isOnline: '在线', lastTime: '2026-5-9 11:20:00', lastValue: -2.35 },
    { key: 3, facId: '003', facName: '备塘河桥', devId: '003', devName: '备塘河桥倾角设备', devType: '倾角计', monitorItem: '应变', pointName: '12-东侧倾角·第3跨拱肋截面1/2等分点', area: '杭州市上城区', isOnline: '离线', lastTime: '2026-5-8 16:30:00', lastValue: 0.58 },
    { key: 4, facId: '004', facName: '半山桥', devId: '004', devName: '半山桥应变设备', devType: '应变计', monitorItem: '应变', pointName: '8-西侧应变·第2跨拱肋截面1/4等分点', area: '杭州市拱墅区', isOnline: '在线', lastTime: '2026-5-9 09:15:00', lastValue: -3.12 },
    { key: 5, facId: '005', facName: '乌桥', devId: '005', devName: '乌桥挠度设备', devType: '挠度计', monitorItem: '应变', pointName: '15-北侧挠度·第1跨跨中位置', area: '杭州市上城区', isOnline: '离线', lastTime: '2026-5-7 14:50:00', lastValue: 1.86 },
  ]
})

// 预警详情弹窗
const showAlarmDetailModal = ref(false)
// 报警下钻明细弹窗
const showAlarmDrillDownModal = ref(false)
const drillDownCity = ref('') // 当前下钻的城市
const drillDownType = ref('') // 下钻类型：total/level1/level2/level3/handled

// 桥梁设备详情弹窗
const showBridgeDeviceDetail = ref(false)
const bridgeDeviceDetailColumns: TableColumnsType = [
  { title: '市区县', dataIndex: 'city', key: 'city', width: 90 },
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
  { title: '市区县', dataIndex: 'city', key: 'city', width: 90 },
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
  { key: 3, city: '绍兴市', cable: 46, displacement: 64, deflection: 52, strain: 82, vibration: 70 },
  { key: 4, city: '湖州市', cable: 30, displacement: 42, deflection: 34, strain: 54, vibration: 46 },
  { key: 5, city: '嘉兴市', cable: 40, displacement: 56, deflection: 46, strain: 72, vibration: 62 },
  { key: 6, city: '金华市', cable: 36, displacement: 50, deflection: 40, strain: 64, vibration: 54 },
  { key: 7, city: '衢州市', cable: 26, displacement: 38, deflection: 30, strain: 48, vibration: 40 },
  { key: 8, city: '台州市', cable: 42, displacement: 60, deflection: 48, strain: 76, vibration: 64 },
  { key: 9, city: '丽水市', cable: 20, displacement: 30, deflection: 24, strain: 38, vibration: 32 },
  { key: 10, city: '舟山市', cable: 14, displacement: 20, deflection: 16, strain: 26, vibration: 22 },
])
const bridgeDeviceDetailData = ref([
  { key: 0, city: '杭州市', total: 1235, online: 1131, onlineRate: '91.6%', accessBridge: 986, accessRate: '79.8%', envDevice: 386, loadDevice: 452, structDevice: 397 },
  { key: 1, city: '宁波市', total: 956, online: 876, onlineRate: '91.6%', accessBridge: 762, accessRate: '79.7%', envDevice: 298, loadDevice: 350, structDevice: 308 },
  { key: 2, city: '温州市', total: 876, online: 802, onlineRate: '91.6%', accessBridge: 698, accessRate: '79.7%', envDevice: 274, loadDevice: 320, structDevice: 282 },
  { key: 3, city: '绍兴市', total: 645, online: 590, onlineRate: '91.5%', accessBridge: 514, accessRate: '79.7%', envDevice: 202, loadDevice: 236, structDevice: 207 },
  { key: 4, city: '湖州市', total: 423, online: 386, onlineRate: '91.3%', accessBridge: 336, accessRate: '79.4%', envDevice: 132, loadDevice: 154, structDevice: 137 },
  { key: 5, city: '嘉兴市', total: 567, online: 518, onlineRate: '91.4%', accessBridge: 452, accessRate: '79.7%', envDevice: 178, loadDevice: 208, structDevice: 181 },
  { key: 6, city: '金华市', total: 498, online: 454, onlineRate: '91.2%', accessBridge: 396, accessRate: '79.5%', envDevice: 156, loadDevice: 182, structDevice: 160 },
  { key: 7, city: '衢州市', total: 365, online: 332, onlineRate: '91.0%', accessBridge: 290, accessRate: '79.5%', envDevice: 114, loadDevice: 134, structDevice: 117 },
  { key: 8, city: '台州市', total: 598, online: 546, onlineRate: '91.3%', accessBridge: 476, accessRate: '79.6%', envDevice: 188, loadDevice: 218, structDevice: 192 },
  { key: 9, city: '丽水市', total: 286, online: 260, onlineRate: '90.9%', accessBridge: 228, accessRate: '79.7%', envDevice: 90, loadDevice: 104, structDevice: 92 },
  { key: 10, city: '舟山市', total: 198, online: 180, onlineRate: '90.9%', accessBridge: 158, accessRate: '79.8%', envDevice: 62, loadDevice: 72, structDevice: 64 },
])

// 道路设备详情弹窗
const showRoadDeviceDetail = ref(false)
const roadDeviceDetailColumns: TableColumnsType = [
  { title: '市区县', dataIndex: 'city', key: 'city', width: 90 },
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
  { key: 3, city: '绍兴市', total: 256, online: 242, onlineRate: '94.5%', accessRoad: 214, accessRate: '83.6%', slopeDevice: 256 },
  { key: 4, city: '湖州市', total: 168, online: 158, onlineRate: '94.0%', accessRoad: 142, accessRate: '84.5%', slopeDevice: 168 },
  { key: 5, city: '嘉兴市', total: 218, online: 206, onlineRate: '94.5%', accessRoad: 184, accessRate: '84.4%', slopeDevice: 218 },
  { key: 6, city: '金华市', total: 198, online: 186, onlineRate: '93.9%', accessRoad: 166, accessRate: '83.8%', slopeDevice: 198 },
  { key: 7, city: '衢州市', total: 145, online: 136, onlineRate: '93.8%', accessRoad: 122, accessRate: '84.1%', slopeDevice: 145 },
  { key: 8, city: '台州市', total: 234, online: 220, onlineRate: '94.0%', accessRoad: 198, accessRate: '84.6%', slopeDevice: 234 },
  { key: 9, city: '丽水市', total: 112, online: 104, onlineRate: '92.9%', accessRoad: 94, accessRate: '83.9%', slopeDevice: 112 },
  { key: 10, city: '舟山市', total: 78, online: 72, onlineRate: '92.3%', accessRoad: 66, accessRate: '84.6%', slopeDevice: 78 },
])

// 隧道设备详情弹窗
const showTunnelDeviceDetail = ref(false)
const tunnelDeviceDetailColumns: TableColumnsType = [
  { title: '市区县', dataIndex: 'city', key: 'city', width: 90 },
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
  { key: 3, city: '绍兴市', total: 294, online: 284, onlineRate: '96.6%', accessTunnel: 214, accessRate: '72.8%', envDevice: 104, mechDevice: 112, structDevice: 78 },
  { key: 4, city: '湖州市', total: 192, online: 186, onlineRate: '96.9%', accessTunnel: 140, accessRate: '72.9%', envDevice: 68, mechDevice: 72, structDevice: 52 },
  { key: 5, city: '嘉兴市', total: 258, online: 250, onlineRate: '96.9%', accessTunnel: 188, accessRate: '72.9%', envDevice: 92, mechDevice: 98, structDevice: 68 },
  { key: 6, city: '金华市', total: 228, online: 220, onlineRate: '96.5%', accessTunnel: 166, accessRate: '72.8%', envDevice: 82, mechDevice: 86, structDevice: 60 },
  { key: 7, city: '衢州市', total: 168, online: 162, onlineRate: '96.4%', accessTunnel: 122, accessRate: '72.6%', envDevice: 60, mechDevice: 64, structDevice: 44 },
  { key: 8, city: '台州市', total: 276, online: 268, onlineRate: '97.1%', accessTunnel: 200, accessRate: '72.5%', envDevice: 98, mechDevice: 106, structDevice: 72 },
  { key: 9, city: '丽水市', total: 132, online: 128, onlineRate: '97.0%', accessTunnel: 96, accessRate: '72.7%', envDevice: 48, mechDevice: 50, structDevice: 34 },
  { key: 10, city: '舟山市', total: 92, online: 88, onlineRate: '95.7%', accessTunnel: 68, accessRate: '73.9%', envDevice: 34, mechDevice: 36, structDevice: 22 },
])

const alarmDetailColumns: TableColumnsType = [
  { title: '市区县', dataIndex: 'area', key: 'area', width: 100 },
  { title: '设施名称', dataIndex: 'facName', key: 'facName', width: 120 },
  { title: '设备名称', dataIndex: 'devName', key: 'devName', width: 160 },
  { title: '监测项', dataIndex: 'monitorItem', key: 'monitorItem', width: 100 },
  { title: '点位名称', dataIndex: 'pointName', key: 'pointName', width: 240 },
  { title: '报警开始时间', dataIndex: 'alarmTime', key: 'alarmTime', width: 160 },
  { title: '报警结束时间', dataIndex: 'alarmEndTime', key: 'alarmEndTime', width: 160 },
  { title: '预警值', dataIndex: 'alarmValue', key: 'alarmValue', width: 90 },
  { title: '预警等级', dataIndex: 'alarmLevel', key: 'alarmLevel', width: 100 },
  { title: '处置状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '处置完成时间', dataIndex: 'finishTime', key: 'finishTime', width: 160 },
  { title: '处置人', dataIndex: 'handler', key: 'handler', width: 80 },
]
const alarmDetailData = computed(() => {
  if (monitorLayer.value === 'road') {
    return [
      { key: 1, area: '绍兴市越城区', facName: '石贯子巷', devName: '石贯子巷路面设备', monitorItem: '路面状况', pointName: 'K2+300路面平整度监测点', alarmTime: '2026-4-25 15:30:00', alarmEndTime: '2026-4-25 16:00:00', alarmValue: -633.8, alarmLevel: '一级预警', status: '已完成', finishTime: '2026-4-25 15:49:15', handler: '张伟' },
      { key: 2, area: '绍兴市越城区', facName: '石贯子巷', devName: '石贯子巷路面设备', monitorItem: '路面状况', pointName: 'K3+100路面平整度监测点', alarmTime: '2026-4-25 16:20:00', alarmEndTime: '', alarmValue: -733.8, alarmLevel: '一级预警', status: '未完成', finishTime: '/', handler: '' },
      { key: 3, area: '杭州市滨江区', facName: '复兴大道', devName: '复兴大道路面设备', monitorItem: '路面状况', pointName: 'K5+500路面平整度监测点', alarmTime: '2026-4-26 08:10:00', alarmEndTime: '2026-4-26 09:00:00', alarmValue: -520.3, alarmLevel: '二级预警', status: '已完成', finishTime: '2026-4-26 09:25:00', handler: '李明' },
      { key: 4, area: '杭州市上城区', facName: '备塘河桥路', devName: '备塘河桥路路面设备', monitorItem: '路面状况', pointName: 'K1+200路面平整度监测点', alarmTime: '2026-4-27 10:05:00', alarmEndTime: '2026-4-27 11:00:00', alarmValue: 2.15, alarmLevel: '三级预警', status: '已完成', finishTime: '2026-4-27 11:30:00', handler: '王芳' },
      { key: 5, area: '杭州市拱墅区', facName: '拱墅路', devName: '拱墅路路面设备', monitorItem: '路面状况', pointName: 'K4+800路面平整度监测点', alarmTime: '2026-4-28 14:45:00', alarmEndTime: '', alarmValue: -480.6, alarmLevel: '一级预警', status: '未完成', finishTime: '/', handler: '' },
    ]
  }
  if (monitorLayer.value === 'tunnel') {
    return [
      { key: 1, area: '绍兴市越城区', facName: '紫金港北路下穿道', devName: '紫金港北路下穿道位移设备', monitorItem: '位移', pointName: '25-北侧位移·第2跨截面1/2等分点', alarmTime: '2026-4-25 15:30:00', alarmEndTime: '2026-4-25 16:00:00', alarmValue: -633.8, alarmLevel: '一级预警', status: '已完成', finishTime: '2026-4-25 15:49:15', handler: '张伟' },
      { key: 2, area: '绍兴市越城区', facName: '紫金港北路下穿道', devName: '紫金港北路下穿道位移设备', monitorItem: '位移', pointName: '25-南侧位移·第2跨截面1/2等分点', alarmTime: '2026-4-25 16:20:00', alarmEndTime: '', alarmValue: -733.8, alarmLevel: '一级预警', status: '未完成', finishTime: '/', handler: '' },
      { key: 3, area: '杭州市滨江区', facName: '复兴路隧道', devName: '复兴路隧道位移设备', monitorItem: '位移', pointName: '18-南侧位移·第1跨截面1/3等分点', alarmTime: '2026-4-26 08:10:00', alarmEndTime: '2026-4-26 09:00:00', alarmValue: -520.3, alarmLevel: '二级预警', status: '已完成', finishTime: '2026-4-26 09:25:00', handler: '李明' },
      { key: 4, area: '杭州市上城区', facName: '环城北路隧道', devName: '环城北路隧道位移设备', monitorItem: '位移', pointName: '12-东侧位移·第3跨截面1/2等分点', alarmTime: '2026-4-27 10:05:00', alarmEndTime: '2026-4-27 11:00:00', alarmValue: 2.15, alarmLevel: '三级预警', status: '已完成', finishTime: '2026-4-27 11:30:00', handler: '王芳' },
      { key: 5, area: '杭州市拱墅区', facName: '半山隧道', devName: '半山隧道位移设备', monitorItem: '位移', pointName: '8-西侧位移·第2跨截面1/4等分点', alarmTime: '2026-4-28 14:45:00', alarmEndTime: '', alarmValue: -480.6, alarmLevel: '一级预警', status: '未完成', finishTime: '/', handler: '' },
    ]
  }
  return [
    { key: 1, area: '绍兴市越城区', facName: '沪德立交桥', devName: '沪德立交桥应变设备', monitorItem: '应变', pointName: '25-北侧应变·第2跨拱肋截面1/2等分点', alarmTime: '2026-4-25 15:30:00', alarmEndTime: '2026-4-25 16:00:00', alarmValue: -633.8, alarmLevel: '一级预警', status: '已完成', finishTime: '2026-4-25 15:49:15', handler: '张伟' },
    { key: 2, area: '绍兴市越城区', facName: '沪德立交桥', devName: '沪德立交桥应变设备', monitorItem: '应变', pointName: '25-南侧应变·第2跨拱肋截面1/2等分点', alarmTime: '2026-4-25 16:20:00', alarmEndTime: '', alarmValue: -733.8, alarmLevel: '一级预警', status: '未完成', finishTime: '/', handler: '' },
    { key: 3, area: '杭州市滨江区', facName: '复兴大桥', devName: '复兴大桥应变设备', monitorItem: '应变', pointName: '18-南侧应变·第1跨拱肋截面1/3等分点', alarmTime: '2026-4-26 08:10:00', alarmEndTime: '2026-4-26 09:00:00', alarmValue: -520.3, alarmLevel: '二级预警', status: '已完成', finishTime: '2026-4-26 09:25:00', handler: '李明' },
    { key: 4, area: '杭州市上城区', facName: '备塘河桥', devName: '备塘河桥倾角设备', monitorItem: '应变', pointName: '12-东侧倾角·第3跨拱肋截面1/2等分点', alarmTime: '2026-4-27 10:05:00', alarmEndTime: '2026-4-27 11:00:00', alarmValue: 2.15, alarmLevel: '三级预警', status: '已完成', finishTime: '2026-4-27 11:30:00', handler: '王芳' },
    { key: 5, area: '杭州市拱墅区', facName: '半山桥', devName: '半山桥应变设备', monitorItem: '应变', pointName: '8-西侧应变·第2跨拱肋截面1/4等分点', alarmTime: '2026-4-28 14:45:00', alarmEndTime: '', alarmValue: -480.6, alarmLevel: '一级预警', status: '未完成', finishTime: '/', handler: '' },
  ]
})

// 报警汇总表列定义（按地市统计）
const alarmSummaryColumns: TableColumnsType = [
  { title: '地市', dataIndex: 'city', key: 'city', width: 100, fixed: 'left' as const },
  { 
    title: '报警总数', 
    dataIndex: 'total', 
    key: 'total', 
    width: 100,
    customRender: ({ record }: { record: any }) => h('span', { style: { color: '#5b8ff9', cursor: 'pointer' }, onClick: () => handleAlarmDrillDown(record, 'total') }, record.total)
  },
  { 
    title: '一级预警', 
    dataIndex: 'level1', 
    key: 'level1', 
    width: 100,
    customRender: ({ record }: { record: any }) => h('span', { style: { color: '#ff4d4f', cursor: 'pointer' }, onClick: () => handleAlarmDrillDown(record, 'level1') }, record.level1)
  },
  { 
    title: '二级预警', 
    dataIndex: 'level2', 
    key: 'level2', 
    width: 100,
    customRender: ({ record }: { record: any }) => h('span', { style: { color: '#faad14', cursor: 'pointer' }, onClick: () => handleAlarmDrillDown(record, 'level2') }, record.level2)
  },
  { 
    title: '三级预警', 
    dataIndex: 'level3', 
    key: 'level3', 
    width: 100,
    customRender: ({ record }: { record: any }) => h('span', { style: { color: '#52c41a', cursor: 'pointer' }, onClick: () => handleAlarmDrillDown(record, 'level3') }, record.level3)
  },
  { 
    title: '处置总数', 
    dataIndex: 'handled', 
    key: 'handled', 
    width: 100,
    customRender: ({ record }: { record: any }) => h('span', { style: { color: '#5b8ff9', cursor: 'pointer' }, onClick: () => handleAlarmDrillDown(record, 'handled') }, record.handled)
  },
  { title: '处置率', dataIndex: 'rate', key: 'rate', width: 100 },
]

// 报警汇总数据（按地市统计）
const alarmSummaryData = computed(() => {
  // 根据图层返回不同的统计数据
  if (monitorLayer.value === 'road') {
    return [
      { key: 1, city: '宁波市', total: 96, level1: 14, level2: 38, level3: 44, handled: 84, rate: '87.5%' },
      { key: 2, city: '温州市', total: 84, level1: 12, level2: 34, level3: 38, handled: 73, rate: '86.9%' },
      { key: 3, city: '绍兴市', total: 62, level1: 8, level2: 25, level3: 29, handled: 54, rate: '87.1%' },
      { key: 4, city: '湖州市', total: 44, level1: 6, level2: 18, level3: 20, handled: 38, rate: '86.4%' },
      { key: 5, city: '嘉兴市', total: 58, level1: 8, level2: 24, level3: 26, handled: 50, rate: '86.2%' },
      { key: 6, city: '金华市', total: 52, level1: 7, level2: 21, level3: 24, handled: 45, rate: '86.5%' },
      { key: 7, city: '衢州市', total: 38, level1: 5, level2: 15, level3: 18, handled: 33, rate: '86.8%' },
      { key: 8, city: '台州市', total: 68, level1: 10, level2: 28, level3: 30, handled: 59, rate: '86.8%' },
      { key: 9, city: '丽水市', total: 32, level1: 5, level2: 13, level3: 14, handled: 28, rate: '87.5%' },
      { key: 10, city: '舟山市', total: 22, level1: 3, level2: 9, level3: 10, handled: 19, rate: '86.4%' },
    ]
  }
  if (monitorLayer.value === 'bridge') {
    return [
      { key: 1, city: '宁波市', total: 108, level1: 16, level2: 42, level3: 50, handled: 94, rate: '87.0%' },
      { key: 2, city: '温州市', total: 92, level1: 14, level2: 38, level3: 40, handled: 80, rate: '87.0%' },
      { key: 3, city: '绍兴市', total: 68, level1: 10, level2: 28, level3: 30, handled: 59, rate: '86.8%' },
      { key: 4, city: '湖州市', total: 48, level1: 7, level2: 20, level3: 21, handled: 42, rate: '87.5%' },
      { key: 5, city: '嘉兴市', total: 64, level1: 9, level2: 26, level3: 29, handled: 56, rate: '87.5%' },
      { key: 6, city: '金华市', total: 58, level1: 8, level2: 24, level3: 26, handled: 50, rate: '86.2%' },
      { key: 7, city: '衢州市', total: 42, level1: 6, level2: 17, level3: 19, handled: 37, rate: '88.1%' },
      { key: 8, city: '台州市', total: 76, level1: 11, level2: 31, level3: 34, handled: 66, rate: '86.8%' },
      { key: 9, city: '丽水市', total: 36, level1: 5, level2: 15, level3: 16, handled: 31, rate: '86.1%' },
      { key: 10, city: '舟山市', total: 24, level1: 4, level2: 10, level3: 10, handled: 21, rate: '87.5%' },
    ]
  }
  // tunnel
  return [
    { key: 1, city: '宁波市', total: 120, level1: 18, level2: 48, level3: 54, handled: 105, rate: '87.5%' },
    { key: 2, city: '温州市', total: 98, level1: 15, level2: 40, level3: 43, handled: 85, rate: '86.7%' },
    { key: 3, city: '绍兴市', total: 72, level1: 11, level2: 30, level3: 31, handled: 63, rate: '87.5%' },
    { key: 4, city: '湖州市', total: 52, level1: 8, level2: 22, level3: 22, handled: 45, rate: '86.5%' },
    { key: 5, city: '嘉兴市', total: 68, level1: 10, level2: 28, level3: 30, handled: 59, rate: '86.8%' },
    { key: 6, city: '金华市', total: 62, level1: 9, level2: 26, level3: 27, handled: 54, rate: '87.1%' },
    { key: 7, city: '衢州市', total: 46, level1: 7, level2: 19, level3: 20, handled: 40, rate: '87.0%' },
    { key: 8, city: '台州市', total: 82, level1: 12, level2: 34, level3: 36, handled: 72, rate: '87.8%' },
    { key: 9, city: '丽水市', total: 38, level1: 6, level2: 16, level3: 16, handled: 33, rate: '86.8%' },
    { key: 10, city: '舟山市', total: 26, level1: 4, level2: 11, level3: 11, handled: 23, rate: '88.5%' },
  ]
})

// 过滤后的汇总数据（简化版，暂不实现复杂过滤）
const filteredAlarmSummaryData = computed(() => {
  return alarmSummaryData.value
})

// 报警下钻明细列定义
const alarmDrillDownColumns: TableColumnsType = [
  { title: '市区县', dataIndex: 'area', key: 'area', width: 100 },
  { title: '设施名称', dataIndex: 'facName', key: 'facName', width: 120 },
  { title: '设备名称', dataIndex: 'devName', key: 'devName', width: 160 },
  { title: '监测项', dataIndex: 'monitorItem', key: 'monitorItem', width: 100 },
  { title: '点位名称', dataIndex: 'pointName', key: 'pointName', width: 240 },
  { title: '报警开始时间', dataIndex: 'alarmTime', key: 'alarmTime', width: 160 },
  { title: '报警结束时间', dataIndex: 'alarmEndTime', key: 'alarmEndTime', width: 160 },
  { title: '预警值', dataIndex: 'alarmValue', key: 'alarmValue', width: 90 },
  { title: '预警等级', dataIndex: 'alarmLevel', key: 'alarmLevel', width: 100 },
  { title: '处置状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '处置完成时间', dataIndex: 'finishTime', key: 'finishTime', width: 160 },
  { title: '处置人', dataIndex: 'handler', key: 'handler', width: 80 },
]

// 报警下钻明细数据
const alarmDrillDownData = ref<any[]>([])

// 点击数字下钻处理函数
function handleAlarmDrillDown(record: any, type: string) {
  drillDownCity.value = record.city
  drillDownType.value = type
  
  // 根据图层、城市和下钻类型生成明细数据
  const layer = monitorLayer.value
  let data: any[] = []
  
  if (layer === 'road') {
    data = generateRoadAlarmData(record.city, type)
  } else if (layer === 'bridge') {
    data = generateBridgeAlarmData(record.city, type)
  } else {
    data = generateTunnelAlarmData(record.city, type)
  }
  
  alarmDrillDownData.value = data
  showAlarmDrillDownModal.value = true
  
  // 动态设置表单标签白色
  nextTick(() => {
    const labels = document.querySelectorAll('.alarm-drilldown-modal .ant-form-item-label > label')
    labels.forEach((label: any) => {
      label.style.color = '#fff'
      label.style.setProperty('color', '#fff', 'important')
    })
  })
}

// 生成道路报警数据
function generateRoadAlarmData(city: string, type: string): any[] {
  const baseData = [
    { area: `${city}XX区`, facName: `${city}XX路`, devName: `${city}XX路面设备`, monitorItem: '路面状况', pointName: 'Kx+xxx路面平整度监测点', alarmTime: '2026-4-25 15:30:00', alarmEndTime: '2026-4-25 16:00:00', alarmValue: -633.8, alarmLevel: '一级预警', status: '已完成', finishTime: '2026-4-25 15:49:15', handler: '张伟' },
  ]
  
  // 根据下钻类型筛选数据
  if (type === 'level1') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '一级预警' }))
  } else if (type === 'level2') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '二级预警', alarmValue: -520.3 }))
  } else if (type === 'level3') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '三级预警', alarmValue: 2.15 }))
  } else if (type === 'handled') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, status: '已完成' }))
  } else {
    // total: 返回所有类型
    return [
      ...baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '一级预警' })),
      ...baseData.map((item, i) => ({ ...item, key: i + 10, alarmLevel: '二级预警', alarmValue: -520.3 })),
      ...baseData.map((item, i) => ({ ...item, key: i + 20, alarmLevel: '三级预警', alarmValue: 2.15 })),
    ]
  }
}

// 生成桥梁报警数据
function generateBridgeAlarmData(city: string, type: string): any[] {
  const baseData = [
    { area: `${city}XX区`, facName: `${city}XX大桥`, devName: `${city}XX应变设备`, monitorItem: '应变', pointName: 'XX-北侧应变·第X跨拱肋截面1/2等分点', alarmTime: '2026-4-25 15:30:00', alarmEndTime: '2026-4-25 16:00:00', alarmValue: -633.8, alarmLevel: '一级预警', status: '已完成', finishTime: '2026-4-25 15:49:15', handler: '张伟' },
  ]
  
  if (type === 'level1') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '一级预警' }))
  } else if (type === 'level2') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '二级预警', alarmValue: -520.3 }))
  } else if (type === 'level3') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '三级预警', alarmValue: 2.15 }))
  } else if (type === 'handled') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, status: '已完成' }))
  } else {
    return [
      ...baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '一级预警' })),
      ...baseData.map((item, i) => ({ ...item, key: i + 10, alarmLevel: '二级预警', alarmValue: -520.3 })),
      ...baseData.map((item, i) => ({ ...item, key: i + 20, alarmLevel: '三级预警', alarmValue: 2.15 })),
    ]
  }
}

// 生成隧道报警数据
function generateTunnelAlarmData(city: string, type: string): any[] {
  const baseData = [
    { area: `${city}XX区`, facName: `${city}XX隧道`, devName: `${city}XX位移设备`, monitorItem: '位移', pointName: 'XX-北侧位移·第X跨截面1/2等分点', alarmTime: '2026-4-25 15:30:00', alarmEndTime: '2026-4-25 16:00:00', alarmValue: -633.8, alarmLevel: '一级预警', status: '已完成', finishTime: '2026-4-25 15:49:15', handler: '张伟' },
  ]
  
  if (type === 'level1') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '一级预警' }))
  } else if (type === 'level2') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '二级预警', alarmValue: -520.3 }))
  } else if (type === 'level3') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '三级预警', alarmValue: 2.15 }))
  } else if (type === 'handled') {
    return baseData.map((item, i) => ({ ...item, key: i + 1, status: '已完成' }))
  } else {
    return [
      ...baseData.map((item, i) => ({ ...item, key: i + 1, alarmLevel: '一级预警' })),
      ...baseData.map((item, i) => ({ ...item, key: i + 10, alarmLevel: '二级预警', alarmValue: -520.3 })),
      ...baseData.map((item, i) => ({ ...item, key: i + 20, alarmLevel: '三级预警', alarmValue: 2.15 })),
    ]
  }
}

// 下钻明细筛选条件
interface DrillDownFilters {
  facilityName: string
  monitorItem: string
  handleStatus: string
}

const drillDownFilters = ref<DrillDownFilters>({
  facilityName: '',
  monitorItem: '',
  handleStatus: '',
})

function resetDrillDownFilters() {
  drillDownFilters.value = {
    facilityName: '',
    monitorItem: '',
    handleStatus: '',
  }
}

function handleDrillDownSearch() {
  // 搜索逻辑由computed自动处理
}

// 过滤后的下钻明细数据
const filteredDrillDownData = computed(() => {
  return alarmDrillDownData.value.filter(row => {
    if (drillDownFilters.value.facilityName && !row.facName.includes(drillDownFilters.value.facilityName)) return false
    if (drillDownFilters.value.monitorItem && row.monitorItem !== drillDownFilters.value.monitorItem) return false
    if (drillDownFilters.value.handleStatus && row.status !== drillDownFilters.value.handleStatus) return false
    return true
  })
})

// 获取下钻标题
function getDrillDownTitle(): string {
  const typeMap: Record<string, string> = {
    'total': '报警总数',
    'level1': '一级预警',
    'level2': '二级预警',
    'level3': '三级预警',
    'handled': '处置总数',
  }
  return typeMap[drillDownType.value] || ''
}

// 报警详情筛选条件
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
  '舟山市': ['定海区', '普陀区', '岱山县', '泗县'],
}

const cityDistrictCascaderOptions = Object.keys(cityDistrictMap).map(city => ({
  value: city,
  label: city,
  children: cityDistrictMap[city].map(d => ({ value: d, label: d })),
}))

interface AlarmFilters {
  regionValue?: string[]
  facilityName: string
  deviceName: string
  monitorItem: string
  pointName: string
  alertLevel: string
  handleStatus: string
}

const alarmFilters = ref<AlarmFilters>({
  regionValue: undefined,
  facilityName: '',
  deviceName: '',
  monitorItem: '',
  pointName: '',
  alertLevel: '',
  handleStatus: '',
})

function resetAlarmFilters() {
  alarmFilters.value = {
    regionValue: undefined,
    facilityName: '',
    deviceName: '',
    monitorItem: '',
    pointName: '',
    alertLevel: '',
    handleStatus: '',
  }
}

function handleAlarmSearch() {
  // 搜索逻辑由computed自动处理
}

// 过滤后的报警数据
const filteredAlarmData = computed(() => {
  return alarmDetailData.value.filter(row => {
    const rv = alarmFilters.value.regionValue
    if (rv && rv[0] && !row.area.startsWith(rv[0])) return false
    if (rv && rv[1] && !row.area.includes(rv[1])) return false
    if (alarmFilters.value.facilityName && !row.facName.includes(alarmFilters.value.facilityName)) return false
    if (alarmFilters.value.deviceName && !row.devName.includes(alarmFilters.value.deviceName)) return false
    if (alarmFilters.value.monitorItem && row.monitorItem !== alarmFilters.value.monitorItem) return false
    if (alarmFilters.value.pointName && !row.pointName.includes(alarmFilters.value.pointName)) return false
    if (alarmFilters.value.alertLevel && row.alarmLevel !== alarmFilters.value.alertLevel) return false
    if (alarmFilters.value.handleStatus && row.status !== alarmFilters.value.handleStatus) return false
    return true
  })
})

const C = (field: string, w?: number) => ({ title: '设市区', dataIndex: field, key: field, width: w || 80, fixed: 'left' as const })
const facilityColumns: Record<string, TableColumnsType> = {
  road: [C('city'), { title: '道路总长(km)', dataIndex: 'totalLength', key: 'totalLength' }, { title: '道路总面积(km²)', dataIndex: 'totalArea', key: 'totalArea' }, { title: '建成区面积(km²)', dataIndex: 'builtArea', key: 'builtArea' }, { title: '路网密度', dataIndex: 'density', key: 'density' }, { title: '道路面积率', dataIndex: 'areaRatio', key: 'areaRatio' }, { title: '快速路', children: [{ title: '道路长度(km)', dataIndex: 'expressway', key: 'expressway' }, { title: '路网密度', dataIndex: 'expresswayDensity', key: 'expresswayDensity' }] }, { title: '主干路', children: [{ title: '道路长度(km)', dataIndex: 'arterial', key: 'arterial' }, { title: '路网密度', dataIndex: 'arterialDensity', key: 'arterialDensity' }] }, { title: '次干路', children: [{ title: '道路长度(km)', dataIndex: 'collector', key: 'collector' }, { title: '路网密度', dataIndex: 'collectorDensity', key: 'collectorDensity' }] }, { title: '支路', children: [{ title: '道路长度(km)', dataIndex: 'local', key: 'local' }, { title: '路网密度', dataIndex: 'localDensity', key: 'localDensity' }] }],
  bridge: [C('city'), { title: '桥梁总数(座)', dataIndex: 'total', key: 'total' }, { title: '涉航桥梁总数', dataIndex: 'navigable', key: 'navigable' }, { title: '30年以上桥龄', dataIndex: 'oldBridge', key: 'oldBridge' }, { title: '特大桥', dataIndex: 'extraLarge', key: 'extraLarge' }, { title: '大桥', dataIndex: 'large', key: 'large' }, { title: '中桥', dataIndex: 'mediumBridge', key: 'mediumBridge' }, { title: '小桥', dataIndex: 'smallBridge', key: 'smallBridge' }, { title: '高架桥', dataIndex: 'viaduct', key: 'viaduct' }, { title: '立交桥', dataIndex: 'overpass', key: 'overpass' }, { title: '其他', dataIndex: 'other', key: 'other' }, { title: '人行天桥', dataIndex: 'pedestrianBridge', key: 'pedestrianBridge' }],
  tunnel: [C('city'), { title: '城市隧道总数(座)', dataIndex: 'total', key: 'total' }, { title: '城市道路隧道', dataIndex: 'roadTunnel', key: 'roadTunnel' }, { title: '人行地道', dataIndex: 'pedestrian', key: 'pedestrian' }, { title: '地下隧道', dataIndex: 'underground', key: 'underground' }, { title: '特长隧道', dataIndex: 'extraLong', key: 'extraLong' }, { title: '长隧道', dataIndex: 'longTunnel', key: 'longTunnel' }, { title: '中隧道', dataIndex: 'mediumTunnel', key: 'mediumTunnel' }, { title: '短隧道', dataIndex: 'shortTunnel', key: 'shortTunnel' }],
}
const facilityData = {
  road: ['杭州市','宁波市','温州市','绍兴市','湖州市','嘉兴市','金华市','衢州市','台州市','丽水市','舟山市'].map((c, i) => ({ key: i, city: c, totalLength: [1256,987,845,623,412,534,478,356,567,298,186][i], totalArea: [186.5,142.3,118.7,89.4,62.1,78.9,71.2,52.8,84.6,45.3,28.5][i], builtArea: [98.2,76.5,62.3,45.8,32.6,41.2,37.8,28.4,44.9,23.7,15.1][i], density: [8.5,7.2,6.8,6.1,5.4,5.9,5.6,4.8,6.2,4.5,3.8][i], areaRatio: [14.8,13.5,12.9,11.8,10.5,11.2,10.8,9.6,12.1,8.9,7.5][i]+'%', expressway: [156,124,98,78,52,68,62,45,72,38,24][i], expresswayDensity: [1.2,1.1,1.0,0.9,0.8,0.9,0.85,0.75,0.95,0.7,0.6][i], arterial: [423,334,286,212,142,182,164,123,194,102,64][i], arterialDensity: [3.2,2.8,2.6,2.3,2.0,2.2,2.1,1.8,2.4,1.7,1.4][i], collector: [356,278,238,176,116,152,136,102,162,84,52][i], collectorDensity: [2.7,2.3,2.1,1.9,1.6,1.8,1.7,1.5,1.9,1.4,1.2][i], local: [321,251,223,157,102,132,116,86,139,74,46][i], localDensity: [4.5,4.0,3.8,3.5,3.0,3.3,3.2,2.8,3.6,2.6,2.2][i] })),
  bridge: ['杭州市','宁波市','温州市','绍兴市','湖州市','嘉兴市','金华市','衢州市','台州市','丽水市','舟山市'].map((c, i) => ({ key: i, city: c, total: [567,423,389,256,178,234,198,145,267,123,87][i], navigable: [86,64,58,38,26,35,30,22,41,18,13][i], oldBridge: [124,92,85,56,38,52,44,32,58,27,19][i], extraLarge: [23,18,15,12,8,10,9,6,11,5,3][i], large: [89,67,58,42,28,38,32,24,45,19,14][i], mediumBridge: [142,108,95,68,47,60,50,38,72,33,23][i], smallBridge: [92,70,61,44,31,38,32,24,46,21,15][i], viaduct: [120,95,85,58,42,55,48,35,65,28,20][i], overpass: [101,65,75,44,30,43,34,26,53,22,15][i], other: [100,55,50,38,22,33,28,21,39,17,12][i], pedestrianBridge: [45,38,32,25,18,22,19,14,28,12,8][i] })),
  tunnel: ['杭州市','宁波市','温州市','绍兴市','湖州市','嘉兴市','金华市','衢州市','台州市','丽水市','舟山市'].map((c, i) => ({ key: i, city: c, total: [98,76,68,45,32,41,35,26,48,21,14][i], roadTunnel: [68,52,47,31,22,28,24,18,33,14,10][i], pedestrian: [18,14,12,8,6,7,6,4,9,4,2][i], underground: [45,34,31,21,15,19,16,12,22,10,7][i], extraLong: [5,4,3,2,1,2,1,1,2,1,0][i], longTunnel: [18,14,12,8,6,7,6,4,9,4,2][i], mediumTunnel: [42,32,28,19,13,17,14,11,20,9,6][i], shortTunnel: [33,26,25,16,12,15,14,10,17,7,6][i] })),
}

const roadTypeLegend = [
  { key: 'main' as const, name: '主干路', color: '#5b8ff9' },
  { key: 'sub' as const, name: '次干路', color: '#5ad8a6' },
  { key: 'branch' as const, name: '支路', color: '#f6bd16' },
  { key: 'highway' as const, name: '城市快速路', color: '#e86452' },
]
const roadEvalLegend = [
  { key: 'A' as const, name: 'A级', color: '#5ad8a6' },
  { key: 'B' as const, name: 'B级', color: '#5b8ff9' },
  { key: 'C' as const, name: 'C级', color: '#f6bd16' },
  { key: 'D' as const, name: 'D级', color: '#e86452' },
]
const bridgeTypeLegend = [
  { key: 'extraLarge' as const, name: '特大桥', color: '#e86452' },
  { key: 'large' as const, name: '大桥', color: '#5b8ff9' },
  { key: 'mediumBridge' as const, name: '中桥', color: '#6dc8ec' },
  { key: 'smallBridge' as const, name: '小桥', color: '#e86452' },
  { key: 'viaduct' as const, name: '高架桥', color: '#f6bd16' },
  { key: 'overpass' as const, name: '立交桥', color: '#5ad8a6' },
  { key: 'special' as const, name: '特殊结构', color: '#ff9845' },
  { key: 'other' as const, name: '其他', color: '#945fb9' },
  { key: 'pedestrian' as const, name: '人行天桥', color: '#ff6b9d' },
]
const bridgeEvalLegend = [
  { key: 'pass' as const, name: '合格', color: '#5ad8a6' },
  { key: 'fail' as const, name: '不合格', color: '#e86452' },
  { key: 'A' as const, name: 'A级', color: '#5ad8a6' },
  { key: 'B' as const, name: 'B级', color: '#5b8ff9' },
  { key: 'C' as const, name: 'C级', color: '#f6bd16' },
  { key: 'D' as const, name: 'D级', color: '#e86452' },
  { key: 'E' as const, name: 'E级', color: '#945fb9' },
]
const tunnelTypeLegend = [
  { key: 'extraLong' as const, name: '特长隧道(L>3000m)', color: '#5b8ff9' },
  { key: 'long' as const, name: '长隧道(1000m<L≤3000m)', color: '#5ad8a6' },
  { key: 'medium' as const, name: '中隧道(500m<L≤1000m)', color: '#f6bd16' },
  { key: 'short' as const, name: '短隧道(L≤500m)', color: '#e86452' },
  { key: 'unknown' as const, name: '未知', color: '#cccccc' },
  { key: 'pedUnderpass' as const, name: '人行地道', color: '#6dc8ec' },
  { key: 'underCrossing' as const, name: '下穿通道', color: '#945fb9' },
]
// 隧道施工方法图例
const tunnelMethodLegend = [
  { key: 'mining' as const, name: '矿山法', color: '#5b8ff9' },
  { key: 'openCut' as const, name: '明（盖）挖法', color: '#5ad8a6' },
  { key: 'shield' as const, name: '盾构法', color: '#f6bd16' },
  { key: 'immersedTube' as const, name: '沉管法', color: '#e86452' },
  { key: 'other' as const, name: '其他', color: '#945fb9' },
  { key: 'none' as const, name: '未知', color: '#ccc' },
]
const tunnelEvalLegend = [
  { key: 'A' as const, name: 'A级', color: '#5ad8a6' },
  { key: 'B' as const, name: 'B级', color: '#5b8ff9' },
  { key: 'C' as const, name: 'C级', color: '#f6bd16' },
  { key: 'D' as const, name: 'D级', color: '#e86452' },
  { key: 'E' as const, name: 'E级', color: '#945fb9' },
]

// 动态图例/复选框
const currentTypeLegend = computed(() => activeLayer.value === 'bridge' ? bridgeTypeLegend : activeLayer.value === 'tunnel' ? tunnelTypeLegend : roadTypeLegend)
const currentEvalLegend = computed(() => activeLayer.value === 'bridge' ? bridgeEvalLegend : activeLayer.value === 'tunnel' ? tunnelEvalLegend : roadEvalLegend)
const currentTypeChecked = computed(() => activeLayer.value === 'bridge' ? bridgeTypeChecked : activeLayer.value === 'tunnel' ? tunnelTypeChecked : roadTypeChecked)
const currentEvalChecked = computed(() => activeLayer.value === 'bridge' ? bridgeEvalChecked : activeLayer.value === 'tunnel' ? tunnelEvalChecked : roadEvalChecked)

// 在线监测图例联动
const monitorSubLayer = ref<'type' | 'eval'>('type')
const monitorTypeLegend = computed(() => monitorLayer.value === 'bridge' ? bridgeTypeLegend : monitorLayer.value === 'tunnel' ? tunnelTypeLegend : roadTypeLegend)
const monitorEvalLegend = computed(() => monitorLayer.value === 'bridge' ? bridgeEvalLegend : monitorLayer.value === 'tunnel' ? tunnelEvalLegend : roadEvalLegend)
const monitorTypeChecked = computed(() => monitorLayer.value === 'bridge' ? bridgeTypeChecked : monitorLayer.value === 'tunnel' ? tunnelTypeChecked : roadTypeChecked)
const monitorEvalChecked = computed(() => monitorLayer.value === 'bridge' ? bridgeEvalChecked : monitorLayer.value === 'tunnel' ? tunnelEvalChecked : roadEvalChecked)

const roadCategories = [
  { name: '快速路', value: '42.7 km', num: 42.7, color: '#e86452', density: 0.35, recommendRange: [0.3, 0.4] },
  { name: '主干路', value: '63.2 km', num: 63.2, color: '#5b8ff9', density: 0.97, recommendRange: [1.0, 1.2] },
  { name: '次干路', value: '46.4 km', num: 46.4, color: '#5ad8a6', density: 0.71, recommendRange: [1.2, 1.4] },
  { name: '支路', value: '112.4 km', num: 112.4, color: '#f6bd16', density: 1.73, recommendRange: [3.0, 4.0] },
  { name: '其他', value: '18.5 km', num: 18.5, color: '#945fb9', density: 0.28, recommendRange: [0.2, 0.3] },
]
const bridgeScaleCategories = [
  { name: '特大桥', value: '45 座', num: 45, color: '#e86452' },
  { name: '大桥', value: '156 座', num: 156, color: '#5b8ff9' },
  { name: '中桥', value: '1,420 座', num: 1420, color: '#6dc8ec' },
  { name: '小桥', value: '936 座', num: 936, color: '#e86452' },
]
const bridgeMaintenanceCategories = [
  { name: 'I类养护', value: '120 座', num: 120, color: '#5b8ff9' },
  { name: 'II类养护', value: '450 座', num: 450, color: '#5ad8a6' },
  { name: 'III类养护', value: '1,280 座', num: 1280, color: '#f6bd16' },
  { name: 'IV类养护', value: '580 座', num: 580, color: '#e86452' },
  { name: 'V类养护', value: '127 座', num: 127, color: '#945fb9' },
]
const bridgeStructureCategories = [
  { name: '高架桥', value: '567 座', num: 567, color: '#f6bd16' },
  { name: '立交桥', value: '289 座', num: 289, color: '#5ad8a6' },
  { name: '特殊结构', value: '128 座', num: 128, color: '#ff9845' },
  { name: '其他', value: '495 座', num: 495, color: '#945fb9' },
  { name: '人行天桥', value: '85 座', num: 85, color: '#ff6b9d' },
]
const bridgeCategories = [...bridgeScaleCategories, ...bridgeStructureCategories]
const tunnelCategories = [
  { name: '特长隧道', value: '28 座', num: 28, color: '#e86452' },
  { name: '长隧道', value: '96 座', num: 96, color: '#5b8ff9' },
  { name: '中隧道', value: '312 座', num: 312, color: '#5ad8a6' },
  { name: '短隧道', value: '256 座', num: 256, color: '#f6bd16' },
  { name: '人行地道', value: '38 座', num: 38, color: '#6dc8ec' },
  { name: '下穿通道', value: '52 座', num: 52, color: '#945fb9' },
]
const tunnelMethodCategories = [
  { name: '矿山法', value: '128 座', num: 128, color: '#5b8ff9' },
  { name: '明（盖）挖法', value: '96 座', num: 96, color: '#5ad8a6' },
  { name: '盾构法', value: '84 座', num: 84, color: '#f6bd16' },
  { name: '沉管法', value: '32 座', num: 32, color: '#e86452' },
  { name: '其他', value: '48 座', num: 48, color: '#945fb9' },
  { name: '未知', value: '48 座', num: 48, color: '#cccccc' },
]
const currentCategories = computed(() => activeLayer.value === 'bridge' ? bridgeCategories : activeLayer.value === 'tunnel' ? tunnelCategories : roadCategories)

// 桥梁规模当前页签对应的数据（桥梁规模/养护类别）
const currentBridgeScaleItems = computed(() => {
  if (bridgeRingTab.value === 'maintenance') return bridgeMaintenanceCategories
  return bridgeScaleCategories
})

// 桥梁结构类型（删除"人行天桥"）
const filteredBridgeStructure = computed(() => {
  return bridgeStructureCategories.filter(c => c.name !== '人行天桥')
})

// 圆环图卡片条分组（带栏目标题）
const ringCardGroups = computed(() => {
  if (activeLayer.value === 'road') {
    return [{ title: '道路等级', items: roadCategories }]
  } else if (activeLayer.value === 'bridge') {
    // 桥梁概览时,结构类型中删除"人行天桥"
    const filteredStructure = bridgeStructureCategories.filter(c => c.name !== '人行天桥')
    return [
      { title: '桥梁规模', items: bridgeScaleCategories },
      { title: '桥梁养护类别', items: bridgeMaintenanceCategories },
      { title: '结构类型', items: filteredStructure },
    ]
  } else {
    // 隧道概览时,删除"人行地道"和"下穿通道",新增"未知"
    const filteredTunnel = tunnelCategories.filter(c => c.name !== '人行地道' && c.name !== '下穿通道')
    const withUnknown = [...filteredTunnel, { name: '未知', value: '85 座', num: 85, color: '#cccccc' }]
    return [
      { title: '隧道规模', items: withUnknown },
      { title: '施工方法', items: tunnelMethodCategories },
    ]
  }
})

// 圆环图卡片条辅助函数
function getRingTotal(cats: typeof roadCategories) {
  return cats.reduce((sum: number, c: any) => sum + c.num, 0)
}
function getRingPercent(c: any, cats: typeof roadCategories) {
  const total = getRingTotal(cats)
  if (total === 0) return '0'
  return (c.num / total * 100).toFixed(1)
}
function getRingDasharray(c: any, cats: typeof roadCategories) {
  const total = getRingTotal(cats)
  if (total === 0) return '0 201.06'
  const circumference = 2 * Math.PI * 32 // r=32
  const len = (c.num / total) * circumference
  return `${len.toFixed(2)} ${(circumference - len).toFixed(2)}`
}

const riskCategories = [
  { name: '一级预警', color: '#945fb9' },
  { name: '二级预警', color: '#5b8ff9' },
  { name: '三级预警', color: '#e86452' },
]

const riskType = ref<'hidden' | 'device' | 'inspect' | 'assess'>('device')
const riskTypes = [
  { label: '隐患排查', value: 'hidden' as const },
  { label: '设备监测', value: 'device' as const },
  { label: '设施检测', value: 'inspect' as const },
  { label: '安全评估', value: 'assess' as const },
]

function alertLevelText(level: number) {
  return level === 1 ? '一级预警' : level === 2 ? '二级预警' : '三级预警'
}

const monitorItemMap: Record<string, string> = { road: '变形', bridge: '应变', tunnel: '位移' }

const roadAlertData = [
  { id: 1, area: '上城区', road: '石贯子巷', point: 'K1+200', level: 1, done: false },
  { id: 2, area: '上城区', road: '中山中路', point: 'K3+500', level: 2, done: true },
  { id: 3, area: '拱墅区', road: '环城北路', point: 'K2+100', level: 1, done: false },
  { id: 4, area: '西湖区', road: '文三路', point: 'K1+800', level: 3, done: true },
  { id: 5, area: '滨江区', road: '江南大道', point: 'K4+200', level: 2, done: false },
  { id: 6, area: '上城区', road: '解放路', point: 'K2+600', level: 1, done: true },
  { id: 7, area: '拱墅区', road: '莫干山路', point: 'K5+100', level: 3, done: false },
  { id: 8, area: '西湖区', road: '天目山路', point: 'K3+400', level: 2, done: true },
  { id: 9, area: '滨江区', road: '时代大道', point: 'K2+900', level: 1, done: false },
  { id: 10, area: '上城区', road: '延安路', point: 'K1+500', level: 3, done: true },
]

const alertList = computed(() => {
  const item = monitorItemMap[activeLayer.value]
  return roadAlertData.map(a => ({ ...a, item }))
})

// 隐患排查数据
const inspectProjectMap: Record<string, string[]> = {
  road: ['道路设施', '道路照明设施'],
  bridge: ['桥梁设施', '人行天桥设施', '照明设施'],
  tunnel: ['隧道设施', '下穿通道设施', '人行地道设施'],
}

const hiddenRiskChartRef = ref<HTMLElement | null>(null)
let hiddenRiskChart: echarts.ECharts | null = null
const hiddenRiskCategories = [
  { name: '一般隐患', color: '#5b8ff9' },
  { name: '较大隐患', color: '#f6bd16' },
  { name: '重大隐患', color: '#e86452' },
]
function hiddenLevelText(level: number) {
  return level === 1 ? '一般隐患' : level === 2 ? '较大隐患' : '重大隐患'
}
const hiddenDangerBaseData = [
  { id: 1, area: '上城区', road: '石贯子巷', level: 1, fixed: true },
  { id: 2, area: '上城区', road: '中山中路', level: 2, fixed: false },
  { id: 3, area: '拱墅区', road: '环城北路', level: 3, fixed: false },
  { id: 4, area: '西湖区', road: '文三路', level: 2, fixed: true },
  { id: 5, area: '滨江区', road: '江南大道', level: 1, fixed: true },
  { id: 6, area: '上城区', road: '解放路', level: 2, fixed: false },
  { id: 7, area: '拱墅区', road: '莫干山路', level: 3, fixed: true },
  { id: 8, area: '西湖区', road: '天目山路', level: 1, fixed: false },
  { id: 9, area: '滨江区', road: '时代大道', level: 2, fixed: true },
  { id: 10, area: '上城区', road: '延安路', level: 3, fixed: false },
]
const hiddenDangerList = computed(() => {
  const projects = inspectProjectMap[activeLayer.value] || inspectProjectMap.road
  const contentMap: Record<string, string> = {
    '道路设施': '路面破损严重', '道路照明设施': '路灯不亮多处',
    '桥梁设施': '支座锈蚀严重', '人行天桥设施': '栏杆损坏', '照明设施': '灯具缺失',
    '隧道设施': '通风设备故障', '下穿通道设施': '排水不畅', '人行地道设施': '照明损坏',
  }
  return hiddenDangerBaseData.map((d, i) => ({
    ...d,
    project: projects[i % projects.length],
    content: contentMap[projects[i % projects.length]] || '设施损坏',
  }))
})

// 安全评估数据
const assessChartRef = ref<HTMLElement | null>(null)
let assessChart: echarts.ECharts | null = null
const assessCategories = [
  { name: '一般隐患', color: '#5b8ff9' },
  { name: '较大隐患', color: '#f6bd16' },
  { name: '重大隐患', color: '#e86452' },
]
function assessLevelText(level: number) {
  return level === 1 ? '一般隐患' : level === 2 ? '较大隐患' : '重大隐患'
}
const assessBaseData = [
  { id: 1, area: '上城区', road: '石贯子巷', entity: '浙江安盛检测有限公司', level: 1, fixed: true },
  { id: 2, area: '上城区', road: '中山中路', entity: '杭州市政工程检测中心', level: 2, fixed: false },
  { id: 3, area: '拱墅区', road: '环城北路', entity: '浙江中检工程技术有限公司', level: 3, fixed: false },
  { id: 4, area: '西湖区', road: '文三路', entity: '杭州道桥检测有限公司', level: 2, fixed: true },
  { id: 5, area: '滨江区', road: '江南大道', entity: '浙江省建设工程质量检测站', level: 1, fixed: true },
  { id: 6, area: '上城区', road: '解放路', entity: '浙江安盛检测有限公司', level: 2, fixed: false },
  { id: 7, area: '拱墅区', road: '莫干山路', entity: '杭州市政工程检测中心', level: 3, fixed: true },
  { id: 8, area: '西湖区', road: '天目山路', entity: '浙江中检工程技术有限公司', level: 1, fixed: false },
  { id: 9, area: '滨江区', road: '时代大道', entity: '杭州道桥检测有限公司', level: 2, fixed: true },
  { id: 10, area: '上城区', road: '延安路', entity: '浙江省建设工程质量检测站', level: 3, fixed: false },
]
const assessList = computed(() => {
  const projects = inspectProjectMap[activeLayer.value] || inspectProjectMap.road
  return assessBaseData.map((d, i) => ({
    ...d,
    project: projects[i % projects.length],
  }))
})

// 设施检测数据
const inspectMetrics = computed(() => {
  if (activeLayer.value === 'bridge') {
    return [
      { label: 'D、E级桥梁', value: '18', colorClass: 'orange' },
      { label: '不合格桥梁', value: '12', colorClass: 'orange' },
      { label: '已维修整治', value: '22', colorClass: 'green' },
      { label: '已拆除或完全封控', value: '6', colorClass: 'cyan' },
      { label: '整改率', value: '78.5%', colorClass: 'cyan' },
    ]
  } else if (activeLayer.value === 'tunnel') {
    return [
      { label: 'D、E级隧道', value: '9', colorClass: 'orange' },
      { label: '已维修整治', value: '6', colorClass: 'green' },
      { label: '已拆除或完全封控', value: '2', colorClass: 'cyan' },
      { label: '整改率', value: '72.2%', colorClass: 'cyan' },
    ]
  }
  return [
    { label: 'D级道路', value: '26', colorClass: 'orange' },
    { label: '已维修整治', value: '18', colorClass: 'green' },
    { label: '已拆除或完全封控', value: '5', colorClass: 'cyan' },
    { label: '整改率', value: '72.3%', colorClass: 'cyan' },
  ]
})

const inspectList = computed(() => {
  if (activeLayer.value === 'bridge') {
    return [
      { id: 1, area: '上城区', road: '梁山西路桥', grade: 'D', done: false, rectype: '维修整治' },
      { id: 2, area: '滨江区', road: '复兴大桥', grade: 'E', done: true, rectype: '拆除或完全封控' },
      { id: 3, area: '上城区', road: '备塘河桥', grade: 'D', done: true, rectype: '维修整治' },
      { id: 4, area: '西湖区', road: '圆球山立交桥', grade: '不合格', done: false, rectype: '拆除或完全封控' },
      { id: 5, area: '拱墅区', road: '半山桥', grade: 'E', done: true, rectype: '拆除或完全封控' },
      { id: 6, area: '上城区', road: '乌桥', grade: '不合格', done: false, rectype: '维修整治' },
      { id: 7, area: '萧山区', road: '青岛大桥', grade: 'D', done: true, rectype: '维修整治' },
      { id: 8, area: '余杭区', road: '三角岗桥', grade: 'E', done: false, rectype: '拆除或完全封控' },
    ]
  } else if (activeLayer.value === 'tunnel') {
    return [
      { id: 1, area: '西湖区', road: '紫金港北路下穿道', grade: 'D', done: true, rectype: '维修整治' },
      { id: 2, area: '上城区', road: '苏嘉路下穿道', grade: 'E', done: false, rectype: '拆除或完全封控' },
      { id: 3, area: '滨江区', road: '复兴路隧道', grade: 'D', done: true, rectype: '维修整治' },
      { id: 4, area: '上城区', road: '环城北路隧道', grade: 'E', done: false, rectype: '拆除或完全封控' },
      { id: 5, area: '拱墅区', road: '半山隧道', grade: 'D', done: true, rectype: '维修整治' },
      { id: 6, area: '上城区', road: '乌桥路地道', grade: 'E', done: false, rectype: '拆除或完全封控' },
      { id: 7, area: '萧山区', road: '青岛路隧道', grade: 'D', done: true, rectype: '维修整治' },
      { id: 8, area: '余杭区', road: '三角岗路地道', grade: 'E', done: false, rectype: '维修整治' },
    ]
  }
  return [
    { id: 1, area: '上城区', road: '石贯子巷', grade: 'D', done: false, rectype: '维修整治' },
    { id: 2, area: '上城区', road: '中山中路', grade: 'D', done: true, rectype: '维修整治' },
    { id: 3, area: '拱墅区', road: '环城北路', grade: 'D', done: true, rectype: '拆除或完全封控' },
    { id: 4, area: '西湖区', road: '文三路', grade: 'D', done: false, rectype: '维修整治' },
    { id: 5, area: '滨江区', road: '江南大道', grade: 'D', done: true, rectype: '拆除或完全封控' },
    { id: 6, area: '上城区', road: '解放路', grade: 'D', done: true, rectype: '维修整治' },
    { id: 7, area: '拱墅区', road: '莫干山路', grade: 'D', done: false, rectype: '拆除或完全封控' },
    { id: 8, area: '西湖区', road: '天目山路', grade: 'D', done: true, rectype: '维修整治' },
    { id: 9, area: '滨江区', road: '时代大道', grade: 'D', done: false, rectype: '维修整治' },
    { id: 10, area: '上城区', road: '延安路', grade: 'D', done: true, rectype: '拆除或完全封控' },
  ]
})

// 风险清单详情弹窗
const riskDetail = reactive({ hidden: false, device: false, inspect: false, assess: false })
const riskDetailPage = reactive({ hidden: 1, device: 1, inspect: 1, assess: 1 })

function openRiskDetailModal() {
  const type = riskType.value
  riskDetailPage[type] = 1
  riskDetail[type] = true
}

const facilityNameTitle = computed(() => {
  const map: Record<string, string> = { road: '道路名称', bridge: '桥梁名称', tunnel: '隧道名称' }
  return map[activeLayer.value] || '道路/桥梁/隧道名称'
})

const riskDetailColumns = computed(() => ({
  hidden: [
    { title: '所属区域', dataIndex: 'area', width: 100 },
    { title: '检查对象', dataIndex: 'road', width: 160 },
    { title: '检查项目', dataIndex: 'project', width: 130 },
    { title: '上报时间', dataIndex: 'reportTime', width: 150 },
    { title: '上报内容', dataIndex: 'content', width: 150 },
    { title: '隐患等级', dataIndex: 'levelText', width: 100 },
    { title: '整改状态', dataIndex: 'status', width: 100 },
    { title: '整改完成时间', dataIndex: 'doneTime', width: 150 },
    { title: '整改人', dataIndex: 'handler', width: 100 },
  ],
  device: [
    { title: '所属区域', dataIndex: 'area', width: 100 },
    { title: '设施名称', dataIndex: 'road', width: 140 },
    { title: '设备名称', dataIndex: 'deviceName', width: 140 },
    { title: '点位名称', dataIndex: 'point', width: 100 },
    { title: '监测项', dataIndex: 'item', width: 90 },
    { title: '报警开始时间', dataIndex: 'alarmStartTime', width: 140 },
    { title: '报警结束时间', dataIndex: 'alarmEndTime', width: 140 },
    { title: '预警值', dataIndex: 'alarmValue', width: 80 },
    { title: '预警等级', dataIndex: 'levelText', width: 90 },
    { title: '处置状态', dataIndex: 'status', width: 90 },
    { title: '处置完成时间', dataIndex: 'doneTime', width: 130 },
    { title: '处置人', dataIndex: 'handler', width: 90 },
  ],
  inspect: [
    { title: '所属区域', dataIndex: 'area', width: 100 },
    { title: '检测名称', dataIndex: 'inspectName', width: 160 },
    { title: '检测时间', dataIndex: 'inspectTime', width: 120 },
    { title: '检测类型', dataIndex: 'inspectType', width: 110 },
    { title: facilityNameTitle.value, dataIndex: 'road', width: 140 },
    { title: '综合评价等级', dataIndex: 'grade', width: 110 },
    { title: '整改类型', dataIndex: 'rectype', width: 130 },
    { title: '整改完成状态', dataIndex: 'status', width: 110 },
    { title: '整改销号日期', dataIndex: 'doneTime', width: 130 },
    {
      title: '整改后评级', dataIndex: 'afterGrade', width: 110,
      customRender: ({ text, record }: any) => {
        if (record.rectype === '拆除或完全封控') return '-'
        return text || '-'
      }
    },
  ],
  assess: [
    { title: '所属区域', dataIndex: 'area', width: 100 },
    { title: '评估单元', dataIndex: 'road', width: 160 },
    { title: '检查项目', dataIndex: 'project', width: 130 },
    { title: '上报时间', dataIndex: 'reportTime', width: 150 },
    { title: '上报内容', dataIndex: 'reportContent', width: 150 },
    { title: '评估单位', dataIndex: 'entity', width: 200 },
    { title: '隐患等级', dataIndex: 'levelText', width: 100 },
    { title: '整改状态', dataIndex: 'status', width: 100 },
    { title: '整改完成时间', dataIndex: 'doneTime', width: 150 },
    { title: '整改人', dataIndex: 'handler', width: 100 },
  ],
}))

const hiddenDetailBase = [
  { area: '上城区', road: '石贯子巷', project: '道路设施', reportTime: '2026-01-10 09:30:00', content: '路面破损严重', levelText: '一般隐患', status: '已整改', doneTime: '2026-03-15', handler: '张伟' },
  { area: '上城区', road: '中山中路', project: '道路照明设施', reportTime: '2026-01-15 14:20:00', content: '路灯不亮多处', levelText: '较大隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '拱墅区', road: '环城北路', project: '道路设施', reportTime: '2026-01-22 10:45:00', content: '路面沉降严重', levelText: '重大隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '西湖区', road: '文三路', project: '道路照明设施', reportTime: '2026-02-05 16:10:00', content: '灯杆倾斜危险', levelText: '较大隐患', status: '已整改', doneTime: '2026-04-02', handler: '李明' },
  { area: '滨江区', road: '江南大道', project: '道路设施', reportTime: '2026-02-12 08:55:00', content: '路面裂缝扩展', levelText: '一般隐患', status: '已整改', doneTime: '2026-02-20', handler: '王芳' },
  { area: '上城区', road: '解放路', project: '道路照明设施', reportTime: '2026-02-18 11:30:00', content: '线路老化故障', levelText: '较大隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '拱墅区', road: '莫干山路', project: '道路设施', reportTime: '2026-03-01 09:15:00', content: '路基塌陷风险', levelText: '重大隐患', status: '已整改', doneTime: '2026-05-10', handler: '陈强' },
  { area: '西湖区', road: '天目山路', project: '道路照明设施', reportTime: '2026-03-08 15:40:00', content: '灯具缺失严重', levelText: '一般隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '滨江区', road: '时代大道', project: '道路设施', reportTime: '2026-03-15 10:20:00', content: '人行道砖松动', levelText: '较大隐患', status: '已整改', doneTime: '2026-01-25', handler: '赵军' },
  { area: '上城区', road: '延安路', project: '道路照明设施', reportTime: '2026-03-22 14:05:00', content: '配电箱损坏', levelText: '重大隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '萧山区', road: '市心路', project: '道路设施', reportTime: '2026-04-02 08:30:00', content: '路面坑洼严重', levelText: '一般隐患', status: '已整改', doneTime: '2026-03-08', handler: '刘洋' },
  { area: '余杭区', road: '文一西路', project: '道路照明设施', reportTime: '2026-04-10 16:45:00', content: '电缆破损漏电', levelText: '较大隐患', status: '已整改', doneTime: '2026-04-15', handler: '周伟' },
  { area: '上城区', road: '清泰路', project: '道路设施', reportTime: '2026-04-18 09:50:00', content: '井盖缺失破损', levelText: '一般隐患', status: '已整改', doneTime: '2026-02-18', handler: '吴静' },
  { area: '拱墅区', road: '大关路', project: '道路照明设施', reportTime: '2026-04-25 13:25:00', content: '灯臂锈蚀断裂', levelText: '较大隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '西湖区', road: '古翠路', project: '道路设施', reportTime: '2026-05-05 10:10:00', content: '路面沥青剥落', levelText: '一般隐患', status: '已整改', doneTime: '2026-05-22', handler: '孙磊' },
]
const deviceDetailBase = [
  { area: '上城区', road: '石贯子巷', deviceName: '石贯子巷变形监测仪', point: 'K1+200', item: '变形', alarmStartTime: '2026-04-20 08:30:00', alarmEndTime: '-', alarmValue: -633.8, levelText: '一级预警', status: '未完成', doneTime: '-', handler: '-' },
  { area: '上城区', road: '中山中路', deviceName: '中山中路变形监测仪', point: 'K3+500', item: '变形', alarmStartTime: '2026-03-15 14:20:00', alarmEndTime: '2026-04-10 09:00:00', alarmValue: -452.3, levelText: '二级预警', status: '已完成', doneTime: '2026-04-10', handler: '张伟' },
  { area: '拱墅区', road: '环城北路', deviceName: '环城北路倾斜仪', point: 'K2+100', item: '倾斜', alarmStartTime: '2026-04-22 10:15:00', alarmEndTime: '-', alarmValue: 0.085, levelText: '一级预警', status: '未完成', doneTime: '-', handler: '-' },
  { area: '西湖区', road: '文三路', deviceName: '文三路应变计', point: 'K1+800', item: '应变', alarmStartTime: '2026-02-28 16:40:00', alarmEndTime: '2026-03-20 11:30:00', alarmValue: -1.25, levelText: '三级预警', status: '已完成', doneTime: '2026-03-20', handler: '李明' },
  { area: '滨江区', road: '江南大道', deviceName: '江南大道位移计', point: 'K4+200', item: '位移', alarmStartTime: '2026-04-18 09:00:00', alarmEndTime: '-', alarmValue: 2.86, levelText: '二级预警', status: '未完成', doneTime: '-', handler: '-' },
  { area: '上城区', road: '解放路', deviceName: '解放路加速度计', point: 'K2+600', item: '振动', alarmStartTime: '2026-04-05 07:50:00', alarmEndTime: '2026-05-05 14:20:00', alarmValue: 0.0156, levelText: '一级预警', status: '已完成', doneTime: '2026-05-05', handler: '王芳' },
  { area: '拱墅区', road: '莫干山路', deviceName: '莫干山路挠度计', point: 'K5+100', item: '挠度', alarmStartTime: '2026-04-25 13:30:00', alarmEndTime: '-', alarmValue: 1.52, levelText: '三级预警', status: '未完成', doneTime: '-', handler: '-' },
  { area: '西湖区', road: '天目山路', deviceName: '天目山路索力仪', point: 'K3+400', item: '索力', alarmStartTime: '2026-03-28 11:20:00', alarmEndTime: '2026-04-25 16:00:00', alarmValue: 856.3, levelText: '二级预警', status: '已完成', doneTime: '2026-04-25', handler: '陈强' },
  { area: '滨江区', road: '时代大道', deviceName: '时代大道裂缝计', point: 'K2+900', item: '裂缝', alarmStartTime: '2026-04-28 15:10:00', alarmEndTime: '-', alarmValue: 0.32, levelText: '一级预警', status: '未完成', doneTime: '-', handler: '-' },
  { area: '上城区', road: '延安路', deviceName: '延安路温湿度计', point: 'K1+500', item: '温湿度', alarmStartTime: '2026-04-12 08:00:00', alarmEndTime: '2026-05-18 10:30:00', alarmValue: 92.5, levelText: '三级预警', status: '已完成', doneTime: '2026-05-18', handler: '赵军' },
  { area: '萧山区', road: '市心路', deviceName: '市心路振动传感器', point: 'K3+200', item: '变形', alarmStartTime: '2026-03-05 09:40:00', alarmEndTime: '-', alarmValue: -328.5, levelText: '一级预警', status: '未完成', doneTime: '-', handler: '-' },
  { area: '余杭区', road: '文一西路', deviceName: '文一西路静力水准仪', point: 'K4+800', item: '沉降', alarmStartTime: '2026-02-18 14:00:00', alarmEndTime: '2026-03-12 10:30:00', alarmValue: 1.85, levelText: '二级预警', status: '已完成', doneTime: '2026-03-12', handler: '刘洋' },
  { area: '上城区', road: '清泰路', deviceName: '清泰路测斜仪', point: 'K1+100', item: '倾斜', alarmStartTime: '2026-03-22 11:15:00', alarmEndTime: '2026-04-08 15:40:00', alarmValue: 0.062, levelText: '二级预警', status: '已完成', doneTime: '2026-04-08', handler: '周伟' },
  { area: '拱墅区', road: '大关路', deviceName: '大关路激光位移计', point: 'K2+300', item: '变形', alarmStartTime: '2026-04-26 16:20:00', alarmEndTime: '-', alarmValue: 0.98, levelText: '三级预警', status: '未完成', doneTime: '-', handler: '-' },
  { area: '西湖区', road: '古翠路', deviceName: '古翠路光纤光栅传感器', point: 'K1+600', item: '应变', alarmStartTime: '2026-05-02 07:30:00', alarmEndTime: '2026-05-30 14:00:00', alarmValue: -2.15, levelText: '一级预警', status: '已完成', doneTime: '2026-05-30', handler: '吴静' },
]
const inspectDetailBase = [
  { area: '上城区', road: '石贯子巷', inspectName: '石贯子巷常规检测', inspectTime: '2026-01-15', inspectType: '常规检测', grade: 'D', rectype: '维修整治', status: '已完成', doneTime: '2026-03-20', afterGrade: 'C' },
  { area: '上城区', road: '中山中路', inspectName: '中山中路结构检测', inspectTime: '2026-02-20', inspectType: '结构检测', grade: 'D', rectype: '维修整治', status: '已完成', doneTime: '2026-04-15', afterGrade: 'C' },
  { area: '拱墅区', road: '环城北路', inspectName: '环城北路特殊检测', inspectTime: '2025-12-10', inspectType: '特殊检测', grade: 'D', rectype: '拆除或完全封控', status: '已完成', doneTime: '2026-02-10', afterGrade: '-' },
  { area: '西湖区', road: '文三路', inspectName: '文三路常规检测', inspectTime: '2026-03-05', inspectType: '常规检测', grade: 'D', rectype: '维修整治', status: '未完成', doneTime: '-', afterGrade: '-' },
  { area: '滨江区', road: '江南大道', inspectName: '江南大道结构检测', inspectTime: '2025-11-25', inspectType: '结构检测', grade: 'D', rectype: '拆除或完全封控', status: '已完成', doneTime: '2026-01-25', afterGrade: '-' },
  { area: '上城区', road: '解放路', inspectName: '解放路常规检测', inspectTime: '2026-04-10', inspectType: '常规检测', grade: 'D', rectype: '维修整治', status: '已完成', doneTime: '2026-05-08', afterGrade: 'C' },
  { area: '拱墅区', road: '莫干山路', inspectName: '莫干山路特殊检测', inspectTime: '2026-01-18', inspectType: '特殊检测', grade: 'D', rectype: '拆除或完全封控', status: '未完成', doneTime: '-', afterGrade: '-' },
  { area: '西湖区', road: '天目山路', inspectName: '天目山路常规检测', inspectTime: '2026-02-28', inspectType: '常规检测', grade: 'D', rectype: '维修整治', status: '已完成', doneTime: '2026-04-02', afterGrade: 'B' },
  { area: '滨江区', road: '时代大道', inspectName: '时代大道结构检测', inspectTime: '2026-03-20', inspectType: '结构检测', grade: 'D', rectype: '维修整治', status: '未完成', doneTime: '-', afterGrade: '-' },
  { area: '上城区', road: '延安路', inspectName: '延安路特殊检测', inspectTime: '2026-01-05', inspectType: '特殊检测', grade: 'D', rectype: '拆除或完全封控', status: '已完成', doneTime: '2026-03-30', afterGrade: '-' },
  { area: '萧山区', road: '市心路', grade: 'E', rectype: '拆除或完全封控', status: '已完成', doneTime: '2026-02-18', afterGrade: '-' },
  { area: '余杭区', road: '文一西路', grade: 'D', rectype: '维修整治', status: '已完成', doneTime: '2026-05-15', afterGrade: 'C' },
  { area: '上城区', road: '清泰路', grade: 'E', rectype: '拆除或完全封控', status: '未完成', doneTime: '-', afterGrade: '-' },
  { area: '拱墅区', road: '大关路', grade: 'D', rectype: '维修整治', status: '已完成', doneTime: '2026-04-22', afterGrade: 'C' },
  { area: '西湖区', road: '古翠路', grade: 'D', rectype: '维修整治', status: '已完成', doneTime: '2026-03-10', afterGrade: 'B' },
]
const assessDetailBase = [
  { area: '上城区', road: '石贯子巷', project: '道路设施', reportContent: '路面破损严重，影响行车安全', reportTime: '2026-01-10 09:30:00', entity: '浙江安盛检测有限公司', levelText: '一般隐患', status: '已整改', doneTime: '2026-03-15', handler: '张伟' },
  { area: '上城区', road: '中山中路', project: '道路照明设施', reportContent: '路灯不亮多处，夜间照明不足', reportTime: '2026-01-15 14:20:00', entity: '杭州市政工程检测中心', levelText: '较大隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '拱墅区', road: '环城北路', project: '道路设施', reportContent: '路面沉降严重，存在安全隐患', reportTime: '2026-01-22 10:45:00', entity: '浙江中检工程技术有限公司', levelText: '重大隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '西湖区', road: '文三路', project: '道路照明设施', reportContent: '灯杆倾斜危险，存在倒伏风险', reportTime: '2026-02-05 16:10:00', entity: '杭州道桥检测有限公司', levelText: '较大隐患', status: '已整改', doneTime: '2026-04-10', handler: '李明' },
  { area: '滨江区', road: '江南大道', project: '道路设施', reportContent: '路面裂缝扩展，需紧急处理', reportTime: '2026-02-12 08:55:00', entity: '浙江省建设工程质量检测站', levelText: '一般隐患', status: '已整改', doneTime: '2026-02-25', handler: '王芳' },
  { area: '上城区', road: '解放路', project: '道路照明设施', reportContent: '线路老化故障，存在短路风险', reportTime: '2026-02-18 11:30:00', entity: '浙江安盛检测有限公司', levelText: '较大隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '拱墅区', road: '莫干山路', project: '道路设施', reportContent: '路基塌陷风险，影响通行安全', reportTime: '2026-03-01 09:15:00', entity: '杭州市政工程检测中心', levelText: '重大隐患', status: '已整改', doneTime: '2026-05-12', handler: '陈强' },
  { area: '西湖区', road: '天目山路', project: '道路照明设施', reportContent: '灯具缺失严重，照明效果差', reportTime: '2026-03-08 15:40:00', entity: '浙江中检工程技术有限公司', levelText: '一般隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '滨江区', road: '时代大道', project: '道路设施', reportContent: '人行道砖松动，行人通行不便', reportTime: '2026-03-15 10:20:00', entity: '杭州道桥检测有限公司', levelText: '较大隐患', status: '已整改', doneTime: '2026-01-28', handler: '赵军' },
  { area: '上城区', road: '延安路', project: '道路照明设施', reportContent: '配电箱损坏，存在漏电隐患', reportTime: '2026-03-22 14:05:00', entity: '浙江省建设工程质量检测站', levelText: '重大隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '萧山区', road: '市心路', project: '道路设施', reportContent: '路面坑洼严重，车辆通行困难', reportTime: '2026-04-02 08:30:00', entity: '浙江安盛检测有限公司', levelText: '一般隐患', status: '已整改', doneTime: '2026-03-22', handler: '刘洋' },
  { area: '余杭区', road: '文一西路', project: '道路照明设施', reportContent: '电缆破损漏电，存在安全风险', reportTime: '2026-04-10 16:45:00', entity: '杭州市政工程检测中心', levelText: '较大隐患', status: '已整改', doneTime: '2026-04-18', handler: '周伟' },
  { area: '上城区', road: '清泰路', project: '道路设施', reportContent: '井盖缺失破损，行人安全隐患', reportTime: '2026-04-18 09:50:00', entity: '浙江中检工程技术有限公司', levelText: '一般隐患', status: '已整改', doneTime: '2026-02-15', handler: '吴静' },
  { area: '拱墅区', road: '大关路', project: '道路照明设施', reportContent: '灯臂锈蚀断裂，灯具脱落风险', reportTime: '2026-04-25 13:25:00', entity: '杭州道桥检测有限公司', levelText: '较大隐患', status: '待整改', doneTime: '-', handler: '-' },
  { area: '西湖区', road: '古翠路', project: '道路设施', reportContent: '路面沥青剥落，影响行车舒适', reportTime: '2026-05-05 10:10:00', entity: '浙江省建设工程质量检测站', levelText: '一般隐患', status: '已整改', doneTime: '2026-05-28', handler: '孙磊' },
]

const riskDetailData = {
  hidden: hiddenDetailBase.map((d, i) => ({ ...d, key: i + 1 })),
  device: deviceDetailBase.map((d, i) => ({ ...d, key: i + 1 })),
  inspect: inspectDetailBase.map((d, i) => ({ ...d, key: i + 1 })),
  assess: assessDetailBase.map((d, i) => ({ ...d, key: i + 1 })),
}

const riskDetailPageData = computed(() => ({
  hidden: riskDetailData.hidden.slice((riskDetailPage.hidden - 1) * 10, riskDetailPage.hidden * 10),
  device: riskDetailData.device.slice((riskDetailPage.device - 1) * 10, riskDetailPage.device * 10),
  inspect: riskDetailData.inspect.slice((riskDetailPage.inspect - 1) * 10, riskDetailPage.inspect * 10),
  assess: riskDetailData.assess.slice((riskDetailPage.assess - 1) * 10, riskDetailPage.assess * 10),
}))

// 在线监测数据
const monitorCity = ref('浙江省')
const monitorLayer = ref<'road' | 'bridge' | 'tunnel'>('road')

// 安全隐患排查整治 - 当前高亮模块
const highlightedModule = ref<'monitor' | 'inspect' | 'patrol' | 'assess' | null>('monitor') // 默认高亮物联监管

// 项目管理页面 - 当前高亮模块（运维项目：ops-road/ops-bridge/ops-tunnel，新建项目：new-road/new-bridge/new-tunnel）
const projectActiveModule = ref<'overview' | 'investment' | 'preliminary' | 'ops-road' | 'ops-bridge' | 'ops-tunnel' | 'new-road' | 'new-bridge' | 'new-tunnel' | null>('overview')

// 设置项目管理页面活跃模块
function setProjectActiveModule(module: 'overview' | 'investment' | 'preliminary' | 'ops-road' | 'ops-bridge' | 'ops-tunnel' | 'new-road' | 'new-bridge' | 'new-tunnel') {
  projectActiveModule.value = projectActiveModule.value === module ? null : module
}

// 安全隐患排查整治 - 城市桥梁列表弹窗
const showMonitorCityBridgeModal = ref(false)
const monitorCityBridges = ref<any[]>([])
const currentMonitorCity = ref('')

const roadDevices = [
  { key: 1, name: '石贯子巷', district: '杭州市上城区', online: '离线' },
  { key: 2, name: '复兴大道', district: '杭州市滨江区', online: '在线' },
  { key: 3, name: '备塘河桥路', district: '杭州市上城区', online: '在线' },
  { key: 4, name: '环城西路', district: '杭州市西湖区', online: '在线' },
  { key: 5, name: '拱墅路', district: '杭州市拱墅区', online: '在线' },
  { key: 6, name: '乌桥路', district: '杭州市上城区', online: '离线' },
  { key: 7, name: '青岛大路', district: '杭州市萧山区', online: '在线' },
  { key: 8, name: '三角岗路', district: '杭州市余杭区', online: '离线' },
]
const bridgeDevices = [
  { key: 1, name: '梁山西路桥', district: '杭州市上城区', online: '离线' },
  { key: 2, name: '复兴大桥', district: '杭州市滨江区', online: '离线' },
  { key: 3, name: '备塘河桥(东路)', district: '杭州市上城区', online: '在线' },
  { key: 4, name: '圆球山立交桥', district: '杭州市西湖区', online: '在线' },
  { key: 5, name: '半山桥', district: '杭州市拱墅区', online: '在线' },
  { key: 6, name: '乌桥', district: '杭州市上城区', online: '离线' },
  { key: 7, name: '青岛大桥', district: '杭州市萧山区', online: '在线' },
  { key: 8, name: '三角岗桥', district: '杭州市余杭区', online: '离线' },
]
const tunnelDevices = [
  { key: 1, name: '紫金港北路下穿道', district: '杭州市西湖区', online: '在线' },
  { key: 2, name: '苏嘉路下穿道', district: '杭州市上城区', online: '离线' },
  { key: 3, name: '复兴路隧道', district: '杭州市滨江区', online: '在线' },
  { key: 4, name: '环城北路隧道', district: '杭州市上城区', online: '在线' },
  { key: 5, name: '半山隧道', district: '杭州市拱墅区', online: '离线' },
  { key: 6, name: '乌桥路地道', district: '杭州市上城区', online: '在线' },
  { key: 7, name: '青岛路隧道', district: '杭州市萧山区', online: '在线' },
  { key: 8, name: '三角岗路地道', district: '杭州市余杭区', online: '离线' },
]
const monitorDevices = computed(() => {
  if (monitorLayer.value === 'road') return roadDevices
  if (monitorLayer.value === 'tunnel') return tunnelDevices
  return bridgeDevices
})
const deviceSuffix = computed(() => {
  if (monitorLayer.value === 'road') return '变形设备'
  if (monitorLayer.value === 'tunnel') return '位移设备'
  return '应变设备'
})
const monitorItemLabel = computed(() => {
  if (monitorLayer.value === 'road') return '变形'
  if (monitorLayer.value === 'tunnel') return '位移'
  return '应变'
})
const overlimitStats = [
  { area: '上城区', name: '临丁桥', count: 13, online: '在线' },
  { area: '上城区', name: '九井桥', count: 1, online: '离线' },
  { area: '滨江区', name: '合连桥', count: 3, online: '在线' },
  { area: '滨江区', name: '乌桥', count: 15, online: '离线' },
  { area: '萧山区', name: '康家桥', count: 0, online: '在线' },
  { area: '余杭区', name: '复兴大桥', count: 8, online: '在线' },
  { area: '拱墅区', name: '半山桥', count: 2, online: '离线' },
]
const todayMaxOverlimit = [
  { name: '备塘河桥(东路)', plate: '浙A65751', weight: 12.96 },
  { name: '复兴大道', plate: '浙BQ9D2', weight: 6.3 },
  { name: '大明桥', plate: '浙A37J86', weight: 50.372 },
  { name: '复兴人桥', plate: '浙AAS7649', weight: 5.57 },
  { name: '庄博机动车道', plate: '浙A022L1', weight: 2.06 },
  { name: '康家桥(石径)', plate: '浙A06X6N', weight: 4.96 },
  { name: '义红快速路果带', plate: '浙AB55ZJ', weight: 14.48 },
]

const cities = [
  { name: '杭州', x: 230, y: 200, color: '#5b8ff9' },
  { name: '宁波', x: 400, y: 280, color: '#5ad8a6' },
  { name: '温州', x: 420, y: 390, color: '#f6bd16' },
  { name: '绍兴', x: 320, y: 220, color: '#e86452' },
  { name: '湖州', x: 220, y: 130, color: '#6dc8ec' },
  { name: '嘉兴', x: 310, y: 120, color: '#945fb9' },
  { name: '金华', x: 280, y: 310, color: '#5b8ff9' },
  { name: '衢州', x: 170, y: 320, color: '#5ad8a6' },
  { name: '台州', x: 430, y: 340, color: '#f6bd16' },
  { name: '丽水', x: 340, y: 390, color: '#e86452' },
  { name: '舟山', x: 500, y: 200, color: '#6dc8ec' },
]

// 生成各市桥梁列表数据
function generateCityBridges(cityName: string) {
  const bridgeCounts: Record<string, number> = {
    '杭州': 520,
    '宁波': 480,
    '温州': 420,
    '绍兴': 380,
    '湖州': 350,
    '嘉兴': 360,
    '金华': 340,
    '衢州': 280,
    '台州': 320,
    '丽水': 260,
    '舟山': 198,
  }
  
  const count = bridgeCounts[cityName] || 300
  const bridges = []
  for (let i = 1; i <= count; i++) {
    bridges.push({
      index: i,
      district: `${cityName}市`,
      name: `${cityName}${['大桥', '特大桥', '立交桥', '高架桥'][Math.floor(Math.random() * 4)]}${i}号`,
      structureDevices: Math.floor(Math.random() * 50) + 10,
      overloadDevices: Math.floor(Math.random() * 30) + 5,
    })
  }
  return bridges
}

// 点击模块高亮
function highlightModule(module: 'monitor' | 'inspect' | 'patrol' | 'assess') {
  highlightedModule.value = module
}

// 跳转到物联监管详情页面
function goToMonitorDetail() {
  router.push('/monitor-detail')
}

// 跳转到设施检测详情页面
function goToInspectionDetail() {
  router.push('/inspection-detail')
}

// 跳转到日常巡检详情页面
function goToPatrolDetail() {
  router.push('/patrol-detail')
}

// 跳转到安全评估详情页面
function goToAssessmentDetail() {
  router.push('/assessment-detail')
}

// 点击城市显示桥梁列表
function showCityBridgeList(cityName: string) {
  currentMonitorCity.value = cityName
  monitorCityBridges.value = generateCityBridges(cityName)
  showMonitorCityBridgeModal.value = true
}

// 物联监管地图 - 各市桥梁数量统计
const cityBridgeCountForMonitor = computed(() => {
  const counts: Record<string, { count: number }> = {}
  cities.forEach(city => {
    counts[city.name + '市'] = { count: Math.floor(Math.random() * 400) + 200 }
  })
  return counts
})

// 设施检测地图 - 各市应检数和已检数统计
const cityInspectionStats = computed(() => {
  const stats: Record<string, { shouldCheck: number; checked: number }> = {}
  cities.forEach(city => {
    const shouldCheck = Math.floor(Math.random() * 200) + 100 // 100-300
    const checked = Math.floor(shouldCheck * (0.85 + Math.random() * 0.14)) // 85%-99%
    stats[city.name + '市'] = { shouldCheck, checked }
  })
  return stats
})

// 设施检测最大值（用于柱状图高度计算）
const maxInspectionValue = computed(() => {
  let max = 0
  Object.values(cityInspectionStats.value).forEach(data => {
    if (data.shouldCheck > max) max = data.shouldCheck
    if (data.checked > max) max = data.checked
  })
  return max || 1
})

// 设施检测悬浮提示框相关状态
const showInspectionTip = ref(false)
const currentTooltipCity = ref('')
const currentTooltipData = ref<{ shouldCheck: number; checked: number } | null>(null)
const tooltipX = ref(0)
const tooltipY = ref(0)

// 显示设施检测悬浮提示框
function showInspectionTooltip(cityName: string, data: { shouldCheck: number; checked: number }) {
  showInspectionTip.value = true
  currentTooltipCity.value = cityName.replace('市', '')
  currentTooltipData.value = data
}

// 隐藏设施检测悬浮提示框
function hideInspectionTooltip() {
  showInspectionTip.value = false
  currentTooltipCity.value = ''
  currentTooltipData.value = null
}

// 更新悬浮提示框位置
function updateInspectionTooltipPosition(event: MouseEvent) {
  const mapContainer = document.querySelector('.static-map-with-bars')
  if (!mapContainer) return
  
  const rect = mapContainer.getBoundingClientRect()
  // 将鼠标坐标转换为相对于地图容器的坐标
  tooltipX.value = event.clientX - rect.left + 20 // 向右偏移20px
  tooltipY.value = event.clientY - rect.top - 10  // 向上偏移10px
}

// 日常巡检地图 - 各市整改中重大隐患数和整改中隐患数统计
const cityPatrolStats = computed(() => {
  const stats: Record<string, { majorHazard: number; hazard: number }> = {}
  cities.forEach(city => {
    const majorHazard = Math.floor(Math.random() * 15) + 5 // 5-20
    const hazard = Math.floor(Math.random() * 40) + 20 // 20-60
    stats[city.name + '市'] = { majorHazard, hazard }
  })
  return stats
})

// 日常巡检最大值（用于柱状图高度计算）
const maxPatrolValue = computed(() => {
  let max = 0
  Object.values(cityPatrolStats.value).forEach(data => {
    if (data.majorHazard > max) max = data.majorHazard
    if (data.hazard > max) max = data.hazard
  })
  return max || 1
})

// 日常巡检悬浮提示框相关状态
const showPatrolTip = ref(false)
const currentPatrolTooltipCity = ref('')
const currentPatrolTooltipData = ref<{ majorHazard: number; hazard: number } | null>(null)
const patrolTooltipX = ref(0)
const patrolTooltipY = ref(0)

// 显示日常巡检悬浮提示框
function showPatrolTooltip(cityName: string, data: { majorHazard: number; hazard: number }, event: MouseEvent) {
  showPatrolTip.value = true
  currentPatrolTooltipCity.value = cityName.replace('市', '')
  currentPatrolTooltipData.value = data
  
  // 使用fixed定位，直接基于视口坐标，放在柱状图右侧
  const target = event.currentTarget as HTMLElement
  if (!target) return
  
  const targetRect = target.getBoundingClientRect()
  
  // 提示框放在柱状图右侧，紧挨着
  patrolTooltipX.value = targetRect.right + 8
  patrolTooltipY.value = targetRect.top + targetRect.height / 2 - 60 // 垂直居中偏上
}

// 隐藏日常巡检悬浮提示框
function hidePatrolTooltip() {
  showPatrolTip.value = false
  currentPatrolTooltipCity.value = ''
  currentPatrolTooltipData.value = null
}

// 安全评估地图 - 各市应评数和已评数统计
const cityAssessStats = computed(() => {
  const stats: Record<string, { total: number; evaluated: number }> = {}
  cities.forEach(city => {
    const total = Math.floor(Math.random() * 300) + 200 // 200-500
    const evaluated = Math.floor(Math.random() * 100) + (total - 100) // total-100 to total
    stats[city.name + '市'] = { total, evaluated }
  })
  return stats
})

// 安全评估最大值（用于柱状图高度计算）
const maxAssessValue = computed(() => {
  let max = 0
  Object.values(cityAssessStats.value).forEach(data => {
    if (data.total > max) max = data.total
    if (data.evaluated > max) max = data.evaluated
  })
  return max || 1
})

// 安全评估悬浮提示框相关状态
const showAssessTip = ref(false)
const currentAssessTooltipCity = ref('')
const currentAssessTooltipData = ref<{ total: number; evaluated: number } | null>(null)
const assessTooltipX = ref(0)
const assessTooltipY = ref(0)

// 显示安全评估悬浮提示框
function showAssessTooltip(cityName: string, data: { total: number; evaluated: number }, event: MouseEvent) {
  showAssessTip.value = true
  currentAssessTooltipCity.value = cityName.replace('市', '')
  currentAssessTooltipData.value = data
  
  const target = event.currentTarget as HTMLElement
  if (!target) return
  
  const targetRect = target.getBoundingClientRect()
  assessTooltipX.value = targetRect.right + 8
  assessTooltipY.value = targetRect.top + targetRect.height / 2 - 60
}

// 隐藏安全评估悬浮提示框
function hideAssessTooltip() {
  showAssessTip.value = false
  currentAssessTooltipCity.value = ''
  currentAssessTooltipData.value = null
}

// 检测等级分布数据
const inspectionLevelData = [
  { name: 'A级', value: 2850, color: '#5b8ff9' },
  { name: 'B级', value: 780, color: '#5ad8a6' },
  { name: 'C级', value: 180, color: '#fca510' },
  { name: 'D级', value: 45, color: '#e86452' },
  { name: 'E级', value: 23, color: '#945fb9' },
  { name: '合格', value: 120, color: '#13c2c2' },
  { name: '不合格', value: 35, color: '#ff4d4f' },
]

// 桥梁列表表格列定义
const monitorBridgeColumns = [
  { title: '序号', dataIndex: 'index', key: 'index', width: 80, align: 'center' },
  { title: '市区县', dataIndex: 'district', key: 'district', width: 150 },
  { title: '桥梁名称', dataIndex: 'name', key: 'name', width: 250 },
  { title: '结构设备安全数（台）', dataIndex: 'structureDevices', key: 'structureDevices', width: 180, align: 'right' },
  { title: '称重设备数（台）', dataIndex: 'overloadDevices', key: 'overloadDevices', width: 180, align: 'right' },
]


const taskSections = computed(() => {
  const name = layerNameMap[activeLayer.value]
  return [
    {
      title: '隐患排查',
      items: [
        { value: '999', label: '排查总数' },
        { value: '200', label: '排查已完成' },
        { value: '19.99%', label: '完成率' },
      ],
    },
    {
      title: '检测任务',
      items: [
        { value: '200', label: `应检${name}` },
        { value: '40', label: `已检${name}` },
        { value: '19.9%', label: '完成率' },
        { value: '30', label: '即将超期（不足30天）' },
        { value: '10', label: '超期未检' },
      ],
    },
    {
      title: '安全评估',
      items: [
        { value: '999', label: '评估总数' },
        { value: '200', label: '评估已完成' },
        { value: '19.9%', label: '完成率' },
      ],
    },
  ]
})

// 监测模块数据（按图层切换）
const monitorDataMap: Record<string, { total: number; online: number; onlineRate: number; accessCount: number; accessRate: number }> = {
  road: { total: 340, online: 326, onlineRate: 95.9, accessCount: 168, accessRate: 49.4 },
  bridge: { total: 1235, online: 1131, onlineRate: 91.6, accessCount: 856, accessRate: 85.3 },
  tunnel: { total: 567, online: 549, onlineRate: 96.8, accessCount: 412, accessRate: 92.1 },
}
const monitorData = computed(() => monitorDataMap[activeLayer.value])

// 监测模块子设备柱状图配置
const deviceSubConfig: Record<string, { categories: string[]; values: number[]; color: string }> = {
  road: { categories: ['道路边坡\n监测设备'], values: [486], color: '#5b8ff9' },
  bridge: { categories: ['桥梁环境\n监测设备', '桥梁作业\n监测设备', '桥梁结构\n监测设备'], values: [386, 452, 397], color: '#5ad8a6' },
  tunnel: { categories: ['隧道环境\n监测设备', '隧道机电\n监测设备', '隧道结构\n监测设备'], values: [198, 215, 154], color: '#6dc8ec' },
}

// 初始化环形图
function initRingChart(container: HTMLElement, rate: number, color: string) {
  const chart = echarts.init(container)
  chart.setOption({
    series: [{
      type: 'pie', radius: ['62%', '82%'], center: ['50%', '45%'],
      label: { show: true, position: 'center', formatter: rate.toFixed(1) + '%', fontSize: 17, fontWeight: 700, color },
      labelLine: { show: false },
      data: [
        { value: rate, itemStyle: { color } },
        { value: 100 - rate, itemStyle: { color: 'rgba(255,255,255,0.06)' } },
      ],
    }],
  })
  return chart
}

// 初始化子设备柱状图
function initDeviceSubChart() {
  const container = deviceSubChartRef.value
  if (!container) return
  if (deviceSubChart) deviceSubChart.dispose()
  deviceSubChart = echarts.init(container)
  const cfg = deviceSubConfig[activeLayer.value]
  deviceSubChart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '4%', right: '8%', bottom: '18%', top: '12%', containLabel: true },
    xAxis: {
      type: 'category', data: cfg.categories,
      axisLabel: { fontSize: 12, interval: 0, color: 'rgba(255,255,255,0.5)' },
      axisTick: { show: false },
      axisLine: { lineStyle: { color: 'rgba(100,160,255,0.2)' } },
    },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(100,160,255,0.08)' } }, axisLabel: { color: 'rgba(255,255,255,0.4)' } },
    series: [{
      type: 'bar', data: cfg.values, barMaxWidth: 32,
      itemStyle: { color: cfg.color, borderRadius: [4, 4, 0, 0] },
      label: { show: true, position: 'top', fontSize: 13, fontWeight: 'bold', color: 'rgba(255,255,255,0.8)', formatter: '{c}' },
    }],
  })
  // 桥梁图层：点击“桥梁结构”进入下钻
  if (activeLayer.value === 'bridge') {
    deviceSubChart.on('click', (params: any) => {
      if (params.name && params.name.includes('桥梁结构')) {
        bridgeDeviceDrillDown.value = true
        nextTick(() => initBridgeDrillChart())
      }
    })
  }
}

// 桥梁结构监测设备下钻子图表
function initBridgeDrillChart() {
  const container = bridgeDrillChartRef.value
  if (!container) return
  if (bridgeDrillChart) bridgeDrillChart.dispose()
  bridgeDrillChart = echarts.init(container)
  bridgeDrillChart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '4%', right: '8%', bottom: '15%', top: '12%', containLabel: true },
    xAxis: {
      type: 'category', data: ['吊杆索力\n振动', '位移', '挠度', '应变', '振动'],
      axisLabel: { fontSize: 13, interval: 0, color: 'rgba(255,255,255,0.5)' },
      axisTick: { show: false },
      axisLine: { lineStyle: { color: 'rgba(100,160,255,0.2)' } },
    },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(100,160,255,0.08)' } }, axisLabel: { color: 'rgba(255,255,255,0.4)' } },
    series: [{
      type: 'bar', data: [86, 124, 98, 156, 132], barMaxWidth: 36,
      itemStyle: { color: '#5ad8a6', borderRadius: [4, 4, 0, 0] },
      label: { show: true, position: 'top', fontSize: 13, fontWeight: 'bold', color: 'rgba(255,255,255,0.8)', formatter: '{c}' },
    }],
  })
}

// 初始化监测模块图表
function initMonitorModuleCharts() {
  const data = monitorData.value
  if (onlineRingRef.value) {
    if (onlineRingChart) onlineRingChart.dispose()
    onlineRingChart = initRingChart(onlineRingRef.value, data.onlineRate, '#5ad8a6')
  }
  if (accessRingRef.value) {
    if (accessRingChart) accessRingChart.dispose()
    accessRingChart = initRingChart(accessRingRef.value, data.accessRate, '#6dc8ec')
  }
  nextTick(() => initDeviceSubChart())
}

// 初始化安全隐患排查整治页面 - 检测等级分布图表
function initInspectionLevelChart() {
  if (!inspectionLevelChartRef.value) return
  
  if (inspectionLevelChart) inspectionLevelChart.dispose()
  inspectionLevelChart = echarts.init(inspectionLevelChartRef.value)
  
  const data = [
    { name: 'A级', value: 44.89, itemStyle: { color: '#5b8ff9' } },
    { name: 'B级', value: 48.34, itemStyle: { color: '#5ad8a6' } },
    { name: 'C级', value: 6.23, itemStyle: { color: '#fca510' } },
    { name: 'D级', value: 0.54, itemStyle: { color: '#e86452' } },
    { name: 'E级', value: 0, itemStyle: { color: '#945fb9' } },
    { name: '合格', value: 99.46, itemStyle: { color: '#13c2c2' } },
    { name: '不合格', value: 0.54, itemStyle: { color: '#ff4d4f' } },
  ]
  
  inspectionLevelChart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}%'
    },
    legend: {
      orient: 'vertical',
      right: '2%',
      top: 'center',
      textStyle: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.85)'
      },
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 8,
      align: 'left',
      padding: [0, 0, 0, 10]
    },
    series: [{
      type: 'pie',
      radius: ['55%', '75%'],
      center: ['30%', '50%'],
      avoidLabelOverlap: false,
      label: {
        show: false
      },
      emphasis: {
        label: {
          show: false
        }
      },
      labelLine: { show: false },
      data: data
    }]
  })
}

// 任务清单图表初始化
function initTaskRing(container: HTMLElement, rate: number, color: string) {
  const chart = echarts.init(container)
  chart.setOption({
    series: [{
      type: 'pie', radius: ['58%', '80%'], center: ['50%', '50%'],
      label: { show: true, position: 'center', formatter: rate + '%', fontSize: 15, fontWeight: 700, color },
      labelLine: { show: false },
      data: [
        { value: rate, itemStyle: { color } },
        { value: 100 - rate, itemStyle: { color: 'rgba(255,255,255,0.06)' } },
      ],
    }],
  })
  return chart
}
function initTaskCharts() {
  if (hazardRateRef.value) {
    if (hazardRateChart) hazardRateChart.dispose()
    hazardRateChart = initTaskRing(hazardRateRef.value, 19.99, '#5ad8a6')
  }
  if (inspectRateRef.value) {
    if (inspectRateChart) inspectRateChart.dispose()
    inspectRateChart = initTaskRing(inspectRateRef.value, 19.9, '#5b8ff9')
  }
  if (assessRateRef.value) {
    if (assessRateChart) assessRateChart.dispose()
    assessRateChart = initTaskRing(assessRateRef.value, 19.9, '#6dc8ec')
  }
  if (inspectBarRef.value) {
    if (inspectBarChart) inspectBarChart.dispose()
    inspectBarChart = echarts.init(inspectBarRef.value)
    inspectBarChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '2%', right: '12%', top: '10%', bottom: '8%', containLabel: true },
      xAxis: {
        type: 'value',
        axisLabel: { fontSize: 12, color: 'rgba(255,255,255,0.4)' },
        splitLine: { lineStyle: { color: 'rgba(100,160,255,0.08)', type: 'dashed' } },
      },
      yAxis: {
        type: 'category', data: ['超期未检', '即将超期（不足30天）'],
        axisLabel: { fontSize: 12, color: 'rgba(255,255,255,0.5)', interval: 0 },
        axisTick: { show: false },
        axisLine: { show: false },
      },
      series: [{
        type: 'bar', data: [
          { value: 10, itemStyle: { color: '#e86452' } },
          { value: 30, itemStyle: { color: '#f6bd16' } },
        ],
        barWidth: '45%', itemStyle: { borderRadius: [0, 3, 3, 0] },
        label: { show: true, position: 'right', fontSize: 13, fontWeight: 'bold', color: 'rgba(255,255,255,0.8)' },
      }],
    })
  }
}

function initCharts() {
  if (statsChartRef.value) {
    statsChart = echarts.init(statsChartRef.value)
    updateStatsChart()
  }
  if (bridgeStatsChartRef.value) {
    bridgeStatsChart = echarts.init(bridgeStatsChartRef.value)
    updateBridgeStatsChart()
  }
  if (tunnelStatsChartRef.value) {
    tunnelStatsChart = echarts.init(tunnelStatsChartRef.value)
    updateTunnelStatsChart()
  }
  if (riskChartRef.value) {
    riskChart = echarts.init(riskChartRef.value)
    riskChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      series: [{
        type: 'pie', radius: ['50%', '75%'], center: ['50%', '50%'],
        label: {
          show: true, position: 'inside', fontSize: 13, fontWeight: 700, color: '#fff',
          formatter: '{c}',
        },
        data: [
          { name: '一级预警', value: 68, itemStyle: { color: '#945fb9' } },
          { name: '二级预警', value: 58, itemStyle: { color: '#5b8ff9' } },
          { name: '三级预警', value: 42, itemStyle: { color: '#e86452' } },
        ],
      }],
    })
  }
}
function updateStatsChart() {
  if (!statsChart) return
  // 道路统计卡片始终使用道路数据
  const cats = roadCategories
  
  let tooltipConfig: any = {
    trigger: 'item',
    confine: true,
    position: function(point: any, params: any, dom: any, rect: any, size: any) {
      // 确保 tooltip 不超出容器
      const x = Math.min(point[0], size.viewSize[0] - size.contentSize[0] - 10)
      const y = Math.max(point[1] - size.contentSize[1] - 10, 10)
      return [Math.max(x, 10), y]
    },
    formatter: (params: any) => {
      const item = cats.find((c: any) => c.name === params.name)
      if (!item) return `${params.name}: ${params.value} km (${params.percent}%)`
      const isInRange = item.density >= item.recommendRange[0] && item.density <= item.recommendRange[1]
      const statusColor = isInRange ? '#52c41a' : '#ff4d4f'
      const statusText = isInRange ? '达标' : '不达标'
      return `<div style="padding: 4px 0">
        <div style="font-weight: bold; margin-bottom: 8px; font-size: 17px">${item.name}</div>
        <div style="margin-bottom: 4px">
          <span style="display:inline-block;width:8px;height:8px;background:${item.color};border-radius:2px;margin-right:6px"></span>
          道路长度：<b>${item.num}</b> km
        </div>
        <div style="margin-bottom: 4px">
          <span style="display:inline-block;width:8px;height:8px;background:${statusColor};border-radius:50%;margin-right:6px"></span>
          路网密度：<b>${item.density}</b> km/km²
          <span style="color:${statusColor};margin-left:4px">(${statusText})</span>
        </div>
        <div style="color:#fa8c16">
          规范推荐值：<b>[${item.recommendRange[0]}, ${item.recommendRange[1]}]</b> km/km²
        </div>
      </div>`
    },
  }
  
  statsChart.setOption({
    tooltip: tooltipConfig,
    series: [{
      type: 'pie', radius: ['50%', '75%'], center: ['50%', '50%'],
      label: { show: false },
      data: cats.map(c => ({ name: c.name, value: c.num, itemStyle: { color: c.color } })),
    }],
  })
}

function updateBridgeStatsChart() {
  if (!bridgeStatsChart) return
  
  // 将桥梁分类分成两个模块：第一个模块包含特大桥、大桥、中桥、小桥；第二个模块包含高架桥、立交桥、特殊结构、其他
  const module1 = bridgeCategories.slice(0, 4) // 特大桥、大桥、中桥、小桥
  const module2 = bridgeCategories.slice(4) // 高架桥、立交桥、特殊结构、其他
  
  // 计算每个模块的总数
  const total1 = module1.reduce((sum, c) => sum + c.num, 0)
  const total2 = module2.reduce((sum, c) => sum + c.num, 0)
  const grandTotal = total1 + total2
  
  // 构建新的数据结构，在两个模块之间添加一个空白的分隔项
  const pieData: any[] = []
  
  // 添加第一个模块的数据
  module1.forEach(c => {
    pieData.push({ name: c.name, value: c.num, itemStyle: { color: c.color } })
  })
  
  // 添加空白分隔项（占一定比例以形成视觉间隔）
  const gapValue = Math.floor(grandTotal * 0.05) // 占总数的5%作为间隔
  pieData.push({ name: '', value: gapValue, itemStyle: { color: 'transparent' }, label: { show: false }, tooltip: { show: false } })
  
  // 添加第二个模块的数据
  module2.forEach(c => {
    pieData.push({ name: c.name, value: c.num, itemStyle: { color: c.color } })
  })
  
  bridgeStatsChart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c}座 ({d}%)' },
    series: [{
      type: 'pie', radius: ['50%', '75%'], center: ['50%', '50%'],
      label: { show: false },
      data: pieData,
    }],
  })
}

function updateTunnelStatsChart() {
  if (!tunnelStatsChart) return
  tunnelStatsChart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c}座 ({d}%)' },
    series: [{
      type: 'pie', radius: ['50%', '75%'], center: ['50%', '50%'],
      label: { show: false },
      data: tunnelCategories.map(c => ({ name: c.name, value: c.num, itemStyle: { color: c.color } })),
    }],
  })
}

onMounted(() => {
  // 处理从点位监测页返回时的query参数
  if (route.query.tab === 'monitor') {
    cockpitTab.value = 'monitor'
    if (route.query.layer === 'bridge') monitorLayer.value = 'bridge'
  }
  setTimeout(() => { initCharts(); initMonitorModuleCharts(); initTaskCharts(); initInspectionLevelChart() }, 100)
  // 初始化高德地图
  if ((window as any).AMap) {
    setTimeout(() => { initOverviewMap() }, 200)
  }
  // 点位监测弹窗跳转
  (window as any).__goBridgePointMonitor = (name?: string) => router.push({ path: '/bridge-point-monitor', query: { name: name || '' } })
})
onUnmounted(() => {
  statsChart?.dispose(); bridgeStatsChart?.dispose(); tunnelStatsChart?.dispose(); riskChart?.dispose()
  alarmTrendChart?.dispose(); timeFlowChart?.dispose()
  onlineRingChart?.dispose(); accessRingChart?.dispose()
  deviceSubChart?.dispose(); bridgeDrillChart?.dispose()
  hazardRateChart?.dispose(); inspectRateChart?.dispose()
  assessRateChart?.dispose(); inspectBarChart?.dispose()
  inspectionLevelChart?.dispose()
  assessmentQualificationPieChart?.dispose()
  overviewMap?.destroy(); monitorMap?.destroy()
  delete (window as any).__goBridgePointMonitor
})

// 返回工作台
const handleGoToDashboard = () => {
  router.push('/dashboard')
}

// 监测模块查看详情
const openMonitorDetail = () => {
  if (activeLayer.value === 'road') {
    showRoadDeviceDetail.value = true
  } else if (activeLayer.value === 'bridge') {
    showBridgeDeviceDetail.value = true
  } else if (activeLayer.value === 'tunnel') {
    showTunnelDeviceDetail.value = true
  }
}

// 日常养护单位饼图
let maintenanceJobPieChart: echarts.ECharts | null = null
let maintenanceAgePieChart: echarts.ECharts | null = null

function initMaintenancePieCharts() {
  // 工种饼状图
  const jobEl = document.getElementById('maintenance-job-pie')
  if (jobEl) {
    if (maintenanceJobPieChart) maintenanceJobPieChart.dispose()
    maintenanceJobPieChart = echarts.init(jobEl)
    maintenanceJobPieChart.setOption({
      tooltip: { trigger: 'item', backgroundColor: 'rgba(13,31,60,0.95)', borderColor: 'rgba(91,143,249,0.4)', textStyle: { color: '#fff', fontSize: 12 } },
      legend: { orient: 'vertical', right: 0, top: 'center', textStyle: { color: 'rgba(255,255,255,0.7)', fontSize: 10 }, itemWidth: 10, itemHeight: 10, itemGap: 4 },
      color: ['#5b8ff9', '#5ad8a6', '#f6a816', '#e86452', '#6dc8ec', '#945fb9'],
      series: [{
        type: 'pie', radius: ['35%', '60%'], center: ['35%', '50%'],
        label: { show: false },
        data: [
          { value: 320, name: '巡查人员' },
          { value: 180, name: '安全员' },
          { value: 150, name: '项目经理（技术负责人）' },
          { value: 260, name: '施工负责人' },
          { value: 120, name: '安全负责人' },
          { value: 200, name: '项目负责人' },
        ],
      }],
    })
  }
  // 学历饼状图
  const educationEl = document.getElementById('maintenance-education-pie')
  if (educationEl) {
    if (maintenanceAgePieChart) maintenanceAgePieChart.dispose()
    maintenanceAgePieChart = echarts.init(educationEl)
    maintenanceAgePieChart.setOption({
      tooltip: { trigger: 'item', backgroundColor: 'rgba(13,31,60,0.95)', borderColor: 'rgba(91,143,249,0.4)', textStyle: { color: '#fff', fontSize: 12 } },
      legend: { orient: 'vertical', right: 0, top: 'center', textStyle: { color: 'rgba(255,255,255,0.7)', fontSize: 10 }, itemWidth: 10, itemHeight: 10, itemGap: 4 },
      color: ['#5b8ff9', '#5ad8a6', '#f6a816', '#e86452', '#6dc8ec', '#945fb9'],
      series: [{
        type: 'pie', radius: ['35%', '60%'], center: ['35%', '50%'],
        label: { show: false },
        data: [
          { value: 200, name: '高中以下' },
          { value: 400, name: '高中' },
          { value: 800, name: '大专' },
          { value: 1200, name: '本科' },
          { value: 600, name: '硕士' },
          { value: 200, name: '博士' },
        ],
      }],
    })
  }
}

// 安全评估单位资质资格等级饼图
let assessmentQualificationPieChart: echarts.ECharts | null = null

function initAssessmentQualificationPie() {
  const el = document.getElementById('assessment-qualification-pie')
  if (!el) return
  if (assessmentQualificationPieChart) assessmentQualificationPieChart.dispose()
  assessmentQualificationPieChart = echarts.init(el)
  assessmentQualificationPieChart.setOption({
    tooltip: { trigger: 'item', backgroundColor: 'rgba(13,31,60,0.95)', borderColor: 'rgba(91,143,249,0.4)', textStyle: { color: '#fff', fontSize: 12 } },
    legend: { orient: 'vertical', right: 0, top: 'center', textStyle: { color: 'rgba(255,255,255,0.7)', fontSize: 10 }, itemWidth: 10, itemHeight: 10, itemGap: 6 },
    color: ['#5b8ff9', '#5ad8a6', '#f6a816'],
    series: [{
      type: 'pie', radius: ['35%', '60%'], center: ['35%', '50%'],
      label: { show: false },
      data: [
        { value: 12, name: '甲级' },
        { value: 15, name: '乙级' },
        { value: 5, name: '其他' },
      ],
    }],
  })
}

// 在线监测图表
const alarmTrendChartRef = ref<HTMLElement | null>(null)
const timeFlowChartRef = ref<HTMLElement | null>(null)
let alarmTrendChart: echarts.ECharts | null = null
let timeFlowChart: echarts.ECharts | null = null

function initMonitorCharts() {
  // 超限报警趋势折线图
  if (alarmTrendChartRef.value) {
    if (alarmTrendChart) alarmTrendChart.dispose()
    alarmTrendChart = echarts.init(alarmTrendChartRef.value)
    alarmTrendChart.setOption({
      tooltip: { trigger: 'axis', backgroundColor: 'rgba(13,31,60,0.95)', borderColor: 'rgba(91,143,249,0.4)', textStyle: { color: '#fff', fontSize: 15 } },
      grid: { top: 10, right: 10, bottom: 24, left: 36 },
      xAxis: { type: 'category', data: ['5月13日', '5月14日', '5月15日'], axisLine: { lineStyle: { color: 'rgba(100,160,255,0.2)' } }, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 12 } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(100,160,255,0.1)' } }, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 12 } },
      series: [
        { name: '一级', type: 'line', smooth: true, data: [3, 1, 2], lineStyle: { color: '#e86452' }, itemStyle: { color: '#e86452' }, symbol: 'circle', symbolSize: 6 },
        { name: '二级', type: 'line', smooth: true, data: [5, 2, 4], lineStyle: { color: '#f6a816' }, itemStyle: { color: '#f6a816' }, symbol: 'circle', symbolSize: 6 },
        { name: '三级', type: 'line', smooth: true, data: [2, 0, 1], lineStyle: { color: '#5ad8a6' }, itemStyle: { color: '#5ad8a6' }, symbol: 'circle', symbolSize: 6 },
      ],
    })
  }
  // 今日超限分时曲线
  if (timeFlowChartRef.value) {
    if (timeFlowChart) timeFlowChart.dispose()
    timeFlowChart = echarts.init(timeFlowChartRef.value)
    const hours = Array.from({ length: 25 }, (_, i) => `${String(i).padStart(2, '0')}:00`)
    const flowData = [13, 0, 0, 0, 0, 0, 0, 0, 2, 5, 8, 10, 6, 4, 3, 15, 20, 12, 8, 5, 3, 2, 1, 0, 0]
    timeFlowChart.setOption({
      tooltip: { trigger: 'axis', backgroundColor: 'rgba(13,31,60,0.95)', borderColor: 'rgba(91,143,249,0.4)', textStyle: { color: '#fff', fontSize: 15 } },
      grid: { top: 16, right: 12, bottom: 24, left: 36 },
      xAxis: { type: 'category', data: hours, axisLine: { lineStyle: { color: 'rgba(100,160,255,0.2)' } }, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, interval: 5 } },
      yAxis: { type: 'value', name: '件', nameTextStyle: { color: 'rgba(255,255,255,0.4)', fontSize: 12 }, splitLine: { lineStyle: { color: 'rgba(100,160,255,0.1)' } }, axisLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 12 } },
      series: [{
        name: '超限总数',
        type: 'line', smooth: true, data: flowData,
        lineStyle: { color: '#5ad8a6', width: 2 },
        areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(90,216,166,0.3)' }, { offset: 1, color: 'rgba(90,216,166,0)' }] } },
        itemStyle: { color: '#5ad8a6' }, symbol: 'circle', symbolSize: 4,
      }],
    })
  }
}

watch(cockpitTab, (val) => {
  if (val === 'overview') {
    // 进入行业情况页签时，默认选中日常养护单位
    activeEnterpriseCard.value = 'maintenance'
    nextTick(() => {
      setTimeout(initOverviewMap, 200)
    })
  }
  if (val === 'industry') {
    nextTick(() => {
      setTimeout(initMaintenancePieCharts, 100)
      setTimeout(initAssessmentQualificationPie, 100)
    })
  }
  if (val === 'facility') {
    // 进入设施情况页签时，默认选中道路概览
    activeFacilityCard.value = 'road'
    activeLayer.value = 'road'
    // 默认选中统计年鉴的人均城市道路面积指标
    selectedYearbookIndicator.value = 'perCapitaRoadArea'
    cityRankIndicator.value = 'perCapitaRoadArea'
  }
  if (val === 'monitor') {
    nextTick(() => {
      setTimeout(initMonitorCharts, 50)
      setTimeout(initMonitorMap, 200)
    })
  }
  if (val === 'project') {
    // 进入项目管理页时默认选中项目概况
    projectActiveModule.value = 'overview'
    // 项目管理页面：如果当前是列表视图，初始化项目地图
    if (projectViewMode.value === 'list') {
      nextTick(() => {
        setTimeout(initProjectMap, 200)
      })
    }
  }
  if (val === 'emergency') {
    nextTick(() => {
      setTimeout(async () => {
        await initAMap()
        addCaseMarkers()
      }, 200)
    })
  }
})

// 监听项目视图模式切换
watch(projectViewMode, (val) => {
  if (cockpitTab.value === 'project' && val === 'list') {
    nextTick(() => {
      setTimeout(initProjectMap, 200)
    })
  } else if (val === 'map' && projectMap) {
    // 切换回地图视图时销毁项目地图
    projectMap.destroy()
    projectMap = null
    projectMapOverlays = []
  }
})
watch(monitorLayer, (val) => {
  if (val === 'bridge' && cockpitTab.value === 'monitor') {
    nextTick(() => { setTimeout(initMonitorCharts, 50) })
  }
  initMonitorMapOverlays()
})
watch(opsLayer, () => {
  initOpsMapOverlays()
  nextTick(() => updateOpsGradeChart())
})
watch(activeFacilityCard, (val) => {
  // 点击设施卡片时，同步更新activeLayer并切换地图图层，同时清除企业选中状态
  if (val !== null) {
    activeLayer.value = val as 'road' | 'bridge' | 'tunnel'
  }
  activeEnterpriseCard.value = null
  if (cockpitTab.value === 'overview' && val !== null) {
    // 道路概况：切换到道路统计图层
    if (val === 'road') {
      roadMapMode.value = 'stats'
    } else if (val === 'bridge') {
      // 桥梁概况：切换到桥梁分布图层
      bridgeMapMode.value = 'network'
    } else if (val === 'tunnel') {
      // 隧道概况：切换到隧道分布图层
      tunnelMapMode.value = 'network'
    }
    nextTick(() => {
      initOverviewMap()
    })
  }
})

watch(activeLayer, () => {
  bridgeDeviceDrillDown.value = false
  nextTick(() => {
    if (statsChart) { statsChart.dispose(); statsChart = null }
    if (bridgeStatsChart) { bridgeStatsChart.dispose(); bridgeStatsChart = null }
    if (tunnelStatsChart) { tunnelStatsChart.dispose(); tunnelStatsChart = null }
    if (statsChartRef.value) {
      statsChart = echarts.init(statsChartRef.value)
      updateStatsChart()
    }
    if (bridgeStatsChartRef.value) {
      bridgeStatsChart = echarts.init(bridgeStatsChartRef.value)
      updateBridgeStatsChart()
    }
    if (tunnelStatsChartRef.value) {
      tunnelStatsChart = echarts.init(tunnelStatsChartRef.value)
      updateTunnelStatsChart()
    }
    initMonitorModuleCharts()
    initTaskCharts()
    initMapOverlays()
    if (riskType.value === 'device' && riskChartRef.value) {
      if (riskChart) riskChart.dispose()
      riskChart = echarts.init(riskChartRef.value)
      riskChart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        series: [{
          type: 'pie', radius: ['50%', '75%'], center: ['50%', '50%'],
          label: { show: true, position: 'inside', fontSize: 13, fontWeight: 700, color: '#fff', formatter: '{c}' },
          data: [
            { name: '一级预警', value: 68, itemStyle: { color: '#945fb9' } },
            { name: '二级预警', value: 58, itemStyle: { color: '#5b8ff9' } },
            { name: '三级预警', value: 42, itemStyle: { color: '#e86452' } },
          ],
        }],
      })
    }
    if (riskType.value === 'hidden') initHiddenRiskChart()
    if (riskType.value === 'assess') initAssessChart()
  })
})

// 监听隧道施工方法筛选变化，重新渲染地图
watch(() => tunnelMethodChecked, () => {
  if (activeLayer.value === 'tunnel' && tunnelMapMode.value === 'network') {
    nextTick(() => {
      initMapOverlays()
    })
  }
}, { deep: true })

function initHiddenRiskChart() {
  nextTick(() => {
    if (hiddenRiskChartRef.value) {
      if (hiddenRiskChart) hiddenRiskChart.dispose()
      hiddenRiskChart = echarts.init(hiddenRiskChartRef.value)
      hiddenRiskChart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        series: [{
          type: 'pie', radius: ['50%', '75%'], center: ['50%', '50%'],
          label: { show: true, position: 'inside', fontSize: 13, fontWeight: 700, color: '#fff', formatter: '{c}' },
          data: [
            { name: '一般隐患', value: 52, itemStyle: { color: '#5b8ff9' } },
            { name: '较大隐患', value: 32, itemStyle: { color: '#f6bd16' } },
            { name: '重大隐患', value: 12, itemStyle: { color: '#e86452' } },
          ],
        }],
      })
    }
  })
}

function initAssessChart() {
  nextTick(() => {
    if (assessChartRef.value) {
      if (assessChart) assessChart.dispose()
      assessChart = echarts.init(assessChartRef.value)
      assessChart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        series: [{
          type: 'pie', radius: ['50%', '75%'], center: ['50%', '50%'],
          label: { show: true, position: 'inside', fontSize: 13, fontWeight: 700, color: '#fff', formatter: '{c}' },
          data: [
            { name: '一般隐患', value: 48, itemStyle: { color: '#5b8ff9' } },
            { name: '较大隐患', value: 28, itemStyle: { color: '#f6bd16' } },
            { name: '重大隐患', value: 10, itemStyle: { color: '#e86452' } },
          ],
        }],
      })
    }
  })
}

watch(riskType, (val) => {
  if (val === 'device') {
    nextTick(() => {
      if (riskChartRef.value) {
        if (riskChart) riskChart.dispose()
        riskChart = echarts.init(riskChartRef.value)
        riskChart.setOption({
          tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
          series: [{
            type: 'pie', radius: ['50%', '75%'], center: ['50%', '50%'],
            label: { show: true, position: 'inside', fontSize: 13, fontWeight: 700, color: '#fff', formatter: '{c}' },
            data: [
              { name: '一级预警', value: 68, itemStyle: { color: '#945fb9' } },
              { name: '二级预警', value: 58, itemStyle: { color: '#5b8ff9' } },
              { name: '三级预警', value: 42, itemStyle: { color: '#e86452' } },
            ],
          }],
        })
      }
    })
  } else if (val === 'hidden') {
    initHiddenRiskChart()
  } else if (val === 'assess') {
    initAssessChart()
  }
})
</script>

<style scoped lang="scss">
.cockpit-page {
  width: 1920px; height: 1080px;
  background: #0a1628;
  display: flex;
  flex-direction: column;
  color: #e0e8f0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  overflow: hidden;
}

.cockpit-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 16px; height: 40px; position: relative;
  background: linear-gradient(90deg, #0d1f3c, #152d50, #0d1f3c);
  border-bottom: 1px solid rgba(100, 160, 255, 0.15); flex-shrink: 0;
}
.cockpit-center { display: flex; align-items: center; gap: 16px; }
.cockpit-backup-tabs { display: flex; gap: 4px; }
.cockpit-tabs { display: flex; gap: 4px; }
.cockpit-tab {
  padding: 6px 20px; border-radius: 4px; font-size: 17px; cursor: pointer;
  color: rgba(255,255,255,0.6); transition: all 0.2s;
  &.active { background: rgba(91,143,249,0.25); color: #5b8ff9; font-weight: 500; }
  &:hover:not(.active) { color: rgba(255,255,255,0.8); }
}
.cockpit-title {
  font-size: 26px; font-weight: 600; letter-spacing: 2px;
  background: linear-gradient(90deg, #5b8ff9, #5ad8a6);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  white-space: nowrap;
}
.cockpit-nav { display: flex; gap: 20px;
  .nav-link { font-size: 17px; color: rgba(255,255,255,0.6); cursor: pointer; &:hover { color: #5b8ff9; } }
}

// 运维管理2子页签
.ops2-sub-tabs {
  display: flex;
  justify-content: center;
  gap: 2px;
  padding: 6px 16px;
  background: linear-gradient(90deg, #0d1f3c, #152d50, #0d1f3c);
  border-bottom: 1px solid rgba(100, 160, 255, 0.15);
  flex-shrink: 0;
  position: relative;
}

.ops2-sub-tab {
  padding: 5px 24px;
  border-radius: 4px;
  font-size: 17px;
  cursor: pointer;
  color: rgba(255,255,255,0.5);
  transition: all 0.2s;
  border: 1px solid transparent;
  
  &.active {
    background: rgba(91,143,249,0.2);
    color: #5b8ff9;
    font-weight: 600;
    border-color: rgba(91,143,249,0.4);
    box-shadow: 0 0 8px rgba(91,143,249,0.2);
  }
  
  &:hover:not(.active) {
    color: rgba(255,255,255,0.8);
    background: rgba(255,255,255,0.05);
  }
}

.ops2-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  
  .placeholder-content {
    font-size: 22px;
    color: rgba(255,255,255,0.3);
    letter-spacing: 2px;
  }
}

// ===== 病害处理页面样式 =====
.disease-body {
  display: flex;
  gap: 12px;
  padding: 10px 12px;
  height: calc(100vh - 100px);
  width: 100%;
  box-sizing: border-box;
}

.disease-card {
  flex: 1;
  min-width: 0;
  width: 33.333%;
  max-width: 33.333%;
  background: linear-gradient(180deg, rgba(10,25,50,0.98) 0%, rgba(5,15,35,0.98) 100%);
  border: 2px solid rgba(0,180,255,0.4);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, transparent, #00b4ff, transparent);
  }
}

.disease-card-header {
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: linear-gradient(180deg, rgba(0,180,255,0.15) 0%, transparent 100%);
  border-bottom: 1px solid rgba(0,180,255,0.3);
  
  .header-deco {
    color: #00e5ff;
    font-size: 17px;
    text-shadow: 0 0 8px rgba(0,229,255,0.6);
  }
  
  .header-title {
    font-size: 22px;
    font-weight: 700;
    color: #fff;
    letter-spacing: 3px;
    text-shadow: 0 0 10px rgba(0,180,255,0.5);
  }
}

.disease-sub-tabs {
  display: flex;
  padding: 0 8px;
  background: rgba(0,20,40,0.6);
  border-bottom: 1px solid rgba(0,180,255,0.2);
  
  .sub-tab {
    flex: 1;
    text-align: center;
    padding: 8px 0;
    font-size: 17px;
    color: rgba(255,255,255,0.65);
    cursor: pointer;
    transition: all 0.3s;
    border-bottom: 2px solid transparent;
    
    &:hover {
      color: rgba(255,255,255,0.85);
      background: rgba(0,180,255,0.05);
    }
    
    &.active {
      color: #00e5ff;
      border-bottom-color: #00e5ff;
      background: rgba(0,180,255,0.1);
      font-weight: 600;
    }
  }
}

.sub-tab-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  
  .placeholder-text {
    color: rgba(255,255,255,0.4);
    font-size: 17px;
  }
}

.hazard-item {
  flex-direction: row;
  align-items: flex-start;
  
  .hazard-info {
    flex: 1;
    min-width: 0;
  }
}

.hazard-detail-btn {
  display: block;
  width: 100%;
  padding: 6px 0;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 4px;
  text-align: center;
  color: #fff;
  background: linear-gradient(90deg, #1565c0, #0d47a1);
  border: 1px solid rgba(33,150,243,0.5);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  box-sizing: border-box;
  
  &:hover {
    background: linear-gradient(90deg, #1976d2, #1565c0);
    box-shadow: 0 0 8px rgba(33,150,243,0.4);
  }
}

.hazard-level {
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 15px;
  
  &.level-一般隐患 {
    color: #52c41a;
    background: rgba(82,196,26,0.15);
    border: 1px solid rgba(82,196,26,0.3);
  }
  
  &.level-较大隐患 {
    color: #faad14;
    background: rgba(250,173,20,0.15);
    border: 1px solid rgba(250,173,20,0.3);
  }
  
  &.level-重大隐患 {
    color: #ff4d4f;
    background: rgba(255,77,79,0.15);
    border: 1px solid rgba(255,77,79,0.3);
  }
  
  &.level-优良 {
    color: #52c41a;
    background: rgba(82,196,26,0.15);
    border: 1px solid rgba(82,196,26,0.3);
  }
  
  &.level-合格 {
    color: #faad14;
    background: rgba(250,173,20,0.15);
    border: 1px solid rgba(250,173,20,0.3);
  }
  
  &.level-不合格 {
    color: #ff4d4f;
    background: rgba(255,77,79,0.15);
    border: 1px solid rgba(255,77,79,0.3);
  }
}

.risk-levels-row.three-level {
  .risk-level-item {
    flex: 1;
  }
}

.risk-levels-row.inspect-levels {
  .risk-level-item {
    flex: 1;
    padding: 6px 8px;
    border-radius: 4px;
    text-align: center;
    
    &.d-level {
      background: rgba(255,77,79,0.12);
      border: 1px solid rgba(255,77,79,0.3);
      .risk-count { color: #ff4d4f; }
    }
    &.e-level {
      background: rgba(250,173,20,0.12);
      border: 1px solid rgba(250,173,20,0.3);
      .risk-count { color: #faad14; }
    }
    &.unqualified {
      background: rgba(232,100,82,0.12);
      border: 1px solid rgba(232,100,82,0.3);
      .risk-count { color: #e86452; }
    }
  }
}

.risk-levels-row.two-level {
  .risk-level-item {
    flex: 1;
  }
}

.risk-bar-segment {
  &.d-level { background: linear-gradient(180deg, #ff4d4f, #cf1322); }
  &.e-level { background: linear-gradient(180deg, #faad14, #d48806); }
  &.unqualified { background: linear-gradient(180deg, #e86452, #b33b2e); }
  &.level1 { background: linear-gradient(180deg, #ff4d4f, #cf1322); }
  &.level2 { background: linear-gradient(180deg, #faad14, #d48806); }
  &.level3 { background: linear-gradient(180deg, #52c41a, #389e0d); }
}

.risk-level-item {
  &.level1 {
    background: rgba(255,77,79,0.12);
    border: 1px solid rgba(255,77,79,0.3);
    .risk-count { color: #ff4d4f; }
  }
  &.level2 {
    background: rgba(250,173,20,0.12);
    border: 1px solid rgba(250,173,20,0.3);
    .risk-count { color: #faad14; }
  }
  &.level3 {
    background: rgba(82,196,26,0.12);
    border: 1px solid rgba(82,196,26,0.3);
    .risk-count { color: #52c41a; }
  }
}

.alert-level {
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 15px;
  
  &.level-一级预警 {
    color: #ff4d4f;
    background: rgba(255,77,79,0.15);
    border: 1px solid rgba(255,77,79,0.3);
  }
  &.level-二级预警 {
    color: #faad14;
    background: rgba(250,173,20,0.15);
    border: 1px solid rgba(250,173,20,0.3);
  }
  &.level-三级预警 {
    color: #52c41a;
    background: rgba(82,196,26,0.15);
    border: 1px solid rgba(82,196,26,0.3);
  }
}

.monitor-item {
  flex-direction: row;
  align-items: flex-start;
  
  .monitor-info {
    flex: 1;
    min-width: 0;
  }
}

.inspect-grade {
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 15px;
  
  &.grade-D级 {
    color: #ff4d4f;
    background: rgba(255,77,79,0.15);
    border: 1px solid rgba(255,77,79,0.3);
  }
  &.grade-E级 {
    color: #faad14;
    background: rgba(250,173,20,0.15);
    border: 1px solid rgba(250,173,20,0.3);
  }
  &.grade-不合格 {
    color: #e86452;
    background: rgba(232,100,82,0.15);
    border: 1px solid rgba(232,100,82,0.3);
  }
}

.inspect-item {
  .inspect-info {
    flex: 1;
    min-width: 0;
  }
  .case-action {
    display: flex;
    align-items: center;
    padding-left: 8px;
  }
}

.disease-card-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 10px 12px;
  box-sizing: border-box;
  min-width: 0;
  display: grid;
  grid-template-rows: auto auto 1fr;
  gap: 10px;
  
  /* 隐藏滚动条 */
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE 10+ */
  &::-webkit-scrollbar {
    display: none; /* Chrome Safari */
  }
}

// 顶部指标+排名行
.disease-top-row {
  display: flex;
  gap: 12px;
  min-height: 240px;
}

.disease-metrics {
  min-width: 130px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.metric-item {
  .metric-label {
    font-size: 15px;
    color: rgba(255,255,255,0.6);
    margin-bottom: 2px;
  }
  
  .metric-value {
    .num {
      font-size: 36px;
      font-weight: 700;
      color: #00e5ff;
      font-family: 'DIN', 'Arial', sans-serif;
    }
    .unit {
      font-size: 15px;
      color: rgba(255,255,255,0.5);
      margin-left: 2px;
    }
  }
  
  .metric-value.large .num {
    font-size: 40px;
    color: #00e5ff;
  }
  
  .metric-value.rate .num {
    color: #00e676;
  }
  
  .metric-value.timely .num {
    color: #ff9800;
  }
}

// 地市排名
.disease-ranking {
  flex: 1;
  min-width: 0;
  
  .ranking-title {
    font-size: 15px;
    color: rgba(255,255,255,0.7);
    margin-bottom: 6px;
  }
  
  .ranking-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3px 12px;
  }
  
  .ranking-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 15px;
    
    .rank-badge {
      display: inline-block;
      min-width: 42px;
      padding: 1px 6px;
      border-radius: 3px;
      font-size: 13px;
      font-weight: 700;
      color: #fff;
      text-align: center;
      background: rgba(0,180,255,0.3);
      
      &.rank-1 { background: #f44336; }
      &.rank-2 { background: #ff9800; }
      &.rank-3 { background: #2196f3; }
    }
    
    .rank-city {
      color: rgba(255,255,255,0.8);
      flex: 1;
    }
    
    .rank-rate {
      color: #00e5ff;
      font-weight: 600;
    }
  }
}

// 风险分析统计图
.disease-risk-section {
  border: 1px solid rgba(0,180,255,0.2);
  border-radius: 8px;
  padding: 10px 12px;
  background: rgba(0,20,40,0.5);
}

.risk-section-title {
  text-align: center;
  font-size: 17px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 8px;
  letter-spacing: 2px;
  
  .title-deco {
    color: #00e5ff;
    font-size: 15px;
    margin: 0 8px;
  }
}

.risk-levels-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}

.risk-level-item {
  text-align: center;
  
  .risk-label {
    display: block;
    font-size: 13px;
    margin-bottom: 2px;
  }
  
  .risk-count {
    display: block;
    font-size: 19px;
    font-weight: 700;
    color: #fff;
  }
  
  &.major .risk-label { color: #f44336; }
  &.larger .risk-label { color: #ff9800; }
  &.general .risk-label { color: #ffc107; }
  &.minor .risk-label { color: #4caf50; }
}

.risk-bar-track {
  display: flex;
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  background: rgba(255,255,255,0.05);
}

.risk-bar-segment {
  height: 100%;
  transition: width 0.3s;
  
  &.major { background: #f44336; }
  &.larger { background: #ff9800; }
  &.general { background: #ffc107; }
  &.minor { background: #4caf50; }
}

// 重大案卷列表
.disease-case-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.case-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.case-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  
  .case-diamond {
    color: #00e5ff;
    font-size: 17px;
  }
  
  .case-title-text {
    font-size: 17px;
    font-weight: 700;
    color: #fff;
  }
}

.case-filters {
  display: flex;
  align-items: center;
  gap: 6px;
  
  .case-filter-tab {
    font-size: 13px;
    padding: 3px 10px;
    border-radius: 3px;
    color: rgba(255,255,255,0.6);
    cursor: pointer;
    border: 1px solid rgba(255,255,255,0.15);
    background: transparent;
    transition: all 0.2s;
    
    &.active {
      color: #fff;
      background: rgba(0,180,255,0.3);
      border-color: rgba(0,180,255,0.5);
    }
  }
  
  .case-province-select {
    font-size: 13px;
    padding: 3px 8px;
    border-radius: 3px;
    background: rgba(0,180,255,0.2);
    color: #fff;
    border: 1px solid rgba(0,180,255,0.4);
    outline: none;
    
    option {
      background: #0a1929;
      color: #fff;
    }
  }
}

.case-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.case-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 10px;
  background: rgba(0,30,60,0.6);
  border: 1px solid rgba(0,180,255,0.2);
  border-radius: 6px;
  
  .hazard-right {
    flex-shrink: 0;
    width: 130px;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
    margin-left: 10px;
  }
  
  .hazard-photo {
    height: 90px;
    border-radius: 4px;
    overflow: hidden;
    border: 1px solid rgba(0,180,255,0.3);
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }
}

.case-thumb {
  width: 80px;
  height: 60px;
  flex-shrink: 0;
  border-radius: 4px;
  overflow: hidden;
  background: rgba(0,0,0,0.3);
  
  .thumb-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    background: linear-gradient(135deg, rgba(0,60,120,0.5), rgba(0,30,60,0.8));
  }
}

.case-info {
  flex: 1;
  min-width: 0;
  
  .case-info-row {
    font-size: 13px;
    line-height: 1.6;
    color: rgba(255,255,255,0.7);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    
    .info-label {
      color: rgba(255,255,255,0.4);
    }
  }
}

.status-pending {
  color: #ff9800;
}

.case-action {
  flex-shrink: 0;
  align-self: center;
  
  .detail-btn {
    padding: 4px 16px;
    font-size: 15px;
    color: #fff;
    background: linear-gradient(90deg, #1565c0, #0d47a1);
    border: 1px solid rgba(33,150,243,0.5);
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      background: linear-gradient(90deg, #1976d2, #1565c0);
    }
  }
}

.case-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px solid rgba(255,255,255,0.08);
  
  .pagination-info {
    font-size: 13px;
    color: rgba(255,255,255,0.4);
  }
  
  .pagination-btns {
    display: flex;
    gap: 4px;
    
    .page-btn {
      width: 24px;
      height: 24px;
      font-size: 15px;
      color: rgba(255,255,255,0.6);
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 3px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      
      &.active {
        color: #fff;
        background: rgba(0,180,255,0.3);
        border-color: rgba(0,180,255,0.5);
      }
    }
  }
}

.cockpit-body {
  flex: 1; display: grid; grid-template-columns: 520px 1fr 440px;
  gap: 8px; padding: 8px; min-height: 0; overflow: hidden;
}
.panel { display: flex; flex-direction: column; gap: 8px; min-height: 0; overflow: hidden; }
.panel-left { display: flex; flex-direction: column; gap: 8px; min-height: 0; overflow: hidden; }
.panel-right { display: flex; flex-direction: column; gap: 8px; min-height: 0; overflow: hidden; }
/* 设施情况页右侧三等分布局 */
.panel-right:has(.facility-list-card) {
  display: grid;
  grid-template-rows: 1fr 1fr 1fr;
}

.dark-card {
  background: linear-gradient(180deg, rgba(13,31,60,0.95), rgba(10,22,40,0.98));
  border: 1px solid rgba(100,160,255,0.12); border-radius: 8px; padding: 10px;
}
.stat-card-compact {
  flex: 1; min-height: 0; overflow: auto;
}
.facility-card {
  cursor: pointer;
  transition: all 0.3s ease;
  &:hover {
    border-color: rgba(91,143,249,0.5);
    box-shadow: 0 0 15px rgba(91,143,249,0.2);
  }
  &.card-active {
    border-color: #5b8ff9;
    box-shadow: 0 0 20px rgba(91,143,249,0.4);
    background: linear-gradient(180deg, rgba(91,143,249,0.1), rgba(10,22,40,0.98));
  }
}
.card-title {
  font-size: 20px; font-weight: 600; color: rgba(255,255,255,0.9);
  margin-bottom: 6px; padding-left: 10px; border-left: 3px solid #5b8ff9;
}
.card-title-row {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;
  .card-title { margin-bottom: 0; }
}

.card-title-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.risk-hint-bar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 4px;
}

.risk-hint-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  font-size: 13px;
  color: #f6bd16;
  border: 1px solid rgba(246, 189, 22, 0.4);
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.2s;
  &:hover {
    background: rgba(246, 189, 22, 0.12);
    border-color: #f6bd16;
    color: #f6bd16;
  }
}

.risk-hint-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 11px;
  height: 11px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: #f6bd16;
  border-radius: 50%;
}

/* 导航栏中的风险提示按钮 */
.cockpit-tabs .risk-hint-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  margin-left: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, rgba(246, 189, 22, 0.9), rgba(255, 152, 0, 0.9));
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(246, 189, 22, 0.4), 0 0 15px rgba(246, 189, 22, 0.3);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(246, 189, 22, 0.6), 0 0 20px rgba(246, 189, 22, 0.5);
    background: linear-gradient(135deg, rgba(255, 152, 0, 0.95), rgba(246, 189, 22, 0.95));
  }
  
  .risk-hint-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 14px;
    height: 14px;
    font-size: 12px;
    font-weight: 700;
    color: #ff6b00;
    background: #fff;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(255, 107, 0, 0.6);
  }
}

/* 道路统计 */
.road-stats { margin-bottom: 12px; }
.road-stats.compact { margin-bottom: 8px; }
.stat-grid { display: flex; gap: 14px; margin-bottom: 10px; }
.stat-grid.stat-grid-centered {
  justify-content: center;
}
.stat-grid.stat-grid-left .stat-block {
  text-align: left;
}
.stat-grid .stat-grid-left-block {
  text-align: left;
}
.pie-chart-container {
  width: 100%;
  margin-top: 4px;
}
.stat-block { flex: 1; }
.stat-block.sub { margin-top: 4px; }

/* 设施概况竖向排列 */
.stat-grid-vertical {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-grid-vertical .stat-block {
  width: 100%;
}

/* 大字体指标项（安全评估、设施检测） */
.stat-item-large {
  margin-bottom: 8px;
}

.stat-item-large:last-child {
  margin-bottom: 0;
}

.stat-value-large {
  font-size: 36px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  &.blue { color: #5b8ff9; }
  &.cyan { color: #6dc8ec; }
  &.orange { color: #f6a816; }
  &.green { color: #5ad8a6; }
  &.yellow { color: #f6bd16; }
  &.red { color: #e86452; }
  .stat-unit {
    font-size: 15px;
    font-weight: 400;
    color: rgba(255,255,255,0.45);
  }
}

/* 安全评估和设施检测中的行布局 */
.stat-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.stat-row .stat-label {
  font-size: 15px;
  color: rgba(255,255,255,0.55);
  margin-bottom: 0;
}

.stat-row .stat-value {
  font-size: 28px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.stat-row .stat-value .stat-unit {
  font-size: 15px;
  font-weight: 400;
  color: rgba(255,255,255,0.45);
}
.stat-label { font-size: 15px; color: rgba(255,255,255,0.55); margin-bottom: 4px; }
.stat-value {
  font-size: 36px; font-weight: 700; font-variant-numeric: tabular-nums;
  &.blue { color: #5b8ff9; }
  &.cyan { color: #6dc8ec; }
  &.orange { color: #f6a816; font-size: 34px; }
  &.green { color: #5ad8a6; }
  &.yellow { color: #f6bd16; }
  &.red { color: #e86452; }
  &.purple { color: #b37feb; }
  &.pink { color: #ff85c0; }
  .stat-unit { font-size: 15px; font-weight: 400; color: rgba(255,255,255,0.45); }
}

/* 总体态势 - 隐患排查页签 */
.trend-hazard-tabs {
  display: flex; gap: 8px; margin-bottom: 8px;
  .hazard-tab {
    padding: 3px 12px; font-size: 15px; border-radius: 4px; cursor: pointer;
    color: rgba(255,255,255,0.6); background: rgba(255,255,255,0.06);
    transition: all 0.2s;
    &.active { color: #fff; background: #5b8ff9; }
    &:hover:not(.active) { color: rgba(255,255,255,0.85); background: rgba(255,255,255,0.1); }
  }
}

/* 风险提醒按钮 */
.risk-alert-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 24px; height: 24px; border-radius: 4px; cursor: pointer;
  color: #f6bd16; background: rgba(246,189,22,0.12);
  transition: all 0.2s;
  &:hover { background: rgba(246,189,22,0.25); color: #ffd666; }
}

/* 风险隐患弹窗内容样式 */
.risk-section {
  margin-bottom: 16px;
  .risk-section-title {
    font-size: 17px; font-weight: 600; color: rgba(255,255,255,0.9);
    margin-bottom: 10px; padding-bottom: 6px;
    border-bottom: 1px solid rgba(91,143,249,0.15);
  }
}
.risk-grid {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;
}
.risk-item {
  display: flex; flex-direction: column; gap: 4px;
  padding: 8px 10px; background: rgba(255,255,255,0.03); border-radius: 4px;
}
.risk-label { font-size: 15px; color: rgba(255,255,255,0.55); }
.risk-val { font-size: 19px; font-weight: 600; color: rgba(255,255,255,0.85); font-variant-numeric: tabular-nums;
  &.blue { color: #5b8ff9; }
  &.green { color: #5ad8a6; }
  &.orange { color: #f6a816; }
  &.red { color: #e86452; }
}

.road-detail { display: flex; gap: 12px; align-items: center; }
.road-detail.compact { gap: 8px; }
.chart-small { width: 100px; height: 100px; flex-shrink: 0; }
.chart-medium { width: 120px; height: 120px; margin: 0 auto; }

.road-categories {
  flex: 1; display: flex; flex-direction: column; gap: 6px;
  .cat-item { display: flex; align-items: center; gap: 6px; font-size: 15px; }
  .cat-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .cat-name { color: rgba(255,255,255,0.6); flex: 1; }
  .cat-val { color: rgba(255,255,255,0.85); font-weight: 500; font-variant-numeric: tabular-nums; font-size: 13px; }
}

/* 监测模块 */
.monitor-module-card { overflow: hidden; }
.monitor-ring-row { display: flex; gap: 16px; }
.ring-group { flex: 1; display: flex; flex-direction: column; align-items: center; }
.ring-title { font-size: 15px; color: rgba(255,255,255,0.6); margin-bottom: 4px; }
.ring-chart-lg { width: 100px; height: 80px; }
.ring-group-labels { display: flex; gap: 14px; margin-top: 6px; }
.ring-stat { display: flex; flex-direction: column; align-items: center; }
.rs-val { font-size: 19px; font-weight: 700; font-variant-numeric: tabular-nums;
  &.blue { color: #5b8ff9; } &.green { color: #5ad8a6; } &.orange { color: #e8965a; }
}
.rs-lbl { font-size: 12px; color: rgba(255,255,255,0.45); margin-top: 2px; }

.device-sub-area { margin-top: 14px; height: 130px; position: relative; }
.device-sub-chart { width: 100%; height: 100%; }
.monitor-detail-footer {
  display: flex; justify-content: flex-end; margin-top: 8px;
  .monitor-detail-btn {
    font-size: 15px; color: #5b8ff9; cursor: pointer;
    &:hover { color: #7ba7ff; text-decoration: underline; }
  }
}
.drill-down-header {
  display: flex; align-items: center; gap: 8px; margin-bottom: 6px;
  .drill-back-btn { font-size: 13px; color: #5b8ff9; cursor: pointer; }
  .drill-down-title { font-size: 15px; color: rgba(255,255,255,0.7); }
}

/* 地图区 */
.map-card { 
  flex: 1; display: flex; flex-direction: column; min-height: 0;
  position: relative;
}
.map-title {
  font-size: 22px;
  font-weight: bold;
  color: #fff;
  text-align: center;
  margin-bottom: 8px;
}
.map-toolbar { display: flex; justify-content: flex-end; align-items: center; gap: 8px; margin-bottom: 8px; position: relative; z-index: 10; }
.view-toggle-btn {
  padding: 6px 12px;
  background: rgba(91,143,249,0.15);
  border: 1px solid rgba(91,143,249,0.4);
  border-radius: 4px;
  color: #5b8ff9;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 17px;
  transition: all 0.3s ease;
  white-space: nowrap;
  &:hover {
    background: rgba(91,143,249,0.3);
    border-color: rgba(91,143,249,0.6);
    color: #fff;
  }
  .toggle-label {
    font-size: 17px;
  }
}
.project-list-view {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  .list-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
.list-card {
  flex: 1;
  overflow-y: auto;
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(91, 143, 249, 0.3);
    border-radius: 3px;
  }
}
.list-header {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(91, 143, 249, 0.2);
}
.list-title {
  font-size: 19px;
  font-weight: bold;
  color: #fff;
  margin: 0 0 12px 0;
  text-shadow: 0 0 10px rgba(91, 143, 249, 0.5);
}
.list-stats {
  display: flex;
  gap: 16px;
  .stat-item {
    font-size: 17px;
    color: rgba(255, 255, 255, 0.7);
    strong {
      color: #5b8ff9;
      font-size: 18px;
      margin-right: 4px;
    }
  }
}
.list-table-wrapper {
  max-height: calc(100% - 120px);
  overflow-y: auto;
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(91, 143, 249, 0.3);
    border-radius: 3px;
  }
}
.project-table {
  width: 100%;
  border-collapse: collapse;
  
  thead {
    tr {
      background: linear-gradient(180deg, rgba(64,158,255,0.15) 0%, rgba(10,22,40,0.9) 100%);
    }
    
    th {
      padding: 12px 16px;
      text-align: left;
      color: rgba(255, 255, 255, 0.95);
      font-size: 17px;
      font-weight: bold;
      border-bottom: 2px solid rgba(64,158,255,0.3);
      text-shadow: 0 0 8px rgba(64,158,255,0.3);
    }
  }
  
  tbody {
    tr {
      background: transparent;
      transition: all 0.3s ease;
      cursor: pointer;
      
      &:hover {
        background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, rgba(64,158,255,0.05) 100%);
        box-shadow: inset 0 0 15px rgba(64,158,255,0.1);
      }
    }
    
    td {
      padding: 12px 16px;
      color: rgba(255, 255, 255, 0.9);
      font-size: 17px;
      border-bottom: 1px solid rgba(64,158,255,0.15);
    }
  }
}
.status-badge {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 15px;
  font-weight: 500;
  display: inline-block;
  
  &.status-early {
    background: rgba(255, 193, 7, 0.2);
    color: #ffc107;
    border: 1px solid rgba(255, 193, 7, 0.4);
  }
  
  &.status-started {
    background: rgba(76, 175, 80, 0.2);
    color: #4caf50;
    border: 1px solid rgba(76, 175, 80, 0.4);
  }
  
  &.status-completed {
    background: rgba(33, 150, 243, 0.2);
    color: #2196f3;
    border: 1px solid rgba(33, 150, 243, 0.4);
  }
}
.list-container {
  display: flex;
  gap: 16px;
  width: 100%;
  height: 100%;
}
.list-panel {
  flex: 1;
  background: rgba(20, 40, 80, 0.6);
  border-radius: 8px;
  padding: 16px;
  overflow-y: auto;
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(91, 143, 249, 0.3);
    border-radius: 3px;
  }
}
.list-header {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(91, 143, 249, 0.2);
}
.list-title {
  font-size: 19px;
  font-weight: bold;
  color: #fff;
  margin: 0 0 12px 0;
  text-shadow: 0 0 10px rgba(91, 143, 249, 0.5);
}
.list-stats {
  display: flex;
  gap: 16px;
  .stat-item {
    font-size: 17px;
    color: rgba(255, 255, 255, 0.8);
    strong {
      color: #5b8ff9;
      font-size: 18px;
      margin-right: 4px;
    }
  }
}
.list-table-wrapper {
  overflow-x: auto;
  &::-webkit-scrollbar {
    height: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(91, 143, 249, 0.3);
    border-radius: 3px;
  }
}
.project-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 17px;
  thead {
    th {
      background: rgba(91, 143, 249, 0.15);
      color: #5b8ff9;
      padding: 10px 8px;
      text-align: left;
      font-weight: 600;
      border-bottom: 2px solid rgba(91, 143, 249, 0.3);
      white-space: nowrap;
    }
  }
  tbody {
    tr {
      cursor: pointer;
      transition: background 0.2s ease;
      &:hover {
        background: rgba(91, 143, 249, 0.1);
      }
      td {
        padding: 10px 8px;
        color: rgba(255, 255, 255, 0.9);
        border-bottom: 1px solid rgba(91, 143, 249, 0.1);
      }
    }
  }
}
.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 15px;
  font-weight: 500;
  &.status-early {
    background: rgba(255, 193, 7, 0.2);
    color: #ffc107;
    border: 1px solid rgba(255, 193, 7, 0.3);
  }
  &.status-started {
    background: rgba(76, 175, 80, 0.2);
    color: #4caf50;
    border: 1px solid rgba(76, 175, 80, 0.3);
  }
  &.status-completed {
    background: rgba(33, 150, 243, 0.2);
    color: #2196f3;
    border: 1px solid rgba(33, 150, 243, 0.3);
  }
}
.map-title-bar {
  text-align: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(100,160,255,0.2);
  margin-bottom: 8px;
  .map-title-text {
    font-size: 19px;
    font-weight: bold;
    color: #fff;
    text-shadow: 0 0 10px rgba(91,143,249,0.8);
  }
}
.monitor-map-toolbar { display: flex; justify-content: flex-end; align-items: center; gap: 8px; margin-bottom: 8px; position: relative; }
.map-btn {
  padding: 4px 14px; border-radius: 4px; font-size: 15px; cursor: pointer;
  color: rgba(255,255,255,0.5); background: rgba(255,255,255,0.04);
  &.active { background: rgba(91,143,249,0.2); color: #5b8ff9; border: 1px solid rgba(91,143,249,0.3); }
}
.map-selector {
  padding: 4px 14px; background: rgba(91,143,249,0.15);
  border: 1px solid rgba(91,143,249,0.3); border-radius: 4px; font-size: 15px; color: #5b8ff9; cursor: pointer;
  position: relative; display: flex; align-items: center; gap: 6px;
  .selector-arrow { font-size: 12px; transition: transform 0.2s; &.open { transform: rotate(180deg); } }
  .city-dropdown {
    position: absolute; top: 100%; right: 0; margin-top: 4px;
    min-width: 120px; padding: 4px 0;
    background: rgba(13,31,60,0.98); border: 1px solid rgba(91,143,249,0.3); border-radius: 6px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.4); z-index: 100;
    max-height: 320px; overflow-y: auto;
    .dropdown-item {
      padding: 6px 14px; font-size: 15px; color: rgba(255,255,255,0.7); cursor: pointer; white-space: nowrap;
      &:hover { background: rgba(91,143,249,0.15); color: #5b8ff9; }
      &.active { color: #5b8ff9; font-weight: 500; }
    }
    &::-webkit-scrollbar { width: 4px; }
    &::-webkit-scrollbar-track { background: transparent; }
    &::-webkit-scrollbar-thumb { background: rgba(91,143,249,0.4); border-radius: 2px; }
  }
}
.map-area {
  flex: 1; display: flex; align-items: center; justify-content: center;
  background: radial-gradient(ellipse at center, rgba(26,58,92,0.4), transparent 70%);
  border-radius: 6px; min-height: 300px; position: relative; overflow: hidden;
}
.map-card > .road-mode-toggle-below {
  margin-top: auto;
}

/* 总览页面 - 地图下方预警列表 */
.summary-alert-list {
  flex-shrink: 0;
  height: 200px;
  display: flex;
  flex-direction: column;
  margin-top: 8px;
  background: rgba(13,31,60,0.6);
  border: 1px solid rgba(100,160,255,0.15);
  border-radius: 6px;
  overflow: hidden;
}
.summary-alert-tabs {
  display: flex;
  gap: 4px;
  padding: 6px 10px 0;
  flex-shrink: 0;
}
.summary-alert-tab {
  padding: 4px 16px;
  font-size: 17px;
  color: rgba(255,255,255,0.6);
  cursor: pointer;
  border-radius: 4px 4px 0 0;
  border: 1px solid transparent;
  border-bottom: none;
  transition: all 0.3s ease;
  &:hover {
    color: rgba(255,255,255,0.85);
  }
  &.active {
    color: #5b8ff9;
    background: rgba(91,143,249,0.12);
    border-color: rgba(91,143,249,0.3);
  }
}
.summary-alert-table-wrap {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}
.summary-alert-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  table-layout: fixed;
  thead {
    position: sticky;
    top: 0;
    z-index: 2;
    tr {
      th {
        background: rgba(20,40,70,0.95);
        color: rgba(255,255,255,0.85);
        font-weight: 500;
        padding: 6px 4px;
        text-align: left;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        border-bottom: 1px solid rgba(100,160,255,0.2);
      }
    }
  }
  tbody {
    tr {
      &:nth-child(odd) {
        background: rgba(13,31,60,0.3);
      }
      &:nth-child(even) {
        background: rgba(13,31,60,0.15);
      }
      &:hover {
        background: rgba(91,143,249,0.12);
      }
      td {
        padding: 5px 4px;
        color: rgba(255,255,255,0.75);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        border-bottom: 1px solid rgba(100,160,255,0.06);
      }
      td.report-content-cell {
        white-space: normal;
        word-break: break-all;
        max-width: 220px;
        min-width: 140px;
      }
    }
  }
  &.inspection-table {
    th, td {
      white-space: normal;
      word-break: break-all;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    th:nth-child(1), td:nth-child(1) { width: 12%; }
    th:nth-child(2), td:nth-child(2) { width: 8%; }
    th:nth-child(3), td:nth-child(3) { width: 16%; }
    th:nth-child(4), td:nth-child(4) { width: 7%; }
    th:nth-child(5), td:nth-child(5) { width: 22%; }
    th:nth-child(6), td:nth-child(6) { width: 12%; }
    th:nth-child(7), td:nth-child(7) { width: 8%; }
    th:nth-child(8), td:nth-child(8) { width: 7%; }
    th:nth-child(9), td:nth-child(9) { width: 8%; }
  }
  /* 结构安全报警表格列宽 */
  &.structure-table {
    th:nth-child(1), td:nth-child(1) { width: 8%; }   /* 市区县 */
    th:nth-child(2), td:nth-child(2) { width: 9%; }   /* 设施名称 */
    th:nth-child(3), td:nth-child(3) { width: 10%; }  /* 设备名称 */
    th:nth-child(4), td:nth-child(4) { width: 6%; }   /* 监测项 */
    th:nth-child(5), td:nth-child(5) { width: 7%; }   /* 测点编号 */
    th:nth-child(6), td:nth-child(6) { width: 9%; }   /* 报警内容 */
    th:nth-child(7), td:nth-child(7) { width: 10%; }  /* 点位名称 */
    th:nth-child(8), td:nth-child(8) { width: 10%; }  /* 报警开始时间 */
    th:nth-child(9), td:nth-child(9) { width: 10%; }  /* 报警结束时间 */
    th:nth-child(10), td:nth-child(10) { width: 6%; } /* 报警值 */
    th:nth-child(11), td:nth-child(11) { width: 6%; } /* 报警等级 */
    th:nth-child(12), td:nth-child(12) { width: 6%; } /* 处置状态 */
    th:nth-child(13), td:nth-child(13) { width: 8%; } /* 处置内容 */
    th:nth-child(14), td:nth-child(14) { width: 10%; }/* 处置完成时间 */
    th:nth-child(15), td:nth-child(15) { width: 5%; } /* 处置人 */
    th:nth-child(16), td:nth-child(16) { width: 5%; } /* 操作 */
  }
  /* 称重报警表格列宽 */
  &.weigh-table {
    th:nth-child(1), td:nth-child(1) { width: 9%; }   /* 市区县 */
    th:nth-child(2), td:nth-child(2) { width: 8%; }   /* 车牌号 */
    th:nth-child(3), td:nth-child(3) { width: 9%; }   /* 线路站点 */
    th:nth-child(4), td:nth-child(4) { width: 11%; }  /* 过车时间 */
    th:nth-child(5), td:nth-child(5) { width: 7%; }   /* 总重 */
    th:nth-child(6), td:nth-child(6) { width: 7%; }   /* 超重量 */
    th:nth-child(7), td:nth-child(7) { width: 7%; }   /* 超重率 */
    th:nth-child(8), td:nth-child(8) { width: 8%; }   /* 速度 */
    th:nth-child(9), td:nth-child(9) { width: 5%; }   /* 状态 */
    th:nth-child(10), td:nth-child(10) { width: 6%; } /* 处置状态 */
    th:nth-child(11), td:nth-child(11) { width: 9%; } /* 处置内容 */
    th:nth-child(12), td:nth-child(12) { width: 11%; }/* 处置完成时间 */
    th:nth-child(13), td:nth-child(13) { width: 5%; } /* 处置人 */
    th:nth-child(14), td:nth-child(14) { width: 5%; } /* 操作 */
  }
  /* 防撞报警表格列宽 */
  &.collision-table {
    th:nth-child(1), td:nth-child(1) { width: 10%; }  /* 归属地区 */
    th:nth-child(2), td:nth-child(2) { width: 10%; }  /* 设施名称 */
    th:nth-child(3), td:nth-child(3) { width: 8%; }   /* 船号 */
    th:nth-child(4), td:nth-child(4) { width: 9%; }   /* 船舶名称 */
    th:nth-child(5), td:nth-child(5) { width: 11%; }  /* 通航时间 */
    th:nth-child(6), td:nth-child(6) { width: 10%; }  /* 触发位置 */
    th:nth-child(7), td:nth-child(7) { width: 6%; }   /* 状态 */
    th:nth-child(8), td:nth-child(8) { width: 7%; }   /* 处置状态 */
    th:nth-child(9), td:nth-child(9) { width: 10%; }  /* 处置内容 */
    th:nth-child(10), td:nth-child(10) { width: 11%; }/* 处置完成时间 */
    th:nth-child(11), td:nth-child(11) { width: 5%; } /* 处置人 */
    th:nth-child(12), td:nth-child(12) { width: 5%; } /* 操作 */
  }
}
.view-btn {
  color: #5b8ff9 !important;
  font-size: 13px !important;
  padding: 0 4px !important;
  &:hover {
    color: #7baaf7 !important;
  }
}
.alert-level-tag {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 13px;
  white-space: nowrap;
  &.level-1 {
    color: #ff4d4f;
    background: rgba(255,77,79,0.15);
    border: 1px solid rgba(255,77,79,0.3);
  }
  &.level-2 {
    color: #faad14;
    background: rgba(250,173,20,0.15);
    border: 1px solid rgba(250,173,20,0.3);
  }
  &.level-3 {
    color: #52c41a;
    background: rgba(82,196,26,0.15);
    border: 1px solid rgba(82,196,26,0.3);
  }
}
.status-tag {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 13px;
  white-space: nowrap;
  &.status-done {
    color: #52c41a;
    background: rgba(82,196,26,0.15);
    border: 1px solid rgba(82,196,26,0.3);
  }
  &.status-undone {
    color: #ff4d4f;
    background: rgba(255,77,79,0.15);
    border: 1px solid rgba(255,77,79,0.3);
  }
}
.amap-container,
.static-map-container {
  position: absolute; 
  top: 40px; bottom: 0; left: 0; right: 0;
  z-index: 0; border-radius: 6px;
}
.static-map-container {
  .static-map-bg {
    width: 85%; height: 85%; object-fit: contain; opacity: 0.8;
    margin: auto;
    display: block;
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
  }
  .city-mileage-overlay {
    position: absolute; inset: 0; pointer-events: none;
    .city-mileage-item {
      position: absolute; display: flex; flex-direction: column; align-items: center;
      transform: translate(-50%, -50%);
      cursor: pointer;
      pointer-events: auto;
      &:hover {
        .mileage-box {
          box-shadow: 0 0 25px rgba(91,143,249,0.8);
          transform: scale(1.05);
        }
      }
      .mileage-box {
        background: linear-gradient(180deg, rgba(91,143,249,0.9), rgba(91,143,249,0.7));
        border: 2px solid rgba(91,143,249,1); border-radius: 4px;
        padding: 6px 12px; margin-bottom: 4px; box-shadow: 0 0 15px rgba(91,143,249,0.5);
        transition: all 0.3s ease;
        .mileage-value {
          font-size: 22px; font-weight: bold; color: #fff;
          .mileage-unit { font-size: 15px; margin-left: 2px; }
        }
      }
      .city-label {
        font-size: 15px; color: #8ab4f8; text-shadow: 0 1px 3px rgba(0,0,0,0.8);
        background: rgba(10,22,40,0.8); padding: 2px 8px; border-radius: 3px;
      }
    }
  }
}

// 总体态势页面静态地图样式
.trend-static-map {
  .static-map-bg {
    width: 90%; height: 90%; object-fit: contain; opacity: 0.7;
    margin: auto;
    display: block;
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
  }
}

// 设施检测柱状图样式
.static-map-with-bars {
  .city-bars-overlay {
    position: absolute; inset: 0; pointer-events: none;
    .city-bar-item {
      position: absolute; display: flex; flex-direction: column; align-items: center;
      transform: translate(-50%, -50%);
      cursor: pointer;
      pointer-events: auto;
      &:hover {
        .bar-chart-wrapper {
          box-shadow: 0 0 20px rgba(91,143,249,0.6);
          transform: scale(1.05);
        }
      }
      .bar-chart-wrapper {
        background: rgba(10,22,40,0.7);
        border: 1px solid rgba(100,160,255,0.3);
        border-radius: 4px;
        padding: 8px 6px;
        transition: all 0.3s ease;
        .bar-group {
          display: flex;
          gap: 4px;
          align-items: flex-end;
          height: 100px;
          .bar {
            width: 20px;
            min-height: 2px;
            border-radius: 2px 2px 0 0;
            position: relative;
            display: flex;
            align-items: flex-start;
            justify-content: center;
            transition: all 0.3s ease;
            &.bar-should-check {
              background: linear-gradient(180deg, #5b8ff9, #3a6fd8);
              box-shadow: 0 0 8px rgba(91,143,249,0.5);
            }
            &.bar-checked {
              background: linear-gradient(180deg, #5ad8a6, #3cb890);
              box-shadow: 0 0 8px rgba(90,216,166,0.5);
            }
            &.bar-major-hazard {
              background: linear-gradient(180deg, #ff4d4f, #cf1322);
              box-shadow: 0 0 8px rgba(255,77,79,0.5);
            }
            &.bar-hazard {
              background: linear-gradient(180deg, #ffd700, #faad14);
              box-shadow: 0 0 8px rgba(255,215,0,0.5);
            }
            &.bar-assess-evaluated {
              background: linear-gradient(180deg, #5ad8a6, #3cb890);
              box-shadow: 0 0 8px rgba(90,216,166,0.5);
            }
            &.bar-assess-total {
              background: linear-gradient(180deg, #5b8ff9, #3a6fd8);
              box-shadow: 0 0 8px rgba(91,143,249,0.5);
            }
            &.bar-project-total {
              background: linear-gradient(180deg, #5b8ff9, #3a6fd8);
              box-shadow: 0 0 8px rgba(91,143,249,0.5);
            }
            &.bar-project-ongoing {
              background: linear-gradient(180deg, #5ad8a6, #3cb890);
              box-shadow: 0 0 8px rgba(90,216,166,0.5);
            }
            .bar-value {
              font-size: 12px;
              color: #fff;
              font-weight: bold;
              margin-top: 2px;
              text-shadow: 0 1px 2px rgba(0,0,0,0.8);
            }
          }
        }
      }
      .city-name-label {
        font-size: 15px;
        color: #8ab4f8;
        text-shadow: 0 1px 3px rgba(0,0,0,0.8);
        background: rgba(10,22,40,0.8);
        padding: 2px 8px;
        border-radius: 3px;
        margin-top: 4px;
      }
    }
  }
  
  // 图例
  .bar-legend {
    position: absolute;
    bottom: 10px;
    left: 10px;
    display: flex;
    gap: 20px;
    background: rgba(10,22,40,0.85);
    border: 1px solid rgba(100,160,255,0.3);
    border-radius: 4px;
    padding: 8px 12px;
    z-index: 10;
    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      .legend-color {
        width: 16px;
        height: 12px;
        border-radius: 2px;
        &.legend-should {
          background: linear-gradient(180deg, #5b8ff9, #3a6fd8);
          box-shadow: 0 0 6px rgba(91,143,249,0.5);
        }
        &.legend-checked {
          background: linear-gradient(180deg, #5ad8a6, #3cb890);
          box-shadow: 0 0 6px rgba(90,216,166,0.5);
        }
        &.legend-major-hazard {
          background: linear-gradient(180deg, #ff4d4f, #cf1322);
          box-shadow: 0 0 6px rgba(255,77,79,0.5);
        }
        &.legend-hazard {
          background: linear-gradient(180deg, #ffd700, #faad14);
          box-shadow: 0 0 6px rgba(255,215,0,0.5);
        }
        &.legend-assess-evaluated {
          background: linear-gradient(180deg, #5ad8a6, #3cb890);
          box-shadow: 0 0 6px rgba(90,216,166,0.5);
        }
        &.legend-assess-total {
          background: linear-gradient(180deg, #5b8ff9, #3a6fd8);
          box-shadow: 0 0 6px rgba(91,143,249,0.5);
        }
        &.legend-project-total {
          background: linear-gradient(180deg, #5b8ff9, #3a6fd8);
          box-shadow: 0 0 6px rgba(91,143,249,0.5);
        }
        &.legend-project-ongoing {
          background: linear-gradient(180deg, #5ad8a6, #3cb890);
          box-shadow: 0 0 6px rgba(90,216,166,0.5);
        }
      }
      .legend-text {
        font-size: 15px;
        color: rgba(255,255,255,0.9);
      }
    }
  }
  
  // 悬浮提示框
  .inspection-tooltip {
    position: absolute;
    min-width: 240px;
    background: linear-gradient(135deg, rgba(10,30,60,0.95), rgba(5,20,40,0.95));
    border: 2px solid rgba(0,180,255,0.6);
    border-radius: 8px;
    box-shadow: 0 0 30px rgba(0,180,255,0.4), inset 0 0 20px rgba(0,180,255,0.1);
    z-index: 100;
    pointer-events: auto;
    overflow: hidden;
    
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, transparent, rgba(0,180,255,0.8), transparent);
    }
    
    .tooltip-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      background: linear-gradient(90deg, rgba(0,180,255,0.15), transparent);
      border-bottom: 1px solid rgba(0,180,255,0.3);
      
      .tooltip-city {
        font-size: 19px;
        font-weight: bold;
        color: #fff;
        text-shadow: 0 0 10px rgba(0,180,255,0.8);
      }
      
      .tooltip-close {
        background: none;
        border: none;
        color: rgba(255,255,255,0.7);
        font-size: 24px;
        cursor: pointer;
        padding: 0;
        width: 24px;
        height: 24px;
        line-height: 1;
        transition: all 0.2s;
        &:hover {
          color: #fff;
          transform: scale(1.2);
        }
      }
    }
    
    .tooltip-content {
      padding: 16px;
      
      .tooltip-item {
        margin-bottom: 16px;
        &:last-child {
          margin-bottom: 0;
        }
        
        .tooltip-label {
          font-size: 17px;
          color: rgba(255,255,255,0.8);
          margin-bottom: 8px;
        }
        
        .tooltip-value {
          font-size: 32px;
          font-weight: bold;
          font-family: 'DIN', 'Arial', sans-serif;
          letter-spacing: 2px;
          
          &.should-check {
            color: #5b8ff9;
            text-shadow: 0 0 15px rgba(91,143,249,0.8);
            background: linear-gradient(180deg, rgba(91,143,249,0.2), transparent);
            padding: 8px 12px;
            border-left: 3px solid #5b8ff9;
            border-radius: 0 4px 4px 0;
          }
          
          &.checked {
            color: #5ad8a6;
            text-shadow: 0 0 15px rgba(90,216,166,0.8);
            background: linear-gradient(180deg, rgba(90,216,166,0.2), transparent);
            padding: 8px 12px;
            border-left: 3px solid #5ad8a6;
            border-radius: 0 4px 4px 0;
          }
          
          &.major-hazard {
            color: #ff4d4f;
            text-shadow: 0 0 15px rgba(255,77,79,0.8);
            background: linear-gradient(180deg, rgba(255,77,79,0.2), transparent);
            padding: 8px 12px;
            border-left: 3px solid #ff4d4f;
            border-radius: 0 4px 4px 0;
          }
          
          &.hazard {
            color: #ffd700;
            text-shadow: 0 0 15px rgba(255,215,0,0.8);
            background: linear-gradient(180deg, rgba(255,215,0,0.2), transparent);
            padding: 8px 12px;
            border-left: 3px solid #ffd700;
            border-radius: 0 4px 4px 0;
          }
        }
      }
    }
  }
  
  // 日常巡检悬浮提示框（卡片式布局）
  .patrol-tooltip {
    position: absolute;
    min-width: 280px;
    background: rgba(10, 22, 40, 0.95);
    border: 2px solid rgba(0, 180, 255, 0.6);
    border-radius: 8px;
    box-shadow: 0 0 30px rgba(0, 180, 255, 0.4), inset 0 0 20px rgba(0, 180, 255, 0.1);
    z-index: 100;
    pointer-events: auto;
    padding: 16px;
    
    .tooltip-close-btn {
      position: absolute;
      top: 8px;
      right: 8px;
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.7);
      font-size: 24px;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
      line-height: 1;
      transition: all 0.2s;
      &:hover {
        color: #fff;
        transform: scale(1.2);
      }
    }
    
    .tooltip-item-box {
      background: rgba(0, 20, 40, 0.6);
      border: 1px solid rgba(100, 160, 255, 0.3);
      border-radius: 6px;
      padding: 12px;
      margin-bottom: 12px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .item-label {
        font-size: 17px;
        color: rgba(255, 255, 255, 0.85);
        margin-bottom: 8px;
      }
      
      .item-value {
        font-size: 36px;
        font-weight: bold;
        font-family: 'DIN', 'Arial', sans-serif;
        color: #fff;
        letter-spacing: 2px;
        margin-bottom: 8px;
        text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
      }
      
      .item-bar {
        height: 4px;
        border-radius: 2px;
        
        &.major-hazard-bar {
          background: linear-gradient(90deg, #ff4d4f, #cf1322);
          box-shadow: 0 0 8px rgba(255, 77, 79, 0.6);
        }
        
        &.hazard-bar {
          background: linear-gradient(90deg, #ffd700, #faad14);
          box-shadow: 0 0 8px rgba(255, 215, 0, 0.6);
        }
      }
    }
  }
  
  // 安全评估悬浮提示框（卡片式布局）
  .assess-tooltip {
    position: absolute;
    min-width: 280px;
    background: rgba(10, 22, 40, 0.95);
    border: 2px solid rgba(0, 180, 255, 0.6);
    border-radius: 8px;
    box-shadow: 0 0 30px rgba(0, 180, 255, 0.4), inset 0 0 20px rgba(0, 180, 255, 0.1);
    z-index: 100;
    pointer-events: auto;
    padding: 16px;
    
    .tooltip-close-btn {
      position: absolute;
      top: 8px;
      right: 8px;
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.7);
      font-size: 24px;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
      line-height: 1;
      transition: all 0.2s;
      &:hover {
        color: #fff;
        transform: scale(1.2);
      }
    }
    
    .tooltip-item-box {
      background: rgba(0, 20, 40, 0.6);
      border: 1px solid rgba(100, 160, 255, 0.3);
      border-radius: 6px;
      padding: 12px;
      margin-bottom: 12px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .item-label {
        font-size: 17px;
        color: rgba(255, 255, 255, 0.85);
        margin-bottom: 8px;
      }
      
      .item-value {
        font-size: 36px;
        font-weight: bold;
        font-family: 'DIN', 'Arial', sans-serif;
        color: #fff;
        letter-spacing: 2px;
        margin-bottom: 8px;
        text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
      }
      
      .item-bar {
        height: 4px;
        border-radius: 2px;
        
        &.evaluated-bar {
          background: linear-gradient(90deg, #5ad8a6, #3cb890);
          box-shadow: 0 0 8px rgba(90, 216, 166, 0.6);
        }
        
        &.total-bar {
          background: linear-gradient(90deg, #5b8ff9, #3a6fd8);
          box-shadow: 0 0 8px rgba(91, 143, 249, 0.6);
        }
      }
    }
  }
  
  // 项目管理悬浮提示框（卡片式布局）
  .project-tooltip {
    position: absolute;
    min-width: 280px;
    background: rgba(10, 22, 40, 0.95);
    border: 2px solid rgba(0, 180, 255, 0.6);
    border-radius: 8px;
    box-shadow: 0 0 30px rgba(0, 180, 255, 0.4), inset 0 0 20px rgba(0, 180, 255, 0.1);
    z-index: 100;
    pointer-events: auto;
    padding: 16px;
    
    .tooltip-close-btn {
      position: absolute;
      top: 8px;
      right: 8px;
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.7);
      font-size: 24px;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
      line-height: 1;
      transition: all 0.2s;
      &:hover {
        color: #fff;
        transform: scale(1.2);
      }
    }
    
    .tooltip-item-box {
      background: rgba(0, 20, 40, 0.6);
      border: 1px solid rgba(100, 160, 255, 0.3);
      border-radius: 6px;
      padding: 12px;
      margin-bottom: 12px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .item-label {
        font-size: 17px;
        color: rgba(255, 255, 255, 0.85);
        margin-bottom: 8px;
      }
      
      .item-value {
        font-size: 36px;
        font-weight: bold;
        font-family: 'DIN', 'Arial', sans-serif;
        color: #fff;
        letter-spacing: 2px;
        margin-bottom: 8px;
        text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
      }
      
      .item-bar {
        height: 4px;
        border-radius: 2px;
        
        &.total-bar {
          background: linear-gradient(90deg, #5b8ff9, #3a6fd8);
          box-shadow: 0 0 8px rgba(91, 143, 249, 0.6);
        }
        
        &.ongoing-bar {
          background: linear-gradient(90deg, #5ad8a6, #3cb890);
          box-shadow: 0 0 8px rgba(90, 216, 166, 0.6);
        }
      }
    }
  }
}

// 检测等级分布列表样式
.inspection-level-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 4px;
  
  .level-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2px 0;
    border-bottom: 1px solid rgba(100,160,255,0.08);
    
    &:last-child {
      border-bottom: none;
    }
    
    .level-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      margin-right: 5px;
      flex-shrink: 0;
    }
    
    .level-name {
      flex: 1;
      font-size: 13px;
      color: rgba(255,255,255,0.85);
    }
    
    .level-value {
      font-size: 15px;
      font-weight: bold;
      color: #fff;
      text-align: right;
      
      .level-unit {
        font-size: 12px;
        color: rgba(255,255,255,0.6);
        margin-left: 2px;
        font-weight: normal;
      }
    }
  }
}
.map-type-toggle {
  display: flex; background: rgba(10,22,40,0.85); border: 1px solid rgba(100,160,255,0.2);
  border-radius: 4px; overflow: hidden; cursor: pointer;
  span {
    padding: 3px 10px; font-size: 13px; color: rgba(255,255,255,0.5);
    transition: all 0.2s;
    &:hover { color: rgba(255,255,255,0.8); }
    &.active { background: rgba(91,143,249,0.25); color: #5b8ff9; }
  }
}
.road-mode-toggle-below {
  display: flex; justify-content: center; gap: 0; margin-top: 8px;
  background: rgba(10,22,40,0.85); border: 1px solid rgba(100,160,255,0.2);
  border-radius: 4px; overflow: hidden; align-self: center; width: fit-content;
  position: relative; z-index: 1;
  .mode-btn {
    padding: 4px 14px; font-size: 13px; color: rgba(255,255,255,0.5);
    transition: all 0.2s; cursor: pointer;
    &:hover { color: rgba(255,255,255,0.8); }
    &.active { background: rgba(91,143,249,0.25); color: #5b8ff9; }
  }
}
/* 类型圆环图卡片条 */
.ring-card-strip {
  display: flex; gap: 20px; margin-top: 8px; flex-shrink: 0; padding: 0; width: 100%;
  .ring-card-group-half {
    flex: 1; min-width: 0;
    display: flex; flex-direction: column; gap: 12px;
    background: linear-gradient(180deg, rgba(13,31,60,0.6), rgba(10,22,40,0.7));
    border: 1px solid rgba(100,160,255,0.1); border-radius: 8px;
    padding: 12px 20px 16px;
  }
  .ring-card-tabs-small {
    display: flex; gap: 10px; justify-content: center;
  }
  .ring-card-tab-small {
    padding: 5px 16px; font-size: 12px; color: rgba(255,255,255,0.6);
    background: rgba(100,160,255,0.05); border: 1px solid rgba(100,160,255,0.15);
    border-radius: 4px; cursor: pointer; transition: all 0.3s ease;
    white-space: nowrap;
    &:hover { color: rgba(255,255,255,0.9); background: rgba(100,160,255,0.1); }
    &.active {
      color: #fff; background: linear-gradient(135deg, rgba(91,143,249,0.3), rgba(109,200,236,0.3));
      border-color: rgba(100,160,255,0.4); font-weight: 600;
    }
  }
  .ring-card-group-title {
    font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.7);
    text-align: center; padding-bottom: 4px;
    border-bottom: 1px solid rgba(100,160,255,0.1);
  }
  .ring-card-group-items {
    display: flex; gap: 20px; justify-content: space-between;
  }
  .ring-card-item {
    flex: 1; min-width: 0;
    display: flex; flex-direction: column; align-items: center; gap: 8px;
    transition: all 0.3s ease;
    &:hover { transform: translateY(-2px); }
  }
  .ring-card-spacer {
    width: 20px; flex-shrink: 0;
  }
  .ring-card-ring { position: relative; width: 60px; height: 60px; }
  .ring-card-percent {
    position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
    font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.9); white-space: nowrap;
  }
  .ring-card-name { font-size: 12px; color: rgba(255,255,255,0.6); margin-top: 4px; }
  .ring-card-value {
    font-size: 14px; font-weight: 600; color: rgba(255,255,255,0.9);
    font-variant-numeric: tabular-nums;
  }
}
.city-mileage-marker {
  display: flex; flex-direction: column; align-items: center; gap: 4px; pointer-events: none;
  .mileage-dot { width: 12px; height: 12px; border-radius: 50%; }
  .mileage-label {
    background: rgba(10,22,40,0.9); border: 1px solid rgba(100,160,255,0.3);
    border-radius: 4px; padding: 4px 8px; text-align: center;
    .city-name { font-size: 13px; color: #8ab4f8; margin-bottom: 2px; }
    .mileage-value { font-size: 17px; color: #fff; font-weight: 500; }
    .mileage-unit { font-size: 12px; color: rgba(255,255,255,0.6); margin-left: 2px; }
  }
}
.monitor-map-toggle {
  position: absolute; top: 8px; right: 8px; z-index: 10;
}

.layer-btns .layer-btn {
  padding: 3px 10px; border-radius: 4px; font-size: 13px; cursor: pointer;
  color: rgba(255,255,255,0.5); background: rgba(255,255,255,0.06);
  border: 1px solid rgba(100,160,255,0.15); transition: all 0.2s;
  &:hover { color: rgba(255,255,255,0.8); }
  &.active { background: rgba(91,143,249,0.25); color: #5b8ff9; border-color: rgba(91,143,249,0.4); }
}
.map-svg { width: 100%; max-width: 560px; height: auto; position: relative; z-index: 2; }

.map-legend {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  pointer-events: none;
  background: transparent; border: none;
  z-index: 10;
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
  font-size: 15px; color: rgba(255,255,255,0.7);
}
.tunnel-method-filter {
  display: flex; align-items: center; gap: 8px; margin-left: 16px;
  .filter-label {
    font-size: 15px; color: rgba(255,255,255,0.7); white-space: nowrap;
  }
  .method-checkbox {
    display: flex; align-items: center; gap: 4px; cursor: pointer; user-select: none;
    input[type="checkbox"] {
      width: 14px; height: 14px; cursor: pointer;
      accent-color: #5b8ff9;
    }
    span {
      font-size: 15px; color: rgba(255,255,255,0.7);
    }
  }
}
.legend-control-panel {
  display: flex; flex-direction: row; align-items: flex-start; gap: 10px;
}
.layer-btns {
  display: flex; flex-direction: column; gap: 6px;
}
.map-layer-tabs {
  position: absolute; left: 50%; transform: translateX(-50%);
  display: flex; gap: 4px;
  background: rgba(13,31,60,0.85); border: 1px solid rgba(100,160,255,0.25); border-radius: 6px;
  padding: 4px 6px;
  .layer-tab {
    padding: 4px 16px; border-radius: 4px; font-size: 17px; cursor: pointer;
    color: rgba(255,255,255,0.55); background: transparent; transition: all 0.2s;
    &:hover { color: rgba(255,255,255,0.85); }
    &.active { background: rgba(91,143,249,0.3); color: #5b8ff9; font-weight: 500; }
  }
}
.sub-layer-btns {
  display: flex; flex-direction: column; gap: 6px;
  .radio-item {
    display: flex; align-items: center; gap: 4px; font-size: 13px;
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

/* 任务清单 */
.task-list-v2 { display: flex; flex-direction: column; gap: 10px; }
.task-card {
  background: rgba(255,255,255,0.02); border-radius: 8px; padding: 10px 12px;
  border: 1px solid rgba(100,160,255,0.06);
}
.task-card-title {
  font-size: 15px; font-weight: 600; color: rgba(255,255,255,0.75);
  margin-bottom: 8px; padding-left: 8px; border-left: 2px solid #5b8ff9;
}
.task-card-row { display: flex; align-items: center; gap: 8px; }
.task-mini-stats { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.tms-item { display: flex; align-items: baseline; gap: 4px; }
.tms-val { font-size: 19px; font-weight: 700; font-variant-numeric: tabular-nums;
  &.blue { color: #5b8ff9; } &.green { color: #5ad8a6; }
}
.tms-lbl { font-size: 12px; color: rgba(255,255,255,0.45); }
.task-ring-wrap { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
.task-ring-title { font-size: 12px; color: rgba(255,255,255,0.5); margin-bottom: 1px; }
.task-ring { width: 80px; height: 64px; }
.task-bar-chart { width: 100%; height: 72px; margin-top: 6px; }

/* 风险清单 */
.risk-card {
  display: flex; flex-direction: column; overflow: hidden; flex: 1;
}
.risk-type-tabs {
  display: flex; gap: 4px;
  .risk-type-tab {
    font-size: 13px; padding: 2px 8px; border-radius: 3px; cursor: pointer;
    color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.12);
    transition: all 0.2s;
    &:hover { color: rgba(255,255,255,0.8); }
    &.active { background: rgba(91,143,249,0.25); color: #5b8ff9; border-color: rgba(91,143,249,0.4); }
  }
}
.risk-section { margin-bottom: 6px; text-align: center; }
.risk-legend {
  display: flex; gap: 8px; margin-top: 4px; justify-content: center;
  .legend-item { display: flex; align-items: center; gap: 4px; font-size: 13px; color: rgba(255,255,255,0.6); }
  .legend-dot { width: 8px; height: 8px; border-radius: 50%; }
}
.risk-metrics { display: flex; gap: 6px;
  .risk-item { flex: 1; text-align: center; background: rgba(255,255,255,0.03); border-radius: 6px; padding: 6px 4px; }
  .risk-num { font-size: 30px; font-weight: 700; margin-bottom: 2px;
    &.orange { color: #f6a816; } &.green { color: #5ad8a6; } &.cyan { color: #6dc8ec; }
  }
  .risk-label { font-size: 13px; color: rgba(255,255,255,0.5); }
}
.risk-placeholder { padding: 8px 0; }
.risk-alert-list {
  margin-top: 6px; flex: 1; min-height: 0; display: flex; flex-direction: column;
  .risk-alert-header {
    display: flex; align-items: center; padding: 4px 6px; font-size: 13px; gap: 4px;
    color: rgba(255,255,255,0.5); background: rgba(91,143,249,0.08);
    border-radius: 4px 4px 0 0; flex-shrink: 0;
  }
  .risk-alert-body {
    flex: 1; overflow-y: auto; min-height: 0;
    &::-webkit-scrollbar { width: 3px; }
    &::-webkit-scrollbar-thumb { background: rgba(91,143,249,0.3); border-radius: 2px; }
  }
  .risk-alert-row {
    display: flex; align-items: center; padding: 4px 6px; font-size: 13px; gap: 4px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    &:hover { background: rgba(91,143,249,0.06); }
  }
  .ra-col-area { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ra-col-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ra-col-point { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ra-col-item { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ra-col-project { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ra-col-entity { flex: 1.5; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ra-col-content { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ra-col-level { flex: 1; }
  .ra-col-grade { flex: 1; }
  .ra-col-rectype { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ra-col-status { flex: 1; }
}
.alert-tag-1 { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(148,95,185,0.2); color: #945fb9; }
.alert-tag-2 { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(91,143,249,0.2); color: #5b8ff9; }
.alert-tag-3 { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(232,100,82,0.2); color: #e86452; }
.hidden-tag-1 { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(91,143,249,0.2); color: #5b8ff9; }
.hidden-tag-2 { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(246,189,22,0.2); color: #f6bd16; }
.hidden-tag-3 { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(232,100,82,0.2); color: #e86452; }
.grade-tag-A { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(90,216,166,0.2); color: #5ad8a6; }
.grade-tag-B { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(91,143,249,0.2); color: #5b8ff9; }
.grade-tag-C { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(246,189,22,0.2); color: #f6bd16; }
.grade-tag-D { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(232,100,82,0.2); color: #e86452; }
.grade-tag-E { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(148,95,185,0.2); color: #945fb9; }
.status-done { font-size: 12px; color: #5ad8a6; }
.status-undone { font-size: 12px; color: #e86452; }
.risk-detail-btn-wrap {
  margin-top: auto; text-align: right; flex-shrink: 0;
}
.risk-detail-btn {
  font-size: 15px; color: #5b8ff9; cursor: pointer; padding: 4px 10px;
  border: 1px solid rgba(91,143,249,0.3); border-radius: 4px;
  transition: all 0.2s;
  &:hover { background: rgba(91,143,249,0.15); color: #7da8fb; }
}
.grade-tag-不合格 { font-size: 12px; padding: 1px 4px; border-radius: 2px; background: rgba(232,100,82,0.2); color: #e86452; }
</style>

<style lang="scss">
.map-info-popup {
  background: rgba(13, 31, 60, 0.96); border: 1px solid rgba(91, 143, 249, 0.4);
  border-radius: 6px; padding: 10px 14px; min-width: 200px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
  .popup-row {
    display: flex; align-items: baseline; gap: 6px; padding: 3px 0;
    font-size: 15px;
  }
  .popup-label { color: rgba(255, 255, 255, 0.55); white-space: nowrap; &::after { content: '：'; } }
  .popup-value { color: #fff; font-weight: 500;
    &.grade { font-weight: 700; }
  }
  .popup-monitor-btn {
    font-size: 15px; color: #5b8ff9; cursor: pointer;
    padding: 3px 10px; border: 1px solid rgba(91,143,249,0.3); border-radius: 3px;
    &:hover { background: rgba(91,143,249,0.15); color: #7da8fb; }
  }
}

.facility-list-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 8px 10px 4px;
  .card-title { font-size: 20px; font-weight: 700; color: #e0e8f0; margin-bottom: 2px; }
}

/* 设施情况页内联筛选栏 */
.facility-filter-bar {
  display: flex;
  gap: 6px;
  padding: 4px 0 6px;
  flex-shrink: 0;
}
.facility-filter-select {
  flex-shrink: 0;
  min-width: 70px;
  max-width: 100px;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(100,160,255,0.2);
  border-radius: 4px;
  color: rgba(255,255,255,0.85);
  height: 26px;
  padding: 0 6px;
  font-size: 13px;
  outline: none;
  cursor: pointer;
  transition: all 0.3s;
  &:hover, &:focus { border-color: #5b8ff9; background: rgba(255,255,255,0.12); }
  option { background: #0d1f3c; color: #fff; }
}
.facility-filter-input {
  flex: 1;
  min-width: 0;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(100,160,255,0.2);
  border-radius: 4px;
  color: rgba(255,255,255,0.85);
  height: 26px;
  padding: 0 8px;
  font-size: 13px;
  outline: none;
  transition: all 0.3s;
  &::placeholder { color: rgba(255,255,255,0.35); }
  &:hover, &:focus { border-color: #5b8ff9; background: rgba(255,255,255,0.12); }
}

.facility-section-title {
  font-size: 17px;
  font-weight: 700;
  color: #e0e8f0;
  padding: 4px 0 2px;
  letter-spacing: 1px;
}

/* 设施情况页右侧统计年鉴 */
.yearbook-card {
  flex-shrink: 0;
  .yearbook-indicators {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 4px 0;
  }
  .yearbook-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px 8px;
    border-radius: 4px;
    background: rgba(255,255,255,0.04);
    cursor: pointer;
    transition: all 0.3s ease;
    &:hover {
      background: rgba(91, 143, 249, 0.15);
      border-color: rgba(91, 143, 249, 0.4);
    }
    &.active {
      background: rgba(91, 143, 249, 0.25);
      border: 1px solid rgba(91, 143, 249, 0.6);
      .yearbook-label {
        color: #fff;
      }
      .yearbook-value {
        color: #ffd666;
      }
    }
  }
  .yearbook-label {
    font-size: 18px;
    color: rgba(255,255,255,0.6);
    white-space: nowrap;
  }
  .yearbook-value {
    font-size: 20px;
    font-weight: 600;
    color: #5b8ff9;
    white-space: nowrap;
  }
  .yearbook-unit {
    font-size: 14px;
    font-weight: 400;
    color: rgba(255,255,255,0.45);
    margin-left: 2px;
  }
}

/* 设施情况页右侧地市综合排名 */
.city-rank-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  .card-title-row {
    flex-shrink: 0;
  }
  .city-rank-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 10px;
    flex-shrink: 0;
    .rank-tab {
      padding: 3px 10px;
      font-size: 13px;
      color: #8ab4f8;
      background: rgba(26, 58, 92, 0.3);
      border: 1px solid rgba(91, 143, 249, 0.3);
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      white-space: nowrap;
      &:hover {
        background: rgba(91, 143, 249, 0.2);
        border-color: rgba(91, 143, 249, 0.6);
      }
      &.active {
        background: rgba(91, 143, 249, 0.3);
        border-color: #5b8ff9;
        color: #fff;
      }
    }
  }
  .city-rank-chart {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    &::-webkit-scrollbar {
      width: 0 !important;
      display: none !important;
    }
    scrollbar-width: none;
    -ms-overflow-style: none;
    .rank-bar-item {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
      .rank-index {
        width: 20px;
        font-size: 14px;
        font-weight: bold;
        color: #8ab4f8;
        text-align: center;
        margin-right: 6px;
        flex-shrink: 0;
        &.top3 {
          color: #ffd666;
        }
      }
      .city-name {
        width: 66px;
        font-size: 14px;
        color: #a0b4d0;
        text-align: right;
        padding-right: 8px;
        flex-shrink: 0;
      }
      .bar-container {
        flex: 1;
        height: 16px;
        background: rgba(26, 58, 92, 0.3);
        border-radius: 3px;
        overflow: hidden;
        margin: 0 8px;
        .bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #5ad8a6 0%, #5b8ff9 100%);
          border-radius: 3px;
          transition: width 0.3s ease;
        }
      }
      .bar-value {
        width: 90px;
        font-size: 14px;
        font-weight: bold;
        color: #fff;
        text-align: right;
        flex-shrink: 0;
      }
    }
  }
}

/* 设施情况页统计年鉴内嵌地市排名图表区域 */
.city-rank-chart-section {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(91, 143, 249, 0.2);
  .chart-title {
    font-size: 14px;
    font-weight: 600;
    color: #8ab4f8;
    margin-bottom: 10px;
    padding-left: 4px;
  }
  .city-rank-chart {
    max-height: 280px;
    overflow-y: auto;
    &::-webkit-scrollbar {
      width: 0 !important;
      display: none !important;
    }
    scrollbar-width: none;
    -ms-overflow-style: none;
    .rank-bar-item {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
      .rank-index {
        width: 20px;
        font-size: 14px;
        font-weight: bold;
        color: #8ab4f8;
        text-align: center;
        margin-right: 6px;
        flex-shrink: 0;
        &.top3 {
          color: #ffd666;
        }
      }
      .city-name {
        width: 66px;
        font-size: 14px;
        color: #a0b4d0;
        text-align: right;
        padding-right: 8px;
        flex-shrink: 0;
      }
      .bar-container {
        flex: 1;
        height: 16px;
        background: rgba(26, 58, 92, 0.3);
        border-radius: 3px;
        overflow: hidden;
        margin: 0 8px;
        .bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #5ad8a6 0%, #5b8ff9 100%);
          border-radius: 3px;
          transition: width 0.3s ease;
        }
      }
      .bar-value {
        width: 90px;
        font-size: 14px;
        font-weight: bold;
        color: #fff;
        text-align: right;
        flex-shrink: 0;
      }
    }
  }
}

/* 行业情况页左侧上半部分容器：主管单位 + 公安交警 */
.industry-top-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: none;
  height: 50%;
  min-height: 0;
  .stat-card-compact {
    flex: 1;
    min-height: 0;
  }
}

// 行业情况模块卡片样式（支持点击高亮）
.industry-module-card {
  cursor: pointer;
  transition: all 0.3s ease;
  &:hover {
    border-color: rgba(91, 143, 249, 0.3);
  }
}

.stat-block.indicator-active {
  background: rgba(91, 143, 249, 0.15);
  border-radius: 4px;
  box-shadow: 0 0 8px rgba(91, 143, 249, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
}

.enterprise-overview-card {
  flex: 1;
  overflow-y: auto;
  padding: 10px 12px;
  .card-title { font-size: 20px; font-weight: 700; color: #e0e8f0; margin-bottom: 6px; }
  .enterprise-stats {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .enterprise-item {
    background: rgba(30, 60, 110, 0.3);
    border-radius: 6px;
    padding: 10px 12px;
    border: 1px solid rgba(100, 160, 255, 0.1);
    cursor: pointer;
    transition: all 0.3s ease;
    &:hover {
      background: rgba(30, 60, 110, 0.5);
      border-color: rgba(100, 160, 255, 0.25);
    }
  }
  .enterprise-active {
    border-color: #5b8ff9;
    box-shadow: 0 0 12px rgba(91, 143, 249, 0.35);
    background: linear-gradient(180deg, rgba(91, 143, 249, 0.12), rgba(10, 22, 40, 0.98));
  }
  .enterprise-label {
    font-size: 17px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.9);
    margin-bottom: 8px;
  }
  .enterprise-row {
    display: flex;
    gap: 16px;
  }
  .enterprise-stat {
    flex: 1;
    text-align: center;
  }
  .enterprise-num {
    font-size: 36px;
    font-weight: 700;
    line-height: 1.2;
    &.blue { color: #5b8ff9; }
    &.cyan { color: #6dc8ec; }
  }
  .enterprise-desc {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.55);
    margin-top: 2px;
  }
}

.facility-list-scroll {
  overflow-y: auto; flex: 1;
  &::-webkit-scrollbar { width: 3px; }
  &::-webkit-scrollbar-thumb { background: rgba(100,160,255,0.3); border-radius: 3px; }
}
.facility-table {
  width: 100%; border-collapse: collapse; font-size: 12px;
  th { background: rgba(30,60,100,0.5); color: rgba(255,255,255,0.7); padding: 5px 3px; text-align: center; font-weight: 600; position: sticky; top: 0; z-index: 1; white-space: nowrap; }
  td { padding: 7px 3px; text-align: center; color: rgba(255,255,255,0.85); border-bottom: 1px solid rgba(100,160,255,0.08); white-space: nowrap; }
  tbody tr:hover { background: rgba(91,143,249,0.1); }
  tbody tr.row-selected { background: rgba(91,143,249,0.25) !important; }
}
.grade-tag-A { color: #5ad8a6; font-weight: 600; }
.grade-tag-B { color: #5b8ff9; font-weight: 600; }
.grade-tag-C { color: #f6bd16; font-weight: 600; }
.grade-tag-D { color: #e86452; font-weight: 600; }
.grade-tag-E { color: #945fb9; font-weight: 600; }
.overdue-yes { color: #e86452; font-weight: 600; }
.overdue-no { color: #5ad8a6; }
.op-link { color: #5b8ff9; cursor: pointer; text-decoration: underline; }

.facility-modal {
  .ant-modal-content {
    background: linear-gradient(180deg, #0d1f3c, #0a1628);
    border: 1px solid rgba(100,160,255,0.15); border-radius: 10px;
  }
  .ant-modal-header {
    background: transparent; border-bottom: 1px solid rgba(100,160,255,0.1);
    .ant-modal-title { color: rgba(255,255,255,0.9); font-size: 19px; font-weight: 600; }
  }
  .ant-modal-close { color: rgba(255,255,255,0.4); &:hover { color: rgba(255,255,255,0.8); } }
  .ant-modal-body { padding: 16px 20px; }

  .facility-tabs {
    .ant-tabs-nav::before { border-bottom-color: rgba(100,160,255,0.1); }
    .ant-tabs-tab {
      color: rgba(255,255,255,0.5); padding: 8px 20px;
      &:hover { color: rgba(255,255,255,0.8); }
      &.ant-tabs-tab-active .ant-tabs-tab-btn { color: #5b8ff9; font-weight: 500; }
    }
    .ant-tabs-ink-bar { background: #5b8ff9; }
  }

  .ant-table {
    background: transparent; color: rgba(255,255,255,0.75);
    .ant-table-header {
      background: transparent; border-radius: 0;
    }
    &.ant-table-bordered .ant-table-thead > tr > th,
    &.ant-table-bordered .ant-table-tbody > tr > td {
      border-right: 1px solid rgba(100,160,255,0.2) !important;
    }
    &.ant-table-bordered .ant-table-thead > tr > th,
    &.ant-table-bordered .ant-table-tbody > tr > td,
    &.ant-table-bordered .ant-table-thead > tr > th[colspan] {
      border-bottom: 1px solid rgba(100,160,255,0.2) !important;
    }
    &.ant-table-bordered .ant-table-cell-fix-left-last::after {
      border-right: 1px solid rgba(100,160,255,0.2) !important;
    }
    &.ant-table-bordered > .ant-table-container {
      border: 1px solid rgba(100,160,255,0.2) !important;
      border-right: 0 !important;
      border-bottom: 0 !important;
    }
    &.ant-table-bordered > .ant-table-container > .ant-table-content > table,
    &.ant-table-bordered > .ant-table-container > .ant-table-header > table {
      border-top: 0;
    }
    .ant-table-thead > tr > th {
      background: rgba(91,143,249,0.1) !important;
      color: rgba(255,255,255,0.8);
      font-size: 15px; font-weight: 500; padding: 8px 10px;
      &::before { display: none; }
    }
    .ant-table-thead > tr > th[colspan] {
      background: rgba(91,143,249,0.15) !important; text-align: center;
    }
    .ant-table-tbody > tr > td {
      background: transparent !important; color: rgba(255,255,255,0.7);
      font-size: 15px; padding: 7px 10px;
    }
    .ant-table-tbody > tr:hover > td {
      background: rgba(91,143,249,0.08) !important;
    }
    .ant-table-placeholder { background: transparent; }
    .ant-empty-description { color: rgba(255,255,255,0.35); }
    /* 滚动条深色主题 */
    .ant-table-body, .ant-table-content {
      scrollbar-width: thin;
      scrollbar-color: rgba(91,143,249,0.5) rgba(255,255,255,0.04);
      &::-webkit-scrollbar { width: 8px; height: 8px; }
      &::-webkit-scrollbar-track { background: rgba(255,255,255,0.04); border-radius: 4px; }
      &::-webkit-scrollbar-thumb { background: rgba(91,143,249,0.5); border-radius: 4px; &:hover { background: rgba(91,143,249,0.7); } }
      &::-webkit-scrollbar-corner { background: rgba(255,255,255,0.04); }
    }
  }

  .ant-table-cell-fix-left {
    background: rgba(13,31,60,0.98) !important;
  }
  .ant-table-tbody > tr:hover .ant-table-cell-fix-left {
    background: rgba(20,40,70,0.98) !important;
  }
}

// 在线监测页面样式
.monitor-body {
  grid-template-columns: 440px 1fr 460px !important;
}
.monitor-left { display: flex; flex-direction: column; gap: 8px; }
.monitor-center { display: flex; flex-direction: column; gap: 8px; }
.monitor-right { display: flex; flex-direction: column; gap: 8px; overflow-y: auto; }

.monitor-device-card { flex: 0 1 auto; display: flex; flex-direction: column; overflow: hidden; }
.device-list {
  flex: 1; overflow-y: auto; margin-top: 8px;
  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-thumb { background: rgba(91,143,249,0.4); border-radius: 3px; }
}
.device-footer {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 0 2px; border-top: 1px solid rgba(100,160,255,0.1); margin-top: 8px;
  font-size: 15px; color: rgba(255,255,255,0.5);
  b { color: #5b8ff9; }
}

.dark-table {
  width: 100%; border-collapse: collapse; font-size: 15px;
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

.status-tag {
  display: inline-block; padding: 1px 8px; border-radius: 3px; font-size: 13px;
  &.normal { background: rgba(90,216,166,0.15); color: #5ad8a6; }
  &.abnormal { background: rgba(232,100,82,0.15); color: #e86452; }
}
.online-tag {
  display: inline-block; padding: 1px 8px; border-radius: 3px; font-size: 13px;
  &.online { background: rgba(90,216,166,0.15); color: #5ad8a6; }
  &.offline { background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.45); }
}
.weight-cell { color: #f6a816; font-weight: 600; }

.monitor-map-card { flex: 1; min-height: 200px; display: flex; flex-direction: column; position: relative; }
.bridge-monitor-stats {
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
    .bridge-stat-label { font-size: 15px; color: rgba(255,255,255,0.65); margin-bottom: 4px; }
    .bridge-stat-value { font-size: 30px; font-weight: 600; line-height: 1.2;
      &.blue { color: #5b8ff9; }
      &.cyan { color: #5ad8a6; }
      &.green { color: #5ad8a6; }
    }
    .bridge-stat-unit { font-size: 15px; font-weight: 400; opacity: 0.7; }
  }
  .bridge-stats-footer {
    text-align: right; margin-top: 8px;
    .bridge-detail-btn {
      font-size: 15px; color: #5b8ff9; cursor: pointer;
      &:hover { color: #7ba7ff; text-decoration: underline; }
    }
  }
}
.map-placeholder { flex: 1; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
.monitor-svg { width: 100%; height: 100%; position: relative; z-index: 2; }

.alarm-stats-card { flex: 1; min-height: 0; overflow: hidden; }
.alarm-cards {
  display: flex; gap: 12px; margin: 8px 0;
}
.alarm-card {
  flex: 1; padding: 10px; border-radius: 6px;
  background: rgba(91,143,249,0.06); border: 1px solid rgba(100,160,255,0.1);
  text-align: center;
}
.alarm-label { font-size: 13px; color: rgba(255,255,255,0.5); margin-bottom: 4px; }
.alarm-value {
  font-size: 36px; font-weight: 700; font-variant-numeric: tabular-nums;
  &.blue { color: #5b8ff9; }
  &.cyan { color: #6dc8ec; }
  &.green { color: #5ad8a6; }
}
.alarm-chart-legend {
  display: flex; gap: 16px; font-size: 13px; color: rgba(255,255,255,0.5); margin-bottom: 6px;
  .legend-dot {
    display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; vertical-align: middle;
    &.red { background: #e86452; }
    &.blue { background: #5b8ff9; }
    &.orange { background: #f6a816; }
    &.green { background: #5ad8a6; }
  }
}
.alarm-trend-chart { height: 140px; }
.alarm-footer {
  display: flex; justify-content: flex-end; margin-top: 6px;
  .link-btn { font-size: 15px; }
}

.overlimit-card { flex-shrink: 0; }
.time-chart-card { flex-shrink: 0; }
.time-flow-chart { height: 130px; }
.max-overlimit-card { flex-shrink: 0; }

.card-sub-title { font-size: 15px; color: rgba(255,255,255,0.5); margin: 6px 0 4px; }
.map-filter-bar {
  position: absolute; top: 12px; left: 12px; z-index: 10;
  .map-city-select {
    background: rgba(13,31,60,0.9); border: 1px solid rgba(100,160,255,0.3); border-radius: 4px;
    color: rgba(255,255,255,0.8); padding: 4px 10px; font-size: 17px; outline: none;
    cursor: pointer; min-width: 100px;
    option { background: #0d1f3c; color: #fff; }
    &:focus { border-color: #5b8ff9; }
  }
}
.map-layer-panel {
  display: none; /* replaced by horizontal tabs */
}
.link-btn { font-size: 15px; color: #5b8ff9; cursor: pointer; text-decoration: none; &:hover { text-decoration: underline; } }

.modal-filter-bar {
  :deep(.ant-form-item) {
    margin-bottom: 8px;
  }
  :deep(.ant-form-item-label > label) {
    color: #fff !important;
  }
  :deep(.ant-input), :deep(.ant-select-selector), :deep(.ant-cascader-picker) {
    background: rgba(255,255,255,0.08) !important;
    border-color: rgba(100,160,255,0.2) !important;
    color: rgba(255,255,255,0.75) !important;
    height: 30px !important;
    .ant-input::placeholder { color: rgba(255,255,255,0.35) !important; }
    .ant-select-selection-placeholder { color: rgba(255,255,255,0.35) !important; }
    .ant-select-selection-item { color: rgba(255,255,255,0.75) !important; }
  }
  :deep(.ant-input:hover), :deep(.ant-select-selector:hover), :deep(.ant-cascader-picker:hover) {
    border-color: #5b8ff9 !important;
  }
  :deep(.ant-btn) {
    background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.75);
    border-color: rgba(100,160,255,0.2); height: 30px;
    &:hover { background: rgba(255,255,255,0.12); border-color: #5b8ff9; }
    &.ant-btn-primary { background: #5b8ff9; border-color: #5b8ff9; color: #fff;
      &:hover { background: #4a7de8; border-color: #4a7de8; }
    }
  }
}

.device-detail-modal, .alarm-detail-modal, .risk-detail-modal, .road-device-detail-modal, .bridge-device-detail-modal, .tunnel-device-detail-modal, .alarm-drilldown-modal, .facility-modal {
  .ant-modal-content {
    background: linear-gradient(180deg, #0d1f3c, #0a1628);
    border: 1px solid rgba(100,160,255,0.15); border-radius: 10px;
  }
  .ant-modal-header {
    background: transparent; border-bottom: 1px solid rgba(100,160,255,0.1);
    .ant-modal-title { color: rgba(255,255,255,0.9); font-size: 19px; font-weight: 600; }
  }
  .ant-modal-close { color: rgba(255,255,255,0.4); &:hover { color: rgba(255,255,255,0.8); } }
  .ant-modal-body { padding: 16px 20px; }
  
  // 筛选项美化排列
  .modal-filter-bar {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px 16px;
    margin-bottom: 12px;
    
    .filter-item {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .filter-label {
        color: #fff;
        font-size: 17px;
        white-space: nowrap;
        flex-shrink: 0;
      }
      
      .filter-select,
      .filter-input {
        flex: 1;
        min-width: 0;
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(100,160,255,0.2);
        border-radius: 4px;
        color: #fff;
        height: 30px;
        padding: 0 10px;
        font-size: 17px;
        outline: none;
        transition: all 0.3s;
        
        &::placeholder {
          color: rgba(255,255,255,0.35);
        }
        
        &:hover,
        &:focus {
          border-color: #5b8ff9;
          background: rgba(255,255,255,0.12);
        }
        
        option {
          background: #0d1f3c;
          color: #fff;
        }
      }
    }
  }
  
  // 表单标签白色
  :deep(.ant-form-item-label > label) {
    color: #fff !important;
  }
  
  // 设备列表筛选区横向排列样式
  &.device-detail-modal {
    .device-filter-bar {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 12px;
      
      .filter-item {
        display: flex;
        align-items: center;
        gap: 8px;
        
        .filter-label {
          color: rgba(255,255,255,0.85);
          font-size: 17px;
          white-space: nowrap;
        }
        
        .filter-select,
        .filter-input {
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(100,160,255,0.2);
          border-radius: 4px;
          color: rgba(255,255,255,0.75);
          height: 30px;
          padding: 0 12px;
          font-size: 17px;
          outline: none;
          transition: all 0.3s;
          
          &::placeholder {
            color: rgba(255,255,255,0.35);
          }
          
          &:hover,
          &:focus {
            border-color: #5b8ff9;
            background: rgba(255,255,255,0.12);
          }
          
          option {
            background: #0d1f3c;
            color: rgba(255,255,255,0.75);
          }
        }
        
        .filter-select {
          min-width: 140px;
        }
        
        .filter-input {
          min-width: 160px;
        }
      }
    }
  }
  
  :deep(.ant-select-dropdown), :deep(.ant-cascader-menus) {
    background: #0d1f3c !important;
    border-color: rgba(100,160,255,0.2) !important;
    .ant-select-item, .ant-cascader-menu-item {
      color: rgba(255,255,255,0.75) !important;
      &:hover { background: rgba(91,143,249,0.12) !important; }
      &.ant-select-item-active, &.ant-cascader-menu-item-active { background: rgba(91,143,249,0.15) !important; }
      &.ant-select-item-selected, &.ant-cascader-menu-item-selected { color: #5b8ff9 !important; }
    }
  }
  .ant-cascader {
    .ant-select-selector {
      background: rgba(255,255,255,0.08) !important;
      border-color: rgba(100,160,255,0.2) !important;
      color: rgba(255,255,255,0.75) !important;
      height: 30px !important;
      .ant-select-selection-placeholder { color: rgba(255,255,255,0.35) !important; }
      .ant-select-selection-item { color: rgba(255,255,255,0.75) !important; }
    }
    &:hover .ant-select-selector { border-color: #5b8ff9 !important; }
  }
  .ant-table {
    background: transparent; color: rgba(255,255,255,0.75);
    .ant-table-header { background: transparent; border-radius: 0; }
    &.ant-table-bordered .ant-table-thead > tr > th,
    &.ant-table-bordered .ant-table-tbody > tr > td {
      border-right: 1px solid rgba(100,160,255,0.2) !important;
    }
    &.ant-table-bordered .ant-table-thead > tr > th,
    &.ant-table-bordered .ant-table-tbody > tr > td,
    &.ant-table-bordered .ant-table-thead > tr > th {
      border-color: rgba(100,160,255,0.15) !important;
    }
    .ant-table-thead > tr > th {
      background: rgba(91,143,249,0.08) !important; color: rgba(255,255,255,0.6) !important;
      font-size: 15px; padding: 8px 6px; border-bottom: 1px solid rgba(100,160,255,0.15);
    }
    .ant-table-tbody > tr > td {
      color: rgba(255,255,255,0.75) !important; font-size: 15px; padding: 7px 6px;
      border-bottom: 1px solid rgba(100,160,255,0.08);
      background: transparent !important;
    }
    .ant-table-tbody > tr:hover > td { background: rgba(91,143,249,0.06) !important; }
    .ant-pagination { margin-top: 12px;
      .ant-pagination-total-text { color: rgba(255,255,255,0.7); }
      .ant-pagination-item { background: transparent; border-color: rgba(100,160,255,0.2);
        a { color: rgba(255,255,255,0.7); }
      }
      .ant-pagination-item-active { border-color: #5b8ff9; background: rgba(91,143,249,0.15);
        a { color: #5b8ff9; }
      }
      .ant-pagination-prev, .ant-pagination-next {
        .ant-pagination-item-link { background: transparent; border-color: rgba(100,160,255,0.2); color: rgba(255,255,255,0.7); }
      }
    }
  }
}

// 运维管理页面样式
.ops-body {
  grid-template-columns: 400px 1fr 400px !important;
}
.ops-left { display: flex; flex-direction: column; gap: 8px; }
.ops-center { display: flex; flex-direction: column; gap: 8px; }
.ops-right { display: flex; flex-direction: column; gap: 8px; }
.ops-card {
  flex: 1; display: flex; flex-direction: column; overflow: hidden;
  padding: 12px 14px;
}
.ops-metrics {
  display: flex; gap: 12px; margin-bottom: 8px;
}
.ops-metrics-sub {
  margin-top: 4px; margin-bottom: 4px;
  .ops-metric-item { padding: 4px 0; }
  .ops-metric-val { font-size: 19px; }
}
.ops-metric-item {
  flex: 1; text-align: center; padding: 6px 0;
  background: rgba(91,143,249,0.06); border-radius: 4px;
}
.ops-metric-val {
  font-size: 30px; font-weight: 600; line-height: 1.2;
  &.blue { color: #5b8ff9; }
  &.green { color: #5ad8a6; }
  &.cyan { color: #5ad8a6; }
  &.yellow { color: #f6bd16; }
  &.red { color: #e86452; }
  &.orange { color: #f6bd16; }
}
.rate-high { color: #5ad8a6; font-weight: 600; }
.rate-mid { color: #f6bd16; font-weight: 600; }
.rate-low { color: #e86452; font-weight: 600; }
.ops-metric-label {
  font-size: 13px; color: rgba(255,255,255,0.5); margin-top: 2px;
}
.ops-chart {
  height: 120px; margin-bottom: 8px;
}
.ops-expiring-chart {
  height: 60px; margin-bottom: 8px;
}
.ops-grade-chart {
  height: 100px; margin-top: 4px; margin-bottom: 4px;
}
.ops-list {
  flex: 1; overflow: hidden; display: flex; flex-direction: column;
}
.ops-list-header {
  display: flex; gap: 4px; padding: 6px 4px;
  background: rgba(91,143,249,0.08); border-radius: 3px;
  font-size: 13px; color: rgba(255,255,255,0.5);
  span { flex: 1; text-align: center; }
  .ops-col-area { flex: 0.7; }
  .ops-col-total { flex: 0.8; }
  .ops-col-done { flex: 0.8; }
  .ops-col-hiddentotal { flex: 0.8; }
  .ops-col-fixed { flex: 0.8; }
  .ops-col-rate { flex: 0.7; }
  .ops-col-inspect-name { flex: 1.3; }
  .ops-col-inspect-time { flex: 0.9; }
  .ops-col-inspect-type { flex: 0.7; }
  .ops-col-name { flex: 1; }
  .ops-col-grade { flex: 0.5; }
  .ops-col-rectype { flex: 0.9; }
  .ops-col-status { flex: 0.7; }
  .ops-col-donetime { flex: 0.9; }
  .ops-col-aftergrade { flex: 0.5; }
}
.ops-list-body {
  flex: 1; overflow-y: auto;
}
.ops-list-row {
  display: flex; gap: 4px; padding: 5px 4px;
  border-bottom: 1px solid rgba(100,160,255,0.06);
  font-size: 13px; color: rgba(255,255,255,0.7);
  span { flex: 1; text-align: center; }
  .ops-col-area { flex: 0.7; }
  .ops-col-total { flex: 0.8; }
  .ops-col-done { flex: 0.8; }
  .ops-col-hiddentotal { flex: 0.8; }
  .ops-col-fixed { flex: 0.8; }
  .ops-col-rate { flex: 0.7; }
  .ops-col-inspect-name { flex: 1.3; }
  .ops-col-inspect-time { flex: 0.9; }
  .ops-col-inspect-type { flex: 0.7; }
  .ops-col-name { flex: 1; }
  .ops-col-grade { flex: 0.5; }
  .ops-col-rectype { flex: 0.9; }
  .ops-col-status { flex: 0.7; }
  .ops-col-donetime { flex: 0.9; }
  .ops-col-aftergrade { flex: 0.5; }
  &:hover { background: rgba(91,143,249,0.04); }
}

// ===== 运维管理2样式 =====
.cockpit-body.ops2-body {
  display: flex;
  grid-template-columns: none;
  gap: 12px;
  padding: 10px 12px;
  height: calc(100vh - 100px);
  width: 100%;
  box-sizing: border-box;
}

.ops2-card {
  flex: 1;
  min-width: 0;
  width: 33.333%;
  max-width: 33.333%;
  background: linear-gradient(180deg, rgba(10,25,50,0.98) 0%, rgba(5,15,35,0.98) 100%);
  border: 2px solid rgba(0,180,255,0.4);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, transparent, #00b4ff, transparent);
  }
}

.ops2-card-header {
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: linear-gradient(180deg, rgba(0,180,255,0.15) 0%, transparent 100%);
  border-bottom: 1px solid rgba(0,180,255,0.3);
  position: relative;
  
  &::before,
  &::after {
    content: '';
    position: absolute;
    top: 50%;
    width: 40px;
    height: 2px;
    background: linear-gradient(90deg, transparent, #00b4ff);
  }
  
  &::before {
    left: 20px;
  }
  
  &::after {
    right: 20px;
    transform: scaleX(-1);
  }
  
  .header-icon {
    color: #00e5ff;
    font-size: 19px;
    font-weight: bold;
    text-shadow: 0 0 8px rgba(0,229,255,0.6);
  }
  
  .header-title {
    font-size: 22px;
    font-weight: 700;
    color: #fff;
    letter-spacing: 3px;
    text-shadow: 0 0 10px rgba(0,180,255,0.5);
  }
}

.ops2-card-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 10px 12px;
  box-sizing: border-box;
  min-width: 0;
  display: grid;
  grid-template-rows: 260px 250px 1fr;
  gap: 8px;
  align-content: start;
}

.ops2-header {
  padding: 10px 12px;
  font-size: 19px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, rgba(91,143,249,0.25) 0%, transparent 100%);
  border-bottom: 2px solid rgba(91,143,249,0.4);
  text-align: center;
  letter-spacing: 2px;
}

.ops2-content {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.ops2-section {
  min-width: 0;
  overflow-y: auto;
  &:nth-child(1) { height: 260px; }
  &:nth-child(2) { height: 250px; }
  &:nth-child(3) { flex: 1; min-height: 0; }
}

// 隐患排查页签：2个 section布局（排查情况 + 设区市数据统计）
.ops2-card.hazard-layout .ops2-card-content {
  grid-template-rows: 190px 1fr;
}
.ops2-card.hazard-layout .ops2-section {
  overflow-y: hidden;
  &:nth-child(1) { height: 190px; }
  &:nth-child(2) { height: auto; }
}

// 安全评估页签：2个 section布局（评估情况 + 设区市数据统计）
.ops2-card.assess-layout .ops2-card-content {
  grid-template-rows: 255px 1fr;
}
.ops2-card.assess-layout .ops2-section {
  overflow-y: hidden;
  &:nth-child(1) { height: 255px; }
  &:nth-child(2) { height: auto; }
}

.section-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  padding: 6px 10px;
  background: linear-gradient(90deg, rgba(0,180,255,0.1) 0%, transparent 100%);
  border-left: 3px solid #00b4ff;
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, rgba(0,180,255,0.3), transparent);
  }
  
  .section-arrow {
    color: #00e5ff;
    font-size: 15px;
    text-shadow: 0 0 6px rgba(0,229,255,0.5);
  }
  
  .section-diamond {
    color: #f6bd16;
    font-size: 17px;
    text-shadow: 0 0 6px rgba(246,189,22,0.5);
  }
  
  .section-name {
    font-size: 17px;
    font-weight: 700;
    color: #fff;
    letter-spacing: 1px;
  }
}

.ops2-table-wrapper {
  width: 100%;
  overflow: hidden;
  min-width: 0;
  background: rgba(0,20,40,0.3);
  border-radius: 6px;
}

// 隐患排查页签样式
.ops2-view-tabs {
  display: flex;
  gap: 2px;
  margin-bottom: 8px;
}

.ops2-view-tab {
  padding: 4px 16px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  color: rgba(255,255,255,0.5);
  transition: all 0.2s;
  border: 1px solid transparent;
  
  &.active {
    background: rgba(91,143,249,0.2);
    color: #5b8ff9;
    font-weight: 600;
    border-color: rgba(91,143,249,0.4);
  }
  
  &:hover:not(.active) {
    color: rgba(255,255,255,0.8);
    background: rgba(255,255,255,0.05);
  }
}

// 横向柱状图样式
.ops2-chart-wrapper {
  width: 100%;
  min-width: 0;
}

.bar-chart-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 380px;
  overflow-y: auto;
  padding-right: 4px;
}

.bar-row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 24px;
}

.bar-label {
  width: 50px;
  flex-shrink: 0;
  font-size: 15px;
  color: rgba(255,255,255,0.7);
  text-align: right;
}

.bar-group {
  flex: 1;
  display: flex;
  height: 18px;
  background: rgba(255,255,255,0.1);
  border-radius: 2px;
  overflow: hidden;
}

.bar-item {
  height: 100%;
  transition: width 0.3s ease;
  
  &.completed {
    background: linear-gradient(90deg, #52c41a, #73d13d);
  }
  
  &.incomplete {
    background: linear-gradient(90deg, #5b8ff9, #7caaf7);
  }
  
  &.overdue {
    background: linear-gradient(90deg, #ffeb3b, #fff176);
  }
}

.bar-value {
  width: 40px;
  flex-shrink: 0;
  font-size: 15px;
  color: rgba(255,255,255,0.8);
  font-weight: 600;
  text-align: left;
}

.bar-legend {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px solid rgba(255,255,255,0.1);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: rgba(255,255,255,0.6);
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 2px;
  
  &.completed {
    background: linear-gradient(90deg, #52c41a, #73d13d);
  }
  
  &.incomplete {
    background: linear-gradient(90deg, #5b8ff9, #7caaf7);
  }
  
  &.overdue {
    background: linear-gradient(90deg, #ffeb3b, #fff176);
  }
}

.ops2-table-wrapper {
  border: 1px solid rgba(0,180,255,0.2);
}

.section-title {
  font-size: 17px;
  font-weight: 700;
  color: #5b8ff9;
  margin-bottom: 8px;
  padding-left: 8px;
  border-left: 3px solid #5b8ff9;
}

.inspection-row {
  display: flex;
  gap: 8px;
  min-width: 0;
  
  &.single {
    .inspection-item {
      flex: none;
      width: 100%;
    }
  }
}

.inspection-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: linear-gradient(135deg, rgba(0,180,255,0.08) 0%, rgba(0,180,255,0.03) 100%);
  border-radius: 8px;
  border: 1px solid rgba(0,180,255,0.2);
  min-width: 0;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(90deg, transparent, #00b4ff, transparent);
  }
}

.item-icon-box {
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(0,180,255,0.2) 0%, rgba(0,180,255,0.1) 100%);
  border-radius: 10px;
  border: 2px solid rgba(0,229,255,0.4);
  flex-shrink: 0;
  box-shadow: 0 0 12px rgba(0,180,255,0.3), inset 0 0 8px rgba(0,180,255,0.1);
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: -1px;
    left: -1px;
    right: -1px;
    bottom: -1px;
    border-radius: 10px;
    background: linear-gradient(135deg, rgba(0,229,255,0.3), transparent);
    z-index: -1;
  }
  
  &.warning {
    background: linear-gradient(135deg, rgba(246,189,22,0.2) 0%, rgba(246,189,22,0.1) 100%);
    border-color: rgba(255,235,59,0.4);
    box-shadow: 0 0 12px rgba(246,189,22,0.3), inset 0 0 8px rgba(246,189,22,0.1);
    
    &::before {
      background: linear-gradient(135deg, rgba(255,235,59,0.3), transparent);
    }
  }
  
  svg {
    width: 32px;
    height: 32px;
    filter: drop-shadow(0 0 4px currentColor);
  }
}

.item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.item-label {
  font-size: 15px;
  color: rgba(255,255,255,0.8);
  margin-bottom: 6px;
  font-weight: 500;
  letter-spacing: 0.5px;
}

.item-value {
  font-size: 40px;
  font-weight: 700;
  color: #fff;
  font-family: 'Courier New', monospace;
  &.highlight { 
    color: #00e5ff;
    text-shadow: 0 0 8px rgba(0,229,255,0.5);
  }
  &.warning { 
    color: #f6bd16;
    text-shadow: 0 0 8px rgba(246,189,22,0.5);
  }
  &.digital {
    font-family: 'Courier New', monospace;
    letter-spacing: 6px;
    color: #00e5ff;
    text-shadow: 0 0 10px rgba(0,229,255,0.6);
    background: linear-gradient(180deg, rgba(0,180,255,0.15) 0%, rgba(0,180,255,0.05) 100%);
    padding: 4px 8px;
    border-radius: 4px;
    border: 1px solid rgba(0,180,255,0.3);
    display: inline-block;
  }
  .unit {
    font-size: 17px;
    margin-left: 6px;
    opacity: 0.85;
    font-weight: 500;
  }
}

.grade-stats {
  display: flex;
  gap: 10px;
  align-items: center;
  min-width: 0;
}

.ring-chart-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  min-width: 0;
}

.ring-chart {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: conic-gradient(#5b8ff9 0% 49.97%, #5ad8a6 49.97% 97.84%, #f6bd16 97.84% 99.14%, rgba(255,255,255,0.3) 99.14% 100%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 20px rgba(0,180,255,0.3), inset 0 0 15px rgba(0,180,255,0.2);
  cursor: pointer;
  transition: transform 0.2s;
  
  &:hover {
    transform: scale(1.05);
  }
  
  &::before {
    content: '';
    position: absolute;
    top: -3px;
    left: -3px;
    right: -3px;
    bottom: -3px;
    border-radius: 50%;
    border: 2px solid rgba(0,180,255,0.4);
    box-shadow: 0 0 10px rgba(0,180,255,0.3);
  }
  
  .ring-center {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: linear-gradient(180deg, rgba(10,25,50,0.98) 0%, rgba(5,15,35,0.98) 100%);
    border: 2px solid rgba(0,180,255,0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 13px;
    color: rgba(255,255,255,0.85);
    line-height: 1.4;
    font-weight: 600;
    box-shadow: inset 0 0 10px rgba(0,180,255,0.2);
  }
}

// 道路环形图 - ABCD四色
.road-ring {
  background: conic-gradient(
    #5b8ff9 0% 49.97%,
    #5ad8a6 49.97% 97.84%,
    #f6bd16 97.84% 99.14%,
    #e86452 99.14% 100%
  );
}

// 桥梁环形图 - ABCDE五色
.bridge-ring {
  background: conic-gradient(
    #5b8ff9 0% 44.89%,
    #5ad8a6 44.89% 93.23%,
    #f6bd16 93.23% 99.46%,
    #e86452 99.46% 100%,
    #945fb9 100% 100%
  );
}

// 隧道环形图 - ABCDE五色
.tunnel-ring {
  background: conic-gradient(
    #5b8ff9 0% 50.41%,
    #5ad8a6 50.41% 84.02%,
    #f6bd16 84.02% 100%,
    #e86452 100% 100%
  );
}

.ring-labels {
  display: flex;
  flex-direction: column;
  gap: 6px;
  
  .label-item {
    font-size: 13px;
    color: rgba(255,255,255,0.85);
    display: flex;
    align-items: center;
    gap: 6px;
    
    .label-dot {
      width: 10px;
      height: 10px;
      border-radius: 2px;
      box-shadow: 0 0 4px currentColor;
      &.a { background: #5b8ff9; }
      &.b { background: #5ad8a6; }
      &.c { background: #f6bd16; }
      &.d { background: #e86452; }
      &.e { background: #945fb9; }
      &.pass { background: #52c41a; }
      &.fail { background: #ff4d4f; }
      &.i { background: #5b8ff9; }
      &.ii { background: #5ad8a6; }
      &.iii { background: #f6bd16; }
    }
  }
}

.ring-legend {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.legend-item {
  font-size: 13px;
  color: rgba(255,255,255,0.85);
  display: flex;
  align-items: center;
  gap: 6px;
  
  .dot {
    width: 10px;
    height: 10px;
    border-radius: 2px;
    box-shadow: 0 0 4px currentColor;
    &.a { background: #5b8ff9; }
    &.b { background: #5ad8a6; }
    &.c { background: #f6bd16; }
    &.i { background: #5b8ff9; }
    &.ii { background: #5ad8a6; }
    &.iii { background: #f6bd16; }
  }
}

.grade-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  overflow-y: auto;
}

.grade-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 10px;
  background: linear-gradient(90deg, rgba(0,180,255,0.08) 0%, transparent 100%);
  border-radius: 4px;
  border-left: 2px solid rgba(0,180,255,0.3);
  font-size: 13px;
  color: rgba(255,255,255,0.85);
  
  .grade-label {
    font-weight: 600;
    color: #fff;
  }
  
  .grade-value {
    color: #00e5ff;
    font-weight: 700;
    text-shadow: 0 0 4px rgba(0,229,255,0.4);
  }
}

// 环形图悬浮提示框
.ring-tooltip {
  position: fixed;
  z-index: 9999;
  background: linear-gradient(135deg, rgba(10,30,60,0.96) 0%, rgba(5,15,40,0.96) 100%);
  border: 1px solid rgba(0,180,255,0.5);
  border-radius: 8px;
  padding: 14px 18px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.5), 0 0 15px rgba(0,180,255,0.2);
  backdrop-filter: blur(10px);
  min-width: 220px;
  pointer-events: auto;
  animation: tooltipFadeIn 0.2s ease;
  
  .tooltip-title {
    font-size: 17px;
    font-weight: 700;
    color: #00e5ff;
    margin-bottom: 10px;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(0,180,255,0.3);
    text-shadow: 0 0 6px rgba(0,229,255,0.4);
  }
  
  .tooltip-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
    font-size: 15px;
    color: rgba(255,255,255,0.9);
    
    .tooltip-dot {
      width: 10px;
      height: 10px;
      border-radius: 2px;
      flex-shrink: 0;
      box-shadow: 0 0 4px currentColor;
    }
    
    .tooltip-label {
      flex: 1;
      font-weight: 600;
    }
    
    .tooltip-value {
      color: #00e5ff;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
  }
}

@keyframes tooltipFadeIn {
  from { opacity: 0; transform: translateY(-5px); }
  to { opacity: 1; transform: translateY(0); }
}

.ops2-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  table-layout: fixed;
  min-width: 0;
  
  thead {
    tr {
      height: 52px;
    }
    th {
      padding: 6px 4px;
      background: linear-gradient(180deg, rgba(0,180,255,0.2) 0%, rgba(0,180,255,0.1) 100%);
      color: #fff;
      font-weight: 700;
      border: 1px solid rgba(0,180,255,0.3);
      text-align: center;
      white-space: normal;
      word-break: break-all;
      line-height: 1.2;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      text-shadow: 0 0 4px rgba(0,180,255,0.3);
    }
  }
  
  tbody {
    td {
      padding: 5px 4px;
      text-align: center;
      border: 1px solid rgba(0,180,255,0.15);
      color: rgba(255,255,255,0.9);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      background: rgba(0,30,60,0.2);
    }
    
    tr:nth-child(even) {
      td {
        background: rgba(0,40,80,0.25);
      }
    }
    
    .total-row {
      td {
        background: linear-gradient(90deg, rgba(0,180,255,0.15) 0%, rgba(0,180,255,0.05) 100%);
        font-weight: 700;
        color: #fff;
        text-shadow: 0 0 4px rgba(0,180,255,0.3);
      }
    }
  }
}

// 滚动条样式
.ops2-content::-webkit-scrollbar {
  width: 6px;
}

.ops2-content::-webkit-scrollbar-track {
  background: rgba(91,143,249,0.1);
  border-radius: 3px;
}

.ops2-content::-webkit-scrollbar-thumb {
  background: rgba(91,143,249,0.3);
  border-radius: 3px;
  
  &:hover {
    background: rgba(91,143,249,0.5);
  }
}
</style>

<style lang="scss">
// 全局样式（非scoped）：确保所有深色modal中的表单标签白色
.alarm-drilldown-modal,
.device-detail-modal,
.alarm-detail-modal,
.risk-detail-modal,
.road-device-detail-modal,
.bridge-device-detail-modal,
.tunnel-device-detail-modal {
  .ant-form-item-label > label {
    color: #fff !important;
  }
}

.hazard-detail-modal {
  .ant-modal-content {
    background: linear-gradient(180deg, #0d1f3c, #0a1628);
    border: 1px solid rgba(100,160,255,0.15);
    border-radius: 10px;
  }
  .ant-modal-header {
    background: linear-gradient(90deg, rgba(0,100,200,0.4), rgba(0,60,120,0.2));
    border-bottom: 1px solid rgba(0,180,255,0.3);
    .ant-modal-title {
      color: #fff;
      font-size: 19px;
      font-weight: 600;
    }
  }
  .ant-modal-close {
    .ant-modal-close-x {
      color: rgba(255,255,255,0.6);
      &:hover { color: #fff; }
    }
  }
}

.hazard-detail-body {
  padding: 16px 20px;
}

.hazard-detail-top {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;
  
  .hazard-detail-photo-label {
    color: #00e5ff;
    font-size: 17px;
    font-weight: 600;
    white-space: nowrap;
    padding-top: 8px;
  }
  
  .hazard-detail-photo {
    width: 160px;
    height: 110px;
    border-radius: 6px;
    overflow: hidden;
    border: 1px solid rgba(0,180,255,0.3);
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }
}

.hazard-detail-fields {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px 24px;
  margin-bottom: 20px;
  
  .detail-field {
    display: flex;
    align-items: center;
    gap: 8px;
    
    &.full-width {
      grid-column: 1 / -1;
    }
    
    .field-label {
      color: #00e5ff;
      font-size: 17px;
      font-weight: 600;
      white-space: nowrap;
    }
    
    .field-value {
      color: #fff;
      font-size: 17px;
    }
  }
}

.hazard-detail-attachments {
  border-top: 1px solid rgba(0,180,255,0.2);
  padding-top: 12px;
  
  .attachments-title {
    text-align: center;
    color: #fff;
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 12px;
    padding: 8px 0;
    background: rgba(0,100,200,0.15);
    border: 1px solid rgba(0,180,255,0.2);
    border-radius: 4px;
  }
  
  .attachments-content {
    min-height: 40px;
    
    .no-data {
      color: rgba(255,255,255,0.4);
      font-size: 17px;
    }
    
    .attachment-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      
      .attachment-item {
        padding: 4px 12px;
        background: rgba(0,180,255,0.1);
        border: 1px solid rgba(0,180,255,0.3);
        border-radius: 4px;
        color: #fff;
        font-size: 15px;
      }
    }
  }
}

/* 深色弹窗样式 */
:deep(.dark-modal) {
  .ant-modal-content {
    background: linear-gradient(180deg, #0a1628 0%, #0d1f3c 100%);
    border: 1px solid rgba(100,160,255,0.2);
    box-shadow: 0 0 30px rgba(0,100,255,0.3);
  }
  .ant-modal-header {
    background: transparent;
    border-bottom: 1px solid rgba(100,160,255,0.2);
    padding: 16px 24px;
  }
  .ant-modal-title {
    color: #fff;
    font-size: 22px;
    font-weight: bold;
  }
  .ant-modal-close {
    color: rgba(255,255,255,0.7);
    &:hover { color: #fff; }
  }
  .ant-modal-body {
    padding: 24px;
    max-height: calc(100vh - 200px);
    overflow-y: auto;
  }
  
  /* 表格样式 */
  .ant-table {
    background: transparent !important;
    color: #fff !important;
  }
  .ant-table-thead > tr > th {
    background: linear-gradient(180deg, rgba(64,158,255,0.15) 0%, rgba(10,22,40,0.9) 100%) !important;
    color: rgba(255,255,255,0.95) !important;
    border-bottom: 2px solid rgba(64,158,255,0.3) !important;
    font-weight: bold !important;
    text-shadow: 0 0 8px rgba(64,158,255,0.3);
  }
  .ant-table-tbody > tr {
    background: transparent !important;
    transition: all 0.3s ease;
    &:hover > td {
      background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, rgba(64,158,255,0.05) 100%) !important;
      box-shadow: inset 0 0 15px rgba(64,158,255,0.1);
    }
  }
  .ant-table-tbody > tr > td {
    border-bottom: 1px solid rgba(64,158,255,0.15) !important;
    color: rgba(255,255,255,0.9) !important;
  }
  
  /* 按钮样式 */
  .ant-btn-link {
    color: #409eff !important;
    font-weight: 500;
    &:hover { 
      color: #67b3ff !important; 
      text-shadow: 0 0 8px rgba(64,158,255,0.5);
    }
  }
  .ant-btn-primary {
    background: linear-gradient(180deg, #409eff 0%, #2a7ad6 100%) !important;
    border-color: #409eff !important;
    box-shadow: 0 0 15px rgba(64,158,255,0.3);
    &:hover {
      background: linear-gradient(180deg, #67b3ff 0%, #409eff 100%) !important;
      border-color: #67b3ff !important;
      box-shadow: 0 0 20px rgba(64,158,255,0.5);
    }
  }
  
  /* 标签样式 */
  .ant-tag {
    background: linear-gradient(135deg, rgba(64,158,255,0.15) 0%, rgba(64,158,255,0.08) 100%) !important;
    border-color: rgba(64,158,255,0.4) !important;
    color: #67b3ff !important;
    box-shadow: 0 0 10px rgba(64,158,255,0.2);
  }
}

/* 城市道路列表弹窗特定样式 */
.city-road-list-modal {
  :deep(.ant-modal-content) {
    background: linear-gradient(180deg, #0b1a2e 0%, #0f2442 50%, #0b1a2e 100%) !important;
    border: 1px solid rgba(64,158,255,0.3) !important;
    box-shadow: 0 0 40px rgba(64,158,255,0.2), inset 0 0 60px rgba(0,100,200,0.1) !important;
  }
  
  :deep(.ant-modal-header) {
    background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, transparent 50%, rgba(64,158,255,0.1) 100%) !important;
    border-bottom: 2px solid rgba(64,158,255,0.4) !important;
    padding: 18px 24px !important;
    position: relative;
    &::before {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0;
      width: 100px;
      height: 2px;
      background: linear-gradient(90deg, #409eff, transparent);
    }
  }
  
  :deep(.ant-modal-title) {
    color: #fff !important;
    font-size: 24px !important;
    font-weight: bold !important;
    text-shadow: 0 0 10px rgba(64,158,255,0.5) !important;
    letter-spacing: 2px !important;
  }
  
  :deep(.ant-modal-close) {
    color: rgba(255,255,255,0.7) !important;
    &:hover { 
      color: #409eff !important;
      text-shadow: 0 0 8px rgba(64,158,255,0.8) !important;
    }
  }
  
  :deep(.ant-modal-body) {
    padding: 16px !important;
    max-height: calc(100vh - 220px) !important;
    overflow-y: auto !important;
    background: radial-gradient(ellipse at center, rgba(64,158,255,0.05) 0%, transparent 70%) !important;
  }
}

/* 全局深色弹窗样式覆盖 */
.city-road-list-modal .ant-modal-content,
.road-detail-modal .ant-modal-content {
  background: linear-gradient(180deg, #0b1a2e 0%, #0f2442 50%, #0b1a2e 100%) !important;
  border: 1px solid rgba(64,158,255,0.3) !important;
}

.city-road-list-modal .ant-modal-header,
.road-detail-modal .ant-modal-header {
  background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, transparent 50%, rgba(64,158,255,0.1) 100%) !important;
  border-bottom: 2px solid rgba(64,158,255,0.4) !important;
}

.city-road-list-modal .ant-modal-title,
.road-detail-modal .ant-modal-title {
  color: #fff !important;
}

.city-road-list-modal .ant-modal-body,
.road-detail-modal .ant-modal-body {
  background: radial-gradient(ellipse at center, rgba(64,158,255,0.05) 0%, transparent 70%) !important;
}

/* 道路详情弹窗特定样式 */
.road-detail-modal {
  :deep(.ant-modal-content) {
    background: linear-gradient(180deg, #0b1a2e 0%, #0f2442 50%, #0b1a2e 100%) !important;
    border: 1px solid rgba(64,158,255,0.3) !important;
    box-shadow: 0 0 40px rgba(64,158,255,0.2), inset 0 0 60px rgba(0,100,200,0.1) !important;
  }
  
  :deep(.ant-modal-header) {
    background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, transparent 50%, rgba(64,158,255,0.1) 100%) !important;
    border-bottom: 2px solid rgba(64,158,255,0.4) !important;
    padding: 18px 24px !important;
    position: relative;
    &::before {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0;
      width: 100px;
      height: 2px;
      background: linear-gradient(90deg, #409eff, transparent);
    }
  }
  
  :deep(.ant-modal-title) {
    color: #fff !important;
    font-size: 24px !important;
    font-weight: bold !important;
    text-shadow: 0 0 10px rgba(64,158,255,0.5) !important;
    letter-spacing: 2px !important;
  }
  
  :deep(.ant-modal-close) {
    color: rgba(255,255,255,0.7) !important;
    &:hover { 
      color: #409eff !important;
      text-shadow: 0 0 8px rgba(64,158,255,0.8) !important;
    }
  }
  
  :deep(.ant-modal-body) {
    padding: 20px !important;
    max-height: calc(100vh - 220px) !important;
    overflow-y: auto !important;
    background: radial-gradient(ellipse at center, rgba(64,158,255,0.05) 0%, transparent 70%) !important;
  }
}
.road-detail-content {
  .dark-tabs {
    :deep(.ant-tabs-nav) {
      border-bottom: 2px solid rgba(64,158,255,0.3) !important;
      margin-bottom: 20px;
      background: linear-gradient(90deg, transparent 0%, rgba(64,158,255,0.05) 50%, transparent 100%);
    }
    :deep(.ant-tabs-tab) {
      color: rgba(255,255,255,0.6) !important;
      font-size: 18px;
      padding: 12px 24px;
      transition: all 0.3s ease;
      &:hover { 
        color: #fff !important; 
        text-shadow: 0 0 8px rgba(64,158,255,0.5);
      }
      &.ant-tabs-tab-active .ant-tabs-tab-btn {
        color: #409eff !important;
        font-weight: bold;
        text-shadow: 0 0 10px rgba(64,158,255,0.6);
      }
    }
    :deep(.ant-tabs-ink-bar) {
      background: linear-gradient(90deg, #409eff, #67b3ff) !important;
      height: 3px;
      box-shadow: 0 0 10px rgba(64,158,255,0.5);
    }
  }
  
  .detail-section {
    margin-bottom: 20px;
    padding: 18px;
    background: linear-gradient(135deg, rgba(64,158,255,0.08) 0%, rgba(10,22,40,0.6) 100%);
    border: 1px solid rgba(64,158,255,0.25);
    border-radius: 8px;
    box-shadow: 0 0 20px rgba(64,158,255,0.1), inset 0 0 30px rgba(0,100,200,0.05);
    position: relative;
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 2px;
      background: linear-gradient(90deg, transparent, rgba(64,158,255,0.5), transparent);
    }
  }
  
  .section-title {
    font-size: 20px;
    font-weight: bold;
    color: #fff;
    margin: 24px 0 18px 0;
    padding-left: 14px;
    border-left: 4px solid #409eff;
    text-shadow: 0 0 8px rgba(64,158,255,0.4);
    position: relative;
    &::after {
      content: '';
      position: absolute;
      left: 18px;
      top: 50%;
      transform: translateY(-50%);
      width: 6px;
      height: 6px;
      background: #409eff;
      border-radius: 50%;
      box-shadow: 0 0 10px rgba(64,158,255,0.8);
    }
  }
  
  .form-row {
    display: flex;
    gap: 20px;
    margin-bottom: 12px;
    &.full-width { flex-direction: column; }
  }
  
  .form-item {
    flex: 1;
    display: flex;
    align-items: center;
    label {
      min-width: 120px;
      color: rgba(255,255,255,0.75);
      font-size: 17px;
      font-weight: 500;
      .required {
        color: #ff4d4f;
        margin-right: 4px;
        text-shadow: 0 0 8px rgba(255,77,79,0.5);
      }
    }
    span, input, select, textarea {
      flex: 1;
      color: #fff;
      font-size: 17px;
    }
    input, select, textarea {
      background: linear-gradient(135deg, rgba(64,158,255,0.1) 0%, rgba(10,22,40,0.8) 100%);
      border: 1px solid rgba(64,158,255,0.3);
      border-radius: 4px;
      padding: 8px 12px;
      color: #fff;
      transition: all 0.3s ease;
      &:focus {
        border-color: #409eff;
        outline: none;
        box-shadow: 0 0 0 3px rgba(64,158,255,0.2), 0 0 15px rgba(64,158,255,0.3);
        background: linear-gradient(135deg, rgba(64,158,255,0.15) 0%, rgba(10,22,40,0.9) 100%);
      }
      &:hover {
        border-color: rgba(64,158,255,0.5);
        box-shadow: 0 0 10px rgba(64,158,255,0.2);
      }
    }
    textarea {
      resize: vertical;
      min-height: 60px;
    }
    .char-count {
      font-size: 15px;
      color: rgba(255,255,255,0.5);
      margin-top: 4px;
      text-align: right;
    }
  }
  
  .detail-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 16px;
    
    .grid-item {
      display: flex;
      flex-direction: column;
      gap: 6px;
      label {
        font-size: 17px;
        color: rgba(255,255,255,0.7);
        font-weight: 500;
      }
      span {
        font-size: 17px;
        color: #fff;
        display: flex;
        align-items: center;
        gap: 4px;
        .unit {
          font-size: 15px;
          color: rgba(255,255,255,0.6);
        }
        input, select {
          width: 100%;
          background: linear-gradient(135deg, rgba(64,158,255,0.08) 0%, rgba(10,22,40,0.8) 100%);
          border: 1px solid rgba(64,158,255,0.25);
          border-radius: 4px;
          padding: 6px 10px;
          color: #fff;
          font-size: 17px;
          transition: all 0.3s ease;
          &:focus {
            border-color: #409eff;
            outline: none;
            box-shadow: 0 0 0 2px rgba(64,158,255,0.2), 0 0 10px rgba(64,158,255,0.3);
          }
          &:hover {
            border-color: rgba(64,158,255,0.4);
          }
        }
      }
    }
  }
  
  /* 等级徽章 */
  .grade-badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 4px;
    font-size: 17px;
    font-weight: bold;
    box-shadow: 0 0 10px rgba(0,0,0,0.3);
    &.grade-A {
      background: linear-gradient(135deg, rgba(82,196,26,0.25) 0%, rgba(82,196,26,0.15) 100%);
      color: #52c41a;
      border: 1px solid rgba(82,196,26,0.5);
      box-shadow: 0 0 12px rgba(82,196,26,0.3);
    }
    &.grade-B {
      background: linear-gradient(135deg, rgba(64,158,255,0.25) 0%, rgba(64,158,255,0.15) 100%);
      color: #409eff;
      border: 1px solid rgba(64,158,255,0.5);
      box-shadow: 0 0 12px rgba(64,158,255,0.3);
    }
    &.grade-C {
      background: linear-gradient(135deg, rgba(250,173,20,0.25) 0%, rgba(250,173,20,0.15) 100%);
      color: #faad14;
      border: 1px solid rgba(250,173,20,0.5);
      box-shadow: 0 0 12px rgba(250,173,20,0.3);
    }
    &.grade-D {
      background: linear-gradient(135deg, rgba(255,77,79,0.25) 0%, rgba(255,77,79,0.15) 100%);
      color: #ff4d4f;
      border: 1px solid rgba(255,77,79,0.5);
      box-shadow: 0 0 12px rgba(255,77,79,0.3);
    }
  }
  
  /* 文本颜色 */
  .text-red { 
    color: #ff4d4f; 
    text-shadow: 0 0 8px rgba(255,77,79,0.4);
  }
  .text-green { 
    color: #52c41a; 
    text-shadow: 0 0 8px rgba(82,196,26,0.4);
  }
}
</style>

<!-- 全局深色弹窗样式（非scoped，用于覆盖Ant Design默认样式） -->
<style lang="scss">
/* 城市道路列表弹窗 - 全局样式 */
.city-road-list-modal .ant-modal-content {
  background: linear-gradient(180deg, #0b1a2e 0%, #0f2442 50%, #0b1a2e 100%) !important;
  border: 1px solid rgba(64,158,255,0.3) !important;
  box-shadow: 0 0 40px rgba(64,158,255,0.2), inset 0 0 60px rgba(0,100,200,0.1) !important;
}

.city-road-list-modal .ant-modal-header {
  background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, transparent 50%, rgba(64,158,255,0.1) 100%) !important;
  border-bottom: 2px solid rgba(64,158,255,0.4) !important;
}

.city-road-list-modal .ant-modal-title {
  color: #fff !important;
  font-size: 24px !important;
  font-weight: bold !important;
  text-shadow: 0 0 10px rgba(64,158,255,0.5) !important;
  letter-spacing: 2px !important;
}

.city-road-list-modal .ant-modal-close {
  color: rgba(255,255,255,0.7) !important;
}

.city-road-list-modal .ant-modal-close:hover {
  color: #409eff !important;
  text-shadow: 0 0 8px rgba(64,158,255,0.8) !important;
}

.city-road-list-modal .ant-modal-body {
  padding: 16px !important;
  max-height: calc(100vh - 220px) !important;
  overflow-y: auto !important;
  background: radial-gradient(ellipse at center, rgba(64,158,255,0.05) 0%, transparent 70%) !important;
}

/* 筛选区域样式 */
.city-road-list-modal .filter-section {
  margin-bottom: 16px !important;
  padding: 12px !important;
  background: rgba(64,158,255,0.05) !important;
  border: 1px solid rgba(64,158,255,0.2) !important;
  border-radius: 4px !important;
}

.city-road-list-modal .filter-item {
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
}

.city-road-list-modal .filter-label {
  color: rgba(255,255,255,0.85) !important;
  font-size: 14px !important;
  white-space: nowrap !important;
}

.city-road-list-modal .filter-section .ant-select-selector {
  background: rgba(11,26,46,0.8) !important;
  border-color: rgba(64,158,255,0.3) !important;
  color: #fff !important;
}

.city-road-list-modal .filter-section .ant-select-arrow {
  color: rgba(255,255,255,0.7) !important;
}

.city-road-list-modal .filter-section .ant-input {
  background: rgba(11,26,46,0.8) !important;
  border-color: rgba(64,158,255,0.3) !important;
  color: #fff !important;
}

.city-road-list-modal .filter-section .ant-input::placeholder {
  color: rgba(255,255,255,0.5) !important;
}

/* 道路详情弹窗 - 全局样式 */
.road-detail-modal .ant-modal-content {
  background: linear-gradient(180deg, #0b1a2e 0%, #0f2442 50%, #0b1a2e 100%) !important;
  border: 1px solid rgba(64,158,255,0.3) !important;
  box-shadow: 0 0 40px rgba(64,158,255,0.2), inset 0 0 60px rgba(0,100,200,0.1) !important;
}

.road-detail-modal .ant-modal-header {
  background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, transparent 50%, rgba(64,158,255,0.1) 100%) !important;
  border-bottom: 2px solid rgba(64,158,255,0.4) !important;
}

.road-detail-modal .ant-modal-title {
  color: #fff !important;
  font-size: 24px !important;
  font-weight: bold !important;
  text-shadow: 0 0 10px rgba(64,158,255,0.5) !important;
  letter-spacing: 2px !important;
}

.road-detail-modal .ant-modal-close {
  color: rgba(255,255,255,0.7) !important;
}

.road-detail-modal .ant-modal-close:hover {
  color: #409eff !important;
  text-shadow: 0 0 8px rgba(64,158,255,0.8) !important;
}

.road-detail-modal .ant-modal-body {
  padding: 20px !important;
  max-height: calc(100vh - 220px) !important;
  overflow-y: auto !important;
  background: radial-gradient(ellipse at center, rgba(64,158,255,0.05) 0%, transparent 70%) !important;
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
}

.iot-alert-detail-modal .ant-modal-close:hover {
  color: #409eff !important;
  text-shadow: 0 0 8px rgba(64,158,255,0.8) !important;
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
}

.modal-footer .ant-btn:hover {
  background: linear-gradient(180deg, rgba(64,158,255,0.3) 0%, rgba(64,158,255,0.2) 100%) !important;
  border-color: rgba(64,158,255,0.6) !important;
  box-shadow: 0 0 15px rgba(64,158,255,0.3) !important;
}

/* 表格样式 - 全局 */
.city-road-list-modal .ant-table,
.road-detail-modal .ant-table {
  background: transparent !important;
  color: #fff !important;
}

.city-road-list-modal .ant-table-thead > tr > th,
.road-detail-modal .ant-table-thead > tr > th {
  background: linear-gradient(180deg, rgba(64,158,255,0.15) 0%, rgba(10,22,40,0.9) 100%) !important;
  color: rgba(255,255,255,0.95) !important;
  border-bottom: 2px solid rgba(64,158,255,0.3) !important;
  font-weight: bold !important;
}

.city-road-list-modal .ant-table-tbody > tr,
.road-detail-modal .ant-table-tbody > tr {
  background: transparent !important;
}

.city-road-list-modal .ant-table-tbody > tr:hover > td,
.road-detail-modal .ant-table-tbody > tr:hover > td {
  background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, rgba(64,158,255,0.05) 100%) !important;
}

.city-road-list-modal .ant-table-tbody > tr > td,
.road-detail-modal .ant-table-tbody > tr > td {
  border-bottom: 1px solid rgba(64,158,255,0.15) !important;
  color: rgba(255,255,255,0.9) !important;
  background: transparent !important;
}

/* 修复操作列（fixed列）白色背景问题 */
.city-road-list-modal .ant-table-cell-fix-right,
.road-detail-modal .ant-table-cell-fix-right,
.city-road-list-modal .ant-table-cell-fix-left,
.road-detail-modal .ant-table-cell-fix-left {
  background: transparent !important;
}

.city-road-list-modal .ant-table-tbody > tr > td.ant-table-cell-fix-right,
.road-detail-modal .ant-table-tbody > tr > td.ant-table-cell-fix-right,
.city-road-list-modal .ant-table-tbody > tr > td.ant-table-cell-fix-left,
.road-detail-modal .ant-table-tbody > tr > td.ant-table-cell-fix-left {
  background: transparent !important;
}

.city-road-list-modal .ant-table-tbody > tr:hover > td.ant-table-cell-fix-right,
.road-detail-modal .ant-table-tbody > tr:hover > td.ant-table-cell-fix-right,
.city-road-list-modal .ant-table-tbody > tr:hover > td.ant-table-cell-fix-left,
.road-detail-modal .ant-table-tbody > tr:hover > td.ant-table-cell-fix-left {
  background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, rgba(64,158,255,0.05) 100%) !important;
}

/* 按钮样式 - 全局 */
.city-road-list-modal .ant-btn-link,
.road-detail-modal .ant-btn-link {
  color: #409eff !important;
}

.city-road-list-modal .ant-btn-link:hover,
.road-detail-modal .ant-btn-link:hover {
  color: #67b3ff !important;
}

/* 标签样式 - 全局 */
.city-road-list-modal .ant-tag,
.road-detail-modal .ant-tag {
  background: linear-gradient(135deg, rgba(64,158,255,0.15) 0%, rgba(64,158,255,0.08) 100%) !important;
  border-color: rgba(64,158,255,0.4) !important;
  color: #67b3ff !important;
}

/* Tab页签样式 - 全局 */
.road-detail-modal .ant-tabs-nav {
  border-bottom: 2px solid rgba(64,158,255,0.3) !important;
}

.road-detail-modal .ant-tabs-tab {
  color: rgba(255,255,255,0.6) !important;
}

.road-detail-modal .ant-tabs-tab:hover {
  color: #fff !important;
}

.road-detail-modal .ant-tabs-tab-active .ant-tabs-tab-btn {
  color: #409eff !important;
  font-weight: bold !important;
}

.road-detail-modal .ant-tabs-ink-bar {
  background: linear-gradient(90deg, #409eff, #67b3ff) !important;
}

/* ===== 企业单位列表弹窗样式 - 全局 ===== */
.enterprise-list-modal .ant-modal-content {
  background: #0d1b33 !important;
  border: 1px solid rgba(100, 160, 255, 0.2) !important;
  border-radius: 8px !important;
}
.enterprise-list-modal .ant-modal-header {
  background: #0d1b33 !important;
  border-bottom: 1px solid rgba(100, 160, 255, 0.15) !important;
  border-radius: 8px 8px 0 0 !important;
}
.enterprise-list-modal .ant-modal-title {
  color: #e0e8f0 !important;
  font-size: 18px !important;
  font-weight: 700 !important;
}
.enterprise-list-modal .ant-modal-close {
  color: rgba(255, 255, 255, 0.6) !important;
}
.enterprise-list-modal .ant-modal-close:hover {
  color: #fff !important;
}
.enterprise-list-modal .ant-modal-body {
  background: #0d1b33 !important;
  padding: 16px !important;
}
.enterprise-list-modal .ant-table {
  background: transparent !important;
  color: rgba(255, 255, 255, 0.85) !important;
}
.enterprise-list-modal .ant-table-container {
  background: transparent !important;
}
.enterprise-list-modal .ant-table-thead > tr > th {
  background: rgba(30, 60, 110, 0.6) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  border-bottom: 1px solid rgba(100, 160, 255, 0.15) !important;
  font-size: 15px !important;
  padding: 8px 6px !important;
}
.enterprise-list-modal .ant-table-tbody > tr > td {
  background: transparent !important;
  border-bottom: 1px solid rgba(100, 160, 255, 0.08) !important;
  color: rgba(255, 255, 255, 0.85) !important;
  font-size: 15px !important;
  padding: 7px 6px !important;
}
.enterprise-list-modal .ant-table-tbody > tr:hover > td {
  background: rgba(91, 143, 249, 0.1) !important;
}
.enterprise-list-modal .ant-table-cell-fix-right,
.enterprise-list-modal .ant-table-cell-fix-left {
  background: #0d1b33 !important;
}
.enterprise-list-modal .ant-table-thead > tr > th.ant-table-cell-fix-right,
.enterprise-list-modal .ant-table-thead > tr > th.ant-table-cell-fix-left {
  background: rgba(30, 60, 110, 0.6) !important;
}
.enterprise-list-modal .ant-table-placeholder {
  background: transparent !important;
}
.enterprise-list-modal .ant-empty-description {
  color: rgba(255, 255, 255, 0.4) !important;
}
/* 列表弹窗中的Tag标签 */
.enterprise-list-modal .ant-tag {
  background: transparent !important;
  border-color: currentColor !important;
}
.enterprise-list-modal .ant-tag-green {
  color: #5ad8a6 !important;
  border-color: #5ad8a6 !important;
}
.enterprise-list-modal .ant-tag-red {
  color: #e86452 !important;
  border-color: #e86452 !important;
}
.enterprise-list-modal .ant-tag-blue {
  color: #5b8ff9 !important;
  border-color: #5b8ff9 !important;
}
.enterprise-list-modal .ant-tag-default {
  color: rgba(255, 255, 255, 0.5) !important;
  border-color: rgba(255, 255, 255, 0.3) !important;
}
/* 列表弹窗中的链接按钮 */
.enterprise-list-modal .ant-btn-link {
  color: #5b8ff9 !important;
}
.enterprise-list-modal .ant-btn-link:hover {
  color: #6dc8ec !important;
}
/* 列表弹窗滚动条 */
.enterprise-list-modal .ant-table-body::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.enterprise-list-modal .ant-table-body::-webkit-scrollbar-thumb {
  background: rgba(100, 160, 255, 0.3);
  border-radius: 3px;
}
.enterprise-list-modal .ant-table-body::-webkit-scrollbar-track {
  background: transparent;
}

/* ===== 主管单位人员列表弹窗样式 - 全局 ===== */
.supervisor-staff-modal .ant-modal-content {
  background: linear-gradient(180deg, #0a1628 0%, #0d1f3c 100%) !important;
  border: 1px solid rgba(100, 160, 255, 0.2) !important;
  border-radius: 8px !important;
  box-shadow: 0 0 30px rgba(0,100,255,0.3) !important;
}
.supervisor-staff-modal .ant-modal-header {
  background: linear-gradient(90deg, rgba(30, 60, 110, 0.6) 0%, rgba(20, 40, 80, 0.4) 100%) !important;
  border-bottom: 2px solid rgba(100, 160, 255, 0.3) !important;
  border-radius: 8px 8px 0 0 !important;
  padding: 16px 24px !important;
}
.supervisor-staff-modal .ant-modal-title {
  color: #e0e8f0 !important;
  font-size: 18px !important;
  font-weight: 700 !important;
  text-shadow: 0 0 10px rgba(100, 160, 255, 0.5);
}
.supervisor-staff-modal .ant-modal-close {
  color: rgba(255, 255, 255, 0.6) !important;
}
.supervisor-staff-modal .ant-modal-close:hover {
  color: #fff !important;
}
.supervisor-staff-modal .ant-modal-body {
  background: transparent !important;
  padding: 16px !important;
}
.supervisor-staff-modal .supervisor-staff-table-wrapper {
  background: rgba(13, 27, 51, 0.6);
  border-radius: 4px;
  padding: 12px;
}
.supervisor-staff-modal .ant-table {
  background: transparent !important;
  color: rgba(255, 255, 255, 0.9) !important;
}
.supervisor-staff-modal .ant-table-container {
  background: transparent !important;
}
.supervisor-staff-modal .ant-table-thead > tr > th {
  background: linear-gradient(180deg, rgba(30, 60, 110, 0.8) 0%, rgba(20, 40, 80, 0.6) 100%) !important;
  color: #fff !important;
  border-bottom: 2px solid rgba(100, 160, 255, 0.3) !important;
  font-size: 15px !important;
  font-weight: 600 !important;
  padding: 12px 8px !important;
  text-align: center !important;
}
.supervisor-staff-modal .ant-table-tbody > tr > td {
  background: transparent !important;
  border-bottom: 1px solid rgba(100, 160, 255, 0.1) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  font-size: 14px !important;
  padding: 10px 8px !important;
}
.supervisor-staff-modal .ant-table-tbody > tr:hover > td {
  background: rgba(91, 143, 249, 0.15) !important;
}
.supervisor-staff-modal .ant-table-cell-fix-right,
.supervisor-staff-modal .ant-table-cell-fix-left {
  background: rgba(13, 27, 51, 0.6) !important;
}
.supervisor-staff-modal .ant-table-thead > tr > th.ant-table-cell-fix-right,
.supervisor-staff-modal .ant-table-thead > tr > th.ant-table-cell-fix-left {
  background: linear-gradient(180deg, rgba(30, 60, 110, 0.8) 0%, rgba(20, 40, 80, 0.6) 100%) !important;
}
.supervisor-staff-modal .ant-table-placeholder {
  background: transparent !important;
}
.supervisor-staff-modal .ant-empty-description {
  color: rgba(255, 255, 255, 0.5) !important;
}
/* 分页器样式 */
.supervisor-staff-modal .ant-pagination {
  margin-top: 16px !important;
}
.supervisor-staff-modal .ant-pagination-item {
  background: rgba(30, 60, 110, 0.4) !important;
  border-color: rgba(100, 160, 255, 0.3) !important;
}
.supervisor-staff-modal .ant-pagination-item a {
  color: rgba(255, 255, 255, 0.8) !important;
}
.supervisor-staff-modal .ant-pagination-item-active {
  background: rgba(91, 143, 249, 0.3) !important;
  border-color: #5b8ff9 !important;
}
.supervisor-staff-modal .ant-pagination-item-active a {
  color: #fff !important;
}
.supervisor-staff-modal .ant-pagination-prev button,
.supervisor-staff-modal .ant-pagination-next button {
  background: rgba(30, 60, 110, 0.4) !important;
  border-color: rgba(100, 160, 255, 0.3) !important;
  color: rgba(255, 255, 255, 0.8) !important;
}
/* 滚动条样式 */
.supervisor-staff-modal .ant-table-body::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.supervisor-staff-modal .ant-table-body::-webkit-scrollbar-thumb {
  background: rgba(100, 160, 255, 0.4);
  border-radius: 3px;
}
.supervisor-staff-modal .ant-table-body::-webkit-scrollbar-track {
  background: transparent;
}

/* ===== 企业模块从业人员列表弹窗样式 - 与公安交警人员列表相同 ===== */
.enterprise-staff-modal .ant-modal-content {
  background: linear-gradient(180deg, #0a1628 0%, #0d1f3c 100%) !important;
  border: 1px solid rgba(100, 160, 255, 0.2) !important;
  border-radius: 8px !important;
  box-shadow: 0 0 30px rgba(0,100,255,0.3) !important;
}
.enterprise-staff-modal .ant-modal-header {
  background: linear-gradient(90deg, rgba(30, 60, 110, 0.6) 0%, rgba(20, 40, 80, 0.4) 100%) !important;
  border-bottom: 2px solid rgba(100, 160, 255, 0.3) !important;
  border-radius: 8px 8px 0 0 !important;
  padding: 16px 24px !important;
}
.enterprise-staff-modal .ant-modal-title {
  color: #e0e8f0 !important;
  font-size: 18px !important;
  font-weight: 700 !important;
  text-shadow: 0 0 10px rgba(100, 160, 255, 0.5);
}
.enterprise-staff-modal .ant-modal-close {
  color: rgba(255, 255, 255, 0.6) !important;
}
.enterprise-staff-modal .ant-modal-close:hover {
  color: #fff !important;
}
.enterprise-staff-modal .ant-modal-body {
  background: transparent !important;
  padding: 16px !important;
}
.enterprise-staff-modal .enterprise-staff-table-wrapper {
  background: rgba(13, 27, 51, 0.6);
  border-radius: 4px;
  padding: 12px;
}
.enterprise-staff-modal .ant-table {
  background: transparent !important;
  color: rgba(255, 255, 255, 0.9) !important;
}
.enterprise-staff-modal .ant-table-container {
  background: transparent !important;
}
.enterprise-staff-modal .ant-table-thead > tr > th {
  background: linear-gradient(180deg, rgba(30, 60, 110, 0.8) 0%, rgba(20, 40, 80, 0.6) 100%) !important;
  color: #fff !important;
  border-bottom: 2px solid rgba(100, 160, 255, 0.3) !important;
  font-size: 15px !important;
  font-weight: 600 !important;
  padding: 12px 8px !important;
  text-align: center !important;
}
.enterprise-staff-modal .ant-table-tbody > tr > td {
  background: transparent !important;
  border-bottom: 1px solid rgba(100, 160, 255, 0.1) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  font-size: 14px !important;
  padding: 10px 8px !important;
}
.enterprise-staff-modal .ant-table-tbody > tr:hover > td {
  background: rgba(91, 143, 249, 0.15) !important;
}
.enterprise-staff-modal .ant-table-cell-fix-right,
.enterprise-staff-modal .ant-table-cell-fix-left {
  background: rgba(13, 27, 51, 0.6) !important;
}
.enterprise-staff-modal .ant-table-thead > tr > th.ant-table-cell-fix-right,
.enterprise-staff-modal .ant-table-thead > tr > th.ant-table-cell-fix-left {
  background: linear-gradient(180deg, rgba(30, 60, 110, 0.8) 0%, rgba(20, 40, 80, 0.6) 100%) !important;
}
.enterprise-staff-modal .ant-table-placeholder {
  background: transparent !important;
}
.enterprise-staff-modal .ant-empty-description {
  color: rgba(255, 255, 255, 0.5) !important;
}
/* 分页器样式 */
.enterprise-staff-modal .ant-pagination {
  margin-top: 16px !important;
}
.enterprise-staff-modal .ant-pagination-item {
  background: rgba(30, 60, 110, 0.4) !important;
  border-color: rgba(100, 160, 255, 0.3) !important;
}
.enterprise-staff-modal .ant-pagination-item a {
  color: rgba(255, 255, 255, 0.8) !important;
}
.enterprise-staff-modal .ant-pagination-item-active {
  background: rgba(91, 143, 249, 0.3) !important;
  border-color: #5b8ff9 !important;
}
.enterprise-staff-modal .ant-pagination-item-active a {
  color: #fff !important;
}
.enterprise-staff-modal .ant-pagination-prev button,
.enterprise-staff-modal .ant-pagination-next button {
  background: rgba(30, 60, 110, 0.4) !important;
  border-color: rgba(100, 160, 255, 0.3) !important;
  color: rgba(255, 255, 255, 0.8) !important;
}
/* 滚动条样式 */
.enterprise-staff-modal .ant-table-body::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.enterprise-staff-modal .ant-table-body::-webkit-scrollbar-thumb {
  background: rgba(100, 160, 255, 0.4);
  border-radius: 3px;
}
.enterprise-staff-modal .ant-table-body::-webkit-scrollbar-track {
  background: transparent;
}
/* 操作链接样式 */
.enterprise-staff-modal .action-link {
  color: #5b8ff9 !important;
  cursor: pointer;
  text-decoration: none;
}
.enterprise-staff-modal .action-link:hover {
  color: #7ba7ff !important;
  text-decoration: underline;
}
/* 状态标签样式 */
.enterprise-staff-modal .status-valid {
  color: #52c41a;
  font-weight: 500;
}
.enterprise-staff-modal .status-expired {
  color: #ff4d4f;
  font-weight: 500;
}

/* ===== 企业单位查看详情弹窗样式 - 全局 ===== */
.enterprise-detail-modal .ant-modal-content {
  background: #0d1b33 !important;
  border: 1px solid rgba(100, 160, 255, 0.2) !important;
  border-radius: 8px !important;
}
.enterprise-detail-modal .ant-modal-header {
  background: #0d1b33 !important;
  border-bottom: 1px solid rgba(100, 160, 255, 0.15) !important;
  border-radius: 8px 8px 0 0 !important;
}
.enterprise-detail-modal .ant-modal-title {
  color: #e0e8f0 !important;
  font-size: 18px !important;
  font-weight: 700 !important;
}
.enterprise-detail-modal .ant-modal-close {
  color: rgba(255, 255, 255, 0.6) !important;
}
.enterprise-detail-modal .ant-modal-close:hover {
  color: #fff !important;
}
.enterprise-detail-modal .ant-modal-body {
  background: #0d1b33 !important;
  padding: 20px 24px !important;
}
/* 安全评估详情弹窗操作链接样式 */
.assessment-detail-modal .action-links {
  white-space: nowrap;
}
.assessment-detail-modal .action-link {
  color: #5b8ff9 !important;
  cursor: pointer;
  text-decoration: none;
}
.assessment-detail-modal .action-link:hover {
  color: #7ba7ff !important;
  text-decoration: underline;
}
.assessment-detail-modal .action-divider {
  color: rgba(255, 255, 255, 0.25);
  margin: 0 6px;
}
/* 安全评估详情弹窗指标行（应评数/已评数/评估覆盖率） */
.assessment-detail-modal .assessment-stat-row {
  display: flex;
  align-items: center;
  gap: 40px;
  padding: 10px 16px;
  margin-bottom: 12px;
  background: rgba(13, 31, 60, 0.9);
  border: 1px solid rgba(100, 160, 255, 0.25);
  border-radius: 6px;
}
.assessment-detail-modal .assessment-stat-item {
  display: flex;
  align-items: baseline;
  gap: 10px;
  &.clickable {
    cursor: pointer;
    transition: all 0.3s ease;
    padding: 4px 8px;
    border-radius: 4px;
    &:hover { background: rgba(100, 160, 255, 0.1); }
    &.active {
      background: linear-gradient(135deg, rgba(91,143,249,0.2), rgba(109,200,236,0.2));
      border: 1px solid rgba(100,160,255,0.3);
    }
  }
}
/* 未评数页签样式 - 左对齐 */
.assessment-unassessed-tabs-left {
  display: flex; gap: 0; margin-bottom: 12px; justify-content: flex-start;
  background: rgba(10,22,40,0.6); border: 1px solid rgba(100,160,255,0.2);
  border-radius: 4px; overflow: hidden; width: fit-content;
  .unassessed-tab {
    padding: 6px 20px; font-size: 13px; color: rgba(255,255,255,0.6);
    background: transparent; border: none;
    cursor: pointer; transition: all 0.3s ease;
    white-space: nowrap;
    &:hover { color: rgba(255,255,255,0.9); background: rgba(100,160,255,0.1); }
    &.active {
      color: #fff; background: linear-gradient(135deg, rgba(91,143,249,0.4), rgba(109,200,236,0.4));
      font-weight: 600;
    }
  }
}
.assessment-detail-modal .assessment-stat-label {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  text-shadow: 0 0 6px rgba(0, 180, 255, 0.4);
}
.assessment-detail-modal .assessment-stat-value {
  font-size: 26px;
  font-weight: 700;
  font-family: 'DIN Alternate', 'Bahnschrift', 'Arial', sans-serif;
  text-shadow: 0 0 10px rgba(0, 180, 255, 0.35);
  &.blue { color: #6ea6ff; }
  &.green { color: #6fe0b2; }
  &.cyan { color: #33e6ff; }
  &.orange { color: #ff9845; }
}
/* 安全评估详情弹窗下拉弹层深色样式 */
.assessment-dark-dropdown {
  background: #0d1f3c !important;
  .ant-select-item {
    color: rgba(255, 255, 255, 0.75) !important;
    &:hover { background: rgba(91, 143, 249, 0.12) !important; }
    &.ant-select-item-active { background: rgba(91, 143, 249, 0.15) !important; }
    &.ant-select-item-selected { color: #5b8ff9 !important; background: rgba(91, 143, 249, 0.08) !important; }
  }
  .ant-select-item-option-content { color: rgba(255, 255, 255, 0.75) !important; }
  .ant-empty-description { color: rgba(255, 255, 255, 0.45) !important; }
}
/* 详情弹窗中的Tag标签 */
.enterprise-detail-modal .ant-tag {
  background: transparent !important;
  border-color: currentColor !important;
}
.enterprise-detail-modal .ant-tag-green {
  color: #5ad8a6 !important;
  border-color: #5ad8a6 !important;
}
.enterprise-detail-modal .ant-tag-red {
  color: #e86452 !important;
  border-color: #e86452 !important;
}
.enterprise-detail-modal .ant-tag-blue {
  color: #5b8ff9 !important;
  border-color: #5b8ff9 !important;
}
.enterprise-detail-modal .ant-tag-default {
  color: rgba(255, 255, 255, 0.5) !important;
  border-color: rgba(255, 255, 255, 0.3) !important;
}
/* 详情弹窗内容区域 */
.enterprise-detail-modal .enterprise-detail-content {
  background: transparent !important;
}
/* 详情弹窗的detail-grid布局 - 必须完整定义 */
.enterprise-detail-modal .detail-grid {
  display: grid !important;
  grid-template-columns: repeat(2, 1fr) !important;
  gap: 14px 20px !important;
  margin-bottom: 16px !important;
  background: transparent !important;
}
.enterprise-detail-modal .detail-grid .grid-item {
  display: flex !important;
  flex-direction: column !important;
  gap: 6px !important;
  background: transparent !important;
}
.enterprise-detail-modal .detail-grid .grid-item.full {
  grid-column: 1 / -1 !important;
}
.enterprise-detail-modal .detail-grid .grid-item label {
  font-size: 17px !important;
  color: rgba(255, 255, 255, 0.7) !important;
  font-weight: 500 !important;
  margin-bottom: 0 !important;
}
.enterprise-detail-modal .detail-grid .grid-item span {
  font-size: 17px !important;
  color: #fff !important;
  display: flex !important;
  align-items: center !important;
  gap: 4px !important;
}

/* ===== 地图上方指标模块样式 ===== */
.map-indicator-modules {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
  padding: 0 4px;
  position: relative;
  z-index: 10;
}

/* 列表视图下地图外部指标模块 */
.map-indicator-modules-outside {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
  padding: 0;
}

.indicator-module {
  flex: 1;
  background: rgba(0, 20, 40, 0.4);
  border: 1px solid rgba(0, 180, 255, 0.3);
  border-radius: 6px;
  padding: 10px 12px;
  min-width: 0;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.indicator-active,
  &.module-highlighted {
    border: 2px solid #00b4ff;
    box-shadow: 0 0 20px rgba(0, 180, 255, 0.5), inset 0 0 20px rgba(0, 180, 255, 0.1);
    background: linear-gradient(135deg, rgba(0, 180, 255, 0.15) 0%, rgba(0, 180, 255, 0.05) 100%);
  }
}

/* 总体态势页左右卡片高亮 */
.trend-clickable-card {
  cursor: pointer;
  transition: all 0.3s ease;
}
.trend-card-highlighted {
  border: 2px solid #00b4ff !important;
  box-shadow: 0 0 20px rgba(0, 180, 255, 0.5), inset 0 0 20px rgba(0, 180, 255, 0.1) !important;
  background: linear-gradient(135deg, rgba(0, 180, 255, 0.1) 0%, rgba(0, 180, 255, 0.05) 100%) !important;
}

.module-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid rgba(0, 180, 255, 0.2);
}
.module-title {
  font-size: 17px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 1px;
}
.module-sub-tabs {
  display: flex;
  gap: 6px;
  .module-sub-tab {
    padding: 2px 10px;
    font-size: 13px;
    border-radius: 3px;
    cursor: pointer;
    color: rgba(255,255,255,0.5);
    background: rgba(255,255,255,0.06);
    transition: all 0.2s;
    &.active { color: #fff; background: #5b8ff9; }
    &:hover:not(.active) { color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.1); }
  }
}

.module-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

/* 设施概况竖向排列 */
.module-stats-vertical {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.module-stats-vertical .stat-item {
  width: 100%;
  min-width: auto;
}

.indicator-side-by-side {
  display: flex;
  align-items: stretch;
  gap: 0;
}
.module-stats-group {
  flex: 1;
  padding: 0 12px;
}
.module-stats-title {
  font-size: 15px;
  font-weight: 600;
  color: rgba(255,255,255,0.85);
  margin-bottom: 6px;
  letter-spacing: 0.5px;
}
.module-stats-divider {
  width: 1px;
  background: rgba(0, 180, 255, 0.2);
  margin: 4px 0;
}

.module-stats .stat-item {
  flex: 1;
  min-width: 80px;
}

.module-stats .stat-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 4px;
}

.module-stats .stat-value {
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  
  &.blue { color: #5b8ff9; }
  &.cyan { color: #5ad8a6; }
  &.green { color: #5ad8a6; }
  
  .stat-unit {
    font-size: 13px;
    font-weight: 400;
    margin-left: 2px;
    opacity: 0.8;
  }
}

/* ===== 安全隐患排查整治页面模块样式 ===== */
.hazard-module-card {
  height: auto !important;
  overflow-y: visible !important;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.module-highlighted {
    border: 2px solid #00b4ff;
    box-shadow: 0 0 20px rgba(0, 180, 255, 0.5), inset 0 0 20px rgba(0, 180, 255, 0.1);
    background: linear-gradient(135deg, rgba(0, 180, 255, 0.1) 0%, rgba(0, 180, 255, 0.05) 100%);
  }
}

/* 新建项目卡片样式 */
.new-project-card {
  padding: 0;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  
  &.module-highlighted {
    border: 2px solid #00b4ff;
    box-shadow: 0 0 20px rgba(0, 180, 255, 0.5), inset 0 0 20px rgba(0, 180, 255, 0.1);
  }
}

.new-project-title {
  padding: 10px 16px;
  background: linear-gradient(90deg, rgba(91, 143, 249, 0.2) 0%, rgba(91, 143, 249, 0.1) 100%);
  border-bottom: 1px solid rgba(100, 160, 255, 0.2);
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 1px;
}

.new-project-stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
  padding: 8px;
  
  &.scrollable-grid {
    max-height: 280px;
    overflow-y: auto;
    
    /* 自定义滚动条样式 */
    &::-webkit-scrollbar {
      width: 6px;
    }
    
    &::-webkit-scrollbar-track {
      background: rgba(13, 31, 60, 0.3);
      border-radius: 3px;
    }
    
    &::-webkit-scrollbar-thumb {
      background: rgba(100, 160, 255, 0.4);
      border-radius: 3px;
      
      &:hover {
        background: rgba(100, 160, 255, 0.6);
      }
    }
  }
}

.new-stat-item {
  padding: 10px 12px;
  text-align: center;
  border: 1px solid rgba(100, 160, 255, 0.1);
  background: rgba(13, 31, 60, 0.4);
  
  &.full-width {
    grid-column: 1 / -1;
  }
}

.new-stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 6px;
}

.new-stat-value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
}

.new-stat-value.blue {
  color: #5b8ff9;
}

.new-stat-value.cyan {
  color: #00d4ff;
}

.new-stat-value.green {
  color: #3ddc84;
}

.new-stat-value.yellow {
  color: #ffd666;
}

.new-stat-value.orange {
  color: #ff9f43;
}

.new-stat-value.red {
  color: #ff6b6b;
}

.new-stat-value.pink {
  color: #ff69b4;
}

.new-stat-unit {
  font-size: 12px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.5);
  margin-left: 2px;
}

/* 详情按钮样式 */
.detail-btn {
  color: #00b4ff !important;
  font-size: 15px;
  padding: 0 8px;
  height: 24px;
  line-height: 24px;
  
  &:hover {
    color: #4a9eff !important;
  }
}

/* 静态详情按钮样式（不可点击） */
.static-detail-btn {
  color: rgba(255, 255, 255, 0.6) !important;
  cursor: default;
  pointer-events: none;
}

/* 项目管理页面 - 模块标题高亮样式 */
.hazard-module-title {
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.module-highlighted {
    color: #00b4ff;
    text-shadow: 0 0 10px rgba(0, 180, 255, 0.8);
    font-weight: 700;
  }
}

.hazard-section {
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(0, 180, 255, 0.15);
  
  &:last-child {
    margin-bottom: 0;
    padding-bottom: 0;
    border-bottom: none;
  }
}

.hazard-sub-title {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 6px;
  font-weight: 500;
}

.stat-grid {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.stat-block {
  flex: 1;
  background: rgba(0, 20, 40, 0.3);
  border-radius: 4px;
  padding: 8px;
  text-align: center;
  
  .stat-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.6);
    margin-bottom: 4px;
  }
  
  .stat-value {
    font-size: 36px;
    font-weight: 700;
    
    &.blue { color: #5b8ff9; }
    &.cyan { color: #5ad8a6; }
    &.green { color: #5ad8a6; }
    &.orange { color: #fca510; }
    &.yellow { color: #ffd700; }
    &.red { color: #ff4d4f; }
    
    .stat-unit {
      font-size: 12px;
      font-weight: 400;
      margin-left: 2px;
      opacity: 0.8;
    }
  }
}

.chart-small {
  width: 100%;
  height: 160px;
  margin-top: 8px;
}

.monitor-left,
.monitor-right {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.monitor-center {
  position: relative;
}

.monitor-map-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.monitor-map-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid rgba(0, 180, 255, 0.2);
  background: rgba(0, 20, 40, 0.3);
}

.map-layer-tabs {
  display: flex;
  gap: 8px;
}

.layer-tab {
  padding: 4px 12px;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
  
  &.active {
    color: #fff;
    background: rgba(0, 180, 255, 0.3);
  }
  
  &:hover {
    color: #fff;
    background: rgba(0, 180, 255, 0.2);
  }
  
  &.disabled {
    cursor: not-allowed;
    opacity: 0.4;
    pointer-events: none;
    
    &:hover {
      background: transparent;
      color: rgba(255, 255, 255, 0.7);
    }
  }
}

.map-type-toggle {
  display: flex;
  gap: 8px;
  font-size: 15px;
  
  span {
    padding: 4px 8px;
    cursor: pointer;
    color: rgba(255, 255, 255, 0.7);
    border-radius: 4px;
    transition: all 0.3s;
    
    &.active {
      color: #fff;
      background: rgba(0, 180, 255, 0.3);
    }
    
    &:hover {
      color: #fff;
      background: rgba(0, 180, 255, 0.2);
    }
  }
}

.map-selector {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  background: rgba(0, 20, 40, 0.5);
  border: 1px solid rgba(0, 180, 255, 0.3);
  border-radius: 4px;
  cursor: pointer;
  min-width: 120px;
  
  .selector-text {
    font-size: 15px;
    color: #fff;
  }
  
  .selector-arrow {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.7);
    transition: transform 0.3s;
    
    &.open {
      transform: rotate(180deg);
    }
  }
  
  .city-dropdown {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    margin-top: 4px;
    background: rgba(10, 30, 50, 0.95);
    border: 1px solid rgba(0, 180, 255, 0.3);
    border-radius: 4px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 100;
    
    .dropdown-item {
      padding: 8px 12px;
      font-size: 15px;
      color: rgba(255, 255, 255, 0.8);
      cursor: pointer;
      transition: all 0.3s;
      
      &:hover {
        background: rgba(0, 180, 255, 0.2);
        color: #fff;
      }
      
      &.active {
        background: rgba(0, 180, 255, 0.3);
        color: #fff;
      }
    }
  }
}

.map-legend {
  position: absolute;
  bottom: 12px;
  left: 12px;
  right: 12px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  pointer-events: none;
}

.legend-checkbox-panel {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  pointer-events: auto;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  
  .custom-checkbox {
    width: 14px;
    height: 14px;
    border: 1px solid rgba(0, 180, 255, 0.5);
    border-radius: 2px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s;
    
    &.checked {
      background: rgba(0, 180, 255, 0.3);
      border-color: #00b4ff;
    }
    
    .check-icon {
      width: 10px;
      height: 10px;
    }
  }
  
  .legend-line {
    width: 20px;
    height: 3px;
    border-radius: 2px;
  }
  
  .checkbox-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.8);
  }
}

.legend-control-panel {
  pointer-events: auto;
}

.sub-layer-btns {
  display: flex;
  gap: 8px;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
  
  &.selected {
    color: #fff;
    background: rgba(0, 180, 255, 0.3);
  }
  
  &:hover {
    color: #fff;
    background: rgba(0, 180, 255, 0.2);
  }
  
  .radio-dot {
    width: 8px;
    height: 8px;
    border: 1px solid currentColor;
    border-radius: 50%;
  }
}

/* ===== 桥梁列表弹窗样式 - 全局 ===== */
.bridge-list-modal .ant-modal-content {
  background: linear-gradient(180deg, #0d1f3c 0%, #0a1628 100%) !important;
  border: 1px solid rgba(0, 180, 255, 0.3) !important;
  box-shadow: 0 0 20px rgba(0, 180, 255, 0.2), inset 0 0 30px rgba(0, 180, 255, 0.05) !important;
  border-radius: 8px !important;
}

.bridge-list-modal .ant-modal-header {
  background: transparent !important;
  border-bottom: 2px solid rgba(0, 180, 255, 0.3) !important;
  padding: 16px 24px !important;
  position: relative;
}

.bridge-list-modal .ant-modal-header::before {
  content: '';
  position: absolute;
  left: 0;
  bottom: -2px;
  width: 100px;
  height: 2px;
  background: linear-gradient(90deg, #00b4ff 0%, transparent 100%);
}

.bridge-list-modal .ant-modal-title {
  color: #fff !important;
  font-size: 22px !important;
  font-weight: 600 !important;
  text-shadow: 0 0 10px rgba(0, 180, 255, 0.5) !important;
}

.bridge-list-modal .ant-modal-close {
  color: rgba(255, 255, 255, 0.7) !important;
}

.bridge-list-modal .ant-modal-close:hover {
  color: #fff !important;
}

.bridge-list-modal .ant-modal-body {
  padding: 20px 24px !important;
  background: transparent !important;
}

/* 表格样式 */
.bridge-list-modal .ant-table {
  background: transparent !important;
  color: #fff !important;
}

.bridge-list-modal .ant-table-thead > tr > th {
  background: linear-gradient(180deg, rgba(0, 180, 255, 0.25) 0%, rgba(0, 180, 255, 0.15) 100%) !important;
  color: #fff !important;
  font-weight: 600 !important;
  font-size: 17px !important;
  border-bottom: 2px solid rgba(0, 180, 255, 0.4) !important;
  text-shadow: 0 0 8px rgba(0, 180, 255, 0.3) !important;
  padding: 12px 16px !important;
}

.bridge-list-modal .ant-table-tbody > tr {
  background: transparent !important;
  transition: all 0.3s ease;
}

.bridge-list-modal .ant-table-tbody > tr:nth-child(even) {
  background: rgba(0, 180, 255, 0.03) !important;
}

.bridge-list-modal .ant-table-tbody > tr:hover {
  background: linear-gradient(90deg, rgba(0, 180, 255, 0.15) 0%, rgba(0, 180, 255, 0.05) 100%) !important;
}

.bridge-list-modal .ant-table-tbody > tr:hover > td {
  color: #fff !important;
  text-shadow: 0 0 5px rgba(0, 180, 255, 0.3) !important;
}

.bridge-list-modal .ant-table-tbody > tr > td {
  border-bottom: 1px solid rgba(0, 180, 255, 0.2) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  font-size: 17px !important;
  padding: 12px 16px !important;
  transition: all 0.3s ease;
}

.bridge-list-modal .ant-table-tbody > tr:last-child > td {
  border-bottom: none !important;
}

/* 分页器样式 */
.bridge-list-modal .ant-table-pagination {
  margin-top: 16px !important;
  padding: 12px 0 !important;
  border-top: 1px solid rgba(0, 180, 255, 0.2) !important;
}

.bridge-list-modal .ant-pagination-item,
.bridge-list-modal .ant-pagination-prev,
.bridge-list-modal .ant-pagination-next {
  background: rgba(0, 180, 255, 0.1) !important;
  border: 1px solid rgba(0, 180, 255, 0.3) !important;
  border-radius: 4px !important;
  transition: all 0.3s ease;
}

.bridge-list-modal .ant-pagination-item a,
.bridge-list-modal .ant-pagination-prev a,
.bridge-list-modal .ant-pagination-next a {
  color: rgba(255, 255, 255, 0.8) !important;
}

.bridge-list-modal .ant-pagination-item:hover,
.bridge-list-modal .ant-pagination-prev:hover,
.bridge-list-modal .ant-pagination-next:hover {
  background: rgba(0, 180, 255, 0.2) !important;
  border-color: rgba(0, 180, 255, 0.5) !important;
}

.bridge-list-modal .ant-pagination-item:hover a,
.bridge-list-modal .ant-pagination-prev:hover a,
.bridge-list-modal .ant-pagination-next:hover a {
  color: #fff !important;
}

.bridge-list-modal .ant-pagination-item.ant-pagination-item-active {
  background: linear-gradient(135deg, rgba(0, 180, 255, 0.4) 0%, rgba(0, 180, 255, 0.2) 100%) !important;
  border-color: #00b4ff !important;
  box-shadow: 0 0 10px rgba(0, 180, 255, 0.3) !important;
}

.bridge-list-modal .ant-pagination-item.ant-pagination-item-active a {
  color: #fff !important;
  font-weight: 600 !important;
}

.bridge-list-modal .ant-pagination-total-text {
  color: rgba(255, 255, 255, 0.7) !important;
  font-size: 17px !important;
}

.bridge-list-modal .ant-pagination-options .ant-select-selector {
  background: rgba(0, 180, 255, 0.1) !important;
  border: 1px solid rgba(0, 180, 255, 0.3) !important;
  color: rgba(255, 255, 255, 0.8) !important;
}

.bridge-list-modal .ant-pagination-options .ant-select-selection-item {
  color: rgba(255, 255, 255, 0.8) !important;
}

/* ===== 项目详情弹窗样式 ===== */
/* ===== 项目详情弹窗样式 - 全局 ===== */
.project-detail-modal .ant-modal-content {
  background: linear-gradient(180deg, #0a1628 0%, #0d1f3c 100%) !important;
  border: 1px solid rgba(100,160,255,0.2) !important;
  box-shadow: 0 0 30px rgba(0,100,255,0.3) !important;
}

.project-detail-modal .ant-modal-header {
  background: transparent !important;
  border-bottom: 1px solid rgba(100,160,255,0.2) !important;
  padding: 16px 24px !important;
}

.project-detail-modal .ant-modal-title {
  color: #fff !important;
  font-size: 22px !important;
  font-weight: bold !important;
}

.project-detail-modal .ant-modal-close {
  color: rgba(255,255,255,0.7) !important;
}

.project-detail-modal .ant-modal-close:hover {
  color: #fff !important;
}

.project-detail-modal .ant-modal-body {
  padding: 24px !important;
  max-height: calc(100vh - 200px) !important;
  overflow-y: auto !important;
  background: transparent !important;
}

/* 项目详情弹窗中的可编辑输入框（高优先级） */
.project-detail-modal .editable-input {
  width: 100% !important;
  padding: 6px 10px !important;
  background: rgba(255, 255, 255, 0.08) !important;
  border: 1px solid rgba(91, 143, 249, 0.4) !important;
  border-radius: 4px !important;
  color: #e0e8f5 !important;
  font-size: 14px !important;
  text-align: center !important;
  box-sizing: border-box !important;
}

.project-detail-modal .editable-input:focus {
  outline: none !important;
  border-color: #5b8ff9 !important;
  background: rgba(255, 255, 255, 0.12) !important;
  box-shadow: 0 0 8px rgba(91, 143, 249, 0.3) !important;
}

.project-detail-modal .editable-input::placeholder {
  color: rgba(255, 255, 255, 0.35) !important;
}

.project-detail-content {
  color: rgba(255, 255, 255, 0.9);
}

.detail-section {
  margin-bottom: 24px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

// 深色底区块样式
.detail-section-dark {
  background: rgba(13, 31, 60, 0.8);
  border: 1px solid rgba(91, 143, 249, 0.3);
  border-radius: 6px;
  padding: 20px;
  
  .section-title {
    color: #8ab4f8;
    border-left-color: #8ab4f8;
    text-shadow: 0 0 10px rgba(138, 180, 248, 0.5);
  }
  
  .detail-table {
    thead th {
      background: rgba(91, 143, 249, 0.15);
      color: #8ab4f8;
    }
    
    tbody tr {
      background: rgba(13, 31, 60, 0.5);
      
      &:hover {
        background: rgba(91, 143, 249, 0.1);
      }
    }
  }
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  margin: 0 0 16px 0;
  padding-left: 12px;
  border-left: 3px solid #5b8ff9;
  text-shadow: 0 0 10px rgba(91, 143, 249, 0.5);
}

// 可折叠的section标题（已废弃，改用表格内展开）
.section-title-collapsible {
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  user-select: none;
  
  &:hover {
    color: #8ab4f8;
  }
  
  .expand-icon {
    font-size: 20px;
    font-weight: bold;
    color: #5b8ff9;
    margin-left: 8px;
  }
}

// 展开/收起单元格
.expand-cell {
  cursor: pointer;
  text-align: center;
  vertical-align: middle;
  user-select: none;
  
  &:hover {
    background: rgba(91, 143, 249, 0.1);
  }
  
  .expand-toggle {
    display: inline-block;
    width: 20px;
    height: 20px;
    line-height: 20px;
    text-align: center;
    font-size: 16px;
    font-weight: bold;
    color: #5b8ff9;
    border: 1px solid rgba(91, 143, 249, 0.5);
    border-radius: 3px;
    background: rgba(91, 143, 249, 0.1);
    
    &:hover {
      background: rgba(91, 143, 249, 0.2);
      border-color: #5b8ff9;
    }
  }
}

// 进度子表格（深色底）
.progress-sub-table {
  margin-top: 16px;
  background: rgba(13, 31, 60, 0.8);
  border: 1px solid rgba(91, 143, 249, 0.3);
  border-radius: 6px;
  padding: 16px;
  
  .detail-table {
    thead th {
      background: rgba(91, 143, 249, 0.15);
      color: #8ab4f8;
    }
    
    tbody tr {
      background: rgba(13, 31, 60, 0.5);
      
      &:hover {
        background: rgba(91, 143, 249, 0.1);
      }
    }
  }
}

.detail-row {
  display: flex;
  gap: 24px;
  margin-bottom: 12px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.detail-field {
  flex: 1;
  display: flex;
  align-items: center;
  min-height: 32px;
}

.field-label {
  color: rgba(255, 255, 255, 0.6);
  font-size: 17px;
  white-space: nowrap;
  min-width: 120px;
}

.field-value {
  color: #fff;
  font-size: 17px;
  
  &.link {
    color: #5b8ff9;
    cursor: pointer;
    text-decoration: underline;
    
    &:hover {
      color: #67b3ff;
      text-shadow: 0 0 8px rgba(91, 143, 249, 0.5);
    }
  }
}

.progress-table-wrapper {
  border-radius: 6px;
  overflow: hidden;
}

.detail-table {
  width: 100%;
  border-collapse: collapse;
  
  thead {
    tr {
      background: linear-gradient(180deg, rgba(64,158,255,0.15) 0%, rgba(10,22,40,0.9) 100%);
    }
    
    th {
      padding: 12px 16px;
      text-align: left;
      color: rgba(255, 255, 255, 0.95);
      font-size: 17px;
      font-weight: bold;
      border-bottom: 2px solid rgba(64,158,255,0.3);
      text-shadow: 0 0 8px rgba(64,158,255,0.3);
    }
  }
  
  tbody {
    tr {
      background: transparent;
      transition: all 0.3s ease;
      
      &:hover {
        background: linear-gradient(90deg, rgba(64,158,255,0.1) 0%, rgba(64,158,255,0.05) 100%);
        box-shadow: inset 0 0 15px rgba(64,158,255,0.1);
      }
    }
    
    td {
      padding: 12px 16px;
      color: rgba(255, 255, 255, 0.9);
      font-size: 17px;
      border-bottom: 1px solid rgba(64,158,255,0.15);
    }
  }
}

/* ===== 项目地图图例样式 ===== */
.project-map-legend {
  position: absolute;
  bottom: 12px;
  left: 12px;
  background: rgba(10, 22, 40, 0.85);
  border: 1px solid rgba(100, 160, 255, 0.3);
  border-radius: 6px;
  padding: 12px 16px;
  z-index: 100;
  backdrop-filter: blur(8px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.legend-title {
  font-size: 17px;
  font-weight: bold;
  color: #fff;
  margin-bottom: 8px;
  text-shadow: 0 0 8px rgba(100, 160, 255, 0.5);
}

.legend-items {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px 12px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.9);
  white-space: nowrap;
}

.legend-line {
  width: 24px;
  height: 4px;
  border-radius: 2px;
  flex-shrink: 0;
}

.legend-line.road-ops { background: #5b8ff9; }
.legend-line.bridge-ops { background: #5ad8a6; }
.legend-line.tunnel-ops { background: #f6bd16; }
.legend-line.road-new { background: #e86452; }
.legend-line.bridge-new { background: #6dc8ec; }
.legend-line.tunnel-new { background: #945fb9; }

/* 复盘案例详情弹窗样式（全局，不使用scoped） */
.case-detail-modal .ant-modal-content {
  background: linear-gradient(180deg, #0d1f3c 0%, #0a1628 100%) !important;
  border: 1px solid rgba(91, 143, 249, 0.5);
  box-shadow: 0 0 40px rgba(91, 143, 249, 0.3), inset 0 0 60px rgba(91, 143, 249, 0.05);
  border-radius: 8px;
}

.case-detail-modal .ant-modal-header {
  background: transparent;
  border-bottom: 1px solid rgba(91, 143, 249, 0.3);
  padding: 16px 24px;
  margin-bottom: 0;
}

.case-detail-modal .ant-modal-title {
  color: #fff;
  font-size: 22px;
  font-weight: bold;
  text-shadow: 0 0 10px rgba(91, 143, 249, 0.5);
}

.case-detail-modal .ant-modal-close-x {
  color: #8ab4f8;
}

.case-detail-modal .ant-modal-close-x:hover {
  color: #00e5ff;
}

.case-detail-modal .ant-modal-body {
  padding: 24px;
}

/* 新增弹窗表单样式 */
.case-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 24px;
}

.case-form-item {
  display: flex;
  align-items: center;
}

.case-form-item-full {
  grid-column: 1 / -1;
}

.case-form-label {
  color: #8ab4f8;
  font-weight: bold;
  white-space: nowrap;
  min-width: 90px;
  flex-shrink: 0;
}

.case-form-input {
  flex: 1;
}

.case-form-input .ant-input,
.case-form-input .ant-input-affix-wrapper {
  background: rgba(26, 58, 92, 0.3);
  border-color: rgba(91, 143, 249, 0.3);
  color: #fff;
  &:hover, &:focus, &-focused {
    border-color: rgba(91, 143, 249, 0.6);
    background: rgba(26, 58, 92, 0.5);
  }
  &::placeholder {
    color: #a0b4d0;
  }
}

.case-form-select .ant-select-selector {
  background: rgba(26, 58, 92, 0.3) !important;
  border-color: rgba(91, 143, 249, 0.3) !important;
  color: #fff !important;
}

.case-form-select .ant-select-arrow {
  color: #8ab4f8 !important;
}

.case-form-textarea .ant-input {
  background: rgba(26, 58, 92, 0.3);
  border-color: rgba(91, 143, 249, 0.3);
  color: #fff;
  &:hover, &:focus {
    border-color: rgba(91, 143, 249, 0.6);
    background: rgba(26, 58, 92, 0.5);
  }
  &::placeholder {
    color: #a0b4d0;
  }
}

/* 时间轴新增行 */
.timeline-add-row {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  align-items: center;
}

.timeline-add-time {
  width: 200px;
}

.timeline-add-status {
  width: 120px;
}

.timeline-add-row .ant-input,
.timeline-add-row .ant-input-affix-wrapper {
  background: rgba(26, 58, 92, 0.3);
  border-color: rgba(91, 143, 249, 0.3);
  color: #fff;
  &::placeholder {
    color: #a0b4d0;
  }
  &:hover, &:focus, &-focused {
    border-color: rgba(91, 143, 249, 0.6);
  }
}

.timeline-add-status .ant-select-selector {
  background: rgba(26, 58, 92, 0.3) !important;
  border-color: rgba(91, 143, 249, 0.3) !important;
  color: #fff !important;
}

.timeline-add-status .ant-select-arrow {
  color: #8ab4f8 !important;
}

/* 时间轴编辑列表 */
.timeline-edit-list {
  max-height: 200px;
  overflow-y: auto;
  padding-left: 20px;
}

.timeline-edit-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px dashed rgba(91, 143, 249, 0.15);
}

.timeline-edit-time {
  font-size: 17px;
  color: #a0b4d0;
  white-space: nowrap;
  width: 160px;
  flex-shrink: 0;
}

.timeline-edit-status {
  font-size: 15px;
  font-weight: bold;
  padding: 2px 8px;
  border-radius: 4px;
  white-space: nowrap;
  flex-shrink: 0;
}

.timeline-edit-status.alert {
  background: rgba(255, 77, 79, 0.2);
  color: #ff4d4f;
}

.timeline-edit-status.dispatch,
.timeline-edit-status.handling {
  background: rgba(91, 143, 249, 0.2);
  color: #5b8ff9;
}

.timeline-edit-status.completed {
  background: rgba(82, 196, 26, 0.2);
  color: #52c41a;
}

.timeline-edit-content {
  flex: 1;
  font-size: 17px;
  color: #e0e0e0;
}

/* 底部操作按钮 */
.case-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid rgba(91, 143, 249, 0.2);
}

.case-form-actions .ant-btn-primary {
  background: linear-gradient(135deg, #d4a76a 0%, #c49456 100%);
  border-color: #d4a76a;
  &:hover {
    background: linear-gradient(135deg, #e0b77a 0%, #d4a76a 100%);
    border-color: #e0b77a;
  }
}
</style>

<style lang="scss">
// 风险隐患表和提示单弹窗样式（全局，不使用scoped）
.risk-hint-modal {
  .ant-modal-content {
    background: #1a2332 !important;
    border: 1px solid rgba(91,143,249,0.2);
    color: rgba(255,255,255,0.85);
  }
  .ant-modal-header {
    background: #1a2332 !important;
    border-bottom: 1px solid rgba(91,143,249,0.15);
    .ant-modal-title { 
      color: rgba(255,255,255,0.9) !important;
    }
  }
  .ant-modal-close {
    color: rgba(255,255,255,0.5);
    &:hover { color: #fff; }
  }
  .ant-modal-body {
    text-align: left !important;
    padding: 20px 24px;
  }
}

.risk-hint-tabs {
  display: flex;
  gap: 0;
  margin-bottom: 16px;
  border-bottom: 1px solid rgba(91,143,249,0.15);
  align-items: center;
}

.risk-hint-download {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  margin-left: auto;
  margin-right: 8px;
  font-size: 15px;
  color: #5b8ff9;
  border: 1px solid rgba(91,143,249,0.4);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  &:hover { background: rgba(91,143,249,0.12); border-color: #5b8ff9; }
  .download-icon { font-size: 17px; }
}

.risk-hint-tab {
  flex: 1;
  padding: 10px 16px;
  text-align: center;
  font-size: 17px;
  color: rgba(255,255,255,0.6);
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
  &:hover { color: rgba(255,255,255,0.85); }
  &.active {
    color: #5b8ff9;
    border-bottom-color: #5b8ff9;
    font-weight: 600;
  }
}

.risk-hint-content {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 4px;
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: rgba(91,143,249,0.3); border-radius: 2px; }
}

.risk-hint-section {
  margin-bottom: 16px;
  border: 1px solid rgba(91,143,249,0.12);
  border-radius: 6px;
  overflow: hidden;
  &:last-child { margin-bottom: 0; }
}

.risk-hint-section-title {
  padding: 8px 14px;
  font-size: 17px;
  font-weight: 600;
  color: #5b8ff9;
  background: rgba(91,143,249,0.08);
  border-bottom: 1px solid rgba(91,143,249,0.1);
}

.risk-section-body {
  padding: 10px 14px;
  text-align: left !important;
  p {
    margin: 0;
    font-size: 17px;
    line-height: 1.8;
    color: rgba(255,255,255,0.75);
    text-align: left !important;
  }
  strong {
    color: rgba(255,255,255,0.95);
    font-weight: 600;
    margin: 0 2px;
  }
  .text-red { color: #e86452; }
  .text-orange { color: #f6bd16; }
  .text-green { color: #5ad8a6; }
  .text-blue { color: #5b8ff9; }
}

// 应急处置页面：三栏布局
.emergency-body {
  grid-template-columns: 420px 1fr 480px !important;
  padding: 8px !important;
  gap: 8px !important;
  // 应急地图容器填满整个map-area
  #emergency-amap-container {
    top: 0 !important;
  }
}

// 应急情况指标卡片
.emergency-indicator-grid {
  display: flex;
  justify-content: space-around;
  padding: 12px 0;
}
.emergency-indicator-item {
  text-align: center;
}
.ei-value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
  &.blue { color: #5b8ff9; }
  &.cyan { color: #5ad8a6; }
  &.green { color: #5ad8a6; }
}
.ei-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.65);
  margin-top: 4px;
}
.detail-link-btn {
  color: #5b8ff9 !important;
  font-size: 12px;
  padding: 0;
}
.emergency-detail-table {
  max-height: 500px;
  overflow-y: auto;
}

// 应急情况详情表格深色主题（全局样式，直接嵌套选择器）
.emergency-detail-table {
  // 表格容器背景
  .ant-table {
    background: transparent !important;
  }
  
  // 表头样式
  .ant-table-thead > tr > th {
    background: rgba(26, 58, 92, 0.5) !important;
    color: #fff !important;
    border-color: rgba(91, 143, 249, 0.3) !important;
    font-weight: bold;
  }
  
  // 表格内容样式
  .ant-table-tbody > tr > td {
    background: transparent !important;
    color: #fff !important;
    border-color: rgba(91, 143, 249, 0.2) !important;
  }
  
  // 鼠标悬停效果
  .ant-table-tbody > tr:hover > td {
    background: rgba(91, 143, 249, 0.15) !important;
  }
  
  // 边框颜色
  .ant-table-bordered .ant-table-container {
    border-color: rgba(91, 143, 249, 0.3) !important;
  }
  
  .ant-table-bordered .ant-table-cell {
    border-color: rgba(91, 143, 249, 0.2) !important;
  }
  
  // 空数据提示
  .ant-table-empty .ant-table-placeholder {
    background: transparent !important;
    color: rgba(255, 255, 255, 0.65) !important;
  }
}

// 应急情况详情筛选区
.emergency-detail-filters {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  .ant-form-item-label > label {
    color: rgba(255, 255, 255, 0.85) !important;
  }
  .ant-input,
  .ant-input-affix-wrapper,
  .ant-select-selector {
    background: rgba(26, 58, 92, 0.4) !important;
    border-color: rgba(91, 143, 249, 0.3) !important;
    color: #fff !important;
    &::placeholder {
      color: rgba(255, 255, 255, 0.45) !important;
    }
  }
  .ant-input:hover,
  .ant-input:focus,
  .ant-input-affix-wrapper:hover,
  .ant-input-affix-wrapper:focus,
  .ant-input-affix-wrapper-focused {
    background: rgba(26, 58, 92, 0.6) !important;
    border-color: rgba(91, 143, 249, 0.5) !important;
  }
  .ant-select-arrow {
    color: rgba(255, 255, 255, 0.65) !important;
  }
  .ant-select-dropdown {
    background: #0d1f3c !important;
  }
  .ant-select-item {
    color: #fff !important;
  }
  .ant-select-item-option-selected {
    background: rgba(91, 143, 249, 0.2) !important;
  }
}

// 应急基地搜索框
.emergency-base-search {
  margin-bottom: 12px;
  :deep(.ant-input) {
    background: rgba(26, 58, 92, 0.3);
    border-color: rgba(91, 143, 249, 0.3);
    color: #fff;
    &::placeholder {
      color: #a0b4d0;
    }
    &:hover, &:focus {
      border-color: rgba(91, 143, 249, 0.6);
      background: rgba(26, 58, 92, 0.5);
    }
  }
  :deep(.ant-input-prefix) {
    color: #8ab4f8;
  }
}

// 应急基地表格
.emergency-base-table {
  height: calc(100% - 50px);
  overflow-y: auto;
  // 隐藏滚动条
  &::-webkit-scrollbar {
    width: 0 !important;
    display: none !important;
  }
  scrollbar-width: none; // Firefox
  -ms-overflow-style: none; // IE/Edge
}

// 应急基地表格深色主题覆盖（全局样式，不使用:deep()）
.emergency-base-table .ant-table {
  background: rgba(26, 58, 92, 0.2) !important;
}
.emergency-base-table .ant-table-container {
  background: rgba(26, 58, 92, 0.2) !important;
}
.emergency-base-table .ant-table-content {
  background: rgba(26, 58, 92, 0.2) !important;
}
.emergency-base-table .ant-table-body {
  background: rgba(26, 58, 92, 0.2) !important;
}
.emergency-base-table .ant-table-thead > tr > th {
  background: rgba(26, 58, 92, 0.5) !important;
  color: #8ab4f8;
  border-color: rgba(91, 143, 249, 0.3) !important;
}
.emergency-base-table .ant-table-tbody > tr > td {
  background: rgba(26, 58, 92, 0.2) !important;
  color: #fff;
  border-color: rgba(91, 143, 249, 0.3) !important;
}
.emergency-base-table .ant-table-tbody > tr:hover > td {
  background: rgba(91, 143, 249, 0.2) !important;
}

// 设区市年度应急演练统计
.emergency-drill-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
  .drill-filter-btn {
    padding: 4px 12px;
    font-size: 15px;
    color: #8ab4f8;
    background: rgba(26, 58, 92, 0.3);
    border: 1px solid rgba(91, 143, 249, 0.3);
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.3s ease;
    &:hover {
      background: rgba(91, 143, 249, 0.2);
      border-color: rgba(91, 143, 249, 0.6);
    }
    &.active {
      background: rgba(91, 143, 249, 0.3);
      border-color: #5b8ff9;
      color: #fff;
    }
  }
}

.emergency-drill-chart {
  max-height: 280px;
  overflow-y: auto;
  // 隐藏滚动条
  &::-webkit-scrollbar {
    width: 0 !important;
    display: none !important;
  }
  scrollbar-width: none; // Firefox
  -ms-overflow-style: none; // IE/Edge
  .drill-bar-item {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
    .city-name {
      width: 70px;
      font-size: 15px;
      color: #a0b4d0;
      text-align: right;
      padding-right: 8px;
    }
    .bar-container {
      flex: 1;
      height: 20px;
      background: rgba(26, 58, 92, 0.3);
      border-radius: 3px;
      overflow: hidden;
      margin: 0 8px;
      .bar-fill {
        height: 100%;
        background: linear-gradient(90deg, #5ad8a6 0%, #5b8ff9 100%);
        border-radius: 3px;
        transition: width 0.3s ease;
      }
    }
    .bar-value {
      width: 40px;
      font-size: 17px;
      font-weight: bold;
      color: #fff;
      text-align: right;
    }
  }
}

// 应急处置统计模块
.emergency-stat-block {
  background: rgba(26,58,92,0.3);
  border: 1px solid rgba(91,143,249,0.3);
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  &:hover {
    border-color: rgba(91,143,249,0.6);
    background: rgba(26,58,92,0.5);
  }
  &.active {
    border-color: #5b8ff9;
    background: rgba(91,143,249,0.2);
    box-shadow: 0 0 15px rgba(91,143,249,0.3);
  }
  .stat-block-header {
    font-size: 17px;
    font-weight: bold;
    color: #8ab4f8;
    margin-bottom: 8px;
    padding-bottom: 6px;
    border-bottom: 1px solid rgba(91,143,249,0.2);
  }
  .stat-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .stat-item {
    text-align: center;
    .stat-label {
      font-size: 15px;
      color: #a0b4d0;
      margin-bottom: 4px;
    }
    .stat-value {
      font-size: 32px;
      font-weight: bold;
      &.red { color: #e86452; }
      &.orange { color: #f6bd16; }
      &.yellow { color: #ffd700; }
      &.green { color: #5ad8a6; }
    }
  }
}

// 应急处置列表页签
.emergency-list-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 12px;
  .list-tab {
    flex: 1;
    padding: 8px 12px;
    text-align: center;
    font-size: 17px;
    color: #8ab4f8;
    background: rgba(26,58,92,0.3);
    border: 1px solid rgba(91,143,249,0.3);
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.3s ease;
    &:hover {
      background: rgba(91,143,249,0.2);
      border-color: rgba(91,143,249,0.6);
    }
    &.active {
      background: rgba(91,143,249,0.3);
      border-color: #5b8ff9;
      color: #fff;
      font-weight: bold;
    }
  }
}

// 复盘案例搜索行
.case-search-row {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  .case-search-input {
    flex: 1;
    :deep(.ant-input) {
      background: rgba(26, 58, 92, 0.3);
      border-color: rgba(91, 143, 249, 0.3);
      color: #fff;
      &::placeholder {
        color: #a0b4d0;
      }
      &:hover, &:focus {
        border-color: rgba(91, 143, 249, 0.6);
        background: rgba(26, 58, 92, 0.5);
      }
    }
    :deep(.ant-input-prefix) {
      color: #8ab4f8;
    }
  }
}

// 复盘案例日期行
.case-date-row {
  margin-bottom: 12px;
  :deep(.ant-picker) {
    background: rgba(26, 58, 92, 0.3);
    border-color: rgba(91, 143, 249, 0.3);
    color: #fff;
    &:hover, &:focus {
      border-color: rgba(91, 143, 249, 0.6);
      background: rgba(26, 58, 92, 0.5);
    }
    .ant-picker-input > input {
      color: #fff;
      &::placeholder {
        color: #a0b4d0;
      }
    }
    .ant-picker-suffix {
      color: #8ab4f8;
    }
  }
}

// 新增按钮
.add-case-btn {
  background: linear-gradient(135deg, #d4a76a 0%, #c49456 100%);
  border-color: #d4a76a;
  color: #fff;
  &:hover {
    background: linear-gradient(135deg, #e0b77a 0%, #d4a76a 100%);
    border-color: #e0b77a;
  }
}

// 应急处置表格容器
.emergency-table-container {
  height: calc(100% - 60px);
  overflow-y: auto;
}

// 应急处置地图标题栏
.emergency-map-header {
  position: absolute;
  top: 40px;
  left: 0;
  right: 0;
  z-index: 20;
  padding: 8px 12px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.map-subtitle-center {
  font-size: 22px;
  font-weight: bold;
  color: #ffffff;
  background: rgba(10, 22, 40, 0.85);
  border: 2px solid rgba(91, 143, 249, 0.6);
  border-radius: 6px;
  padding: 8px 24px;
  letter-spacing: 2px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

// 应急处置模式切换按钮（地图下方）
.emergency-mode-toggle-below {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  display: flex;
  gap: 4px;
  background: rgba(10, 22, 40, 0.85);
  border: 1px solid rgba(91, 143, 249, 0.3);
  border-radius: 4px;
  padding: 4px;
}

.emergency-mode-toggle-below .mode-btn {
  padding: 6px 16px;
  font-size: 15px;
  color: #8ab4f8;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  user-select: none;
}

.emergency-mode-toggle-below .mode-btn:hover {
  background: rgba(91, 143, 249, 0.15);
}

.emergency-mode-toggle-below .mode-btn.active {
  background: rgba(91, 143, 249, 0.3);
  color: #fff;
  font-weight: bold;
}

.case-detail-content {
  color: #fff;
}

// 基本信息区域
.case-info-section {
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(91, 143, 249, 0.2);
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  font-size: 17px;
}

.info-row .label {
  color: #8ab4f8;
  min-width: 100px;
  font-weight: bold;
}

.info-row .value {
  color: #a0b4d0;
  flex: 1;
}

.info-row .value.highlight {
  color: #00e5ff;
  font-weight: bold;
  font-size: 19px;
}

// 时间轴区域
.case-timeline-section {
  margin-bottom: 24px;
}

.timeline-title {
  font-size: 19px;
  font-weight: bold;
  color: #8ab4f8;
  margin-bottom: 16px;
  padding-left: 12px;
  border-left: 3px solid #5b8ff9;
}

.timeline-container {
  position: relative;
  padding-left: 20px;
}

.timeline-container::before {
  content: '';
  position: absolute;
  left: 6px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: linear-gradient(to bottom, #5b8ff9, rgba(91, 143, 249, 0.2));
}

.timeline-item {
  display: flex;
  margin-bottom: 20px;
  position: relative;
}

.timeline-left {
  width: 160px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.timeline-badge {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #fff;
  z-index: 1;
}

.timeline-badge.alert {
  background: #ff4d4f;
}

.timeline-badge.dispatch,
.timeline-badge.handling {
  background: #5b8ff9;
}

.timeline-badge.completed {
  background: #52c41a;
}

.timeline-time {
  font-size: 17px;
  color: #a0b4d0;
}

.timeline-right {
  flex: 1;
  padding-left: 12px;
}

.timeline-status {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 15px;
  font-weight: bold;
  margin-bottom: 8px;
}

.timeline-status.alert {
  background: rgba(255, 77, 79, 0.2);
  color: #ff4d4f;
}

.timeline-status.dispatch,
.timeline-status.handling {
  background: rgba(91, 143, 249, 0.2);
  color: #5b8ff9;
}

.timeline-status.completed {
  background: rgba(82, 196, 26, 0.2);
  color: #52c41a;
}

.timeline-content {
  font-size: 17px;
  color: #e0e0e0;
  line-height: 1.6;
}

// 事件成因和处置情况
.case-analysis-section {
  padding-top: 20px;
  border-top: 1px solid rgba(91, 143, 249, 0.2);
}

.analysis-row {
  margin-bottom: 16px;
}

.analysis-label {
  font-size: 17px;
  font-weight: bold;
  color: #8ab4f8;
  margin-bottom: 8px;
  display: block;
}

.analysis-value {
  font-size: 17px;
  color: #a0b4d0;
  line-height: 1.8;
  padding: 12px;
  background: rgba(26, 58, 92, 0.2);
  border-radius: 4px;
  border: 1px solid rgba(91, 143, 249, 0.2);
}

// 顶部桥梁/道路/隧道页签
.emergency-structure-tabs {
  position: absolute;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  display: flex;
  gap: 4px;
  background: rgba(10, 22, 40, 0.85);
  border: 1px solid rgba(91, 143, 249, 0.3);
  border-radius: 4px;
  padding: 4px;
}

.emergency-structure-tabs .structure-tab {
  padding: 6px 20px;
  font-size: 17px;
  color: #8ab4f8;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  user-select: none;
}

.emergency-structure-tabs .structure-tab.active {
  background: rgba(91, 143, 249, 0.3);
  color: #fff;
  font-weight: bold;
}

.emergency-structure-tabs .structure-tab.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

// 地图控制层（标准/卫星 + 市区县）
.emergency-map-controls {
  position: absolute;
  top: 80px;
  right: 12px;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 8px;
}

.emergency-map-controls .map-type-toggle {
  display: flex;
  gap: 2px;
  background: rgba(10, 22, 40, 0.85);
  border: 1px solid rgba(91, 143, 249, 0.3);
  border-radius: 4px;
  padding: 2px;
}

.emergency-map-controls .toggle-btn {
  padding: 4px 12px;
  font-size: 15px;
  color: #8ab4f8;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  user-select: none;
}

.emergency-map-controls .toggle-btn:hover {
  background: rgba(91, 143, 249, 0.15);
}

.emergency-map-controls .toggle-btn.active {
  background: rgba(91, 143, 249, 0.3);
  color: #fff;
  font-weight: bold;
}

.emergency-map-controls .toggle-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.emergency-map-controls .city-filter-select :deep(.ant-select-selector) {
  background: rgba(10, 22, 40, 0.85) !important;
  border-color: rgba(91, 143, 249, 0.3) !important;
  color: #8ab4f8 !important;
}

.emergency-map-controls .city-filter-select :deep(.ant-select-arrow) {
  color: #8ab4f8 !important;
}

// 地图图例
.emergency-map-legend {
  position: absolute;
  bottom: 12px;
  right: 12px;
  z-index: 20;
  background: rgba(10, 22, 40, 0.85);
  border: 1px solid rgba(91, 143, 249, 0.3);
  border-radius: 4px;
  padding: 8px 12px;
  min-width: 120px;
}

.emergency-map-legend .legend-title {
  font-size: 15px;
  font-weight: bold;
  color: #8ab4f8;
  margin-bottom: 6px;
  text-align: center;
}

.emergency-map-legend .legend-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.emergency-map-legend .legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #a0b4d0;
}

.emergency-map-legend .legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

// 物联监管报警等级颜色
.emergency-map-legend .legend-dot.level1 {
  background: #ff4d4f;
}

.emergency-map-legend .legend-dot.level2 {
  background: #faad14;
}

.emergency-map-legend .legend-dot.level3 {
  background: #52c41a;
}

// 设施检测评价等级颜色
.emergency-map-legend .legend-dot.grade-d {
  background: #faad14;
}

.emergency-map-legend .legend-dot.grade-e {
  background: #ff7a45;
}

.emergency-map-legend .legend-dot.grade-fail {
  background: #ff4d4f;
}

// 隐患等级颜色
.emergency-map-legend .legend-dot.hazard-general {
  background: #52c41a;
}

.emergency-map-legend .legend-dot.hazard-major {
  background: #faad14;
}

.emergency-map-legend .legend-dot.hazard-critical {
  background: #ff4d4f;
}

// 高德地图点位弹窗样式
.emergency-point-popup {
  background: rgba(10, 22, 40, 0.95);
  border: 1px solid rgba(91, 143, 249, 0.6);
  border-radius: 6px;
  padding: 0;
  min-width: 200px;
  color: #a0b4d0;
  font-size: 17px;
}

.emergency-point-popup .popup-title {
  background: rgba(91, 143, 249, 0.2);
  color: #8ab4f8;
  font-weight: bold;
  padding: 8px 12px;
  border-bottom: 1px solid rgba(91, 143, 249, 0.3);
  font-size: 17px;
}

.emergency-point-popup .popup-body {
  padding: 8px 12px;
}

.emergency-point-popup .popup-body div {
  margin-bottom: 4px;
  line-height: 1.6;
}

// 强制覆盖Ant Design表格样式 - 使用最高优先级
.emergency-table-container .ant-table {
  background: rgba(26,58,92,0.85) !important;
}

.emergency-table-container .ant-table-container,
.emergency-table-container .ant-table-content {
  background: transparent !important;
}

.emergency-table-container .ant-table-thead > tr > th {
  background: rgba(26,58,92,0.95) !important;
  color: #8ab4f8 !important;
  border-color: rgba(91,143,249,0.3) !important;
}

.emergency-table-container .ant-table-tbody > tr > td {
  background: rgba(26,58,92,0.85) !important;
  color: #a0b4d0 !important;
  border-color: rgba(91,143,249,0.3) !important;
}

.emergency-table-container .ant-table-tbody > tr:hover > td,
.emergency-table-container .ant-table-row:hover > td {
  background: rgba(91,143,249,0.2) !important;
}

// 悬浮提示框
.emergency-tooltip {
  position: absolute;
  z-index: 1000;
  background: rgba(10,22,40,0.95);
  border: 1px solid rgba(91,143,249,0.6);
  border-radius: 6px;
  padding: 12px;
  min-width: 200px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.5);
  .tooltip-title {
    font-size: 17px;
    font-weight: bold;
    color: #fff;
    margin-bottom: 8px;
    padding-bottom: 6px;
    border-bottom: 1px solid rgba(91,143,249,0.3);
  }
  .tooltip-content {
    .tooltip-row {
      display: flex;
      justify-content: space-between;
      font-size: 15px;
      color: #a0b4d0;
      margin-bottom: 4px;
      span:last-child {
        font-weight: bold;
        &.red { color: #e86452; }
        &.orange { color: #f6bd16; }
        &.yellow { color: #ffd700; }
        &.green { color: #5ad8a6; }
      }
    }
  }
}
</style>

