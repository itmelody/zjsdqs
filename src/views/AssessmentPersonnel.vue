<template>
  <div class="personnel-page">
    <div class="search-bar">
      <a-row :gutter="[16, 16]" align="middle">
        <a-col><span class="search-label">安评机构名称：</span><a-input v-model:value="searchForm.unitName" placeholder="请输入" style="width: 150px" /></a-col>
        <a-col><span class="search-label">所属区域：</span><a-select v-model:value="searchForm.region" placeholder="请选择地区" style="width: 140px" allowClear><a-select-option v-for="opt in REGION_OPTIONS" :key="opt" :value="opt">{{ opt }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">统一社会信用代码：</span><a-input v-model:value="searchForm.creditCode" placeholder="统一社会信用代码" style="width: 160px" /></a-col>
        <a-col><span class="search-label">姓名：</span><a-input v-model:value="searchForm.name" placeholder="请输入" style="width: 110px" /></a-col>
        <a-col><span class="search-label">身份证：</span><a-input v-model:value="searchForm.idCard" placeholder="请输入" style="width: 170px" /></a-col>
        <a-col><span class="search-label">人员属性：</span><a-select v-model:value="searchForm.attr" placeholder="请选择" style="width: 170px" allowClear><a-select-option v-for="opt in ATTR_OPTIONS" :key="opt" :value="opt">{{ opt }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">学历：</span><a-select v-model:value="searchForm.education" placeholder="请选择" style="width: 100px" allowClear><a-select-option v-for="opt in EDUCATION_OPTIONS" :key="opt" :value="opt">{{ opt }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">当前状态：</span><a-select v-model:value="searchForm.status" placeholder="请选择" style="width: 100px" allowClear><a-select-option value="启用">启用</a-select-option><a-select-option value="停用">停用</a-select-option></a-select></a-col>
        <a-col><a-button type="primary" @click="handleSearch">搜索</a-button><a-button @click="handleReset" style="margin-left: 8px">重置</a-button></a-col>
      </a-row>
    </div>
    <div class="action-bar">
      <a-button type="primary" @click="openModal('add')"><PlusOutlined />新增人员</a-button>
      <a-button danger @click="handleBatchDelete"><DeleteOutlined />批量删除</a-button>
    </div>
    <a-table :data-source="filteredData" :columns="columns" :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条`, showSizeChanger: true, showQuickJumper: true }" size="middle" bordered row-key="id" :scroll="{ x: 'max-content' }" :row-selection="{ selectedRowKeys, onChange: onSelectChange }">
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">{{ index + 1 }}</template>
        <template v-if="column.key === 'titleText'">{{ (record as PersonnelRow).titleLevel }}</template>
        <template v-if="column.key === 'attrsText'">{{ attrsText(record as PersonnelRow) }}</template>
        <template v-if="column.key === 'status'">
          <span :style="{ color: (record as PersonnelRow).status === '启用' ? '#52c41a' : '#ff4d4f' }">{{ (record as PersonnelRow).status }}</span>
        </template>
        <template v-if="column.key === 'action'">
          <a style="margin-right: 8px" @click="openModal('view', record as PersonnelRow)">查看</a>
          <a style="margin-right: 8px" @click="openModal('edit', record as PersonnelRow)">编辑</a>
          <a style="margin-right: 8px" @click="handleResetPwd(record as PersonnelRow)">重置密码</a>
          <a style="color: #ff4d4f" @click="handleDelete(record as PersonnelRow)">删除</a>
        </template>
      </template>
    </a-table>

    <a-modal v-model:open="modalVisible" :title="modalTitle" width="780px" :footer="formMode === 'view' ? null : undefined" @cancel="modalVisible = false">
      <a-form :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
        <div class="section-title">基本信息</div>
        <a-row :gutter="16">
          <a-col :span="12"><a-form-item label="安评机构名称" required><a-select v-model:value="formData.unitName" placeholder="请选择安评机构" :disabled="formMode === 'view' || isSaOrgSide" show-search style="width: 100%" @change="onUnitChange"><a-select-option v-for="o in ORG_OPTIONS" :key="o.name" :value="o.name">{{ o.name }}</a-select-option></a-select></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="统一社会信用代码"><a-input :value="formData.creditCode" placeholder="选择机构后自动带出" disabled /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="姓名" required><a-input v-model:value="formData.name" placeholder="请输入姓名" :disabled="formMode === 'view'" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="身份证号码" required><a-input v-model:value="formData.idCard" placeholder="请输入身份证号码" :disabled="formMode === 'view'" :maxlength="18" @blur="idCardFilled" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="性别" required>
            <a-select v-model:value="formData.gender" placeholder="根据身份证自动带出" :disabled="formMode === 'view'" allowClear><a-select-option value="男">男</a-select-option><a-select-option value="女">女</a-select-option></a-select>
          </a-form-item></a-col>
          <a-col :span="12"><a-form-item label="联系方式" required><a-input v-model:value="formData.phone" placeholder="手机号码作为登录账号" :disabled="formMode === 'view'" :maxlength="11" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="学历" required>
            <a-select v-model:value="formData.education" placeholder="请选择学历" :disabled="formMode === 'view'" allowClear><a-select-option v-for="opt in EDUCATION_OPTIONS" :key="opt" :value="opt">{{ opt }}</a-select-option></a-select>
          </a-form-item></a-col>
        </a-row>

        <div class="section-title" style="margin-top: 6px">人员属性</div>
        <div class="attr-section">
          <div class="attr-row">
            <span class="attr-label">角色权限</span>
            <a-checkbox-group v-model:value="formData.roles" :disabled="formMode === 'view'">
              <a-checkbox v-for="r in ROLE_OPTIONS" :key="r" :value="r">{{ r }}</a-checkbox>
            </a-checkbox-group>
          </div>
          <div class="attr-row">
            <span class="attr-label">执业资格</span>
            <a-checkbox-group v-model:value="formData.quals" :disabled="formMode === 'view'">
              <a-checkbox v-for="q in QUAL_OPTIONS" :key="q" :value="q">{{ q }}</a-checkbox>
              <a-checkbox value="无">无</a-checkbox>
            </a-checkbox-group>
          </div>
        </div>

        <div class="section-title" style="margin-top: 6px">专业职称</div>
        <div class="attr-section">
          <a-row :gutter="16">
            <a-col :span="24"><a-form-item label="专业类别" required :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
              <a-select v-model:value="formData.professional" placeholder="请选择专业类别" :disabled="formMode === 'view'" allowClear>
                <a-select-option v-for="opt in PRO_CATEGORIES" :key="opt" :value="opt">{{ opt }}<template v-if="isDqtCategory(opt)">（道桥隧类）</template></a-select-option>
              </a-select>
            </a-form-item></a-col>
            <a-col :span="24"><a-form-item label="职称等级" required :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
              <a-radio-group v-model:value="formData.titleLevel" :disabled="formMode === 'view'">
                <a-radio v-for="lv in TITLE_LEVELS" :key="lv" :value="lv" class="title-radio">{{ lv }}</a-radio>
              </a-radio-group>
            </a-form-item></a-col>
          </a-row>
          <a-row :gutter="16">
            <a-col :span="24">
              <a-form-item label="职业资格证书" :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
                <a-upload v-if="formMode !== 'view'" :show-upload-list="false" :before-upload="(file: File) => { formData.qualImage = file.name; return false }">
                  <a-button size="small"><PlusOutlined />上传证书图片</a-button>
                </a-upload>
                <span v-else style="color: #666">{{ formData.qualImage || '未上传' }}</span>
                <span v-if="formData.qualImage && formMode !== 'view'" style="margin-left: 8px; color: #52c41a; font-size: 12px">{{ formData.qualImage }}</span>
                <span class="upload-tip">职称证书 / 执业资格证书扫描件，png/jpg/jpeg 格式</span>
              </a-form-item>
            </a-col>
          </a-row>
        </div>

        <a-row :gutter="16" style="margin-top: 4px">
          <a-col :span="12"><a-form-item label="人员状态" required>
            <a-radio-group v-model:value="formData.status" :disabled="formMode === 'view'"><a-radio value="启用">启用</a-radio><a-radio value="停用">停用</a-radio></a-radio-group>
          </a-form-item></a-col>
        </a-row>
      </a-form>
      <template #footer v-if="formMode !== 'view'">
        <a-button type="primary" @click="submitForm">保存</a-button><a-button @click="resetForm" style="margin-left: 8px">重置</a-button><a-button @click="modalVisible = false" style="margin-left: 8px">取消</a-button>
      </template>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import { Modal } from 'ant-design-vue'

// ===== 导则（试行）3.0.1 人员准入口径 =====
// 项目负责人：注册土木工程师（道路工程）/注册土木工程师（岩土）/注册结构工程师 + 道桥隧类专业高级及以上职称
// 现场检查人员：道桥隧类专业中级及以上职称
const ROLE_OPTIONS = ['项目负责人', '报告编制', '报告校核', '报告审核', '现场检查'] as const
const QUAL_OPTIONS = ['注册土木工程师（道路工程）', '注册土木工程师（岩土）', '一级注册结构工程师', '二级注册结构工程师'] as const
const LEADER_QUALS = ['注册土木工程师（道路工程）', '注册土木工程师（岩土）', '一级注册结构工程师', '二级注册结构工程师'] as const
const PRO_CATEGORIES = ['道路工程', '桥梁工程', '隧道工程', '道路桥梁与渡河工程', '其他专业'] as const
const TITLE_LEVELS = ['正高级工程师', '高级工程师', '工程师', '助理工程师', '无'] as const
const DQT_CATEGORIES = ['道路工程', '桥梁工程', '隧道工程', '道路桥梁与渡河工程'] as const
const EDUCATION_OPTIONS = ['高中', '大专', '本科', '硕士', '博士']
// 人员属性选项（角色权限 + 执业资格，同弹窗口径）
const ATTR_OPTIONS = [...ROLE_OPTIONS, ...QUAL_OPTIONS]
// 所属区域（机构注册地）
const REGION_OPTIONS = ['杭州市余杭区', '宁波市海曙区', '温州市鹿城区']

// 机构选项（与「第三方机构管理-安全评估单位」口径一致）
const ORG_OPTIONS = [
  { name: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区' },
  { name: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区' },
  { name: '温州诚达工程评估咨询有限公司', creditCode: '91330302MA2U1234WP', region: '温州市鹿城区' },
]

// ===== 安评机构端/项目负责人端（/sa-org、/sa-leader）：当前登录账号 = 浙江省安全评估有限公司 =====
// 仅本单位视角：列表只显示本单位人员，新增/编辑默认填充本单位基本信息且不可改
const route = useRoute()
const isSaOrgSide = computed(() => route.path.startsWith('/sa-org') || route.path.startsWith('/sa-leader'))
const CURRENT_ORG = { name: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区' }

interface PersonnelRow {
  id: number; unitName: string; creditCode: string; region: string
  name: string; idCard: string; birthDate?: string; gender: string; phone: string; education: string
  roles: string[]; quals: string[]; professional: string; titleLevel: string
  qualImage: string; status: string
}

const searchForm = ref({ unitName: '', region: undefined as string | undefined, creditCode: '', name: '', idCard: '', attr: undefined as string | undefined, education: undefined as string | undefined, status: undefined as string | undefined })

// 列结构对齐污水系统「从业人员信息管理」
const columns = [
  { title: '序号', key: 'index', width: 56 },
  { title: '所属安评机构名称', dataIndex: 'unitName', key: 'unitName', width: 170 },
  { title: '统一社会信用代码', dataIndex: 'creditCode', key: 'creditCode', width: 180 },
  { title: '姓名', dataIndex: 'name', key: 'name', width: 80 },
  { title: '身份证号码', dataIndex: 'idCard', key: 'idCard', width: 180 },
  { title: '联系方式', dataIndex: 'phone', key: 'phone', width: 120 },
  { title: '专业职称', key: 'titleText', width: 110 },
  { title: '学历', dataIndex: 'education', key: 'education', width: 64 },
  { title: '人员属性', key: 'attrsText', width: 300, ellipsis: true },
  { title: '人员状态', key: 'status', width: 84 },
  { title: '操作', key: 'action', width: 210, fixed: 'right' as const },
]

// 种子人员：1-9 与企业端签署选人池（assessment store staffPool）严格一致；10-11 为导则准入不合规演示案例
const tableData = ref<PersonnelRow[]>([
  { id: 1, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '周国安', idCard: '330110197506151234', birthDate: '1975-06-15', gender: '男', phone: '13800004010', education: '硕士', roles: ['报告审核'], quals: ['注册土木工程师（道路工程）'], professional: '道路桥梁与渡河工程', titleLevel: '正高级工程师', qualImage: 'cert-zhou.pdf.jpg', status: '启用' },
  { id: 2, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '吴刚', idCard: '330110198211203016', birthDate: '1982-11-20', gender: '男', phone: '13800004011', education: '硕士', roles: ['项目负责人', '报告审核'], quals: ['一级注册结构工程师'], professional: '桥梁工程', titleLevel: '高级工程师', qualImage: 'cert-wu.pdf.jpg', status: '启用' },
  { id: 3, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '陈立新', idCard: '330106198509181230', birthDate: '1985-09-18', gender: '男', phone: '13800004012', education: '本科', roles: ['报告校核'], quals: ['一级注册结构工程师'], professional: '隧道工程', titleLevel: '高级工程师', qualImage: 'cert-chen.pdf.jpg', status: '启用' },
  { id: 4, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '郑辉', idCard: '330105199203115617', birthDate: '1992-03-11', gender: '男', phone: '13800004013', education: '本科', roles: ['报告编制', '现场检查'], quals: ['二级注册结构工程师'], professional: '道路工程', titleLevel: '工程师', qualImage: 'cert-zheng.pdf.jpg', status: '启用' },
  { id: 5, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '林建国', idCard: '330108198807224319', birthDate: '1988-07-22', gender: '男', phone: '13800004014', education: '本科', roles: ['现场检查', '报告编制'], quals: ['无'], professional: '桥梁工程', titleLevel: '工程师', qualImage: '', status: '启用' },
  { id: 6, unitName: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', name: '钱国栋', idCard: '330212197203051018', birthDate: '1972-03-05', gender: '男', phone: '13800005010', education: '硕士', roles: ['报告审核', '项目负责人'], quals: ['一级注册结构工程师'], professional: '桥梁工程', titleLevel: '正高级工程师', qualImage: 'cert-qian.pdf.jpg', status: '启用' },
  { id: 7, unitName: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', name: '冯明', idCard: '330203198004176612', birthDate: '1980-04-17', gender: '男', phone: '13800005011', education: '硕士', roles: ['项目负责人'], quals: ['注册土木工程师（道路工程）'], professional: '道路工程', titleLevel: '高级工程师', qualImage: 'cert-feng.pdf.jpg', status: '启用' },
  { id: 8, unitName: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', name: '徐浩', idCard: '330204198612097723', birthDate: '1986-12-09', gender: '男', phone: '13800005012', education: '本科', roles: ['报告校核'], quals: ['一级注册结构工程师'], professional: '隧道工程', titleLevel: '高级工程师', qualImage: 'cert-xu.pdf.jpg', status: '启用' },
  { id: 9, unitName: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', name: '何丽', idCard: '330205199501288826', birthDate: '1995-01-28', gender: '女', phone: '13800005013', education: '本科', roles: ['报告编制', '现场检查'], quals: ['无'], professional: '桥梁工程', titleLevel: '工程师', qualImage: '', status: '启用' },
  // 不合规演示案例
  { id: 10, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '赵磊', idCard: '33011019891205033X', birthDate: '1989-12-05', gender: '男', phone: '13800004015', education: '本科', roles: ['项目负责人'], quals: ['无'], professional: '桥梁工程', titleLevel: '工程师', qualImage: '', status: '启用' },
  { id: 11, unitName: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', name: '方晓丹', idCard: '330205199809156629', birthDate: '1998-09-15', gender: '女', phone: '13800005014', education: '本科', roles: ['现场检查'], quals: ['无'], professional: '其他专业', titleLevel: '助理工程师', qualImage: '', status: '启用' },
])

// ===== 导则 3.0.1 准入校验（供弹窗保存校验使用） =====
function isDqtCategory(p: string): boolean { return (DQT_CATEGORIES as readonly string[]).includes(p) }
function titleRank(lv: string): number { return TITLE_LEVELS.indexOf(lv as (typeof TITLE_LEVELS)[number]) } // 0正高 1高 2中 3初 4无

// 安评机构端仅本单位人员（权限口径：仅本单位从业人员 CRUD）；政府端全量
const scopedData = computed(() => isSaOrgSide.value ? tableData.value.filter(r => r.unitName === CURRENT_ORG.name) : tableData.value)

const filteredData = computed(() => scopedData.value.filter(row => {
  if (searchForm.value.unitName && !row.unitName.includes(searchForm.value.unitName)) return false
  if (searchForm.value.region && row.region !== searchForm.value.region) return false
  if (searchForm.value.creditCode && !row.creditCode.includes(searchForm.value.creditCode)) return false
  if (searchForm.value.name && !row.name.includes(searchForm.value.name)) return false
  if (searchForm.value.idCard && !row.idCard.includes(searchForm.value.idCard)) return false
  if (searchForm.value.attr && !(row.roles.includes(searchForm.value.attr) || row.quals.includes(searchForm.value.attr))) return false
  if (searchForm.value.education && row.education !== searchForm.value.education) return false
  if (searchForm.value.status && row.status !== searchForm.value.status) return false
  return true
}))

// 人员属性列文本（角色权限 + 执业资格，逗号分隔，同污水系统）
function attrsText(r: PersonnelRow): string {
  const items = [...r.roles, ...r.quals.filter(q => q !== '无')]
  return items.length ? items.join(',') : '—'
}

const selectedRowKeys = ref<number[]>([])
function onSelectChange(keys: number[]) { selectedRowKeys.value = keys as number[] }

function handleSearch() {}
function handleReset() { searchForm.value = { unitName: '', region: undefined, creditCode: '', name: '', idCard: '', attr: undefined, education: undefined, status: undefined } }
function handleResetPwd(r: PersonnelRow) { Modal.info({ title: '重置密码', content: `人员「${r.name}」的登录密码已重置为初始密码（演示）。` }) }
function handleDelete(r: PersonnelRow) {
  Modal.confirm({
    title: '删除确认', content: `确定删除人员「${r.name}」吗？删除后该人员将无法登录及参与报告签署。`,
    onOk() { tableData.value = tableData.value.filter(x => x.id !== r.id); Modal.success({ title: '删除成功', content: `人员「${r.name}」已删除（演示）。` }) },
  })
}
function handleBatchDelete() {
  if (selectedRowKeys.value.length === 0) { Modal.warning({ title: '提示', content: '请先勾选要删除的人员。' }); return }
  Modal.confirm({
    title: '批量删除确认', content: `确定删除选中的 ${selectedRowKeys.value.length} 名人员吗？`,
    onOk() { tableData.value = tableData.value.filter(x => !selectedRowKeys.value.includes(x.id)); selectedRowKeys.value = []; Modal.success({ title: '删除成功', content: '选中人员已批量删除（演示）。' }) },
  })
}

// ===== 弹窗逻辑 =====
const modalVisible = ref(false)
const formMode = ref<'add' | 'view' | 'edit'>('add')
const editingId = ref<number | null>(null)

function emptyForm() {
  return { unitName: undefined as string | undefined, creditCode: '', name: '', idCard: '', gender: undefined as string | undefined, phone: '', education: undefined as string | undefined, roles: [] as string[], quals: [] as string[], professional: undefined as string | undefined, titleLevel: '无', qualImage: '', status: '启用' }
}
const formData = ref(emptyForm())

const modalTitle = computed(() => {
  if (formMode.value === 'add') return '新增安全评估单位从业人员'
  if (formMode.value === 'view') return '查看安全评估单位从业人员'
  return '编辑安全评估单位从业人员'
})

function openModal(mode: 'add' | 'view' | 'edit', record?: PersonnelRow) {
  formMode.value = mode
  if (mode === 'add') {
    editingId.value = null
    formData.value = emptyForm()
    // 安评机构端：默认填充本单位基本信息（名称 + 统一社会信用代码）
    if (isSaOrgSide.value) {
      formData.value.unitName = CURRENT_ORG.name
      formData.value.creditCode = CURRENT_ORG.creditCode
    }
  } else if (record) {
    editingId.value = record.id
    formData.value = {
      unitName: record.unitName, creditCode: record.creditCode, name: record.name, idCard: record.idCard,
      gender: record.gender, phone: record.phone, education: record.education, roles: [...record.roles], quals: [...record.quals],
      professional: record.professional, titleLevel: record.titleLevel, qualImage: record.qualImage, status: record.status,
    }
  }
  modalVisible.value = true
}

function onUnitChange(name: string) {
  const org = ORG_OPTIONS.find(o => o.name === name)
  formData.value.creditCode = org ? org.creditCode : ''
}

// 身份证号带出出生日期与性别
function idCardFilled() {
  const id = formData.value.idCard.trim()
  if (/^\d{17}[\dX]$/.test(id)) {
    if (!formData.value.gender) formData.value.gender = Number(id.slice(16, 17)) % 2 === 1 ? '男' : '女'
  }
}

// 切换角色后清理与保存校验相关的即时提示已移除（保存时仍做导则准入校验）

/** 保存前导则准入校验 */
function validatePerson(): boolean {
  const f = formData.value
  if (!f.unitName) { Modal.warning({ title: '信息不完整', content: '请选择所属安评机构。' }); return false }
  if (!f.name.trim()) { Modal.warning({ title: '信息不完整', content: '请输入人员姓名。' }); return false }
  if (!/^\d{17}[\dX]$/.test(f.idCard)) { Modal.warning({ title: '信息不完整', content: '请输入正确的 18 位身份证号码。' }); return false }
  if (!/^1\d{10}$/.test(f.phone)) { Modal.warning({ title: '信息不完整', content: '请输入正确的 11 位手机号码（登录账号）。' }); return false }
  if (!f.gender || !f.education) { Modal.warning({ title: '信息不完整', content: '请完善性别、学历等基本信息。' }); return false }
  if (f.roles.length === 0) { Modal.warning({ title: '信息不完整', content: '请至少勾选一项角色权限。' }); return false }
  if (!f.professional) { Modal.warning({ title: '信息不完整', content: '请选择专业类别。' }); return false }
  // 执业资格与"无"互斥
  const realQuals = f.quals.filter(q => q !== '无')
  if (realQuals.length > 0 && f.quals.includes('无')) f.quals = realQuals
  // 导则 3.0.1
  if (f.roles.includes('项目负责人')) {
    if (realQuals.length === 0) { Modal.warning({ title: '不符合导则准入要求', content: '导则第3.0.1条：项目负责人应具备注册土木工程师（道路工程）、注册土木工程师（岩土）或注册结构工程师执业资格证书，请勾选对应执业资格。' }); return false }
    if (!isDqtCategory(f.professional)) { Modal.warning({ title: '不符合导则准入要求', content: '导则第3.0.1条：项目负责人应具有道桥隧类专业（道路工程、桥梁工程、隧道工程等）高级及以上职称，当前专业类别不属于道桥隧类专业。' }); return false }
    if (titleRank(f.titleLevel) > 1) { Modal.warning({ title: '不符合导则准入要求', content: '导则第3.0.1条：项目负责人应具有道桥隧类专业高级及以上职称，当前职称等级不满足要求。' }); return false }
  }
  if (f.roles.includes('现场检查')) {
    if (!isDqtCategory(f.professional)) { Modal.warning({ title: '不符合导则准入要求', content: '导则第3.0.1条：现场检查人员应具备道桥隧类专业中级及以上职称，当前专业类别不属于道桥隧类专业。' }); return false }
    if (titleRank(f.titleLevel) > 2) { Modal.warning({ title: '不符合导则准入要求', content: '导则第3.0.1条：现场检查人员应具备道桥隧类专业中级及以上职称，当前职称等级不满足要求。' }); return false }
  }
  return true
}

function submitForm() {
  if (!validatePerson()) return
  const org = ORG_OPTIONS.find(o => o.name === formData.value.unitName)
  const region = org ? org.region : ''
  const payload = { ...formData.value, roles: [...formData.value.roles], quals: formData.value.quals.filter(q => q !== '无').length > 0 ? formData.value.quals.filter(q => q !== '无') : ['无'], region, creditCode: org ? org.creditCode : formData.value.creditCode }
  if (formMode.value === 'add') {
    const newId = Math.max(...tableData.value.map(r => r.id), 0) + 1
    tableData.value.push({ id: newId, ...payload } as PersonnelRow)
    Modal.success({ title: '新增成功', content: `人员「${formData.value.name}」已入库，登录账号为手机号（演示）。` })
  } else if (formMode.value === 'edit' && editingId.value) {
    const row = tableData.value.find(r => r.id === editingId.value)
    if (row) Object.assign(row, payload)
    Modal.success({ title: '保存成功', content: `人员「${formData.value.name}」信息已更新。` })
  }
  modalVisible.value = false
}
// 模板列渲染辅助：重置时保留机构选择
function resetForm() {
  const keepUnit = formData.value.unitName
  formData.value = emptyForm()
  formData.value.unitName = keepUnit
  if (keepUnit) onUnitChange(keepUnit)
}

// 供模板列渲染使用
void attrsText
</script>

<style scoped lang="scss">
.personnel-page { background: #fff; padding: 20px; border-radius: 8px; }
.search-bar { margin-bottom: 16px; padding: 16px; background: #fafafa; border-radius: 4px; .search-label { font-size: 14px; color: rgba(0, 0, 0, 0.85); margin-right: 4px; } }
.action-bar { margin-bottom: 16px; display: inline-flex; align-items: center; gap: 8px; }
.section-title { font-size: 14px; font-weight: 600; color: rgba(0,0,0,0.85); margin: 10px 0 12px; padding-left: 8px; border-left: 3px solid #1677ff; }
.attr-section { margin: 0 0 14px; padding: 14px 16px; background: #f6f8fa; border: 1px solid #e8ecf0; border-radius: 6px; }
.attr-row { display: flex; align-items: flex-start; margin-bottom: 10px; &:last-child { margin-bottom: 0; }
  .attr-label { flex: 0 0 76px; font-size: 13px; color: rgba(0,0,0,0.65); font-weight: 500; line-height: 22px; }
  :deep(.ant-checkbox-group) { flex: 1; display: flex; flex-wrap: wrap; row-gap: 8px;
    .ant-checkbox-wrapper { margin: 0 12px 0 0; } } }
.title-radio { margin-right: 10px; }
.upload-tip { margin-left: 10px; font-size: 12px; color: #999; }
</style>
