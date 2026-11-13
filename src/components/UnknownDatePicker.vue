<template>
  <a-date-picker
    :value="innerValue"
    :open="open"
    :disabled="disabled"
    :placeholder="isUnknown ? '未知' : (placeholder || '请选择日期')"
    format="YYYY-MM-DD"
    style="width: 100%"
    @update:value="handleChange"
    @openChange="handleOpenChange"
  >
    <template #renderExtraFooter>
      <a-button type="link" size="small" @click="handleUnknown">未知</a-button>
    </template>
  </a-date-picker>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import dayjs from 'dayjs'

/**
 * 带"未知"选项的日期选择器（对齐生产环境）
 * - 值为 '-' 表示历史日期未知，输入框显示"未知"
 * - 弹出层底部提供"未知"按钮
 */
const props = defineProps<{
  value?: any
  disabled?: boolean
  placeholder?: string
}>()

const emit = defineEmits<{ (e: 'update:value', v: any): void }>()

const open = ref(false)
const isUnknown = computed(() => props.value === '-')

const innerValue = computed(() => {
  if (!props.value || props.value === '-') return null
  const d = dayjs(props.value)
  return d.isValid() ? d : null
})

function handleChange(v: any) {
  emit('update:value', v ? v.format('YYYY-MM-DD') : '')
  open.value = false
}

function handleOpenChange(v: boolean) {
  open.value = v
}

function handleUnknown() {
  emit('update:value', '-')
  open.value = false
}
</script>