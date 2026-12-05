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
import { roadRiskRectifyList, updateRoadRiskRectify } from '@/utils/mockInspectionData'

defineOptions({ name: 'RoadRiskRectify' })
</script>
