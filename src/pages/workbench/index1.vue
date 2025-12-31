<route lang="json5" type="page">
  {
    layout: 'page',
    style: {
      navigationStyle: 'custom',
      navigationBarTitleText: '工作台',
    },
  }
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import { ref } from 'vue'
import {
  getBindInfoAPI,
  getInfoAPI,
  getOrderListAPI, getOutAPI,
  searchAPI,
  searchUserAPI,
  transferAPI,
} from '@/service/user'
import IsEmpty from '@/components/isEmpty.vue'
import { useToast } from 'wot-design-uni'
import XAvatar from '@/components/xAvatar/index.vue'
import { navigateByUrl } from '@/tool/navigate'
import {copyToClipboard, formatCurrency, getLocal, setLocal} from '@/utils'
import { appStatus, down } from '@/service/exchange'
import XAuth from '@/components/xAuth.vue'
import {useConfigStore, useUserStore} from '@/store'
import {getFreezeInfo, topInfo} from '@/service/common'
import { getBindSafe } from '@/config/logic'
import { collection } from '@/service/pay'
const show = ref(false)
const useConfig = useConfigStore()
// 弹窗提醒
const show2 = ref(false)
const show3 = ref(false)
// 工作台状态
// 是否是服务商
const isApply = ref(true)
const isEmpty = ref(false)
const onLoading = ref(true)
const bindFlag = ref(false)
const safeFlag = ref(false)
// 申请状态 0:申请中 1: 通过 2:拒绝
const status = ref('')
const isServer = ref(false)
// 收款方式
const cType = ref(0)
// 是否进行中
const isProcessing = ref(0)
// 是否被拒绝
const reject = ref(0)
// 冻结过期时间
const exp_time = ref(null)
const noPay = ref(false)
// 拒绝信息
const reject_desc = ref(false)
onShow(async () => {
  const res = await getInfoAPI()
  // 退出服务商信息
  const info = await getOutAPI()

  const __res = await getFreezeInfo()
  // 判断角色
  if (res.data.merchant) {
    if (res.data.merchant.status) {
      isServer.value = true
    } else {
      isServer.value = false
    }
    if (info.data) {
        if (info.data.status === 1) {
          pageStatus.value = '5'
      }
    }
  } else {
    isServer.value = false
  }
  if (isServer.value) {
    isApply.value = false
    // const __res = await getFreezeInfo()
    if (!__res.data) {
      noPay.value = true
    }
    if (__res.data) {
      exp_time.value = __res.data.exp_time
    }
    await getData()
    if (isServer.value) {
      // 服务商
      pageStatus.value = '6'
    }
    if (info.data) {
      if (info.data.status !== 50 && info.data.status !== 100 ) {
        pageStatus.value = '5'
      }
    }
    console.log('不是')

  } else {
    const _res = await appStatus()
    if (_res.data) {
      // 申请中 :0
      status.value = _res.data.status
      reject_desc.value = _res.data.reject_desc
    } else {
      status.value = 1
    }
    // 冻结信息
    console.log(__res, '信息')
    isProcessing.value = status.value === 0
    reject.value = status.value
    if (__res.data) {
      console.log(__res.data.exp_time, 'ex')
      exp_time.value = __res.data.exp_time
      // 已质押
      pageStatus.value = '1'
      if ((!isProcessing.value && Number(reject.value) !== 2) || Number(reject.value) === 9) {
        // 申请
        pageStatus.value = '2'
      }
      if (isProcessing.value && Number(reject.value) !== 9) {
        // 审核中
        pageStatus.value = '3'
      }
      if (reject.value === 2) {
        // 拒绝申请
        pageStatus.value = '4'
      }
    } else {
      // 未质押
      pageStatus.value = '0'
      noPay.value = true
    }
  }
  // 绑定信息
  const flagObj = await getBindSafe()
  bindFlag.value = flagObj.bindFlag
  safeFlag.value = flagObj.safeFlag

  const _res = await collection()
  cType.value = _res.data.filter((item) => item.is_default === 1).type
  onLoading.value = false
})
const list = ref([])
// 挂单列表
const getData = async (isMore: boolean = false) => {
  const res = await getOrderListAPI()
  next.value = res.data.has_more
  if (!next.value) {
    state.value = 'finished'
  }
  if (isMore) {
    list.value = [...list.value, ...res.data.list]
  } else {
    list.value = res.data.list
  }
}
// TODO 绑定信息判断

const toast = useToast()
// 下架
const upId = ref('')
const handleDown = async () => {
  show2.value = false
  // 取消下架验证
  const res = await down({ id: upId.value, password2fa: iptNumber.value })
  if (res.code === 200) {
    toast.success('下架成功')
    await getData()
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    await getData()
  }
}
const handleReceive = async (param) => {
  iptNumber.value = param
  const res = await down({ id: upId.value, password2fa: iptNumber.value })
  if (res.code === 200) {
    toast.success('下架成功')
    await getData()
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
}

// 挂单详情
const handleDetail = (id) => {
  navigateByUrl('挂单详情', { id })
}
const userStore = useUserStore()

const iptNumber = ref('')
// 去挂单
const handleTo = async () => {
  if (!bindFlag.value || !safeFlag.value) {
    show3.value = true
  } else {
    navigateByUrl('挂单')
  }
}

const useUser = useUserStore()
onLoad(() => {
  // 设置当前页面
  useUser.setPage(1)
})
const model = ref(false)
const state = ref<string>('loading')
const isBottom = ref(false) // 到达底部信标
const pageForm = reactive({
  page: 1,
  pageSize: 10,
})
const next = ref(false)
onReachBottom(() => {
  isBottom.value = true
  state.value = 'loading'
  if (next.value) {
    pageForm.page += 1
    getData(true)
  } else {
    state.value = 'finished'
  }
})
const handleToApply = () => {
  if (list.value.length !== 0) {
    toast.error('请先下架所有挂单')
  } else {
    navigateByUrl('申请入驻', { status: pageStatus.value, exp_time: exp_time.value, reject_desc: reject_desc.value })
  }
}
const handleToDeal = () => {
  if (pageStatus.value === '0') {
    navigateByUrl('服务商入驻协议')
  } else {
    navigateByUrl('申请入驻', { status: pageStatus.value, exp_time: exp_time.value, reject_desc: reject_desc.value })
  }
}
// 去申请界面参数
const pageStatus = ref('1')

</script>

<template>
  <view
    v-if="!onLoading"
    class="workbench"
    :class="{ 'no-next': !isServer, wb: isServer }"
    style="overflow-x: hidden"
  >
    <x-navigator v-if="!isServer" :title="'申请入驻'" :show-action="false" style="color: white" />
    <x-navigator v-if="isServer" :title="'工作台'" :show-action="false">
      <template #right>
        <m-icon
          :src="'/static/img/icon/order-icon.png'"
          :size="36"
          style="position: relative"
          @click="navigateByUrl('订单详情')"
        />
      </template>
    </x-navigator>
    <view v-if="!isServer" class="btn-box">
      <image
        mode="widthFix"
        src="/static/img/bg/workbench_b_bg.png"
        style="position: absolute; top: -60rpx; z-index: -1; width: 100%"
      />
      <view class="btn btn1" @click="show = true">入驻规则</view>
      <view class="btn btn2" @click="handleToDeal">立即入驻</view>
    </view>
    <!--    工作台-->
    <view v-if="isServer">
      <view class="empty-box" v-if="list.length === 0">
        <is-empty />
      </view>
      <text class="text" v-if="list.length === 0">T T您还没有任何挂单</text>
      <view v-if="!isEmpty" class="list common-outer">
        <view
          class="card common-inner"
          v-for="(item, index) in list"
          :key="index"
          @click="handleDetail(item.id)"
          mt-15rpx
        >
          <view class="top-info">
            <view class="l">
              <!--              <view class="avatar" mr-27rpx>-->
              <!--                <x-avatar :size="72" :url="''" />-->
              <!--              </view>-->
              <!--              <view class="info">12345678</view>-->
            </view>
            <!--            out in-->
          </view>
          <view class="main-content">
            <view
              class="sub-title main-grey"
              mb-16rpx
              style="display: flex; justify-content: space-between"
            >
              <text>单价</text>
              <view class="top-info" style="font-size: 24rpx">
                <view
                  class="r"
                  :class="item.type === 1 ? 'out' : 'in'"
                  v-if="Number(item.status) === 1"
                >
                  正在{{ item.type === 1 ? '出售' : '求购' }}
                </view>
                <view class="r" v-else style="color: #f49a1b">停流中</view>
              </view>
            </view>
            <view class="price">
              <view class="price-num">{{ formatCurrency(Number(item.price)) }}</view>
              <view class="unit" ml-8rpx>CNY</view>
            </view>
            <view class="sub-title main-grey" mt-30rpx>
              <text>数量:</text>
              <text style="color: black">{{ formatCurrency(item.residue) }}</text>
            </view>
            <view class="sub-title main-grey" mt-30rpx>
              <text>限额:</text>
              <text style="color: black">
                {{ formatCurrency(item.min) }}-{{ formatCurrency(item.max) }}
              </text>
            </view>
          </view>
          <view class="card-b" mt-40rpx>
            <view class="l" style="display: flex;align-items: center;">
              <view v-for="(item) in item.collections" style="display: flex;align-items: center;">
                <view
                    class="line-blue"
                    mr-12rpx
                    :class="Number(item.type) === 1 ? '' : 'bank-bg-color'"
                    style="position:relative;"
                ></view>
                <text class="main-blue" :class="Number(item.type) === 1 ? 'main-blue' : 'bank-color'" mr-20rpx>
                  {{ Number(item.type) === 1 ? '支付宝 ' : '银行卡' }}
                </text>
              </view>
            </view>
            <view class="r" v-if="item.status !== 50">
              <view
                class="btn text-center main-grey"
                @click.stop="
                  () => {
                    show2 = true
                    upId = item.id
                  }
                "
              >
                下架
              </view>
            </view>
          </view>
        </view>
      </view>
      <view
        style="
        width: 100%;
          position: fixed;
          bottom: 171rpx;
          box-sizing: border-box;
          display: flex;
          justify-content: center;
          padding: 20rpx 40rpx;
          margin: 0 auto;
          background-color: white;
        "
      >
<!--        <view class="btn-hangUp" @click="handleTo">去挂单</view>-->
        <view class="cancel-btn1" @click="handleToApply" v-if="pageStatus !== '5' && !noPay">取消质押</view>
        <view class="btn-hangUp" v-if="pageStatus !== '5'" @click="handleTo" :style="{ width: !noPay ? '416rpx' : ''}">去挂单</view>
        <view class="cancel-btn1" @click="handleToApply" v-if="pageStatus === '5'" style="width: 80%;">取消质押审核中</view>
      </view>
    </view>
    <!--    下架提醒-->
    <wd-popup
      v-model="show2"
      :close-on-click-modal="true"
      :custom-style="`width:620rpx;background: transparent;`"
      :z-index="99999"
    >
      <view class="content" style="height: 420rpx; background-color: white; border-radius: 30rpx">
        <view class="title">下架订单</view>
        <view class="info" style="text-align: center">请问是否下架该订单?</view>
        <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
          <view class="btn btn-bg-grey" @click="show2 = false">取消</view>
          <view class="btn" @click="handleDown">确定</view>
        </view>
      </view>
    </wd-popup>
    <!-- 绑定提醒 -->
    <wd-popup
      v-model="show3"
      class="modal"
      :close-on-click-modal="true"
      :custom-style="`width:620rpx;background: transparent;`"
      :z-index="99999"
    >
      <view
        class="modal-content"
        style="height: 420rpx; background-color: white; border-radius: 30rpx"
      >
        <view class="title" v-if="!bindFlag && !safeFlag">未绑定商城账号</view>
        <view class="title" v-else>未绑定安全密码</view>
        <view class="info" style="text-align: center" text-26rpx>
          <view>
            <text>
              请前往
              <text
                class="main-blue"
                style="text-decoration: underline"
                @click="
                  () => {
                    show3 = false
                    navigateByUrl(!bindFlag ? '账户详情' : '安全密码')
                  }
                "
              >
                <text v-if="!bindFlag">绑定中心</text>
                <text v-if="bindFlag && !safeFlag">安全密码</text>
              </text>
              绑定
            </text>
          </view>
          <!--           <view>
            <text>
              绑定流程可参考
              <text
                class="main-blue"
                style="text-decoration: underline"
                @click="navigateByUrl('教程')"
              >
                绑定教程
              </text>
            </text>
          </view> -->
        </view>
        <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
          <view class="btn btn-bg-grey" @click="show3 = false">取消</view>
          <view
            class="btn"
            @click="
              () => {
                show3 = false
                navigateByUrl(!bindFlag ? '账户详情' : '安全密码')
              }
            "
          >
            确定
          </view>
        </view>
      </view>
    </wd-popup>
    <!--     公告-->
    <wd-popup
      v-model="show"
      :close-on-click-modal="true"
      :custom-style="`width:620rpx;background: transparent;`"
      :z-index="99999"
    >
      <view class="content" style="background-color: white; border-radius: 30rpx">
        <view class="title">入驻规则</view>
        <view class="inner">
          ①为保证普通用户的资产安全，正式服务商需质押 {{ useConfig.merchant_apply_freeze }} FWGHT为保证金
          <br />
          ②为保证市场的流畅度，正式服务商需有一定的团队基础
          <br />
          <br />
          2.入驻流程
          <br />
          ①点击＂立即入驻＂，仔细阅读入驻协议内容
          <br />
          ②点击＂下一步＂，进入质押流程
          <br />
          ③质押完成后，点击＂下一步＂，提交个人资料
          <br />
          ④提交资料后，等待人工审核
          <br />
          ⑤审核完成后，入驻成功
        </view>
        <view class="m-btn-box">
          <view class="btn" @click="show = false">确定</view>
        </view>
      </view>
    </wd-popup>

    <wd-toast />
    <x-auth ref="auth" @ipt-number="handleReceive" />
  </view>
  <view v-if="onLoading" style="width: 100%; height: 100vh; background-color: white"></view>
</template>

<style lang="scss" scoped>
@import '../../uni';
@import '../../style/workbench';
page {
  @extend .f-r;
  background: #f8fafd;
}
.wb {
  padding-bottom: 350rpx;
}
.cancel-btn1 {
  width: 236rpx;
  height: 88rpx;
  background: #FF980E;
  border-radius: 44rpx;
  margin-right: 18rpx;
  line-height: 88rpx;
  text-align: center;
  font-size: 32rpx;
  color: #FFFFFF;
}

.workbench {
  &.no-next {
    height: 85vh;
    overflow: hidden;
    background-image: url('@/static/img/bg/workbench_bg.png');
    background-repeat: no-repeat;
    background-size: 100%;
  }
  .btn-box {
    //margin-top: 158rpx;
    position: fixed;
    bottom: 173rpx;
    display: flex;
    justify-content: space-evenly;
    width: 100%;
    padding: 43rpx 0;
    background: #191919;
    .btn {
      width: 320rpx;
      height: 88rpx;
      font-size: 32rpx;
      line-height: 88rpx;
      color: #7c807d;
      background: #f4f5f6;
      border-radius: 44rpx;
      @extend .text-center;
      &.btn2 {
        color: #ffffff;
        background: #0ab27d;
      }
    }
  }
  // 公共弹窗样式
  .content {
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
      box-sizing: border-box;
      height: 450rpx;
      padding: 21rpx 41rpx;
      overflow: scroll;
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
  .btn-hangUp {
    width: 654rpx;
    height: 88rpx;
    font-size: 32rpx;
    font-weight: 400;
    line-height: 88rpx;
    color: #ffffff;
    background: linear-gradient(90deg, #09aa8c, #00807d);
    border-radius: 44rpx;
    /* @extend .box-l-center; */
    @extend .text-center;
  }
  .empty-box {
    display: flex;
    flex-direction: column;
    margin: 232rpx auto 0;
    text-align: center;
  }
  .text {
    position: absolute;
    top: 839rpx;
    z-index: 99;
    font-size: 28rpx;
    font-weight: 400;
    color: #9fa4a0;
    @extend .box-l-center;
  }
  .card {
    background: #ffffff;
    border-radius: 12rpx;
    .info {
      font-size: 30rpx;
    }
    .top-info {
      display: flex;
      align-items: center;
      justify-content: space-between;
      .l {
        display: flex;
        align-items: center;
      }
      .r {
        &.out {
          color: #00807d;
        }
        &.in {
          color: #e8503a;
        }
      }
    }
    .main-content {
      .price {
        display: flex;
        align-items: self-end;
      }
    }
    .card-b {
      display: flex;
      justify-content: space-between;
      .l {
        display: flex;
        align-items: center;
      }
      .r {
        width: 148rpx;
        height: 64rpx;
        background: #f4f5f6;
        border-radius: 32rpx;
        .btn {
          font-size: 28rpx;
          line-height: 64rpx;
        }
      }
    }
  }
}
.line-blue {
  width: 6rpx;
  height: 28rpx;
  background: #02a9f1;
  border-radius: 3rpx;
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
