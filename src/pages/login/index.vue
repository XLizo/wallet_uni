<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '登录',
    'app-plus': {
      bounce: 'none', //页面回弹效果取消
      animationType: 'none', //关闭动画
      animationDuration: 'none', //关闭动画
    },
  },
}
</route>
<template>
  <view class="login">
    <view class="outer-p" style="position: relative">
      <view style="position: absolute; top: -250rpx; left: 27rpx">
        <view class="top-title">你好</view>
        <view class="bottom-title">
          欢迎使用
          <text class="main-green">商人交换中心</text>
        </view>
      </view>
      <view class="label">手机号码</view>
      <view class="ipt-item">
        <view class="vertical-center">
          <input
            type="number"
            placeholder="请输入您的手机号码"
            v-model="form.username"
            placeholder-style="font-size: 28rpx;color: #cacaca;"
          />
        </view>
      </view>
      <view class="label" style="margin-top: 55rpx">图形验证码</view>
      <view class="ipt-item">
        <view class="vertical-center" style="max-height: 50rpx; overflow-y: hidden">
          <input
            type="text"
            placeholder-style="font-size: 28rpx;color: #cacaca;"
            placeholder="请输入图形验证码"
            v-model="vcode"
          />
          <image
            :src="imgUrl"
            mode="widthFix"
            style="position: absolute; right: 40rpx"
            :style="{ width: 190 + 'rpx', maxHeight: '70rpx' }"
            @click="getCache"
          />
        </view>
      </view>
      <view class="label" style="margin-top: 55rpx">短信</view>
      <view class="ipt-item">
        <view class="vertical-center">
          <input
            type="number"
            placeholder-style="font-size: 28rpx;color: #cacaca;"
            placeholder="请输入您的短信验证码"
            v-model="smsCode"
          />
          <view class="r-box" style="position: absolute; right: 46rpx">
            <view class="green-line"></view>
            <view style="margin-left: 12rpx">
              <text v-if="sendFlag">{{ countDown }}s</text>
              <text v-else @click="sendSms">获取验证码</text>
            </view>
          </view>
        </view>
      </view>
      <!--      <view class="label" style="margin-top: 55rpx">密码</view>-->
      <!--      <view class="ipt-item">-->
      <!--        <view class="vertical-center">-->
      <!--          <input-->
      <!--            type="number"-->
      <!--            placeholder-style="font-size: 28rpx;color: #cacaca;"-->
      <!--            placeholder="请输入您的密码"-->
      <!--            v-model="form.password"-->
      <!--          />-->
      <!--        </view>-->
      <!--      </view>-->
      <view class="level-center" style="margin-top: 83rpx">
        <view class="btn-green" @click="handleLogin">立即登录</view>
        <!--        <view class="btn-green" @click="handleRegister">注册</view>-->
      </view>
    </view>

    <wd-toast />
  </view>
</template>

<script setup lang="ts">
import { navigateByUrl, switchTab } from '@/tool/navigate'
import {getCaptchaAPI, getFileAPI, getInfoAPI, getTokenAPI, loginAPI, registerAPI, sendSmsAPI} from '@/service/user'
import MIcon from '@/components/mIcon.vue'
import {useConfigStore, useUserStore} from '@/store'
// eslint-disable-next-line import/extensions
import { useToast } from 'wot-design-uni'
import { tabbarStore } from '@/components/fg-tabbar/tabbar'
import { setLocal } from '@/utils'
import {ref} from "vue";


const toast = useToast()
const userStore = useUserStore()
const countDown = ref(60)
const sendFlag = ref(false)
let timer
setLocal('currentPage', 'login')
const imgUrl = ref('')
const cache: CatheRes = reactive({
  captchaId: '',
  captchaImage: '',
})
onShow(() => {

})
const form: LoginForm = reactive({
  username: '',
  password: '',
})
const smsCode = ref('')
const vcode = ref('')
// 获取token
const getToken = async () => {
  const res = await getTokenAPI()
  if (res.code === 200) {
    userStore.setToken(res.data.token)
    console.log('token', userStore.userInfo)
  }
}

const useUser = useUserStore()
onLoad(() => {
  // 设置当前页面
  useUser.setPage(0)
})
const WGTversion = ref('')
const version = ref('')
// console.log(uni.getAppBaseInfo(), 'info')
// #ifdef H5
version.value = uni.getAppBaseInfo().appVersion
WGTversion.value = uni.getAppBaseInfo().appVersion
// #endif

// #ifdef APP-PLUS
plus.runtime.getProperty(plus.runtime.appid, (widgetInfo) => {
  WGTversion.value = widgetInfo.version
  version.value = plus.runtime.version
  console.log(WGTversion.value , '版本')
})
// #endif
async function handleLogin() {
  const res = await loginAPI({
    wgt_version: WGTversion.value,
    app_version: version.value,
    phone: form.username,
    code: smsCode.value,
  })
  if (res.code === 200) {
    userStore.setToken(res.data.token)
    userStore.setUserId(res.data.user_id)
    toast.success('登录成功')
    const configStore = useConfigStore()
    configStore.getConfig()
    const userRes = await getInfoAPI()
    if (userRes.code === 200) {
      useUser.upgradeUserInfo(userRes.data)
      const avatarId = userRes.data.user.avatar
      const _res = await getFileAPI({ ids: avatarId })
      const avatarUrl = userRes.data.user.avatar === '0' ? '/static/img/default_avatar.png' : Object.values(_res.data)[0].url
      useUser.getAvatar(avatarUrl)
      if (!useUser.userInfo.isBind) {
        await useUser.getBindInfo()
      }
    }
    switchTab('钱包')
    setLocal('isLogin', true)
    tabbarStore.setCurIdx(0)
    useUser.changeLogin(false)
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    // 清除输入框, 并刷新动态验证
    smsCode.value = ''
    await getCache()
  }
}
const captchaValue = ref('')

async function sendSms() {
  const res = await sendSmsAPI({
    phone: form.username,
    vcode: vcode.value,
  })
  if (res.code === 200) {
    toast.success('发送成功')
    sendFlag.value = true
    timer = setInterval(() => {
      countDown.value = countDown.value - 1
      if (countDown.value <= 0) {
        clearInterval(timer)
        countDown.value = 60
        sendFlag.value = false
      }
    }, 1000)
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    smsCode.value = ''
    await getCache()
  }
}
// 请求基准地址
const baseUrl = import.meta.env.VITE_SERVER_BASEURL
async function getCache(flag): Promise<void> {
  flag && await getToken()
  const res = await getCaptchaAPI()
  cache.captchaId = res.data.url
  imgUrl.value = cache.captchaId
}
onShow(() => {
  console.log('================login================')
})
getCache(true)
</script>

<style lang="scss">
@import '../../uni';
@import '../../style/login/index';
page {
  @extend .f-r;
}
.login {
  position: relative;
  height: 100vh;
  background-image: url('@/static/img/bg/login_bg.png');
  background-size: cover;
}
.top-title {
  font-size: 56rpx;
  font-weight: bold;
  color: #292929;
}
.bottom-title {
  margin-top: 49rpx;
  font-size: 36rpx;
  font-weight: bold;
  line-height: 26rpx;
  color: #292929;
}
</style>
