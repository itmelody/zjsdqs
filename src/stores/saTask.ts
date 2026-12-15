import { defineStore } from 'pinia'

// 安全评估任务详情载荷（G端任务列表 → 详情页传递）
export interface SaTaskDetailPayload {
  id: number
  unitName: string
  targets: string[]
  year: string
  status: string
  orgName: string
  reportUploaded: '是' | '否'
  remark: string
  creator: string
  createTime: string
  // 以下为详情页占位字段（待评估作业流程接入后补齐）
  level?: string
  evalStart?: string
  evalEnd?: string
}

// 轻量 store：保存当前查看详情的任务（演示内存态）
export const useSaTaskStore = defineStore('saTask', {
  state: () => ({
    currentDetail: null as SaTaskDetailPayload | null,
  }),
  actions: {
    setDetail(payload: SaTaskDetailPayload) { this.currentDetail = payload },
    clearDetail() { this.currentDetail = null },
  },
})
