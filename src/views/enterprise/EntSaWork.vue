<template>
  <div class="eval-page">
    <!-- 任务台头部 -->
    <div class="card">
      <div class="work-header">
        <div class="task-selector">
          <span class="label">评估任务</span>
          <a-select v-model:value="currentTaskId" style="width: 320px" @change="onTaskChange">
            <a-select-option v-for="t in orgTasks" :key="t.id" :value="t.id">
              {{ t.id }} · {{ t.name }}
            </a-select-option>
          </a-select>
          <a-tag v-if="task" :color="statusColor(task.status)" style="margin-left: 8px">{{ task.status }}</a-tag>
        </div>
        <div v-if="task" class="task-meta">
          <span>评估对象（设施管理单位）：<b>{{ task.targetUnit }}</b></span>
          <span>评估期限：{{ task.periodStart }} ~ {{ task.periodEnd }}</span>
          <span>归属地区：{{ task.region }}</span>
          <span>评估工作组：{{ task.org }}（项目负责人：{{ task.leader }}）</span>
        </div>
      </div>
      <a-steps
        v-if="task"
        :current="stepCurrent"
        :items="stepItems"
        size="small"
        style="margin-top: 14px"
      />
    </div>

    <!-- 四阶段工作区 -->
    <div v-if="task" class="card">
      <a-tabs v-model:activeKey="activeStage" @change="onStageChange">
        <!-- ========== 一、前期准备 ========== -->
        <a-tab-pane key="prepare" tab="一、前期准备">
          <a-alert
            type="info"
            show-icon
            style="margin-bottom: 16px"
            message="前期准备包含资料收集、重要风险源识别（附录B）与设施单元划分；重要风险源单元必评，其余同类设施按 30% 比例抽样评估"
          />
          <div class="stage-flex">
            <!-- 资料收集 -->
            <div class="sub-card">
              <div class="sub-title">资料收集清单</div>
              <div class="material-list">
                <div v-for="m in materialList" :key="m.label" class="material-row">
                  <a-checkbox v-model:checked="m.checked">{{ m.label }}</a-checkbox>
                  <span class="material-desc">{{ m.desc }}</span>
                </div>
              </div>
            </div>
            <!-- 风险源识别 -->
            <div class="sub-card">
              <div class="sub-title">
                重要风险源识别清单（{{ riskSources.length }}）
                <a-button type="primary" size="small" style="margin-left: auto" @click="riskOpen = true">登记风险源</a-button>
              </div>
              <a-table :columns="riskCols" :data-source="riskSources" :pagination="false" size="small" bordered row-key="id">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'action'">
                    <a-popconfirm title="删除该风险源？" @confirm="store.delRiskSource(record.id)">
                      <a class="del-link">删除</a>
                    </a-popconfirm>
                  </template>
                </template>
              </a-table>
              <a-empty v-if="!riskSources.length" :image="Empty.PRESENTED_IMAGE_SIMPLE" description="尚无风险源记录，请登记" style="padding: 16px 0" />
            </div>
          </div>
          <!-- 单元划分 -->
          <div class="sub-card" style="margin-top: 14px">
            <div class="sub-title">
              设施单元划分与抽样
              <a-button size="small" style="margin-left: auto" :disabled="!canEdit" @click="unitOpen = true">划分评估单元</a-button>
            </div>
            <a-table :columns="unitCols" :data-source="units" :pagination="{ pageSize: 5 }" size="small" bordered row-key="id">
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'isRiskUnit'">
                  <a-tag v-if="record.isRiskUnit" color="volcano">风险源单元·必评</a-tag>
                  <a-tag v-else>同类抽样</a-tag>
                </template>
                <template v-else-if="column.key === 'status'">
                  <a-badge v-if="record.status === '已填报'" status="success" text="已填报" />
                  <a-badge v-else status="default" text="待填报" />
                </template>
              </template>
            </a-table>
          </div>
          <div class="stage-actions">
            <a-button v-if="task.status === '已接单'" type="primary" @click="handleBeginPrepare">启动前期准备</a-button>
            <a-button v-else-if="task.status === '前期准备'" type="primary" @click="finishPrepare">完成前期准备，进入安全管理评估</a-button>
          </div>
        </a-tab-pane>

        <!-- ========== 二、安全管理评估（附录C） ========== -->
        <a-tab-pane key="mgmt" tab="二、安全管理评估">
          <a-alert
            type="info"
            show-icon
            style="margin-bottom: 16px"
          >
            <template #message>
              依据导则附录 C《安全管理评估表》对受评设施管理单位 <b>{{ task.targetUnit }}</b> 的管理体系、养护管理、日常安全管理、应急管理四方面逐项检查
            </template>
          </a-alert>
          <div v-for="(group, gi) in mgmtGroups" :key="gi" class="sub-card">
            <div class="sub-title">{{ gi + 1 }}、{{ group.name }}（{{ group.items.length }} 项）</div>
            <a-table :columns="mgmtCols" :data-source="group.items" :pagination="false" size="small" bordered row-key="idx">
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'result'">
                  <a-radio-group v-model:value="mgmtAnswers[record.keyName]" size="small" :disabled="!canEdit">
                    <a-radio value="是">是</a-radio>
                    <a-radio value="否">否</a-radio>
                  </a-radio-group>
                </template>
              </template>
            </a-table>
          </div>
          <div class="stage-actions">
            <span class="filled-tip">已填报 {{ mgmtFilledCount }}/{{ mgmtTotal }} 项</span>
            <a-button type="primary" :disabled="!canEdit" @click="saveMgmt">保存安全管理评估表</a-button>
            <a-button v-if="task.status === '安全管理评估'" :disabled="!mgmtDone" @click="finishMgmt">完成本阶段，进入设施安全评估</a-button>
          </div>
        </a-tab-pane>

        <!-- ========== 三、设施安全评估（附录D-H） ========== -->
        <a-tab-pane key="facility" tab="三、设施安全评估">
          <a-alert
            type="info"
            show-icon
            style="margin-bottom: 16px"
            message="依据导则附录 D–H 五类设施单元安全评估表逐项检查；判定「是」的条目将自动登记为隐患并同步主管部门督办整改"
          />
          <a-table :columns="facilityUnitCols" :data-source="units" :pagination="{ pageSize: 8 }" size="middle" bordered row-key="id">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'isRiskUnit'">
                <a-tag v-if="record.isRiskUnit" color="volcano">风险源单元</a-tag>
                <a-tag v-else>抽样单元</a-tag>
              </template>
              <template v-else-if="column.key === 'status'">
                <a-badge v-if="record.status === '已填报'" status="success" :text="`已填报（${record.hazardCount}项隐患）`" />
                <a-badge v-else status="default" text="待填报" />
              </template>
              <template v-else-if="column.key === 'action'">
                <a-button type="link" size="small" :disabled="!canEdit" @click="openUnitFill(record)">填报评估表</a-button>
              </template>
            </template>
          </a-table>
          <div class="stage-actions">
            <a-button v-if="task.status === '设施安全评估'" type="primary" @click="finishFacility">完成本阶段，进入报告编制</a-button>
          </div>
        </a-tab-pane>

        <!-- ========== 四、报告编制（附录I 七章结构） ========== -->
        <a-tab-pane key="report" tab="四、报告编制">
          <a-alert
            type="info"
            show-icon
            style="margin-bottom: 16px"
            message="依据导则附录 I《评估报告编制大纲》编制报告，报告数据按章自动汇总；编制完成后选定校核人提交三级签署流转（编制 → 校核 → 审核）"
          />
          <!-- 七章报告结构 -->
          <div class="report-chapters">
            <div v-for="ch in reportChapters" :key="ch.num" class="chapter" :class="{ dim: !ch.ready }">
              <div class="ch-head">
                <span class="ch-num">{{ ch.num }}</span>
                <span class="ch-title">{{ ch.title }}</span>
                <a-tag :color="ch.ready ? 'green' : 'orange'" class="ch-tag">{{ ch.ready ? ch.tag : ch.tag }}</a-tag>
              </div>
              <div class="ch-sub">{{ ch.sub }}</div>
            </div>
          </div>
          <!-- 签署与流转 -->
          <div class="flow-panel">
            <div class="sub-title">报告签署与流转</div>
            <a-timeline v-if="task.flow && task.flow.length" style="padding-left: 4px">
              <a-timeline-item v-for="(f, i) in task.flow" :key="i" :color="f.step.includes('驳回') || f.step.includes('退回') ? 'red' : (f.step === '省级备案' ? 'green' : 'blue')">
                <div class="flow-line"><span class="fs">{{ f.step }}</span><span class="fu">{{ f.user }}</span><span class="ft">{{ f.time }}</span></div>
                <div v-if="f.note" class="flow-note">{{ f.note }}</div>
              </a-timeline-item>
            </a-timeline>
            <div v-else class="flow-empty">报告尚未提交流转。完成四阶段作业后，选定签署人员提交校核。</div>
            <div v-if="task.staff" class="staff-line">
              项目负责人：<b>{{ task.staff.leader }}</b> ｜ 编制：<b>{{ task.staff.author.join('、') }}</b> ｜ 校核：<b>{{ task.staff.checker }}</b> ｜ 审核：<b>{{ task.staff.auditor }}</b>
            </div>
          </div>
          <div class="stage-actions">
            <a-button v-if="task.status === '报告编制'" type="primary" @click="openSubmitCheck">完成编制，提交校核</a-button>
            <a-button v-if="task.status === '待校核' || task.status === '待内审'" @click="goReport">查看流转进度（成果提交页）</a-button>
          </div>
        </a-tab-pane>
      </a-tabs>
    </div>

    <!-- 风险源登记弹窗 -->
    <a-modal v-model:open="riskOpen" title="登记重要风险源" okText="保 存" cancelText="取 消" @ok="saveRiskSource">
      <div class="risk-form">
        <div class="form-row">
          <span class="fl">设施大类</span>
          <a-radio-group v-model:value="riskForm.bigType" @change="riskForm.facilityType = undefined" class="inline">
            <a-radio-button value="道路">道路</a-radio-button>
            <a-radio-button value="桥梁">桥梁（含天桥）</a-radio-button>
            <a-radio-button value="隧道">隧道（含地道）</a-radio-button>
          </a-radio-group>
        </div>
        <div class="form-row">
          <span class="fl">设施类型</span>
          <a-select
            v-model:value="riskForm.facilityType"
            :options="riskFacilityOptions.map(f => ({ label: f, value: f }))"
            placeholder="选择设施类型"
            style="width: 200px"
            class="inline"
          />
        </div>
        <div class="form-row">
          <span class="fl">风险源类型</span>
          <a-select
            v-model:value="riskForm.sourceType"
            :options="riskTypeOptions.map(f => ({ label: f, value: f }))"
            placeholder="按附录B选择风险源类型"
            style="width: 260px"
            class="inline"
          />
        </div>
        <div class="form-row">
          <span class="fl">设施名称</span>
          <a-input v-model:value="riskForm.facilityName" placeholder="如：文一西路（绕城高速-荆长大道）" style="width: 320px" class="inline" />
        </div>
        <div class="form-row">
          <span class="fl">判定依据</span>
          <a-textarea v-model:value="riskForm.reason" :rows="3" placeholder="依据附录B判定，说明成为重要风险源的原因" class="inline" style="width: 420px" />
        </div>
      </div>
    </a-modal>

    <!-- 提交校核弹窗（选定签署人员） -->
    <a-modal v-model:open="checkOpen" title="提交报告校核" okText="确认提交" cancelText="取 消" @ok="handleSubmitCheck">
      <div class="check-form">
        <p class="check-tip">按评估机构质量管理制度，报告须按「编制 → 校核 → 审核」三级签署后报送主管部门。签署人员从本单位持证人员中选择：</p>
        <div class="form-row">
          <span class="fl2">项目负责人</span>
          <a-select v-model:value="checkForm.leader" :options="leaderOpts" placeholder="选择项目负责人（须具备执业资格）" style="width: 320px" class="inline" />
        </div>
        <div class="form-row">
          <span class="fl2">报告校核</span>
          <a-select v-model:value="checkForm.checker" :options="checkerOpts" placeholder="选择校核人" style="width: 320px" class="inline" />
        </div>
        <div class="form-row">
          <span class="fl2">报告审核</span>
          <a-select v-model:value="checkForm.auditor" :options="auditorOpts" placeholder="选择审核人" style="width: 320px" class="inline" />
        </div>
        <div class="form-row">
          <span class="fl2">编制人员</span>
          <span class="inline authors-line">{{ (task.staff?.author ?? ['郑辉']).join('、') }}</span>
        </div>
      </div>
    </a-modal>

    <!-- 划分评估单元弹窗 -->
    <a-modal v-model:open="unitOpen" title="划分评估单元" okText="保 存" cancelText="取 消" @ok="saveUnitPlan">
      <div class="risk-form">
        <div class="form-row">
          <span class="fl">设施类型</span>
          <a-select
            v-model:value="unitForm.facilityType"
            :options="facilityTypeOpts"
            placeholder="选择设施类型"
            style="width: 200px"
            class="inline"
          />
        </div>
        <div class="form-row">
          <span class="fl">设施名称</span>
          <a-input v-model:value="unitForm.facilityName" placeholder="如：瓯江三桥" style="width: 320px" class="inline" />
        </div>
        <div class="form-row">
          <span class="fl">单元名称</span>
          <a-input v-model:value="unitForm.unitName" placeholder="如：QJ-01 瓯江三桥主桥" style="width: 320px" class="inline" />
        </div>
        <div class="form-row">
          <span class="fl">单元类别</span>
          <a-radio-group v-model:value="unitForm.isRiskUnit" class="inline">
            <a-radio :value="true">风险源单元（必评）</a-radio>
            <a-radio :value="false">同类设施抽样单元</a-radio>
          </a-radio-group>
        </div>
      </div>
    </a-modal>

    <!-- 单元评估表填报弹窗（附录D-H） -->
    <a-modal v-model:open="unitFillOpen" :title="`${fillUnit?.unitName ?? ''} · 单元安全评估表`" :footer="null" width="1080px">
      <div v-if="fillUnit">
        <div class="unit-meta">
          <span>设施类型：<b>{{ fillUnit.facilityType }}</b>（附录{{ appendixOf(fillUnit.facilityType) }}）</span>
          <span>设施名称：<b>{{ fillUnit.facilityName }}</b></span>
          <span>单元类别：<b>{{ fillUnit.isRiskUnit ? '风险源单元' : '抽样单元' }}</b></span>
          <span v-if="fillUnit.status === '已填报'">上次填报：<b>{{ fillUnit.fillTime }}</b>（{{ fillUnit.evaluator }}）</span>
        </div>
        <a-table :columns="fillCols" :data-source="fillRows" :pagination="{ pageSize: 10 }" size="small" bordered row-key="idx">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'level'">
              <a-tag :color="record.level === '重大隐患' ? 'red' : record.level === '较大隐患' ? 'orange' : 'gold'">{{ record.level }}</a-tag>
            </template>
            <template v-else-if="column.key === 'result'">
              <a-radio-group v-model:value="fillAnswers[record.keyName]" size="small">
                <a-radio value="是">是</a-radio>
                <a-radio value="否">否</a-radio>
                <a-radio value="不涉及">不涉及</a-radio>
              </a-radio-group>
            </template>
            <template v-else-if="column.key === 'note'">
              <span v-if="fillAnswers[record.keyName] === '是'" class="auto-tip">保存后自动登记隐患</span>
            </template>
          </template>
        </a-table>
        <div class="fill-actions">
          <span class="filled-tip">已填报 {{ fillFilledCount }}/{{ fillRows.length }} 项，判定「是」{{ fillYesCount }} 项（自动登记隐患）</span>
          <a-button @click="quickFill(false)" :disabled="!canEdit">一键填「否/不涉及」</a-button>
          <a-button type="primary" @click="saveUnitFill">保存评估表</a-button>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message as msg, Modal, Empty } from 'ant-design-vue'
import { useSaStore, type SaUnitEval } from '@/stores/assessment'
import {
  SAFETY_MGMT_CHECKLIST, FACILITY_CHECKLISTS, RISK_SOURCE_TYPES,
  type FacilityType, type ChecklistItem,
} from '@/utils/saChecklistData'

defineOptions({ name: 'EntSaWork' })

const route = useRoute()
const router = useRouter()
const store = useSaStore()

const ORG = '浙江省安全评估有限公司'
const WORKABLE = ['已接单', '前期准备', '安全管理评估', '设施安全评估', '报告编制', '待校核', '待内审', '已退回']
const EDITABLE = ['已接单', '前期准备', '安全管理评估', '设施安全评估', '报告编制', '已退回']

const orgTasks = computed(() => store.tasks.filter((t) => t.org === ORG && WORKABLE.includes(t.status)))
const currentTaskId = ref<string>((route.query.id as string) || orgTasks.value[0]?.id || '')
const task = computed(() => store.tasks.find((t) => t.id === currentTaskId.value) || null)
const canEdit = computed(() => !!task.value && EDITABLE.includes(task.value.status))

function onTaskChange() { activeStage.value = 'prepare' }
watch(() => route.query.id, (v) => { if (v) currentTaskId.value = v as string })

// ---- 步骤条 ----
const stageKeyOf: Record<string, string> = { 前期准备: 'prepare', 安全管理评估: 'mgmt', 设施安全评估: 'facility', 报告编制: 'report' }
const activeStage = ref('prepare')
const stepCurrent = computed(() => {
  if (!task.value) return 0
  if (['已提交待审核', '已备案'].includes(task.value.status)) return 5
  if (task.value.status === '待校核') return 4
  if (task.value.status === '待内审') return 4
  if (task.value.status === '已退回') return 4
  const idx = ['已接单', '前期准备', '安全管理评估', '设施安全评估', '报告编制'].indexOf(task.value.status)
  return idx < 0 ? 0 : idx
})
const stepItems = computed(() => [
  { title: '任务接收', description: task.value?.acceptTime || '—' },
  { title: '前期准备' },
  { title: '安全管理评估' },
  { title: '设施安全评估' },
  { title: '报告编制与提交' },
  { title: '审核备案' },
])
function onStageChange(key: string) {
  if (task.value) {
    const s = stageKeyOf[task.value.status]
    if (s && key !== s && !canEdit.value) {
      // 只读浏览已完成阶段不限制
    }
  }
}

// ---- 数据联取 ----
const units = computed(() => (task.value ? store.unitsOfTask(task.value.id) : []))
const riskSources = computed(() => (task.value ? store.riskSourcesOfTask(task.value.id) : []))
const hazardSum = computed(() => (task.value ? store.hazardSummary(task.value.id) : { major: 0, large: 0, general: 0, rectified: 0, total: 0 }))
const mgmtRecord = computed(() => (task.value ? store.mgmtEvalOfTask(task.value.id) : undefined))
const mgmtDone = computed(() => !!mgmtRecord.value?.done)
const unitTotalSum = computed(() => task.value?.scope.reduce((a, b) => a + b.unitTotal, 0) || 0)
const unitDoneSum = computed(() => task.value?.scope.reduce((a, b) => a + b.evaluated, 0) || 0)

function statusColor(s: string): string {
  if (s === '已备案') return 'success'
  if (s === '已提交待审核') return 'warning'
  if (s === '待校核' || s === '待内审') return 'purple'
  if (s === '待接收') return 'default'
  return 'processing'
}

// ---- 资料收集（演示本地态） ----
const materialList = reactive([
  { label: '基础资料', desc: '设施清单、设施状况资料', checked: true },
  { label: '技术资料', desc: '原设计、竣工图、交竣工验收资料、历次加固改造资料', checked: true },
  { label: '检测资料', desc: '近三年定期检测/经常性检查报告', checked: true },
  { label: '监测资料', desc: '近三年监测评估报告、长期监测报表', checked: true },
  { label: '维修资料', desc: '历年大中修设计、施工、交竣工验收资料', checked: false },
  { label: '隐患排查资料', desc: '隐患排查记录及治理清单、设施普查和体检资料', checked: true },
  { label: '特殊情况资料', desc: '地质灾害、水淹、火灾、超限运输、重大交通事故等', checked: false },
])

// ---- 风险源登记 ----
const riskOpen = ref(false)
const riskForm = reactive({ bigType: '道路' as '道路' | '桥梁' | '隧道', facilityType: undefined as FacilityType | undefined, sourceType: '', facilityName: '', reason: '' })
const riskFacilityOptions = computed<FacilityType[]>(() =>
  riskForm.bigType === '道路' ? ['城市道路'] : riskForm.bigType === '桥梁' ? ['城市桥梁', '人行天桥'] : ['城市隧道', '人行地道'],
)
const riskTypeOptions = computed(() => RISK_SOURCE_TYPES[riskForm.bigType])
function saveRiskSource() {
  if (!task.value) return
  if (!riskForm.facilityType || !riskForm.sourceType || !riskForm.facilityName.trim() || !riskForm.reason.trim()) {
    msg.warning('请完整填写风险源信息')
    return
  }
  store.addRiskSource({
    taskId: task.value.id, facilityType: riskForm.facilityType as FacilityType,
    facilityName: riskForm.facilityName, sourceType: riskForm.sourceType, reason: riskForm.reason,
  })
  riskOpen.value = false
  msg.success('风险源已登记')
}

const riskCols = [
  { title: '设施类型', dataIndex: 'facilityType', key: 'facilityType', width: 90 },
  { title: '风险源设施', dataIndex: 'facilityName', key: 'facilityName', ellipsis: true },
  { title: '风险源类型', dataIndex: 'sourceType', key: 'sourceType', width: 140 },
  { title: '判定依据', dataIndex: 'reason', key: 'reason', ellipsis: true },
  { title: '操作', key: 'action', width: 70, align: 'center' as const },
]

// ---- 划分评估单元 ----
const unitOpen = ref(false)
const unitForm = reactive({ facilityType: undefined as FacilityType | undefined, facilityName: '', unitName: '', isRiskUnit: false })
const facilityTypeOpts = (['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道'] as FacilityType[]).map((f) => ({ label: f, value: f }))
function saveUnitPlan() {
  if (!task.value) return
  if (!unitForm.facilityType || !unitForm.facilityName.trim() || !unitForm.unitName.trim()) {
    msg.warning('请完整填写单元信息')
    return
  }
  store.addUnitEval({
    taskId: task.value.id, facilityType: unitForm.facilityType,
    facilityName: unitForm.facilityName, unitName: unitForm.unitName, isRiskUnit: unitForm.isRiskUnit,
  })
  unitOpen.value = false
  msg.success(`评估单元「${unitForm.unitName}」已划分${unitForm.isRiskUnit ? '（风险源单元，必评）' : ''}`)
}
const unitCols = [
  { title: '评估单元', dataIndex: 'unitName', key: 'unitName', ellipsis: true },
  { title: '设施类型', dataIndex: 'facilityType', key: 'facilityType', width: 90 },
  { title: '设施名称', dataIndex: 'facilityName', key: 'facilityName', ellipsis: true },
  { title: '单元类别', key: 'isRiskUnit', width: 130 },
  { title: '填报状态', key: 'status', width: 90 },
]
const facilityUnitCols = [
  { title: '评估单元', dataIndex: 'unitName', key: 'unitName', ellipsis: true },
  { title: '设施类型', dataIndex: 'facilityType', key: 'facilityType', width: 90 },
  { title: '设施名称', dataIndex: 'facilityName', key: 'facilityName', ellipsis: true },
  { title: '单元类别', key: 'isRiskUnit', width: 110 },
  { title: '填报时间', dataIndex: 'fillTime', key: 'fillTime', width: 100 },
  { title: '填报状态', key: 'status', width: 150 },
  { title: '操作', key: 'action', width: 110, align: 'center' as const },
]

function finishPrepare() {
  if (!task.value) return
  if (!riskSources.value.length) {
    msg.warning('请先完成重要风险源识别登记')
    return
  }
  store.startPhase(task.value.id, '安全管理评估')
  activeStage.value = 'mgmt'
  msg.success('前期准备完成，进入安全管理评估')
}
function handleBeginPrepare() {
  if (!task.value) return
  store.beginPrepare(task.value.id)
  msg.success('已启动前期准备，请组织资料收集与风险源识别')
}
function finishMgmt() {
  if (!task.value) return
  if (!mgmtDone.value) {
    msg.warning('请先保存安全管理评估表')
    return
  }
  store.startPhase(task.value.id, '设施安全评估')
  activeStage.value = 'facility'
  msg.success('安全管理评估完成，进入设施安全评估')
}
function finishFacility() {
  if (!task.value) return
  const done = units.value.filter(u => u.status === '已填报').length
  if (!done) {
    msg.warning('请至少完成一个单元的评估表填报')
    return
  }
  Modal.confirm({
    title: '确认完成设施安全评估',
    content: `当前已填报 ${done}/${units.value.length} 个展示单元。任务范围其余单元由评估工作组分工完成后统一汇总，确认进入报告编制？`,
    onOk: () => {
      store.startPhase(task.value!.id, '报告编制')
      activeStage.value = 'report'
      msg.success('设施安全评估完成，进入报告编制')
    },
  })
}

// ---- 附录C 填报 ----
const mgmtAnswers = reactive<Record<string, '是' | '否'>>({})
const mgmtGroups = computed(() => {
  const groups: { name: string; items: (ChecklistItem & { keyName: string; idx: number })[] }[] = []
  SAFETY_MGMT_CHECKLIST.forEach((c, i) => {
    const g = groups.find((x) => x.name === c.group) || (() => { const ng = { name: c.group, items: [] }; groups.push(ng); return ng })()
    g.items.push({ ...c, keyName: `${c.group}|${c.item}|${c.desc}`, idx: i + 1 })
  })
  return groups
})
const mgmtTotal = SAFETY_MGMT_CHECKLIST.length
const mgmtFilledCount = computed(() => Object.keys(mgmtAnswers).filter((k) => mgmtAnswers[k]).length)

watch([currentTaskId, mgmtRecord], () => {
  Object.keys(mgmtAnswers).forEach((k) => delete mgmtAnswers[k])
  if (mgmtRecord.value?.answers) Object.assign(mgmtAnswers, mgmtRecord.value.answers)
}, { immediate: true })

function saveMgmt() {
  if (!task.value) return
  if (mgmtFilledCount.value < mgmtTotal) {
    msg.warning(`尚有 ${mgmtTotal - mgmtFilledCount.value} 项未填报`)
    return
  }
  store.saveMgmtEval(task.value.id, { ...mgmtAnswers })
  msg.success('安全管理评估表已保存')
}

const mgmtCols = [
  { title: '序号', dataIndex: 'idx', key: 'idx', width: 55 },
  { title: '检查项目', dataIndex: 'item', key: 'item', width: 100 },
  { title: '隐患描述', dataIndex: 'desc', key: 'desc', ellipsis: true },
  { title: '检查方式', dataIndex: 'method', key: 'method', width: 140, ellipsis: true },
  { title: '是否隐患', key: 'result', width: 130 },
]

// ---- 单元评估表填报（附录D-H） ----
const unitFillOpen = ref(false)
const fillUnit = ref<SaUnitEval | null>(null)
const fillAnswers = reactive<Record<string, '是' | '否' | '不涉及'>>({})
const fillRows = computed(() => {
  if (!fillUnit.value) return []
  const list = FACILITY_CHECKLISTS[fillUnit.value.facilityType]
  return list.map((c, i) => ({ ...c, keyName: `${c.group}|${c.item}|${c.desc}`, idx: i + 1 }))
})
const fillFilledCount = computed(() => fillRows.value.filter((r) => fillAnswers[r.keyName]).length)
const fillYesCount = computed(() => fillRows.value.filter((r) => fillAnswers[r.keyName] === '是').length)

function openUnitFill(u: SaUnitEval) {
  fillUnit.value = u
  Object.keys(fillAnswers).forEach((k) => delete fillAnswers[k])
  if (u.answers) Object.assign(fillAnswers, u.answers)
  // 演示辅助：待填报单元给少量默认（均填“否”起始）
  if (u.status === '待填报') {
    quickFill(false)
    msg.info('已按默认「否」预填，请逐项核对判定')
  }
  unitFillOpen.value = true
}
function quickFill(reset: boolean) {
  fillRows.value.forEach((r) => {
    if (reset) {
      fillAnswers[r.keyName] = '否'
    } else if (!fillAnswers[r.keyName]) {
      fillAnswers[r.keyName] = (r.group === '场所环境' && r.item.includes('保护')) ? '不涉及' : '否'
    }
  })
}
function saveUnitFill() {
  if (!task.value || !fillUnit.value) return
  if (fillFilledCount.value < fillRows.value.length) {
    msg.warning(`尚有 ${fillRows.value.length - fillFilledCount.value} 项未填报`)
    return
  }
  const taskId = task.value.id
  const unitName = fillUnit.value.unitName
  const facilityType = fillUnit.value.facilityType
  const facilityName = fillUnit.value.facilityName
  const yesItems = fillRows.value
    .filter((r) => fillAnswers[r.keyName] === '是')
    .map((r) => ({ checkItem: r.item, level: r.level, desc: r.desc }))
  store.saveUnitEval(fillUnit.value.id, { ...fillAnswers }, yesItems.length)
  store.syncUnitHazards(taskId, unitName, facilityType, facilityName, yesItems)
  unitFillOpen.value = false
  msg.success(`单元评估表已保存${yesItems.length ? `，${yesItems.length} 项隐患已登记并同步主管部门` : ''}`)
}

const fillCols = [
  { title: '序号', dataIndex: 'idx', key: 'idx', width: 55 },
  { title: '检查大类', dataIndex: 'group', key: 'group', width: 105 },
  { title: '检查项目', dataIndex: 'item', key: 'item', width: 115 },
  { title: '隐患等级', key: 'level', width: 90 },
  { title: '隐患描述', dataIndex: 'desc', key: 'desc', ellipsis: true },
  { title: '检查方式', dataIndex: 'method', key: 'method', width: 135, ellipsis: true },
  { title: '是否隐患', key: 'result', width: 190 },
  { title: '备注', key: 'note', width: 130 },
]

function appendixOf(f: FacilityType): string {
  return { 城市道路: 'D', 城市桥梁: 'E', 人行天桥: 'F', 城市隧道: 'G', 人行地道: 'H' }[f]
}

// ---- 报告编制（附录I 七章结构，数据自动汇总） ----
const reportChapters = computed(() => {
  if (!task.value) return []
  const t = task.value
  const rs = riskSources.value
  const hz = hazardSum.value
  const us = units.value
  const unitDone = us.filter((u) => u.status === '已填报').length
  const facilityText = t.scope.map((s) => `${s.type}${s.unitTotal}个单元`).join('、')
  return [
    { num: '1', title: '总则', sub: '概述 · 评估对象 · 评估原则与方法 · 评估依据', ready: true, tag: '自动生成' },
    { num: '2', title: '基本概况', sub: `受评单位：${t.targetUnit}；管养范围：${facilityText}`, ready: true, tag: '受评单位信息' },
    { num: '3', title: '重要风险源识别', sub: `已识别重要风险源 ${rs.length} 项（道路/桥梁/隧道分类识别，附风险源清单）`, ready: rs.length > 0, tag: rs.length ? `${rs.length} 项` : '待补充' },
    { num: '4', title: '安全管理评估', sub: '管理体系 · 养护管理 · 日常安全管理 · 应急管理（附录C检查表，评估对象为设施管理单位）', ready: mgmtDone.value, tag: mgmtDone.value ? '已填报' : '未完成' },
    { num: '5', title: '设施评估', sub: `道路/桥梁/隧道单元安全检查与评估（附录D–H）；展示单元 ${unitDone}/${us.length} 已填报`, ready: !us.length || unitDone > 0, tag: `${unitDone}/${us.length || '—'} 单元` },
    { num: '6', title: '评估结论', sub: `隐患清单与整治要求建议：重大 ${hz.major}、较大 ${hz.large}、一般 ${hz.general}，共 ${hz.total} 项`, ready: true, tag: '自动汇总' },
    { num: '7', title: '附件', sub: '附表（风险源清单/安全管理评估表/五类设施单元评估表） · 附图（现状位置图/风险源分布图/隐患分析图） · 佐证材料', ready: true, tag: '成果材料' },
  ]
})

// ---- 提交校核（三级签署流转） ----
const checkOpen = ref(false)
const checkForm = reactive({ leader: undefined as string | undefined, checker: undefined as string | undefined, auditor: undefined as string | undefined })
const leaderOpts = computed(() => store.staffByRole(task.value?.org || '', '项目负责人').map((p) => ({ label: `${p.name}（${p.qualification}）`, value: p.name })))
const checkerOpts = computed(() => store.staffByRole(task.value?.org || '', '报告校核').map((p) => ({ label: `${p.name}（${p.qualification}）`, value: p.name })))
const auditorOpts = computed(() => store.staffByRole(task.value?.org || '', '报告审核').map((p) => ({ label: `${p.name}（${p.qualification}）`, value: p.name })))
function openSubmitCheck() {
  if (!task.value) return
  // 完整性校验：至少完成附录C与一个单元填报
  if (!mgmtDone.value) { msg.warning('安全管理评估表（附录C）尚未完成填报'); return }
  if (units.value.length && !units.value.some((u) => u.status === '已填报')) { msg.warning('请至少完成一个设施单元的评估表填报'); return }
  checkForm.leader = task.value.staff?.leader || undefined
  checkForm.checker = task.value.staff?.checker || undefined
  checkForm.auditor = task.value.staff?.auditor || undefined
  checkOpen.value = true
}
function handleSubmitCheck() {
  if (!task.value) return
  if (!checkForm.leader || !checkForm.checker || !checkForm.auditor) {
    msg.warning('请选定项目负责人、校核人、审核人')
    return
  }
  if (checkForm.checker === checkForm.auditor) {
    msg.warning('校核人与审核人不得为同一人（三级签署相互独立）')
    return
  }
  store.submitForCheck(task.value.id, {
    leader: checkForm.leader, author: task.value.staff?.author ?? ['郑辉'], checker: checkForm.checker, auditor: checkForm.auditor,
  })
  checkOpen.value = false
  msg.success('已提交校核，报告流转至校核人')
}
function goReport() {
  router.push({ path: '/enterprise/assessment/report', query: { id: currentTaskId.value } })
}
</script>

<style scoped lang="scss">
.eval-page { display: flex; flex-direction: column; gap: 16px; }
.card { background: #fff; border-radius: 8px; padding: 24px; box-shadow: 0 1px 2px rgba(0,0,0,0.03); }

.work-header { display: flex; flex-direction: column; gap: 10px;
  .task-selector { display: flex; align-items: center; gap: 10px; .label { color: #666; font-size: 13px; } }
  .task-meta { display: flex; gap: 24px; font-size: 12.5px; color: #888; flex-wrap: wrap; } }

.stage-flex { display: grid; grid-template-columns: 1fr 1.4fr; gap: 14px; align-items: start; }
.sub-card { background: #fafafa; border: 1px solid #f0f0f0; border-radius: 8px; padding: 14px 16px; }
.sub-title { font-size: 14px; font-weight: 600; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;
  &::before { content: ''; width: 3px; height: 14px; background: #7b61ff; border-radius: 2px; } }

.material-list { display: flex; flex-direction: column; gap: 10px;
  .material-row { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border: 1px solid #f0f0f0; border-radius: 6px; background: #fff; }
  .material-desc { font-size: 11.5px; color: #999; padding-left: 26px; } }

.stage-actions { margin-top: 16px; display: flex; align-items: center; gap: 12px;
  .filled-tip { font-size: 12.5px; color: #888; margin-right: auto; } }

.risk-cols-wrap { :deep(.ant-table-wrapper) { margin-top: 0 } }

.mgmt-fill { :deep(.ant-radio-wrapper) { margin-right: 10px; } }

.unit-meta { display: flex; flex-wrap: wrap; gap: 18px; font-size: 13px; color: #666; margin-bottom: 12px; b { color: #333; } }
.auto-tip { font-size: 12px; color: #fa541c; }
.fill-actions { margin-top: 14px; display: flex; align-items: center; gap: 12px;
  .filled-tip { font-size: 12.5px; color: #888; margin-right: auto; } }

.risk-form { display: flex; flex-direction: column; gap: 14px;
  .form-row { display: flex; align-items: center; gap: 12px;
    .fl { width: 70px; text-align: right; font-size: 13px; color: #666; flex-shrink: 0; } }
}

.outline-list { display: none; }

.summary-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px 24px;
  .sum-item { display: flex; justify-content: space-between; padding: 8px 12px; background: #fff; border: 1px solid #f0f0f0; border-radius: 6px;
    .k { font-size: 12.5px; color: #999; } .v { font-size: 14px; font-weight: 600; color: #333; }
    .text-red { color: #cf1322; } .text-orange { color: #fa8c16; } .text-yellow { color: #d4b106; } } }

.del-link { color: #ff4d4f; }

.report-chapters { display: flex; flex-direction: column; gap: 10px; }
.chapter { display: flex; flex-direction: column; gap: 4px; padding: 10px 14px; border-radius: 8px; background: #fff; border: 1px solid #f0f0f0;
  .ch-head { display: flex; align-items: center; gap: 10px;
    .ch-num { font-size: 16px; font-weight: 700; color: #7b61ff; min-width: 18px; }
    .ch-title { font-size: 14px; font-weight: 600; color: #333; }
    .ch-tag { margin-left: auto; } }
  .ch-sub { font-size: 12.5px; color: #888; line-height: 1.7; padding-left: 28px; }
  &.dim { border-style: dashed; } }
.flow-panel { margin-top: 16px; background: #fafafa; border: 1px solid #f0f0f0; border-radius: 8px; padding: 14px 16px;
  .flow-line { display: flex; gap: 12px; align-items: baseline;
    .fs { font-weight: 600; font-size: 13px; color: #333; } .fu { font-size: 12.5px; color: #7b61ff; } .ft { font-size: 12px; color: #999; margin-left: auto; } }
  .flow-note { margin-top: 2px; font-size: 12.5px; color: #666; background: #fff; border-radius: 4px; padding: 4px 8px; }
  .flow-empty { font-size: 13px; color: #999; padding: 6px 0; }
  .staff-line { margin-top: 10px; font-size: 13px; color: #555; b { color: #7b61ff; } } }
.check-form { display: flex; flex-direction: column; gap: 14px;
  .check-tip { margin: 0; font-size: 12.5px; color: #888; background: #f7f7ff; border-radius: 6px; padding: 10px 12px; line-height: 1.8; }
  .form-row { display: flex; align-items: center; gap: 12px;
    .fl2 { width: 76px; text-align: right; font-size: 13px; color: #666; flex-shrink: 0; } }
  .authors-line { font-size: 13px; color: #333; font-weight: 600; } }
</style>
