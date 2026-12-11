<template>
  <div class="hazard-page">
    <div class="card">
      <div class="page-header">
        <h3>操作视频</h3>
        <div class="sub-title">{{ isDingtalk ? '浙政钉端' : 'PC 端' }}日常巡查操作视频</div>
      </div>
      <div class="video-wrap">
        <video
          :key="videoSrc"
          class="player"
          :src="videoSrc"
          :poster="posterSrc"
          controls
          preload="metadata"
          controlslist="nodownload"
          disablepictureinpicture
        ></video>
      </div>
      <div class="video-tip">
        <PlayCircleOutlined />
        <span>点击播放按钮观看视频，支持进度拖拽、音量调节与全屏播放</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { PlayCircleOutlined } from '@ant-design/icons-vue'

const route = useRoute()

// 政府端两个入口：PC 端 / 浙政钉端（同一组件复用，按路由区分视频源）
const isDingtalk = computed(() => route.path.includes('hazard-video-dingtalk'))

const videoName = computed(() => (isDingtalk.value ? 'daily-patrol-dingtalk' : 'daily-patrol-pc'))
const videoSrc = computed(() => `${import.meta.env.BASE_URL}videos/${videoName.value}.mp4`)
// 封面：视频 90 秒处画面（片头为黑帧，用中段画面做海报更直观）
const posterSrc = computed(() => `${import.meta.env.BASE_URL}videos/${videoName.value}-poster.jpg`)
</script>

<style scoped lang="scss">
.hazard-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}

.page-header {
  margin-bottom: 20px;

  h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 500;
  }

  .sub-title {
    margin-top: 6px;
    font-size: 13px;
    color: rgba(0, 0, 0, 0.45);
  }
}

.video-wrap {
  border: 1px solid #e8ecf3;
  border-radius: 8px;
  overflow: hidden;
  background: #000;
  max-width: 1000px;
}

.player {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
}

.video-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.45);

  :deep(.anticon) {
    font-size: 15px;
    color: #1677ff;
  }
}
</style>
