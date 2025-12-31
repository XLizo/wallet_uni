<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '钱包设置',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import { getLocal, setLocal } from '@/utils'
const w1 = ref(getLocal('w1'))
const w2 = ref(getLocal('w2'))

const toggle1 = () => {
  setLocal('w1', w1.value)
}
const toggle2 = () => {
  setLocal('w2', w2.value)
}
</script>

<template>
  <x-navigator :title="'钱包设置'" :show-action="true" />
  <view class="content">
    <view class="item" mb-24rpx>
      <view class="main-title">ADN隐藏网络</view>
      <wd-switch @click="toggle1" v-model="w1" active-color="#13ce66" inactive-color="#e4e4e4"/>
    </view>
    <view class="detail">使用ADN网络提现{{ monetaryUnit }}不会泄露您的IP地址</view>
    <view class="item" mb-24rpx mt-42rpx>
      <view class="main-title">DAPP隐藏模式</view>
      <wd-switch @click="toggle2" v-model="w2" active-color="#13ce66" inactive-color="#e4e4e4"/>
    </view>
    <view class="detail">启用隐藏模式，钱包系统不会追踪您的个性化广告标签</view>
  </view>
</template>

<style scoped lang="scss">
.content {
  padding: 45rpx 71rpx;
  .item {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .detail {
    line-height: 23rpx;
    font-weight: 400;
    font-size: 24rpx;
    color: #9fa4a0;
    padding-bottom: 18rpx;
    border-bottom: 2rpx solid #f2f2f2;
  }
}
.main-title {
  line-height: 27rpx;
  font-weight: bold;
  font-size: 28rpx;
  color: #292929;
}
</style>
