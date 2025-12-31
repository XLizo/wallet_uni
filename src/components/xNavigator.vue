<script setup>
import MIcon from '@/components/mIcon.vue'
import { back } from '@/tool/navigate'
const prop = defineProps({
  title: {
    type: String,
  },
  showAction: {
    type: Boolean,
    default: true,
  },
  actionRight: {
    type: Function,
    default: () => {
      return () => false
    },
  },
  showRight: {
    type: Boolean,
    default: false,
  },
  otherLeft: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update-data'])

const sendDataToParent = () => {
  // 当按钮被点击时触发事件
  emit('update-data', false)
}
</script>

<template>
  <view class="navigator">
    <m-icon
      v-if="!otherLeft"
      :style="showAction ? { visibility: 'visible' } : { visibility: 'hidden' }"
      :src="'/static/img/icon/arrowLeft_icon.png'"
      :size="46"
      style="position: relative; left: 39rpx;width: 150rpx;"
      @click="back()"
    />
    <m-icon
      v-else
      :style="showAction ? { visibility: 'visible' } : { visibility: 'hidden' }"
      :src="'/static/img/icon/arrowLeft_icon.png'"
      :size="46"
      style="position: relative; left: 39rpx;width: 150rpx;"
      @click="sendDataToParent"
    />
    <view :class="showAction ? '' : 'center'" fw-700 text-36rpx>{{ title }}</view>
    <view @click="actionRight" style="position: relative;width: 150rpx;">
      <slot name="right"></slot>
    </view>
  </view>
</template>

<style scoped lang="scss">
.navigator {
  display: flex;
  justify-content: space-between;
  align-content: center;
  line-height: 100rpx;
  padding: 90rpx 0 20rpx;
  //background-color: #f6f8fb;
}
.center {
  display: flex;
  justify-content: center;
  width: 100%;
}
</style>
