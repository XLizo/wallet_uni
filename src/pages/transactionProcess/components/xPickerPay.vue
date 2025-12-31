<script setup lang="ts">
import MIcon from "@/components/mIcon.vue";

defineOptions({
  name: 'xPickerPay'
})
const props = defineProps({
  data: {
    type: Array,
  }
})
const sId = ref('')
const emit = defineEmits(['close'])
const handleCheck = (_, id) => {
  sId.value = id
}
const handleClose = () => {
  emit('close', { id: sId.value })
}
</script>

<template>
  <view>
    <view class="main-title" mb-28rpx>
      支付方式
    </view>
    <view class="sub-title" mb-26rpx>
      请选择您的支付方式
    </view>
    <view class="select-box">
      <view class="select-item" :class="sId === item.id ? '' : 'inActive'" v-for="(item, index) in data" :key="index" @click="handleCheck($event, item.id)">
        <m-icon style="position:relative;display: flex;align-items: center;" :src="`/static/img/icon/${Number(item.type) === 1 ? 'ali' : 'bank'}_pay_icon.png`" :size="36" />
        <view class="line-blue" :class="{ 'main-orange' : Number(item.type) === 2}"></view>
        <view class="main-blue" :class="{ 'main-orange' : Number(item.type) === 2}">{{ Number(item.type) === 1 ? '支付宝' : '银行卡' }}</view>
        <view :class="sId === item.id ? 's-active' : 's-in-active'">
          <view class="inner-green"></view>
        </view>
      </view>
    </view>
    <view class="common-b-btn-box">
      <view class="btn"  @click="handleClose">确定</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../../../uni';
.main-title {
  font-weight: bold;
  font-size: 30rpx;
  color: #292929;
  line-height: 26rpx;
  text-align: center;
}
.sub-title {
  font-weight: 400;
  font-size: 26rpx;
  color: #9FA4A0;
  line-height: 26rpx;
  text-align: center;
}
.select-box {
  .select-item {
    position: relative;
    background: #FAFAFA;
    border-radius: 12rpx;
    border: 2px solid #09AA8C;
    padding: 32rpx 30rpx;
    display: flex;
    align-items: center;
    &.inActive {
      border: 2px solid white!important;
    }
    &:first-child {
      margin-bottom: 30rpx;
    }
    &:last-child {
      margin-bottom: 83rpx;
    }
  }
  .line-blue {
    width: 4rpx;
    height: 26rpx;
    background: #02A9F1;
    border-radius: 2rpx;
    margin: 0 15rpx;
    &.main-orange {
      background-color: #FFA937!important;
    }
  }
  .main-blue {
    font-size: 28rpx;
    &.main-orange {
      color: #FFA937!important;
    }
  }
}
.s-in-active {
  position: absolute;
  right: 30rpx;
  height: 37rpx;
  width: 37rpx;
  border-radius: 50%;
  box-sizing: border-box;
  border: solid 4rpx #9FA4A0;
}
.s-active {
  position: absolute;
  right: 30rpx;
  height: 37rpx;
  width: 37rpx;
  box-sizing: border-box;
  border-radius: 50%;
  border: solid 4rpx #09AA8C;
  display: flex;
  //align-items: center;
  //justify-content: center;
  padding: 4rpx;
  .inner-green {
    flex-shrink: 0;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: #09AA8C;
  }
}
</style>
