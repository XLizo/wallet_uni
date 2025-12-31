<script setup lang="ts">
import MIcon from '@/components/mIcon.vue'

defineOptions({
  name: 'XProcess',
})
const prop = defineProps({
  type: {
    // 付款
    type: Number,
    default: 0,
  },
  status: {
    // 买卖
    type: Number,
    default: 0,
  },
  isServer: {
    type: Boolean,
    default: false,
  },
  isFinal: {
    type: Boolean,
    default: false,
  },
})

const status = prop.status
const content = () => {
  return [
    {
      0: '用户付款',
      1: '服务商付款',
    }[Number(prop.isServer)],
    {
      0: '向用户付款',
      1: '向服务商付款',
    }[Number(prop.isServer)],
  ]
}
</script>

<template>
  <view class="xProcess">
    <view class="box">
      <view class="line"></view>
      <view class="content">
        <view class="item-outer">
          <view class="item active">
            <view class="outer">
              <m-icon
                :src="'/static/img/icon/right_icon.png'"
                :size="29"
                style="position: relative"
              />
            </view>
          </view>
        </view>
        <view class="item-outer">
          <view class="item">
            <view class="outer">
              <view v-if="!prop.type" class="num">2</view>
              <m-icon
                v-else
                :src="'/static/img/icon/right_icon.png'"
                :size="29"
                style="position: relative"
              />
            </view>
          </view>
        </view>
        <view class="item-outer">
          <view class="item">
            <view class="outer">
              <view v-if="!isFinal" class="num">3</view>
              <m-icon
                v-else
                :src="'/static/img/icon/right_icon.png'"
                :size="29"
                style="position: relative"
              />
            </view>
          </view>
        </view>
      </view>
      <view class="title-box">
        <view class="title">订单创建</view>
        <view class="title" :class="prop.type ? '' : 'main-grey'">
          {{ content()[0] }}
        </view>
        <view class="title" :class="isFinal ? '' : 'main-grey'">等待放行</view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.xProcess {
  .box {
    position: relative;
    .line {
      top: 50%;
      left: 50%;
      z-index: 1;
      box-sizing: border-box;
      width: 400rpx;
      height: 2rpx;
      border-bottom: 2rpx dashed #d8d8d8;
      transform: translate(-50%, -50%);
    }
  }
  .line {
    position: absolute;
  }
  .content {
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    width: 100%;
    height: 64rpx;
    .item {
      position: relative;
      z-index: 2;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 64rpx;
      height: 64rpx;
      color: white;
      text-align: center;
      vertical-align: center;
      background-color: rgba(10, 178, 125, 0.27);
      border-radius: 50%;
      .outer {
        position: absolute;
        box-sizing: border-box;
        width: 48rpx;
        height: 48rpx;
        line-height: 48rpx;
        vertical-align: center;
        //background: #f4f5f6;
        background-color: rgba(10, 178, 125);
        border-radius: 50%;
      }
      &.active {
        color: white;
        background-color: rgba(10, 178, 125, 0.27);
        .outer {
          background: #0ab27d;
        }
      }
    }
    .item-outer {
      position: relative;
      display: flex;
      flex-direction: column;
      //justify-content: center;
      align-items: center;
      width: 180rpx;
    }
  }
  .title-box {
    position: absolute;
    bottom: -40rpx;
    display: flex;
    justify-content: space-evenly;
    width: 100%;
    .title {
      width: 180rpx;
      font-size: 24rpx;
      font-weight: 400;
      line-height: 26rpx;
      color: #292929;
      text-align: center;
    }
  }
}
</style>
