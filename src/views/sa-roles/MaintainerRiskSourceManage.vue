<template>
  <!-- 养护单位端·安全评估风险源管理：本养护单位关联任务的风险源归集（只读详情） -->
  <RiskSourceManageList role="maintainer" maintainer-unit="杭州市余杭市政养护有限公司" />
</template>

<script setup lang="ts">
import RiskSourceManageList from './RiskSourceManageList.vue'
defineOptions({ name: 'MaintainerRiskSourceManage' })
</script>
