<template>
  <a-layout class="app-layout">
    <!-- 顶部导航栏（样式对齐政府端 BaseLayout） -->
    <a-layout-header class="header">
      <div class="header-left">
        <div class="header-logo">
          <div class="logo-icon">
            <HomeOutlined style="font-size: 24px" />
          </div>
          <span class="logo-text">浙江省城市道桥隧安全监管 · {{ config.appTitle }}</span>
        </div>
        <a-menu
          v-model:selectedKeys="topSelectedKeys"
          mode="horizontal"
          theme="dark"
          :items="config.topMenus"
          @click="handleTopMenuClick"
        />
      </div>
      <div class="header-right">
        <a-button type="link" class="header-btn" @click="goPortal">
          <AppstoreOutlined />
          <span>统一入口</span>
        </a-button>
        <a-button type="link" class="header-btn">
          <FullscreenOutlined />
        </a-button>
        <a-button type="link" class="header-btn">
          <QuestionCircleOutlined />
        </a-button>
        <a-button type="link" class="header-btn">
          <BulbOutlined />
        </a-button>
        <a-avatar :size="32" class="header-avatar">
          <template #icon><UserOutlined /></template>
        </a-avatar>
        <span class="header-username">{{ config.accountName }}</span>
        <span v-if="config.accountOrg" class="header-org">{{ config.accountOrg }}</span>
        <a-divider type="vertical" style="border-color: rgba(255,255,255,0.3)" />
        <a class="header-dropdown" @click.prevent>
          <span style="color: #fff">{{ config.roleName }}</span>
          <DownOutlined style="color: #fff; margin-left: 4px" />
        </a>
      </div>
    </a-layout-header>

    <a-layout>
      <!-- 左侧菜单 -->
      <a-layout-sider width="200" class="sider">
        <a-menu
          v-model:selectedKeys="siderSelectedKeys"
          v-model:openKeys="openKeys"
          mode="inline"
          theme="light"
          :items="config.siderMenus"
          @click="handleSiderMenuClick"
        />
      </a-layout-sider>

      <!-- 主内容区（:key=fullPath：query 驱动页（编制/表单等）切换任务/模式时重新挂载，避免复用旧实例显示错数据） -->
      <a-layout-content class="main-content">
        <router-view :key="route.fullPath" />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  HomeOutlined,
  UserOutlined,
  AppstoreOutlined,
  FullscreenOutlined,
  QuestionCircleOutlined,
  BulbOutlined,
  DownOutlined,
} from '@ant-design/icons-vue'

defineOptions({ name: 'SaRoleLayout' })

// ==================== 安评角色端配置（权限表口径） ====================
// 每个角色一份配置：顶部菜单 / 侧边栏菜单 / 顶栏账号信息。
// 新增角色端：在 ROLE_CONFIGS 加配置 + router 中挂 SaRoleLayout 路由组（meta.saRole 指定 key）。
interface RoleMenuNode { key: string; label: string; path?: string; children?: RoleMenuNode[] }
interface SaRoleConfig {
  appTitle: string            // 顶栏标题（××端）
  accountName: string         // 当前登录账号（个人或机构名）
  accountOrg?: string         // 账号所属机构（个人账号时展示）
  roleName: string            // 顶栏身份标识
  topMenus: RoleMenuNode[]
  siderMenus: RoleMenuNode[]
}

const ROLE_CONFIGS: Record<string, SaRoleConfig> = {
  // 安评机构（机构管理员）：从业人员管理 + 安全评估管理（详情/附件）+ 隐患管理（详情）——权限表口径
  org: {
    appTitle: '安评机构端',
    accountName: '浙江省安全评估有限公司',
    roleName: '安评机构',
    topMenus: [
      { key: 'org-personnel', label: '机构人员管理', path: '/sa-org/personnel' },
      { key: 'org-result', label: '安全评估', path: '/sa-org/result' },
    ],
    siderMenus: [
      {
        key: 'org-certification', label: '从业人员管理',
        children: [
          { key: 'sa-org-personnel', label: '安全评估单位从业人员', path: '/sa-org/personnel' },
        ],
      },
      {
        key: 'sa-result-group', label: '安全评估结果管理',
        children: [
          { key: 'sa-org-result', label: '安全评估管理', path: '/sa-org/result' },
          { key: 'sa-org-hazards', label: '安全评估隐患管理', path: '/sa-org/hazards' },
          { key: 'sa-org-risks', label: '安全评估风险源管理', path: '/sa-org/risks' },
        ],
      },
    ],
  },
  // 项目负责人（与安评机构权限一致：从业人员管理 + 查看安评记录/隐患）——权限表口径
  leader: {
    appTitle: '项目负责人端',
    accountName: '吴刚',
    accountOrg: '浙江省安全评估有限公司',
    roleName: '项目负责人',
    topMenus: [
      { key: 'leader-personnel', label: '机构人员管理', path: '/sa-leader/personnel' },
      { key: 'leader-result', label: '安全评估', path: '/sa-leader/result' },
    ],
    siderMenus: [
      {
        key: 'org-certification', label: '从业人员管理',
        children: [
          { key: 'sa-leader-personnel', label: '安全评估单位从业人员', path: '/sa-leader/personnel' },
        ],
      },
      {
        key: 'sa-result-group', label: '安全评估结果管理',
        children: [
          { key: 'sa-leader-result', label: '安全评估管理', path: '/sa-leader/result' },
          { key: 'sa-leader-hazards', label: '安全评估隐患管理', path: '/sa-leader/hazards' },
          { key: 'sa-leader-risks', label: '安全评估风险源管理', path: '/sa-leader/risks' },
        ],
      },
    ],
  },
  // 报告编制人：安全评估 → 安全评估管理 / 安全评估隐患管理
  editor: {
    appTitle: '报告编制人端',
    accountName: '郑辉',
    accountOrg: '浙江省安全评估有限公司',
    roleName: '报告编制人',
    topMenus: [
      { key: 'sa-result', label: '安全评估', path: '/sa-editor/result' },
    ],
    siderMenus: [
      {
        key: 'sa-result-group', label: '安全评估管理',
        children: [
          { key: 'editor-result', label: '安全评估管理', path: '/sa-editor/result' },
          { key: 'editor-hazards', label: '安全评估隐患管理', path: '/sa-editor/hazards' },
          { key: 'editor-risks', label: '安全评估风险源管理', path: '/sa-editor/risks' },
        ],
      },
    ],
  },
  // 报告校对人：安全评估管理（校对/详情/附件）+ 隐患管理（详情）
  checker: {
    appTitle: '报告校对人端',
    accountName: '陈立新',
    accountOrg: '浙江省安全评估有限公司',
    roleName: '报告校对人',
    topMenus: [
      { key: 'sa-result', label: '安全评估', path: '/sa-checker/result' },
    ],
    siderMenus: [
      {
        key: 'sa-result-group', label: '安全评估管理',
        children: [
          { key: 'checker-result', label: '安全评估管理', path: '/sa-checker/result' },
          { key: 'checker-hazards', label: '安全评估隐患管理', path: '/sa-checker/hazards' },
          { key: 'checker-risks', label: '安全评估风险源管理', path: '/sa-checker/risks' },
        ],
      },
    ],
  },
  // 报告审核人：安全评估管理（审核/详情/附件）+ 隐患管理（详情）
  auditor: {
    appTitle: '报告审核人端',
    accountName: '周国安',
    accountOrg: '浙江省安全评估有限公司',
    roleName: '报告审核人',
    topMenus: [
      { key: 'sa-result', label: '安全评估', path: '/sa-auditor/result' },
    ],
    siderMenus: [
      {
        key: 'sa-result-group', label: '安全评估管理',
        children: [
          { key: 'auditor-result', label: '安全评估管理', path: '/sa-auditor/result' },
          { key: 'auditor-hazards', label: '安全评估隐患管理', path: '/sa-auditor/hazards' },
          { key: 'auditor-risks', label: '安全评估风险源管理', path: '/sa-auditor/risks' },
        ],
      },
    ],
  },
  // 养护单位（存在隐患的评估主体所关联的设施养护单位）：安全评估管理（详情/附件/导出）+ 隐患管理（详情/确认隐患/隐患转发/整改填报）
  maintainer: {
    appTitle: '养护单位端',
    accountName: '杭州市余杭市政养护有限公司',
    roleName: '养护单位',
    topMenus: [
      { key: 'sa-result', label: '安全评估', path: '/sa-maintainer/result' },
    ],
    siderMenus: [
      {
        key: 'sa-result-group', label: '安全评估结果管理',
        children: [
          { key: 'maintainer-result', label: '安全评估管理', path: '/sa-maintainer/result' },
          { key: 'maintainer-hazards', label: '安全评估隐患管理', path: '/sa-maintainer/hazards' },
          { key: 'maintainer-risks', label: '安全评估风险源管理', path: '/sa-maintainer/risks' },
        ],
      },
    ],
  },
}

const router = useRouter()
const route = useRoute()

// 当前角色配置（由路由 meta.saRole 决定）
const config = computed<SaRoleConfig>(() => ROLE_CONFIGS[(route.meta?.saRole as string)] || ROLE_CONFIGS.org)

// 菜单 key → 跳转路径（叶子带 path）
function findPath(nodes: RoleMenuNode[], key: string): string | undefined {
  for (const n of nodes) {
    if (n.key === key && n.path) return n.path
    if (n.children) { const p = findPath(n.children, key); if (p) return p }
  }
  return undefined
}

// ===== 选中态（由路由 meta 驱动） =====
const topSelectedKeys = ref<string[]>([])
const siderSelectedKeys = ref<string[]>([])
const openKeys = ref<string[]>([])

watch(
  () => [route.meta?.saSiderMenu, route.meta?.saTopMenu, config.value] as const,
  () => {
    if (route.meta?.saTopMenu) topSelectedKeys.value = [route.meta.saTopMenu as string]
    if (route.meta?.saSiderMenu) siderSelectedKeys.value = [route.meta.saSiderMenu as string]
    // 展开当前配置的一级分组
    openKeys.value = config.value.siderMenus.filter(n => n.children).map(n => n.key)
  },
  { immediate: true },
)

function handleTopMenuClick(info: any) {
  const path = findPath(config.value.topMenus, info.key)
  if (path) router.push(path)
}

function handleSiderMenuClick(info: any) {
  const path = findPath(config.value.siderMenus, info.key)
  if (path) router.push(path)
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
  background: linear-gradient(135deg, #4487ec 0%, #4487ec 40%, #4487ec 70%, #4487ec 100%);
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
      font-size: 18px;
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

  &-avatar {
    margin-left: 8px;
  }

  &-username {
    margin-left: 8px;
    font-size: 14px;
  }

  &-org {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.78);
  }

  &-dropdown {
    margin-left: 8px;
  }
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

.sider {
  position: fixed;
  left: 0;
  top: 64px;
  bottom: 0;
  overflow: auto;
  background: #f0f5ff;
  box-shadow: none;

  :deep(.ant-menu) {
    background: transparent;
    border-right: none;
  }

  :deep(.ant-menu-submenu-title) {
    font-size: 16px;
    font-weight: 500;
    color: rgba(0, 0, 0, 0.85) !important;
    padding: 16px 24px !important;
    height: auto !important;
    line-height: 1.5;
  }

  :deep(.ant-menu-item) {
    font-size: 14px;
    color: rgba(0, 0, 0, 0.85) !important;
    padding: 12px 24px !important;
    margin: 4px 0;
    height: auto !important;
    line-height: 1.5;
  }

  // 分组内子栏目缩进更明显（与 BaseLayout 同款）
  :deep(.ant-menu-submenu .ant-menu-item) {
    padding: 12px 24px 12px 52px !important;
  }

  :deep(.ant-menu-item-selected) {
    color: #1677ff !important;
    background-color: rgba(22, 119, 255, 0.06) !important;
    font-weight: 500;
  }

  :deep(.ant-menu-item):hover {
    color: #1677ff !important;
    background-color: rgba(22, 119, 255, 0.06) !important;
  }
}

.main-content {
  margin-left: 200px;
  margin-top: 64px;
  padding: 24px;
  background: #f5f5f5;
  min-height: calc(100vh - 64px);
}
</style>
