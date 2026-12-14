<template>
  <a-layout class="app-layout">
    <!-- 顶部导航栏 -->
    <a-layout-header class="header">
      <div class="header-left">
        <div class="header-logo">
          <div class="logo-icon">
            <SafetyCertificateOutlined style="font-size: 24px" />
          </div>
          <span class="logo-text">浙江省城市道桥隧安全监管 · 企业端</span>
        </div>
        <a-menu
          v-model:selectedKeys="selectedKeys"
          mode="horizontal"
          theme="dark"
          :items="menuItems"
          @click="handleMenuClick"
        />
      </div>
      <div class="header-right">
        <a-button type="link" class="header-btn" @click="goPortal">
          <AppstoreOutlined />
          <span>统一入口</span>
        </a-button>
        <a-avatar :size="32" class="header-avatar">
          <template #icon><UserOutlined /></template>
        </a-avatar>
        <span class="header-username">{{ orgName }}</span>
        <a-divider type="vertical" style="border-color: rgba(255,255,255,0.3)" />
        <span class="header-role">评估作业岗</span>
      </div>
    </a-layout-header>

    <a-layout>
      <a-layout-content class="main-content">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  SafetyCertificateOutlined,
  UserOutlined,
  AppstoreOutlined,
} from '@ant-design/icons-vue'
import type { MenuProps } from 'ant-design-vue'

defineOptions({ name: 'EnterpriseLayout' })

const router = useRouter()
const route = useRoute()

const orgName = '浙江省安全评估有限公司'

const menuItems = ref<MenuProps['items']>([
  { key: 'ent-sa-tasks', label: '任务接收' },
  { key: 'ent-sa-work', label: '评估作业' },
  { key: 'ent-sa-report', label: '成果提交' },
  { key: 'ent-sa-hazards', label: '隐患整改审核' },
])

const selectedKeys = ref<string[]>([(route.meta?.entMenu as string) || 'ent-sa-tasks'])

function handleMenuClick(info: any) {
  if (info.key === 'ent-sa-tasks') router.push('/enterprise/assessment/tasks')
  else if (info.key === 'ent-sa-work') router.push('/enterprise/assessment/work')
  else if (info.key === 'ent-sa-report') router.push('/enterprise/assessment/report')
  else if (info.key === 'ent-sa-hazards') router.push('/enterprise/assessment/hazards')
}

function goPortal() {
  router.push('/portal')
}
</script>

<style scoped lang="scss">
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: linear-gradient(135deg, #5b3fe0 0%, #7b61ff 60%, #7b61ff 100%);
  color: #fff;

  &-left {
    display: flex;
    align-items: center;
    gap: 24px;
  }

  &-logo {
    display: flex;
    align-items: center;
    gap: 12px;

    .logo-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      color: #fff;
    }

    .logo-text {
      font-size: 17px;
      font-weight: 600;
      white-space: nowrap;
    }
  }

  &-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &-btn {
    color: #fff !important;
    padding: 0 8px;
  }

  &-avatar { margin-left: 8px; }

  &-username { margin-left: 8px; font-size: 14px; }
  &-role { font-size: 13px; color: rgba(255,255,255,0.75); }
}

:deep(.ant-menu) {
  background: transparent !important;
  border-bottom: none !important;
}

:deep(.ant-menu-item) {
  color: rgba(255, 255, 255, 0.85) !important;
}

:deep(.ant-menu-item-selected) {
  color: #fff !important;
  background-color: rgba(255, 255, 255, 0.2) !important;
}

.main-content {
  margin-top: 64px;
  padding: 24px;
  background: #f5f5f5;
  min-height: calc(100vh - 64px);
}
</style>
