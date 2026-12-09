<template>
  <a-modal
    :open="open"
    :title="mode === 'view' ? '查看道路检测评价' : '编辑道路检测评价'"
    :footer="null"
    width="1000px"
    class="add-modal eval-form-modal"
    @cancel="$emit('update:open', false)"
  >
    <div class="edit-form" v-if="formData">
      <a-divider orientation="left" plain>基础信息</a-divider>
      <div class="form-grid">
        <div class="form-field">
          <label>检测名称：</label>
          <a-input v-model:value="formData.name" placeholder="请输入检测名称" :disabled="isView" />
        </div>
        <div class="form-field">
          <label>道路名称：</label>
          <a-input v-model:value="formData.roadName" disabled />
        </div>
        <div class="form-field">
          <label>检测时间：</label>
          <a-date-picker v-model:value="formData.detectDate" placeholder="请选择检测时间" style="width: 100%" value-format="YYYY-MM-DD" :disabled="isView" />
        </div>
        <div class="form-field">
          <label>检测单位：</label>
          <a-input v-model:value="formData.detectUnit" disabled />
        </div>
        <div class="form-field">
          <label>负责人：</label>
          <a-input v-model:value="formData.leader" disabled />
        </div>
        <div class="form-field">
          <label>检测类型：</label>
          <a-select v-model:value="formData.detectType" disabled>
            <a-select-option v-for="t in detectTypes" :key="t" :value="t">{{ t }}</a-select-option>
          </a-select>
        </div>
        <div class="form-field">
          <label>检测报告：</label>
          <div class="report-area">
            <a-tag v-if="formData.report" color="blue">{{ formData.report }}</a-tag>
            <a-upload v-else-if="!isView" :file-list="[]" :before-upload="beforeUpload" accept=".pdf,.doc,.docx,.jpg,.png">
              <a-button size="small"><UploadOutlined /> 文件上传</a-button>
            </a-upload>
            <span v-else>—</span>
          </div>
        </div>
      </div>

      <a-divider orientation="left" plain>评价指标</a-divider>
      <div class="form-grid">
        <div class="form-field">
          <label>综合评价等级：</label>
          <a-select v-model:value="formData.evalLevel" placeholder="请选择" allow-clear :disabled="isView">
            <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
          </a-select>
        </div>
        <div class="form-field">
          <label>道路PQI：</label>
          <a-input v-model:value="formData.pqi" placeholder="请输入道路PQI" :disabled="isView" />
        </div>
      </div>
      <!-- 路面状况 PCI -->
      <div class="indicator-group">
        <div class="group-title">路面状况</div>
        <div class="form-grid three">
          <div class="form-field">
            <label>路面状况指数PCI：</label>
            <a-input v-model:value="formData.pci" placeholder="路面状况指数 PCI" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>PCI评级：</label>
            <a-select v-model:value="formData.pciLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
        </div>
        <div class="form-field full">
          <label>结论：</label>
          <a-textarea v-model:value="formData.pciConclusion" placeholder="请输入综合破损程度结论" :rows="2" :disabled="isView" />
        </div>
      </div>
      <!-- 行驶质量 IRI/RQI -->
      <div class="indicator-group">
        <div class="group-title">行驶质量</div>
        <div class="form-grid three">
          <div class="form-field">
            <label>国际平整度指数IRI：</label>
            <a-input v-model:value="formData.iri" placeholder="国际平整度指数IRI" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>路面行驶质量指数RQI：</label>
            <a-input v-model:value="formData.rqi" placeholder="路面行驶质量指数RQI" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>RQI评级：</label>
            <a-select v-model:value="formData.rqiLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
        </div>
        <div class="form-field full">
          <label>结论：</label>
          <a-textarea v-model:value="formData.rqiConclusion" placeholder="请输入综合平整度结论" :rows="2" :disabled="isView" />
        </div>
      </div>
      <!-- 结构强度 -->
      <div class="indicator-group">
        <div class="group-title">结构强度</div>
        <div class="form-grid three">
          <div class="form-field">
            <label>结构强度弯沉值：</label>
            <a-input v-model:value="formData.deflection" placeholder="请输入结构强度弯沉值" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>结构强度等级：</label>
            <a-select v-model:value="formData.strengthLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="s in strengthLevels" :key="s" :value="s">{{ s }}</a-select-option>
            </a-select>
          </div>
        </div>
        <div class="form-field full">
          <label>结论：</label>
          <a-textarea v-model:value="formData.strengthConclusion" placeholder="请输入结构强度结论" :rows="2" :disabled="isView" />
        </div>
      </div>
      <!-- 抗滑能力 -->
      <div class="indicator-group">
        <div class="group-title">抗滑能力</div>
        <div class="form-grid three">
          <div class="form-field">
            <label>抗滑能力：</label>
            <a-input v-model:value="formData.skid" placeholder="抗滑能力" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>抗滑能力等级：</label>
            <a-select v-model:value="formData.skidLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
        </div>
        <div class="form-field full">
          <label>结论：</label>
          <a-textarea v-model:value="formData.skidConclusion" placeholder="请输入抗滑能力结论" :rows="2" :disabled="isView" />
        </div>
      </div>
      <!-- 车辙深度 -->
      <div class="indicator-group">
        <div class="group-title">车辙深度</div>
        <div class="form-grid three">
          <div class="form-field">
            <label>车辙深度RDI：</label>
            <a-input v-model:value="formData.rdi" placeholder="车辙深度RDI" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>RDI等级：</label>
            <a-select v-model:value="formData.rdiLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
        </div>
        <div class="form-field full">
          <label>结论：</label>
          <a-textarea v-model:value="formData.rdiConclusion" placeholder="请输入车辙深度结论" :rows="2" :disabled="isView" />
        </div>
      </div>
      <!-- 人行道状况 -->
      <div class="indicator-group">
        <div class="group-title">人行道状况</div>
        <div class="form-grid three">
          <div class="form-field">
            <label>人行道状况FCI：</label>
            <a-input v-model:value="formData.fci" placeholder="人行道状况FCI" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>FCI评级：</label>
            <a-select v-model:value="formData.fciLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in grades" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
        </div>
        <div class="form-field full">
          <label>结论：</label>
          <a-textarea v-model:value="formData.fciConclusion" placeholder="请输入行道状况结论" :rows="2" :disabled="isView" />
        </div>
      </div>

      <div class="modal-actions" v-if="!isView">
        <a-button type="primary" @click="handleSubmit">提 交</a-button>
        <a-button @click="handleReset">重 置</a-button>
        <a-button @click="$emit('update:open', false)">关 闭</a-button>
      </div>
      <div class="modal-actions" v-else>
        <a-button type="primary" @click="$emit('update:open', false)">关 闭</a-button>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { message as msg } from 'ant-design-vue'
import { UploadOutlined } from '@ant-design/icons-vue'
import { roadInspectionEvalList, detectTypeOptions } from '@/utils/mockInspectionData'
import type { RoadInspectionEvalItem } from '@/utils/mockInspectionData'

// 道路检测评价 阶段2弹窗（编辑/查看双态），检测管理页与道路信息-检测整改记录共用
const props = defineProps<{
  open: boolean
  mode: 'edit' | 'view'
  item: RoadInspectionEvalItem | null
}>()

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'submit', item: RoadInspectionEvalItem): void
}>()

const detectTypes = detectTypeOptions
const grades = ['A', 'B', 'C', 'D']
const strengthLevels = ['足够', '临界', '不足']
const isView = computed(() => props.mode === 'view')

// 弹窗打开时深拷贝一份，编辑不影响外部数据
const formData = ref<RoadInspectionEvalItem | null>(null)
watch(
  () => [props.open, props.item] as const,
  ([open, item]) => {
    if (open && item) formData.value = JSON.parse(JSON.stringify(item))
  },
  { immediate: true },
)

const beforeUpload = (file: File) => {
  if (formData.value) formData.value.report = file.name
  return false
}

const handleSubmit = () => {
  if (formData.value) emit('submit', formData.value)
}

const handleReset = () => {
  if (!formData.value) return
  const origin = roadInspectionEvalList.find((i) => i.key === formData.value!.key)
  if (origin) formData.value = JSON.parse(JSON.stringify(origin))
  msg.info('已重置')
}
</script>

<style scoped lang="scss">
.edit-form {
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 24px;
    &.three { grid-template-columns: 1fr 1fr 1fr; }
  }
  .form-field { display: flex; flex-direction: column; gap: 6px;
    label { font-size: 13px; color: #333; }
  }
  .form-field.full { grid-column: 1 / -1; }
  .report-area { display: flex; align-items: center; gap: 8px; min-height: 32px; }
}

.indicator-group {
  margin: 10px 0 16px;
  .group-title { position: relative; padding-left: 10px; font-size: 13px; font-weight: 600; color: #333; margin-bottom: 10px;
    &::before { content: ''; position: absolute; left: 0; top: 3px; bottom: 3px; width: 3px; background: #1677ff; border-radius: 2px; }
  }
}

.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; align-items: center; }
</style>
