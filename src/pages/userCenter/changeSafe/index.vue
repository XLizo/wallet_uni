<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '安全密码',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import { ref } from 'vue'
import {
  changeNicknameAPI,
  changeSafePasswordAPI,
  getCaptchaAPI,
  getInfoAPI,
  sendChangeSmsAPI,
  sendSmsAPI,
} from '@/service/user'
import { useToast } from 'wot-design-uni'
import { back } from '@/tool/navigate'
import XAuth from '@/components/xAuth.vue'
import { useUserStore } from '@/store'
const nickName = ref('')
const toast = useToast()
const sendFlag = ref(false)
let timer
const countDown = ref(60)
onLoad(async () => {
  getCache()
  const res = await getInfoAPI()
  form.phone = res.data.user_phone
})
const handleChange = async () => {
  const res = await changeSafePasswordAPI({
    auth_password: form.auth_password,
    auth_password2: form.auth_password2,
    phone: form.phone,
    code: form.code,
  })
  if (res.code === 200) {
    const useUser = useUserStore()
    const resInfo = await getInfoAPI()
    if (resInfo.code === 200) {
      useUser.upgradeUserInfo(resInfo.data)
    }
    toast.success('修改成功')
    setTimeout(() => {
      back()
    }, 1000)
  } else {
    form.vcode = ''
    form.code = ''
    form.auth_password = ''
    form.auth_password2 = ''
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
}
const captchaId = ref('')
const imgUrl = ref('')
// 请求基准地址
const baseUrl = import.meta.env.VITE_SERVER_BASEURL
async function getCache(): Promise<void> {
  const res = await getCaptchaAPI({ type: 'resetspasswordsms' })
  captchaId.value = res.data.url
  imgUrl.value = captchaId.value
}
async function handleSend() {
  const res = await sendChangeSmsAPI({
    phone: form.phone,
    vcode: form.vcode,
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
    form.vcode = ''
    await getCache()
  }
}
const form = reactive({
  phone: '',
  vcode: '',
  auth_password: '',
  auth_password2: '',
  code: '',
})
const iptNumber = ref('')
const userStore = useUserStore()
const handleShowPW = () => {
  userStore.handleShowPW()
}
const handleReceive = (param) => {
  iptNumber.value = param
}
</script>

<template>
  <x-navigator :title="'安全密码'" />
  <view class="card">
    <view class="ipt-item" disabled>
      <view class="sub-title">手机号</view>
      <view>
        <input
          class="ipt"
          :placeholder="'请输入手机号'"
          v-model="form.phone"
          placeholder-style="font-size: 28rpx;color: #cacaca;"
        />
      </view>
      <view class="sub-title" mt-40rpx>图形验证码</view>
      <view style="display: flex; align-items: center">
        <input
          class="ipt"
          type="text"
          placeholder-style="font-size: 28rpx;color: #cacaca;"
          placeholder="请输入图形验证码"
          v-model="form.vcode"
        />
        <image
          :src="imgUrl"
          mode="widthFix"
          style="position: absolute; right: 60rpx"
          :style="{ width: 210 + 'rpx', maxHeight: '150rpx' }"
          @click="getCache"
        />
      </view>

      <view class="sub-title" mt-40rpx>验证码</view>
      <view style="position: relative; display: flex; align-items: center">
        <input
          class="ipt"
          :placeholder="'请输入验证码'"
          v-model="form.code"
          placeholder-style="font-size: 28rpx;color: #cacaca;"
          style="width: 100%"
        />
        <view
          class="send-code"
          style="
            position: absolute;
            right: 30rpx;
            font-size: 28rpx;
            line-height: 26rpx;
            color: #00807d;
          "
        >
          <text v-if="sendFlag">{{ countDown }}s</text>
          <text v-else @click="handleSend">获取验证码</text>
        </view>
      </view>
      <view class="sub-title" mt-40rpx>安全密码</view>
      <view>
        <input
          class="ipt"
          :placeholder="'请输入安全密码'"
          v-model="form.auth_password"
          type="password"
          placeholder-style="font-size: 28rpx;color: #cacaca;"
        />
      </view>
      <view class="sub-title" mt-40rpx>确认安全密码</view>
      <view>
        <input
          class="ipt"
          mt-40rpx
          :placeholder="'请再次输入您的安全密码'"
          v-model="form.auth_password2"
          type="password"
          placeholder-style="font-size: 28rpx;color: #cacaca;"
        />
      </view>
    </view>
  </view>
  <view
    class="footer common-b-btn-box"
    style="display: flex; justify-content: space-evenly; width: 100%"
    mt50rpx
  >
    <view class="btn in-active" style="width: 40%">取消</view>
    <view class="btn small" style="width: 40%" @click="handleChange">确定</view>
  </view>
  <x-auth ref="auth" @ipt-number="handleReceive" />
  <wd-toast />
</template>

<style scoped lang="scss">
@import '../../../uni';
page {
  //background: #f8fafd;
  position: relative;
}
.outer {
  padding-bottom: 30rpx;
}
.processing {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}
.h100 {
  height: 100vh;
  padding-bottom: 0;
  background: white;
}
.toApply {
  padding: 0 40rpx;
}
.card {
  padding: 55rpx;
  background: #ffffff;
  border-radius: 12rpx;
  .tips {
    display: flex;
    justify-content: center;
    margin-top: 46rpx;
    font-size: 22rpx;
    font-weight: 400;
    color: #e8503a;
  }
  .ipt-item {
    &:not(:last-child) {
      margin-bottom: 48rpx;
    }
  }
  .main-title {
    margin-bottom: 51rpx;
    font-size: 28rpx;
    font-weight: bold;
    line-height: 28rpx;
    color: #292929;
  }
  .sub-title {
    margin-bottom: 21rpx;
    font-size: 26rpx;
    font-weight: 400;
    line-height: 25rpx;
    color: #292929;
  }
  .ipt {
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
.toApply {
  padding-bottom: 132rpx;
}
.img-box {
  display: flex;
  justify-content: space-evenly;
  .item {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 258rpx;
    height: 193rpx;
    background: #fafafa;
    .ic1 {
      width: 258rpx;
      height: 193rpx;
      background-image: url('@/static/img/icon/ic_bg1.png');
      background-size: contain;
    }
    .ic2 {
      width: 258rpx;
      height: 193rpx;
      background-image: url('@/static/img/icon/ic_bg2.png');
      background-size: contain;
    }
  }
}
.previewImg {
  width: 258rpx;
}
.footer-btn {
  position: absolute;
  bottom: 0;
  width: 100%;
  padding: 24rpx 0;
  background: white;
}
</style>
