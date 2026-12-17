<template>
  <div class="hazard-manage-page">
    <!-- 搜索区（对齐污水安全隐患评估管理：委托单位/设施名称/所属地区/安评机构/年份/隐患等级/超期/状态） -->
    <div class="search-bar">
      <a-row :gutter="[16, 16]" align="middle">
        <a-col><span class="search-label">委托单位：</span><a-input v-model:value="sForm.unitName" placeholder="请输入" style="width: 160px" /></a-col>
        <a-col><span class="search-label">评估主体：</span><a-input v-model:value="sForm.subject" placeholder="请输入" style="width: 160px" /></a-col>
        <a-col><span class="search-label">所属地区：</span><a-input v-model:value="sForm.region" placeholder="请输入" style="width: 140px" /></a-col>
        <a-col><span class="search-label">安评机构名称：</span><a-input v-model:value="sForm.orgName" placeholder="请输入" style="width: 170px" /></a-col>
        <a-col><span class="search-label">安全评估年份：</span><a-select v-model:value="sForm.year" placeholder="请选择" style="width: 110px" allowClear><a-select-option v-for="y in YEAR_OPTIONS" :key="y" :value="y">{{ y }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">隐患等级：</span><a-select v-model:value="sForm.level" placeholder="请选择" style="width: 110px" allowClear><a-select-option v-for="lv in HAZARD_LEVELS" :key="lv" :value="lv">{{ lv }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">是否超期未整改：</span><a-select v-model:value="sForm.overdue" placeholder="请选择" style="width: 100px" allowClear><a-select-option value="是">是</a-select-option><a-select-option value="否">否</a-select-option></a-select></a-col>
        <a-col><span class="search-label">状态：</span><a-select v-model:value="sForm.status" placeholder="请选择" style="width: 110px" allowClear><a-select-option v-for="st in STATUS_OPTIONS" :key="st" :value="st">{{ st }}</a-select-option></a-select></a-col>
        <a-col v-if="role === 'maintainer'"><span class="search-label">是否转发：</span>
          <a-radio-group v-model:value="sForm.forward">
            <a-radio value="是">是</a-radio>
            <a-radio value="否">否</a-radio>
          </a-radio-group>
        </a-col>
        <!-- 快筛（污水截图同款）：养护端=督办隐患/待确认整改时限/超期未确认时限；政府端=待我整改/督办隐患/待确认整改时限/超期未确认时限 -->
        <a-col v-if="role === 'government'"><a-checkbox v-model:checked="sForm.mine">待我整改</a-checkbox></a-col>
        <a-col v-if="role === 'maintainer' || role === 'government'"><a-checkbox v-model:checked="sForm.supervised">督办隐患</a-checkbox></a-col>
        <a-col v-if="role === 'maintainer' || role === 'government'"><a-checkbox v-model:checked="sForm.pendingConfirm">待确认整改时限</a-checkbox></a-col>
        <a-col v-if="role === 'maintainer' || role === 'government'"><a-checkbox v-model:checked="sForm.overdueConfirm">超期未确认时限</a-checkbox></a-col>
        <a-col><a-button type="primary" @click="() => {}">搜索</a-button><a-button style="margin-left: 8px" @click="resetSearch">重置</a-button></a-col>
      </a-row>
    </div>

    <!-- 操作行（污水截图同款）：左=导出按钮（橙色，仅政府端）+待确认提示（米黄条+去确认）/待审核提示（编制人端），右=安评隐患整改时限、整改要求下载（养护/政府端） -->
    <div class="tip-row">
      <div class="tip-left">
        <a-button v-if="role === 'government'" class="export-btn" @click="exportHazardList">导出</a-button>
        <div v-if="(role === 'maintainer' || role === 'government') && pendingConfirmRows.length" class="confirm-tip">
          <span class="confirm-tip-text">{{ pendingConfirmRows.length }}条隐患需确认整改时限</span>
          <a-button type="primary" class="confirm-tip-btn" @click="openConfirm(pendingConfirmRows[0])">去确认</a-button>
        </div>
        <!-- 编制人端：待审核（待审验收填单位整改填报）提示条 -->
        <div v-else-if="role === 'editor' && pendingAuditRows.length" class="confirm-tip">
          <span class="confirm-tip-text">{{ pendingAuditRows.length }}条隐患结果待审核</span>
        </div>
      </div>
      <a-button v-if="role === 'maintainer' || role === 'government'" class="download-btn" @click="downloadRequirement"><DownloadOutlined /> 安评隐患整改时限、整改要求下载</a-button>
    </div>

    <!-- 隐患列表：审核通过任务的隐患逐条归集（一行一隐患） -->
    <a-table
      :data-source="filteredRows"
      :columns="columns"
      :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }"
      size="middle"
      bordered
      row-key="key"
      :scroll="{ x: 'max-content' }"
      :locale="{ emptyText: '暂无隐患' }"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">{{ index + 1 }}</template>
        <template v-else-if="column.key === 'level'">
          <span :style="{ color: levelColor((record as HzRow).level), fontWeight: 500 }">{{ (record as HzRow).level }}</span>
        </template>
        <template v-else-if="column.key === 'overdue'">
          <span :style="(record as HzRow).overdue === '是' ? 'color: #ff4d4f; font-weight: 500' : ''">{{ (record as HzRow).overdue }}</span>
        </template>
        <template v-else-if="column.key === 'status'">
          <span :class="['status-tag', `s-${STATUS_CLASS[(record as HzRow).status] || 'wait'}`]">{{ (record as HzRow).status }}</span>
        </template>
      <template v-else-if="column.key === 'deadline'">
        <span :style="(record as HzRow).planBased ? 'color: #fa8c16; font-weight: 500' : ''">{{ (record as HzRow).deadline }}</span>
      </template>
        <template v-else-if="column.key === 'supervised'">
          <span>{{ (record as HzRow).supervised }}</span>
        </template>
        <template v-else-if="column.key === 'forwarded'">
          <span :style="(record as HzRow).forwarded ? 'color: #1677ff; font-weight: 500' : ''">{{ (record as HzRow).forwarded ? '是' : '否' }}</span>
        </template>
        <template v-else-if="column.key === 'forwardOfficer'">
          <span>{{ (record as HzRow).forwarded?.officer || '' }}</span>
        </template>
        <template v-else-if="column.key === 'action'">
          <!-- 政府端：确认隐患（无隐患转发）；养护单位转发来的隐患（转发对象=设施管理单位责任人）可整改填报；待确认=红框提示+确认隐患 -->
          <template v-if="role === 'government'">
            <template v-if="(record as HzRow).fix">
              <a class="act-link" style="margin-left: 0" @click="openFixDetail(record as HzRow)">详情</a>
            </template>
            <template v-else-if="(record as HzRow).planBased && (record as HzRow).confirm?.choice !== '设置时限'">
              <div class="confirm-deadline-box">请在{{ confirmDeadlineOf(record as HzRow) }}之前确认整改时限</div>
              <a class="act-link" style="margin-left: 0; display: block" @click="openConfirm(record as HzRow)">确认隐患</a>
            </template>
            <template v-else-if="(record as HzRow).confirm?.choice === '设置时限'">
              <a class="act-link" style="margin-left: 0" @click="openPlanDetailOf(record as HzRow)">整改计划详情</a>
              <a class="act-link" @click="openFix(record as HzRow)">整改填报</a>
            </template>
            <!-- 转发来的隐患：整改填报（填报单位=转发到的设施管理单位） -->
            <a v-else-if="(record as HzRow).forwarded" class="act-link" style="margin-left: 0" @click="openFix(record as HzRow)">整改填报</a>
            <!-- 未填报的普通隐患（「待我整改」列表主体）：整改填报（填报单位=委托单位关联养护单位）+ 详情 -->
            <template v-else>
              <a class="act-link" style="margin-left: 0" @click="openFix(record as HzRow)">整改填报</a>
              <a style="color: #1677ff; font-weight: 500" @click="openDetail(record as HzRow)">详情</a>
            </template>
          </template>
          <!-- 养护单位端：已转发的隐患不可再次转发/整改填报，仅保留详情；已提交整改填报 → 只剩「详情」（只读回显整改内容，等编制人审核）；未提交按确认状态流转 -->
          <template v-else-if="role === 'maintainer'">
            <!-- 已转发：仅详情（转发后由被转发单位跟进，不可重复转发/填报） -->
            <template v-if="(record as HzRow).forwarded">
              <a class="act-link" style="margin-left: 0" @click="openDetail(record as HzRow)">详情</a>
            </template>
            <template v-else-if="(record as HzRow).fix">
              <a class="act-link" style="margin-left: 0" @click="openFixDetail(record as HzRow)">详情</a>
            </template>
            <template v-else>
              <!-- 时限提示单独一行（红框），确认隐患/隐患转发另起一行 -->
              <template v-if="(record as HzRow).planBased && (record as HzRow).confirm?.choice !== '设置时限'">
                <div class="confirm-deadline-box">请在{{ confirmDeadlineOf(record as HzRow) }}之前确认整改时限</div>
                <div class="act-links-row">
                  <a class="act-link" style="margin-left: 0" @click="openConfirm(record as HzRow)">确认隐患</a>
                  <a class="act-link" @click="openForward(record as HzRow)">隐患转发</a>
                </div>
              </template>
              <template v-else>
                <!-- 已确认设置时限（整改计划已提交）：整改计划详情/隐患转发/整改填报同行 -->
                <template v-if="(record as HzRow).confirm?.choice === '设置时限'">
                  <a class="act-link" style="margin-left: 0" @click="openPlanDetailOf(record as HzRow)">整改计划详情</a>
                  <a class="act-link" @click="openForward(record as HzRow)">隐患转发</a>
                  <a class="act-link" @click="openFix(record as HzRow)">整改填报</a>
                </template>
                <template v-else>
                  <a class="act-link" style="margin-left: 0" @click="openForward(record as HzRow)">隐患转发</a>
                  <a class="act-link" @click="openFix(record as HzRow)">整改填报</a>
                </template>
              </template>
            </template>
          </template>
          <!-- 编制人端：待审核（已提交整改填报）= 详情+审核；其余 = 详情 -->
          <template v-else-if="role === 'editor'">
            <template v-if="(record as HzRow).fix && (record as HzRow).status === '待审核'">
              <a style="color: #1677ff; font-weight: 500" @click="openDetail(record as HzRow)">详情</a>
              <a class="act-link" @click="openAudit(record as HzRow)">审核</a>
            </template>
            <a v-else style="color: #1677ff; font-weight: 500" @click="openDetail(record as HzRow)">详情</a>
          </template>
          <a v-else style="color: #1677ff; font-weight: 500" @click="openDetail(record as HzRow)">详情</a>
        </template>
      </template>
    </a-table>

    <!-- 整改计划详情弹窗（养护单位端：已确认设置时限的隐患，提交后可查看） -->
    <HazardPlanDetailModal :open="planDetailVisible" :plan="currentPlanDetail" @close="planDetailVisible = false" />

    <!-- 隐患审核弹窗（编制人端：整改结果审核，污水同款） -->
    <HazardAuditModal
      :open="auditVisible"
      :row="currentAudit"
      @close="auditVisible = false"
      @submitted="onAuditSubmitted"
    />

    <!-- 整改填报弹窗（养护单位端：详情展示+整改填报合并页，污水同款） -->
    <HazardFixModal
      :open="fixVisible || fixDetailVisible"
      :row="currentFix"
      :fix-unit="fixUnitOf"
      :readonly="fixDetailVisible"
      @close="fixVisible = false; fixDetailVisible = false"
      @submitted="onFixSubmitted"
    />

    <!-- 隐患转发弹窗（养护单位端：转发至评估主体对应设施管理单位责任人，污水同款） -->
    <HazardForwardModal
      :open="forwardVisible"
      :row="currentForward"
      @close="forwardVisible = false"
      @submitted="onForwardSubmitted"
    />

    <!-- 整改时限确认弹窗（养护单位端：检查项期限为按计划实施的隐患，污水同款） -->
    <HazardConfirmModal
      :open="confirmVisible"
      :rows="confirmRows"
      :no-forward="role === 'government'"
      @close="confirmVisible = false"
      @saved="onConfirmSaved"
    />

    <!-- 隐患详情弹窗（污水同款：蓝字标题+短下划线；概要区 + 上报/整改时间线 + 底部居中关闭） -->
    <a-modal v-model:open="detailVisible" width="640px" :footer="null" class="hz-detail-modal">
      <template #title>
        <div class="hd-title">隐患详情<div class="hd-title-line"></div></div>
      </template>
      <div v-if="current" class="hz-detail">
        <!-- 概要：隐患标题（蓝色加粗）+ 等级/截止 + 主体/单元 + 委托单位/地区 双列短字段 -->
        <div class="dz-title">{{ current.desc }}</div>
        <div class="dz-pair">
          <div class="dz-item"><span class="dz-label">隐患等级</span><span class="dz-value" :style="{ color: levelColor(current.level), fontWeight: 600 }">{{ current.level }}</span></div>
          <div class="dz-item"><span class="dz-label">整改截止日期</span><span class="dz-value">{{ current.deadline }}</span></div>
        </div>
        <div class="dz-pair">
          <div class="dz-item"><span class="dz-label">评估主体</span><span class="dz-value">{{ current.subject }}</span></div>
          <div class="dz-item"><span class="dz-label">评估单元</span><span class="dz-value">{{ current.unit }}</span></div>
        </div>
        <div class="dz-pair">
          <div class="dz-item"><span class="dz-label">委托单位</span><span class="dz-value">{{ current.unitName }}</span></div>
          <div class="dz-item"><span class="dz-label">所属地区</span><span class="dz-value">{{ current.region || '—' }}</span></div>
        </div>

        <!-- 时间线：上报（问题描述/照片/整改意见/上报人+时间）→ 整改（当前状态 + 已提交的整改内容；编制人整改结果审核依据） -->
        <div class="dz-timeline">
          <div class="dz-node">
            <div class="dz-node-name">上报</div>
            <div class="dz-node-body">
              <div class="dz-line-row"><span class="dz-label">隐患问题描述：</span><span class="dz-value">{{ current.desc }}</span></div>
              <div class="dz-line-row"><span class="dz-label">隐患问题照片：</span>
                <img v-if="current.imgSrc" :src="current.imgSrc" class="dz-photo" @click="previewPhoto" />
                <span v-else class="dz-value dz-muted">{{ current.photo || '—' }}</span>
              </div>
              <div class="dz-line-row"><span class="dz-label">整改意见与建议：</span><span class="dz-value">{{ current.advice }}</span></div>
              <div class="dz-line-row"><span class="dz-label">上报人员：</span><span class="dz-value">{{ current.reporter || '—' }}</span><span class="dz-gap"></span><span class="dz-label">上报时间：</span><span class="dz-value">{{ current.reportTime || '—' }}</span></div>
            </div>
          </div>
          <div class="dz-node">
            <div class="dz-node-name">整改</div>
            <div class="dz-node-body">
              <div class="dz-line-row"><span class="dz-label">当前状态：</span><span :class="['status-tag', `s-${STATUS_CLASS[current.status] || 'wait'}`]">{{ current.status }}</span></div>
              <template v-if="current.fix">
                <div class="dz-line-row"><span class="dz-label">隐患整改描述：</span><span class="dz-value">{{ current.fix.desc }}</span></div>
                <div class="dz-line-row"><span class="dz-label">整改后照片：</span>
                  <img v-for="(ph, i) in current.fix.photos" :key="i" :src="ph" class="dz-photo" style="margin-right: 8px" @click="previewFixPhoto(ph)" />
                </div>
                <div class="dz-line-row"><span class="dz-label">整改单位：</span><span class="dz-value">{{ current.fix.unit }}</span><span class="dz-gap"></span><span class="dz-label">提交时间：</span><span class="dz-value">{{ current.fix.submitTime }}</span></div>
              </template>
            </div>
          </div>
          <!-- 审核（整改结果审核后显示）：审核人员/时间/结果/意见反馈（驳回意见=退回重新整改的说明） -->
          <div v-if="current.audit" class="dz-node">
            <div class="dz-node-name">审核</div>
            <div class="dz-node-body">
              <div class="dz-line-row"><span class="dz-label">审核人员：</span><span class="dz-value">{{ current.reporter || '—' }}</span><span class="dz-gap"></span><span class="dz-label">审核时间：</span><span class="dz-value">{{ current.audit.time }}</span></div>
              <div class="dz-line-row"><span class="dz-label">审核结果：</span><span :class="['status-tag', current.audit.choice === '通过' ? 's-done' : 's-reject']">{{ current.audit.choice === '通过' ? '通过' : '审核驳回（退回重新整改）' }}</span></div>
              <div class="dz-line-row"><span class="dz-label">意见反馈：</span><span class="dz-value">{{ current.audit.note || '—' }}</span></div>
            </div>
          </div>
        </div>
      </div>
      <div class="hz-detail-footer">
        <a-button @click="detailVisible = false">关 闭</a-button>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { Modal, message } from 'ant-design-vue'
import { DownloadOutlined } from '@ant-design/icons-vue'
import { useSaTasksStore } from '@/stores/saTasks'
import { collectHazards, maintainerOfUnit, loadHazardFixes, applyFixes, loadHazardForwards, applyForwards, loadHazardConfirms, applyConfirms, loadHazardAudits, applyAudits, loadHazardSupervised, applySupervised, type HzRow, type HazardFix, type HazardForward } from '@/utils/saHazardData'
import HazardFixModal from './HazardFixModal.vue'
import HazardForwardModal from './HazardForwardModal.vue'
import HazardConfirmModal from './HazardConfirmModal.vue'
import HazardAuditModal from './HazardAuditModal.vue'
import HazardPlanDetailModal from './HazardPlanDetailModal.vue'
import { HAZARD_LEVELS } from '@/utils/saChecklistData'

defineOptions({ name: 'HazardManageList' })

// maintainer 为养护单位端：须传 maintainerUnit（当前登录养护单位，按评估主体→设施养护单位映射过滤数据）；government 为政府端查看视角（全量+确认隐患，无转发）
const props = defineProps<{ role: 'editor' | 'checker' | 'auditor' | 'maintainer' | 'government'; maintainerUnit?: string }>()

const CURRENT_ORG = '浙江省安全评估有限公司'
const store = useSaTasksStore()

const YEAR_OPTIONS = ['2024', '2025', '2026']
const STATUS_OPTIONS = ['待整改', '待审核', '审核驳回', '审核通过']
const STATUS_CLASS: Record<string, string> = { 待整改: 'wait', 待审核: 'verify', 审核驳回: 'reject', 审核通过: 'done' }

const sForm = ref({ unitName: '', subject: '', region: '', orgName: '', year: undefined as string | undefined, level: undefined as string | undefined, overdue: undefined as string | undefined, status: undefined as string | undefined, forward: undefined as string | undefined, mine: false, overdueConfirm: false, supervised: false, pendingConfirm: false })

const columns = computed(() => {
  const base = [
  { title: '序号', key: 'index', width: 56, fixed: 'left' as const, align: 'center' as const },
  { title: '委托单位', dataIndex: 'unitName', key: 'unitName', width: 170, ellipsis: true },
  { title: '评估主体', dataIndex: 'subject', key: 'subject', width: 150, ellipsis: true },
  { title: '所属地区', dataIndex: 'region', key: 'region', width: 120, customRender: ({ record }: { record: HzRow }) => record.region || '—' },
  { title: '安评机构名称', dataIndex: 'orgName', key: 'orgName', width: 170, ellipsis: true },
  { title: '安全评估年份', dataIndex: 'year', key: 'year', width: 100, align: 'center' as const },
  { title: '评估单元', dataIndex: 'unit', key: 'unit', width: 100, align: 'center' as const },
  { title: '隐患等级', key: 'level', width: 90, align: 'center' as const },
  { title: '状态', key: 'status', width: 90, align: 'center' as const },
  { title: '存在的隐患问题', dataIndex: 'desc', key: 'desc', width: 240 },
  { title: '整改意见与建议', dataIndex: 'advice', key: 'advice', width: 220 },
  { title: '整改时限', dataIndex: 'deadline', key: 'deadline', width: 110, align: 'center' as const },
  { title: '是否超期未整改', dataIndex: 'overdue', key: 'overdue', width: 110, align: 'center' as const },
  // 转发相关三列：仅养护单位端显示（安评机构及各角色端不展示）
  ...(props.role === 'maintainer' || props.role === 'government' ? [
    { title: '是否转发', key: 'forwarded', width: 80, align: 'center' as const },
    { title: '转发对象', key: 'forwardOfficer', width: 90 },
    { title: '是否督办', key: 'supervised', width: 80, align: 'center' as const },
  ] : []),
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 130, ellipsis: true, customRender: ({ record }: { record: HzRow }) => record.remark || '—' },
  { title: '操作', key: 'action', width: props.role === 'maintainer' ? 250 : props.role === 'government' ? 200 : props.role === 'editor' ? 130 : 70, fixed: 'right' as const, align: 'center' as const },
  ]
  return base
})

// 归集：审核通过任务的全部隐患（照片文件名→编制状态内的图片映射），并合并整改结果（待审核）与转发信息
// 数据范围：安评机构各角色=本机构承接的任务；养护单位=本养护单位关联评估主体（委托单位→设施养护单位映射）的任务
const fixes = ref<Record<string, HazardFix>>(loadHazardFixes())
const forwards = ref<Record<string, HazardForward>>(loadHazardForwards())
const confirms = ref<Record<string, import('@/utils/saHazardData').HazardConfirm>>(loadHazardConfirms())
const audits = ref<Record<string, import('@/utils/saHazardData').HazardAudit>>(loadHazardAudits())
const supervisedMarks = ref<Record<string, import('@/utils/saHazardData').HazardSupervised>>(loadHazardSupervised())
const allRows = computed<HzRow[]>(() => {
  // maintainerUnit='__GOV_ALL__' 为全量视角（政府端）：全部审核通过任务（不限养护单位）
  const scopedTasks = (props.role === 'maintainer' || props.role === 'government') && props.maintainerUnit === '__GOV_ALL__'
    ? store.tasks.filter(t => t.status === '审核通过')
    : props.role === 'maintainer'
      ? store.tasks.filter(t => maintainerOfUnit(t.unitName) === props.maintainerUnit)
      : store.tasks.filter(t => t.orgName === CURRENT_ORG)
  return applyAudits(applyConfirms(applyForwards(applySupervised(applyFixes(collectHazards(scopedTasks, (fileName) => {
    for (const t of scopedTasks) {
      try {
        const raw = window.localStorage.getItem(`stdqs-sa-compile4-${t.id}`)
        if (!raw) continue
        const o = JSON.parse(raw)
        const url = o?.images?.[fileName]
        if (url) return url as string
      } catch { /* 忽略 */ }
    }
    return undefined
  }), fixes.value), supervisedMarks.value), forwards.value), confirms.value), audits.value, fixes.value)
})

const filteredRows = computed(() => allRows.value.filter(r => {
  if (sForm.value.unitName && !r.unitName.includes(sForm.value.unitName)) return false
  if (sForm.value.subject && !r.subject.includes(sForm.value.subject)) return false
  if (sForm.value.region && !(r.region || '').includes(sForm.value.region)) return false
  if (sForm.value.orgName && !r.orgName.includes(sForm.value.orgName)) return false
  if (sForm.value.year && r.year !== sForm.value.year) return false
  if (sForm.value.level && r.level !== sForm.value.level) return false
  if (sForm.value.overdue && r.overdue !== sForm.value.overdue) return false
  if (sForm.value.status && r.status !== sForm.value.status) return false
  if (sForm.value.forward && (r.forwarded ? '是' : '否') !== sForm.value.forward) return false
  // 待我整改（政府端全量视角）：尚未提交整改填报的隐患（含转发承接与待确认时限）
  if (sForm.value.mine && r.fix) return false
  if (sForm.value.overdueConfirm && r.overdueConfirm !== '是') return false
  // 待确认整改时限：检查项期限为按计划实施且未设置时限的隐患（与待确认提示条同口径，含超期未确认的超集）
  if (sForm.value.pendingConfirm && !(r.planBased && r.confirm?.choice !== '设置时限')) return false
  if (sForm.value.supervised && r.supervised !== '是') return false
  return true
}))

// 待确认隐患（养护单位端）：检查项期限为按计划实施且未设置时限的隐患
const pendingConfirmRows = computed(() => allRows.value.filter(r => r.planBased && r.confirm?.choice !== '设置时限'))
// 待审核隐患（编制人端）：养护单位已提交整改填报的隐患
const pendingAuditRows = computed(() => allRows.value.filter(r => r.fix && r.status === '待审核'))

// 确认时限红框提示：隐患提交（上报）后30天内需确认（上报时间取任务送审时间）
function confirmDeadlineOf(r: HzRow): string {
  const base = r.reportTime ? new Date(r.reportTime.replace(/-/g, '/')) : new Date()
  base.setDate(base.getDate() + 30)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${base.getFullYear()}-${p(base.getMonth() + 1)}-${p(base.getDate())}`
}

// CSV 下载（BOM 防乱码+逗号引号转义，均按当前筛选结果导出）
function downloadCsv(header: string[], rows: string[][], filename: string, toastText: string) {
  const esc = (v: string) => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
  const csv = '\ufeff' + [header, ...rows].map(row => row.map(esc).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
  message.success({ content: toastText, class: 'sa-hint-toast' })
}

// 导出（污水截图同款橙色按钮，政府端）：导出当前筛选的隐患列表
function exportHazardList() {
  if (!filteredRows.value.length) {
    message.warning({ content: '当前筛选条件下无可导出的隐患数据', class: 'sa-hint-toast' })
    return
  }
  const header = ['序号', '委托单位', '评估主体', '所属地区', '安评机构名称', '安全评估年份', '评估单元', '隐患等级', '状态', '存在的隐患问题', '整改意见与建议', '整改时限', '是否超期未整改', '是否转发', '转发对象', '是否督办', '备注']
  const rows = filteredRows.value.map((r, i) => [
    String(i + 1), r.unitName, r.subject, r.region || '', r.orgName, r.year, r.unit, r.level, r.status, r.desc, r.advice,
    r.deadline, r.overdue, r.forwarded ? '是' : '否', r.forwarded?.officer || '', r.supervised, r.remark || '',
  ])
  downloadCsv(header, rows, `安全评估隐患管理(${props.maintainerUnit && props.maintainerUnit !== '__GOV_ALL__' ? props.maintainerUnit : '全部'}).csv`, '安全评估隐患管理列表已导出')
}

// 安评隐患整改时限、整改要求下载（列表当前数据导出：隐患+时限+要求，含整改计划/转发信息）
function downloadRequirement() {
  const header = ['序号', '委托单位', '评估主体', '所属地区', '安评机构名称', '安全评估年份', '评估单元', '隐患等级', '存在的隐患问题', '整改意见与建议', '整改时限', '是否超期未整改', '上报人员', '上报时间', '转发对象', '整改状态']
  const rows = filteredRows.value.map((r, i) => [
    String(i + 1), r.unitName, r.subject, r.region || '', r.orgName, r.year, r.unit, r.level, r.desc, r.advice,
    r.deadline, r.overdue, r.reporter || '', r.reportTime || '',
    r.forwarded ? r.forwarded.officer : '', r.status,
  ])
  downloadCsv(header, rows, `安评隐患整改时限、整改要求(${props.role === 'maintainer' ? '本养护单位' : '全部'}).csv`, '安评隐患整改时限、整改要求已下载')
}

const detailVisible = ref(false)
const current = ref<HzRow | null>(null)
function openDetail(r: HzRow) { current.value = r; detailVisible.value = true }
function previewPhoto() {
  if (current.value?.imgSrc) {
    Modal.info({ title: '现场照片', width: 720, content: h('img', { src: current.value.imgSrc, style: { width: '100%', borderRadius: '4px' } }) })
  }
}
function previewFixPhoto(url: string) {
  Modal.info({ title: '整改后照片', width: 720, content: h('img', { src: url, style: { width: '100%', borderRadius: '4px' } }) })
}

// 整改填报单位：养护端=登录养护单位；政府端=转发来的隐患取转发到的设施管理单位、普通隐患（待我整改集中填报）取委托单位关联的养护单位
const fixUnitOf = computed(() => {
  if (props.role === 'government') return currentFix.value?.forwarded?.unit || maintainerOfUnit(currentFix.value?.unitName || '') || currentFix.value?.unitName || ''
  return props.maintainerUnit || ''
})
const fixVisible = ref(false)
const fixDetailVisible = ref(false)
const currentFix = ref<HzRow | null>(null)
function openFix(r: HzRow) { currentFix.value = r; fixVisible.value = true }
function openFixDetail(r: HzRow) { currentFix.value = r; fixDetailVisible.value = true }
function onFixSubmitted() {
  fixes.value = loadHazardFixes()  // 重新加载持久化数据驱动列表/状态联动（操作列转详情）
  fixVisible.value = false
}

// ===== 整改时限确认（养护单位端：检查项期限为按计划实施的隐患） =====
const confirmVisible = ref(false)
const confirmRows = ref<HzRow[]>([])
function openConfirm(row: HzRow) {
  // 本养护单位全部待确认隐患（按计划实施且未设置时限）一起确认，与提示条数量一致
  confirmRows.value = allRows.value.filter(r => r.planBased && r.confirm?.choice !== '设置时限')
  if (!confirmRows.value.length) confirmRows.value = [row]
  confirmVisible.value = true
}
function onConfirmSaved() {
  confirms.value = loadHazardConfirms()  // 重新加载持久化数据：整改时限列更新、设置时限后的确认按钮消失
  confirmVisible.value = false
}

// ===== 整改计划详情（养护单位端：已确认设置时限且提交过整改计划的隐患） =====
const planDetailVisible = ref(false)
const currentPlanDetail = ref<import('@/utils/saHazardData').RectifyPlan | null>(null)
function openPlanDetailOf(r: HzRow) {
  currentPlanDetail.value = r.confirm?.plan || null
  if (currentPlanDetail.value) planDetailVisible.value = true
  else message.warning({ content: '暂无整改计划，请先在确认整改时限时提交。', class: 'sa-hint-toast' })
}

// ===== 隐患审核（编制人端：整改结果审核；通过闭环/驳回退回重新整改） =====
const auditVisible = ref(false)
const currentAudit = ref<HzRow | null>(null)
function openAudit(r: HzRow) { currentAudit.value = r; auditVisible.value = true }
function onAuditSubmitted() {
  fixes.value = loadHazardFixes()    // 驳回会删除整改填报
  audits.value = loadHazardAudits()  // 通过→审核通过
  auditVisible.value = false
}

// ===== 隐患转发（养护单位端：转发至设施管理单位责任人） =====
const forwardVisible = ref(false)
const currentForward = ref<HzRow | null>(null)
function openForward(r: HzRow) { currentForward.value = r; forwardVisible.value = true }
function onForwardSubmitted() {
  forwards.value = loadHazardForwards()  // 重新加载持久化数据驱动「是否转发/转发对象」列联动
  forwardVisible.value = false
}
function levelColor(lv: string): string { return lv === '重大隐患' ? '#f5222d' : lv === '较大隐患' ? '#fa8c16' : '#1677ff' }
function resetSearch() { sForm.value = { unitName: '', subject: '', region: '', orgName: '', year: undefined, level: undefined, overdue: undefined, status: undefined, forward: undefined, mine: false, overdueConfirm: false, supervised: false, pendingConfirm: false } }

// 养护单位操作占位（本轮仅入口展示，逻辑待后续开发说明）：点击提示建设中
function hintTodo(action: string) {
  message.warning({ content: `「${action}」功能建设中`, class: 'sa-hint-toast' })
}
</script>

<style scoped lang="scss">
.hazard-manage-page { background: #fff; padding: 20px; border-radius: 8px; }
.search-bar { margin-bottom: 16px; padding: 16px; background: #fafafa; border-radius: 4px; .search-label { font-size: 14px; color: rgba(0, 0, 0, 0.85); margin-right: 4px; } }
// 操作行：左=导出按钮（橙色，政府端）+待确认提示（米黄条）·右=安评隐患整改时限、整改要求下载（养护/政府端）
.tip-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.tip-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
.export-btn { background: #e6a23c; border-color: #e6a23c; color: #fff; font-weight: 500;
  &:hover { background: #f0a94e; border-color: #f0a94e; } }
.download-btn { background: #1677ff; border-color: #1677ff; color: #fff; font-weight: 500;
  &:hover { background: #4096ff; border-color: #4096ff; } }
// 待确认隐患提示条（污水同款：米黄底+橙字+橙色去确认按钮）
.confirm-tip { display: flex; align-items: center; padding: 8px 14px; background: #fdf6ec; border-radius: 6px;
  .confirm-tip-text { font-size: 14px; color: #d48806; margin-right: 32px; }
  .confirm-tip-btn { background: #e6a23c; border-color: #e6a23c; color: #fff; font-weight: 500;
    &:hover { background: #f0a94e; border-color: #f0a94e; } } }
.act-link { color: #1677ff; font-weight: 500; margin-left: 10px; }
.act-links-row { margin-bottom: 4px }
// 待确认隐患的操作列红框时限提示（污水同款：红色细边框圆角框+黑字，单独一行）
.confirm-deadline-box { display: inline-block; padding: 2px 8px; border: 1px solid #f5222d; border-radius: 4px; font-size: 12px; color: rgba(0, 0, 0, 0.85); line-height: 1.7; margin-bottom: 6px; white-space: nowrap; }
.status-tag { display: inline-block; padding: 1px 10px; border-radius: 4px; font-size: 12px;
  &.s-wait { color: #fa8c16; background: #fff7e6; }
  &.s-verify { color: #d48806; background: #fdf6ec; }
  &.s-done { color: #52c41a; background: #f6ffed; }
  &.s-reject { color: #f5222d; background: #fff1f0; } }
// 隐患详情弹窗（污水同款）：蓝字标题+短下划线、概要双列短字段、蓝圆点虚线时间线、底部居中关闭
.hd-title { font-size: 16px; font-weight: 600; color: #1677ff; line-height: 1.2; padding-top: 2px;
  .hd-title-line { width: 64px; height: 3px; background: #1677ff; border-radius: 2px; margin-top: 6px; } }
.hz-detail { font-size: 13.5px; }
.dz-title { color: #1677ff; font-weight: 600; font-size: 17px; line-height: 1.6; margin: 2px 0 12px; }
.dz-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin-bottom: 8px; }
.dz-item { display: flex; align-items: baseline; gap: 8px; min-width: 0;
  .dz-label { flex-shrink: 0; color: rgba(0, 0, 0, 0.5); } }
.dz-label { color: rgba(0, 0, 0, 0.5); }
.dz-value { color: rgba(0, 0, 0, 0.85); word-break: break-all; }
.dz-muted { color: rgba(0, 0, 0, 0.45); }
.dz-timeline { margin-top: 18px; }
.dz-node { display: flex; gap: 14px; position: relative;
  & + .dz-node { margin-top: 18px; } }
// 垂直虚线串联两侧节点（对齐圆点列中心）
.dz-node::before { content: ''; position: absolute; left: 23px; top: 16px; bottom: -18px; border-left: 1px dashed rgba(0, 0, 0, 0.25); }
.dz-node:last-child::before { display: none; }
.dz-node-name { flex-shrink: 0; width: 46px; text-align: center; font-weight: 600; color: rgba(0, 0, 0, 0.85); position: relative; }
// 实心蓝圆点在节点名正上方
.dz-node-name::after { content: ''; position: absolute; left: 50%; top: -15px; transform: translateX(-50%); width: 10px; height: 10px; border-radius: 50%; background: #1677ff; }
.dz-node-body { flex: 1; min-width: 0; }
.dz-line-row { display: flex; align-items: flex-start; gap: 2px; margin-bottom: 8px; flex-wrap: wrap;
  .dz-label { flex-shrink: 0; } }
.dz-gap { width: 18px; }
// 照片缩略图：白边框+轻投影，点击放大
.dz-photo { width: 84px; height: 100px; object-fit: cover; background: #fff; border: 2px solid #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18); border-radius: 2px; cursor: zoom-in; display: block; }
.hz-detail-footer { display: flex; justify-content: center; margin-top: 20px; }
.sa-hint-toast .ant-message-notice-content { background: #fffbe6 !important; }
</style>
