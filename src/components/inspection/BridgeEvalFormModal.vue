<template>
  <a-modal
    :open="open"
    :title="mode === 'view' ? '查看桥梁检测评价' : '编辑桥梁检测评价'"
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
          <label>桥梁名称：</label>
          <a-input v-model:value="formData.bridgeName" disabled />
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
          <label>养护类别：</label>
          <a-select v-model:value="formData.maintainGrade" disabled>
            <a-select-option v-for="m in maintainCategoryOptions" :key="m.value" :value="m.value">{{ m.label }}</a-select-option>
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
      <!-- Ⅰ类养护：合格/不合格 -->
      <div class="form-grid" v-if="formData.maintainGrade === 'Ⅰ类养护'">
        <div class="form-field">
          <label>综合评价等级：</label>
          <a-select v-model:value="formData.overallLevel" placeholder="请选择" allow-clear :disabled="isView">
            <a-select-option value="合格">合格</a-select-option>
            <a-select-option value="不合格">不合格</a-select-option>
          </a-select>
        </div>
        <div class="form-field">
          <label>桥梁BCI：</label>
          <a-input v-model:value="formData.bci" placeholder="请输入桥梁 BCI" :disabled="isView" />
        </div>
      </div>
      <div class="form-grid" v-else>
        <div class="form-field">
          <label>综合评价等级：</label>
          <a-select v-model:value="formData.evalLevel" placeholder="请选择" allow-clear :disabled="isView">
            <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
          </a-select>
        </div>
        <div class="form-field">
          <label>桥梁BCI：</label>
          <a-input v-model:value="formData.bci" placeholder="请输入桥梁 BCI" :disabled="isView" />
        </div>
      </div>

      <!-- 桥面系 -->
      <div class="indicator-group">
        <div class="group-title">桥面系</div>
        <div class="form-grid three">
          <div class="form-field">
            <label>桥面系BCIm：</label>
            <a-input v-model:value="formData.deckBci" placeholder="请输入桥面系 BCIm" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>BCIm评级：</label>
            <a-select v-model:value="formData.deckBciLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
          <div class="form-field">
            <label>桥面系BSIm：</label>
            <a-input v-model:value="formData.deckBsi" placeholder="请输入桥面系 BSIm" :disabled="isView" />
          </div>
        </div>
        <div class="form-grid three">
          <div class="form-field">
            <label>BSIm评级：</label>
            <a-select v-model:value="formData.deckBsiLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
        </div>
        <div class="form-field full">
          <label>结论：</label>
          <a-textarea v-model:value="formData.deckConclusion" placeholder="请输入桥面系结论" :rows="2" :disabled="isView" />
        </div>
      </div>
      <!-- 上部结构 -->
      <div class="indicator-group">
        <div class="group-title">上部结构</div>
        <div class="form-grid three">
          <div class="form-field">
            <label>上部结构BCIs：</label>
            <a-input v-model:value="formData.superBci" placeholder="请输入上部结构 BCIs" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>BCIs评级：</label>
            <a-select v-model:value="formData.superBciLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
          <div class="form-field">
            <label>上部结构BSIs：</label>
            <a-input v-model:value="formData.superBsi" placeholder="请输入上部结构 BSIs" :disabled="isView" />
          </div>
        </div>
        <div class="form-grid three">
          <div class="form-field">
            <label>BSIs评级：</label>
            <a-select v-model:value="formData.superBsiLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
        </div>
        <div class="form-field full">
          <label>结论：</label>
          <a-textarea v-model:value="formData.superConclusion" placeholder="请输入上部结构结论" :rows="2" :disabled="isView" />
        </div>
      </div>
      <!-- 下部结构 -->
      <div class="indicator-group">
        <div class="group-title">下部结构</div>
        <div class="form-grid three">
          <div class="form-field">
            <label>下部结构BCIx：</label>
            <a-input v-model:value="formData.subBci" placeholder="请输入下部结构 BCIx" :disabled="isView" />
          </div>
          <div class="form-field">
            <label>BCIx评级：</label>
            <a-select v-model:value="formData.subBciLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
          <div class="form-field">
            <label>下部结构BSIx：</label>
            <a-input v-model:value="formData.subBsi" placeholder="请输入下部结构 BSIx" :disabled="isView" />
          </div>
        </div>
        <div class="form-grid three">
          <div class="form-field">
            <label>BSIx评级：</label>
            <a-select v-model:value="formData.subBsiLevel" placeholder="请选择" allow-clear :disabled="isView">
              <a-select-option v-for="g in gradesE" :key="g" :value="g">{{ g }}</a-select-option>
            </a-select>
          </div>
        </div>
        <div class="form-field full">
          <label>结论：</label>
          <a-textarea v-model:value="formData.subConclusion" placeholder="请输入下部结构结论" :rows="2" :disabled="isView" />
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
import { bridgeInspectionEvalList, detectTypeOptions } from '@/utils/mockInspectionData'
import type { BridgeInspectionEvalItem } from '@/utils/mockInspectionData'
import { maintainCategoryOptions } from '@/utils/mockData'

// 桥梁检测评价 阶段2弹窗（编辑/查看双态），检测管理页与桥梁信息-检测整改记录共用
const props = defineProps<{
  open: boolean
  mode: 'edit' | 'view'
  item: BridgeInspectionEvalItem | null
}>()

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'submit', item: BridgeInspectionEvalItem): void
}>()

const detectTypes = detectTypeOptions
const gradesE = ['A', 'B', 'C', 'D', 'E']
const isView = computed(() => props.mode === 'view')

// 弹窗打开时深拷贝一份，编辑不影响外部数据
const formData = ref<BridgeInspectionEvalItem | null>(null)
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
  const origin = bridgeInspectionEvalList.find((i) => i.key === formData.value!.key)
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
