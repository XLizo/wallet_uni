<script setup lang="ts">
defineOptions({
  name: 'XTips',
})
</script>

<template>
  <view class="tips">
    <view class="title">特别提醒</view>
    <view class="t-detail" mt-53rpx>
      1.交换中心仅提供发布交换信息，不提供任何资金担保，支付结算，不参与销售存储等服务
    </view>
    <view class="t-detail" mt-17rpx>
      2.用户交换匹配后请在规定时间内完成订单，连续三次超时取消订单会导致服务商降权或用户交换中心账户锁定30天
    </view>
    <view class="t-detail" mt-17rpx>
      3.请在交换过程中仔细核对交换信息及交换价格，严格按照平台规则进行，并保护好个人信息，不要将个人信息泄露给陌生人，谨防上当
    </view>
    <view class="t-detail" mt-17rpx>
      4.由于用户交换过程中操作失误所产生的经济纠纷或损失，我司概不承担任何法律责任
    </view>
    <view class="t-detail" mt-17rpx>
      5.不得以任何外挂脚本形式扰乱正常市场交换，一经发现封禁账号，由此产生的经济损失我司概不承担法律责任
    </view>
    <view class="t-detail" mt-17rpx>
      6.用户不得利用本平台进行任何违法或违规行为，包括但不限于洗钱，传销，赌博，欺诈等各种形式的违法犯罪行为
    </view>
    <view class="t-detail" mt-17rpx>
      7.用户不得进行任何形式的恶意攻击，扰乱本交换中心的行为否则本司将保留追究其法律责任的权利
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../uni';
.content {
  padding: 30rpx;
  background: #ffffff;
  border-radius: 12rpx;
  .item {
    position: relative;
    padding-bottom: 20rpx;
    border-bottom: 2rpx solid #f2f2f2;
    &:not(:first-child) {
      margin-top: 47rpx;
    }
    .title {
      font-size: 28rpx;
      font-weight: bold;
      color: #292929;
    }
    .detail {
      padding-left: 31rpx;
      font-size: 28rpx;
      font-weight: 400;
      color: #292929;
    }
  }
}
.tips {
  margin-top: 20rpx;
  @extend .content;
  .title {
    font-size: 28rpx;
    font-weight: bold;
    color: #292929;
  }
  .t-detail {
    font-size: 24rpx;
    font-weight: 400;
    color: #9fa4a0;
  }
}
</style>
