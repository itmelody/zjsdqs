<template>
  <RiskRectifyPage
    title="隧道隐患整改"
    facility-label="隧道名称"
    facility-type="tunnel"
    :list="tunnelRiskRectifyList"
    :on-update="updateTunnelRiskRectify"
  />
</template>

<script setup lang="ts">
import RiskRectifyPage from '@/components/inspection/RiskRectifyPage.vue'
import { tunnelRiskRectifyList, updateTunnelRiskRectify } from '@/utils/mockInspectionData'

defineOptions({ name: 'TunnelRiskRectify' })
</script>
