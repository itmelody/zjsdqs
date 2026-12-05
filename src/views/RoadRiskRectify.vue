<template>
  <RiskRectifyPage
    title="道路隐患整改"
    facility-label="道路名称"
    facility-type="road"
    :list="roadRiskRectifyList"
    :on-update="updateRoadRiskRectify"
  />
</template>

<script setup lang="ts">
import RiskRectifyPage from '@/components/inspection/RiskRectifyPage.vue'
import { roadRiskRectifyList, updateRoadRiskRectify, syncRoadRiskRectify } from '@/utils/mockInspectionData'

// 进入页面时同步联动（检测评价 D 级自动归集，幂等）
syncRoadRiskRectify()

defineOptions({ name: 'RoadRiskRectify' })
</script>
