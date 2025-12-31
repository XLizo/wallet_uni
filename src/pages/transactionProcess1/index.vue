<route lang="json5" type="page">
{
style: {
navigationStyle: 'custom',
navigationBarTitleText: '兑入兑出',
},
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import XTips from '@/components/xTips.vue'
import { navigateByUrl } from '@/tool/navigate'
import { getAccountAPI, getOrderDetailAPI, getOrderDetailExchangeAPI } from '@/service/user'
import XAuth from '@/components/xAuth.vue'
import { ref } from 'vue'
import { useUserStore } from '@/store'
import { addOrder } from '@/service/exchange'
import { userById } from '@/service/common'
import { useToast } from 'wot-design-uni'
import { monetaryUnit } from '@/config/data'
import { formatCurrency } from '../../utils'
import * as math from 'mathjs'
import { getBindSafe } from '@/config/logic'

// 刷新
const flash = async () => {
  isRotate.value = true
  const res = await getOrderDetailExchangeAPI({ id: id.value })
  collection.user_id = res.data.collection.user_id
  collection.real_name = res.data.collection.real_name
  collection.bank_name = res.data.collection.bank_name
  collection.card_number = res.data.collection.card_number
  userInfo.min = res.data.min
  userInfo.max = res.data.max
  userInfo.price = res.data.price
  userInfo.residue = res.data.residue
  isRotate.value = false
}
const show2 = ref(false)

const userInfo = reactive({
  user_id: 2,
  type: 2,
  currency: 1,
  status: 1,
  min: 0,
  max: 0,
  price: '',
  number: 0,
  residue: 0,
  opposite_role: 9,
})
const collection = reactive({
  user_id: 0,
  type: 2,
  real_name: '',
  bank_name: '',
  card_number: '',
})
const total = ref('')
const form = reactive({
  auth_password: '',
  password2fa: '',
  vorder_id: '',
  number: '',
  price: 0,
  total_price: '',
})
const id = ref(0)
const type = ref(0)
const mapStatus = {
  2: 0,
  1: 1,
}
const faFlagData = ref(0)
onLoad(async (options) => {
  type.value = Number(!mapStatus[options.type])
  id.value = options.id
  const res = await getOrderDetailExchangeAPI({ id: id.value })
  collection.user_id = res.data.collection.user_id
  collection.type = res.data.collection.type
  collection.real_name = res.data.collection.real_name
  collection.bank_name = res.data.collection.bank_name
  collection.card_number = res.data.collection.card_number
  userInfo.min = res.data.min
  userInfo.max = res.data.max
  userInfo.price = res.data.price
  userInfo.residue = res.data.residue
  const _res = await userById({ ids: collection.user_id })
  infoDict.value = _res.data
  // eslint-disable-next-line camelcase
  // 获取绑定验证
  const { faFlag } = await getBindSafe(false)
  faFlagData.value = faFlag
  if (faFlagData.value) {
    authStatus.value = 1
  } else {
    authStatus.value = 0
  }
})
const infoDict = ref({})
// 兑入兑出状态

const iptNumber1 = ref('')
const iptNumber2 = ref('')
const authStatus = ref(0)
const userStore = useUserStore()
const handleShowPW = () => {
  show2.value = false
  userStore.handleShowPW()
}
// 获取用户信息

// 打开键盘
const handleShow2 = () => {
  if (inActive()) {
    return
  }
  if (type.value === 1) {
    show2.value = true
  } else {
    handleShowPW()
  }
}
const toast = useToast()
const isRotate = ref(false)
// TODO 后续修改1: 兑入兑出验证
const handleReceive = async (param) => {
  show2.value = false
  if (faFlagData.value) {
    iptNumber2.value = param
  } else {
    iptNumber1.value = param
  }
  // if (!iptNumber1.value) {
  //   iptNumber1.value = param
  //   authStatus.value = 1
  //   return
  // } else {
  //   iptNumber2.value = param
  // }
  // 确认---
  const res = await addOrder({
    auth_password: iptNumber1.value,
    password2fa: iptNumber2.value,
    vorder_id: id.value,
    number: form.number,
    price: Number(userInfo.price),
    total_price: math.multiply(form.number, userInfo.price),
  })
  iptNumber1.value = ''
  iptNumber2.value = ''
  if (res.code === 200) {
    form.number = null
    navigateByUrl('交易流程', { id: res.data.id, type: Number(!type.value) })
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
  show2.value = false
}
const inActive = () => {
  return (
      !form.number ||
      Number(form.number) < Number(userInfo.min) ||
      Number(form.number) > Number(userInfo.max)
  )
}
const balance = ref('')
// 获取余额
getAccountAPI().then((res) => {
  balance.value = res.data[0].blance
})
const handleCancel = () => {
  show2.value = false
}
onUnload(() => {
  userStore.handleCloseKB()
  userStore.handleClosePW()
})
</script>

<template>
  <view class="flow">
    <x-navigator :title="`兑${Number(type) ? '入' : '出'}${monetaryUnit}`" :show-action="true" />
    <view class="outer">
      <view class="top-info" mt-30rpx>
        <view class="item">
          <view class="normal-text" mr-10rpx>单价:</view>
          <view class="price-num">{{ formatCurrency(Number(userInfo.price)) }}</view>
          <view class="unit" mr-5rpx>CNY</view>
          <m-icon
              :src="'/static/img/icon/flash_icon.png'"
              :size="36"
              :class="isRotate ? 'rotate' : ''"
              @click="flash"
              style="position: relative; top: 5rpx"
          />
        </view>
        <view class="item" mt-23rpx>
          <view class="normal-text">限额:</view>
          <view class="num">
            ￥{{ formatCurrency(userInfo.min) }}-{{ formatCurrency(userInfo.max) }}
          </view>
        </view>
        <view class="item" mt-23rpx>
          <view class="normal-text">剩余:</view>
          <view class="num">{{ formatCurrency(userInfo.residue) }}</view>
        </view>
      </view>
      <view class="card" mt-29rpx pb-31rpx>
        <!--        修改-->
        <view class="title">按数量兑{{ Number(type) ? '入' : '出' }}</view>
        <view class="content">
          <view class="ipt-box" mt-30rpx>
            <input
                class="ipt"
                type="number"
                placeholder="请输入数量"
                v-model="form.number"
                placeholder-style="font-size: 28rpx;color: #cacaca;"
            />
            <view class="r-unit">
              <text class="main-grey" text-28rpx mr-20rpx>{{ monetaryUnit }}</text>
              <text class="main-green" @click="form.number = userInfo.max">全部</text>
            </view>
          </view>
          <view class="sub-title" style="color: #e8503a" mt-15rpx v-if="!mapStatus[type]">
            {{
              form.number > balance
                  ? '您的余额不足'
                  : '余额:' + formatCurrency(Number(balance) / 1000)
            }}
          </view>
          <view
              class="sub-title"
              v-show="Number(form.number) > userInfo.max"
              style="color: #e8503a"
              mt-15rpx
          >
            兑{{ Number(type) ? '入' : '出' }}数量已超出
          </view>
          <view class="item" style="justify-content: space-between; padding: 0" mt-65rpx>
            <view class="normal-text">数量</view>
            <view class="num">{{ form.number }} {{ monetaryUnit }}</view>
          </view>
          <view class="item" style="justify-content: space-between; padding: 0" mt-27rpx>
            <view class="normal-text">总价</view>
            <view class="num">{{ formatCurrency(form.number * userInfo.price) }} CNY</view>
          </view>
        </view>
        <view class="btn-box common-b-btn-box" mt-60rpx>
          <!--          修改 状态-->
          <view class="btn" :class="{ 'in-active': inActive() }" @click="handleShow2" w-610rpx>
            立即兑{{ Number(type) ? '入' : '出' }}
          </view>
        </view>
      </view>
      <view class="card" mt-20rpx pb-31rpx>
        <view class="title" style="text-align: left; border: none" ml-29rpx>收款信息</view>
        <view class="item">
          <view class="normal-text">卖家昵称</view>
          <view class="num">{{ infoDict[collection.user_id].nick_name }}</view>
        </view>
        <view class="item">
          <view class="normal-text" mt-39rpx>卖家收款方式</view>
          <view class="num">
            <text mr-14rpx :class="Number(collection.type) === 1 ? 'main-blue' : 'bank-color'">
              {{ Number(collection.type) === 1 ? '支付宝' : collection.bank_name }}
            </text>
            <view class="blue-line" :class="collection.type === 1 ? '' : 'bank-bg-color'"></view>
            <!--            <text :class="collection.type === 1 ? 'main-blue' : 'bank-color'" ml-14rpx>-->
            <!--              {{ collection.card_number }}-->
            <!--            </text>-->
          </view>
        </view>
      </view>
      <x-tips />
    </view>
    <x-auth ref="auth" @ipt-number="handleReceive" :auth-status="authStatus" />
    <wd-popup
        v-model="show2"
        class="modal"
        :close-on-click-modal="true"
        :custom-style="`width:620rpx;background: transparent;`"
        :z-index="99999"
    >
      <view
          class="modal-content"
          style="height: 420rpx; background-color: white; border-radius: 30rpx"
      >
        <view class="title">交易警告</view>
        <view class="info" style="text-align: center" text-26rpx>
          订单创建后无法取消，恶意订单将被永久封禁! 是否确认创建购买订单?
        </view>
        <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
          <view class="btn btn-bg-grey" @click="handleCancel">取消订单</view>
          <view class="btn" @click="handleShowPW">确认订单</view>
        </view>
      </view>
    </wd-popup>
  </view>
</template>

<style lang="scss">
@import '../../uni';
@keyframes rotate260 {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
.rotate {
  animation: rotate260 1s linear forwards; /* 替换Xs为实际的动画时长，例如1s */
}
page {
  @extend .f-r;
  background-image: url('@/static/img/bg/mine_bg.png');
  background-repeat: no-repeat;
  background-size: 100%;
}
.flow {
  @extend .common-bg;
  height: 100vh;
}
.outer {
  padding: 0 40rpx;
  .item {
    display: flex;
    align-items: flex-end;
    .normal-text {
      font-size: 24rpx;
      font-weight: 400;
      line-height: 23rpx;
      color: #9fa4a0;
    }
    .num {
      font-size: 24rpx;
      font-weight: 400;
      line-height: 22rpx;
      color: #333333;
    }
  }
}
.title {
  height: 30rpx;
  font-size: 30rpx;
  font-weight: bold;
  line-height: 26rpx;
  color: #292929;
}
.card {
  background: white;
  border-radius: 12rpx;
  .title {
    padding: 29rpx 0;
    text-align: center;
    border-bottom: 2rpx solid #f2f2f2;
  }
  .content {
    padding: 0 29rpx;
  }
  .ipt-box {
    position: relative;
    display: flex;
    align-items: center;
  }
  .ipt {
    width: 100%;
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
  .r-unit {
    position: absolute;
    right: 30rpx;
  }
  .item {
    display: flex;
    justify-content: space-between;
    padding: 0 29rpx;
    .num {
      display: flex;
      align-items: center;
      .blue-line {
        width: 6rpx;
        height: 28rpx;
        background: #02a9f1;
        border-radius: 3rpx;
      }
    }
  }
}
.modal-content {
  box-sizing: border-box;
  width: 620rpx;
  height: 756rpx;
  padding: 60rpx 40rpx 0;
  background: linear-gradient(0deg, #fffffd, #e9feee);
  border-radius: 15rpx;
  .title {
    margin-bottom: 48rpx;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 26rpx;
    color: #000000;
    text-align: center;
  }
  .inner {
    padding: 21rpx 41rpx;
    background: white;
    border-radius: 15rpx;
  }
  .m-btn-box {
    //margin: 0 auto;
    position: absolute;
    bottom: 60rpx;
    left: 0;
    display: flex;
    justify-content: center;
    width: 100%;
    background: transparent;
    .btn {
      @extend .text-center;
      width: 250rpx;
      height: 88rpx;
      margin-top: 67rpx;
      line-height: 88rpx;
      color: white;
      background: linear-gradient(90deg, #09aa8c, #00807d);
      border-radius: 44rpx;
    }
  }
}
</style>
