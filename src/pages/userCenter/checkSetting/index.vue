<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '绑定动态验证',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import { ref, getCurrentInstance } from 'vue'
import { bindAPI, bindInfoAPI, getInfoAPI, unbindAPI } from '@/service/user'
import { useToast } from 'wot-design-uni'
import { copyToClipboard, setLocal } from '@/utils'
import { back, switchTab } from '@/tool/navigate'
import MIcon from '@/components/mIcon.vue'
import XAuth from '@/components/xAuth.vue'
import { useUserStore } from '@/store'
const title = ref('绑定动态验证')
const isNext = ref(false)
const codeUrl = ref('')
const shortUrl = ref('')
const isBind = ref(true)
const secret = ref('')
const toast = useToast()
const useUser = useUserStore()
const handleBind = async () => {
  if (!isBind.value) {
    const res = await bindAPI({ password2fa: iptNumber.value, auth_password: iptNumber2.value })
    if (res.code === 200) {
      toast.success('绑定成功')
      const resInfo = await getInfoAPI()
      if (resInfo.code === 200) {
        useUser.upgradeUserInfo(resInfo.data)
      }
      setTimeout(() => {
        switchTab('我的')
      }, 1000)
    } else {
      iptNumber.value = ''
      toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    }
  } else {
    const res = await unbindAPI({ password2fa: iptNumber.value })
    if (res.code === 200) {
      toast.success('解绑成功')
      const resInfo = await getInfoAPI()
      if (resInfo.code === 200) {
        useUser.upgradeUserInfo(resInfo.data)
      }
      setTimeout(() => {
        switchTab('我的')
      }, 1000)
    } else {
      iptNumber.value = ''
      toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    }
  }
  iptNumber.value = ''
  iptNumber2.value = ''
}
onLoad(async (options) => {
  isBind.value = options.bindState
  if (isBind.value) {
    title.value = '解绑动态验证'
    isNext.value = true
  }
  const res = await getInfoAPI()
  if (res.code === 200) {
    isBind.value = options.bindState
  }
  if (!isBind.value) {
    isNext.value = false
    bindInfoAPI().then((res) => {
      codeUrl.value = res.data.qrcode
      shortUrl.value = res.data.qrcode.split('=')[1].split('&')[0]
    })
  }
})
const painter = ref()
const handleSave = () => {
  painter.value.canvasToTempFilePathSync({
    fileType: 'jpg',
    // 如果返回的是base64是无法使用 saveImageToPhotosAlbum，需要设置 pathType为url
    pathType: 'url',
    quality: 1,
    success: (res) => {
      console.log(res.tempFilePath)
      // 非H5 保存到相册
      // H5 提示用户长按图另存
      uni.saveImageToPhotosAlbum({
        filePath: res.tempFilePath,
        success: function () {
          toast.success('保存成功')
        },
      })
    },
  })
}

const iptNumber = ref('')
const iptNumber2 = ref('')
const authStatus = ref(0)
const userStore = useUserStore()
const handleShowPW = () => {
  userStore.handleShowPW()
}
const handleReceive = (param) => {
  if (!iptNumber2.value) {
    iptNumber2.value = param
    handleShowPW()
    authStatus.value = 1
  } else {
    iptNumber.value = param
    authStatus.value = 0
  }
}
onUnload(() => {
  userStore.handleCloseKB()
  userStore.handleClosePW()
})
</script>

<template>
  <x-navigator :title="'安全中心'" />
  <view v-if="!isNext" class="first">
    <view class="checkSetting">
      <view style="display: flex; flex-direction: column; align-items: flex-start">
        <view class="top-info" mt-21rpx>谷歌验证</view>
        <view class="tips" mt-28rpx>请妥善备份密钥以防丢失</view>
      </view>
      <view class="content">
        <view class="qr-code">
          <view style="background-color: #fafafa" class="img">
            <l-painter ref="painter">
              <l-painter-qrcode :text="codeUrl" css="width: 308rpx; height: 308rpx;margin: auto" />
            </l-painter>
          </view>
        </view>
        <view class="save" @click="handleSave">保存到相册</view>
        <view class="s-b">
          <view class="title">密钥:</view>
          <view style="display: flex; align-items: center; justify-content: space-between">
            <view class="code" style="display: inline-block">{{ shortUrl }}</view>
            <view class="copy-btn" @click="copyToClipboard(shortUrl)">复制</view>
          </view>
        </view>
      </view>
    </view>
    <view class="b-btn" @click="isNext = true">
      <view class="btn">下一步</view>
    </view>
  </view>
  <view v-else>
    <view class="checkSetting">
      <view style="display: flex; flex-direction: column; align-items: flex-start">
        <view class="top-info" mt-21rpx>谷歌验证</view>
      </view>
    </view>
    <view class="nextContent" mt-98rpx>
      <view class="tips" mb-19rpx>
        请输入身份验证器APP生成的动态验证码，{{ isBind ? '关闭' : '开启' }}两步验证
      </view>
      <view class="ipt-box" @click="handleShowPW">
        <view class="ipt" v-if="!iptNumber.length">请输入您的动态验证码</view>
        <view class="ipt" v-else style="color: black">● ● ● ● ● ●</view>
      </view>
    </view>
    <view class="b-btn2">
      <view class="btn btn1" @click="isNext = false" v-if="!isBind">上一步</view>
      <view class="btn btn2" @click="handleBind">验证并{{ isBind ? '解绑' : '绑定' }}</view>
    </view>
  </view>
  <wd-toast />
  <x-auth ref="auth" @ipt-number="handleReceive" :auth-status="authStatus" />
</template>

<style scoped lang="scss">
@import '../../../../src/uni';
@import '../../../style/workbench';
page {
  background: #ffffff;
  @extend .f-r;
}
.checkSetting {
  display: flex;
  flex-direction: column;
  padding: 0 40rpx;
  //align-items: center;
  .top-info {
    font-size: 52rpx;
    font-weight: bold;
    line-height: 49rpx;
    color: #292929;
  }
  .content {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    height: 822rpx;
    margin-top: 81rpx;
    background-image: url('@/static/img/bg/safe-bg.png');
    background-repeat: no-repeat;
    background-size: contain;
    .qr-code {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 99rpx;
      margin-bottom: 34rpx;
      .img {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 408rpx;
        height: 408rpx;
      }
    }
    .save {
      margin-bottom: 74rpx;
      text-align: center;
      border-bottom: 1rpx solid black;
    }
    .s-b {
      position: absolute;
      bottom: 64rpx;
      display: flex;
      flex-direction: column;
      width: 556rpx;
      padding-top: 40rpx;
      padding-left: 0rpx;
      margin-top: 25rpx;
      margin-bottom: 25rpx;
      border-top: 1rpx dashed #e5e5e5;
      .title {
        font-size: 24rpx;
        font-weight: 400;
        color: #9fa4a0;
      }
      .code {
        font-size: 28rpx;
        font-weight: 400;
        color: #333333;
      }
    }
  }
  .tips {
    font-size: 24rpx;
    font-weight: 400;
    color: #9fa4a0;
  }
}
.copy-btn {
  right: 0;
  display: inline-block;
  width: 100rpx;
  font-size: 24rpx;
  //width: 100rpx;
  line-height: 54rpx;
  color: #00807d;
  text-align: center;
  vertical-align: center;
  background: #e5f2f2;
  border-radius: 27rpx;
}
.b-btn {
  position: absolute;
  bottom: 80rpx;
  display: flex;
  justify-content: center;
  width: 100%;
  .btn {
    box-sizing: border-box;
    width: 610rpx;
    height: 88rpx;
    font-size: 32rpx;
    font-weight: 400;
    line-height: 88rpx;
    color: #ffffff;
    text-align: center;
    vertical-align: center;
    background: linear-gradient(90deg, #09aa8c, #00807d);
    border-radius: 44rpx;
  }
}
.b-btn2 {
  display: flex;
  justify-content: space-evenly;
  margin-top: 158rpx;
  .btn {
    width: 320rpx;
    height: 88rpx;
    font-size: 32rpx;
    line-height: 88rpx;
    color: #7c807d;
    background: #f4f5f6;
    border-radius: 44rpx;
    @extend .text-center;
    &.btn2 {
      color: #ffffff;
      background: linear-gradient(90deg, #09aa8c, #00807d);
    }
  }
}
.nextContent {
  padding: 0 68rpx;
  .tips {
    font-size: 24rpx;
    font-weight: 400;
    color: #505152;
  }
  .ipt {
    width: 100%;
    height: 104rpx;
    padding-left: 30rpx;
    font-size: 28rpx;
    font-weight: 400;
    line-height: 104rpx;
    color: #cacaca;
    background: #fafafa;
    border-radius: 12rpx;
  }
}

.show-qrCode {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 91rpx;
}
.open-tips {
  margin-top: 30rpx;
  font-size: 24rpx;
  line-height: 61rpx;
  color: #505152;
}
.next {
  width: 520rpx;
  margin-top: 175rpx;
  font-size: 24rpx;
  line-height: 72rpx;
  color: white;
  text-align: center;
  vertical-align: center;
  background: #0ea38c;
  border-radius: 12rpx;
}
.isNext {
  box-sizing: border-box;
  width: 100vw;
  padding: 0 30rpx;
  margin-top: 109rpx;
  .ipt-box {
    height: 71rpx;
    padding-left: 21rpx;
    font-size: 24rpx;
    background: #f3f3f3;
    border-radius: 35rpx;
  }
  .action {
    display: flex;
    justify-content: space-between;
    padding: 20rpx;
    margin-top: 118rpx;
    .btn {
      line-height: 72rpx;
      color: white;
      text-align: center;
      vertical-align: center;
    }
    .prev {
      width: 305rpx;
      height: 72rpx;
      background: #cecece;
      border-radius: 12rpx;
    }
    .confirm {
      width: 305rpx;
      height: 72rpx;
      background: #0ea38c;
      border-radius: 12rpx;
    }
  }
}
.outer {
  box-sizing: border-box;
  width: 100vw;
  padding: 0 34rpx;
  .show-code {
    position: relative;
    padding-left: 37rpx;
    line-height: 71rpx;
    color: #00807d;
    vertical-align: center;
    background: #f3f3f3;
    border-radius: 35rpx;
    .btn-copy {
      position: absolute;
      top: 0;
      right: 0;
      width: 183rpx;
      height: 71rpx;
      line-height: 65rpx;
      color: white;
      text-align: center;
      vertical-align: center;
      background: #0ea38c;
      border-radius: 32rpx;
    }
  }
  .tip-detail {
    padding-left: 18rpx;
    font-size: 18rpx;
    line-height: 61rpx;
    color: #b7b7b7;
  }
}
</style>
