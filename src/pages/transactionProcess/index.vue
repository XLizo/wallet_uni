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
import {navigateByUrl, switchTab} from '@/tool/navigate'
import { getAccountAPI, getOrderDetailAPI, getOrderDetailExchangeAPI } from '@/service/user'
import XAuth from '@/components/xAuth.vue'
import { ref } from 'vue'
import {useConfigStore, useUserStore} from '@/store'
import { addOrder } from '@/service/exchange'
import { userById } from '@/service/common'
import { useToast } from 'wot-design-uni'
import { monetaryUnit } from '@/config/data'
import { formatCurrency } from '../../utils'
import * as math from 'mathjs'
import { getBindSafe } from '@/config/logic'
import XPickerPay from "@/pages/transactionProcess/components/xPickerPay.vue";
import {lcmDependencies} from "mathjs";
import {collection} from "@/service/pay";
import XAvatar from "@/components/xAvatar/index.vue";

// 刷新
const flash = async () => {
  isRotate.value = true
  const res = await getOrderDetailExchangeAPI({ id: id.value })
  collections.value = res.data.collections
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
const collections = ref([])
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
const cMethodData = ref({})
const canBuy = ref(false)
onLoad(async (options) => {
  // 接收数据
  if (options.number) {
    form.number = options.number
  }
  if (options.data) {
    console.log(type.value, '----------type--------')
    cMethodData.value = JSON.parse(options.data)
    type.value = options.type
    console.log(cMethodData.value)
    cMethodId.value = cMethodData.value.id
  } else {
    console.log('首次')
    type.value = Number(!mapStatus[options.type])
  }
  console.log(type.value, '++++')

  id.value = options.id
  const res = await getOrderDetailExchangeAPI({ id: id.value })
  collections.value = res.data.collections
  userInfo.user_id = res.data.user_id
  userInfo.min = res.data.min
  userInfo.max = res.data.max
  userInfo.price = res.data.price
  userInfo.residue = res.data.residue
  const _res = await userById({ ids: res.data.user_id })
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
  const balance = ref('')
  otherCType.value = [...new Set(Object.values(collections.value).map(item => item.type))]
  // 判断是否都支持
  if (otherCType.value.length === 2) {
    canBuy.value = true
  } else {
    // 判断是否支持银行卡
    if (otherCType.value[0] === 2) {
      const collection_res = await collection()
      collectionList.value = collection_res.data
      if (collectionList.value.some(item => item.type === otherCType.value[0])){
        canBuy.value = true
      } else {
        canBuy.value = false
      }
    } else {
      canBuy.value = true
    }
  }
})
const collectionList = ref([])
const otherCType = ref([])
const myCType = ref([])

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
const cMethodId = ref('')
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
    payment_method: cMethodId.value
  })
  iptNumber1.value = ''
  iptNumber2.value = ''
  if (res.code === 200) {
    form.number = null
    navigateByUrl('交易流程', { id: res.data.id, type: Number(!Number(type.value)) })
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
      Number(form.number) > Number(userInfo.max) || !cMethodId.value
  )
}
// 获取余额
const balance = ref(0)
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

const dConfigData = ref({
  id: '',
})
const showSelectPay = ref(false)
const closeP = (param) => {
  showSelectPay.value = false
  cMethodId.value = param.id
  dConfigData.value.id = param.id
}
const handleShowPay  = () => {
  if (!canBuy.value) {
    toast.info('您的支付方式中缺少银行卡，请先添加银行卡')
    return
  }
  if (Number(type.value)) {
    showSelectPay.value = true
  } else {
    navigateByUrl('我的收款方式', {id: id.value, type: type.value, number: form.number, otherCType: otherCType.value.join(',')})
  }
}
const handleToExchange = () => {
  console.log('交易')
  switchTab('交易中心')
}
const useConfig = useConfigStore()
</script>

<template>
  <view class="flow">
    <x-navigator :other-left="true" @update-data="handleToExchange" :title="`兑${Number(type) ? '入' : '出'}${monetaryUnit}`" :show-action="true" />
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
        <view class="title" style="text-align: left; border: none" ml-29rpx mt-20rpx>支付方式</view>
        <view class="ipt-box" style="padding: 0 31rpx;" @click="handleShowPay">
          <view class="ipt" style="display: flex;align-items: center;justify-content: space-between">
            <view class="p-text" v-if="!cMethodId && cMethodData || cMethodId && !cMethodData">请选择支付方式</view>
            <view v-else>
              <view v-if="cMethodId && Boolean(JSON.stringify(cMethodData) === '{}')">
                <view class="main-blue"
                      :class="
                    Number(collections[cMethodId].type) === 1 ? '' : 'main-orange'"
                >
                  {{ Number(collections[cMethodId].type) === 1 ? '支付宝': '银行卡' }}
                </view>
              </view>
              <view v-else style="display: flex;align-items: center;" >
                <view class="main-blue"
                      :class="Number(cMethodData.type) === 1 ? '' : 'main-orange'"
                      mr-15rpx
                >
                  {{ Number(cMethodData.type) === 1? '支付宝: ': '银行卡: ' }}
                </view>
                <view style="font-size: 28rpx;">{{ cMethodData.card_number }}</view>
              </view>
            </view>

            <m-icon mr-15rpx :src="'/static/img/icon/arrow-down-s.png'" style="position:relative;" :size="36" />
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
        <view class="title" style="text-align: left; border: none" ml-29rpx mb-20rpx>服务商信息</view>
        <view class="item">
          <view class="normal-text">商家昵称</view>
          <view class="num">{{ infoDict[userInfo.user_id].nick_name }}</view>
        </view>
        <view class="item">
          <view class="normal-text" mt-39rpx style="display: flex;align-items: center;color: black;">
            <m-icon mr-9rpx :src="'/static/img/icon/v-icon.png'" :size="36" style="position:relative;"/>
            <text mr-36rpx>官方认证</text>
            <view class="sep-black" pr-15rpx>
              <view class="inner"></view>
            </view>
            <view
                style="
              box-sizing: border-box;
              display: flex;
              align-items: center;
              justify-content: center;
              width: 33rpx;
              height: 33rpx;
              /*padding-top: 4rpx;*/
              margin-right: 10rpx;
              background-color: #008581;
              border-radius: 50%;
            "
            >
              <XAvatar
                  style="position: relative; border-radius: 0"
                  :size="20"
                  :url="'/static/img/icon/f-icon.png'"
              />
            </view>
            <text>已质押 {{ useConfig.merchant_apply_freeze }} FWGHT </text>
          </view>
          <view class="r"></view>
        </view>
      </view>
      <x-tips />
    </view>
    <x-auth ref="auth" @ipt-number="handleReceive" :auth-status="authStatus" />
    <wd-popup :position="'bottom'" v-model="showSelectPay" custom-style="padding: 30px 40px;border-top-left-radius: 12rpx;border-top-right-radius: 12rpx;">
      <x-picker-pay :data="collections" @close="closeP"/>
    </wd-popup>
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
.main-blue {
  font-size: 28rpx;
  &.main-orange {
    color: #FFA937!important;
  }
}
@keyframes rotate260 {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
.p-text {
  font-weight: 400;
  font-size: 28rpx;
  color: #CACACA;
  line-height: 26rpx;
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
.s-pay {
  width: 266rpx;
  height: 50rpx;
  line-height: 50rpx;
  background: #FAFAFA;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  position: relative;
  display: flex;
  flex-direction: column;
  .s-d-line {
    height: 2rpx;
    width: 100%;
    background: #FAFAFA;
    padding: 0 20rpx;
    box-sizing: border-box;
    .s-inner {
      height: 2rpx;
      background: #F2F2F2;
    }
  }
  .s-item {
    position: relative;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    background: #FAFAFA;
    &:first-child {
      z-index: 3;
      border-top-left-radius: 12rpx;
      border-top-right-radius: 12rpx;
    }
    &.border {
      border-bottom-left-radius: 12rpx;
      border-bottom-right-radius: 12rpx;
    }
    &:last-child {
      z-index: 2;
      top: -50rpx;
      border-bottom-left-radius: 12rpx;
      border-bottom-right-radius: 12rpx;
    }
    &.hidden {
      &.hidden {
        animation: hiddenP 0.3s forwards;
      }
    }
  }
  .s-title {
    padding-left: 20rpx;
    &.pay1 {
      color: #02A9F1;
    }
    &.pay2 {
      color: #FFA937!important;
    }
  }
  .s-line {
    width: 6rpx;
    height: 28rpx;
    border-radius: 3rpx;
    position: relative;
    top: 2rpx;
    margin-left: 14rpx;
    &.pay1 {
      background: #02A9F1;
    }
    &.pay2 {
      background: #FFA937;
    }
  }
  .arrow-down {
    transition: transform 0.5s ease-in-out;
    transform: rotate(-90deg);
    &.r-d {
      animation: rotate2 0.3s forwards;
    }
    &.r-t {
      animation: rotate3 0.3s forwards;
    }
  }
}
@keyframes rotate2 {
  from {
    transform: rotate(-90deg);
  }
  to {
    transform: rotate(0deg);
  }
}
@keyframes rotate3 {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(-90deg);
  }
}
@keyframes hiddenP {
  from {
    top: -50rpx;
  }
  to {
    top: 0;
  }
}
</style>
