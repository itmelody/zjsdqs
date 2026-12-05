<template>
  <RiskRectifyPage
    title="桥梁隐患整改"
    facility-label="桥梁名称"
    facility-type="bridge"
    :list="bridgeRiskRectifyList"
    :on-update="updateBridgeRiskRectify"
  />
</template>

<script setup lang="ts">
import RiskRectifyPage from '@/components/inspection/RiskRectifyPage.vue'
import { bridgeRiskRectifyList, updateBridgeRiskRectify } from '@/utils/mockInspectionData'

defineOptions({ name: 'BridgeRiskRectify' })
</script>
