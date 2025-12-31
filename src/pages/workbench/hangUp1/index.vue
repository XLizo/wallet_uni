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
import { topInfo } from '@/service/common'
import {collection, defaultCollection} from '@/service/pay'
import {list} from "postcss";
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
const handleSubmit = async () => {
  console.log(form)
  if (!inActive()) {
    return
  }
  if (status.value === 1) {
    if (Number(form.min) === 0) {
      toast.error('兑出最小限额不能为0')
      return
    }
    if ((Number(form.max) === 1)) {
      toast.error('兑出最大限额不能为1')
      return
    }
  }
  handleShowPW()
}
const realName = ref('')

const faFlagData = ref(0)
const topData = ref({})
const accountNumber = ref('')
const bankName = ref('')
const withDrawType = ref('')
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
  const payRes = await collection()
  const payData = payRes.data[payRes.data.findIndex((item) => item.is_default === 1)]
  accountNumber.value = payData.card_number
  bankName.value = payData.bank_name
  withDrawType.value = payData.type
  realName.value = payData.real_name
})
const balance = ref('')
// 获取余额
getAccountAPI().then((res) => {
  balance.value = res.data[0].blance
})
const mapName = {
  price: '单价',
  number: '挂单数量',
  min: '限额',
  max: '限额',
}
const formTips = (name, value) => {
  // 表单名
  // 先验证是否为空
  if (!value) {
    console.log(value, 'value')
    return mapName[name] + '不能为空'
  } else {
    if (tipsRule[name].check) {
      if (!tipsRule[name].rule(value)) {
        return mapName[name] + '输入有误'
      }
    }
  }
  return ''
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
    form.payment_methods = cPay.value
  } else {
    form.payment_methods = String(cDefault.value[0].id)
  }
  const res = await orderAddAPI({
    ...form,
    auth_password: iptNumber1.value,
    password2fa: iptNumber2.value,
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
const getList = async () => {
  const res = await collection()
  // 获取默认收款方式
  cDefault.value = res.data.filter((item) => item.is_default === 1)
  checkList.value[{1 : 0, 2: 1}[cDefault.value[0].type]].push(cDefault.value[0])
  payList.value.p1 = res.data.filter(item => item.type === 1)
  payList.value.p2 = res.data.filter(item => item.type === 2)
}
const checkList = ref([[], []])
const cPay = ref('')
const isSingle = ref(true)
const empty = ref(false)
const handleConfirm = (_param) => {
  console.log(_param[0][0].length, 'param1')
  console.log(_param[0][1].length, 'param2')
  if (_param[0][0].length === 0 && _param[0][1].length === 0) {
    console.log('没选')
    return
  }
  if (_param[0][0].length === 0 || _param[0][1].length === 0) {
    console.log('单选')
    checkList.value = _param[1]
    isSingle.value = true
  } else {
    console.log('多选')
    checkList.value = _param[1]
    isSingle.value = false
  }
  cPay.value = _param[0].join(',')
}
const handleClose = () => {
  show2.value = false
}
getList()
</script>

<template>
  <x-navigator :title="title" :show-action="true" />
  <view class="hangUp common-outer">
    <view class="tab-box">
      <view class="main-title" :class="status === 1 ? 'active' : ''" @click="status = 1">
        兑出挂单
      </view>
      <view class="main-title" :class="status === 0 ? 'active' : ''" @click="status = 0">
        兑入挂单
      </view>
    </view>
    <view class="card noTop">
      <view
        v-if="status"
        class="sub-title"
        style="justify-content: space-between; margin-bottom: 30rpx; color: grey"
      >
        <text style="color: black">您的余额:</text>
        {{ formatCurrency(Number(balance) / 1000) }}
      </view>
      <view class="sub-title">今日指导价:{{ topData.data.price }}</view>
      <view
        class="sub-title"
        mt-15rpx
        style="display: flex; justify-content: space-between; color: grey"
      >
        <text>
          今日挂单价范围:{{
            status === 1 ? topData.data.price2.sell.min : topData.data.price2.buy.min
          }}
          - {{ status === 1 ? topData.data.price2.sell.max : topData.data.price2.buy.max }}
        </text>
      </view>
      <view class="ipt-box">
        <input
          @blur="handleBlur('price')"
          @focus="handleFocus('price')"
          type="text"
          v-model="form.price"
          style="width: 90%"
        />
        <text class="unit" style="position: absolute">CNY</text>
      </view>
      <!-- 提示 -->
      <view style="box-sizing: border-box; height: 30rpx" mt-15rpx>
        <view v-if="form.price && findRule('price')">
          <view
            v-if="status === 1 && form.price"
            class="sub-title"
            style="color: #e8503a"
            mt-15rpx
            pl-15rpx
          >
            {{ Number(form.price) < Number(topData.data.price2.sell.min) ? '已小于最低单价' : '' }}
            {{ Number(form.price) > Number(topData.data.price2.sell.max) ? '已大于最高单价' : '' }}
          </view>
          <view v-if="status === 0 && form.price" class="sub-title" style="color: #e8503a" mt-15rpx>
            {{ Number(form.price) < Number(topData.data.price2.buy.min) ? '已小于最低单价' : '' }}
            {{ Number(form.price) > Number(topData.data.price2.buy.max) ? '已大于最高单价' : '' }}
          </view>
        </view>
        <view
          class="sub-title"
          v-if="!form.price && findRule('price')"
          style="color: #e8503a"
          pl-15rpx
        >
          <text>单价不能为空</text>
        </view>
      </view>
      <view class="sub-title" mt-28rpx>请输入限额</view>
      <view class="ipt-box2">
        <view class="sep">-</view>
        <view class="item-box">
          <view class="item">
            <input
              @blur="handleBlur('min')"
              @focus="handleFocus('min')"
              type="text"
              v-model="form.min"
              style="width: 100%"
            />
            <text class="unit">{{ monetaryUnit }}</text>
          </view>
          <view class="item">
            <input
              @blur="handleBlur('max')"
              @focus="handleFocus('max')"
              type="text"
              v-model="form.max"
              style="width: 100%"
            />
            <text class="unit">{{ monetaryUnit }}</text>
          </view>
        </view>
      </view>

      <view class="sub-title" style="height: 30rpx; color: #e8503a" mt-15rpx pl-15rpx>
        <view v-if="findRule('min') && findRule('max')">
          <view v-if="form.min && form.max">
            <view
              v-if="
                (Number(form.min) > Number(balance) || Number(form.max) > Number(balance) / 1000) &&
                status === 1
              "
            >
              {{
                Number(form.min) > Number(balance) / 1000 || Number(form.max) > Number(balance)
                  ? '您的余额不足'
                  : ''
              }}
            </view>
            <view v-else>
              {{ form.min > form.max && form.max ? '最低限额不能小于最大限额' : '' }}
            </view>
          </view>
          <view v-else>
            {{ !form.min ? '最小限额不能为空' : '最大限额不能为空' }}
          </view>
        </view>
      </view>
      <view class="sub-title" mt-28rpx>挂单数量</view>
      <view class="ipt-box">
        <input
          type="text"
          v-model="form.number"
          @blur="handleBlur('number')"
          @focus="handleFocus('number')"
          style="width: 100%"
        />
        <text class="unit">{{ monetaryUnit }}</text>
      </view>
      <view class="sub-title" style="height: 30rpx; color: #e8503a" mt-15rpx pl-15rpx>
        <view v-if="findRule('number')">
          <view v-if="form.number">
            <view v-if="status">
              <text v-if="Number(form.number) > Number(balance) / 1000">
                {{ Number(form.number) > Number(balance) / 1000 ? '您的余额不足' : '' }}
              </text>
              <text v-else>
                <text v-if="Number(form.number) < Number(form.min)">
                  {{ Number(form.number) < Number(form.min) ? '挂单数量不能小于最小限额' : '' }}
                </text>
                <text v-else>
                  {{ Number(form.number) < Number(form.max) ? '挂单数量不能小于最大限额' : '' }}
                </text>
              </text>
            </view>
            <text v-else>
              <text v-if="Number(form.number) < Number(form.min)">
                {{ Number(form.number) < Number(form.min) ? '挂单数量不能小于最小限额' : '' }}
              </text>
              <text v-else>
                {{ Number(form.number) < Number(form.max) ? '挂单数量不能小于最大限额' : '' }}
              </text>
            </text>
          </view>
          <view v-else>挂单数量不能为空</view>
        </view>
      </view>
      <view class="card-b">
        <view class="sub-title main-grey">总价</view>
        <view class="r">
          <view class="b-num">{{ formatCurrency(form.price * form.number) }}</view>
          <view class="unit" style="position: relative; top: 6rpx; right: 0; color: black">
            CNY
          </view>
        </view>
      </view>
    </view>
    <view class="card" mt-20rpx v-if="status">
      <view class="main-title" mb-53rpx>收款信息</view>
      <view class="item">
        <view class="l">
          <view class="sub-title main-grey">收款姓名:</view>
          <view class="sub-title">{{ realName }}</view>
        </view>
      </view>
      <view class="item" mt-39rpx>
        <view class="l">
          <view class="sub-title main-grey">卖家收款方式:</view>
          <view>
            <view class="sub-title2" @click="show2 = true">
              <view v-if="isSingle">
                <view v-if="!empty">
                  <view>
                    <view class="sub-box br1" v-if="checkList[0].length !== 0"
                          style="padding-left: 10rpx;border-radius: 12rpx;
">
                      <view class="name main-blue">支付宝</view>
                      <view class="line-blue">
                        <view class="inner"></view>
                      </view>
                      <view class="sub-title main-blue" style="position: relative" ml-10rpx>
                        {{ checkList[0][0].card_number }}
                      </view>
                    </view>
                    <view class="sub-box br2" v-else style="display: flex;align-items: center;">
                      <view class="name" style="color: #ffa937;border-radius: 12rpx;">{{ checkList[1][0].bank_name }}</view>
                      <view class="line-blue">
                        <view class="inner" style="background-color: #ffa937"></view>
                      </view>
                      <view class="sub-title" style="position: relative; right: 0; color: #ffa937" ml-10rpx>
                        {{ checkList[1][0].card_number }}
                      </view>
                    </view>
                  </view>
                </view>
                <view v-else>
                  <view class="sub-box br2" style="display: flex;align-items: center;">
                    <view class="line-blue">
                      <view class="inner" style="background-color: #f8f8f8"></view>
                    </view>
                  </view>
                </view>
              </view>
              <view v-else>
                <view class="sub-box br1" style="padding-left: 10rpx;">
                  <view class="name main-blue">支付宝</view>
                  <view class="line-blue">
                    <view class="inner"></view>
                  </view>
                  <view class="sub-title main-blue" style="position: relative" ml-10rpx>
                    {{ checkList[0][0].card_number }}
                  </view>
                </view>
                <view class="line"><view class="inner"></view></view>
                <view class="sub-box br2" style="padding-left: 10rpx;">
                  <view class="name" style="color: #ffa937;font-size: 26rpx;">{{ checkList[1][0].bank_name }}</view>
                  <view class="line-blue" v-if="checkList[1][0].card_number">
                    <view class="inner" style="background-color: #ffa937"></view>
                  </view>
                  <view class="sub-title" style="position: relative; right: 0; color: #ffa937" ml-10rpx>
                    {{ checkList[1][0].card_number }}
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <x-auth ref="auth" @ipt-number="handleReceive" :auth-status="authStatus" />
    <x-tips />
  </view>
  <!--  弹窗-->
  <view class="footer common-b-btn-box">
    <view class="btn" :class="{ 'in-active': !inActive() }" @click="handleSubmit">立即上架</view>
  </view>
  <wd-popup
      v-model="show2"
      :close-on-click-modal="true"
      :custom-style="`width:620rpx;height: 1250rpx;background: linear-gradient(0deg, #fffffd, #e9feee);border-radius: 15rpx;`"
      :z-index="99999"
  >
    <view class="content" style="height: 1250rpx; background-color: white; border-radius: 30rpx">
      <view class="title">收款方式</view>
      <view class="info" style="text-align: center">请选择您的收款方式</view>
      <view class="select-box" mt-28rpx>
        <view class="tab-box">
          <view class="main-title" :class="payStatus === 1 ? 'active' : ''" @click="payStatus = 1">
            支付宝
          </view>
          <view class="main-title" :class="payStatus === 0 ? 'active' : ''" @click="payStatus = 0">
            银行卡
          </view>
        </view>
      </view>
        <x-select-pay
            :list1="payList.p1"
            :list2="payList.p2"
            :type="Number(!payStatus)"
            @s-change="handleConfirm"
            :is-single="false"
            @handle-close="handleClose"
        />

    </view>
  </wd-popup>

</template>

<style scoped lang="scss">
@import '../../../uni';
page {
  background: #f8fafd;
  @extend .f-r;
  //padding-bottom: 184rpx;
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
  @extend .common-inner;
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
    min-width: 296rpx;
    height: 50rpx;
    /* padding: 0 20rpx; */
    line-height: 50rpx;
    vertical-align: center;
    background: #fafafa;
    border-radius: 12rpx;
    padding: 0 5rpx;
    font-size: 26rpx;
    &.br1 {
      //border-top-left-radius: 12rpx;
      //border-top-right-radius: 12rpx;
    }
    &.br2 {
      //border-bottom-right-radius: 12rpx;
      //border-bottom-left-radius: 12rpx;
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
</style>
