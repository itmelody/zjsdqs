<template>
  <!-- 政府端·安全评估隐患管理：全量归集视角，有确认隐患功能，无隐患转发 -->
  <div>
    <HazardManageList role="government" maintainer-unit="__GOV_ALL__" />
  </div>
</template>

<script setup lang="ts">
import HazardManageList from '@/views/sa-roles/HazardManageList.vue'
defineOptions({ name: 'SaRecordHazardsPage' })
</script>
