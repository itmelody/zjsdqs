<template>
  <div class="portal">
    <!-- 背景装饰层 -->
    <div class="portal-bg">
      <div class="bg-grid"></div>
      <div class="bg-glow glow-1"></div>
      <div class="bg-glow glow-2"></div>
      <div class="bg-ring ring-1"></div>
      <div class="bg-ring ring-2"></div>
    </div>

    <!-- 顶部政务蓝横幅 -->
    <header class="portal-banner">
      <div class="banner-inner">
        <div class="header-brand">
          <div class="brand-logo">
            <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M24 3 L42 10 V24 C42 34 34 41 24 45 C14 41 6 34 6 24 V10 Z" />
              <path d="M14 31 V25 Q24 14 34 25 V31" />
              <line x1="14" y1="25" x2="14" y2="31" />
              <line x1="34" y1="25" x2="34" y2="31" />
              <line x1="10" y1="31" x2="38" y2="31" />
            </svg>
          </div>
        </div>
        <div class="banner-center">
          <div class="banner-title-row">
            <span class="deco-line left"></span>
            <h1 class="banner-title">浙江省城市道桥隧安全监管系统 · 统一入口</h1>
            <span class="deco-line right"></span>
          </div>
          <p class="banner-sub">统一入口平台 · UNIFIED ACCESS PORTAL</p>
        </div>
        <div class="header-right">
          <div class="header-time">
            <div class="time-clock">{{ timeText }}</div>
            <div class="time-date">{{ dateText }}</div>
          </div>
        </div>
      </div>
    </header>

    <!-- 入口卡片区 -->
    <main class="portal-main">
      <div class="cards">
        <div
          v-for="(card, idx) in cards"
          :key="card.key"
          class="entry-card"
          :class="[card.key, { clickable: !!card.url }]"
          :style="{ '--c': card.color, '--c2': card.color2, animationDelay: `${0.1 + idx * 0.09}s` }"
          @click="onCardClick(card)"
        >
          <span class="card-corner tl"></span>
          <span class="card-corner br"></span>
          <span class="card-bar"></span>

          <div class="card-icon">
            <!-- 政府端 -->
            <svg v-if="card.icon === 'government'" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M24 5 L43 14 H5 Z" />
              <line x1="9" y1="20" x2="9" y2="35" />
              <line x1="16.5" y1="20" x2="16.5" y2="35" />
              <line x1="24" y1="20" x2="24" y2="35" />
              <line x1="31.5" y1="20" x2="31.5" y2="35" />
              <line x1="39" y1="20" x2="39" y2="35" />
              <line x1="5" y1="41" x2="43" y2="41" />
            </svg>
            <!-- 驾驶舱 -->
            <svg v-else-if="card.icon === 'cockpit'" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M7 31 A17 17 0 1 1 41 31" />
              <line x1="12" y1="22" x2="15.5" y2="24.5" />
              <line x1="24" y1="13" x2="24" y2="17" />
              <line x1="36" y1="22" x2="32.5" y2="24.5" />
              <line x1="24" y1="31" x2="32" y2="20" />
              <circle cx="24" cy="31" r="2.6" fill="currentColor" stroke="none" />
              <line x1="7" y1="38" x2="41" y2="38" />
            </svg>
            <!-- 企业端 -->
            <svg v-else-if="card.icon === 'enterprise'" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <rect x="21" y="6" width="16" height="32" rx="1.5" />
              <rect x="6" y="18" width="12" height="20" rx="1.5" />
              <line x1="26" y1="13" x2="32" y2="13" />
              <line x1="26" y1="19" x2="32" y2="19" />
              <line x1="26" y1="25" x2="32" y2="25" />
              <line x1="10" y1="24" x2="14" y2="24" />
              <line x1="10" y1="30" x2="14" y2="30" />
              <line x1="4" y1="42" x2="44" y2="42" />
            </svg>
            <!-- 手机端 -->
            <svg v-else viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <rect x="14" y="4" width="20" height="40" rx="4.5" />
              <line x1="20" y1="9.5" x2="28" y2="9.5" />
              <circle cx="24" cy="20" r="1.8" fill="currentColor" stroke="none" />
              <circle cx="24" cy="26" r="1.8" fill="currentColor" stroke="none" />
              <line x1="21" y1="38" x2="27" y2="38" />
            </svg>
          </div>

          <span class="card-tag">{{ card.tag }}</span>
          <h3 class="card-name">{{ card.name }}</h3>
          <p class="card-desc">{{ card.desc }}</p>

          <!-- 操作区 -->
          <div class="card-actions" @click.stop>
            <template v-for="sub in card.subEntries" :key="sub.label">
              <!-- 一级入口：有 children 的点击弹出浮窗，否则直接跳转 -->
              <button
                class="sub-btn"
                :class="{ active: sub.children && openPopover === sub.label }"
                @click="sub.children ? togglePopover(sub.label, $event) : go(sub.url, sub.label)"
              >
                <span class="mini-badge" :style="{ background: sub.badge }">{{ sub.badgeText }}</span>
                <span class="sub-label">{{ sub.label }}</span>
                <span class="sub-arrow" :class="{ up: sub.children && openPopover === sub.label }">›</span>
              </button>
            </template>
            <button
              v-if="!card.subEntries.length && card.url"
              class="enter-btn"
              @click="go(card.url, card.name)"
            >
              <span class="enter-text">进入系统</span>
              <span class="enter-arrow">→</span>
            </button>
          </div>
        </div>
      </div>
    </main>

    <!-- 安全评估单位-角色浮窗（视口定位，弹至按钮上方） -->
    <div v-if="popoverSub" class="sub-popover" :style="popoverStyle" role="dialog">
      <div class="popover-head">
        <span class="popover-title">{{ popoverSub.label }}角色入口</span>
        <span class="popover-close" @click="openPopover = null">×</span>
      </div>
      <div class="popover-body">
        <button v-for="child in popoverSub!.children" :key="child.label" class="role-item" @click="go(child.url, child.label)">
          <span class="role-badge" :style="{ background: child.badge }">{{ child.badgeText }}</span>
          <div class="role-meta">
            <span class="role-name">{{ child.label }}</span>
            <span class="role-desc">{{ ROLE_DESC[child.label] || '' }}</span>
          </div>
          <span class="role-arrow">→</span>
        </button>
      </div>
    </div>

    <!-- 底部：城市剪影 + 版权 -->
    <footer class="portal-footer">
      <div class="skyline">
        <svg class="sky-line far" viewBox="0 0 1440 140" preserveAspectRatio="none">
          <path d="M0,140 V112 H60 V96 H110 V112 H180 V88 H240 V112 H320 V100 H390 V112 H470 V92 H540 V112 H620 V104 H700 V112 H780 V90 H850 V112 H930 V98 H1000 V112 H1080 V86 H1150 V112 H1230 V102 H1300 V112 H1370 V94 H1440 V140 Z" />
        </svg>
        <svg class="sky-line near" viewBox="0 0 1440 140" preserveAspectRatio="none">
          <path d="M0,140 V126 H40 V118 H90 V126 H150 V112 H210 V126 H280 V118 H350 V126 H420 V114 H480 V126 H520 V100 H560 V88 Q600,52 640,88 V100 H660 V88 Q700,52 740,88 V100 H780 V118 H860 V126 H940 V112 H1020 V126 H1100 V116 H1180 V126 H1260 V108 H1330 V126 H1400 V120 H1440 V140 Z" />
          <g class="cables">
            <line x1="600" y1="56" x2="600" y2="140" />
            <line x1="640" y1="56" x2="640" y2="140" />
            <line x1="700" y1="56" x2="700" y2="140" />
            <line x1="740" y1="56" x2="740" y2="140" />
          </g>
        </svg>
      </div>
      <p class="copyright">© 2026 浙江省城市道桥隧安全监管系统</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'

// ==================== 各端入口地址配置 ====================
// 后续有实际部署地址，直接修改这里的值即可：
//  - 站内路由（以 / 开头）：当前应用内跳转
//  - 完整链接（http/https 开头）：新标签页打开
//  - 空字符串：未接入，点击时提示"待配置"
const ENTRY_URLS = {
  government: '/road-info',                 // 政府端（当前PC端，进入道路信息首页）
  cockpit: '/cockpit',                      // 驾驶舱
  // 企业端子系统
  // 「日常养护单位」已上线安全评估模块（评估结果查看/导出 + 隐患整改填报）；「检测单位」独立子系统建设中；「安全评估单位」为分组项，进入其下角色入口
  enterpriseMaintenance: '/sa-maintainer/result',  // 企业端-日常养护单位（先上线安全评估模块）
  enterpriseInspection: '',                 // 企业端-检测单位（待接入）
  // 安全评估角色入口（安全评估单位二级菜单；按角色区分工作内容，后续逐角色开发）
  saOrg: '/sa-org/personnel',                // 安评机构（机构端：人员管理 + 查看安评记录/隐患）
  saLeader: '/sa-leader/result',              // 项目负责人（人员管理 + 查看安评记录/隐患，与安评机构权限一致）
  saEditor: '/sa-editor/result',             // 报告编制人（任务认领、报告编制、隐患整改审核）
  saChecker: '/sa-checker/result',           // 报告校对人（报告校对）
  saAuditor: '/sa-auditor/result',           // 报告审核人（报告审核）
  zheliban: '',                             // 浙里办（待接入）
  zhengzhengding: '',                       // 浙政钉（待接入）
}

interface SubEntry {
  label: string
  url: string
  badge: string
  badgeText: string
  children?: SubEntry[]  // 二级菜单（如安全评估单位下的 5 个角色）
}

interface PortalCard {
  key: string
  name: string
  tag: string
  desc: string
  icon: 'government' | 'cockpit' | 'enterprise' | 'mobile'
  color: string
  color2: string
  url?: string
  subEntries: SubEntry[]
}

const cards: PortalCard[] = [
  {
    key: 'government',
    name: '政府端',
    tag: 'PC 端',
    desc: '设施档案 · 监测预警 · 隐患排查 · 检测管理',
    icon: 'government',
    color: '#2f6fe0',
    color2: '#1d56c0',
    url: ENTRY_URLS.government,
    subEntries: [],
  },
  {
    key: 'cockpit',
    name: '驾驶舱',
    tag: '数据大屏',
    desc: '全域态势 · 一屏统览 · 科学决策',
    icon: 'cockpit',
    color: '#12b8b0',
    color2: '#0a8f8a',
    url: ENTRY_URLS.cockpit,
    subEntries: [],
  },
  {
    key: 'enterprise',
    name: '企业端',
    tag: '协同作业',
    desc: '养护 · 检测 · 评估 全流程协同',
    icon: 'enterprise',
    color: '#7b61ff',
    color2: '#5a3fe0',
    subEntries: [
      { label: '日常养护单位', url: ENTRY_URLS.enterpriseMaintenance, badge: 'linear-gradient(135deg,#43b063,#2f9e5f)', badgeText: '养' },
      { label: '检测单位', url: ENTRY_URLS.enterpriseInspection, badge: 'linear-gradient(135deg,#e3b04b,#cf8b1e)', badgeText: '检' },
      {
        label: '安全评估单位',
        url: '',  // 分组项：点击展开角色二级菜单，不直接跳转
        badge: 'linear-gradient(135deg,#8f7bff,#5a3fe0)',
        badgeText: '评',
        children: [
          { label: '安评机构', url: ENTRY_URLS.saOrg, badge: 'linear-gradient(135deg,#8f7bff,#5a3fe0)', badgeText: '机' },
          { label: '项目负责人', url: ENTRY_URLS.saLeader, badge: 'linear-gradient(135deg,#43b063,#2f9e5f)', badgeText: '项' },
          { label: '报告编制人', url: ENTRY_URLS.saEditor, badge: 'linear-gradient(135deg,#e3b04b,#cf8b1e)', badgeText: '编' },
          { label: '报告校对人', url: ENTRY_URLS.saChecker, badge: 'linear-gradient(135deg,#12b8b0,#0a8f8a)', badgeText: '校' },
          { label: '报告审核人', url: ENTRY_URLS.saAuditor, badge: 'linear-gradient(135deg,#e0705a,#c94a30)', badgeText: '审' },
        ],
      },
    ],
  },
  {
    key: 'mobile',
    name: '手机端',
    tag: '移动应用',
    desc: '浙里办 · 浙政钉 移动服务',
    icon: 'mobile',
    color: '#2196f3',
    color2: '#0f7ac8',
    subEntries: [
      { label: '浙里办', url: ENTRY_URLS.zheliban, badge: 'linear-gradient(135deg,#1677ff,#004fd9)', badgeText: '浙' },
      { label: '浙政钉', url: ENTRY_URLS.zhengzhengding, badge: 'linear-gradient(135deg,#0089ff,#0052c9)', badgeText: '政' },
    ],
  },
]

// 企业端「安全评估单位」二级角色菜单：点击弹出浮窗
const openPopover = ref<string | null>(null)
const popoverStyle = ref<Record<string, string>>({})
function togglePopover(label?: string, ev?: MouseEvent) {
  if (!label || openPopover.value === label) { openPopover.value = null; return }
  // 定位：基于被点击按钮的视口位置，浮窗弹至其右侧（首次点击时 .active 还未渲染，故优先取事件源）
  const btn = (ev?.currentTarget as HTMLElement) || document.querySelector('.sub-btn.active')
  if (btn) {
    const r = btn.getBoundingClientRect()
    const pw = 340   // 浮窗宽
    const ph = 356   // 浮窗预估高（头部+5条目）
    // 默认弹在按钮右侧；右侧空间不足时翻到左侧
    const spaceRight = window.innerWidth - r.right
    const left = spaceRight >= pw + 12 ? r.right + 12 : Math.max(12, r.left - pw - 12)
    // 与按钮垂直居中对齐，并夹在视口内
    const top = Math.max(12, Math.min(r.top + r.height / 2 - ph / 2, window.innerHeight - ph - 12))
    popoverStyle.value = { left: `${left}px`, top: `${top}px`, bottom: 'auto' }
  }
  openPopover.value = label
}
const popoverSub = computed(() => {
  const ent = cards.find(c => c.key === 'enterprise')
  return ent ? ent.subEntries.find(s => s.label === openPopover.value) : undefined
})

// 角色职责简述（浮窗内展示）
const ROLE_DESC: Record<string, string> = {
  '安评机构': '机构人员管理 · 查看安评记录与隐患',
  '项目负责人': '项目负责 · 人员管理与记录查看',
  '报告编制人': '任务认领 · 报告编制 · 隐患整改审核',
  '报告校对人': '评估报告校对',
  '报告审核人': '评估报告审核',
}

// 点击浮窗外任意处关闭；滚动/尺寸变化时重新定位或关闭
function onDocClick(e: MouseEvent) {
  const t = e.target as HTMLElement
  if (!t.closest('.sub-popover') && !t.closest('.sub-btn')) openPopover.value = null
}
function onWinScroll() { openPopover.value = null }
onMounted(() => { document.addEventListener('click', onDocClick); window.addEventListener('scroll', onWinScroll, true); window.addEventListener('resize', onWinScroll) })
onBeforeUnmount(() => { document.removeEventListener('click', onDocClick); window.removeEventListener('scroll', onWinScroll, true); window.removeEventListener('resize', onWinScroll) })

const router = useRouter()

function go(url: string, name: string) {
  if (!url) {
    message.warning(`「${name}」系统建设中，访问地址待配置`)
    return
  }
  openPopover.value = null  // 跳转时关闭浮窗
  if (/^https?:\/\//i.test(url)) {
    window.open(url, '_blank')
  } else {
    router.push(url)
  }
}

function onCardClick(card: PortalCard) {
  if (card.url) go(card.url, card.name)
}

// ==================== 实时时间 ====================
const now = ref(new Date())
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date()
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

const dateText = computed(() => {
  const d = now.value
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${week}`
})

const timeText = computed(() => {
  const d = now.value
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
})
</script>

<style scoped lang="scss">
.portal {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #e8f1fc 0%, #f3f8fd 46%, #ffffff 100%);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', sans-serif;
}

/* ---------- 背景装饰 ---------- */
.portal-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;

  .bg-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(68, 135, 236, 0.07) 1px, transparent 1px),
      linear-gradient(90deg, rgba(68, 135, 236, 0.07) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: radial-gradient(ellipse 90% 70% at 50% 30%, #000 30%, transparent 100%);
    -webkit-mask-image: radial-gradient(ellipse 90% 70% at 50% 30%, #000 30%, transparent 100%);
  }

  .bg-glow {
    position: absolute;
    border-radius: 50%;
    filter: blur(90px);

    &.glow-1 {
      width: 560px;
      height: 360px;
      left: -120px;
      top: 6%;
      background: radial-gradient(circle, rgba(68, 135, 236, 0.16), transparent 70%);
    }
    &.glow-2 {
      width: 520px;
      height: 340px;
      right: -140px;
      top: 16%;
      background: radial-gradient(circle, rgba(18, 184, 176, 0.12), transparent 70%);
    }
  }

  .bg-ring {
    position: absolute;
    border-radius: 50%;
    border: 1px solid rgba(68, 135, 236, 0.12);

    &.ring-1 {
      width: 520px;
      height: 520px;
      right: -160px;
      top: -120px;
      animation: spin 40s linear infinite;
    }
    &.ring-2 {
      width: 340px;
      height: 340px;
      left: -120px;
      bottom: 4%;
      border-style: dashed;
      border-color: rgba(18, 184, 176, 0.16);
      animation: spin 60s linear infinite reverse;
    }
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ---------- 顶部政务蓝横幅 ---------- */
.portal-banner {
  position: relative;
  z-index: 1;
  background: linear-gradient(135deg, #4487ec 0%, #3b78e0 55%, #2f66cf 100%);
  box-shadow: 0 6px 24px rgba(47, 111, 224, 0.28);
  overflow: hidden;
  animation: fadeDown 0.7s ease both;

  /* 横幅装饰：淡白圆环与光斑 */
  &::before {
    content: '';
    position: absolute;
    width: 340px;
    height: 340px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 255, 255, 0.14);
    right: -70px;
    top: -180px;
  }
  &::after {
    content: '';
    position: absolute;
    width: 220px;
    height: 220px;
    border-radius: 50%;
    border: 1.5px dashed rgba(255, 255, 255, 0.12);
    right: 180px;
    top: -140px;
    animation: spin 50s linear infinite;
  }

  .banner-inner {
    position: relative;
    /* 装饰伪元素之上可交互 */
    z-index: 2;
    width: min(1240px, 94%);
    margin: 0 auto;
    padding: 30px 0 26px;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 24px;
  }

  .header-brand {
    justify-self: start;
  }

  .banner-center {
    text-align: center;
    animation: titleGlow 3s ease-in-out infinite;
  }

  .banner-title-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
  }

  .banner-title {
    margin: 0;
    font-size: 30px;
    font-weight: 700;
    letter-spacing: 4px;
    white-space: nowrap;
    color: #ffffff;
    text-shadow: 0 3px 14px rgba(12, 42, 105, 0.4), 0 0 26px rgba(255, 255, 255, 0.35);
  }

  .deco-line {
    flex-shrink: 0;
    width: 96px;
    height: 2px;

    &.left {
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.85));
    }
    &.right {
      background: linear-gradient(90deg, rgba(255, 255, 255, 0.85), transparent);
    }
  }

  .banner-sub {
    margin: 10px 0 0;
    font-size: 12.5px;
    letter-spacing: 3px;
    color: rgba(255, 255, 255, 0.78);
  }

  @keyframes titleGlow {
    0%, 100% { filter: drop-shadow(0 0 0 rgba(255, 255, 255, 0)); }
    50% { filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.45)); }
  }

  .brand-logo {
    width: 62px;
    height: 62px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.16);
    border: 1px solid rgba(255, 255, 255, 0.35);
    box-shadow: inset 0 0 14px rgba(255, 255, 255, 0.12);

    svg {
      width: 38px;
      height: 38px;
      color: #ffffff;
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .header-time {
    justify-self: end;
    text-align: right;
    flex-shrink: 0;

    .time-clock {
      font-size: 30px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: 2px;
      color: #ffffff;
    }
    .time-date {
      margin-top: 4px;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.8);
      letter-spacing: 1px;
    }
  }
}

/* ---------- 卡片区 ---------- */
.portal-main {
  position: relative;
  z-index: 1;
  flex: 1;
  width: min(1240px, 94%);
  margin: 0 auto;
  display: grid;
  place-items: center;
  padding: 44px 0 52px;
}

.cards {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
}

.entry-card {
  --c: #2f6fe0;
  --c2: #1d56c0;
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  padding: 30px 24px 24px;
  background: #ffffff;
  border: 1px solid #e2ecfa;
  box-shadow: 0 4px 20px rgba(68, 135, 236, 0.1);
  overflow: hidden;
  transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
  animation: fadeUp 0.7s ease both;
  animation-delay: var(--delay, 0.1s);

  &.clickable { cursor: pointer; }

  &:hover {
    transform: translateY(-8px);
    border-color: color-mix(in srgb, var(--c) 45%, #fff);
    box-shadow:
      0 14px 32px rgba(30, 80, 160, 0.16),
      0 6px 16px color-mix(in srgb, var(--c) 18%, transparent);

    .card-icon {
      box-shadow: 0 8px 20px color-mix(in srgb, var(--c) 35%, transparent);
      transform: scale(1.05);
    }
    .card-bar { opacity: 1; width: 60%; }
  }

  .card-corner {
    position: absolute;
    width: 16px;
    height: 16px;
    border-color: color-mix(in srgb, var(--c) 55%, #fff);
    opacity: 0.7;

    &.tl {
      top: 9px;
      left: 9px;
      border-top: 2px solid;
      border-left: 2px solid;
      border-top-left-radius: 6px;
    }
    &.br {
      bottom: 9px;
      right: 9px;
      border-bottom: 2px solid;
      border-right: 2px solid;
      border-bottom-right-radius: 6px;
    }
  }

  .card-bar {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 46%;
    height: 3px;
    border-radius: 0 0 4px 4px;
    background: linear-gradient(90deg, transparent, var(--c), transparent);
    opacity: 0.65;
    transition: opacity 0.35s ease, width 0.35s ease;
  }

  .card-icon {
    width: 74px;
    height: 74px;
    margin-bottom: 18px;
    display: grid;
    place-items: center;
    border-radius: 18px;
    color: #fff;
    background: linear-gradient(145deg, var(--c), var(--c2));
    box-shadow: 0 6px 16px color-mix(in srgb, var(--c) 28%, transparent);
    transition: transform 0.35s ease, box-shadow 0.35s ease;

    svg { width: 42px; height: 42px; }
  }

  .card-tag {
    display: inline-block;
    width: fit-content;
    margin-bottom: 10px;
    padding: 2.5px 10px;
    font-size: 11px;
    letter-spacing: 2px;
    border-radius: 999px;
    color: color-mix(in srgb, var(--c) 88%, #1a2c50);
    border: 1px solid color-mix(in srgb, var(--c) 28%, #fff);
    background: color-mix(in srgb, var(--c) 8%, #fff);
  }

  .card-name {
    margin: 0 0 8px;
    font-size: 23px;
    font-weight: 700;
    letter-spacing: 3px;
    color: #16325c;
  }

  .card-desc {
    margin: 0 0 20px;
    font-size: 12.5px;
    line-height: 1.7;
    letter-spacing: 1px;
    color: #6b7f9e;
  }

  .card-actions {
    display: flex;
    flex-direction: column;
    gap: 9px;
    margin-top: auto;
  }

  .sub-btn,
  .enter-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 9px 12px;
    font-size: 13.5px;
    letter-spacing: 1px;
    border-radius: 9px;
    cursor: pointer;
    transition: all 0.25s ease;
  }

  .sub-btn {
    color: #35507a;
    text-align: left;
    border: 1px solid #dfe9f8;
    background: #f7faff;

    &:hover {
      color: #16325c;
      border-color: color-mix(in srgb, var(--c) 50%, #fff);
      background: color-mix(in srgb, var(--c) 8%, #fff);
      box-shadow: 0 4px 12px color-mix(in srgb, var(--c) 16%, transparent);
      transform: translateX(3px);
    }
  }

  .mini-badge {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 700;
    color: #fff;
    border-radius: 6px;
    box-shadow: 0 2px 6px rgba(30, 80, 160, 0.25);
  }

  .sub-label { flex: 1; }

  .sub-arrow {
    color: color-mix(in srgb, var(--c) 75%, #33507e);
    font-size: 16px;
    line-height: 1;
    transition: transform 0.25s ease;
  }

  .sub-btn:hover .sub-arrow { transform: translateX(3px); }

  // 分组按钮激活态（浮窗打开时）
  .sub-btn.active {
    color: #16325c;
    border-color: color-mix(in srgb, var(--c) 50%, #fff);
    background: color-mix(in srgb, var(--c) 8%, #fff);
  }

  // 箭头上翻（提示已弹出）
  .sub-arrow.up { transform: rotate(-90deg); }

  .enter-btn {
    justify-content: center;
    font-weight: 600;
    letter-spacing: 2px;
    color: #ffffff;
    border: none;
    background: linear-gradient(90deg, var(--c), var(--c2));
    box-shadow: 0 4px 12px color-mix(in srgb, var(--c) 30%, transparent);

    &:hover {
      box-shadow: 0 6px 18px color-mix(in srgb, var(--c) 42%, transparent);
      transform: translateY(-1px);
    }

    .enter-arrow { transition: transform 0.25s ease; }
    &:hover .enter-arrow { transform: translateX(4px); }
  }
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(26px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fadeDown {
  from { opacity: 0; transform: translateY(-18px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ---------- 安全评估单位-角色浮窗 ---------- */
.sub-popover {
  position: fixed;
  z-index: 100;
  width: 340px;
  background: #ffffff;
  border: 1px solid #e2ecfa;
  border-radius: 14px;
  box-shadow: 0 18px 46px rgba(30, 80, 160, 0.22), 0 6px 16px rgba(30, 80, 160, 0.12);
  overflow: hidden;
  animation: popIn 0.24s ease both;

  .popover-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 16px;
    background: linear-gradient(135deg, #8f7bff, #5a3fe0);

    .popover-title {
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 1.5px;
      color: #fff;
    }

    .popover-close {
      font-size: 18px;
      line-height: 1;
      color: rgba(255, 255, 255, 0.85);
      cursor: pointer;
      transition: color 0.2s ease, transform 0.2s ease;

      &:hover { color: #fff; transform: rotate(90deg); }
    }
  }

  .popover-body {
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 12px;
  }

  .role-item {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 10px 12px;
    text-align: left;
    border: 1px solid transparent;
    border-radius: 10px;
    background: #f7faff;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: #ffffff;
      border-color: #d9e6fb;
      box-shadow: 0 4px 14px rgba(90, 63, 224, 0.14);
      transform: translateY(-1px);

      .role-arrow { transform: translateX(3px); color: #5a3fe0; }
    }
  }

  .role-badge {
    width: 30px;
    height: 30px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    font-size: 13px;
    font-weight: 700;
    color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(30, 60, 140, 0.25);
  }

  .role-meta {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    .role-name {
      font-size: 13.5px;
      font-weight: 600;
      letter-spacing: 1px;
      color: #24365e;
    }

    .role-desc {
      font-size: 11px;
      letter-spacing: 0.3px;
      color: #7c92b3;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .role-arrow {
    font-size: 15px;
    color: #a9b9d6;
    transition: transform 0.2s ease, color 0.2s ease;
  }
}

@keyframes popIn {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}

/* ---------- 底部 ---------- */
.portal-footer {
  position: relative;
  z-index: 1;
  animation: fadeUp 0.9s ease both;
  animation-delay: 0.5s;

  .skyline {
    position: relative;
    height: 110px;
    overflow: hidden;

    .sky-line {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;

      &.far path { fill: rgba(68, 135, 236, 0.10); }
      &.near path { fill: rgba(68, 135, 236, 0.17); }

      .cables line {
        stroke: rgba(68, 135, 236, 0.25);
        stroke-width: 1.5;
      }
    }
  }

  .copyright {
    margin: 0;
    padding: 14px 0 20px;
    text-align: center;
    font-size: 12.5px;
    letter-spacing: 2px;
    color: #7c92b3;
    background: #ffffff;
    border-top: 1px solid #eaf1fb;
  }
}

/* ---------- 响应式 ---------- */
@media (max-width: 1280px) {
  .cards {
    grid-template-columns: repeat(2, 1fr);
    max-width: 760px;
    margin: 0 auto;
  }
  .portal-banner .banner-inner {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 14px;
  }
  .portal-banner .header-brand,
  .portal-banner .header-time {
    justify-self: center;
  }
  .portal-banner .header-time { text-align: center; }
  .portal-banner .banner-title {
    font-size: 20px;
    letter-spacing: 2px;
    white-space: normal;
    line-height: 1.4;
  }
  .portal-banner .deco-line { width: 40px; }
}

@media (max-width: 640px) {
  .cards { grid-template-columns: 1fr; }

  .brand-logo { width: 52px; height: 52px; }
  .brand-logo svg { width: 32px; height: 32px; }
  .header-time .time-clock { font-size: 24px; }
}
</style>
