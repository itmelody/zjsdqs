<template>
  <!-- 安评机构/项目负责人端·安全评估隐患管理：只读查看视角（权限表口径：仅详情），复用共享列表组件 checker 只读模式 -->
  <HazardManageList role="checker" />
</template>

<script setup lang="ts">
import HazardManageList from './HazardManageList.vue'
defineOptions({ name: 'OrgHazardManage' })
</script>
