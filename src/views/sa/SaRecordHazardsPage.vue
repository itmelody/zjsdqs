<template>
  <!-- 政府端·安全评估隐患管理（先按政府查看视角：全部机构归集的隐患；后续按用户指示调整） -->
  <div>
    <HazardManageList role="maintainer" maintainer-unit="__GOV_ALL__" />
  </div>
</template>

<script setup lang="ts">
import HazardManageList from '@/views/sa-roles/HazardManageList.vue'
defineOptions({ name: 'SaRecordHazardsPage' })
</script>
