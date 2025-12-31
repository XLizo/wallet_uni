<route lang="json5" type="page">
{
  layout: 'tabbar',
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '工作台',
  },
}
</route>
<script setup lang="ts">
// 新工作台
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import { ref } from 'vue'
import {
  getAccountAPI,
  getBindInfoAPI, getFileAPI,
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
import { collection } from '@/service/pay'
import UniEasyinput from "@/uni_modules/uni-easyinput/components/uni-easyinput/uni-easyinput.vue";
import {addServerAPI, searchServerAPI} from "@/service/workbench";
import ContributionLogList from "@/pages/workbench/components/contributionLogList.vue";
import {unionEnum} from "@/data/enums/union";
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
// 添加服务商弹框
const showAddService = ref(false)
// 申请状态枚举
const UnionApplyStatus = unionEnum.UnionApplyStatus
onShow(async () => {
  onLoading.value = true
  const res = await getInfoAPI()
  // 退出服务商信息
  const exitInfoRes = await getOutAPI()
  // 冻结信息 TODO 如果是会长或者是新服务商则不获取
  const mortgageStatusRes = await getFreezeInfo()
  if (useUser.userInfo.role.includes(30)) {
    const account = await getAccountAPI()
    console.log(account,'===acount')
    found.value = account.data[3].blance
  }
  // 判断角色
  // 有服务商信息
  if (res.data.merchant) {
    // 且是服务商
    if (res.data.merchant.status) {
      isServer.value = true
    } else {
      isServer.value = false
    }
    if (exitInfoRes.data) {
        if (exitInfoRes.data.status === 1) {
          pageStatus.value = '5'
      }
    }
  } else {
    !isServer.value && (isServer.value = false)
  }
  if (isServer.value) {
    isApply.value = false
    // const __res = await getFreezeInfo()
    if (!mortgageStatusRes.data) {
      noPay.value = true
    }
    if (mortgageStatusRes.data) {
      exp_time.value = mortgageStatusRes.data.exp_time
    }
    await getData()
    if (isServer.value) {
      // 服务商
      pageStatus.value = '6'
    }
    if (exitInfoRes.data) {
      if (exitInfoRes.data.status !== 50 && exitInfoRes.data.status !== 100 ) {
        pageStatus.value = '5'
      }
    }
    console.log('不是')

  } else {
    // 会长申请信息
    const applyStatusRes = await appStatus()
    if (applyStatusRes.data) {
      status.value = applyStatusRes.data.status
      const applyStatus = applyStatusRes.data.status
      reject_desc.value = applyStatusRes.data.reject_desc
      // 审核中
      if (UnionApplyStatus[applyStatus] === 'WAIT_FOR_PROCESSING') {
        pageStatus.value = '3'
        onLoading.value = false
        return
        // 拒绝
      } else if (UnionApplyStatus[applyStatus] === 'REJECT') {
        pageStatus.value = '4'
        onLoading.value = false
        return
      } else {
        // 待申请
        pageStatus.value = '2'
      }
    } else {
      status.value = 1
    }
    // 冻结信息
    isProcessing.value = status.value === 0
    reject.value = status.value
    if (mortgageStatusRes.data) {
      exp_time.value = mortgageStatusRes.data.exp_time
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
  bindFlag.value = useUser.userInfo.isBind
  safeFlag.value = useUser.userInfo.secret_password
  // *-工作台身份判断-*
  if (useUser.userInfo.role.includes(40)) {
    curWType.value = 2
    isServer.value = true
  } else if (useUser.userInfo.role.includes(30)) {
    isServer.value = true
    curWType.value = 0
  } else {
    curWType.value = 1
  }
  const _res = await collection()
  cType.value = _res.data.filter((item) => item.is_default === 1).type
  onLoading.value = false
})
const list = ref([])
const found = ref(null)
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
    // 服务器提示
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
  if (!safeFlag.value) {
    show3.value = true
  } else {
    navigateByUrl('挂单')
  }
}

const useUser = useUserStore()
onLoad(async () => {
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
const handleToApply = (type) => {
  if (list.value.length !== 0) {
    toast.error('请先下架所有挂单')
  } else {
    navigateByUrl('申请入驻', { status: pageStatus.value, exp_time: exp_time.value, reject_desc: reject_desc.value, type })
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
// 申请类型
const applyType = ref(0)
// 当前类型
const curWType = ref(1)
// 搜索内容
const searchInfo = ref({
  user_id: null,
  realname: null,
  avatar: null
})
// 搜索手机号
const phoneNumber = ref('')
// 备注信息
const union_desc = ref(null)
const clearForm = () => {
  setTimeout(() => {
    searchInfo.value = {}
    phoneNumber.value = null
    union_desc.value = null
  }, 500)
}

const handleSearch = async () => {
  if (!phoneNumber.value) {
    toast.info({
      msg: '请输入手机号',
      zIndex: 100000
    })
    return
  }
  const res = await searchServerAPI({phone: phoneNumber.value})
  if (res.code === 200) {
    if (!res.data) {
      toast.info({
        msg: '未搜索到该用户信息',
        zIndex: 100000
      })
      searchInfo.value = {}
      union_desc.value = null
      return
    }
    searchInfo.value = res.data
    const fileData = await getFileAPI({ids: res.data.avatar})
    searchInfo.value.avatar = res.data.avatar == 0 ? '/static/img/default_avatar.png' : fileData[res.data.avatar].url
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
}
const handleSetServer = async () => {
  if (!union_desc.value) {
    toast.info({
      msg: '请输入备注信息',
      zIndex: 100000
    })
    return
  }
  const res = await addServerAPI({ merchant_user_id: searchInfo.value.user_id, union_desc: union_desc.value })
  if (res.code === 200) {
    showAddService.value = false
    toast.success('设置成功')
    phoneNumber.value = null
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
}
const handleToExit = () => {
  navigateByUrl('退出质押', {status: pageStatus.value, exp_time: exp_time.value})
}
</script>

<template>
<!--  修改isServer-->
  <view
    v-if="!onLoading"
    class="workbench"
    :class="{ 'no-next': !isServer, wb: isServer }"
    style="overflow-x: hidden"
  >
    <x-navigator v-if="!isServer" :title="'申请入驻'" :show-action="false" style="color: white" />
    <x-navigator v-if="isServer" :title="curWType === 0 ? '会长工作台' : '服务商工作台'" :show-action="false">
      <template #right>
        <m-icon
          v-if="!curWType"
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
      <view class="btn btn1" @click="navigateByUrl('会长列表')">申请服务商</view>
      <view class="btn btn2" @click="handleToDeal;show = true;applyType = 1">申请会长</view>
    </view>
    <!-- TODO  服务商工作台-->
    <view v-if="isServer && curWType">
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
        <view class="cancel-btn1" @click="handleToExit" v-if="pageStatus !== '5' && !noPay && curWType === 1">取消质押</view>
        <view class="btn-hangUp" v-if="pageStatus !== '5'" @click="handleTo" >去挂单</view>
        <view class="cancel-btn1" @click="handleToApply" v-if="pageStatus === '5' && curWType === 2" style="width: 80%;">取消质押审核中</view>
      </view>
    </view>
    <!-- TODO  会长工作台  -->
    <view v-if="isServer && !curWType">
      <view class="president-container">
        <view class="ban">
          <view class="info-outer">
            <view class="line1">商人交换中心</view>
            <view class="line2">MERCHANT EXCHANGE CENTER</view>
            <view class="num">
              <view>{{ formatCurrency(found / 1000)}}</view>
              <view class="num-unit">FWGHT</view>
            </view>
            <view class="show-detail-btn" @click="navigateByUrl('冻结详情')">查看</view>
          </view>
          <view class="footer-text">
            EXCHANGE MARKET
          </view>
        </view>
        <view class="menu-box">
          <view class="menu menu1" @click="showAddService = true">
            <view class="title color1">添加服务商</view>
            <view class="sub-title color1">ADD SERVICE PROVIDER</view>
          </view>
          <view class="menu menu2" @click="navigateByUrl('服务商列表')">
            <view class="title color2">服务商列表</view>
            <view class="sub-title color2">LIST OF SERVICE PROVIDER</view>
          </view>
        </view>
<!--        贡献值列表-->
        <view class="main-title" @click="navigateByUrl('贡献日志')">
          <view>贡献值</view>
          <m-icon :src="'/static/img/icon/green-right-arrow.png'" :size="13" style="position:relative;" ml-10rpx />
        </view>
        <contribution-log-list />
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
    <!--    添加服务商弹框-->
    <wd-popup
      v-model="showAddService"
      :close-on-click-modal="true"
      @close="clearForm"
      :custom-style="`width:620rpx;background: transparent;`"
      :z-index="99999"
    >
<!--      798 538-->
      <view class="content"
            style="height: 798rpx;
            background-color: white;
            border-radius: 30rpx"
            :style="{
              height: searchInfo.realname ? '798rpx' : '538rpx'
            }"
      >
        <m-icon @click="() => {showAddService = false;clearForm()}" :src="'/static/img/icon/close_icon.png'" :size="26" style="position:absolute;top: 30rpx;right: 30rpx"/>
        <view class="title"> 添加服务商</view>
        <view
              v-if="!searchInfo.realname"
              class="form-title"
              mb-19rpx
              style="font-size: 26rpx;"
        >
          手机号
        </view>
        <input
            v-if="!searchInfo.realname"
            v-model="phoneNumber"
            type="text"
            class="add-service-ipt"
            placeholder="请输入您要添加的手机号"
            placeholder-style="
                font-size: 28rpx;
                color: #cacaca;"
        />
        <view v-if="searchInfo.realname" class="add-info-card">
          <view class="top-section">
            <view style="display: flex">
              <XAvatar
                  mr-30rpx
                  v-for="(item, index) in 1"
                  :key="index"
                  :size="100"
                  :url="searchInfo.avatar"
              />
              <view class="card-info">
                <view class="card-info-line">
                  <view class="label">用户昵称:</view>
                  <view class="value">{{ searchInfo.nickname }}</view>
                </view>
                <view class="card-info-line">
                  <view class="label">姓名:</view>
                  <view class="value">{{ searchInfo.realname }}</view>
                </view>
                <view class="card-info-line">
                  <view class="label">手机号:</view>
                  <view class="value">{{ searchInfo.phone }}</view>
                </view>
              </view>
            </view>
            <view class="grey-new-line"></view>
            <view class="remark-title">备注信息</view>
            <input
                v-model="union_desc"
                class="remark-ipt-box"
                placeholder="请输入备注信息"
                placeholder-style="
                    font-size: 28rpx;
                    color: #cacaca;"
            />
          </view>
        </view>
        <view class="m-btn-box" style="display: flex; justify-content: space-evenly;padding: 0 40rpx;box-sizing: border-box">
          <view v-if="!searchInfo.realname" class="btn" @click="handleSearch" style="width: 100%">搜索</view>
          <view v-else class="btn" @click="handleSetServer" style="width: 100%">设为服务商</view>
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
        <view class="title">未绑定安全密码</view>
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
                    navigateByUrl('安全密码')
                  }
                "
              >
                <text>安全密码</text>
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
        <view class="title">会长入驻规则</view>
<!--        {{ useConfig.merchant_apply_freeze }}-->

        <view class="inner">
          1.会长入驻规则
          <br>
          ①缴纳不低于9000FWGHT的保证金，每添加一名服务商冻结3000保证金，保证金不足需追加保证金
          <br>
          ②需要15个自然日内招募满3名或以上服务商
          <br>
          ③积极配合监督服务商的工作，并严格遵守服务商守则
          <br>
          2.入驻流程
          <br>
          ①在工作台点击“申请会长”，仔细阅读入驻协议内容
          <br>
          ②点击“下一步”，缴纳公会长保证金
          <br>
          ③完成缴纳后，点击“下一步”，提交个人资料
          <br>
          ④提交资料后，等待人工审核
          <br>
          ⑤审核完成后，入驻成功
          <br>
        </view>
        <view class="m-btn-box">
          <view class="btn" @click="show = false;navigateByUrl('冻结详情', {status: pageStatus, isServer: 0})">下一步</view>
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
    background-image: url('@/static/img/bg/apply_new_bg.png');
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
      width: 270rpx;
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
      &.btn1 {
        background: #FF980E;
        color: white;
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
      font-size: 28rpx;
    }
    .m-btn-box {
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
        text-align: center!important;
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
.president-container {
  padding: 0 40rpx;
  .ban {
    width: 670rpx;
    height: 326rpx;
    background: url("@/static/img/bg/workbench_top_bg.png");
    background-size: cover;
    position: relative;
    .info-outer {
      padding-top: 20rpx;
      padding-left: 29rpx;
      height: 160rpx;
      box-sizing: border-box;
      .line1 {
        line-height: 20rpx;
        font-weight: 400;
        font-size: 20rpx;
      }
      .line2 {
        line-height: 9rpx;
        font-weight: 400;
        font-size: 10rpx;
        margin-top: 8rpx;
      }
      .num {
        line-height: 68rpx;
        font-weight: 800;
        font-size: 72rpx;
        color: #08482C;
        display: flex;
        align-items: flex-end;
        margin-top: 49rpx;
        box-sizing: border-box;
        .num-unit {
          line-height: 27rpx;
          font-weight: 800;
          font-size: 36rpx;
          padding-bottom: 5rpx;
          padding-left: 2rpx;
        }
      }
      .show-detail-btn {
        width: 116rpx;
        height: 42rpx;
        box-sizing: border-box;
        line-height: 42rpx;
        vertical-align: center;
        text-align: center;
        background: #FFFFFF;
        border-radius: 4rpx;
        font-size: 24rpx;
        margin-top: 29rpx;
      }
    }
    .footer-text {
      position: absolute;
      bottom: 13rpx;
      left: 30rpx;
      font-size: 16rpx;
      color: white;
      letter-spacing: 8rpx;
    }
  }
  .menu-box {
    width: 100%;
    display: flex;
    justify-content: space-between;
    .menu {
      width: 320rpx;
      height: 140rpx;
      box-sizing: border-box;
      padding-left: 30rpx;
      margin-top: 30rpx;
    }
    .menu1 {
      background-size: contain!important;
      background: url("@/static/img/bg/w-add-menu-bg1.png");
    }
    .menu2 {
      background-size: contain!important;
      background: url("@/static/img/bg/w-add-menu-bg2.png");
    }
    .title {
      height: 28rpx;
      font-weight: bold;
      font-size: 28rpx;
      line-height: 26rpx;
      margin-top: 41rpx;
      &.color1 {
        color: #33A20B;
      }
      &.color2 {
        color: #023E6B;
      }
    }
    .sub-title {
      height: 13rpx;
      font-weight: 400;
      font-size: 16rpx;
      line-height: 26rpx;
      margin-top: 14rpx;
      &.color1 {
        color: #33A20B;
      }
      &.color2 {
        color: #023E6B;
      }
    }
  }
  .main-title {
    height: 29rpx;
    font-weight: 800;
    font-size: 30rpx;
    color: #00807D;
    line-height: 26rpx;
    display: flex;
    align-items: center;
    margin-top: 41rpx;
    margin-bottom: 29rpx;
  }
  .contribution-list-box {
    width: 100%;
    padding: 30rpx;
    box-sizing: border-box;
    background: #FFFFFF;
    border-radius: 12rpx;
    display: flex;
    position: relative;
    .info-box {
      display: flex;
      flex-direction: column;
      line-height: 23rpx;
      font-size: 24rpx;
      color: #333333;
      position: relative;
      .num {
        font-weight: bold;
        font-size: 28rpx;
        color: #008581;
      }
      .info-line {
        &:not(:last-child) {
          margin-bottom: 18rpx;
        }
      }
    }
    .remark {
      position: absolute;
      right: 31rpx;
      line-height: 23rpx;
      margin-left: 12rpx;
      font-size: 24rpx;
      color: #333333;
    }
  }
}
.add-service-ipt {
  height: 108rpx;
  box-sizing: border-box;
  background: #FFFFFF;
  border-radius: 12rpx;
  border: 2px solid #F4F5F6;
  padding-left: 32rpx;
}
.add-info-card {
  width: 540rpx;
  height: 406rpx;
  box-sizing: border-box;
  background: #FFFFFF;
  border-radius: 12rpx;
  padding: 30rpx;
}
.top-section {
  display: flex;
  flex-direction: column;
  position: relative;
  .card-info {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    align-content: space-between;
    .card-info-line {
      display: flex;
      .label {
        line-height: 21rpx;
        font-size: 26rpx;
        color: #9FA4A0;
      }
      .value {
        line-height: 21rpx;
        font-size: 26rpx;
        color: #292929;
        position: absolute;
        right: 10rpx;
      }
    }
  }
  .grey-new-line {
    margin-top: 40rpx;
    margin-bottom: 40rpx;
    height: 2rpx;
    background: #F2F2F2;
  }
  .remark-title {
    line-height: 25rpx;
    font-size: 26rpx;
    color: #292929;
    margin-bottom: 21rpx;
  }
  .remark-ipt-box {
    box-sizing: border-box;
    width: 100%;
    height: 104rpx;
    background: #FAFAFA;
    border-radius: 12rpx;
    padding-left: 26rpx;
  }
}
</style>
