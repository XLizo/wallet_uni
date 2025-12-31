<script setup lang="ts">
import MIcon from '@/components/mIcon.vue'

defineOptions({
  name: 'XAvatar',
})
const prop = defineProps({
  url: {
    type: String,
    default: '',
  },
  size: {
    type: Number,
  },
})
</script>
<template>
  <view
    class="-avatar"
    :style="{
      maxHeight: `${size}rpx`,
      minHeight: `${size}rpx`,
      minWidth: `${size}rpx`,
      maxWidth: `${size}rpx`,
      borderRadius: '50%',
    }"
  >
    <m-icon :src="url" :size="size" />
  </view>
</template>

<style scoped lang="scss">
.-avatar {
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
}
</style>
