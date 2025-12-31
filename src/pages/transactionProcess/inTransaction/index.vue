<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '交易流程',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import XTips from '@/components/xTips.vue'
import XProcess from '@/pages/transactionProcess/inTransaction/components/xProcess.vue'
import Xstatus from '@/pages/transactionProcess/inTransaction/components/xStatus.vue'
import XFooter from '@/pages/transactionProcess/inTransaction/components/xFooter.vue'
import { getLocal, setLocal } from '@/utils'
import { appDataConfig } from '@/data/appDataConfig'
import { addOrder, orderDetail } from '@/service/exchange'
import {
  cancelComplaintAPI,
  complaintAPI,
  complaintAPI2,
  getConfigAPI,
  getInfoAPI,
  likeAPI,
  passAPI,
  payedAPI,
} from '@/service/user'
import { userById } from '@/service/common'
import { useToast } from 'wot-design-uni'
import XAuth from '@/components/xAuth.vue'
import { ref } from 'vue'
import {useConfigStore, useUserStore} from '@/store'
import {navigateByUrl, switchTab} from '@/tool/navigate'
import { monetaryUnit } from '@/config/data'
import { getBindSafe } from '@/config/logic'
import {useIngOrder} from "@/store/ingOrder";
// 刷新
const flash = () => {}
const show2 = ref(false)
let timer
let timer2
onUnload(() => {
  clearInterval(timer)
  clearInterval(timer2)
})
// 0买家 1卖家 -- 反过来
const status = ref('0')
// 结算
const final = ref(false)
// 支付/放行 状态
const type = ref(0)
// 投诉
const complaint = ref(false)
// 投诉弹框
const complaintShow = ref(false)
// 右侧按钮
const iptNumber1 = ref('')
const iptNumber2 = ref('')
const authStatus = ref(0)
const userStore = useUserStore()
const showAtu = ref(false)
const handleShowPW = () => {
  showAtu.value = true
}
setTimeout(() => {
  dataA.is_praise = 1
  dataA.can_praise = false
  console.log(dataA.is_praise)
}, 3000)
const receiveRightBtn = async () => {
  // 点击联系客服

  if (final.value) {
    // 点击点赞
    if (canPraise.value) {
      // 点赞
      const res = await likeAPI({
        merchant_id:
          myUserId === dataA.user_m_info.user_id
            ? dataA.user_c_info.merchant_id
            : dataA.user_m_info.merchant_id,
        order_id: id.value,
      })
      if (res.code === 200) {
        toast.success('点赞成功')
        canPraise.value = false
        isPraise.value = 1
        // 判断角色
      } else {
        toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
      }
    } else {
      show2.value = true
    }
    return
  }
  // 买家点击已付款
  if (!Number(status.value) && !type.value) {
    show2.value = true
  } else {
    // 卖家点击放行
    // 点击放行
    // 验证
    userStore.handleShowPW()
  }
}
// TODO 后续修改2: 放行验证
const handleReceive = async (param) => {
  if (faFlagData.value) {
    iptNumber2.value = param
  } else {
    iptNumber1.value = param
  }
  // 确认---
  if (canFinal.value) {
    const res = await cancelComplaintAPI({
      order_id: id.value,
      auth_password: iptNumber1.value,
      password2fa: iptNumber2.value,
    })
    if (res.code === 200) {
      toast.success('投诉成功')
      await callBack()
    } else {
      toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    }
  } else {
    const res = await passAPI({
      id: id.value,
      auth_password: iptNumber1.value,
      password2fa: iptNumber2.value,
    })
    if (res.code === 200) {
      toast.success('放行成功')
    } else {
      toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    }
  }
  // authStatus.value = 0
  iptNumber1.value = ''
  iptNumber2.value = ''
}

// 投诉
const complaintContent = ref('')
const toast = useToast()
const userInfo = useUserStore()
const myUserId = userInfo.userInfo.user_id
const exId = ref([])
const handleComplaint = async () => {
  let res
  if (!Number(status.value)) {
    res = await complaintAPI({ order_id: id.value, message: complaintContent.value })
  } else {
    res = await complaintAPI2({ order_id: id.value, message: complaintContent.value })
  }
  if (res.code === 200) {
    toast.success('投诉成功')
    await turnFun(callBack)
  } else toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  complaintShow.value = false
}
// 确认按钮
const handleConfirm = async () => {
  // 买家点击
  if (!Number(status.value) && !Number(type.value)) {
    await handlePay()
    await turnFun(callBack)
    show2.value = false
  } else {
    // 点击确认投诉
    if (!final.value) {
      await handleComplaint()
    } else {
      show2.value = false
    }
  }
}
// 弹框文字
const modalTxt = () => {
  if (final.value) {
    if (complaint.value) {
      return '交易警告'
    }
    return '联系客服'
  } else {
    return '交易警告'
  }
}
// 获取客服联系方式
const contactemail_information = ref('')
const modalContent = () => {
  if (final.value) {
    if (complaint.value) {
      return '是否确认收款并放行'
    }
    return '请复制您的的订单号并描述问题发送邮件到' + contactemail_information.value
  } else {
    return '请确认完成付款！ 恶意点击付款将永久封禁帐号'
  }
}
const receiveLightBtn = () => {
  if (canFinal.value) {
    userStore.handleShowPW()
  } else {
    complaintShow.value = true
  }
}
const isServer = ref(false)

const comData = appDataConfig.orderInfo
const data: OrderInfoT = reactive({ ...comData })
// 是否可投诉
const canIComplaints = ref(false)
// 已付款
const handlePay = async () => {
  const res = await payedAPI({ id: id.value })
  console.log(res, 'pay')
  if (res.code === 400) {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
}
// 对方是否为服务商

// 订单枚举信息
// 订单查询
// 倒计时
const countdownNumber: Ref<string | number> = ref(0)
const countdownText = ref('')
const countdown = (timestamp: number) => {
  function padZero(num) {
    return num < 10 ? `0${num}` : num.toString()
  }
  const targetDate = new Date(timestamp * 1000).getTime() // 将秒转换为毫秒
  const now = new Date().getTime()
  const distance = targetDate - now
  if (distance <= 0) {
    countdownText.value = '00:00'
    return
  }
  const totalSeconds = Math.floor(distance / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const remainingSeconds = totalSeconds % 60
  // countdownNumber.value = `${padZero(minutes)}:${padZero(remainingSeconds)}`
  countdownText.value = `${padZero(minutes)}:${padZero(remainingSeconds)}`
}
// eslint-disable-next-line prefer-const
timer = setInterval(() => {
  countdown(Number(countdownNumber.value))
}, 1000)
// 查询ID
const id = ref('0')
const nickName = ref('-')
let dataA = reactive({
  id: '',
  out_no: '',
  vorder_id: 0,
  currency: null,
  user_id_c: 0,
  user_id_m: 0,
  status: 9,
  status_ing: 9,
  price: '--',
  countdown: '',
  total_price: '--',
  number: 1,
  created_at: '2024-08-10T10:40:17.000000Z',
  updated_at: '2024-08-10T10:40:17.000000Z',
  deleted_at: null,
  clear_type: null,
  opposite_role: 0,
  vorder: {
    id: 0,
    user_id: 0,
    type: 0,
    currency: 1,
    status: 1,
    min: 1,
    max: 2,
    price: '2.3500',
    number: 0,
    residue: 0,
    created_at: '2024-08-10T02:40:17.000000Z',
    updated_at: '2024-08-10T10:40:17.000000Z',
    deleted_at: null,
  },
  is_praise: 0,
  can_praise: false,
  collection: {
    id: 15088,
    user_id: 3,
    type: 1,
    created_at: '2024-08-07T03:26:49.000000Z',
    updated_at: '2024-08-07T03:28:10.000000Z',
    real_name: '1111',
    bank_name: '1',
    card_number: '1',
    qr_img: '1',
    is_default: 1,
    deleted_at: null,
  },
  can_real_complaints: false,
  can_pay_cheat_complaints: false,
  connectionInfo: {
    nick_name: '',
    phone: '',
  },
  userInfo: {},
})
let otherInfo = reactive({})
const faFlagData = ref(0)
const useUser = useUserStore()
const ingOrder = useIngOrder()
onLoad(async (options) => {
  // 设置当前页面
  ingOrder.setPage(0)
  // 倒计时初始化
  countdown(Number(countdownNumber.value))
  countdownText.value = ''
  id.value = options.id

  // 获取绑定验证
  const { faFlag } = await getBindSafe(false)
  faFlagData.value = faFlag
  if (faFlagData.value) {
    authStatus.value = 1
  } else {
    authStatus.value = 0
  }

  // nickName.value = options.nick_name
  status.value = options.type
  toast.loading({
    cover: false,
    msg: '加载中...',
    loadingColor: '#00807D',
  })
  await callBack()
  const useConfig = useConfigStore()
  // eslint-disable-next-line camelcase
  contactemail_information.value = useConfig.contact_information
  isFirst.value = false
})
// 第三阶段判断
// eslint-disable-next-line prefer-const
timer2 = setInterval(async () => {
  await turnFun(callBack)
}, 10000)
const orderStatus = ref(9)
const orderStatusMap = {
  '1': 0, // 进行中
  '80': 2, // 投诉
  '101': 1, // 已完成
  '110': 5, // 取消
  '100': 6, // 成交中
}
// 轮询函数
const turnFun = async (callBack) => {
  // 倒计时异常则重新拉取
  if (countdownText.value === '00:00') {
    const res = await orderDetail({ id: id.value })
    countdownNumber.value = res.data.countdown
  }
  // 是卖家, 或是买家已支付时则轮询
  // if (type.value === 1 || Number(status.value) === 0) {
  callBack && callBack()
  // }
}
const canPraise = ref(false)
const isPraise = ref(0)
const canFinal = ref(false)
const isFirst = ref(true)
const callBack = async () => {
  const res = await orderDetail({ id: id.value })
  const otherId =
    myUserId === res.data.user_c_info.user_id
      ? res.data.user_m_info.merchant_id
      : res.data.user_c_info.merchant_id
  isServer.value = Boolean(otherId)
  toast.close()
  if (
    dataA.status_ing === res.data.status_ing &&
    orderStatus.value === orderStatusMap[res.data.status]
  ) {
    return
  }

  // 点赞
  canPraise.value = res.data.can_praise
  isPraise.value = res.data.is_praise
  // 取消投诉, 放行
  canFinal.value = res.data.can_complaint_clear
  // 买卖方数据
  exId.value.push(res.data.user_id_c)
  exId.value.push(res.data.user_id_m)
  countdownNumber.value = res.data.countdown
  dataA = res.data
  dataA.opposite_role = res.data.opposite_role
  const ids = dataA.user_id_c + ',' + dataA.user_id_m
  otherInfo = await userById({ ids })
  dataA.userInfo = otherInfo.data
  // 首次加载之后 略过此数据刷新
  dataA.connectionInfo = otherInfo.data[myUserId === exId.value[0] ? exId.value[1] : exId.value[0]]
  dataA.connectionInfo.phone =
    myUserId === exId.value[0] ? res.data.user_m_info.phone : res.data.user_c_info.phone
  // if (isFirst.value) {
  //   console.log('first')
  //   dataA.connectionInfo =
  //     otherInfo.data[myUserId === exId.value[0] ? exId.value[1] : exId.value[0]]
  //   dataA.connectionInfo.phone =
  //     myUserId === exId.value[0] ? res.data.user_m_info.phone : res.data.user_c_info.phone
  // }
  // 可投诉的类型
  if (Number(status.value) === 0) {
    complaint.value = res.data.can_real_complaints
  } else {
    complaint.value = res.data.can_pay_cheat_complaints
  }
  orderStatus.value = orderStatusMap[res.data.status]
  // 有投诉 且订单状态不是101
  if (res.data.complaint && res.data.status !== 101) {
    if (
      res.data.complaint.handle_type !== 'ClearAndOk' &&
      res.data.complaint.handle_type !== 'ClearOrder'
    ) {
      console.log('no')
      if (res.data.complaint.type === 'PayCheat') {
        orderStatus.value = 4
      } else {
        orderStatus.value = 3
      }
    }
  }

  console.log(res.data.status, '订单状态')
  // 已完成
  if (Number(res.data.status) === 101 || Number(res.data.status) === 110) {
    clearInterval(timer2)
    clearInterval(timer)
  }
  if (Number(res.data.status_ing) === 10) {
    // 卖家刷新为放行
    type.value = 1
    // eslint-disable-next-line camelcase
    complaint.value = res.data.can_pay_cheat_complaints
    // if (Number(status.value) === 1) {
    //   // 同时若为卖家则停止轮询
    //   clearInterval(timer2)
    // }
  }
  if (Number(res.data.status) !== 1) {
    // 订单已被放行
    type.value = 1
    final.value = true
  }
}

</script>

<template>
  <view class="flow" v-if="!isFirst">
    <x-navigator :title="`兑${status === '0' ? '入' : '出'}${monetaryUnit}`" :show-action="true" />
    <view class="outer" style="padding-bottom: 300rpx">
      <x-process
        :is-server="dataA.opposite_role"
        :type="type"
        :status="Number(status)"
        :is-final="final"
      />
      <xstatus
        mt-68rpx
        :is-final="final"
        :status="status"
        :type="type"
        :countdown-number="countdownNumber"
        :order-info="dataA"
        :count-down="countdownText"
        :order-status="orderStatus"
        :is-server="dataA.opposite_role"
      />
      <x-tips v-if="!Number(type)" />
    </view>
    <!--    TODO 订单完成隐藏按钮-->
    <x-footer
      v-if="(orderStatus !== 1 && orderStatus !== 6) || canPraise || isPraise === 1"
      :is-final="final"
      :is-server="dataA.opposite_role"
      :status="Number(status)"
      :is-complaint="complaint"
      :type="type"
      :order-info="dataA"
      :can-final="canFinal"
      :can-praise="canPraise"
      :is-praise="isPraise"
      :order-status="String(orderStatus)"
      @click-right="receiveRightBtn"
      @click-left="receiveLightBtn"
    />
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
        <view class="title">{{ modalTxt() }}</view>
        <view class="info" style="text-align: center">
          {{ modalContent() }}
        </view>
        <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
          <view v-if="!final" class="btn btn-bg-grey" @click="show2 = false">取消</view>
          <view class="btn" @click="handleConfirm">确认</view>
        </view>
      </view>
    </wd-popup>
    <wd-popup
      v-model="complaintShow"
      class="modal"
      :close-on-click-modal="true"
      :custom-style="`width:620rpx;background: transparent;`"
      :z-index="99999"
    >
      <view
        class="modal-content"
        style="height: 820rpx; background-color: white; border-radius: 30rpx"
      >
        <view class="title">{{ ['实名异常投诉', '未收款投诉'][status] }}</view>
        <view class="top-info" style="text-align: center" mb-29rpx>
          您正在投诉:{{ dataA.connectionInfo.nick_name }}{{ ['实名异常', '未收款'][status] }}！
          <br />
          投诉成功后 将对其进行处罚，恶意的投诉会对您进行处罚。
        </view>
        <wd-textarea
          custom-textarea-class="'pr'"
          size="small"
          placeholderClass="placeholderClass"
          v-model="complaintContent"
          style="padding-right: 0; padding-left: 45rpx"
          :maxlength="200"
          placeholder="请描述您要投诉的问题并提交给我们并控制在200字数以内"
        />
        <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
          <view v-if="!final" class="btn btn-bg-grey" @click="complaintShow = false">取消</view>
          <view class="btn" @click="handleComplaint">确认</view>
        </view>
      </view>
    </wd-popup>
    <x-auth ref="auth" @ipt-number="handleReceive" :auth-status="authStatus" />
  </view>
</template>

<style lang="scss" scoped>
@import '../../../uni';
page {
  @extend .f-r;
  height: 100vh;
}
.flow {
  background-image: url('@/static/img/bg/mine_bg.png');
  background-repeat: no-repeat;
  background-size: 100%;
}
.placeholderClass {
  font-size: 28rpx;
  line-height: 36rpx;
  color: #cacaca;
}
.pr {
  padding-right: 100rpx;
  color: red;
}
.top-info {
  padding: 0 20rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: #292929;
}
.bold-num {
  font-size: 36rpx !important;
  font-weight: bold !important;
  line-height: 26rpx;
  color: #292929;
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
