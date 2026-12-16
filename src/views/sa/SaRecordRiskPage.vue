<template>
  <!-- 政府端·安全评估风险源管理：全量归集视角（审核通过任务），只读详情+地图查看 -->
  <div>
    <RiskSourceManageList role="government" maintainer-unit="__GOV_ALL__" />
  </div>
</template>

<script setup lang="ts">
import RiskSourceManageList from '@/views/sa-roles/RiskSourceManageList.vue'
defineOptions({ name: 'SaRecordRiskPage' })
</script>
