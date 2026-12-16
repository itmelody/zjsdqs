import { createRouter, createWebHashHistory } from 'vue-router'
import BaseLayout from '@/components/Layout/BaseLayout.vue'
import EnterpriseLayout from '@/components/Layout/EnterpriseLayout.vue'
import SaRoleLayout from '@/components/Layout/SaRoleLayout.vue'

const routes = [
  // 统一入口页（政府端 / 驾驶舱 / 企业端 / 手机端）
  {
    path: '/portal',
    name: 'Portal',
    component: () => import('@/views/Portal.vue'),
    meta: { title: '统一入口' },
  },
  {
    path: '/',
    component: BaseLayout,
    redirect: '/portal',
    children: [
      {
        // 工作台页面已隐藏，访问时回到档案管理
        path: 'dashboard',
        redirect: '/road-info',
      },
      {
        path: 'todo',
        name: 'Todo',
        component: () => import('@/views/Todo.vue'),
        meta: {
          title: '待办事项',
        },
      },
      {
        path: 'online-projects',
        name: 'OnlineProjects',
        component: () => import('@/views/OnlineProjects.vue'),
        meta: {
          title: '在线项目',
        },
      },
      {
        path: 'online-projects/risk-road',
        name: 'OpRiskRoad',
        component: () => import('@/views/OnlineProjects.vue'),
        meta: { title: '问题道路', category: 'risk-facility', type: '问题道路' },
      },
      {
        path: 'online-projects/risk-bridge',
        name: 'OpRiskBridge',
        component: () => import('@/views/OnlineProjects.vue'),
        meta: { title: '问题桥梁', category: 'risk-facility', type: '问题桥梁' },
      },
      {
        path: 'online-projects/risk-tunnel',
        name: 'OpRiskTunnel',
        component: () => import('@/views/OnlineProjects.vue'),
        meta: { title: '问题隧道', category: 'risk-facility', type: '问题隧道' },
      },
      {
        path: 'online-projects/renovation-road',
        name: 'OpRenovationRoad',
        component: () => import('@/views/OnlineProjects.vue'),
        meta: { title: '问题道路改造项目', category: 'risk-renovation', type: '问题道路改造' },
      },
      {
        path: 'online-projects/renovation-bridge',
        name: 'OpRenovationBridge',
        component: () => import('@/views/OnlineProjects.vue'),
        meta: { title: '问题桥梁改造项目', category: 'risk-renovation', type: '问题桥梁改造' },
      },
      {
        path: 'online-projects/renovation-tunnel',
        name: 'OpRenovationTunnel',
        component: () => import('@/views/OnlineProjects.vue'),
        meta: { title: '问题隧道改造项目', category: 'risk-renovation', type: '问题隧道改造' },
      },
      {
        path: 'online-projects/new-road',
        name: 'OpNewRoad',
        component: () => import('@/views/OnlineProjects.vue'),
        meta: { title: '新建道路项目', category: 'new-project', type: '新建道路' },
      },
      {
        path: 'online-projects/new-bridge',
        name: 'OpNewBridge',
        component: () => import('@/views/OnlineProjects.vue'),
        meta: { title: '新建桥梁项目', category: 'new-project', type: '新建桥梁' },
      },
      {
        path: 'online-projects/new-tunnel',
        name: 'OpNewTunnel',
        component: () => import('@/views/OnlineProjects.vue'),
        meta: { title: '新建隧道项目', category: 'new-project', type: '新建隧道' },
      },
      {
        path: 'bridge-info',
        name: 'BridgeInfo',
        component: () => import('@/views/BridgeInfo.vue'),
        meta: {
          title: '桥梁信息',
        },
      },
      {
        path: 'tunnel-info',
        name: 'TunnelInfo',
        component: () => import('@/views/TunnelInfo.vue'),
        meta: {
          title: '隧道信息',
        },
      },
      {
        path: 'road-info',
        name: 'RoadInfo',
        component: () => import('@/views/RoadInfo.vue'),
        meta: {
          title: '道路信息',
        },
      },
      {
        path: 'facility-statistics',
        name: 'FacilityStatistics',
        component: () => import('@/views/FacilityStatistics.vue'),
        meta: {
          title: '设施统计',
        },
      },
      {
        path: 'road-monitor-device',
        name: 'RoadMonitorDevice',
        component: () => import('@/views/RoadMonitorDevice.vue'),
        meta: { title: '道路监测设备' },
      },
      {
        path: 'monitor-device',
        name: 'MonitorDevice',
        component: () => import('@/views/MonitorDevice.vue'),
        meta: { title: '桥梁监测设备' },
      },
      {
        path: 'tunnel-monitor-device',
        name: 'TunnelMonitorDevice',
        component: () => import('@/views/TunnelMonitorDevice.vue'),
        meta: { title: '隧道监测设备' },
      },
      {
        path: 'road-monitor-data',
        name: 'RoadMonitorData',
        component: () => import('@/views/RoadMonitorData.vue'),
        meta: { title: '道路边坡监测' }
      },
      {
        path: 'monitor-data',
        name: 'MonitorData',
        component: () => import('@/views/MonitorData.vue'),
        meta: { title: '桥梁结构监测' },
      },
      {
        path: 'weigh-monitor',
        name: 'WeighMonitor',
        component: () => import('@/views/WeighMonitor.vue'),
        meta: { title: '桥梁称重监测' },
      },
      {
        path: 'collision-monitor',
        name: 'CollisionMonitor',
        component: () => import('@/views/CollisionMonitor.vue'),
        meta: { title: '桥梁防撞监测' },
      },
      {
        path: 'tunnel-monitor-data',
        name: 'TunnelMonitorData',
        component: () => import('@/views/TunnelMonitorData.vue'),
        meta: { title: '隧道结构监测' }
      },
      {
        path: 'road-monitor-alert',
        name: 'RoadMonitorAlert',
        component: () => import('@/views/RoadMonitorAlert.vue'),
        meta: { title: '道路监测报警' }
      },
      {
        path: 'monitor-alert',
        name: 'MonitorAlert',
        component: () => import('@/views/MonitorAlert.vue'),
        meta: { title: '桥梁结构监测报警' }
      },
      {
        path: 'weigh-monitor-alert',
        name: 'WeighMonitorAlert',
        component: () => import('@/views/WeighMonitorAlert.vue'),
        meta: { title: '桥梁称重监测报警' }
      },
      {
        path: 'collision-monitor-alert',
        name: 'CollisionMonitorAlert',
        component: () => import('@/views/CollisionMonitorAlert.vue'),
        meta: { title: '桥梁防撞监测报警' }
      },
      {
        path: 'tunnel-monitor-alert',
        name: 'TunnelMonitorAlert',
        component: () => import('@/views/TunnelMonitorAlert.vue'),
        meta: { title: '隧道监测报警' }
      },
      {
        path: 'flood-monitor-device',
        name: 'FloodMonitorDevice',
        component: () => import('@/views/FloodMonitorDevice.vue'),
        meta: { title: '积水监测设备' },
      },
      {
        path: 'camera-device',
        name: 'CameraDevice',
        component: () => import('@/views/CameraDevice.vue'),
        meta: { title: '摄像头' },
      },
      {
        path: 'monitor-statistics',
        name: 'MonitorStatistics',
        component: () => import('@/views/MonitorStatistics.vue'),
        meta: { title: '监测统计' },
      },
      {
        path: 'org-personnel',
        name: 'OrgPersonnel',
        component: () => import('@/views/OrganizationPersonnel.vue'),
        meta: {
          title: '人员权限配置',
        },
      },
      {
        path: 'police-liaison',
        name: 'PoliceLiaison',
        component: () => import('@/views/PoliceLiaison.vue'),
        meta: {
          title: '公安交警联动',
        },
      },
      {
        path: 'org-enterprise',
        name: 'OrgEnterprise',
        component: () => import('@/views/EnterpriseInfo.vue'),
        meta: {
          title: '企业基本信息',
        },
      },
      {
        path: 'tp-maintenance',
        name: 'TpMaintenance',
        component: () => import('@/views/ThirdPartyMaintenance.vue'),
        meta: {
          title: '日常养护单位',
        },
      },
      {
        path: 'tp-inspection',
        name: 'TpInspection',
        component: () => import('@/views/ThirdPartyInspection.vue'),
        meta: {
          title: '检测单位',
        },
      },
      {
        path: 'tp-assessment',
        name: 'TpAssessment',
        component: () => import('@/views/ThirdPartyAssessment.vue'),
        meta: {
          title: '安全评估单位',
        },
      },
      {
        path: 'cert-maintenance',
        name: 'CertMaintenance',
        component: () => import('@/views/MaintenancePersonnel.vue'),
        meta: {
          title: '日常养护单位从业人员',
        },
      },
      {
        path: 'cert-inspection',
        name: 'CertInspection',
        component: () => import('@/views/InspectionPersonnel.vue'),
        meta: {
          title: '检测单位从业人员',
        },
      },
      {
        path: 'cert-assessment',
        name: 'CertAssessment',
        component: () => import('@/views/AssessmentPersonnel.vue'),
        meta: {
          title: '安全评估单位从业人员',
        },
      },
      {
        path: 'hazard-checklist-config',
        name: 'HazardChecklistConfig',
        component: () => import('@/views/HazardChecklistConfig.vue'),
        meta: { title: '检查表配置' },
      },
      {
        path: 'hazard-task-management',
        name: 'HazardTaskManagement',
        component: () => import('@/views/HazardTaskManagement.vue'),
        meta: { title: '任务管理及发布' },
      },
      {
        path: 'hazard-tool-tips',
        name: 'HazardToolTips',
        component: () => import('@/views/HazardToolTips.vue'),
        meta: { title: '检查工具提示信息配置' },
      },
      {
        path: 'hazard-check-records',
        name: 'HazardCheckRecords',
        component: () => import('@/views/HazardCheckRecords.vue'),
        meta: { title: '检查记录' },
      },
      {
        path: 'hazard-problem-list',
        name: 'HazardProblemList',
        component: () => import('@/views/HazardProblemList.vue'),
        meta: { title: '问题清单管理' },
      },
      {
        path: 'hazard-statistics',
        name: 'HazardStatistics',
        component: () => import('@/views/HazardStatistics.vue'),
        meta: { title: '统计分析' },
      },
      // 日常巡查-操作视频（政府端 PC / 浙政钉）
      {
        path: 'hazard-video-pc',
        name: 'HazardVideoPc',
        component: () => import('@/views/OperationVideo.vue'),
        meta: { title: 'PC端' },
      },
      {
        path: 'hazard-video-dingtalk',
        name: 'HazardVideoDingtalk',
        component: () => import('@/views/OperationVideo.vue'),
        meta: { title: '浙政钉' },
      },
      // 检测管理路由
      {
        path: 'road-inspection-eval',
        name: 'RoadInspectionEval',
        component: () => import('@/views/RoadInspectionEval.vue'),
        meta: { title: '道路检测评价' },
      },
      {
        path: 'bridge-inspection-eval',
        name: 'BridgeInspectionEval',
        component: () => import('@/views/BridgeInspectionEval.vue'),
        meta: { title: '桥梁检测评价' },
      },
      {
        path: 'tunnel-inspection-eval',
        name: 'TunnelInspectionEval',
        component: () => import('@/views/TunnelInspectionEval.vue'),
        meta: { title: '隧道检测评价' },
      },
      {
        path: 'road-risk-rectify',
        name: 'RoadRiskRectify',
        component: () => import('@/views/RoadRiskRectify.vue'),
        meta: { title: '道路风险整改' },
      },
      {
        path: 'bridge-risk-rectify',
        name: 'BridgeRiskRectify',
        component: () => import('@/views/BridgeRiskRectify.vue'),
        meta: { title: '桥梁风险整改' },
      },
      {
        path: 'tunnel-risk-rectify',
        name: 'TunnelRiskRectify',
        component: () => import('@/views/TunnelRiskRectify.vue'),
        meta: { title: '隧道风险整改' },
      },
      // 检测管理-操作视频
      {
        path: 'detection-video',
        name: 'DetectionVideo',
        component: () => import('@/views/DetectionVideo.vue'),
        meta: { title: '操作视频' },
      },
      // 安全评估路由（G端）：受评单位发起授权、机构凭码作业，无评估计划口径
      {
        path: 'sa-auth-task',
        name: 'SaAuthTask',
        component: () => import('@/views/sa/SaAuthTaskPage.vue'),
        meta: { title: '安全评估任务' },
      },
      // 任务详情：与记录管理详情同款（复用编制详情页，数据全量：基础/材料/编制信息、附图、附件）
      {
        path: 'sa-auth-task-detail',
        name: 'SaAuthTaskDetail',
        component: () => import('@/views/sa-roles/EditorResultEdit.vue'),
        meta: { title: '安全评估任务详情' },
      },
      // 任务详情内评估对象基本情况表单
      {
        path: 'sa-auth-task-survey',
        name: 'SaAuthTaskSurvey',
        component: () => import('@/views/sa-roles/EditorSurveyForm.vue'),
        meta: { title: '评估对象基本情况表单' },
      },
      {
        path: 'sa-config',
        name: 'SaConfig',
        component: () => import('@/views/sa/SaConfigPage.vue'),
        meta: { title: '安全评估配置管理' },
      },
      // 安全评估记录管理（G端）：对四角色端的安评记录与隐患，政府侧查看视角
      {
        path: 'sa-record-manage',
        name: 'SaRecordManage',
        component: () => import('@/views/sa/SaRecordManagePage.vue'),
        meta: { title: '安全评估记录管理' },
      },
      // 政府端记录详情：复用编制详情页 view 模式，但挂在政府端布局内（顶栏/侧边栏保持政府端身份，不漂移到编制人端）
      {
        path: 'sa-record-detail',
        name: 'SaRecordDetail',
        component: () => import('@/views/sa-roles/EditorResultEdit.vue'),
        meta: { title: '安全评估记录详情' },
      },
      // 政府端评估对象基本情况表单（详情页内「查看」入口）
      {
        path: 'sa-record-survey',
        name: 'SaRecordSurvey',
        component: () => import('@/views/sa-roles/EditorSurveyForm.vue'),
        meta: { title: '评估对象基本情况表单' },
      },
      {
        path: 'sa-record-hazards',
        name: 'SaRecordHazards',
        component: () => import('@/views/sa/SaRecordHazardsPage.vue'),
        meta: { title: '安全评估隐患管理' },
      },
      // 安全评估风险源管理（G端）：审核通过任务风险源归集列表+详情，各端同款菜单
      {
        path: 'sa-record-risksource',
        name: 'SaRecordRiskSource',
        component: () => import('@/views/sa/SaRecordRiskPage.vue'),
        meta: { title: '安全评估风险源管理' },
      },
      {
        path: 'sa-record-statistics',
        name: 'SaRecordStatistics',
        component: () => import('@/views/sa/SaRecordStatisticsPage.vue'),
        meta: { title: '安全评估统计' },
      },
    ],
  },
  // 企业端（安全评估单位）
  {
    path: '/enterprise/assessment',
    component: EnterpriseLayout,
    redirect: '/enterprise/assessment/tasks',
    children: [
      {
        path: 'tasks',
        name: 'EntSaTasks',
        component: () => import('@/views/enterprise/EntSaTasks.vue'),
        meta: { title: '任务接收', entMenu: 'ent-sa-tasks' },
      },
      {
        path: 'work',
        name: 'EntSaWork',
        component: () => import('@/views/enterprise/EntSaWork.vue'),
        meta: { title: '评估作业', entMenu: 'ent-sa-work' },
      },
      {
        path: 'report',
        name: 'EntSaReport',
        component: () => import('@/views/enterprise/EntSaReport.vue'),
        meta: { title: '成果提交', entMenu: 'ent-sa-report' },
      },
      {
        path: 'hazards',
        name: 'EntSaHazards',
        component: () => import('@/views/enterprise/EntSaHazards.vue'),
        meta: { title: '隐患整改审核', entMenu: 'ent-sa-hazards' },
      },
    ],
  },
  // 安评角色端（SaRoleLayout 配置驱动；meta.saRole 指定角色，saSiderMenu/saTopMenu 驱动选中态）
  // 安评机构（机构管理员）：机构人员管理 + 安全评估管理（详情/查看附件）+ 隐患管理（详情）
  {
    path: '/sa-org',
    component: SaRoleLayout,
    redirect: '/sa-org/personnel',
    children: [
      {
        path: 'personnel',
        name: 'SaOrgPersonnel',
        component: () => import('@/views/AssessmentPersonnel.vue'),
        meta: { title: '安全评估单位从业人员', saRole: 'org', saSiderMenu: 'sa-org-personnel', saTopMenu: 'org-personnel' },
      },
      {
        path: 'result',
        name: 'SaOrgResult',
        component: () => import('@/views/sa-roles/OrgResultManage.vue'),
        meta: { title: '安全评估管理', saRole: 'org', saSiderMenu: 'sa-org-result', saTopMenu: 'org-result' },
      },
      {
        path: 'result/view',
        name: 'SaOrgResultView',
        component: () => import('@/views/sa-roles/EditorResultEdit.vue'),
        meta: { title: '安全评估管理详情', saRole: 'org', saSiderMenu: 'sa-org-result', saTopMenu: 'org-result' },
      },
      {
        path: 'result/survey',
        name: 'SaOrgResultSurvey',
        component: () => import('@/views/sa-roles/EditorSurveyForm.vue'),
        meta: { title: '评估对象基本情况表单', saRole: 'org', saSiderMenu: 'sa-org-result', saTopMenu: 'org-result' },
      },
      {
        path: 'hazards',
        name: 'SaOrgHazardManage',
        component: () => import('@/views/sa-roles/OrgHazardManage.vue'),
        meta: { title: '安全评估隐患管理', saRole: 'org', saSiderMenu: 'sa-org-hazards', saTopMenu: 'org-result' },
      },
      {
        path: 'risks',
        name: 'SaOrgRiskSourceManage',
        component: () => import('@/views/sa-roles/OrgRiskSourceManage.vue'),
        meta: { title: '安全评估风险源管理', saRole: 'org', saSiderMenu: 'sa-org-risks', saTopMenu: 'org-result' },
      },
    ],
  },
  // 报告编制人：安全评估管理（认领/编制/详情/附件）+ 隐患管理（审核整改结果/详情）
  {
    path: '/sa-editor',
    component: SaRoleLayout,
    redirect: '/sa-editor/result',
    children: [
      {
        path: 'result',
        name: 'EditorResultManage',
        component: () => import('@/views/sa-roles/EditorResultManage.vue'),
        meta: { title: '安全评估管理', saRole: 'editor', saSiderMenu: 'editor-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'result/edit',
        name: 'EditorResultEdit',
        component: () => import('@/views/sa-roles/EditorResultEdit.vue'),
        meta: { title: '安全评估管理（编制）', saRole: 'editor', saSiderMenu: 'editor-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'result/view',
        name: 'EditorResultView',
        component: () => import('@/views/sa-roles/EditorResultEdit.vue'),
        meta: { title: '安全评估管理详情', saRole: 'editor', saSiderMenu: 'editor-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'result/survey',
        name: 'EditorSurveyForm',
        component: () => import('@/views/sa-roles/EditorSurveyForm.vue'),
        meta: { title: '评估对象基本情况表单', saRole: 'editor', saSiderMenu: 'editor-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'hazards',
        name: 'EditorHazardManage',
        component: () => import('@/views/sa-roles/EditorHazardManage.vue'),
        meta: { title: '安全评估隐患管理', saRole: 'editor', saSiderMenu: 'editor-hazards', saTopMenu: 'sa-result' },
      },
      {
        path: 'risks',
        name: 'EditorRiskSourceManage',
        component: () => import('@/views/sa-roles/OrgRiskSourceManage.vue'),
        meta: { title: '安全评估风险源管理', saRole: 'editor', saSiderMenu: 'editor-risks', saTopMenu: 'sa-result' },
      },
    ],
  },
  // 项目负责人（与安评机构权限一致：人员管理 + 查看安评记录/隐患）
  {
    path: '/sa-leader',
    component: SaRoleLayout,
    redirect: '/sa-leader/personnel',
    children: [
      {
        path: 'personnel',
        name: 'SaLeaderPersonnel',
        component: () => import('@/views/AssessmentPersonnel.vue'),
        meta: { title: '安全评估单位从业人员', saRole: 'leader', saSiderMenu: 'sa-leader-personnel', saTopMenu: 'leader-personnel' },
      },
      {
        path: 'result',
        name: 'SaLeaderResult',
        component: () => import('@/views/sa-roles/OrgResultManage.vue'),
        meta: { title: '安全评估管理', saRole: 'leader', saSiderMenu: 'sa-leader-result', saTopMenu: 'leader-result' },
      },
      {
        path: 'result/view',
        name: 'SaLeaderResultView',
        component: () => import('@/views/sa-roles/EditorResultEdit.vue'),
        meta: { title: '安全评估管理详情', saRole: 'leader', saSiderMenu: 'sa-leader-result', saTopMenu: 'leader-result' },
      },
      {
        path: 'result/survey',
        name: 'SaLeaderResultSurvey',
        component: () => import('@/views/sa-roles/EditorSurveyForm.vue'),
        meta: { title: '评估对象基本情况表单', saRole: 'leader', saSiderMenu: 'sa-leader-result', saTopMenu: 'leader-result' },
      },
      {
        path: 'hazards',
        name: 'SaLeaderHazardManage',
        component: () => import('@/views/sa-roles/OrgHazardManage.vue'),
        meta: { title: '安全评估隐患管理', saRole: 'leader', saSiderMenu: 'sa-leader-hazards', saTopMenu: 'leader-result' },
      },
      {
        path: 'risks',
        name: 'SaLeaderRiskSourceManage',
        component: () => import('@/views/sa-roles/OrgRiskSourceManage.vue'),
        meta: { title: '安全评估风险源管理', saRole: 'leader', saSiderMenu: 'sa-leader-risks', saTopMenu: 'leader-result' },
      },
    ],
  },
  // 报告校对人：安全评估管理（校对/详情/附件）+ 隐患管理（详情）
  {
    path: '/sa-checker',
    component: SaRoleLayout,
    redirect: '/sa-checker/result',
    children: [
      {
        path: 'result',
        name: 'CheckerResultManage',
        component: () => import('@/views/sa-roles/CheckerResultManage.vue'),
        meta: { title: '安全评估管理', saRole: 'checker', saSiderMenu: 'checker-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'result/view',
        name: 'CheckerResultView',
        component: () => import('@/views/sa-roles/EditorResultEdit.vue'),
        meta: { title: '安全评估管理详情', saRole: 'checker', saSiderMenu: 'checker-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'result/survey',
        name: 'CheckerResultSurvey',
        component: () => import('@/views/sa-roles/EditorSurveyForm.vue'),
        meta: { title: '评估对象基本情况表单', saRole: 'checker', saSiderMenu: 'checker-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'hazards',
        name: 'CheckerHazardManage',
        component: () => import('@/views/sa-roles/CheckerHazardManage.vue'),
        meta: { title: '安全评估隐患管理', saRole: 'checker', saSiderMenu: 'checker-hazards', saTopMenu: 'sa-result' },
      },
      {
        path: 'risks',
        name: 'CheckerRiskSourceManage',
        component: () => import('@/views/sa-roles/OrgRiskSourceManage.vue'),
        meta: { title: '安全评估风险源管理', saRole: 'checker', saSiderMenu: 'checker-risks', saTopMenu: 'sa-result' },
      },
    ],
  },
  // 报告审核人：安全评估管理（审核/详情/附件）+ 隐患管理（详情）
  {
    path: '/sa-auditor',
    component: SaRoleLayout,
    redirect: '/sa-auditor/result',
    children: [
      {
        path: 'result',
        name: 'AuditorResultManage',
        component: () => import('@/views/sa-roles/AuditorResultManage.vue'),
        meta: { title: '安全评估管理', saRole: 'auditor', saSiderMenu: 'auditor-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'result/view',
        name: 'AuditorResultView',
        component: () => import('@/views/sa-roles/EditorResultEdit.vue'),
        meta: { title: '安全评估管理详情', saRole: 'auditor', saSiderMenu: 'auditor-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'result/survey',
        name: 'AuditorResultSurvey',
        component: () => import('@/views/sa-roles/EditorSurveyForm.vue'),
        meta: { title: '评估对象基本情况表单', saRole: 'auditor', saSiderMenu: 'auditor-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'hazards',
        name: 'AuditorHazardManage',
        component: () => import('@/views/sa-roles/AuditorHazardManage.vue'),
        meta: { title: '安全评估隐患管理', saRole: 'auditor', saSiderMenu: 'auditor-hazards', saTopMenu: 'sa-result' },
      },
      {
        path: 'risks',
        name: 'AuditorRiskSourceManage',
        component: () => import('@/views/sa-roles/OrgRiskSourceManage.vue'),
        meta: { title: '安全评估风险源管理', saRole: 'auditor', saSiderMenu: 'auditor-risks', saTopMenu: 'sa-result' },
      },
    ],
  },
  // 养护单位（评估主体关联的设施养护单位）：安全评估管理（详情/附件/导出，仅审核通过结果）+ 隐患管理（整改填报/确认隐患/隐患转发入口占位）
  {
    path: '/sa-maintainer',
    component: SaRoleLayout,
    redirect: '/sa-maintainer/result',
    children: [
      {
        path: 'result',
        name: 'MaintainerResultManage',
        component: () => import('@/views/sa-roles/MaintainerResultManage.vue'),
        meta: { title: '安全评估管理', saRole: 'maintainer', saSiderMenu: 'maintainer-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'result/view',
        name: 'MaintainerResultView',
        component: () => import('@/views/sa-roles/EditorResultEdit.vue'),
        meta: { title: '安全评估管理详情', saRole: 'maintainer', saSiderMenu: 'maintainer-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'result/survey',
        name: 'MaintainerResultSurvey',
        component: () => import('@/views/sa-roles/EditorSurveyForm.vue'),
        meta: { title: '评估对象基本情况表单', saRole: 'maintainer', saSiderMenu: 'maintainer-result', saTopMenu: 'sa-result' },
      },
      {
        path: 'hazards',
        name: 'MaintainerHazardManage',
        component: () => import('@/views/sa-roles/MaintainerHazardManage.vue'),
        meta: { title: '安全评估隐患管理', saRole: 'maintainer', saSiderMenu: 'maintainer-hazards', saTopMenu: 'sa-result' },
      },
      {
        path: 'risks',
        name: 'MaintainerRiskSourceManage',
        component: () => import('@/views/sa-roles/MaintainerRiskSourceManage.vue'),
        meta: { title: '安全评估风险源管理', saRole: 'maintainer', saSiderMenu: 'maintainer-risks', saTopMenu: 'sa-result' },
      },
    ],
  },
  // 驾驶舱独立路由（不使用 BaseLayout）
  {
    path: '/cockpit',
    name: 'Cockpit',
    component: () => import('@/views/Cockpit.vue'),
    meta: { title: '驾驶舱1' },
  },
  {
    path: '/cockpit2',
    name: 'Cockpit2',
    component: () => import('@/views/Cockpit2.vue'),
    meta: { title: '驾驶舱2' },
  },
  {
    path: '/construction-projects',
    name: 'ConstructionProjects',
    component: () => import('@/views/ConstructionCockpit.vue'),
    meta: { title: '在建项目' },
  },
  {
    path: '/bridge-point-monitor',
    name: 'BridgePointMonitor',
    component: () => import('@/views/BridgePointMonitor.vue'),
    meta: { title: '点位监测' },
  },
  // 安全隐患排查详情页面
  {
    path: '/monitor-detail',
    name: 'MonitorDetail',
    component: () => import('@/views/MonitorDetail.vue'),
    meta: { title: '物联监管详情' },
  },
  {
    path: '/inspection-detail',
    name: 'InspectionDetail',
    component: () => import('@/views/InspectionDetail.vue'),
    meta: { title: '设施检测详情' },
  },
  {
    path: '/patrol-detail',
    name: 'PatrolDetail',
    component: () => import('@/views/PatrolDetail.vue'),
    meta: { title: '日常巡检详情' },
  },
  {
    path: '/assessment-detail',
    name: 'AssessmentDetail',
    component: () => import('@/views/AssessmentDetail.vue'),
    meta: { title: '安全评估详情' },
  },
  // 评论附件在线预览（Word）：独立全屏页签，不带系统框架
  {
    path: '/preview-docx',
    name: 'DocxPreview',
    component: () => import('@/views/DocxPreviewView.vue'),
    meta: { title: '附件预览' },
  },
  // 评论附件在线预览（Excel）：独立全屏页签，不带系统框架
  {
    path: '/preview-xlsx',
    name: 'XlsxPreview',
    component: () => import('@/views/XlsxPreviewView.vue'),
    meta: { title: '附件预览' },
  },
]

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
