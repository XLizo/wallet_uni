<script setup lang="ts">
import XAvatar from '@/components/xAvatar/index.vue'
import MIcon from '@/components/mIcon.vue'
import { navigateByUrl } from '@/tool/navigate'
import { config } from '@/service/common'
import { monetaryUnit } from '../../../config/data'
import { formatCurrency } from '../../../utils'
import { getBindSafe } from '@/config/logic'
import {useConfigStore} from "@/store";

// 字符串转时间
function timeStringToTimestamp(timeStr) {
  // 获取当前日期
  const today = new Date()
  console.log(timeStr)
  // 分割时间字符串
  const [hours, minutes, seconds] = timeStr.split(':').map(Number)

  // 设置时间
  today.setHours(hours)
  today.setMinutes(minutes)
  if (seconds !== undefined) {
    today.setSeconds(seconds)
  }
  today.setMilliseconds(0) // 确保毫秒为0

  // 返回时间戳
  return today.getTime()
}
const prop = defineProps({
  id: {
    type: String,
  },
  type: {
    type: Number, // 兑入兑出
  },
  nick_name: {
    type: String,
  },
  avatar_url: {
    type: String,
  },
  residue: {
    type: Number, // 交易数量
  },
  payType: {
    type: Array,
  },
  price: {
    type: Number,
  },
  status: {
    type: Number,
  },
  min: {
    type: Number,
  },
  max: {
    type: Number,
  },
  online_status: {
    type: Number,
  },
  orderStarttime: {
    type: String,
  },
  orderEndtime: {
    type: String,
  },
  isBind: {
    type: Boolean,
  },
  praises: {
    type: Number,
  },
})
// 弹框显示
const modalType = 0 // 0: 动态绑定 1: 交易提示
const emit = defineEmits(['showModal'])
// 获取交易时间
// eslint-disable-next-line vue/no-dupe-keys
const configStore = useConfigStore()
const orderStarttime = ref('')
const orderEndtime = ref('')
orderStarttime.value = configStore.orderStarttime
orderEndtime.value = configStore.orderEndtime
// eslint-disable-next-line vue/no-dupe-keys
// 交易
const currentHour = ref(0)
const handleEx = async () => {
  // 先判断绑定 再判断交易时间
  currentHour.value = Date.now()
  // const start = Number(prop.orderStarttime.split(':')[0] + '.' + prop.orderStarttime.split(':')[1])
  // const end = Number(prop.orderEndtime.split(':')[0] + '.' + prop.orderEndtime.split(':')[1])
  // TODO 获取当前的交易时间
  const start = timeStringToTimestamp(orderStarttime.value)
  const end = timeStringToTimestamp(orderEndtime.value)
  const flagObj = await getBindSafe()
  const { bindFlag, safeFlag } = flagObj
  // 未绑定则拦截
  if (!bindFlag || !safeFlag) {
    emit('showModal', { time: false })
    return
  }
  console.log(prop.orderStarttime)
  console.log('no', start, end, currentHour.value)
  if (start <= currentHour.value && currentHour.value <= end) {
    navigateByUrl('兑入兑出', { type: prop.type, id: prop.id })
  } else {
    emit('showModal', { time: [prop.orderStarttime, prop.orderEndtime] })
  }
}
</script>

<template>
  <view class="eCard" mt20rpx>
    <view class="card">
      <view class="top" mb-30rpx>
        <view class="left" style="align-items: center">
          <view class="avatar-box">
            <x-avatar :url="avatar_url" :size="72" />
            <view class="dot-box" :class="online_status ? '' : 'grey-filter'"></view>
          </view>
          <view class="info" ml-25rpx>{{ nick_name }}</view>
        </view>
        <view class="right">
          <view class="info main-grey">点赞&nbsp;&nbsp;{{ praises }}&nbsp;|</view>
          <m-icon
            ml-13rpx
            class="flex-a-center"
            :src="'/static/img/icon/like-icon.png'"
            :size="36"
            style="position: relative; bottom: 3rpx"
          />
          <!--          <m-icon-->
          <!--            ml-13rpx-->
          <!--            class="flex-a-center"-->
          <!--            :src="'/static/img/icon/in_like_icon.png'"-->
          <!--            :size="36"-->
          <!--            style="position: relative"-->
          <!--          />-->
        </view>
      </view>
      <view class="bottom">
        <view class="left">
          <view class="info main-grey text-left">单价</view>
          <view class="info price-box" mt-16rpx>
            <view class="price-num" mr-8rpx>{{ formatCurrency(price) }}</view>
            <text class="unit">CNY</text>
          </view>
          <view class="info item-box" mt-31rpx>
            <view class="title main-grey">数量: &nbsp;</view>
            <view class="num">{{ formatCurrency(residue) }} {{ monetaryUnit }}</view>
          </view>
          <view class="info item-box" mt-28rpx>
            <view class="title main-grey">限额: &nbsp;</view>
            <view class="num">{{ formatCurrency(min) }}-{{ formatCurrency(max) }}</view>
          </view>
        </view>
        <view class="right">
          <view class="btn" :class="Number(prop.type) ? 'out' : 'in'" @click="handleEx">
            兑{{ Number(prop.type) ? '出' : '入' }}
          </view>
        </view>
      </view>
      <view style="display: flex; align-items: center" mt-35rpx>
        <view v-for="(item, i) in Object.values(payType)" style="display: flex;align-items: center;height: 36rpx;">
<!--          <view-->
<!--              class="line-blue"-->
<!--              mr-12rpx-->
<!--              :class="Number(item.type) === 1 ? '' : 'bank-bg-color'"-->
<!--              style="top: 4rpx;position:relative;"-->
<!--          ></view>-->
          <view class="sep-black" v-if="i !== 0">
            <view class="inner"></view>
          </view>
          <m-icon
              :class="Number(item.type) === 1 ? 'pay-icon1' : 'pay-icon2'"
              msr-6rpx
              :src="`/static/img/icon/${Number(item.type) !== 1 ? 'bank' : 'ali'}_pay_icon.png`" style="position:relative;line-height: 36rpx;align-items: center;" :size="32" />
          <view class="main-blue" :class="Number(item.type) === 1 ? 'main-blue p1' : 'bank-color p2'" mr-8rpx>
            {{ Number(item.type) === 1 ? '支付宝 ' : '银行卡' }}
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../../../uni';
.card {
  display: flex;
  flex-direction: column;
  padding: 30rpx;
  background: #ffffff;
  border-radius: 12rpx;
  .bottom {
    display: flex;
    justify-content: space-between;
    width: 100%;
    .left {
      flex-direction: column;
      .price-box {
        display: flex;
        flex-direction: row;
        align-items: flex-end;
      }
    }
    .right {
      display: flex;
      flex-direction: column-reverse;
    }
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    .left {
      display: flex;
      .avatar-box {
        position: relative;
        .avatar {
          position: relative;
          border-radius: 50%;
        }
        .dot-box {
          position: absolute;
          right: -2rpx;
          bottom: -2rpx;
          width: 22rpx;
          height: 22rpx;
          background: #0ab27d;
          border: 2px solid #ffffff;
          border-radius: 50%;
        }
      }
      .info {
        display: block !important;
        font-size: 30rpx;
        line-height: 26rpx;
        color: #333333;
      }
    }
    .right {
      display: flex;
      align-items: center;
    }
  }
}
.info {
  display: block;
  font-size: 30rpx;
  line-height: 26rpx;
  color: #333333;
  vertical-align: center;
}
.item-box {
  display: flex;
}
.pay-icon1 {
  position: relative;
  top: -2rpx;
}
.pay-icon2 {
  position: relative;
  top: -3rpx;
  right: -3rpx;
}
.main-blue {
  &.p1 {
    position: relative;
    //top: -2rpx;
  }
  &.p2 {
    position: relative;
    //top: -2rpx;
  }
}
.btn {
  padding: 18rpx 48rpx;
  font-size: 28rpx;
  line-height: 26rpx;
  color: #ffffff;
  vertical-align: center;
  border-radius: 12rpx;
  &.in {
    background: #0ab27d;
  }
  &.out {
    background: #e8503a;
  }
}
.line-blue {
  width: 6rpx;
  height: 28rpx;
  background: #02a9f1;
  border-radius: 3rpx;
}
</style>
