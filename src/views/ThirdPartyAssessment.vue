<template>
  <div class="third-party-page">
    <div class="search-bar">
      <a-row :gutter="[16, 16]" align="middle">
        <a-col><span class="search-label">安评机构名称：</span><a-input v-model:value="searchForm.name" placeholder="请输入" style="width: 180px" /></a-col>
        <a-col><span class="search-label">统一社会信用代码：</span><a-input v-model:value="searchForm.creditCode" placeholder="请输入" style="width: 180px" /></a-col>
        <a-col><span class="search-label">所属区域：</span><a-select v-model:value="searchForm.region" placeholder="请选择地区" style="width: 150px" allowClear><a-select-option v-for="opt in regionOptions" :key="opt" :value="opt">{{ opt }}</a-select-option></a-select></a-col>
        <a-col><span class="search-label">当前状态：</span><a-select v-model:value="searchForm.status" placeholder="请选择" style="width: 110px" allowClear><a-select-option value="启用">启用</a-select-option><a-select-option value="停用">停用</a-select-option></a-select></a-col>
        <a-col><a-button @click="handleReset">重置</a-button><a-button type="primary" style="margin-left: 8px" @click="handleSearch">搜索</a-button></a-col>
      </a-row>
    </div>
    <div class="action-bar">
      <a-button type="primary" @click="openModal('add')"><PlusOutlined />新增安评机构</a-button>
    </div>
    <a-table :data-source="filteredData" :columns="columns" :pagination="{ pageSize: 10, showTotal: (t: number) => `共${t}条`, showSizeChanger: true }" size="middle" bordered row-key="id" :scroll="{ x: 'max-content' }">
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">{{ index + 1 }}</template>
        <template v-if="column.key === 'certNoText'">
          <span>{{ certNoText(record as UnitRow) }}</span>
        </template>
        <template v-if="column.key === 'qualText'">
          <span :style="{ color: qualColor(record as UnitRow) }">{{ qualText(record as UnitRow) }}</span>
        </template>
        <template v-if="column.key === 'verifyStatus'">
          <span :style="{ color: getRowVerifyColor(record as UnitRow), fontWeight: 500, fontSize: '13px' }">{{ getRowVerifyLabel(record as UnitRow) }}</span>
        </template>
        <template v-if="column.key === 'status'"><a-tag :color="(record as UnitRow).status === '启用' ? 'green' : 'red'">{{ (record as UnitRow).status }}</a-tag></template>
        <template v-if="column.key === 'action'">
          <a style="margin-right: 8px" @click="openModal('view', record as UnitRow)">查看</a>
          <a style="margin-right: 8px" @click="openModal('edit', record as UnitRow)">编辑</a>
          <a style="margin-right: 8px" @click="handleResetPwd(record as UnitRow)">重置密码</a>
          <a style="color: #ff4d4f" @click="handleDelete(record as UnitRow)">删除</a>
        </template>
      </template>
    </a-table>

    <a-modal v-model:open="modalVisible" :title="modalTitle" width="860px" :footer="formMode === 'view' ? null : undefined" @cancel="modalVisible = false">
      <a-form :label-col="{ span: 10 }" :wrapper-col="{ span: 14 }">
        <a-row :gutter="16">
          <a-col :span="12"><a-form-item label="单位名称" required><a-input v-model:value="formData.name" placeholder="请输入企业全称" :disabled="formMode === 'view'" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="统一社会信用代码" required><a-input v-model:value="formData.creditCode" placeholder="请输入统一社会信用代码" :disabled="formMode === 'view'" /></a-form-item></a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12"><a-form-item label="归属地区" required><a-select v-model:value="formData.region" placeholder="请选择地区" :disabled="formMode === 'view'" allowClear show-search><a-select-option v-for="opt in regionFullOptions" :key="opt" :value="opt">{{ opt }}</a-select-option></a-select></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="详细地址" required><a-input v-model:value="formData.address" placeholder="请输入单位详细地址" :disabled="formMode === 'view'" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="法定代表人" required><a-input v-model:value="formData.legalPerson" placeholder="请输入法定代表人" :disabled="formMode === 'view'" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="法定代表人联系方式" required><a-input v-model:value="formData.legalPhone" placeholder="请输入法定代表人联系方式" :disabled="formMode === 'view'" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="单位负责人" required><a-input v-model:value="formData.unitHead" placeholder="请输入单位负责人" :disabled="formMode === 'view'" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="单位负责人联系方式" required><a-input v-model:value="formData.headPhone" placeholder="请输入单位负责人联系方式" :disabled="formMode === 'view'" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="日常联系人" required><a-input v-model:value="formData.dailyContact" placeholder="请输入日常联系人" :disabled="formMode === 'view'" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="日常联系人联系方式" required><a-input v-model:value="formData.contactPhone" placeholder="请输入日常联系人联系方式" :disabled="formMode === 'view'" /></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="企业状态" required><a-radio-group v-model:value="formData.status" :disabled="formMode === 'view'"><a-radio value="停用">停用</a-radio><a-radio value="启用">启用</a-radio></a-radio-group></a-form-item></a-col>
          <a-col :span="12"><a-form-item label="行业主管单位" required><a-input v-model:value="formData.supervisor" placeholder="请输入行业主管单位" :disabled="formMode === 'view'" /></a-form-item></a-col>
        </a-row>
        <!-- 营业执照图片（置底：备注上方） -->
        <a-row :gutter="16">
          <a-col :span="24">
            <a-form-item label="营业执照图片" required :label-col="{ span: 5 }" :wrapper-col="{ span: 19 }">
              <div class="img-uploader">
                <div v-if="licenseImage.url" class="img-thumb">
                  <img :src="licenseImage.url" alt="营业执照" />
                  <span class="img-badge">上传成功</span>
                  <span v-if="formMode !== 'view'" class="img-remove" @click="removeLicenseImage">×</span>
                </div>
                <label v-else-if="formMode !== 'view'" class="img-add" title="上传营业执照图片">
                  <input type="file" accept="image/png,image/jpeg" hidden @change="onLicenseImageChange" />
                  <PlusOutlined />
                </label>
                <div v-else class="img-placeholder">{{ licenseImage.name || '未上传' }}</div>
                <span class="upload-tip" v-if="formMode !== 'view' && !licenseImage.url">支持 png/jpg/jpeg，大小不超过 10MB</span>
              </div>
            </a-form-item>
          </a-col>
        </a-row>
        <!-- 资质证书区域（默认显示，可添加多条） -->
        <a-row>
          <a-col :span="24">
            <div class="cert-section">
              <div class="cert-section-header">
                <span class="cert-section-title">资质证书</span>
                <a-button v-if="formMode !== 'view'" type="dashed" size="small" @click="addCertificate"><PlusOutlined />添加资质</a-button>
              </div>
              <div v-if="noCertConfirmed" class="cert-confirmed">已确认企业无资质证书</div>
              <div v-else-if="certificates.length === 0" class="cert-empty">暂无资质证书，请点击“添加资质”录入</div>
              <div v-for="(cert, idx) in certificates" :key="idx" class="cert-item">
                <div class="cert-item-header">
                  <span class="cert-item-index">资质 {{ idx + 1 }}</span>
                  <div class="cert-item-actions">
                    <span v-if="cert.fetchStatus === 'fetching'" class="cert-verify-status verifying">四库一平台获取中</span>
                    <span v-else-if="cert.fetchStatus === 'success'" class="cert-verify-status success">四库一平台获取成功</span>
                    <span v-else class="cert-verify-status unverified">未获取</span>
                    <a-button v-if="formMode !== 'view'" type="link" danger size="small" @click="removeCertificate(idx)"><DeleteOutlined />删除</a-button>
                  </div>
                </div>
                <a-row :gutter="12">
                  <a-col :span="24">
                    <a-form-item label="资质类别及等级" required :label-col="{ span: 5 }" :wrapper-col="{ span: 19 }">
                      <a-select v-model:value="cert.level" placeholder="请选择资质类别及等级" :disabled="formMode === 'view'" allowClear @change="onLevelChange(idx)">
                        <a-select-option v-for="lv in QUAL_LEVELS" :key="lv" :value="lv">{{ lv }}</a-select-option>
                      </a-select>
                      <div class="fetch-link">
                        <a v-if="formMode !== 'view'" @click="fetchFromPlatform(idx)">点击此处从“四库一平台”获取相关信息</a>
                      </div>
                    </a-form-item>
                  </a-col>
                </a-row>
                <a-row :gutter="12">
                  <a-col :span="24">
                    <a-form-item label="资质证书编号" required :label-col="{ span: 5 }" :wrapper-col="{ span: 19 }">
                      <a-input :value="cert.certNo" placeholder="根据查询结果自动带入" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="24">
                    <a-form-item label="资质证有效期(至)" required :label-col="{ span: 5 }" :wrapper-col="{ span: 19 }">
                      <a-input :value="cert.validUntil" placeholder="根据查询结果自动带入" disabled />
                    </a-form-item>
                  </a-col>
                  <a-col :span="24">
                    <a-form-item label="资质证书图片" required :label-col="{ span: 5 }" :wrapper-col="{ span: 19 }">
                      <div class="img-uploader">
                        <div v-if="cert.imageUrl" class="img-thumb">
                          <img :src="cert.imageUrl" alt="资质证书" />
                          <span class="img-badge">上传成功</span>
                          <span v-if="formMode !== 'view'" class="img-remove" @click="removeCertImage(idx)">×</span>
                        </div>
                        <label v-else-if="formMode !== 'view'" class="img-add" title="上传资质证书图片">
                          <input type="file" accept="image/png,image/jpeg" hidden @change="onCertImageChange($event, idx)" />
                          <PlusOutlined />
                        </label>
                        <div v-else class="img-placeholder">{{ cert.certImage || '未上传' }}</div>
                      </div>
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
            </div>
          </a-col>
        </a-row>
        <!-- 备注 -->
        <a-row :gutter="16">
          <a-col :span="24"><a-form-item label="备注" :label-col="{ span: 5 }" :wrapper-col="{ span: 19 }"><a-textarea v-model:value="formData.remark" placeholder="请输入备注" :rows="3" :disabled="formMode === 'view'" /></a-form-item></a-col>
        </a-row>
      </a-form>
      <template #footer v-if="formMode !== 'view'">
        <a-button type="primary" @click="submitForm">确定</a-button><a-button @click="resetForm">重置</a-button><a-button @click="modalVisible = false">取消</a-button>
      </template>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import { Modal } from 'ant-design-vue'
import { validateCreditCode } from '@/utils/creditCode'

// 资质类别及等级选项（参照四库一平台市政行业设计资质口径）
const QUAL_LEVELS = [
  '工程设计综合甲级',
  '市政行业甲级', '市政行业乙级',
  '市政行业（道路工程）专业甲级', '市政行业（道路工程）专业乙级',
  '市政行业（桥梁工程）专业甲级', '市政行业（桥梁工程）专业乙级',
  '市政行业（隧道工程）专业甲级', '市政行业（隧道工程）专业乙级',
]

interface CertItem {
  level: string        // 资质类别及等级
  certNo: string       // 资质证书编号（四库一平台自动带入）
  validUntil: string   // 资质证有效期(至)（四库一平台自动带入）
  certImage: string    // 资质证书图片（文件名）
  imageUrl?: string    // 图片预览（blob，会话内有效）
  fetchStatus?: '' | 'fetching' | 'success' | 'fail'
}
interface UnitRow { id: number; name: string; creditCode: string; region: string; address: string; legalPerson: string; legalPhone: string; unitHead: string; headPhone: string; dailyContact: string; contactPhone: string; status: string; supervisor: string; remark: string; licenseImage?: string; licenseUrl?: string; certificates?: CertItem[]; noCertConfirmed?: boolean }

const searchForm = ref({ name: '', creditCode: '', region: undefined as string | undefined, status: undefined as string | undefined })
const regionOptions = ['杭州市', '宁波市', '温州市', '绍兴市', '湖州市', '嘉兴市', '金华市', '衢州市', '台州市', '丽水市', '舟山市']
const regionFullOptions = ['杭州市余杭区', '杭州市西湖区', '杭州市拱墅区', '杭州市滨江区', '宁波市海曙区', '宁波市鄞州区', '温州市鹿城区', '温州市瓯海区', '绍兴市越城区', '湖州市吴兴区', '嘉兴市南湖区', '金华市婺城区', '衢州市柯城区', '台州市黄岩区', '台州市椒江区', '丽水市莲都区', '舟山市定海区']

const columns = [
  { title: '序号', key: 'index', width: 60 },
  { title: '安评机构名称', dataIndex: 'name', key: 'name', width: 190 },
  { title: '统一社会信用代码', dataIndex: 'creditCode', key: 'creditCode', width: 180 },
  { title: '所属区域', dataIndex: 'region', key: 'region', width: 120 },
  { title: '企业法人', dataIndex: 'legalPerson', key: 'legalPerson', width: 90 },
  { title: '资质证书编号', key: 'certNoText', width: 160, ellipsis: true },
  { title: '资质类别及等级', key: 'qualText', width: 260, ellipsis: true },
  { title: '校验状态', key: 'verifyStatus', width: 100 },
  { title: '当前状态', key: 'status', width: 90 },
  { title: '操作', key: 'action', width: 210, fixed: 'right' as const },
]

const tableData = ref<UnitRow[]>([
  {
    id: 1, name: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', address: '浙江省杭州市余杭区五常大道188号',
    legalPerson: '周国安', legalPhone: '13800004001', unitHead: '吴刚', headPhone: '13900004001', dailyContact: '郑辉', contactPhone: '13700004001',
    status: '启用', supervisor: '省住房和城乡建设厅', remark: '',
    certificates: [
      { level: '市政行业（道路工程）专业甲级', certNo: 'A133202608021', validUntil: '2029-06-30', certImage: 'cert-zjsafety-road.jpg', fetchStatus: 'success' },
      { level: '市政行业（桥梁工程）专业甲级', certNo: 'A133202608022', validUntil: '2028-09-30', certImage: 'cert-zjsafety-bridge.jpg', fetchStatus: 'success' },
      { level: '市政行业（隧道工程）专业甲级', certNo: 'A133202608023', validUntil: '2030-03-31', certImage: 'cert-zjsafety-tunnel.jpg', fetchStatus: 'success' },
    ],
  },
  {
    id: 2, name: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', address: '浙江省宁波市海曙区中山西路500号',
    legalPerson: '钱国栋', legalPhone: '13800005001', unitHead: '冯明', headPhone: '13900005001', dailyContact: '何丽', contactPhone: '13700005001',
    status: '启用', supervisor: '宁波市住房和城乡建设局', remark: '',
    certificates: [
      { level: '市政行业（桥梁工程）专业甲级', certNo: 'A133202608076', validUntil: '2028-11-15', certImage: 'cert-nb-bridge.jpg', fetchStatus: 'success' },
      { level: '市政行业（道路工程）专业甲级', certNo: 'A133202608077', validUntil: '2029-01-20', certImage: 'cert-nb-road.jpg', fetchStatus: 'success' },
    ],
  },
  {
    id: 3, name: '温州诚达工程评估咨询有限公司', creditCode: '91330302MA2U1234WP', region: '温州市鹿城区', address: '浙江省温州市鹿城区府东路新时代大厦12楼',
    legalPerson: '李成达', legalPhone: '13800006001', unitHead: '李成达', headPhone: '13900006001', dailyContact: '王琼', contactPhone: '13700006001',
    status: '停用', supervisor: '温州市住房和城乡建设局', remark: '承接评估范围以资质证书为准',
    certificates: [
      { level: '市政行业（道路工程）专业乙级', certNo: '', validUntil: '', certImage: '', fetchStatus: '' },
    ],
  },
])

const filteredData = computed(() => tableData.value.filter(row => {
  if (searchForm.value.name && !row.name.includes(searchForm.value.name)) return false
  if (searchForm.value.creditCode && !row.creditCode.includes(searchForm.value.creditCode)) return false
  if (searchForm.value.region && !row.region.includes(searchForm.value.region)) return false
  if (searchForm.value.status && row.status !== searchForm.value.status) return false
  return true
}))

// ===== 列表联动 =====
function certNoText(row: UnitRow): string {
  const certs = (row.certificates || []).filter(c => c.certNo)
  return certs.length ? certs.map(c => c.certNo).join('；') : '—'
}
function qualText(row: UnitRow): string {
  const certs = row.certificates || []
  if (row.noCertConfirmed || certs.length === 0) return '无资质'
  return certs.map(c => c.level).filter(Boolean).join('；') || '资质信息不全'
}
function qualColor(row: UnitRow): string {
  const certs = row.certificates || []
  if (row.noCertConfirmed || certs.length === 0) return '#ff4d4f'
  // 含市政行业/综合资质即视为符合导则承接口径
  const ok = certs.some(c => c.level.includes('市政') || c.level.includes('综合'))
  return ok ? 'inherit' : '#fa8c16'
}

function handleSearch() {}
function handleReset() { searchForm.value = { name: '', creditCode: '', region: undefined, status: undefined } }
function handleResetPwd() { Modal.info({ title: '重置密码', content: '机构登录密码已重置为初始密码（演示）' }) }
function handleDelete() { Modal.confirm({ title: '删除确认', content: '确定删除该安评机构吗？删除后该机构人员账号将同步停用。', onOk() { Modal.info({ title: '提示', content: '演示环境暂不真实删除' }) } }) }
function getRowVerifyStatus(record: UnitRow): 'noNeed' | 'unverified' | 'verifying' | 'success' | 'fail' {
  if (record.noCertConfirmed) return 'noNeed'
  const certs = record.certificates || []
  if (certs.length === 0) return 'unverified'
  if (certs.some(c => c.fetchStatus === 'fetching')) return 'verifying'
  if (certs.every(c => c.fetchStatus === 'success')) return 'success'
  if (certs.some(c => c.fetchStatus === 'fail')) return 'fail'
  return 'unverified'
}
function getRowVerifyLabel(record: UnitRow): string {
  const map = { noNeed: '无需校验', unverified: '未校验', verifying: '校验中', success: '校验成功', fail: '校验失败' }
  return map[getRowVerifyStatus(record)]
}
function getRowVerifyColor(record: UnitRow): string {
  const map = { noNeed: '#999', unverified: '#999', verifying: '#faad14', success: '#52c41a', fail: '#ff4d4f' }
  return map[getRowVerifyStatus(record)]
}

// ===== 弹窗逻辑 =====
const modalVisible = ref(false)
const formMode = ref<'add' | 'view' | 'edit'>('add')
const editingId = ref<number | null>(null)
const formData = ref({ name: '', creditCode: '', region: undefined as string | undefined, address: '', legalPerson: '', legalPhone: '', unitHead: '', headPhone: '', dailyContact: '', contactPhone: '', status: '启用', supervisor: '', remark: '' })
const certificates = ref<CertItem[]>([])
const noCertConfirmed = ref(false)
// 营业执照图片（会话内 blob 预览）
const licenseImage = ref({ name: '', url: '' })

// 资质区默认显示；新增/重置时预置一条空资质卡片
function emptyCertificates() {
  certificates.value = []
  noCertConfirmed.value = false
  addCertificate()
}

function addCertificate() { noCertConfirmed.value = false; certificates.value.push({ level: '', certNo: '', validUntil: '', certImage: '', imageUrl: '', fetchStatus: '' }) }
function removeCertificate(idx: number) {
  if (certificates.value.length === 1) {
    Modal.confirm({
      title: '确认操作', content: '是否确认企业无资质证书？', okText: '是', cancelText: '否',
      onOk() { certificates.value.splice(idx, 1); noCertConfirmed.value = true },
    })
  } else {
    certificates.value.splice(idx, 1)
  }
}
// 切换资质类别后，清空带入结果，须重新获取
function onLevelChange(idx: number) {
  const cert = certificates.value[idx]
  cert.certNo = ''
  cert.validUntil = ''
  cert.fetchStatus = ''
}
// 统一社会信用代码校验（GB 32100-2015：字符集+校验位，见 utils/creditCode.ts）
// 四库一平台获取（模拟）：校验统一社会信用代码 + 资质类别
function fetchFromPlatform(idx: number) {
  const cert = certificates.value[idx]
  const code = formData.value.creditCode.trim()
  if (!code) { Modal.warning({ title: '无法获取', content: '请先填写统一社会信用代码，再从“四库一平台”获取相关信息。' }); return }
  if (!validateCreditCode(code)) { Modal.warning({ title: '无法获取', content: '统一社会信用代码不正确（应符合GB 32100-2015编码规则含校验位），请核对后重试。' }); return }
  if (!cert.level) { Modal.warning({ title: '提示', content: '请先选择资质类别及等级，再从“四库一平台”获取相关信息。' }); return }
  if (cert.fetchStatus === 'fetching') return
  cert.fetchStatus = 'fetching'
  setTimeout(() => {
    // 按资质等级生成证书编号与有效期（模拟四库一平台返回）
    const isGradeA = cert.level.includes('甲级')
    cert.certNo = `${isGradeA ? 'A' : 'B'}1332026${String(Math.floor(100000 + Math.random() * 899999))}`
    const years = 3 + Math.floor(Math.random() * 3)
    const d = new Date(); d.setFullYear(d.getFullYear() + years)
    cert.validUntil = d.toISOString().slice(0, 10)
    cert.fetchStatus = 'success'
  }, 1000)
}

// ===== 图片上传（本地 blob 预览） =====
function fileToUrl(file: File): string { return URL.createObjectURL(file) }
function checkImage(file: File): boolean {
  const okType = ['image/png', 'image/jpeg'].includes(file.type)
  if (!okType) { Modal.warning({ title: '上传失败', content: '仅支持 png/jpg/jpeg 格式图片。' }); return false }
  if (file.size > 10 * 1024 * 1024) { Modal.warning({ title: '上传失败', content: '图片大小不能超过 10MB。' }); return false }
  return true
}
function onLicenseImageChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (!checkImage(file)) { (e.target as HTMLInputElement).value = ''; return }
  licenseImage.value = { name: file.name, url: fileToUrl(file) }
}
function removeLicenseImage() { licenseImage.value = { name: '', url: '' } }
function onCertImageChange(e: Event, idx: number) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (!checkImage(file)) { (e.target as HTMLInputElement).value = ''; return }
  certificates.value[idx].certImage = file.name
  certificates.value[idx].imageUrl = fileToUrl(file)
}
function removeCertImage(idx: number) {
  certificates.value[idx].certImage = ''
  certificates.value[idx].imageUrl = ''
}

const modalTitle = computed(() => { if (formMode.value === 'add') return '新增安评机构'; if (formMode.value === 'view') return '查看安评机构'; return '编辑安评机构' })
function openModal(mode: 'add' | 'view' | 'edit', record?: UnitRow) {
  formMode.value = mode
  if (mode === 'add') {
    editingId.value = null
    formData.value = { name: '', creditCode: '', region: undefined, address: '', legalPerson: '', legalPhone: '', unitHead: '', headPhone: '', dailyContact: '', contactPhone: '', status: '启用', supervisor: '', remark: '' }
    certificates.value = []
    noCertConfirmed.value = false
    licenseImage.value = { name: '', url: '' }
    addCertificate()
  } else if (record) {
    editingId.value = record.id
    formData.value = { name: record.name, creditCode: record.creditCode, region: record.region, address: record.address, legalPerson: record.legalPerson, legalPhone: record.legalPhone, unitHead: record.unitHead, headPhone: record.headPhone, dailyContact: record.dailyContact, contactPhone: record.contactPhone, status: record.status, supervisor: record.supervisor, remark: record.remark }
    certificates.value = record.certificates ? JSON.parse(JSON.stringify(record.certificates)) : []
    noCertConfirmed.value = record.noCertConfirmed || (certificates.value.length === 0 && record.creditCode.trim().length > 0)
    licenseImage.value = { name: record.licenseImage || '', url: record.licenseUrl || '' }
  }
  modalVisible.value = true
}

/** 保存前校验：营业执照与每条资质的四库一平台信息、证书图片（对应燃气系统必填校验） */
function validateForm(): boolean {
  if (!noCertConfirmed.value && certificates.value.length > 0) {
    for (let i = 0; i < certificates.value.length; i++) {
      const c = certificates.value[i]
      const missing: string[] = []
      if (!c.level) missing.push('资质类别及等级')
      if (!c.certNo) missing.push('资质证书编号')
      if (!c.validUntil) missing.push('资质证有效期(至)')
      if (!c.certImage) missing.push('资质证书图片')
      if (missing.length) {
        Modal.warning({ title: '校验未通过', content: `资质 ${i + 1} 信息不完整，${missing.join('、')}不能为空。资质证书编号与有效期请点击“四库一平台”链接自动获取。` })
        return false
      }
    }
  }
  return true
}

function submitForm() {
  if (!validateForm()) return
  const payload = {
    ...formData.value,
    licenseImage: licenseImage.value.name,
    licenseUrl: licenseImage.value.url,
    certificates: JSON.parse(JSON.stringify(certificates.value)),
    noCertConfirmed: noCertConfirmed.value,
  }
  if (formMode.value === 'add') {
    const newId = Math.max(...tableData.value.map(r => r.id), 0) + 1
    tableData.value.push({ id: newId, ...payload } as UnitRow)
  } else if (formMode.value === 'edit' && editingId.value) {
    const row = tableData.value.find(r => r.id === editingId.value)
    if (row) Object.assign(row, payload)
  }
  modalVisible.value = false
}
function resetForm() {
  formData.value = { name: '', creditCode: '', region: undefined, address: '', legalPerson: '', legalPhone: '', unitHead: '', headPhone: '', dailyContact: '', contactPhone: '', status: '启用', supervisor: '', remark: '' }
  emptyCertificates()
  licenseImage.value = { name: '', url: '' }
}
</script>

<style scoped lang="scss">
.third-party-page { background: #fff; padding: 20px; border-radius: 8px; }
.search-bar { margin-bottom: 16px; padding: 16px; background: #fafafa; border-radius: 4px; .search-label { font-size: 14px; color: rgba(0, 0, 0, 0.85); } }
.action-bar { margin-bottom: 16px; }
.cert-section { margin: 8px 0 16px; padding: 16px; background: #f6f8fa; border: 1px solid #e8ecf0; border-radius: 6px; }
.cert-section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.cert-section-title { font-weight: 600; font-size: 14px; color: rgba(0, 0, 0, 0.85); }
.cert-empty { text-align: center; color: #b0b8c4; padding: 20px 0; font-size: 13px; }
.cert-confirmed { text-align: center; color: #52c41a; font-weight: 600; padding: 20px 0; font-size: 14px; }
.cert-item { background: #fff; border: 1px solid #e8ecf0; border-radius: 4px; padding: 12px 16px 4px; margin-bottom: 12px; }
.cert-item-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.cert-item-actions { display: flex; align-items: center; gap: 8px; }
.cert-item-index { font-weight: 500; font-size: 13px; color: #1890ff; }
.cert-verify-status { font-size: 12px; font-weight: 500; &.verifying { color: #faad14; } &.success { color: #52c41a; } &.fail { color: #ff4d4f; } &.unverified { color: #999; } }
.fetch-link { margin-top: 4px; a { color: #fa8c16; font-size: 12px; text-decoration: underline; &:hover { color: #d46b08; } } }
.img-uploader { display: flex; align-items: center; gap: 10px; }
.img-thumb { position: relative; width: 86px; height: 86px; border: 1px solid #e8ecf0; border-radius: 4px; overflow: hidden; flex: none;
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .img-badge { position: absolute; top: 0; right: 0; background: #52c41a; color: #fff; font-size: 10px; line-height: 14px; padding: 0 4px; border-radius: 0 0 0 4px; }
  .img-remove { position: absolute; top: 0; left: 0; right: auto; width: 16px; height: 16px; line-height: 14px; text-align: center; background: rgba(0,0,0,0.45); color: #fff; font-size: 12px; cursor: pointer; border-radius: 0 0 4px 0; }
}
.img-uploader.small .img-thumb { width: 64px; height: 64px; }
.img-add { display: flex; align-items: center; justify-content: center; width: 86px; height: 86px; border: 1px dashed #d9d9d9; border-radius: 4px; color: #999; font-size: 18px; cursor: pointer; background: #fafafa; flex: none;
  &:hover { border-color: #1890ff; color: #1890ff; } }
.img-uploader.small .img-add { width: 64px; height: 64px; }
.img-placeholder { width: 86px; height: 86px; display: flex; align-items: center; justify-content: center; background: #fafafa; border: 1px solid #f0f0f0; border-radius: 4px; color: #999; font-size: 12px; padding: 4px; text-align: center; word-break: break-all; }
.img-placeholder.small { width: 64px; height: 64px; }
.upload-tip { font-size: 12px; color: #999; }
</style>
