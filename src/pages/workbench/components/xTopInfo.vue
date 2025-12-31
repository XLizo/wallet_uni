<script setup lang="ts">
import MIcon from "@/components/mIcon.vue";

defineOptions({
  name: 'xTopInfo'
})
const prop = defineProps({
  status: {
    type: Number,
    default: null
  },
  balance: {
    type: String,
    default: null
  },
  price: {
    type: String,
    default: null
  },
  min: {
    type: String,
    default: null,
  },
  max: {
    type: String,
    default: null,
  }
})
</script>

<template>
  <view class="topInfo">
    <view v-if="status" class="xt-center" style="flex-direction: column;align-items: center;">
      <view mb-30rpx class="xt-b-title">
        我的余额（FWGHT）
      </view>
      <view class="xt-balance" mb-58rpx>
        {{ balance }}
      </view>
    </view>
    <view class="x-top-data">
      <view class="line-g">
        <m-icon :src="'/static/img/icon/v-green-line.png'" :size="3" style=""/>
      </view>
      <view class="data-num">
        <view class="d-l">
          <view class="d-title" style="position:relative;
left: 10rpx;">
            今日指导价（￥）
          </view>
          <view class="d-num">
            {{ price }}
          </view>
        </view>
        <view class="d-r">
          <view class="d-title" style="position:relative;
left: 10rpx;">
            挂单价范围（FWGHT）
          </view>
          <view class="d-num">
            {{ min }}-{{ max }}
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../../../uni';
page {
  background: #f8fafd;
  @extend .f-r;
  //padding-bottom: 184rpx;
}
.xt-center {
  width: 100%;
  display: flex;
  justify-content: center;
}
.xt-b-title {
  font-weight: 400;
  font-size: 24rpx;
  color: #9FA4A0;
  line-height: 26rpx;
}
.xt-balance {
  font-weight: 500;
  font-size: 48rpx;
  color: #00807D;
  line-height: 26rpx;
}
.x-top-data {
  position: relative;
}
.line-g {
  position: absolute;
  top: -25rpx;
  left: 50%;
  transform: translateX(-50%);
}
.data-num {
  display: flex;
  justify-content: space-between;
  @extend .xt-b-title;
  .d-title {
    padding-bottom: 26rpx;
  }
  .d-l, .d-r {
    display: flex;
    width: 50%;
    flex-direction: column;
    align-items: center;

    //justify-content: center;
  }
  .d-num {
    display: flex;
    justify-content: center;
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    line-height: 26rpx;
  }
}
</style>
