<route lang="json5" type="home">
{
  layout: 'tabbar',
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '钱包',
  },
}
</route>
<script lang="ts" setup>
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import checkUpdate from '@/uni_modules/uni-upgrade-center-app/utils/check-update'
import XAvatar from '@/components/xAvatar/index.vue'
import { navigateByUrl } from '@/tool/navigate'
import {bindAddressAPI, getAccountAPI, getInfoAPI} from '@/service/user'
import { monetaryUnit } from '../../config/data'
import { useToast } from 'wot-design-uni'
import {copyToClipboard, formatCurrency, renderSomething} from '../../utils'
import { useConfigStore, useUserStore } from '@/store'
import { getBindSafe } from '@/config/logic'
import { topInfo } from '@/service/common'
import {useIngOrder} from "@/store/ingOrder";

if (import.meta.env.MODE === 'test') {
  // uni.showToast({
  //   title: '测试',
  //   duration: 10000
  // })
  const h1 = document.createElement('h1');
  h1.textContent = '测试服';
// 设置样式
  h1.style.position = 'absolute';
  h1.style.top = '20px';
  h1.style.left = '10px';
  h1.style.zIndex = '999999999999';
  h1.style.transform = 'rotate(30deg)';
  h1.style.color = 'red';
  h1.style.opacity = '0.5';
// 将 h1 元素插入到 body 中
//   document.getElementById('app').appendChild(h1);
}


const info = reactive({
  balance: 0,
})
const toast = useToast()
// 模态框
const model = ref(false)
const guidance = ref(false)
// 交易信息
const rInfo = reactive({
  guidance_price: '0.00',
  day_ok: '0',
  sum_buy: '0',
})

// 从绑定信息返回更新状态

onReady(async () => {
  await checkUpdate()
})

const useUser = useUserStore()

const ingOrder = useIngOrder()
const closeSplashscreen = () => {
  // #ifdef APP-PLUS
  setTimeout(() => {
    // 手动关闭App启动封面
	console.log('关闭')
    plus.navigator.closeSplashscreen()
  }, 1000)
  // #endif
}
onShow(async () => {
  ingOrder.setPage(2)
  const res = await getInfoAPI()
  if (res.code === 403) {
	console.log('请求完成')
    return
  }
  if (!useUser.isBind) {
    await useUser.getBindInfo()
    guidance.value = !useUser.isBind
    model.value = !useUser.isBind
  }
  getAccountAPI().then((res) => {
    info.balance = res.data[0].blance
  })
  topInfo().then((res) => {
    rInfo.guidance_price = res.data.price
  })
  renderSomething()
})
const link = 'test2://'

let configData = ref({})
const useConfig = useConfigStore()
configData.value = useConfig.enumsConfig
</script>

<template>
  <x-navigator :title="'钱包'" :show-action="false"/>
  <view class="mask" v-if="guidance && !model">
    <view class="dialog" style="">
      <m-icon :src="'/static/img/icon/bell.png'" style="top: -33rpx; left: 10rpx"></m-icon>
      首次使用钱包交易所的用户请您先绑定
    </view>
    <view class="m-1"></view>
    <view class="m-2">
      <image src="/static/img/bg/cover-grey.png" mode="widthFix" style="width: 100vw"></image>
      <m-icon :size="98" :src="'/static/img/icon/point.png'" class="point"></m-icon>
    </view>
    <view class="m-3"></view>
  </view>
  <view class="exchangeCenter" style="overflow-x: hidden">
    <view class="banner" @click.stop="navigateByUrl('记录')">
      <view class="ban-inner">
        <m-icon :src="'/static/img/icon/ban-icon.png'" :size="285" class="ban-icon" />
        <view class="ban-top">
          <text mb-8rpx>商人交换中心</text>
          <text class="small-font">Merchant Exchange Center</text>
        </view>
        <view class="ban-center" mt-41rpx mb-40rpx>
          <text class="bigger-font" fw-700>
            ￥{{
              info.balance > 0
                ? formatCurrency((info.balance / 1000) * rInfo.guidance_price)
                : formatCurrency(info.balance)
            }}
          </text>
        </view>
        <view class="ban-bottom">
          <view class="flex items-center">
            <view class="code f-r" text-24rpx>{{ useConfig.bind_address1 }}</view>
            <m-icon
              :src="'/static/img/icon/copy_icon.png'"
              :size="36"
              ml-16rpx
              @click.stop="copyToClipboard(useConfig.bind_address1)"
              style="position: relative;display: flex;align-items: center;"
            />
          </view>
          <view class="ban-btn" mt-20rpx>
            <text>BSC(BEP20)</text>
          </view>
        </view>
      </view>
    </view>
    <view class="menu-box" mt-30rpx>
      <view class="menu-line">
        <view class="line-item">
          <m-icon class="line-icon" :src="'/static/img/icon/sep.png'" :size="4" />
        </view>
        <view class="line-item">
          <m-icon class="line-icon" :src="'/static/img/icon/sep.png'" :size="4" />
        </view>
        <view class="line-item">
          <m-icon class="line-icon" :src="'/static/img/icon/sep.png'" :size="4" />
        </view>
      </view>
      <view class="menu-center">
        <view class="menu-item" @click="toast.info('敬请期待')">
          <m-icon :src="'/static/img/icon/m1.png'" :size="48" class="menu-icon" />
          <text class="normal">转账</text>
        </view>
        <view class="menu-item" @click="toast.info('敬请期待')">
          <m-icon :src="'/static/img/icon/m2.png'" :size="48" class="menu-icon" />
          <text class="normal">收款</text>
        </view>
        <view class="menu-item" style="z-index: 20000">
          <m-icon
            :src="'/static/img/icon/m3.png'"
            :size="48"
            class="menu-icon"
            @click="navigateByUrl('账户详情')"
          />
          <text class="normal">绑定</text>
        </view>
        <view class="menu-item" @click="navigateByUrl('记录')">
          <m-icon :src="'/static/img/icon/m4.png'" :size="48" class="menu-icon" />
          <text class="normal">交易</text>
        </view>
      </view>
    </view>
    <view class="content">
<!--      TODO 测试-->
      <view class="title" mb-57rpx fw-700>代币</view>
<!--      <view class="title" mb-57rpx fw-700>代币</view>-->
      <view class="card">
        <view class="left">
          <view
            style="
              box-sizing: border-box;
              display: flex;
              align-items: center;
              justify-content: center;
              width: 82rpx;
              height: 82rpx;
              padding-top: 4rpx;
              margin-right: 20rpx;
              background-color: #008581;
              border-radius: 50%;
            "
          >
            <XAvatar
              style="position: relative; border-radius: 0"
              :size="53"
              :url="'/static/img/icon/f-icon.png'"
            />
          </view>
          <view class="info">
            <view class="info-t">{{ monetaryUnit }}</view>
            <view class="info-b">BSC(BEP20)</view>
          </view>
        </view>
        <view class="right">
          <view class="info">
            <view class="info-t text-right">
              {{
                info.balance > 0
                  ? formatCurrency(info.balance / 1000)
                  : formatCurrency(info.balance)
              }}
            </view>
            <!--  -->
            <view class="info-b text-right">
              ￥
              {{
                info.balance > 0
                  ? formatCurrency((info.balance / 1000) * rInfo.guidance_price)
                  : formatCurrency(info.balance)
              }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <wd-toast />
  </view>
  <wd-popup
    v-model="model"
    class="modal"
    :close-on-click-modal="false"
    :custom-style="`width:80%;background: white;height: 80%;border-radius: 12rpx;`"
    :z-index="99999"
  >
    <view
      class="modal-content"
      style="box-sizing: border-box; width: 100%; height: 80%; background: white"
    >
      <image src="/static/img/bg/guide-img.jpg" mode="widthFix" style="width: 600rpx"></image>
      <view class="btn-outer" style="">
        <view class="close-btn" @click="model = false">我知道了</view>
      </view>
    </view>
  </wd-popup>
</template>

<style lang="scss">
@import '../../uni';
page {
  background-color: #f8fafd;
  @extend .f-r;
}
.dialog {
  position: absolute;
  top: 502rpx;
  left: 157rpx;
  z-index: 2001;
  width: 549rpx;
  height: 124rpx;
  font-size: 28rpx;
  line-height: 114rpx;
  text-align: center;
  vertical-align: center;
  background-image: url('@/static/img/icon/dialog.png');
  background-repeat: no-repeat;
  background-size: contain;
}
.btn-outer {
  display: flex;
  justify-content: center;
  width: 100%;
  background: white;
}
.close-btn {
  width: 85%;
  height: 88rpx;
  margin-bottom: 48rpx;
  line-height: 88rpx;
  color: white;
  text-align: center;
  background: linear-gradient(90deg, #09aa8c, #00807d);
  border-radius: 44rpx;
}
.visible-block {
  position: absolute;
  top: 200rpx;
  z-index: 1001;
  width: 200rpx;
  height: 200rpx;
  /* background: rgba(0, 0, 0, 0.8); */
}
.mask {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000; /* 确保遮罩层在其他元素之上 */
  /* display: none; */
  width: 1000rpx;
  height: 10000rpx;
  .point {
    top: 759rpx;
    right: 430rpx;
    z-index: 10000;
  }
  .m {
    position: absolute;
    width: 100%;
    &-1 {
      top: 0;
      left: 0;
      height: 630rpx;
      margin: 0;
      background: rgba(0, 0, 0, 0.2);
    }
    &-2 {
      top: 650rpx;
      margin: 0;
      /* background-image: url('src/static/img/bg/cover-grey.png'); */
      .inner {
        width: 50rpx;
        height: 50rpx;
        background: transparent;
      }
    }
    &-3 {
      height: 2000rpx;
      margin: 0;
      background: rgba(0, 0, 0, 0.2);
    }
  }
  /* background-color: red; 半透明黑色背景 */
}

.exchangeCenter {
  padding: 40rpx;
  .banner {
    position: relative;
    background: linear-gradient(to right, #cbf7e8, #e7f7dc);
    border-radius: 15rpx;
    .ban-icon {
      right: 30rpx;
      bottom: 0;
    }
    .ban-inner {
      padding: 29rpx;
      .ban-top {
        display: flex;
        flex-direction: column;
        font-size: 20rpx;
      }
      .ban-center {
        position: relative;
        top: -10rpx;
        left: -21rpx;
        box-sizing: border-box;
        display: flex;
        height: 66rpx;
        font-family: PingFang-SC-Heavy, serif;
        color: #003429;
        .bigger-font {
          position: relative;
          z-index: 9;
          padding-left: 5rpx;
        }
        .bigger-font::after {
          position: absolute;
          bottom: -10rpx;
          left: 19rpx;
          z-index: -1;
          width: 100%;
          height: 20rpx;
          content: '';
          background: #fdde00;
        }
      }
      .ban-bottom {
        display: flex;
        flex-direction: column;
        .ban-btn {
          width: 146rpx;
          height: 42rpx;
          font-size: 22rpx;
          line-height: 42rpx;
          color: #ffffff;
          text-align: center;
          background: rgba(10, 179, 125, 0.3);
          border-radius: 21rpx;
        }
      }
    }
  }
  .menu-box {
    position: relative;
    width: 100%;
    height: 141rpx;
    background: #ffffff;
    border-radius: 12rpx;
    box-shadow: 0rpx 2rpx 8rpx 0rpx rgba(21, 21, 24, 0.1);
    .menu-line {
      position: absolute;
      bottom: 0;
      z-index: 0;
      display: flex;
      justify-content: space-evenly;
      width: 100%;
      height: 100%;
      .line-icon {
        //opacity: 0.2;
        position: absolute;
        z-index: 9999;
        width: 4rpx;
        height: 141rpx;
      }
    }
    .menu-center {
      display: flex;
      align-items: center;
      justify-content: space-around;
      .menu-item {
        display: flex;
        flex-direction: column;
        width: 100rpx;
        .menu-icon {
          position: relative;
          display: flex;
          justify-content: center;
          margin-top: 28rpx;
          margin-bottom: 17rpx;
        }
        .normal {
          margin-bottom: 30rpx;
          font-size: 24rpx;
          line-height: 23rpx;
          text-align: center;
        }
      }
    }
  }
  .content {
    margin-top: 72rpx;
    font-size: 30rpx;
    color: #00807d;
    .title {
      position: relative;
      display: inline-block;
    }
    .title::before {
      position: absolute;
      bottom: -20rpx;
      left: 50%;
      width: 32rpx;
      height: 8rpx;
      content: '';
      background: #00807d;
      border-radius: 4rpx;
      transform: translate(-50%);
    }
    .card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 30rpx;
      background: #ffffff;
      border-radius: 12rpx;
      .avatar {
        background-color: #007aff;
      }
      .left {
        display: flex;
      }
      .info {
        display: flex;
        flex-direction: column;
        justify-content: center;
        font-size: 30rpx;
        color: black;
        .info-b {
          font-size: 24rpx;
          color: #7c807d;
        }
      }
    }
  }
}
.small-font {
  font-size: 10rpx;
}
.bigger-font {
  font-size: 72rpx;
}
</style>
