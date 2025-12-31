<script setup lang="ts">
import MIcon from '@/components/mIcon.vue'
import { ref } from 'vue'
import { useUserStore } from '@/store'
defineOptions({
  name: 'xAuth',
})
const prop = defineProps({
  showPwAction: {
    type: Function,
  },
  authStatus: {
    type: Number,
  },
})
const userStore = useUserStore()
// const _showPW = userStore.showPW
const _showKB = userStore.showKB
const handleShowPW = () => {
  userStore.handleShowPW()
}
const handleShowKB = () => {
  userStore.handleShowKB()
}

const iptNumber = ref('')

const emit = defineEmits(['closeKB', 'closePW', 'iptNumber', 'showPwAction'])
// 删除
const del = () => {
  if (iptNumber.value.length > 0) {
    iptNumber.value = iptNumber.value.substring(0, iptNumber.value.length - 1)
  }
}
// 按下键盘
const handleDown = (num: number) => {
  if (iptNumber.value.length < 6) {
    iptNumber.value += num
  }
}
// 确认
const handleConfirm = () => {
  if (iptNumber.value.length < 6) {
    return
  }
  userStore.handleCloseKB()
  userStore.handleClosePW()
  emit('iptNumber', iptNumber.value)
  iptNumber.value = ''
}
const toggle = () => {
  if (userStore.showKB) {
    userStore.handleCloseKB()
  } else {
    userStore.handleShowKB()
  }
}
</script>

<template>
  <view class="auto">
    <!--    动态密码-->
    <view class="ipt-pw">
      <wd-popup
        v-model="userStore.showPW"
        :close-on-click-modal="false"
        :custom-style="`width:718rpx;${userStore.showKB ? 'top: 30%' : ''};overflow: visible;background: transparent;`"
        :z-index="99999"
      >
        <view class="content" style="background-color: white; border-radius: 30rpx">
          <view class="title">交易验证</view>
          <view class="tips">
            {{ Number(authStatus) ? '请输入身份验证器 App 生成的动态验证码' : '请输入安全密码' }}
          </view>
          <view class="ipt-num" @click="toggle">
            <view class="num-item" v-for="item in 6" :key="item">
              <text v-show="iptNumber.length >= item">{{ '●' }}</text>
            </view>
          </view>
          <view class="b-btn">
            <view
              class="btn btn1"
              @click="
                (function () {
                  userStore.handleCloseKB()
                  userStore.handleClosePW()
                  iptNumber = ''
                })()
              "
            >
              取消
            </view>
            <view class="btn btn2" @click="handleConfirm">确认</view>
          </view>
        </view>
      </wd-popup>
    </view>
    <!--    键盘-->
    <wd-popup
      :close-on-click-modal="false"
      v-model="userStore.showKB"
      position="bottom"
      custom-style="z-index: 999999;padding: 0;background-color: #F6F6F6;"
    >
      <view class="keyBoard-box">
        <view class="board-box">
          <view class="keyBoard">
            <view class="key l" @click="handleDown(1)">1</view>
            <view class="key c" @click="handleDown(2)">2</view>
            <view class="key r" @click="handleDown(3)">3</view>
          </view>
          <view class="keyBoard">
            <view class="key l" @click="handleDown(4)">4</view>
            <view class="key c" @click="handleDown(5)">5</view>
            <view class="key r" @click="handleDown(6)">6</view>
          </view>
          <view class="keyBoard">
            <view class="key l" @click="handleDown(7)">7</view>
            <view class="key c" @click="handleDown(8)">8</view>
            <view class="key r" @click="handleDown(9)">9</view>
          </view>
          <view class="keyBoard">
            <view class="key l"></view>
            <view class="key c" @click="handleDown(0)">0</view>
            <view class="key r" @click="del()">
              <m-icon :src="'/static/img/icon/del.png'" :size="80.21" style="position: relative" />
            </view>
          </view>
        </view>
      </view>
    </wd-popup>
  </view>
</template>

<style scoped lang="scss">
@import '../uni';
.auto {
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

.ipt-pw {
  .content {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0 20rpx 35rpx;
    background: linear-gradient(0deg, #fffffd, #e9feee);
    background-size: cover;
    .title {
      margin-top: 60rpx;
      margin-bottom: 48rpx;
      font-size: 32rpx;
      font-weight: bold;
      color: #000000;
      text-align: center;
    }
    .key {
      margin-top: 33rpx;
      margin-bottom: 18rpx;
      line-height: 31rpx;
    }
    .tips {
      font-size: 30rpx;
      line-height: 61rpx;
      color: #000000;
    }
    .ipt-num {
      display: flex;
      justify-content: space-evenly;
      width: 100%;
      margin-top: 35rpx;
      margin-bottom: 118rpx;
      .num-item {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 80rpx;
        height: 108rpx;
        font-size: 30rpx;
        background: #ffffff;
        border: 2px solid #f4f5f6;
        border-radius: 12rpx;
      }
    }
    .ps {
      box-sizing: border-box;
      width: 100%;
      padding: 0 21rpx;
      margin-bottom: 43rpx;
      font-size: 24rpx;
      color: #d3d3d3;
    }
    .confirm {
      width: 520rpx;
      height: 72rpx;
      font-size: 24rpx;
      line-height: 66rpx;
      color: #ffffff;
      text-align: center;
      background: #0ea38c;
      border-radius: 12rpx;
    }
    .b-btn {
      position: relative;
      bottom: 0;
      display: flex;
      justify-content: space-evenly;
      .btn {
        width: 250rpx;
        height: 88rpx;
        line-height: 88rpx;
        color: #7c807d;
        background: #f2f3f4;
        border-radius: 44rpx;
        @extend .text-center;
        &.btn2 {
          color: #ffffff;
          background: linear-gradient(90deg, #09aa8c, #00807d);
        }
      }
    }
  }
}
// 键盘
.keyBoard-box {
  .header {
    display: flex;
    flex-direction: column;
    align-items: center;
    .close {
      left: 39.6rpx;
    }
    .title {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      font-size: 31rpx;
      font-weight: bold;
      letter-spacing: 1rpx;
    }
    .tips {
      margin-top: 40rpx;
      font-size: 25rpx;
      font-weight: 400;
      color: #f96505;
    }
    .ipt-box {
      display: flex;
      justify-content: space-evenly;
      width: 100%;
      padding: 0 52rpx;
      margin-top: 58rpx;
      .num {
        box-sizing: border-box;
        display: flex;
        flex-shrink: 0;
        align-content: center;
        justify-content: center;
        width: 90rpx;
        height: 90rpx;
        background: #f6f6f6;
        border-radius: 10rpx;

        &.active {
          border: 3px solid #f85f59;
        }
        .dot {
          flex-basis: 30rpx;
          flex-shrink: 0;
          width: 30rpx;
          height: 30rpx;
          margin: auto 0;
          background-color: black;
          border-radius: 50%;
        }
      }
    }
  }
  .board-box {
    //margin-top: 42rpx;
  }
  .keyBoard {
    display: flex;
    justify-content: space-between;
    background-color: #f6f6f6;
    .key {
      box-sizing: border-box;
      display: flex;
      flex: 1;
      justify-content: center;
      padding: 40rpx 0;
      font-size: 44rpx;
      font-weight: 400;

      background-color: white;
      border-top: #f6f6f6 4rpx solid;
      border-radius: 22rpx;
      &.l {
        border-right: #f6f6f6 1rpx solid;
      }
      &.r {
        border-left: #f6f6f6 1rpx solid;
      }
      &:active {
        background-color: #f6f6f6;
      }
    }
  }
}
</style>
