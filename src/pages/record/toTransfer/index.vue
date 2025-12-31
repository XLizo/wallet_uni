<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '划转',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import { transferAPI } from '@/service/user'
import { useToast } from 'wot-design-uni'
import { back } from '@/tool/navigate'
const form = reactive({
  number: '',
  auth_password: '',
  password2fa: '',
})
const toast = useToast()
const toTransFor = async () => {
  if (Number(isBind.value)) {
    if (!form.number) {
      toast.info('请输入划转数量')
    } else if (!form.password2fa) {
      toast.info('请输入动态验证码')
    }
    if (!form.number || !form.password2fa) {
      return
    }
  } else {
    if (!form.number) {
      toast.info('请输入划转数量')
    } else if (!form.auth_password) {
      toast.info('请输入安全密码')
    }
    if (!form.number || !form.auth_password) {
      return
    }
  }
  const res = await transferAPI({
    amount: form.number,
    auth_password: form.auth_password,
    password2fa: form.password2fa,
  })
  if (res.code === 200) {
    form.number = ''
    toast.success('划转成功')
    form.auth_password = ''
    form.password2fa = ''
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    form.number = ''
    form.auth_password = ''
    form.password2fa = ''
  }
}
const isBind = ref(false)
onLoad((options) => {
  isBind.value = Number(options.isBind)
  console.log(options)
})
</script>

<template>
  <x-navigator :title="'划转'" />
  <view class="x-container">
    <view class="ipt-item">
      <view class="sub-title">划转数量</view>
      <input
        class="ipt"
        :placeholder="'请输入划转数量'"
        v-model="form.number"
        placeholder-style="font-size: 28rpx;color: #cacaca;"
      />
      <view v-if="isBind" class="sub-title" mt-46rpx>动态验证码</view>
      <input
        v-if="isBind"
        class="ipt"
        type="password"
        :placeholder="'请输入动态验证码'"
        v-model="form.password2fa"
        placeholder-style="font-size: 28rpx;color: #cacaca;"
      />
      <view v-if="!isBind" class="sub-title" mt-46rpx>安全密码</view>
      <input
        v-if="!isBind"
        class="ipt"
        type="password"
        :placeholder="'请输入安全密码'"
        v-model="form.auth_password"
        placeholder-style="font-size: 28rpx;color: #cacaca;"
      />
    </view>
  </view>
  <view class="footer common-b-btn-box">
    <view class="btn in-active small" @click="back">取消</view>
    <view class="btn small" @click="toTransFor">划转</view>
  </view>
</template>

<style lang="scss">
@import '../../../uni';
page {
  @extend .f-r;
  background: #ffffff;
}
.footer {
  display: flex;
  justify-content: space-evenly;
  .btn {
    width: 40% !important;
    margin-top: 112rpx;
  }
}
.x-container {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100vw;
  padding: 0 70rpx;
  .sub-title {
    margin-bottom: 20rpx;
  }
}
.ipt-item {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  .ipt {
    box-sizing: border-box;
    width: 100%;
    height: 104rpx;
    padding-left: 30rpx;
    line-height: 104rpx;
    vertical-align: center;
    background-color: #fafafa;
    border-radius: 12rpx;
    &::placeholder {
      font-size: 28rpx;
      color: #cacaca;
    }
  }
}
</style>
