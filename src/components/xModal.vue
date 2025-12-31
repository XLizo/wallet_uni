<script setup lang="ts">
defineOptions({
  name: 'XModal',
})
const prop = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <view class="x-modal">
    <view
      v-if="visible"
      class="custom-modal"
      :class="{ 'modal-fade-in2': visible, 'modal-fade-out2': !visible }"
    >
      <!--  <view v-if="visible" class="custom-modal">-->
      <view class="custom-box" :class="{ 'modal-fade-in': visible, 'modal-fade-out': !visible }">
        <slot name="content"></slot>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.custom-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  z-index: 100000000000000000;
}
.custom-box {
  width: 508.6rpx;
  background-color: white;
  border-radius: 29rpx;
  z-index: 100000000000000000;
  position: relative;
}
.modal-header {
  padding: 24rpx;
  border-bottom: 1px solid #ddd;
  text-align: center;
  font-size: 35.4rpx;
  z-index: 100000000000000000;
  position: relative;
}
.modal-separator {
  height: 1rpx;
  background-color: #ddd;
  width: 100%;
  z-index: 100000000000000000;
  position: relative;
}
.modal-content {
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: center;
  color: #6b6b6b;
  font-size: 25rpx;
  z-index: 100000000000000000;
  position: relative;
}
/* 模态框淡入动画 */
.modal-fade-in {
  animation: fadeIn 0.2s ease-out both;
  &.custom-modal {
    animation: fadeBgIn 0.2s ease-out both !important;
  }
}

/* 模态框淡出动画 */
.modal-fade-out {
  animation: fadeOut 0.2s ease-out both;
  &.custom-modal {
    animation: fadeBgOut 0.2s ease-out both !important;
  }
}

/* 模态框淡入动画 */
.modal-fade-in2 {
  &.custom-modal {
    animation: fadeBgIn 0.2s ease-out both !important;
  }
}

/* 模态框淡出动画 */
.modal-fade-out2 {
  &.custom-modal {
    animation: fadeBgOut 0.2s ease-out both !important;
  }
}

/* 定义动画关键帧 */
@keyframes fadeIn {
  0% {
    transform: scale(0.7);
  }
  100% {
    transform: scale(1);
  }
}
@keyframes fadeBgIn {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}
@keyframes fadeBgOut {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@keyframes fadeOut {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
</style>
