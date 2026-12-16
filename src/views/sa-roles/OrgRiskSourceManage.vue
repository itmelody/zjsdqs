<template>
  <!-- 安评机构/项目负责人/编制·校对·审核人端·安全评估风险源管理：只读查看视角（列表+详情），归集本机构任务风险源 -->
  <RiskSourceManageList role="checker" />
</template>

<script setup lang="ts">
import RiskSourceManageList from './RiskSourceManageList.vue'
defineOptions({ name: 'OrgRiskSourceManage' })
</script>
