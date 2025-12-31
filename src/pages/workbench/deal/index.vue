<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '服务商入驻协议',
  },
}
</route>

<script setup lang="ts">

import XNavigator from "@/components/xNavigator.vue";
import {back, navigateByUrl} from "@/tool/navigate";
const handleConfirm = () => {

}
const status = ref(null)
onLoad((options) => {
  status.value = options.status
})
</script>

<template>
  <x-navigator :title="'会长入驻协议'" />
  <div class="outer">
    <div class="card">
      <image src="/static/img/bg/deal.jpg" mode="widthFix" style="width: 100%;"></image>
    </div>
  </div>

  <div class="button">
    <div class="footer-btn common-b-btn-box" style="justify-content: space-evenly;background: white;padding: 24rpx 0;">
      <div class="btn in-active" style="width: 320rpx;" @click="back()">不同意</div>
      <div class="btn" style="width: 320rpx" @click="navigateByUrl('申请入驻', { status: status, exp_time: '' })">同意</div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@import '../../../uni';
page {
  @extend .f-r;
  position: relative;
  background: #f8fafd;
}
.outer {
  padding: 40rpx;
  .card {
    background: white;
    border-radius: 12rpx;
  }
}
.footer-btn {
  position: absolute;
}
</style>
