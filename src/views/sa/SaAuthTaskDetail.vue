<template>
  <div class="sa-task-detail">
    <!-- 顶部返回与标题 -->
    <div class="detail-header">
      <a-button @click="goBack"><ArrowLeftOutlined /> 返回</a-button>
      <span class="detail-title">安全评估任务详情</span>
    </div>

    <!-- 基础信息（占位：按污水系统详情页区块结构，具体内容待后续接入） -->
    <div class="detail-card">
      <div class="card-bar-title">基础信息</div>
      <div class="form-grid">
        <div class="form-item"><label>委托单位</label><div class="form-value">{{ task?.unitName || '—' }}</div></div>
        <div class="form-item"><label>安评机构</label><div class="form-value">{{ task?.orgName || '—' }}</div></div>
        <div class="form-item"><label>项目负责人</label><div class="form-value">{{ '—' }}</div></div>
        <div class="form-item"><label>报告编制人</label><div class="form-value">{{ '—' }}</div></div>
        <div class="form-item"><label>报告校对人</label><div class="form-value">{{ '—' }}</div></div>
        <div class="form-item"><label>报告审核人</label><div class="form-value">{{ '—' }}</div></div>
        <div class="form-item"><label>注册工程师</label><div class="form-value">{{ '—' }}</div></div>
        <div class="form-item"><label>安全评估年份</label><div class="form-value">{{ task?.year || '—' }}</div></div>
        <div class="form-item"><label>安评等级</label><div class="form-value">{{ task?.level || '—' }}<a class="detail-link">评定明细表</a></div></div>
        <div class="form-item wide"><label>评估期限</label><div class="form-value range">{{ task?.evalStart || '—' }} 至 {{ task?.evalEnd || '—' }}</div></div>
      </div>
    </div>

    <!-- 材料信息（占位） -->
    <div class="detail-card">
      <div class="card-bar-title">材料信息</div>
      <div class="material-section">
        <div class="material-row"><label>企业基本概况</label><a class="detail-link">道桥隧设施基本情况表单</a></div>
        <div class="material-row"><label>附图</label><span class="material-tip">道桥隧隐患分布图（格式支持 jpg/png）</span></div>
        <div class="material-table">
          <a-table :data-source="[]" :columns="materialCols" :pagination="false" size="small" bordered />
        </div>
      </div>
    </div>

    <!-- 编制信息（占位） -->
    <div class="detail-card">
      <div class="card-bar-title">编制信息</div>
      <div class="hazard-summary">隐患合计：<span class="hazard-num">{{ hazardTotal }}</span><span class="hazard-sep">|</span>重大隐患数 <span class="hazard-num">{{ hazardMajor }}</span></div>
      <div class="compile-subtitle">设施安全管理评估</div>
      <a-table :data-source="[]" :columns="compileCols" :pagination="false" size="small" bordered />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'
import { useSaTaskStore } from '@/stores/saTask'

const router = useRouter()
const store = useSaTaskStore()
const task = computed(() => store.currentDetail)

// 占位指标：隐患汇总与编制表格内容待后续评估作业流程接入
const hazardTotal = computed(() => 0)
const hazardMajor = computed(() => 0)

const materialCols = [
  { title: '附件类型名称', dataIndex: 'matName', key: 'matName' },
  { title: '已上传附件', key: 'uploaded' },
]
const compileCols = [
  { title: '子单元', dataIndex: 'unit', key: 'unit' },
  { title: '评估主体', dataIndex: 'subject', key: 'subject' },
  { title: '编制内容', key: 'content' },
  { title: '总分/得分', dataIndex: 'score', key: 'score' },
  { title: '总隐患数/重大隐患数', dataIndex: 'hazard', key: 'hazard' },
]

function goBack() { router.push('/sa-auth-task') }
</script>

<style scoped lang="scss">
.sa-task-detail { padding: 20px; }
.detail-header { display: flex; align-items: center; gap: 16px; margin-bottom: 16px;
  .detail-title { font-size: 18px; font-weight: 600; color: rgba(0, 0, 0, 0.88); }
}
// 区块卡片：标题带蓝色竖条（对齐污水系统详情页样式）
.detail-card { background: #fff; border-radius: 8px; padding: 20px 24px; margin-bottom: 16px;
  .card-bar-title { position: relative; padding-left: 10px; font-size: 16px; font-weight: 600; color: rgba(0, 0, 0, 0.88); margin-bottom: 20px;
    &::before { content: ''; position: absolute; left: 0; top: 3px; bottom: 3px; width: 3px; border-radius: 2px; background: #1677ff; }
  }
}
// 基础信息：只读横排字段
.form-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px 24px;
  .form-item { label { display: block; font-size: 13px; color: rgba(0, 0, 0, 0.45); margin-bottom: 6px; }
    .form-value { min-height: 32px; padding: 4px 11px; border: 1px solid #d9d9d9; border-radius: 4px; font-size: 14px; color: rgba(0, 0, 0, 0.88); background: #fff; display: flex; align-items: center; gap: 8px; overflow: hidden; }
    .detail-link { color: #1677ff; margin-left: auto; }
  }
  .form-item.wide .form-value.range { letter-spacing: 1px; }
}
// 材料信息
.material-section { display: flex; flex-direction: column; gap: 14px;
  .material-row { display: flex; align-items: center; gap: 12px; label { font-size: 14px; color: rgba(0, 0, 0, 0.88); flex: 0 0 120px; }
    .material-tip { font-size: 13px; color: rgba(0, 0, 0, 0.45); }
  }
  .detail-link { color: #1677ff; }
}
// 编制信息
.hazard-summary { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; margin-bottom: 16px; background: #fffbe6; border: 1px solid #ffe58f; border-radius: 4px; font-size: 14px; color: rgba(0, 0, 0, 0.88);
  .hazard-num { color: #ff4d4f; font-weight: 600; }
  .hazard-sep { color: rgba(0, 0, 0, 0.25); }
}
.compile-subtitle { font-size: 14px; font-weight: 500; color: rgba(0, 0, 0, 0.88); margin-bottom: 10px; }
</style>
