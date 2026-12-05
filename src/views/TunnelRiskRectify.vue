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
import { tunnelRiskRectifyList, updateTunnelRiskRectify, syncTunnelRiskRectify } from '@/utils/mockInspectionData'

// 进入页面时同步联动（检测评价 D 级自动归集，幂等）
syncTunnelRiskRectify()

defineOptions({ name: 'TunnelRiskRectify' })
</script>
