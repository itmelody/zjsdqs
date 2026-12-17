<template>
  <div class="sa-task-page">
    <!-- 搜索区（参考污水系统：评估对象/安评机构/安全评估年份/当前状态） -->
    <div class="search-bar">
      <a-row :gutter="[16, 16]" align="middle">
        <a-col><span class="search-label">评估对象：</span>
          <a-input v-model:value="searchForm.target" placeholder="请输入设施名称" style="width: 160px" allowClear />
        </a-col>
        <a-col><span class="search-label">安评机构：</span><a-input v-model:value="searchForm.orgName" placeholder="请输入" style="width: 160px" /></a-col>
        <a-col><span class="search-label">安全评估年份：</span>
          <a-select v-model:value="searchForm.year" placeholder="请选择年" style="width: 120px" allowClear>
            <a-select-option v-for="y in YEAR_OPTIONS" :key="y" :value="y">{{ y }}</a-select-option>
          </a-select>
        </a-col>
        <a-col><span class="search-label">当前状态：</span>
          <a-select v-model:value="searchForm.status" placeholder="请选择" style="width: 120px" allowClear>
            <a-select-option v-for="s in STATUS_OPTIONS" :key="s" :value="s">{{ s }}</a-select-option>
          </a-select>
        </a-col>
        <a-col><a-button type="primary" @click="handleSearch">搜索</a-button><a-button @click="handleReset" style="margin-left: 8px">重置</a-button></a-col>
      </a-row>
    </div>

    <div class="action-bar"><a-button type="primary" @click="openModal()"><PlusOutlined />新增安评授权任务</a-button></div>

    <a-table :data-source="filteredData" :columns="columns" :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条`, showSizeChanger: true }" size="middle" bordered row-key="id" :scroll="{ x: 'max-content' }">
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">{{ index + 1 }}</template>
        <template v-if="column.key === 'status'">
          <a-tag :color="statusColor((record as TaskRow).status)">{{ (record as TaskRow).status }}</a-tag>
        </template>
        <template v-if="column.key === 'reportUploaded'">
          <span :style="{ color: (record as TaskRow).reportUploaded === '是' ? '#52c41a' : '#fa8c16' }">{{ (record as TaskRow).reportUploaded }}</span>
        </template>
        <template v-if="column.key === 'targets'">
          <a @click="openTargetsModal(record as TaskRow)">{{ targetsSummary(record as TaskRow) }}</a>
        </template>
        <template v-if="column.key === 'action'">
          <a style="margin-right: 8px" v-if="(record as TaskRow).status === '审核通过' || (record as TaskRow).status === '驳回'" @click="goDetail(record as TaskRow)">详情</a>
          <a style="margin-right: 8px" v-if="canEditTargets(record as TaskRow)" @click="openEditModal(record as TaskRow)">编辑评估对象</a>
          <a style="margin-right: 8px" v-if="(record as TaskRow).reportUploaded === '是' && (record as TaskRow).status === '审核通过'" @click="viewReport(record as TaskRow)">查看安评报告附件</a>
          <a style="color: #ff4d4f" v-if="(record as TaskRow).status === '待认领'" @click="handleVoid(record as TaskRow)">作废</a>
        </template>
      </template>
    </a-table>

    <!-- 新增/查看弹窗：委托单位取档案基础信息的设施管理单位，评估对象穿梭框联动该单位管辖的道桥隧设施；
         编辑模式（编制人提交校对之前）：单位/机构/年份/备注只读，仅可增删评估对象 -->
      <a-modal v-model:open="modalVisible" :title="modalMode === 'edit' ? '编辑评估对象' : '新增安评授权任务'" width="1080px" okText="确 定" cancelText="取 消" @ok="submitForm" @cancel="modalVisible = false">
      <a-form :label-col="{ flex: '0 0 auto' }" :wrapper-col="{ flex: 'auto' }" label-align="left">
        <a-form-item label="委托单位" required>
          <a-select v-model:value="formData.unitName" :placeholder="modalMode === 'edit' ? formData.unitName : '请选择设施管理单位'" :disabled="modalMode === 'edit'" show-search allowClear @change="onUnitChange">
            <a-select-option v-for="u in unitOptions" :key="u" :value="u">{{ u }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="评估对象" required class="targets-item">
          <div class="tree-transfer">
            <!-- 左侧：待选设施树 -->
            <div class="tt-panel">
              <div class="tt-header">
                <a-checkbox :checked="leftAllChecked" :indeterminate="leftIndeterminate" @change="onCheckAllLeft">待选设施</a-checkbox>
                <span class="tt-count">{{ leftCount }}项</span>
              </div>
              <a-input v-model:value="leftSearch" placeholder="搜索设施" allowClear size="small" class="tt-search" />
              <div class="tt-body">
                <a-tree v-if="leftTreeData.length" v-model:checkedKeys="leftCheckedKeys" v-model:expandedKeys="leftExpandedKeys"
                  :tree-data="leftTreeData" checkable block-node :selectable="false">
                  <template #title="{ title, dataRef }"><span v-if="dataRef.isLeaf" class="leaf-name" :title="title">{{ title }}</span><template v-else><span class="group-name">{{ title }}</span><span class="group-count">（{{ dataRef.count }}）</span></template></template>
                </a-tree>
                <div v-else class="tt-empty">{{ formData.unitName ? '无匹配设施' : '请先选择委托单位' }}</div>
              </div>
            </div>
            <!-- 中间：添加/删除 -->
            <div class="tt-ops">
              <a-button size="small" :disabled="leftLeaves.length === 0" @click="moveRight">添加</a-button>
              <a-button size="small" :disabled="rightLeaves.length === 0" @click="moveLeft">删除</a-button>
            </div>
            <!-- 右侧：已选评估对象树 -->
            <div class="tt-panel">
              <div class="tt-header">
                <a-checkbox :checked="rightAllChecked" :indeterminate="rightIndeterminate" @change="onCheckAllRight">已选评估对象</a-checkbox>
                <span class="tt-count">{{ formData.targets.length }}项</span>
              </div>
              <a-input v-model:value="rightSearch" placeholder="搜索设施" allowClear size="small" class="tt-search" />
              <div class="tt-body">
                <a-tree v-if="rightTreeData.length" v-model:checkedKeys="rightCheckedKeys" v-model:expandedKeys="rightExpandedKeys"
                  :tree-data="rightTreeData" checkable block-node :selectable="false">
                  <template #title="{ title, dataRef }"><span v-if="dataRef.isLeaf" class="leaf-name" :title="title">{{ title }}</span><template v-else><span class="group-name">{{ title }}</span><span class="group-count">（{{ dataRef.count }}）</span></template></template>
                </a-tree>
                <div v-else class="tt-empty">{{ formData.targets.length ? '无匹配设施' : '暂无已选设施' }}</div>
              </div>
            </div>
          </div>
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="安评机构" required>
              <a-input :value="formData.orgName" placeholder="请选择安评机构" :readonly="modalMode === 'edit'" :style="modalMode !== 'edit' ? 'cursor: pointer; background: #fff' : 'background: #f5f5f5'" @click="modalMode !== 'edit' && openOrgPicker()">
                <template #suffix><SearchOutlined v-if="modalMode !== 'edit'" style="color: rgba(0,0,0,0.45)" /></template>
              </a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="安全评估年份" required>
              <a-select v-model:value="formData.year" placeholder="请选择年" allowClear :disabled="modalMode === 'edit'">
                <a-select-option v-for="y in YEAR_OPTIONS" :key="y" :value="y">{{ y }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="备注"><a-input v-model:value="formData.remark" placeholder="请输入备注" :disabled="modalMode === 'edit'" /></a-form-item>
      </a-form>
    </a-modal>

    <!-- 安评机构选择弹窗（样式对齐污水系统：标题+搜索+表格勾选+底部关闭/确认） -->
    <a-modal v-model:open="orgPickerVisible" title="安评机构" width="1100px" :footer="null">
      <div class="org-search-bar">
        <span class="search-label">企业名称：</span>
        <a-input v-model:value="orgSearch.name" placeholder="请输入" style="width: 200px" allowClear />
        <span class="search-label" style="margin-left: 16px">统一社会信用代码：</span>
        <a-input v-model:value="orgSearch.creditCode" placeholder="请输入" style="width: 220px" allowClear />
        <a-button type="primary" style="margin-left: 16px" @click="doOrgSearch">搜 索</a-button>
        <a-button style="margin-left: 8px" @click="resetOrgSearch">重 置</a-button>
      </div>
      <a-table :data-source="orgPickedList" :columns="orgColumns" :row-selection="{ type: 'radio', selectedRowKeys: orgSelectedKeys, onChange: onOrgSelect }"
        :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条` }" size="middle" :row-key="(r: any) => r.id" :scroll="{ x: 1000 }" :custom-row="(r: any) => ({ onClick: () => onOrgSelect([r.id]) })" />
      <div class="org-picker-footer">
        <a-button @click="orgPickerVisible = false">关 闭</a-button>
        <a-button type="primary" style="margin-left: 12px" @click="confirmOrgPick">确 认</a-button>
      </div>
    </a-modal>

    <!-- 评估对象明细弹窗（树状分层展示，节点带总数，默认全部展开；:key 按目标行强制重挂载，避免二次打开时展开态丢失；内容超出固定高度后滚动） -->
    <a-modal v-model:open="targetsVisible" :title="targetsModalTitle" width="560px" :footer="null" :body-style="{ maxHeight: '60vh', overflowY: 'auto' }">
      <a-tree
        v-if="targetsTreeData.length"
        :key="currentTargetRow?.id"
        :tree-data="targetsTreeData"
        :selectable="false"
        default-expand-all
      >
        <template #title="{ title, isLeaf }">
          <span :style="isLeaf ? 'font-size: 13.5px' : 'font-size: 13.5px; font-weight: 500'">{{ title }}</span>
        </template>
      </a-tree>
      <div v-else style="text-align: center; color: #999; padding: 24px 0">暂无评估对象</div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, h } from 'vue'
import { PlusOutlined, ExclamationCircleFilled, SearchOutlined } from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'
import { downloadSaReport } from '@/utils/saReportDoc'
import { mockRoads } from '@/utils/mockRoadData'
import { mockBridges } from '@/utils/mockData'
import { mockTunnels } from '@/utils/mockTunnelData'
import { SA_ORG_SEEDS } from '@/utils/saOrgData'
import { useRouter } from 'vue-router'
import { useSaTaskStore } from '@/stores/saTask'
import { useSaTasksStore } from '@/stores/saTasks'
import { syncCompileTargets } from '@/utils/saHazardData'

const router = useRouter()
const saTaskStore = useSaTaskStore()
// 任务数据源：与安评角色端（编制/校对/审核）共享的 store，政府端发布 ↔ 角色端流转全链路联动
const saTasksStore = useSaTasksStore()

// ===== 字典 =====
const YEAR_OPTIONS = ['2026', '2025', '2024', '2023']
// 状态：参考污水系统完整流转（认领→编制→校核→审核→通过/驳回）
const STATUS_OPTIONS = ['待认领', '编制中', '待校核', '待审核', '审核通过', '驳回'] as const
function statusColor(s: string): string {
  const map: Record<string, string> = { 待认领: 'default', 编制中: 'processing', 待校核: 'cyan', 待审核: 'warning', 审核通过: 'success', 驳回: 'error' }
  return map[s] || 'default'
}

// ===== 档案设施池（道桥隧基础信息，按设施管理单位归集） =====
// 数量级对齐演示任务口径（25~105 条/单位）：
//   1) 档案基础信息 mock（道路/桥梁/隧道）；
//   2) 演示任务评估对象自动并入对应单位（同单位同名去重，类型按名称回退）；
//   3) 无演示任务的单位补充真实路名风格设施，保持 8~20 条量级。
interface FacilityItem { source: string; key: string; type: string; name: string; unit: string }
const ARCH_POOL: FacilityItem[] = [
  ...mockRoads.map(r => ({ source: 'road', key: r.key, type: '城市道路', name: r.name, unit: r.facilityManageUnit })),
  ...mockBridges.map(b => ({ source: 'bridge', key: b.key, type: b.type || '城市桥梁', name: b.name, unit: b.facilityManageUnit })),
  ...mockTunnels.map(t => ({ source: 'tunnel', key: t.key, type: t.type || '城市隧道', name: t.name, unit: t.facilityManageUnit })),
]
// 演示任务评估对象并入（单位名下设施库与任务口径一致）
const TASK_POOL: FacilityItem[] = []
saTasksStore.tasks.forEach(t => (t.targets || []).forEach(n => {
  if (ARCH_POOL.some(f => f.unit === t.unitName && f.name === n)) return
  if (TASK_POOL.some(f => f.unit === t.unitName && f.name === n)) return
  TASK_POOL.push({ source: 'task', key: `task-${t.id}-${n}`, type: nameTypeOf(n), name: n, unit: t.unitName })
}))
// 小单位补充设施（真实路名风格，与档案/任务设施同单位同名去重）
const SUPPLEMENT_POOL: FacilityItem[] = []
const addSupplement = (unit: string, defs: [string, string[]][]) => {
  defs.forEach(([type, names]) => names.forEach((n, i) => {
    if (ARCH_POOL.some(f => f.unit === unit && f.name === n)) return
    if (TASK_POOL.some(f => f.unit === unit && f.name === n)) return
    if (SUPPLEMENT_POOL.some(f => f.unit === unit && f.name === n)) return
    SUPPLEMENT_POOL.push({ source: 'extra', key: `extra-${unit}-${i}-${n}`, type, name: n, unit })
  }))
}
addSupplement('宁波市市政设施管理中心', [
  ['城市道路', ['中山东路', '江厦街', '灵桥路', '柳汀街', '镇明路', '开明街', '永丰路', '苍水街']],
  ['城市桥梁', ['灵桥', '新江桥', '兴宁桥', '琴桥', '澄浪桥', '青林湾大桥', '湾头大桥', '苍松桥']],
  ['城市隧道', ['甬新隧道', '通途路隧道']],
  ['人行地道', ['天一广场人行过街地道', '中山东路人行过街地道']],
])
addSupplement('南湖区市政设施管理所', [
  ['城市道路', ['少年路', '紫阳街', '府前街', '环城东路', '东升东路', '洪波路', '城北路', '东塔路']],
  ['城市桥梁', ['秀城桥', '北丽桥', '西丽桥', '勤俭大桥', '环城东桥', '纺工大桥']],
  ['城市隧道', ['南湖隧道', '东栅隧道']],
  ['人行地道', ['少年路人行过街地道', '紫阳街人行过街地道']],
])
addSupplement('缙云县市政管理处', [
  ['城市道路', ['黄龙路', '问渔路', '鼎湖路', '蓬莱路', '复兴街', '好溪路', '大桥北路', '寺后街']],
  ['城市桥梁', ['问渔桥', '鼎湖桥', '好溪大桥', '复兴桥']],
  ['城市隧道', ['黄龙隧道', '五云隧道']],
  ['人行地道', ['黄龙路人行过街地道', '鼎湖路人行过街地道']],
])
addSupplement('柯桥区市政设施管理所', [
  ['城市道路', ['笛扬路', '金柯桥大道', '群贤路', '柯岩路', '瓜渚路', '鉴湖路', '育才路', '山阴路']],
  ['城市桥梁', ['金柯桥', '群贤桥', '瓜渚湖桥', '鉴湖桥', '柯岩桥', '形方桥']],
  ['城市隧道', ['柯岩隧道', '独山隧道']],
  ['人行地道', ['笛扬路人行过街地道', '群贤路人行过街地道']],
])
addSupplement('椒江区市政设施管理所', [
  ['城市道路', ['轮渡路', '江城路', '云西路', '东环大道', '富强路', '开发大道', '纬二路', '景元路']],
  ['城市桥梁', ['江城桥', '东新桥', '工人路桥', '东山大桥']],
  ['城市隧道', ['椒江隧道', '白云山隧道']],
  ['人行地道', ['解放路人行过街地道', '云西路人行过街地道']],
])
addSupplement('柯城区市政管理处', [
  ['城市道路', ['上下街', '新桥街', '荷花中路', '府东街', '衢江路', '西安路', '九华北大道', '蝴蝶路']],
  ['城市桥梁', ['新桥', '书院桥', '礼贤桥', '衢江大桥']],
  ['城市隧道', ['府山隧道', '南湖通道']],
  ['人行地道', ['荷花路人行过街地道', '上下街人行过街地道']],
])
addSupplement('兰溪市市政管理处', [
  ['城市道路', ['丹溪大道', '横山路', '环城西路', '凯旋路', '黄大仙路', '聚仁路', '滨江路', '排岭路']],
  ['城市桥梁', ['溪西桥', '兰江大桥', '横山桥', '费垅桥']],
  ['城市隧道', ['横山隧道', '兰江通道']],
  ['人行地道', ['丹溪大道人行过街地道', '人民路人行过街地道']],
])
addSupplement('金华开发区市政管理处', [
  ['城市道路', ['宾虹路', '双溪西路', '金帆街', '雅苑街', '婺州街', '和畅路', '八达路', '湖海路']],
  ['城市桥梁', ['婺江大桥', '双龙大桥', '湖海塘桥', '仙源桥']],
  ['城市隧道', ['金磐隧道', '湖海隧道']],
  ['人行地道', ['宾虹路人行过街地道', '双溪西路人行过街地道']],
])
addSupplement('萧山区市政设施管理所', [
  ['城市道路', ['市心中路', '金城路', '萧绍路', '通惠路', '潘水路', '博学路', '萧然西路', '罗里路']],
  ['城市桥梁', ['萧山人民桥', '道源桥', '洄澜桥', '虎山路桥', '萧然桥', '永久河桥']],
  ['人行天桥', ['市心中路人行天桥', '金城路人行天桥']],
  ['城市隧道', ['萧山隧道', '湘湖隧道']],
  ['人行地道', ['市心中路人行过街地道', '萧绍路人行过街地道']],
])
addSupplement('宁波市镇海区骆驼街道办事处', [
  ['城市道路', ['骆兴西路', '慈海南路', '镇骆路', '静远路', '荣吉路', '永和路']],
  ['城市桥梁', ['骆兴桥', '民联桥', '清水湖桥', '团桥']],
  ['城市隧道', ['骆驼隧道']],
  ['人行地道', ['镇骆路人行过街地道']],
])
addSupplement('宁波市镇海区庄市街道办事处', [
  ['城市道路', ['兆龙路', '逸夫路', '庄市大道', '思源路', '同心路', '毓秀路']],
  ['城市桥梁', ['兆龙桥', '庄市桥', '联明桥', '汉塘桥']],
  ['城市隧道', ['汉塘隧道']],
  ['人行地道', ['逸夫路人行过街地道']],
])
addSupplement('杭州市拱墅区祥符街道办事处', [
  ['城市道路', ['祥符路', '花园岗街', '通益路', '总管路', '桥弄街', '庆隆路']],
  ['城市桥梁', ['祥符桥', '花园岗桥', '总管桥', '庆隆桥']],
  ['人行地道', ['祥园路人行过街地道', '桥弄街人行过街地道']],
])
addSupplement('杭州市西湖区文新街道办事处', [
  ['城市道路', ['文一西路', '竞舟路', '丰潭路', '文三西路', '五常路', '西斗门路']],
  ['城市桥梁', ['竞舟桥', '丰潭桥', '五常桥', '西斗门桥']],
  ['人行地道', ['文一西路人行过街地道', '竞舟路人行过街地道']],
])
addSupplement('嘉兴港区市政管理处', [
  ['城市道路', ['雅山路', '天妃路', '南湾路', '滨海大道', '建港路', '龙王路']],
  ['城市桥梁', ['雅山桥', '天妃桥', '南湾桥', '滨海大桥']],
  ['城市隧道', ['乍浦隧道', '港区隧道']],
])
addSupplement('浙江省-地（市）-杭州市-县（市、区）-钱塘区-区政府机构-钱塘区综合行政执法局-城市文明大提升专项检查小组', [
  ['城市道路', ['金沙大道', '学林街', '文泽路', '二号大街', '六号大街', '银沙路']],
  ['城市桥梁', ['金沙桥', '学林桥', '文泽桥', '沿江大桥']],
  ['城市隧道', ['下沙隧道', '沿江隧道']],
  ['人行地道', ['学林街人行过街地道', '文泽路人行过街地道']],
])
addSupplement('浙江省-地（市）-杭州市-县（市、区）-临平区-区政府机构-临平区综合行政执法局-市政绿化设施运行保障中心', [
  ['城市道路', ['翠丰路', '广济路', '横塘路', '西界河路', '胡桥路', '南大街']],
  ['城市桥梁', ['广济桥', '横塘桥', '胡桥', '西界河桥']],
  ['城市隧道', ['横塘隧道', '翠丰隧道']],
  ['人行地道', ['广济路人行过街地道', '南大街人行过街地道']],
])
addSupplement('浙江省-省政府机构-省建设厅-杭州市政工程局', [
  ['城市道路', ['凯旋路北段', '凤起东路', '秋涛支路', '碑亭路']],
  ['城市桥梁', ['凤起桥', '凯旋桥', '碑亭桥', '庆春立交桥']],
  ['城市隧道', ['凤起隧道']],
])
addSupplement('浙江省-省政府机构-省建设厅-城市建设处', [
  ['城市道路', ['保俶路', '北山街', '省府路', '安吉路']],
  ['城市桥梁', ['保俶桥', '北山桥']],
  ['城市隧道', ['宝石隧道']],
])
const FACILITY_POOL: FacilityItem[] = [...ARCH_POOL, ...TASK_POOL, ...SUPPLEMENT_POOL]
const FACILITY_TYPE_ORDER = ['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道', '下穿通道']
// 穿梭框内的短类型标签（窄面板宽度优化）
const SHORT_TYPE: Record<string, string> = { 城市道路: '道路', 城市桥梁: '桥梁', 人行天桥: '天桥', 城市隧道: '隧道', 人行地道: '地道', 下穿通道: '下穿' }
// 设施名→类型反查（供列表明细弹窗）
const FACILITY_TYPE_OF = new Map(FACILITY_POOL.map(f => [f.name, f.type]))
// 池外设施名称回退分类（与编制/校对端 typeOf 同口径）：演示任务评估对象可含档案池外设施；
// 池内设施仍以档案类型优先，回退仅对池外名字生效
function nameTypeOf(name: string): string {
  if (name.includes('地道') || name.includes('下穿通道')) return '人行地道'
  if (name.includes('天桥')) return '人行天桥'
  if (name.includes('隧道')) return '城市隧道'
  if (name.includes('桥')) return '城市桥梁'
  return '城市道路'
}
const typeOfName = (name: string): string => FACILITY_TYPE_OF.get(name) || nameTypeOf(name)
// 大类归并口径（对齐三份导则）：人行天桥计入桥梁，人行地道/下穿通道计入隧道
const FACILITY_CATEGORY: Record<string, string> = { 城市道路: '道路', 城市桥梁: '桥梁', 人行天桥: '桥梁', 城市隧道: '隧道', 人行地道: '隧道', 下穿通道: '隧道' }
// 列表「评估对象」列按大类细分数：如「2条道路、1条桥梁、1条隧道」
function targetsSummary(r: TaskRow): string {
  const cnt = new Map<string, number>()
  r.targets.forEach(name => {
    const cat = FACILITY_CATEGORY[typeOfName(name)] || '其他'
    cnt.set(cat, (cnt.get(cat) || 0) + 1)
  })
  return ['道路', '桥梁', '隧道', '其他'].filter(c => cnt.has(c)).map(c => `${cnt.get(c)}条${c}`).join('、') || '0条'
}
// 委托单位 = 档案基础信息「设施管理单位」去重（按管辖设施量倒序）
const unitOptions = computed(() => {
  const cnt = new Map<string, number>()
  FACILITY_POOL.forEach(f => cnt.set(f.unit, (cnt.get(f.unit) || 0) + 1))
  return [...cnt.entries()].sort((a, b) => b[1] - a[1]).map(([u]) => u)
})
// 树形分层：道路 / 桥梁（城市桥梁、人行天桥）/ 隧道（城市隧道、人行地道、下穿通道）
const TREE_LAYERS: { cat: string; subs: string[] }[] = [
  { cat: '道路', subs: ['城市道路'] },
  { cat: '桥梁', subs: ['城市桥梁', '人行天桥'] },
  { cat: '隧道', subs: ['城市隧道', '人行地道', '下穿通道'] },
]
// 构建树数据：设施名列表 → 大类/小类两层分组（支持关键字过滤）
interface TreeNode { key: string; title: string; isLeaf?: boolean; children?: TreeNode[]; count?: number }
function buildTree(names: string[], keyword = ''): TreeNode[] {
  const kw = keyword.trim()
  const matched = kw ? names.filter(n => n.includes(kw)) : names
  return TREE_LAYERS.map(({ cat, subs }) => {
    const children = subs.map(sub => {
      const leafs = matched.filter(n => typeOfName(n) === sub).map(n => ({ key: n, title: n, isLeaf: true }))
      return leafs.length ? { key: `__sub__${sub}`, title: sub, children: leafs, count: leafs.length } : null
    }).filter(Boolean) as TreeNode[]
    // 大类总数 = 各小类叶子数之和
    const total = children.reduce((s, c) => s + (c.count || 0), 0)
    return children.length ? { key: `__cat__${cat}`, title: cat, children, count: total } : null
  }).filter(Boolean) as TreeNode[]
}
// 收集树中所有节点 key（含分组节点，用于默认展开）
function collectKeys(nodes: TreeNode[]): string[] {
  return nodes.flatMap(n => [n.key, ...(n.children ? collectKeys(n.children) : [])])
}
const isFacilityKey = (k: string, pool: string[]) => pool.includes(k)
// 安评机构：取自机构管理页同一数据源（saOrgData），通过选择弹窗选用
const orgSearch = ref({ name: '', creditCode: '' })
const orgPickedList = ref(SA_ORG_SEEDS.map(o => ({ ...o })))
function doOrgSearch() {
  const kwName = orgSearch.value.name.trim()
  const kwCode = orgSearch.value.creditCode.trim()
  orgPickedList.value = SA_ORG_SEEDS.filter(o => (!kwName || o.name.includes(kwName)) && (!kwCode || o.creditCode.includes(kwCode))).map(o => ({ ...o }))
}
function resetOrgSearch() { orgSearch.value = { name: '', creditCode: '' }; orgPickedList.value = SA_ORG_SEEDS.map(o => ({ ...o })) }
const orgPickerVisible = ref(false)
const orgSelectedKeys = ref<number[]>([])
function openOrgPicker() { orgSelectedKeys.value = formData.value.orgName ? SA_ORG_SEEDS.filter(o => o.name === formData.value.orgName).map(o => o.id) : []; orgPickerVisible.value = true }
function onOrgSelect(keys: (number | string)[]) { orgSelectedKeys.value = keys as number[] }
function confirmOrgPick() {
  if (!orgSelectedKeys.value.length) { Modal.warning({ title: '提示', content: '请勾选安评机构。' }); return }
  const hit = SA_ORG_SEEDS.find(o => o.id === orgSelectedKeys.value[0])
  if (hit) formData.value.orgName = hit.name
  orgPickerVisible.value = false
}
const orgColumns = [
  { title: '序号', key: 'index', width: 60, customRender: ({ index }: { index: number }) => index + 1 },
  { title: '企业名称', dataIndex: 'name', key: 'name', width: 240, ellipsis: true },
  { title: '统一社会信用代码', dataIndex: 'creditCode', key: 'creditCode', width: 180 },
  { title: '资质证书编号', key: 'certNo', width: 160, ellipsis: true, customRender: ({ record }: { record: (typeof SA_ORG_SEEDS)[number] }) => record.certificates?.filter(c => c.certNo).map(c => c.certNo).join('、') || '' },
  { title: '资质类别及等级', key: 'qual', width: 260, ellipsis: true, customRender: ({ record }: { record: (typeof SA_ORG_SEEDS)[number] }) => record.certificates?.filter(c => c.certNo).map(c => c.level).join('、') || '' },
  { title: '企业法人', dataIndex: 'legalPerson', key: 'legalPerson', width: 100 },
]

interface TaskRow {
  id: number
  unitName: string        // 委托单位（档案基础信息的设施管理单位）
  targets: string[]       // 评估对象（该单位管辖的设施名称列表）
  year: string            // 安全评估年份
  status: string
  orgName: string         // 安评机构名称
  reportUploaded: '是' | '否'
  remark: string
  creator: string         // 发起人
  createTime: string      // 发起时间
}

const searchForm = ref({ target: undefined as string | undefined, orgName: '', year: undefined as string | undefined, status: undefined as string | undefined })

const columns = [
  { title: '序号', key: 'index', width: 60 },
  { title: '委托单位', dataIndex: 'unitName', key: 'unitName', width: 200 },
  { title: '评估对象', key: 'targets', width: 175 },
  { title: '安全评估年份', dataIndex: 'year', key: 'year', width: 110 },
  { title: '状态', key: 'status', width: 90 },
  { title: '安评机构名称', dataIndex: 'orgName', key: 'orgName', width: 190 },
  { title: '评估报告附件是否上传', key: 'reportUploaded', width: 150 },
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 140, ellipsis: true },
  { title: '发起人', dataIndex: 'creator', key: 'creator', width: 90 },
  { title: '发起时间', dataIndex: 'createTime', key: 'createTime', width: 165 },
  { title: '操作', key: 'action', width: 320, fixed: 'right' as const },
]

// 任务数据源已抽至共享 store（stores/saTasks），角色端认领/编制/校核/审核实时同步
const tableData = computed(() => saTasksStore.tasks)

const filteredData = computed(() => tableData.value
  .filter(row => {
    if (searchForm.value.target && !row.targets.some(t => t.includes(searchForm.value.target!))) return false
    if (searchForm.value.orgName && !row.orgName.includes(searchForm.value.orgName)) return false
    if (searchForm.value.year && row.year !== searchForm.value.year) return false
    if (searchForm.value.status && row.status !== searchForm.value.status) return false
    return true
  })
  // 发起时间最近的任务排在最前
  .sort((a, b) => b.createTime.localeCompare(a.createTime)))

function handleSearch() {}
function handleReset() { searchForm.value = { target: undefined, orgName: '', year: undefined, status: undefined } }

// ===== 新增/编辑弹窗（详情已改为独立路由页；edit 模式 = 编制人提交校对之前政府端增删评估对象） =====
const modalVisible = ref(false)
const modalMode = ref<'create' | 'edit'>('create')
const editTaskId = ref<number | null>(null)
const emptyForm = () => ({ unitName: undefined as string | undefined, targets: [] as string[], orgName: undefined as string | undefined, year: undefined as string | undefined, remark: '' })
const formData = ref(emptyForm())
// 可编辑评估对象的任务：编制人提交校对之前（待认领/编制中/驳回）
function canEditTargets(r: TaskRow): boolean { return ['待认领', '编制中', '驳回'].includes(r.status) }
function openEditModal(r: TaskRow & { id: number }) {
  modalMode.value = 'edit'
  editTaskId.value = r.id
  formData.value = { unitName: r.unitName, targets: [...r.targets], orgName: r.orgName, year: r.year, remark: r.remark }
  leftCheckedKeys.value = []
  rightCheckedKeys.value = []
  leftSearch.value = ''
  rightSearch.value = ''
  modalVisible.value = true
}

// 委托单位确定的设施全集（按类型固定顺序）
const unitFacilities = computed<string[]>(() => {
  if (!formData.value.unitName) return []
  return FACILITY_POOL
    .filter(f => f.unit === formData.value.unitName)
    .sort((a, b) => FACILITY_TYPE_ORDER.indexOf(a.type) - FACILITY_TYPE_ORDER.indexOf(b.type))
    .map(f => f.name)
})
// 待选 = 全集 - 已选；已选 = targets
const leftNames = computed(() => unitFacilities.value.filter(n => !formData.value.targets.includes(n)))
const leftSearch = ref('')
const rightSearch = ref('')
const leftTreeData = computed(() => buildTree(leftNames.value, leftSearch.value))
const rightTreeData = computed(() => buildTree(formData.value.targets, rightSearch.value))
const leftExpandedKeys = ref<string[]>([])
const rightExpandedKeys = ref<string[]>([])
// 数据/搜索变化时默认展开全部
watch(() => [leftTreeData.value, rightTreeData.value], () => {
  leftExpandedKeys.value = collectKeys(leftTreeData.value)
  rightExpandedKeys.value = collectKeys(rightTreeData.value)
}, { immediate: true })
// 勾选 keys（含分组节点，取叶子时按设施全集过滤）
const leftCheckedKeys = ref<string[]>([])
const rightCheckedKeys = ref<string[]>([])
const leftLeaves = computed(() => leftCheckedKeys.value.filter(k => isFacilityKey(k, unitFacilities.value)))
const rightLeaves = computed(() => rightCheckedKeys.value.filter(k => isFacilityKey(k, formData.value.targets)))
// 展示中的待选叶子（受搜索过滤，用于全选与计数）
const leftVisibleLeaves = computed(() => {
  const kw = leftSearch.value.trim()
  return kw ? leftNames.value.filter(n => n.includes(kw)) : leftNames.value
})
const leftCount = computed(() => leftVisibleLeaves.value.length)
const leftAllChecked = computed(() => leftVisibleLeaves.value.length > 0 && leftVisibleLeaves.value.every(n => leftCheckedKeys.value.includes(n)))
const leftIndeterminate = computed(() => {
  const hit = leftVisibleLeaves.value.filter(n => leftCheckedKeys.value.includes(n)).length
  return hit > 0 && hit < leftVisibleLeaves.value.length
})
const rightVisibleLeaves = computed(() => {
  const kw = rightSearch.value.trim()
  return kw ? formData.value.targets.filter(n => n.includes(kw)) : formData.value.targets
})
const rightAllChecked = computed(() => rightVisibleLeaves.value.length > 0 && rightVisibleLeaves.value.every(n => rightCheckedKeys.value.includes(n)))
const rightIndeterminate = computed(() => {
  const hit = rightVisibleLeaves.value.filter(n => rightCheckedKeys.value.includes(n)).length
  return hit > 0 && hit < rightVisibleLeaves.value.length
})
function onCheckAllLeft(e: any) {
  const keys = e.target.checked ? leftVisibleLeaves.value : []
  leftCheckedKeys.value = keys
}
function onCheckAllRight(e: any) {
  const keys = e.target.checked ? rightVisibleLeaves.value : []
  rightCheckedKeys.value = keys
}
// 批量移动
function moveRight() {
  if (!leftLeaves.value.length) return
  formData.value.targets.push(...leftLeaves.value)
  leftCheckedKeys.value = []
}
function moveLeft() {
  if (!rightLeaves.value.length) return
  const remove = new Set(rightLeaves.value)
  formData.value.targets = formData.value.targets.filter(n => !remove.has(n))
  rightCheckedKeys.value = []
}
// 切换委托单位时清空已选与勾选/搜索状态
function onUnitChange() {
  formData.value.targets = []
  leftCheckedKeys.value = []
  rightCheckedKeys.value = []
  leftSearch.value = ''
  rightSearch.value = ''
}

function openModal() {
  modalMode.value = 'create'
  editTaskId.value = null
  formData.value = emptyForm()
  modalVisible.value = true
}
// 详情：跳转任务详情页（复用记录管理同款详情组件，数据全量：基础/材料/编制信息、附图、附件）
function goDetail(r: TaskRow) {
  router.push({ path: '/sa-auth-task-detail', query: { id: String(r.id), mode: 'view' } })
}
function submitForm() {
  const f = formData.value
  if (!f.unitName) { Modal.warning({ title: '提示', content: '请选择委托单位。' }); return }
  if (f.targets.length === 0) { Modal.warning({ title: '提示', content: '请选择评估对象（该单位管辖的道桥隧设施）。' }); return }
  // 编辑模式：仅更新评估对象（提交校对之前可增删），同步编制状态联动编制人端，新设施并入设施池
  if (modalMode.value === 'edit' && editTaskId.value != null) {
    const t = saTasksStore.tasks.find(x => x.id === editTaskId.value)
    if (!t || !canEditTargets(t)) { Modal.warning({ title: '提示', content: '任务已进入校对流程，不可再调整评估对象。' }); modalVisible.value = false; return }
    saTasksStore.updateTargets(editTaskId.value, f.targets)
    syncCompileTargets(t, f.targets)
    f.targets.forEach(n => {
      if (FACILITY_POOL.some(x => x.unit === f.unitName && x.name === n)) return
      FACILITY_POOL.push({ source: 'task', key: `task-${editTaskId.value}-${n}`, type: nameTypeOf(n), name: n, unit: f.unitName! })
    })
    message.success({ content: `评估对象已更新（共${f.targets.length}条），编制端同步生效。`, class: 'sa-hint-toast' })
    modalVisible.value = false
    return
  }
  if (!f.orgName) { Modal.warning({ title: '提示', content: '请选择安评机构。' }); return }
  if (!f.year) { Modal.warning({ title: '提示', content: '请选择安全评估年份。' }); return }
  // 发起人取当前操作账号（演示固定用户），发起时间取当年月日时分秒
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  const createTime = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  saTasksStore.addTask({ unitName: f.unitName, targets: [...f.targets], year: f.year, status: '待认领', orgName: f.orgName, reportUploaded: '否', remark: f.remark, creator: '王敏', createTime })
  // 新任务评估对象即时并入设施池（同单位同名去重），连续新增任务时可复选
  f.targets.forEach(n => {
    if (FACILITY_POOL.some(x => x.unit === f.unitName && x.name === n)) return
    FACILITY_POOL.push({ source: 'task', key: `task-new-${n}`, type: nameTypeOf(n), name: n, unit: f.unitName })
  })
  modalVisible.value = false
}
function viewReport(r: TaskRow) {
  // 生成并下载安评报告 Word（各角色对审核通过任务均可查看下载）
  message.loading({ content: '正在生成安评报告…', class: 'sa-hint-toast' })
  downloadSaReport(r).then(name => {
    message.success({ content: `安评报告已生成并下载：${name}`, class: 'sa-hint-toast' })
  }).catch(() => {
    message.warning({ content: '报告生成失败，请重试。', class: 'sa-hint-toast' })
  })
}

// ===== 评估对象明细弹窗（树状：大类→设施类型→设施，节点带总数，默认全展开） =====
const targetsVisible = ref(false)
const currentTargetRow = ref<TaskRow | null>(null)
function openTargetsModal(r: TaskRow) { currentTargetRow.value = r; targetsVisible.value = true }
const targetsModalTitle = computed(() => currentTargetRow.value ? `评估对象列表（${currentTargetRow.value.unitName}，共${currentTargetRow.value.targets.length}条）` : '评估对象列表')
// 大类归并口径：城市桥梁/人行天桥→桥梁；城市隧道/人行地道/下穿通道→隧道
function bigCategoryOf(type: string): '道路' | '桥梁' | '隧道' {
  if (type === '城市道路') return '道路'
  if (['城市桥梁', '人行天桥'].includes(type)) return '桥梁'
  return '隧道'
}
// 类型固定顺序（大类内）：城市道路｜城市桥梁、人行天桥｜城市隧道、人行地道
const TYPE_ORDER = ['城市道路', '城市桥梁', '人行天桥', '城市隧道', '人行地道']
// 树数据：大类（带总数）→ 设施类型（带数量）→ 具体设施（叶子）
const targetsTreeData = computed(() => {
  const targets = currentTargetRow.value?.targets || []
  const groups = new Map<string, Map<string, string[]>>()
  targets.forEach(name => {
    const type = typeOfName(name)
    const cat = bigCategoryOf(type)
    if (!groups.has(cat)) groups.set(cat, new Map())
    if (!groups.get(cat)!.has(type)) groups.get(cat)!.set(type, [])
    groups.get(cat)!.get(type)!.push(name)
  })
  // 固定大类顺序：道路 → 桥梁 → 隧道；大类内类型按 TYPE_ORDER
  const order: ('道路' | '桥梁' | '隧道')[] = ['道路', '桥梁', '隧道']
  return order
    .filter(cat => groups.has(cat))
    .map(cat => {
      const typeGroups = groups.get(cat)!
      const typeKeys = [...typeGroups.keys()].sort((a, b) => TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b))
      const items = [...typeGroups.values()].flat()
      return {
        key: `__cat__${cat}`,
        title: `${cat}（${items.length}）`,
        children: typeKeys.map(tk => ({
          key: `__type__${cat}_${tk}`,
          title: `${tk}（${typeGroups.get(tk)!.length}）`,
          children: typeGroups.get(tk)!.map(n => ({ key: n, title: n, isLeaf: true })),
        })),
      }
    })
})
// 任务作废：仅待认领（安评机构未认领）任务可作废，确认后从列表移除（弹窗样式对齐污水系统）
function handleVoid(r: TaskRow) {
  Modal.confirm({
    title: '消息提醒',
    icon: h(ExclamationCircleFilled, { style: { color: '#fa8c16' } }),
    content: '是否确认作废当前安评任务，请确认操作！',
    okText: '确定',
    cancelText: '取消',
    onOk() { saTasksStore.voidTask(r.id) },
  })
}
</script>

<style scoped lang="scss">
// 新增弹窗表单：标题自适应宽紧贴控件（标题右留 12px 间距）
.sa-task-page :deep(.ant-modal .ant-form-item-label) { flex: 0 0 auto; width: auto; max-width: 100%; padding-right: 12px; }
// 安评机构选择弹窗
.org-search-bar { display: flex; align-items: center; margin-bottom: 16px; padding: 16px; background: #fafafa; border-radius: 4px; .search-label { font-size: 14px; color: rgba(0, 0, 0, 0.85); margin-right: 4px; } }
.org-picker-footer { display: flex; align-items: center; justify-content: center; padding-top: 16px; }
.sa-task-page { background: #fff; padding: 20px; border-radius: 8px; }
.search-bar { margin-bottom: 16px; padding: 16px; background: #fafafa; border-radius: 4px; .search-label { font-size: 14px; color: rgba(0, 0, 0, 0.85); margin-right: 4px; } }
.action-bar { margin-bottom: 16px; }
// 评估对象穿梭框：label 独占顶部一行，Transfer 占满弹窗宽度
.targets-item {
  // 树形穿梭框：左右面板 + 中间操作按钮
  .tree-transfer { display: flex; align-items: stretch; gap: 8px; margin-top: 4px; }
  .tt-panel { flex: 1 1 0; min-width: 0; border: 1px solid #d9d9d9; border-radius: 4px; display: flex; flex-direction: column; background: #fff;
    .tt-header { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-bottom: 1px solid #f0f0f0; font-size: 14px;
      .tt-count { font-size: 12px; color: rgba(0, 0, 0, 0.45); }
    }
    .tt-search { margin: 8px 10px 4px; width: calc(100% - 20px); }
    .tt-body { flex: 1 1 auto; min-height: 0; height: 388px; overflow: auto; padding: 4px 4px 8px;
      .leaf-name { display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: bottom; }
      .group-name { font-weight: 500; }
      .group-count { margin-left: 2px; font-size: 12px; font-weight: 400; color: rgba(0, 0, 0, 0.45); }
    }
    .tt-empty { height: 100%; display: flex; align-items: center; justify-content: center; font-size: 12px; color: rgba(0, 0, 0, 0.4); }
  }
  .tt-ops { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; flex: 0 0 auto;
    button { width: 56px; }
  }
}
// 评估对象明细弹窗筛选行
.targets-filter { display: flex; align-items: center; margin-bottom: 12px;
  .filter-label { font-size: 14px; color: rgba(0, 0, 0, 0.85); margin-right: 4px; }
}
</style>
