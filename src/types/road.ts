// 道路信息接口
export interface RoadItem {
  key: string
  region: string
  name: string
  level: string
  buildTime: string
  // 基础信息（对齐线上）
  detectionPeriodValue?: number
  detectionPeriodUnit?: string
  roadLength?: number
  roadArea?: number
  maintainLevel?: string
  isImportantSection?: boolean
  hasMonitorDevice: boolean
  hasMonitorFacility: boolean
  evalLevel?: string
  evalYear?: number
  dataComplete: boolean
  publishStatus?: string
  detectTime?: string
  isOverdue?: string
  status?: string
  // 三级责任体系
  industryUnit?: string
  industryPerson?: string
  industryContact?: string
  facilityManageUnit?: string
  facilityManagePerson?: string
  facilityManageContact?: string
  facilityMaintainUnit?: string
  facilityMaintainPerson?: string
  facilityMaintainContact?: string
  policeUnit?: string
  policeContact?: string
  policeContactPhone?: string
  roadLocation?: string
  // 承灾体普查表（市政道路普查信息采集表）
  surveyData?: RoadSurveyData
  // 检测整改记录
  detectRecords?: RoadDetectRecord[]
}

// 承灾体普查表数据（市政道路普查信息采集表，字段参照导则附录A）
export interface RoadSurveyData {
  // 表头
  surveyDate?: string
  surveyor?: string
  // 一、道路设施信息
  segmentCount?: number
  elevatedHas?: boolean
  interchangeHas?: boolean
  interchangeCount?: number
  intersectionHas?: boolean
  intersectionCount?: number
  highFillHas?: boolean
  highFillCount?: number
  highCutHas?: boolean
  highCutCount?: number
  highWallHas?: boolean
  highWallCount?: number
  alongBridgeHas?: boolean
  alongBridgeCount?: number
  alongBridgeLength?: number
  alongTunnelHas?: boolean
  alongTunnelCount?: number
  alongTunnelLength?: number
  currentSeismicIntensity?: number
  // 二、道路基本信息及安全信息
  buildUnit?: string
  isSegmented?: boolean
  noMoreSegments?: boolean
  segments?: { start: string; end: string }[]
  roadStart?: string
  roadEnd?: string
  investmentSource?: string
  surveyInvestment?: number
  isLifeline?: boolean
  otherLevelDesc?: string
  roadWidthType?: string
  otherWidthDesc?: string
  roadWidthTotal?: number
  roadWidthLeft?: number
  roadWidthRight?: number
  minMotorLaneWidth?: string
  minMotorLaneExotic?: string
  minMotorLaneWidthDesc?: number
  motorDirection?: string
  motorLaneCount?: number
  minNonMotorLaneWidth?: number
  minSidewalkWidth?: number
  redLineFrom?: number
  redLineTo?: number
  designSeismicIntensity?: number
  geologicalHazards?: string[]
  lastRepairType?: string
  lastRepairYear?: string
}

// 道路检测整改记录
export interface RoadDetectRecord {
  id: number
  name: string
  checkTime: string
  type: string
  evalGrade: string
  result: string
  /** 整改类型（维修整治/拆除或完全封控） */
  rectType?: string
  /** 检测报告文件名（点击新页签预览） */
  report?: string
}

export interface RoadSearchParams {
  region?: string
  name?: string
  level?: string
  evalLevel?: string
  status?: string
  dataComplete?: string
  publishStatus?: string
  isOverdue?: string
  page?: number
  pageSize?: number
}
