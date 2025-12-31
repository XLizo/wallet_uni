<script setup lang="ts">
import MIcon from '@/components/mIcon.vue'
defineOptions({
  name: 'isEmpty',
})
</script>

<template>
  <view class="level-center" style="margin-top: 40rpx">
    <m-icon :src="`/static/img/icon/isEmpty_icon.png`" :size="429" />
  </view>
</template>

<style scoped lang="scss">
.level-center {
  background-color: white;
}
</style>
