<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '挂单',
  },
}
</route>
<script setup lang="ts">
// 兑入兑出状态
import XNavigator from '@/components/xNavigator.vue'
import XTips from '@/components/xTips.vue'
import MIcon from '@/components/mIcon.vue'
import { formatCurrency, getLocal } from '@/utils'
import {
  getAccountAPI,
  getConfigAPI,
  getInfoAPI,
  getOrderListAPI,
  orderAddAPI,
} from '@/service/user'
import { useToast } from 'wot-design-uni'
import XAuth from '@/components/xAuth.vue'
import { useUserStore } from '@/store'
import { ref } from 'vue'
import { back } from '@/tool/navigate'
import { monetaryUnit } from '@/config/data'
import { getBindSafe } from '@/config/logic'
import {config, topInfo} from '@/service/common'
import { collection } from '@/service/pay'
import XForm from "@/components/xForm.vue";
import XTopInfo from "@/pages/workbench/components/xTopInfo.vue";
import {useFormStore} from "@/store/form";
import XSelectPay from "@/pages/workbench/components/xSelectPay.vue";

const status = ref(1)
const title = ref('')
const form = reactive({
  min: '',
  max: '',
  price: '',
  number: '',
  type: 0,
})
title.value = status.value === 0 ? '兑入' + monetaryUnit : '兑出' + monetaryUnit
const inActive = () => {
  return form.min && form.max && form.max && form.price && form.number
}
const toast = useToast()
const userStore = useUserStore()
const iptNumber1 = ref('')
const iptNumber2 = ref('')
const authStatus = ref(0)
const rForm = ref({})
const handleSubmit = async (param) => {
  console.log('submit')
  rForm.value = param
  console.log(param, '====')
  handleShowPW()
}
const realName = ref('')

const faFlagData = ref(0)
const topData = ref({})
const accountNumber = ref('')
const bankName = ref('')
const withDrawType = ref('')
const useForm = useFormStore()
onLoad(async () => {
  const bindLevel = []
  // 获取绑定验证
  const { faFlag } = await getBindSafe(false)
  faFlagData.value = faFlag
  if (faFlagData.value) {
    authStatus.value = 1
  } else {
    authStatus.value = 0
  }
  topData.value = await topInfo()
  // 获取余额
  const account = await getAccountAPI()
  balance.value = account.data[0].blance
  dConfig.balance = account.data[0].blance
  dConfig.max_limit = [Number(topData.value.data.price2.sell.max), Number(topData.value.data.price2.buy.max)]
  dConfig.min_limit = [Number(topData.value.data.price2.sell.min), Number(topData.value.data.price2.buy.min)]
  const configRes = await config()
  dConfig.min_num_limit = [Number(configRes.data.vorder_sell_min), Number(configRes.data.vorder_buy_min)]
  dConfig.max_num_limit = [Number(configRes.data.vorder_sell_max), Number(configRes.data.vorder_buy_max)]
  useForm.getIdentity(toRaw(dConfig))
  const payRes = await collection()
  const payData = payRes.data[payRes.data.findIndex((item) => item.is_default === 1)]
  accountNumber.value = payData.card_number
  bankName.value = payData.bank_name
  withDrawType.value = payData.type
  realName.value = payData.real_name
  console.log(dConfig)
})
const balance = ref('')
const dConfig = reactive({
  balance: null,
  max_limit: null,
  min_limit: null,
  max_num_limit: null,
  min_num_limit: null,
  isCheckPay: null
})

const mapName = {
  price: '单价',
  number: '挂单数量',
  min: '限额',
  max: '限额',
}

const currentRule = ref([])
const handleBlur = (name) => {
  currentRule.value.push(name)
  console.log(form[name])
}
const handleFocus = (name) => {
  if (currentRule.value.indexOf(name) !== -1) {
    currentRule.value.splice(currentRule.value.indexOf(name), 1)
  }
  console.log(currentRule.value)
}
const findRule = (name) => {
  const arr = [...currentRule.value]
  return arr.indexOf(name) !== -1
}
const tipsRule = {
  price: {
    check: true,
    message: '',
    rule: '',
  },
  number: {
    check: true,
    message: '',
    rule: '',
  },
  min: {
    check: true,
    message: '',
    rule: '',
  },
  max: {
    check: true,
    message: '',
    rule: '',
  },
}
function floorToTwoDecimals(num) {
  console.log(typeof num)
  return Number(String(Number(num).toFixed(3)).slice(0,-1))
}
// TODO 后续修改3: 挂单验证
const handleReceive = async (param) => {
  // if (!iptNumber1.value) {
  //   iptNumber1.value = param
  //   handleShowPW()
  //   authStatus.value = 1
  //   return
  // } else {
  //   iptNumber2.value = param
  // }
  if (faFlagData.value) {
    iptNumber2.value = param
  } else {
    iptNumber1.value = param
  }
  form.type = {
    1: 1,
    0: 2,
  }[status.value]
  if (cPay.value) {
    rForm.value.payment_methods = cPay.value
  } else {
    rForm.value.payment_methods = String(cDefault.value[0].id)
  }
  rForm.value.price = String(floorToTwoDecimals(toRaw(rForm.value.price)))
  console.log(form.price)
  console.log(floorToTwoDecimals(form.price))
  const res = await orderAddAPI({
    ...form,
    ...rForm.value,
    auth_password: iptNumber1.value,
    password2fa: iptNumber2.value,
    payment_methods: cIds.value.join(',')
  })
  if (res.code === 200) {
    toast.success('挂单成功')
    form.min = ''
    form.max = ''
    form.price = ''
    form.number = ''
    back()
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
  iptNumber1.value = ''
  iptNumber2.value = ''
}
// tab切换
const handleToggle = (_, index) => {
  status.value = index
  // 清除数据
  form.price = ''
  form.min = ''
  form.max = ''
  form.number = ''
}
const handleShowPW = () => {
  userStore.handleShowPW()
}
const price = ref(0)
const number = ref(0)
const handleRInput = (param) => {
  const {label, value} = param
  if (label === '单价') {
    price.value = Number(value)
  } else if(label === '挂单数量') {
    number.value = Number(value)
  }
}
const handleTab = (_, index) => {
  useForm.changeStatus(index)
  status.value = index
}

// 收款方式弹框
const show2 = ref(false)
const payStatus = ref(1)
// 付款方式列表
const payList = ref({
  p1: [],
  p2: [],
})
const cDefault = ref({})
// 获取列表
const payIdList = ref({})
const getList = async () => {
  const res = await collection()
  // 获取默认收款方式
  cDefault.value = res.data.filter((item) => item.is_default === 1)
  // checkList.value[{1 : 0, 2: 1}[cDefault.value[0].type]].push(cDefault.value[0])
  res.data.forEach(i => {
    payIdList.value[i.id] = i
  })
  console.log(payIdList, 'list')
  payList.value.p1 = res.data.filter(item => item.type === 1)
  payList.value.p2 = res.data.filter(item => item.type === 2)
}
const checkList = ref([[], []])
const cPay = ref('')
const isSingle = ref(true)
const empty = ref(true)
const _empty = ref(true)
const _isSingle = ref(true)
const cIds_confirm = ref([0, 0])
const handleConfirm = (_param) => {
  cIds.value[_param[1]] = _param[0][0]
  console.log(cIds.value)
  if (!cIds.value[0] && !cIds.value[1]) {
    empty.value = true
    console.log('没选')
    return
  }
  if (cIds.value[0] && !cIds.value[1] || cIds.value[1] && !cIds.value[0]) {
    empty.value = false
    console.log('单选')
    // checkList.value = cIds.value
    isSingle.value = true
  } else {
    empty.value = false
    console.log('多选')
    // checkList.value = _param[1]
    isSingle.value = false
  }
  // cPay.value = _param[0].join(',')
}
const handleClose = () => {
  show2.value = false
}
// 支付方法展开
const show3 = ref(false)
const cShow = ref('')
const cIds = ref([0, 0])
const handleChange = (param) => {
  cShow.value = param.value
}
//
const getToast = (param) => {
  toast.info(param)
}
// 确认选择
const handleSelected = () => {
  if (empty.value) {
    show2.value = false
  } else {
    checkList.value = [[cIds.value[0]], [cIds.value[1]]]
    show2.value = false
    console.log(checkList.value, 'check')
    cIds_confirm.value = cIds.value
    if (checkList.value[0] || checkList.value[1]) {
      dConfig.isCheckPay = true
    } else {
      dConfig.isCheckPay = false
    }
  }
  _isSingle.value = isSingle.value
  _empty.value = empty.value
}
const isCancel = ref(false)
const handleCancel = () => {
  show2.value = false
  // empty.value = true
  // isCancel.value = true
  // isSingle.value = true
  // cIds.value = [0, 0]
}
const showTips = ref(false)
const tipsContent = ref('')
const handleShowTips = (param) => {
  showTips.value = true
  tipsContent.value = param
}
getList()
</script>

<template>
  <x-navigator :title="status === 0 ? '兑入' + monetaryUnit : '兑出' + monetaryUnit" :show-action="true" />
  <view class="hangUp common-outer">
    <view class="tab-box">
      <view class="main-title" :class="status === 1 ? 'active' : ''" @click="handleTab($event, 1)">
        兑出挂单
      </view>
      <view class="main-title" :class="status === 0 ? 'active' : ''" @click="handleTab($event, 0)">
        兑入挂单
      </view>
    </view>
    <view class="card noTop" style="background: #f5f7fa">
      <view style="padding: 30rpx;background: white">
      <x-top-info
          :status="status"
          :balance="formatCurrency(Number(balance) / 1000)"
          :min="status === 1 ? formatCurrency(Number(topData.data.price2.sell.min)) : formatCurrency(Number(topData.data.price2.buy.min))"
          :max="status === 1 ? formatCurrency(Number(topData.data.price2.sell.max)) : formatCurrency(Number(topData.data.price2.buy.max))"
          :price="formatCurrency(Number(topData.data.price))"
      />
      </view>
      <x-form
        :c-form="'hangUp'"
        :btn-text="'立即上架'"
        :d-config="dConfig"
        @submit="handleSubmit"
        @show-tips="handleShowTips"
        :re-bottom="true"
        :is-padding="true"
        style="background: white;"
        @input-v="handleRInput"
        @toast="getToast"
      >
        <template #inner>
          <view style="background: #f8fafd;">
            <view class="card-b" style="
            border-bottom-left-radius: 12rpx;
            border-bottom-right-radius: 12rpx;
            background: white;
            padding: 30rpx 30rpx;
">
              <view class="sub-title main-grey">总价</view>
              <view class="r">
                <view class="b-num">{{ formatCurrency(price * number) }}</view>
                <view class="unit" style="position: relative; line-height: 18rpx; right: 0; color: black">
                  CNY
                </view>
              </view>
            </view>
          </view>
<!--          收款信息-->
          <view style="background: #f8fafd;padding-top: 20rpx;width: 100%;">
            <view class="card" mt-20rpx style="padding-left: 30rpx;padding-right: 30rpx;padding-top: 30rpx;padding-bottom: 20rpx;">
              <view class="main-title" mb-53rpx>{{ status === 1 ? '收' : '付' }}款信息</view>
              <view class="item">
                <view class="l">
                  <view class="sub-title main-grey">{{ status === 1 ? '收' : '付' }}款姓名:</view>
                  <view v-if="_isSingle">

<!--                    <view class="sub-title" >{{ realName }}</view>-->
                    <view class="sub-title" v-if="checkList[1].length || checkList[0].length">
                      <view v-if="checkList[1][0]">{{ payIdList[checkList[1][0]].real_name }}</view>
                      <view v-else>{{ payIdList[checkList[0][0]].real_name }}</view>
                    </view>
<!--                    <view class="sub-title" v-else>{{ realName }}</view>-->
                  </view>
                  <view v-else>
                    <view class="sub-title">{{ payIdList[checkList[0][0]].real_name  + ' | ' + payIdList[checkList[1][0]].real_name  }}</view>
                  </view>
                </view>
              </view>
              <view class="item" mt-39rpx>
                <view class="l">
                  <view class="sub-title main-grey">{{  status === 1 ? '卖' : '买' }}家{{  status === 1 ? '收' : '付' }}款方式:</view>
                  <view>
                    <view class="sub-title2" @click="show2 = true;isCancel = false">
                      <view v-if="_isSingle">
                        <view v-if="!_empty">
                          <view>
                            <view class="sub-box br1" v-if="checkList[0][0]"
                                  style="padding-left: 10rpx;border-radius: 12rpx;
">
                              <view class="name main-blue" style="font-size: 24rpx">支付宝</view>
                              <view class="line-blue">
                                <view class="inner"></view>
                              </view>
<!--                              <view class="sub-title main-blue" style="position: relative" ml-10rpx>-->
<!--                                {{ checkList[0][0].card_number }}-->
<!--                              </view>-->
                            </view>
                            <view class="sub-box br2" v-else style="display: flex;align-items: center;">
<!--                              <view class="name" style="color: #ffa937;border-radius: 12rpx;">{{ checkList[1][0].bank_name }}</view>-->
                              <view class="name" style="color: #ffa937;border-radius: 12rpx;font-size: 24rpx;">银行卡</view>
                              <view class="line-blue">
                                <view class="inner" style="background-color: #ffa937"></view>
                              </view>
<!--                              <view class="sub-title" style="position: relative; right: 0; color: #ffa937" ml-10rpx>-->
<!--                                {{ checkList[1][0].card_number }}-->
<!--                              </view>-->
                            </view>
                          </view>
                        </view>
                        <view v-else>
                          <view class="sub-box br2" style="display: flex;align-items: center;">
<!--                            <view class="line-blue">-->
<!--                              <view class="inner" style="background-color: #f8f8f8"></view>-->
<!--                            </view>-->
                            <view class="sub-title" style="width: 100%;text-align: center;color: #d3d4d3">请选择{{  status === 1 ? '收' : '付' }}款方式</view>
                          </view>
                        </view>
                      </view>
                      <view v-else>
                        <view class="sub-box br1" style="padding-left: 10rpx;">
                          <view class="name main-blue" style="font-size: 24rpx;">支付宝</view>
                          <view class="line-blue">
                            <view class="inner"></view>
                          </view>
<!--                          <view class="sub-title main-blue" style="position: relative" ml-10rpx>-->
<!--                            {{ checkList[0][0].card_number }}-->
<!--                          </view>-->
                        </view>
                        <view class="line"><view class="inner"></view></view>
                        <view class="sub-box br2" style="padding-left: 10rpx;">
<!--                          <view class="name" style="color: #ffa937;font-size: 26rpx;">{{ checkList[1][0].bank_name }}</view>-->
                          <view class="name" style="color: #ffa937;font-size: 24rpx;">银行卡</view>
                          <view class="line-blue">
                            <view class="inner" style="background-color: #ffa937"></view>
                          </view>
<!--                          <view class="sub-title" style="position: relative; right: 0; color: #ffa937" ml-10rpx>-->
<!--                            {{ checkList[1][0].card_number }}-->
<!--                          </view>-->
                        </view>
                      </view>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
          <view style="background: #f8fafd;padding-top: 20rpx;">
            <x-tips style="background: white;border-radius: 12rpx;"/>
          </view>
        </template>
      </x-form>
    </view>

    <x-auth ref="auth" @ipt-number="handleReceive" :auth-status="authStatus" />

  </view>
  <view class="footer common-b-btn-box">
<!--    <view class="btn" :class="{ 'in-active': !inActive() }" @click="handleSubmit">立即上架</view>-->
  </view>
  <wd-popup
      v-model="showTips"
      :close-on-click-modal="true"
      :custom-style="`width:620rpx;height: 440rpx;background: linear-gradient(0deg, #fffffd, #e9feee);border-radius: 15rpx;`"
      :z-index="99999"
  >
    <view class="content" style="height: 440rpx; background-color: white; border-radius: 30rpx">
      <view style="text-align: center;font-weight: bold;font-size: 32rpx;">挂单提示</view>
      <view style="text-align: center;margin-top: 55rpx">{{ tipsContent }}</view>
      <view class="m-btn-box" style="display: flex; justify-content: space-evenly;padding: 0 40rpx;box-sizing: border-box">
        <view class="btn" @click="showTips = false" style="width: 100%">确定</view>
      </view>
    </view>
  </wd-popup>
  <wd-popup
      v-model="show2"
      :close-on-click-modal="true"
      :custom-style="`width:620rpx;height: 1250rpx;background: linear-gradient(0deg, #fffffd, #e9feee);border-radius: 15rpx;`"
      :z-index="99999"
  >
    <view class="content" style="height: 1250rpx; background-color: white; border-radius: 30rpx">
      <view class="title">{{ status === 1 ? '收' : '付' }}款方式</view>
      <view class="info" style="text-align: center">
        请选择您的{{ status === 1 ? '收' : '付' }}款方式
        <br>
        可绑定1个支付宝、1个银行卡
      </view>
      <scroll-view  mt-35rpx class="container" :scroll-y="true" style="max-height: 750rpx;">
        <wd-collapse v-model="show3" accordion :custom-class="'cc'" @change="handleChange">
          <wd-collapse-item v-for="(item, index) in [{
          name: 'item1',
          type: 1,
          list: payList.p1
        },
        {
          name: 'item2',
          type: 2,
          list: payList.p2
        }]" :name="item.name" :custom-class="'cc p0'">
            <template #title>
              <view class="s-select-box" :class="'c' + (index + 1)">
                <view class="select-item" style="display: flex;justify-content: space-between;width: 100%">
                  <view style="display: flex;align-items: center;">
                    <m-icon style="position:relative;display: flex;align-items: center;" :src="`/static/img/icon/${Number(item.type) === 1 ? 'ali' : 'bank'}_pay_icon.png`" :size="36" />
                    <view class="line-blue" :class="{ 'main-orange' : Number(item.type) === 2}"></view>
                    <view :style="{
                    visibility: item.list.filter(i => i.id === cIds[item.type -1])[0] ? 'hidden' : 'visible'
                  }" class="main-blue" :class="{ 'main-orange' : Number(item.type) === 2}">{{ Number(item.type) === 1 ? '支付宝' : '银行卡' }}</view>
                    <view style="position:absolute;" class="card-number" v-if="cIds[item.type -1]">{{ item.list.filter(i => i.id === cIds[item.type -1])[0].card_number }}</view>
                  </view>
                  <view>
                    <m-icon class="show-a" :class="cShow === item.name ? 'active' : 'inactive'" :src="'/static/img/icon/arrow-down-s.png'" :size="35" />
                  </view>
                </view>
              </view>
            </template>
            <x-select-pay
                :status="status"
                :list="item.list"
                :type="[item.type - 1]"
                @s-change="handleConfirm"
                :cancel="isCancel"
            />
          </wd-collapse-item>
        </wd-collapse>
      </scroll-view>
      <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
        <view class="btn btn-bg-grey" @click="handleCancel">取消</view>
        <view class="btn" @click="handleSelected">确定</view>
      </view>
    </view>
  </wd-popup>
</template>

<style scoped lang="scss">
@import '../../../uni';

:deep(.p0 .wd-collapse-item__body) {
  padding: 0!important;
}
page {
  background: #f8fafd;
  @extend .f-r;
  //padding-bottom: 184rpx;
}
.p0 {

}
.card-number {
  left: 80rpx;
  font-size: 28rpx;
  color: #292929;
  vertical-align: center;
  line-height: 20rpx;
}
.show-a {
  right: -322rpx;
  top: -2rpx;
  transition: transform 0.3s ease-in-out;
  transform: rotate(0deg);
  &.active {
    transform: rotate(90deg);
  }
  &.inactive {
    transform: rotate(0deg);
  }
}
.cc {
  border-radius: 12rpx;
  padding: 0;
  &::after {
    background: transparent;
  }
}
.hangUp {
  padding-bottom: 200rpx;
}
.tab-box {
  display: flex;
  justify-content: space-evenly;
  padding-top: 29rpx;
  padding-bottom: 30rpx;
  background: white;
  border-bottom: 2rpx solid #f2f2f2;
  border-top-left-radius: 12rpx;
  border-top-right-radius: 12rpx;
}
.main-title {
  position: relative;
  font-size: 30rpx;
  font-weight: bold;
  line-height: 30rpx;
  color: #292929;
  &.active {
    @extend .green-b-line;
    &::before {
      bottom: -30rpx;
    }
  }
}
.sub-title {
  font-family: PingFang SC;
  font-size: 26rpx;
  font-weight: 400;
  line-height: 25rpx;
  color: #292929;
}
.card {
  background: #ffffff;
  border-radius: 12rpx;
  &.noTop {
    border-bottom-right-radius: 12rpx;
    border-bottom-left-radius: 12rpx;
  }
  //@extend .common-inner;
  .card-b {
    display: flex;
    justify-content: space-between;
    margin-top: 42rpx;
  }
  .r {
    display: flex;
    align-items: flex-end;
    .b-num {
      font-size: 44rpx;
      font-weight: bold;
      line-height: 26rpx;
      color: #00807d;
    }
  }
  .item {
    .l,
    .r {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  }
  .sub-title2 {
    display: flex;
    flex-direction: column;
    align-items: center;
    .line {
      box-sizing: border-box;
      width: 100%;
      padding: 0 20rpx;
      background: #fafafa;
      .inner {
        border-bottom: 2px solid #f2f2f2;
      }
    }
    .arrow-down {
      position: absolute;
      right: 20rpx;
    }
  }
  .sub-box {
    position: relative;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    //min-width: 246rpx;
    min-width: 246rpx;
    height: 50rpx;
    padding: 0 20rpx;
    line-height: 50rpx;
    vertical-align: center;
    background: #fafafa;
    &.br1 {
      border-top-left-radius: 12rpx;
      border-top-right-radius: 12rpx;
    }
    &.br2 {
      border-bottom-right-radius: 12rpx;
      border-bottom-left-radius: 12rpx;
    }
  }
  .line-blue {
    display: flex;
    align-items: center;
    height: 100%;
    margin-left: 14rpx;
    .inner {
      width: 6rpx;
      height: 28rpx;
      background: #02a9f1;
      border-radius: 3rpx;
    }
  }
}
.ipt-box {
  position: relative;
  display: flex;
  align-items: center;
  height: 104rpx;
  padding: 0 29rpx;
  margin-top: 21rpx;
  font-size: 36rpx;
  font-weight: 400;
  line-height: 104rpx;
  color: #292929;
  vertical-align: center;
  background: #fafafa;
  border-radius: 12rpx;
}
.unit {
  position: absolute;
  right: 29rpx;
  font-size: 28rpx;
  font-weight: 400;
  line-height: 26rpx;
  color: #9fa4a0;
  vertical-align: center;
}
.ipt-box2 {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  margin-top: 21rpx;
  font-size: 36rpx;
  font-weight: 400;
  color: #292929;
  border-radius: 12rpx;
  .sep {
    position: absolute;
    font-size: 26rpx;
    line-height: 26rpx;
    color: #292929;
    @extend .box-l-center;
  }
  .item-box {
    display: flex;
    justify-content: space-between;
    width: 100%;
    .item {
      position: relative;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      width: 290rpx;
      height: 104rpx;
      padding: 0 29rpx;
      vertical-align: center;
      background: #fafafa;
      border-radius: 12rpx;
      .text {
        line-height: 104rpx;
        vertical-align: center;
      }
    }
  }
}
.footer {
  position: absolute;
  width: 100%;
  height: 110rpx;
  padding-top: 24rpx;
  background: #ffffff;
}
.content {
  box-sizing: border-box;
  width: 620rpx;
  padding: 60rpx 40rpx 0;
  background: linear-gradient(0deg, #fffffd, #e9feee);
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

  .select-box {
    display: flex;
    flex-direction: column;
    justify-content: center;

    .select-item {
      box-sizing: border-box;
      display: flex;
      justify-content: space-between;
      padding: 30rpx 28rpx;
      background: white;
      //height: 108rpx;
      //width: 100%;
      border: 2px solid white;
      &.active {
        border: 2px solid #09aa8c;
        border-radius: 12rpx;
      }
    }
    .l {
      display: flex;
      align-items: center;
      .main-blue {
        line-height: 28rpx;
        vertical-align: center;
      }
    }
    .l-icon {
      position: relative;
      display: flex;
      align-items: center;
    }
  }
}

.s-select-box {
  border: none;
  .select-item {
    position: relative;
    //background: #FAFAFA;
    border-radius: 12rpx;
    //border: 2px solid #09AA8C;
    //padding: 32rpx 30rpx;
    display: flex;
    align-items: center;
    &.inActive {
      border: 2px solid white!important;
    }
    &:first-child {
      //margin-bottom: 30rpx;
    }
    &:last-child {
      //margin-bottom: 83rpx;
    }
  }
  .line-blue {
    width: 4rpx;
    height: 26rpx;
    background: #02A9F1;
    border-radius: 2rpx;
    margin-left: 22rpx;
    margin-right: 20rpx;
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
  //position: absolute;
  right: 30rpx;
}
.s-active {
  //position: absolute;
  right: 30rpx;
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

</style>

