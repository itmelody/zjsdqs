<template>
  <div class="hazard-page">
    <div class="card">
      <div class="page-header">
        <h3>操作视频</h3>
        <div class="sub-title">检测管理模块操作视频，涵盖道路、桥梁、隧道检测评价与隐患整改等页面操作演示</div>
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
          @error="loadError = true"
          @loadeddata="loadError = false"
        ></video>
        <div v-if="loadError" class="video-error">
          <VideoCameraOutlined />
          <span>视频加载失败，请确认视频文件已部署至 public/videos/ 目录</span>
        </div>
      </div>
      <div class="video-tip">
        <PlayCircleOutlined />
        <span>点击播放按钮观看视频，支持进度拖拽、音量调节与全屏播放</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { PlayCircleOutlined, VideoCameraOutlined } from '@ant-design/icons-vue'

// 正式视频到位后，将同名文件替换 public/videos/ 下对应文件即可，无需改动代码
const videoSrc = `${import.meta.env.BASE_URL}videos/detection-operation.mp4`
const posterSrc = `${import.meta.env.BASE_URL}videos/detection-operation-poster.jpg`

const loadError = ref(false)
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
  position: relative;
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

.video-error {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: #f5f7fa;
  color: rgba(0, 0, 0, 0.45);
  font-size: 13px;

  :deep(.anticon) {
    font-size: 40px;
    color: #b9c3d3;
  }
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
