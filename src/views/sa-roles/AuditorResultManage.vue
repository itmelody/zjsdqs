<template>
  <div class="sa-roles-page">
    <div class="page-head">
      <span class="page-title">安全评估管理</span>
    </div>
    <div class="page-body">
      <a-empty :description="description" />
    </div>
  </div>
</template>

<script setup lang="ts">
const description = '安全评估管理（报告审核人：审核、详情、查看安评报告附件）功能建设中，敬请期待'
</script>

<style scoped lang="scss">
.sa-roles-page { background: #fff; border-radius: 8px; padding: 20px; min-height: calc(100vh - 112px); }
.page-head { padding-bottom: 14px; margin-bottom: 16px; border-bottom: 1px solid #f0f0f0;
  .page-title { font-size: 16px; font-weight: 600; color: rgba(0, 0, 0, 0.85); } }
.page-body { display: grid; place-items: center; padding: 120px 0; }
</style>
