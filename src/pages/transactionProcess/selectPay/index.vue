<route lang="json5" type="page">
{
  style: {
  navigationStyle: 'custom',
  navigationBarTitleText: '选择收款方式',
  },
}
</route>
<script setup lang="ts">

import XNavigator from "@/components/xNavigator.vue";
import MIcon from "@/components/mIcon.vue";
import {collection} from "@/service/pay";
import {navigateByUrl, xRlaunch} from "@/tool/navigate";

const checkList = ref([])
const list = ref([])
const getList = async () => {
  const res = await collection()
  list.value = res.data
  if (otherCType.value.length === 1) {
    list.value = list.value.filter(item => Number(item.type) === Number(otherCType.value[0]))
  }
}
const handleCheck = (e, item, canCheck) => {
  cId.value = item
  const delIndex = checkList.value.findIndex((item) => item === item.id)
  checkList.value = []
  if (delIndex === -1) {
    checkList.value.push(item.id)
  } else {
    checkList.value.splice(delIndex, 1)
  }
  console.log(item.id, checkList.value)
}
// 返回原先数据
const type = ref(0)
const id = ref(0)
const number = ref(null)
const otherCType = ref([])
onLoad((options) => {
  type.value = options.type
  id.value = options.id
  number.value = options.number
  if (options.otherCType.includes(',')) {
    otherCType.value = options.otherCType.split(',')
  } else {
    otherCType.value.push(options.otherCType)
  }
  console.log(options, 'options-selectPay')
  getList()
})
const cId = ref({})
const handleConfirm = () => {
  console.log('?')
  if (checkList.value.length === 0) {
    navigateByUrl('兑入兑出', {data : JSON.stringify({}), type: type.value, id: id.value, number: number.value})
  } else {
    navigateByUrl('兑入兑出', {data : JSON.stringify(cId.value), type: type.value, id: id.value, number: number.value})
  }
}
</script>

<template>
  <view>
    <x-navigator :title="'收款方式'" :show-action="true"/>
    <view class="sub-title" style="top: -20rpx;">请选择您收款的方式</view>
    <view class="outer">
      <view class="card" v-for="(item) in list" mb-20rpx @click="handleCheck($event, item)">
        <div class="left">
          <div class="item" mb-35rpx>
            <m-icon style="position:relative;display: flex;align-items: center;" :src="`/static/img/icon/${Number(item.type) === 1 ? 'ali' : 'bank'}_pay_icon.png`" :size="36" />
            <view class="line-blue" :class="{ 'main-orange' : Number(item.type) === 2}"></view>
            <view class="main-blue" :class="{ 'main-orange' : Number(item.type) === 2}">{{ Number(item.type) === 1 ? '支付宝' : '银行卡' }}</view>
          </div>
          <div class="item" mb-22rpx>
            <div class="sub-title">姓名：</div>
            <div class="sub-content">{{ item.real_name }}</div>
          </div>
          <div class="item">
            <div class="sub-title">账号名称：</div>
            <div class="sub-content">{{ item.card_number }}</div>
          </div>
        </div>
        <div class="r">
          <div :class="checkList.findIndex((aitem) => aitem === item.id) !== -1 ? 's-active' : 's-in-active'">
            <div class="inner-green"></div>
          </div>
        </div>
      </view>
    </view>
    <view
        class="footer common-b-btn-box"
        style="position: fixed; bottom: 0; justify-content: space-evenly"
    >
      <view class="btn" @click="handleConfirm">确定</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../../../uni';
page {
  @extend .f-r;
  position: relative;
  height: 100vh;
  padding-bottom: 100rpx;
  overflow: scroll;
  background: #f8fafd;
}
.footer {
  position: absolute;
  bottom: 0;
  justify-content: space-evenly;
  padding: 24rpx 0rpx;
  background: white;
  .small {
    //width: 320rpx;
  }
}
.sub-title {
  font-weight: 400;
  font-size: 26rpx;
  color: #9FA4A0;
  text-align: center;
  line-height: 26rpx;
  position: relative;
}
.sub-content {
  font-size: 28rpx;
  color: #333333;
  line-height: 26rpx;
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
.outer {
  padding: 0 40rpx;
}
.card {
  background: white;
  position: relative;
  border-radius: 12rpx;
  padding: 30rpx;
  display: flex;
  .left {
    display: flex;
    flex-direction: column;
    .item {
      display: flex;
      align-items: center;
    }
  }
  .r {
    display: flex;
    align-items: center;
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
