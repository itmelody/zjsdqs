<template>
  <div class="sa-config-page">
    <!-- ====== 列表态 ====== -->
    <template v-if="viewMode === 'list'">
      <a-tabs v-model:activeKey="activeTab">
        <a-tab-pane key="check" tab="检查内容配置" />
        <a-tab-pane key="material" tab="材料内容配置" />
        <a-tab-pane key="risk" tab="重要风险源配置" />
      </a-tabs>

      <!-- 检查内容配置 -->
      <template v-if="activeTab === 'check'">
        <div class="action-bar"><a-button type="primary" @click="openSheetEdit('add')"><PlusOutlined />新增子单元表格</a-button></div>
        <a-table v-if="activeTab === 'check'" :data-source="checkList" :columns="checkColumns" :pagination="false" size="middle" bordered row-key="checkId">
          <template #headerCell="{ column }">
            <template v-if="column.key === 'unitName'">评估单元&nbsp;&nbsp;<a @click="openUnitModal" style="font-size: 12px; font-weight: 400">编辑</a></template>
          </template>
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'action'">
              <a style="margin-right: 8px" @click="openSheetEdit('edit', record as CheckRow)">编辑</a>
              <a style="margin-right: 8px" :style="index === 0 || checkList[index - 1].evalType !== (record as CheckRow).evalType ? { color: '#bbb', pointerEvents: 'none' } : {}" @click="moveRow('check', index, -1)">上移</a>
              <a style="margin-right: 8px" :style="index === checkList.length - 1 || checkList[index + 1].evalType !== (record as CheckRow).evalType ? { color: '#bbb', pointerEvents: 'none' } : {}" @click="moveRow('check', index, 1)">下移</a>
              <a style="color: #ff4d4f" @click="removeRow('check', record as CheckRow)">删除</a>
            </template>
          </template>
        </a-table>
      </template>

      <!-- 重要风险源配置（编制端地图标注表单的大类/小类字典） -->
      <template v-else-if="activeTab === 'risk'">
        <div class="action-bar"><a-button type="primary" @click="openRiskModal('add')"><PlusOutlined />新增风险源大类</a-button></div>
        <a-table :data-source="riskList" :columns="riskColumns" :pagination="false" size="middle" bordered :row-key="(_: RiskCategory, i: number) => i">
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'riskTypes'">
              <a-tag v-for="t in (record as RiskCategory).types" :key="t" color="blue">{{ t }}<template v-if="t === '城市桥梁'">（含人行天桥）</template><template v-else-if="t === '城市隧道'">（含人行地道）</template></a-tag>
            </template>
            <template v-else-if="column.key === 'smallCount'">
              <a @click="openRiskModal('edit', record as RiskCategory)">{{ (record as RiskCategory).small.length }}</a>
            </template>
            <template v-else-if="column.key === 'smallPreview'">
              <span class="risk-small-preview">{{ (record as RiskCategory).small.join('、') || '—' }}</span>
            </template>
            <template v-else-if="column.key === 'action'">
              <a style="margin-right: 8px" @click="openRiskModal('edit', record as RiskCategory)">编辑</a>
              <a style="margin-right: 8px" :style="index === 0 ? { color: '#bbb', pointerEvents: 'none' } : {}" @click="moveRiskRow(index, -1)">上移</a>
              <a style="margin-right: 8px" :style="index === riskList.length - 1 ? { color: '#bbb', pointerEvents: 'none' } : {}" @click="moveRiskRow(index, 1)">下移</a>
              <a style="color: #ff4d4f" @click="removeRiskRow(index)">删除</a>
            </template>
          </template>
        </a-table>
      </template>

      <!-- 材料内容配置 -->
      <template v-else>
        <div class="action-bar"><a-button type="primary" @click="openMaterialModal('add')"><PlusOutlined />新增附件</a-button></div>
        <a-table :data-source="materialList" :columns="materialColumns" :pagination="false" size="middle" bordered row-key="matId">
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'required'">
              <a-tag :color="(record as MaterialRow).required === '是' ? 'green' : 'default'">{{ (record as MaterialRow).required }}</a-tag>
            </template>
            <template v-if="column.key === 'action'">
              <a style="margin-right: 8px" @click="openMaterialModal('edit', record as MaterialRow)">编辑</a>
              <a style="margin-right: 8px" :style="index === 0 || materialList[index - 1].evalType !== (record as MaterialRow).evalType ? { color: '#bbb', pointerEvents: 'none' } : {}" @click="moveRow('material', index, -1)">上移</a>
              <a style="margin-right: 8px" :style="index === materialList.length - 1 || materialList[index + 1].evalType !== (record as MaterialRow).evalType ? { color: '#bbb', pointerEvents: 'none' } : {}" @click="moveRow('material', index, 1)">下移</a>
              <a style="color: #ff4d4f" @click="removeRow('material', record as MaterialRow)">删除</a>
            </template>
          </template>
        </a-table>
      </template>
    </template>

    <!-- ====== 编辑态（新增/编辑子单元表格，整页视图切换） ====== -->
    <template v-else>
      <div class="edit-head">
        <a-button @click="backToList"><ArrowLeftOutlined />返回列表</a-button>
        <span class="edit-title">{{ sheetEditMode === 'add' ? '新增子单元表格' : '编辑子单元表格' }}</span>
        <span class="edit-actions">
          <a-button type="primary" @click="saveSheet(true)">保存并返回列表</a-button>
          <a-button @click="saveSheet(false)" style="margin-left: 8px">保存且留在当前页</a-button>
        </span>
      </div>

      <!-- 基础信息 -->
      <div class="card-block">
        <div class="block-title">基础信息</div>
        <a-form :label-col="{ span: 4 }" :wrapper-col="{ span: 18 }">
          <a-form-item label="评估单元" required>
            <a-select v-model:value="sheetForm.evalType" placeholder="请选择评估类型" style="width: 240px" allowClear @change="onFormTypeChange">
              <a-select-option v-for="t in EVAL_TYPES" :key="t" :value="t">{{ t }}</a-select-option>
            </a-select>
            <a-select v-model:value="sheetForm.unitName" placeholder="请选择评估单元" style="width: 240px; margin-left: 12px" allowClear show-search>
              <a-select-option v-for="u in unitOptionsOf(sheetForm.evalType)" :key="u" :value="u">{{ u }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="子单元表格名称" required>
            <a-input v-model:value="sheetForm.sheetName" placeholder="请输入子单元表格名称" style="width: 480px" />
          </a-form-item>
        </a-form>
      </div>

      <!-- 检查内容 -->
      <div class="card-block">
        <div class="block-title">
          检查内容
          <span class="block-actions">
            <a-button type="primary" size="small" @click="openItemModal('add')"><PlusOutlined />新建检查内容</a-button>
            <a-button size="small" style="margin-left: 8px; color: #fa8c16; border-color: #fa8c16" @click="batchImport">批量导入</a-button>
            <a-button size="small" style="margin-left: 8px" @click="downloadTemplate">下载导入模板</a-button>
          </span>
        </div>
        <a-table :data-source="sheetForm.items" :columns="itemColumns" :pagination="false" size="small" bordered row-key="itemId">
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'level'">
              <a-tag :color="levelColor((record as SheetItem).level)">{{ (record as SheetItem).level }}</a-tag>
            </template>
            <template v-if="column.key === 'action'">
              <a style="margin-right: 8px" @click="openItemModal('edit', record as SheetItem, index)">编辑</a>
              <a style="margin-right: 8px" :style="canMoveItem(index, -1) ? {} : { color: '#bbb', pointerEvents: 'none' }" @click="moveItem(index, -1)">上移</a>
              <a style="margin-right: 8px" :style="canMoveItem(index, 1) ? {} : { color: '#bbb', pointerEvents: 'none' }" @click="moveItem(index, 1)">下移</a>
              <a style="color: #ff4d4f" @click="removeItem(index)">删除</a>
            </template>
          </template>
        </a-table>
      </div>
    </template>

    <!-- 评估单元管理弹窗（评估单元列头编辑） -->
    <a-modal v-model:open="unitModalVisible" title="评估单元管理" width="680px" okText="确 定" cancelText="取 消" @ok="saveUnits" @cancel="unitModalVisible = false">
      <a-table :data-source="unitRows" :columns="unitCols" :pagination="false" size="small" bordered row-key="uid">
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'unitName'">
            <a-input v-model:value="(record as UnitRow).unitName" placeholder="请输入评估单元" />
          </template>
          <template v-if="column.key === 'action'">
            <a style="margin-right: 8px" :style="index === 0 || unitRows[index - 1].evalType !== (record as UnitRow).evalType ? { color: '#bbb', pointerEvents: 'none' } : {}" @click="moveUnitRow(index, -1)">上移</a>
            <a style="margin-right: 8px" :style="index === unitRows.length - 1 || unitRows[index + 1].evalType !== (record as UnitRow).evalType ? { color: '#bbb', pointerEvents: 'none' } : {}" @click="moveUnitRow(index, 1)">下移</a>
            <a style="margin-right: 8px" @click="addUnitRow(index)">添加一项</a>
            <a style="color: #ff4d4f" @click="removeUnitRow(index)">删除</a>
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- 检查项编辑弹窗 -->
    <a-modal v-model:open="itemModalVisible" :title="itemEditMode === 'add' ? '新建检查内容' : '编辑检查内容'" width="620px" okText="确 定" cancelText="取 消" @ok="saveItem" @cancel="itemModalVisible = false">
      <a-form :label-col="{ span: 7 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="一级评估项目" required><a-input v-model:value="itemForm.group" placeholder="请输入一级评估项目" /></a-form-item>
        <a-form-item label="二级评估项目" required><a-input v-model:value="itemForm.item" placeholder="请输入二级评估项目" /></a-form-item>
        <a-form-item label="隐患等级" required>
          <a-select v-model:value="itemForm.level" placeholder="请选择" style="width: 200px" allowClear>
            <a-select-option v-for="lv in HAZARD_LEVELS" :key="lv" :value="lv">{{ lv }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="是否必查" required>
          <a-radio-group v-model:value="itemForm.mustCheck"><a-radio value="是">是</a-radio><a-radio value="否">否</a-radio></a-radio-group>
        </a-form-item>
        <a-form-item label="是否需要关联工程项目" required>
          <a-radio-group v-model:value="itemForm.linkProject"><a-radio value="是">是</a-radio><a-radio value="否">否</a-radio></a-radio-group>
        </a-form-item>
        <a-form-item label="隐患问题描述" required><a-textarea v-model:value="itemForm.desc" placeholder="请输入隐患问题描述" :rows="3" /></a-form-item>
        <a-form-item label="建议整改措施"><a-textarea v-model:value="itemForm.advice" placeholder="请输入建议整改措施" :rows="3" /></a-form-item>
        <a-form-item label="整改期限" required>
          <a-radio-group v-model:value="itemForm.deadlineType">
            <a-radio value="立即整改">立即整改</a-radio>
            <a-radio value="自定义天数">自定义天数</a-radio>
            <a-radio value="按计划实施">按计划实施</a-radio>
          </a-radio-group>
          <a-input v-if="itemForm.deadlineType === '自定义天数'" v-model:value="itemForm.deadlineDays" placeholder="请输入天数" :maxlength="3" style="width: 140px; margin-top: 6px">
            <template #suffix>天</template>
          </a-input>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 材料附件弹窗（样式对齐污水系统「附件」） -->
    <a-modal v-model:open="materialModalVisible" title="附件" width="520px" okText="确定" cancelText="取消" @ok="saveMaterial" @cancel="materialModalVisible = false">
      <a-form :label-col="{ span: 7 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="评估类型" required>
          <a-radio-group v-model:value="materialForm.evalType">
            <a-radio v-for="t in EVAL_TYPES" :key="t" :value="t">{{ t }}</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="是否必传" required>
          <a-radio-group v-model:value="materialForm.required"><a-radio value="是">是</a-radio><a-radio value="否">否</a-radio></a-radio-group>
        </a-form-item>
        <a-form-item label="附件类型名称" required><a-input v-model:value="materialForm.matName" placeholder="" /></a-form-item>
      </a-form>
    </a-modal>
    <!-- 重要风险源配置编辑弹窗（大类 + 小类列表维护） -->
    <a-modal v-model:open="riskModalVisible" :title="riskEditMode === 'add' ? '新增风险源大类' : '编辑风险源大类'" width="560px" okText="确 定" cancelText="取 消" @ok="saveRisk">
      <a-form :label-col="{ span: 5 }" :wrapper-col="{ span: 18 }">
        <a-form-item label="风险源大类" required>
          <a-input v-model:value="riskForm.big" placeholder="请输入风险源大类名称" :maxlength="20" />
        </a-form-item>
        <a-form-item label="适用设施类型" required>
          <a-checkbox-group v-model:value="riskForm.types">
            <a-checkbox v-for="t in RISK_FACILITY_GROUPS" :key="t" :value="t">{{ t }}</a-checkbox>
          </a-checkbox-group>
          <div style="color: rgba(0, 0, 0, 0.45); font-size: 12px; margin-top: 4px">导则口径：人行天桥归城市桥梁、人行地道归城市隧道（附录B 按道路/桥梁/隧道三组划分）</div>
        </a-form-item>
        <a-form-item label="风险源小类" required>
          <div class="risk-small-editor">
            <div v-for="(s, i) in riskForm.small" :key="i" class="risk-small-chip">
              <span>{{ s }}</span>
              <a @click="riskForm.small.splice(i, 1)">×</a>
            </div>
            <a-input-search v-if="riskForm.small.length < 12" v-model:value="riskNewSmall" placeholder="输入小类名称后回车/点击添加" enter-button="添加" size="small" style="width: 220px" @search="addRiskSmall" />
          </div>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { PlusOutlined, ArrowLeftOutlined } from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'
import { SAFETY_MGMT_CHECKLIST, FACILITY_CHECKLISTS, HAZARD_LEVELS, FACILITY_TYPES } from '@/utils/saChecklistData'
import type { ChecklistItem } from '@/utils/saChecklistData'
import { loadRiskConfig, saveRiskConfig, RISK_FACILITY_GROUPS, type RiskCategory } from '@/utils/saRiskSourceData'

// ===== 道桥隧导则口径：评估类型两级 =====
const EVAL_TYPES = ['安全管理评估', '设施安全评估'] as const

// ===== 数据模型 =====
interface SheetItem {
  itemId: number; group: string; item: string; level: string
  mustCheck: '是' | '否'; linkProject: '是' | '否'; desc: string; advice: string
  deadlineType: '立即整改' | '按计划实施' | '自定义天数'; deadlineDays: string
}
interface CheckRow { checkId: number; evalType: string; unitName: string; sheetName: string; items: SheetItem[] }
interface MaterialRow { matId: number; evalType: string; matName: string; required: '是' | '否' }

let sheetSeq = 100
let itemSeq = 1000
let matSeq = 100

// 检查模板 → 检查项（导则附录 C + D/E/F/G/H 逐条；期限按排查导则逐条核定，数据自带 dl 字段）
function toItems(list: ChecklistItem[]): SheetItem[] {
  return list.map(o => ({
    itemId: ++itemSeq, group: o.group, item: o.item, level: o.level,
    mustCheck: (o.level === '重大隐患' || o.level === '较大隐患') ? '是' as const : '否' as const,
    linkProject: '否' as const,
    desc: o.desc, advice: '',
    deadlineType: o.dl.type, deadlineDays: o.dl.type === '自定义天数' && o.dl.days ? String(o.dl.days) : '',
  }))
}
// 展示用：整改期限文本
function deadlineText(i: Pick<SheetItem, 'deadlineType' | 'deadlineDays'>): string {
  if (i.deadlineType === '立即整改') return '立即整改'
  if (i.deadlineType === '按计划实施') return '按计划实施'
  return i.deadlineDays ? `${i.deadlineDays}天` : '自定义天数'
}

const checkList = ref<CheckRow[]>([
  { checkId: ++sheetSeq, evalType: '安全管理评估', unitName: '安全管理', sheetName: '安全管理评估表', items: toItems(SAFETY_MGMT_CHECKLIST) },
  { checkId: ++sheetSeq, evalType: '设施安全评估', unitName: '城市道路', sheetName: '城市道路单元安全评估表', items: toItems(FACILITY_CHECKLISTS['城市道路']) },
  { checkId: ++sheetSeq, evalType: '设施安全评估', unitName: '城市桥梁', sheetName: '城市桥梁单元安全评估表', items: toItems(FACILITY_CHECKLISTS['城市桥梁']) },
  { checkId: ++sheetSeq, evalType: '设施安全评估', unitName: '城市桥梁', sheetName: '城市人行天桥单元安全评估表', items: toItems(FACILITY_CHECKLISTS['人行天桥']) },
  { checkId: ++sheetSeq, evalType: '设施安全评估', unitName: '城市隧道', sheetName: '城市隧道单元安全评估表', items: toItems(FACILITY_CHECKLISTS['城市隧道']) },
  { checkId: ++sheetSeq, evalType: '设施安全评估', unitName: '城市隧道', sheetName: '城市人行地道单元安全评估表', items: toItems(FACILITY_CHECKLISTS['人行地道']) },
])

// 材料附件种子（《城市道路系统运行安全评估导则（试行）》附录A 资料清单原文口径）
const materialList = ref<MaterialRow[]>([
  // A.1 安全管理资料 → 安全管理评估
  { matId: ++matSeq, evalType: '安全管理评估', matName: '管理体系文件', required: '是' },
  { matId: ++matSeq, evalType: '安全管理评估', matName: '安全培训资料', required: '是' },
  { matId: ++matSeq, evalType: '安全管理评估', matName: '日常养护资料', required: '是' },
  { matId: ++matSeq, evalType: '安全管理评估', matName: '应急管理资料', required: '是' },
  // A.2 道路设施资料 / A.3 桥梁设施资料 / A.4 隧道设施资料 → 设施安全评估
  { matId: ++matSeq, evalType: '设施安全评估', matName: '基础资料', required: '是' },
  { matId: ++matSeq, evalType: '设施安全评估', matName: '检测报告', required: '是' },
  { matId: ++matSeq, evalType: '设施安全评估', matName: '维修资料', required: '是' },
  { matId: ++matSeq, evalType: '设施安全评估', matName: '监测资料', required: '是' },
  { matId: ++matSeq, evalType: '设施安全评估', matName: '隐患排查资料', required: '是' },
  { matId: ++matSeq, evalType: '设施安全评估', matName: '特殊情况资料', required: '否' },
])

const activeTab = ref<'check' | 'material' | 'risk'>('check')
const viewMode = ref<'list' | 'edit'>('list')

// ===== 重要风险源配置（编制端地图标注表单的大类/小类字典；大类/小类严格对齐导则附录B，localStorage 持久化，全端下拉同步引用） =====
const riskList = ref<RiskCategory[]>(loadRiskConfig())
function riskTypesKey(c: RiskCategory): string { return c.types.slice().sort().join(',') }
function riskTypeSpan(rec: RiskCategory, index: number): number {
  if (index === 0 || riskTypesKey(riskList.value[index - 1]) !== riskTypesKey(rec)) {
    let span = 1
    for (let i = index + 1; i < riskList.value.length && riskTypesKey(riskList.value[i]) === riskTypesKey(rec); i++) span++
    return span
  }
  return 0
}
// 聚合重排：相同适用设施类型的行相邻（组内保持当前相对顺序），保证类型列合并单元格始终成立
function riskRegroup() {
  const order: string[] = []
  const groups: Record<string, RiskCategory[]> = {}
  riskList.value.forEach(r => { const k = riskTypesKey(r); if (!groups[k]) { groups[k] = []; order.push(k) }; groups[k].push(r) })
  riskList.value = order.flatMap(k => groups[k])
}
const riskColumns = [
  { title: '风险源大类', dataIndex: 'big', key: 'big', width: 170 },
  { title: '适用设施类型', key: 'riskTypes', width: 150, customCell: (record: RiskCategory, index: number) => ({ rowSpan: riskTypeSpan(record, index) }) },
  { title: '小类数量', key: 'smallCount', width: 90, align: 'center' as const },
  { title: '小类明细', key: 'smallPreview' },
  { title: '操作', key: 'action', width: 210 },
]
function persistRisk() { riskRegroup(); saveRiskConfig(riskList.value) }
const riskModalVisible = ref(false)
const riskEditMode = ref<'add' | 'edit'>('add')
const riskForm = ref<RiskCategory>({ big: '', small: [], types: [] })
const riskNewSmall = ref('')
const riskEditRow = ref<RiskCategory | null>(null)   // 编辑目标行对象引用（名称可改，按引用定位）
function openRiskModal(mode: 'add' | 'edit', row?: RiskCategory) {
  riskEditMode.value = mode
  riskEditRow.value = mode === 'edit' ? row! : null
  riskForm.value = mode === 'add' ? { big: '', small: [], types: [] } : { big: row!.big, small: [...row!.small], types: [...row!.types] }
  riskNewSmall.value = ''
  riskModalVisible.value = true
}
function addRiskSmall() {
  const s = riskNewSmall.value.trim()
  if (!s) return
  if (riskForm.value.small.includes(s)) { message.warning('小类名称已存在'); return }
  riskForm.value.small.push(s)
  riskNewSmall.value = ''
}
function saveRisk() {
  const f = riskForm.value
  if (!f.big.trim()) { message.warning('请输入风险源大类名称'); return }
  if (!f.types.length) { message.warning('请选择适用设施类型'); return }
  if (!f.small.length) { message.warning('请至少添加一个小类'); return }
  const dup = riskList.value.find(c => c.big === f.big.trim() && c !== riskEditRow.value && c.types.some(t => f.types.includes(t)))
  if (dup) { message.warning('该大类名称已适用于相同设施类型'); return }
  if (riskEditMode.value === 'add') riskList.value.push({ big: f.big.trim(), small: [...f.small], types: [...f.types] })
  else if (riskEditRow.value) { riskEditRow.value.big = f.big.trim(); riskEditRow.value.small = [...f.small]; riskEditRow.value.types = [...f.types] }
  persistRisk()
  riskModalVisible.value = false
}
function moveRiskRow(index: number, dir: -1 | 1) {
  const j = index + dir
  if (j < 0 || j >= riskList.value.length) return
  if (riskTypesKey(riskList.value[index]) !== riskTypesKey(riskList.value[j])) { message.warning('不支持跨设施类型调整顺序'); return }
  const arr = riskList.value
  ;[arr[index], arr[j]] = [arr[j], arr[index]]
  persistRisk()
}
function removeRiskRow(index: number) {
  const c = riskList.value[index]
  if (riskList.value.length <= 1) { message.warning('至少保留一个大类'); return }
  Modal.confirm({
    title: '删除确认',
    content: `确定删除风险源大类“${c.big}”及其全部小类吗？`,
    okText: '删 除', okType: 'danger', cancelText: '取 消',
    onOk() { riskList.value.splice(index, 1); persistRisk() },
  })
}

// ===== 列定义（评估类型/评估单元用 customCell 实现真合并单元格：rowspan 挂 td，多余 td 不渲染） =====
const checkColumns = [
  { title: '评估类型', dataIndex: 'evalType', key: 'evalType', width: 140, customCell: (record: CheckRow, index: number) => ({ rowSpan: typeRowSpan(record, index) }) },
  { title: '评估单元', dataIndex: 'unitName', key: 'unitName', width: 140, customCell: (record: CheckRow, index: number) => ({ rowSpan: unitRowSpan(record, index) }) },
  { title: '子单元表格名称', dataIndex: 'sheetName', key: 'sheetName' },
  { title: '检查总项', key: 'itemCount', width: 100, customRender: ({ record }: { record: CheckRow }) => record.items.length },
  { title: '操作', key: 'action', width: 210 },
]
const materialColumns = [
  { title: '评估类型', dataIndex: 'evalType', key: 'evalType', width: 160, customCell: (record: MaterialRow, index: number) => ({ rowSpan: matTypeRowSpan(record, index) }) },
  { title: '附件类型名称', dataIndex: 'matName', key: 'matName' },
  { title: '是否必传', key: 'required', width: 100 },
  { title: '操作', key: 'action', width: 210 },
]
const itemColumns = [
  { title: '一级评估项目', dataIndex: 'group', key: 'group', width: 120, customCell: (record: SheetItem, index: number) => ({ rowSpan: itemGroupSpan(record, index) }) },
  { title: '二级评估项目', dataIndex: 'item', key: 'item', width: 130 },
  { title: '隐患等级', key: 'level', width: 92 },
  { title: '隐患问题描述', dataIndex: 'desc', key: 'desc' },
  { title: '建议整改措施', dataIndex: 'advice', key: 'advice', width: 150, ellipsis: true },
  { title: '整改期限', key: 'deadline', width: 100, customRender: ({ record }: { record: SheetItem }) => deadlineText(record) },
  { title: '操作', key: 'action', width: 200, fixed: 'right' as const },
]
const unitCols = [
  { title: '评估类型', dataIndex: 'evalType', key: 'evalType', width: 150, customCell: (record: UnitRow, index: number) => ({ rowSpan: unitTypeSpan(record, index) }) },
  { title: '* 评估单元', key: 'unitName' },
  { title: '操作', key: 'action', width: 230 },
]

function levelColor(lv: string): string { return lv === '重大隐患' ? 'red' : lv === '较大隐患' ? 'orange' : 'blue' }

// ===== 合并单元格 =====
function typeRowSpan(rec: CheckRow, index: number): number {
  if (index === 0 || checkList.value[index - 1].evalType !== rec.evalType) {
    let span = 1
    for (let i = index + 1; i < checkList.value.length && checkList.value[i].evalType === rec.evalType; i++) span++
    return span
  }
  return 0
}
function unitRowSpan(rec: CheckRow, index: number): number {
  if (index === 0 || checkList.value[index - 1].unitName !== rec.unitName || checkList.value[index - 1].evalType !== rec.evalType) {
    let span = 1
    for (let i = index + 1; i < checkList.value.length && checkList.value[i].unitName === rec.unitName && checkList.value[i].evalType === rec.evalType; i++) span++
    return span
  }
  return 0
}
function matTypeRowSpan(rec: MaterialRow, index: number): number {
  if (index === 0 || materialList.value[index - 1].evalType !== rec.evalType) {
    let span = 1
    for (let i = index + 1; i < materialList.value.length && materialList.value[i].evalType === rec.evalType; i++) span++
    return span
  }
  return 0
}
function itemGroupSpan(rec: SheetItem, index: number): number {
  const list = sheetForm.value.items
  if (index === 0 || list[index - 1].group !== rec.group) {
    let span = 1
    for (let i = index + 1; i < list.length && list[i].group === rec.group; i++) span++
    return span
  }
  return 0
}

// ===== 评估单元管理弹窗 =====
interface UnitRow { uid: number; evalType: string; unitName: string }
let unitSeq = 500
const unitModalVisible = ref(false)
const unitRows = ref<UnitRow[]>([])
function openUnitModal() {
  const seen = new Set<string>()
  unitRows.value = checkList.value.filter(r => { const k = `${r.evalType}|${r.unitName}`; if (seen.has(k)) return false; seen.add(k); return true }).map(r => ({ uid: ++unitSeq, evalType: r.evalType, unitName: r.unitName }))
  unitModalVisible.value = true
}
function unitTypeSpan(rec: UnitRow, index: number): number {
  if (index === 0 || unitRows.value[index - 1].evalType !== rec.evalType) {
    let span = 1
    for (let i = index + 1; i < unitRows.value.length && unitRows.value[i].evalType === rec.evalType; i++) span++
    return span
  }
  return 0
}
function moveUnitRow(index: number, dir: -1 | 1) {
  const target = index + dir
  if (target < 0 || target >= unitRows.value.length) return
  if (unitRows.value[index].evalType !== unitRows.value[target].evalType) { Modal.warning({ title: '提示', content: '不支持跨评估类型调整顺序。' }); return }
  ;[unitRows.value[index], unitRows.value[target]] = [unitRows.value[target], unitRows.value[index]]
}
function addUnitRow(index: number) {
  const cur = unitRows.value[index]
  unitRows.value.splice(index + 1, 0, { uid: ++unitSeq, evalType: cur.evalType, unitName: '' })
}
function removeUnitRow(index: number) {
  if (unitRows.value.length <= 1) { Modal.warning({ title: '提示', content: '至少保留一个评估单元。' }); return }
  unitRows.value.splice(index, 1)
}
function saveUnits() {
  const invalid = unitRows.value.find(r => !r.unitName.trim())
  if (invalid) { Modal.warning({ title: '提示', content: '评估单元名称不能为空。' }); return }
  Modal.success({ title: '保存成功', content: '评估单元配置已更新（演示，未联动重算各表格归属）。' })
  unitModalVisible.value = false
}

// ===== 子单元表格编辑（整页视图） =====
const sheetEditMode = ref<'add' | 'edit'>('add')
const sheetEditId = ref<number | null>(null)
const sheetForm = ref<{ evalType?: string; unitName?: string; sheetName: string; items: SheetItem[] }>({ sheetName: '', items: [] })

const UNIT_SHEET_MAP: { evalType: string; unit: string; sheet: string; items: SheetItem[] }[] = [
  { evalType: '安全管理评估', unit: '安全管理', sheet: '安全管理评估表', items: toItems(SAFETY_MGMT_CHECKLIST) },
  ...FACILITY_TYPES.map((t) => ({
    evalType: '设施安全评估',
    unit: t === '人行天桥' ? '城市桥梁' : t === '人行地道' ? '城市隧道' : t,
    sheet: `${t}单元安全评估表`,
    items: toItems(FACILITY_CHECKLISTS[t]),
  })),
]
function unitOptionsOf(evalType?: string): string[] { return Array.from(new Set(UNIT_SHEET_MAP.filter(m => m.evalType === evalType).map(m => m.unit))) }

function openSheetEdit(mode: 'add' | 'edit', record?: CheckRow) {
  sheetEditMode.value = mode
  if (mode === 'add') {
    sheetEditId.value = null
    sheetForm.value = { evalType: undefined, unitName: undefined, sheetName: '', items: [] }
  } else if (record) {
    sheetEditId.value = record.checkId
    sheetForm.value = { evalType: record.evalType, unitName: record.unitName, sheetName: record.sheetName, items: record.items.map(i => ({ ...i })) }
  }
  viewMode.value = 'edit'
}
function onFormTypeChange() { sheetForm.value.unitName = undefined }
function backToList() { viewMode.value = 'list' }
// 聚合重排：相同评估类型的行相邻，同类型内相同评估单元的行相邻（组内保持当前相对顺序）。
// 保证新增/编辑/移动后合并单元格（rowSpan 依赖物理相邻）始终成立。
function regroupCheckList() {
  const list = checkList.value
  const typeOrder: string[] = []
  const unitsOf: Record<string, string[]> = {}
  list.forEach(r => {
    if (!typeOrder.includes(r.evalType)) typeOrder.push(r.evalType)
    if (!unitsOf[r.evalType]) unitsOf[r.evalType] = []
    if (!unitsOf[r.evalType].includes(r.unitName)) unitsOf[r.evalType].push(r.unitName)
  })
  const sorted: CheckRow[] = []
  typeOrder.forEach(t => (unitsOf[t] || []).forEach(u => list.forEach(r => { if (r.evalType === t && r.unitName === u) sorted.push(r) })))
  checkList.value = sorted
}
function saveSheet(back: boolean) {
  const f = sheetForm.value
  if (!f.evalType) { Modal.warning({ title: '提示', content: '请选择评估类型。' }); return }
  if (!f.unitName) { Modal.warning({ title: '提示', content: '请选择评估单元。' }); return }
  if (!f.sheetName.trim()) { Modal.warning({ title: '提示', content: '请输入子单元表格名称。' }); return }
  if (f.items.length === 0) { Modal.warning({ title: '提示', content: '请至少配置一条检查内容。' }); return }
  if (sheetEditMode.value === 'add') {
    checkList.value.push({ checkId: ++sheetSeq, evalType: f.evalType, unitName: f.unitName, sheetName: f.sheetName.trim(), items: f.items.map(i => ({ ...i })) })
    regroupCheckList()
    Modal.success({ title: '保存成功', content: `子单元表格「${f.sheetName}」已新增。` })
  } else if (sheetEditId.value) {
    const target = checkList.value.find(r => r.checkId === sheetEditId.value)
    if (target) { target.evalType = f.evalType; target.unitName = f.unitName; target.sheetName = f.sheetName.trim(); target.items = f.items.map(i => ({ ...i })) }
    regroupCheckList()
    Modal.success({ title: '保存成功', content: `子单元表格「${f.sheetName}」已更新。` })
  }
  if (back) viewMode.value = 'list'
}

// ===== 检查项编辑弹窗 =====
const itemModalVisible = ref(false)
const itemEditMode = ref<'add' | 'edit'>('add')
const itemEditIndex = ref(-1)
interface ItemFormState {
  group: string; item: string; level: string
  mustCheck: '是' | '否'; linkProject: '是' | '否'; desc: string; advice: string
  deadlineType: '立即整改' | '按计划实施' | '自定义天数' | undefined; deadlineDays: string
}
const itemForm = ref<ItemFormState>({ group: '', item: '', level: undefined as unknown as string, mustCheck: '是', linkProject: '否', desc: '', advice: '', deadlineType: undefined, deadlineDays: '' })
function openItemModal(mode: 'add' | 'edit', record?: SheetItem, index?: number) {
  itemEditMode.value = mode
  if (mode === 'add') {
    itemEditIndex.value = -1
    itemForm.value = { group: '', item: '', level: undefined as unknown as string, mustCheck: '是', linkProject: '否', desc: '', advice: '', deadlineType: undefined, deadlineDays: '' }
  } else if (record && index !== undefined) {
    itemEditIndex.value = index
    itemForm.value = {
      group: record.group, item: record.item, level: record.level,
      mustCheck: record.mustCheck, linkProject: record.linkProject, desc: record.desc, advice: record.advice,
      deadlineType: record.deadlineType, deadlineDays: record.deadlineDays,
    }
  }
  itemModalVisible.value = true
}
function saveItem() {
  const f = itemForm.value
  if (!f.group.trim()) { Modal.warning({ title: '提示', content: '请输入一级评估项目。' }); return }
  if (!f.item.trim()) { Modal.warning({ title: '提示', content: '请输入二级评估项目。' }); return }
  if (!f.level) { Modal.warning({ title: '提示', content: '请选择隐患等级。' }); return }
  if (!f.desc.trim()) { Modal.warning({ title: '提示', content: '请输入隐患问题描述。' }); return }
  if (!f.deadlineType) { Modal.warning({ title: '提示', content: '请选择整改期限。' }); return }
  if (f.deadlineType === '自定义天数' && !/^\d+$/.test(f.deadlineDays.trim())) { Modal.warning({ title: '提示', content: '自定义天数请输入正整数天数。' }); return }
  const payload = { ...f, group: f.group.trim(), item: f.item.trim(), desc: f.desc.trim(), advice: f.advice.trim(), deadlineDays: f.deadlineDays.trim() }
  if (itemEditMode.value === 'add') {
    sheetForm.value.items.push({ itemId: ++itemSeq, ...payload })
  } else if (itemEditIndex.value >= 0) {
    sheetForm.value.items[itemEditIndex.value] = { ...sheetForm.value.items[itemEditIndex.value], ...payload }
  }
  itemModalVisible.value = false
}
// 上移/下移：仅在同一一级评估项目（group）内移动二级评估项目，跨组不允许
function canMoveItem(index: number, dir: -1 | 1): boolean {
  const list = sheetForm.value.items
  const target = index + dir
  if (target < 0 || target >= list.length) return false
  return list[target].group === list[index].group
}
function moveItem(index: number, dir: -1 | 1) {
  const list = sheetForm.value.items
  const target = index + dir
  if (!canMoveItem(index, dir)) { Modal.warning({ title: '提示', content: '仅支持在同一一级评估项目内调整顺序。' }); return }
  ;[list[index], list[target]] = [list[target], list[index]]
}
function removeItem(index: number) {
  Modal.confirm({ title: '删除确认', content: '确定删除该检查内容吗？', onOk() { sheetForm.value.items.splice(index, 1) } })
}
function batchImport() { Modal.info({ title: '批量导入', content: '请先下载导入模板，按模板格式填写后上传（演示环境）。' }) }
function downloadTemplate() { Modal.info({ title: '下载导入模板', content: '导入模板：一级评估项目 / 二级评估项目 / 隐患等级 / 是否必查 / 是否需要关联工程项目 / 隐患问题描述 / 整改期限（演示环境）。' }) }

// ===== 材料附件 =====
const materialModalVisible = ref(false)
const materialEditMode = ref<'add' | 'edit'>('add')
const materialEditId = ref<number | null>(null)
const materialForm = ref<{ evalType?: string; matName: string; required: '是' | '否' }>({ matName: '', required: '是' })
function openMaterialModal(mode: 'add' | 'edit', record?: MaterialRow) {
  materialEditMode.value = mode
  if (mode === 'add') { materialEditId.value = null; materialForm.value = { evalType: undefined, matName: '', required: '是' } }
  else if (record) { materialEditId.value = record.matId; materialForm.value = { evalType: record.evalType, matName: record.matName, required: record.required } }
  materialModalVisible.value = true
}
function saveMaterial() {
  const f = materialForm.value
  if (!f.evalType) { Modal.warning({ title: '提示', content: '请选择评估类型。' }); return }
  if (!f.matName.trim()) { Modal.warning({ title: '提示', content: '请输入附件类型名称。' }); return }
  if (materialEditMode.value === 'add') materialList.value.push({ matId: ++matSeq, ...f, matName: f.matName.trim() })
  else if (materialEditId.value) { const t = materialList.value.find(r => r.matId === materialEditId.value); if (t) Object.assign(t, f, { matName: f.matName.trim() }) }
  materialModalVisible.value = false
}

// ===== 列表行操作 =====
function moveRow(kind: 'check' | 'material', index: number, dir: -1 | 1) {
  const list = kind === 'check' ? checkList.value : materialList.value
  const target = index + dir
  if (target < 0 || target >= list.length) return
  if (list[index].evalType !== list[target].evalType) { Modal.warning({ title: '提示', content: '不支持跨评估类型调整顺序。' }); return }
  ;[list[index], list[target]] = [list[target], list[index]]
  // 上移/下移后保持同单元行相邻，合并单元格不受影响
  if (kind === 'check') regroupCheckList()
}
function removeRow(kind: 'check' | 'material', record: CheckRow | MaterialRow) {
  const name = 'sheetName' in record ? record.sheetName : record.matName
  Modal.confirm({
    title: '删除确认', content: `确定删除「${name}」吗？`,
    onOk() {
      if (kind === 'check') checkList.value = checkList.value.filter(r => r.checkId !== (record as CheckRow).checkId)
      else materialList.value = materialList.value.filter(r => r.matId !== (record as MaterialRow).matId)
    },
  })
}
</script>

<style scoped lang="scss">
.sa-config-page { background: #fff; padding: 20px; border-radius: 8px; }
.action-bar { margin-bottom: 16px; }
// 小类明细：最多 3 行，超出省略（附录B 条目较长）
.risk-small-preview { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; word-break: break-all; line-height: 22px; color: rgba(0, 0, 0, 0.65); }
// 小类维护 chips：长文本折行
.risk-small-editor { display: flex; flex-wrap: wrap; gap: 6px; align-items: flex-start; }
.risk-small-chip { display: inline-flex; align-items: flex-start; gap: 4px; background: #f5f5f5; border: 1px solid #e8e8e8; border-radius: 4px; padding: 2px 8px; font-size: 12px; max-width: 100%;
  span { word-break: break-all; white-space: normal; line-height: 20px; }
  a { color: rgba(0, 0, 0, 0.45); cursor: pointer; flex-shrink: 0; line-height: 20px; &:hover { color: #ff4d4f; } } }
.edit-head { display: flex; align-items: center; margin-bottom: 16px; .edit-title { font-size: 16px; font-weight: 600; margin-left: 12px; color: rgba(0,0,0,0.85); } .edit-actions { margin-left: auto; } }
.card-block { border: 1px solid #f0f0f0; border-radius: 6px; padding: 16px; margin-bottom: 16px; }
.block-title { font-size: 14px; font-weight: 600; color: rgba(0,0,0,0.85); margin-bottom: 14px; padding-left: 8px; border-left: 3px solid #1677ff; display: flex; align-items: center; justify-content: space-between; }
</style>
