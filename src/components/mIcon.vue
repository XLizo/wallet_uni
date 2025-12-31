<script>
export default {
  name: 'mIcon',
  props: {
    src: String,
    size: {
      type: Number,
      default: 30,
    },
  },
  data() {
    return {}
  },
}
</script>

<template>
  <view class="icon">
    <image :src="src" mode="widthFix" :style="{ width: size + 'rpx' }" />
  </view>
</template>

<style scoped>
.icon {
  position: absolute;
}
</style>
