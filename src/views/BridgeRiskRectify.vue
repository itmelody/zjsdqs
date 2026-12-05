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
import { bridgeRiskRectifyList, updateBridgeRiskRectify, syncBridgeRiskRectify } from '@/utils/mockInspectionData'

// 进入页面时同步联动（Ⅰ类不合格/Ⅱ~Ⅴ类 D、E 级自动归集，幂等）
syncBridgeRiskRectify()

defineOptions({ name: 'BridgeRiskRectify' })
</script>
