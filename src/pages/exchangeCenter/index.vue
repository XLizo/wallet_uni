<route lang="json5" type="page">
{
layout: 'tabbar',
style: {
navigationStyle: 'custom',
navigationBarTitleText: '交换中心',
"enablePullDownRefresh" : true,
},
}
</route>
<script lang="ts" setup>
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
// eslint-disable-next-line import/namespace,import/default,import/no-named-as-default
import checkUpdate from '@/uni_modules/uni-upgrade-center-app/utils/check-update'
import XAvatar from '@/components/xAvatar/index.vue'
import { navigateByUrl } from '@/tool/navigate'
import ECard from '@/pages/exchangeCenter/components/eCard.vue'
import {closeLoading, copyToClipboard, formatCurrency, getLocal, mapType, setLocal, showLoading} from '@/utils'
import { config, topInfo, userById } from '@/service/common'
import { detailList, eList } from '@/service/exchange'
import { useToast } from 'wot-design-uni'
import { useConfigStore, useUserStore } from '@/store'
import { ref } from 'vue'
import { getFileAPI, getInfoAPI } from '@/service/user'
import { tabbarStore } from '@/components/fg-tabbar/tabbar'
import { getBindSafe } from '@/config/logic'
import UniFab from "@/uni_modules/uni-fab/components/uni-fab/uni-fab.vue";
import {myPay, myRelease, orderInfo, remindOrder} from "@/service/order";
import {forEach} from "mathjs";
import {useIngOrder} from "@/store/ingOrder";
const rInfo = reactive({
  guidance_price: '0.00',
  day_ok: '0',
  sum_buy: '0',
})
const data = reactive({
  list: [],
  page: 1,
  hasMore: false,
})
const data2 = reactive({
  list: [],
  page: 1,
  hasMore: false,
})
const isBind = ref(false)
const model = ref(false)
onShow(async () => {
  data.page = 1
  userId.value = useUser.userInfo.user_id
  // const flagObj = await getBindSafe()
  // 默认绑定才能进入该界面
  bindFlag.value = true
  // safeFlag.value = flagObj.safeFlag
  topInfo().then((res) => {
    rInfo.guidance_price = res.data.price
    rInfo.today_transaction = res.data.sum_buy
    rInfo.sum_sell = res.data.sum_sell
    rInfo.sum_buy = res.data.sum_buy
    rInfo.day_ok = res.data.day_ok
  })
  await getData()
  // const res = await getInfoAPI()
  // if (res.code === 200) {
  //   isBind.value = res.data.g2fa
  // }
  console.log(useIng.IngNum, 'end')
})

const order = ref([])
const has = ref(false)
// 兑入兑出切换
const tabIndex = ref(1)
const mapTab = {
  0: '1',
  1: '2',
}
// 谷歌验证弹窗
const show2 = ref(false)
// 获取数据
const useUser = useUserStore()
// 获取用户ID
const userId = ref('')
const userIdList = ref([])
const userIdList2 = ref([])
const Info = ref({})
const Info2 = ref({})
const toast = useToast()
const avatarObj = ref({})
// 提醒
const timerTip = useIngOrder().timerTip
// eslint-disable-next-line @typescript-eslint/ban-types
const getData = async (isMore?: boolean, callback?: Function) => {
  toast.loading({
    cover: false,
    msg: '加载中...',
    loadingColor: '#00807D',
  })
  const res = await eList({ page: data.page, type: mapTab[tabIndex.value] })
  data.hasMore = res.data.has_more
  // TODO 看到自己的单子
  let _res = res.data.list
  buy_me.value = configStore.buy_me
  if (!buy_me.value) {
    _res = res.data.list.filter((item) => item.user_id !== userId.value)
  }
  let avatarIdList = []
  userIdList.value = [userIdList.value, ...new Set(_res.map((item) => item.user_id))]
  toast.close()
  if (res.data.list.length === 0) {
    data.list = []
    return
  }
  if (userIdList.value.length !== 0) {
    const resInfo = await userById({ ids: userIdList.value.join(',') })
    avatarIdList = [...new Set(Object.values(resInfo.data).map((item) => item.avatar))]
    const avatarRes = await getFileAPI({ ids: avatarIdList.join(',') })
    avatarObj.value = avatarRes.data
    // 用户信息
    Info.value = { ...Info.value, ...resInfo.data }
    // 没有下一页
    if (!data.hasMore) {
      state.value = 'finished'
    }
    // 排除自己订单
    if (isMore) {
      // 下一页
      data.list = [...data.list, ..._res]
    } else {
      data.list = _res
    }
  } else {
    data.list = _res
  }
  console.log(data.list)
}
// 接收提示状态
const exTime = reactive({
  start: '',
  end: '',
})
const bindFlag = ref(false)
const safeFlag = ref(false)
const userStore = useUserStore()
const useIng = useIngOrder()
onLoad(async () => {
  console.log('onload')
  setLocal('currentPage', 'index')
  configStore.getConfig()
})
const handleReceiveStatus = async (param) => {
  if (param.time) {
    toast.info('开放时间每天' + param.time[0] + '~' + param.time[1])
  } else {
    show2.value = true
  }
}
// 分页
const state = ref<string>('loading')
const isBottom = ref(false) // 到达底部信标
onReachBottom(() => {
  isBottom.value = true
  state.value = 'loading'
  if (data.hasMore) {
    data.page += 1
    getData(true)
  } else {
    state.value = 'finished'
  }
})
const orderStarttime = ref('')
const orderEndtime = ref('')
// 设置交易时间
const configStore = useConfigStore()
console.log(configStore.orderStarttime, 'start')
orderStarttime.value = configStore.orderStarttime
orderEndtime.value = configStore.orderEndtime
const disabled = ref(false)
const toggleTab = async (index) => {
  data.page = 1
  if (disabled.value || tabIndex.value === index) {
    return
  }
  tabIndex.value = index
  data.list = []
  disabled.value = true
  await getData()
  disabled.value = false
}
onPullDownRefresh(async() => {
  data.page = 1
  await getData()
  // 重新拉取进行中订单
  await timerTip()
  console.log(useIng.ingNum, 'ing')
  uni.stopPullDownRefresh()
})
onShow(async () => {
  // 设置当前页面
  ingOrder.setPage(2)
  await timerTip()
  console.log(useIng.ingNum, 'ing')
})
const useConfig = useConfigStore()
const buy_me = ref('')
buy_me.value = useConfig.buy_me
// 悬浮
const fabStatus = ref(false)
// 进行中数量
const ongoingOrderNum = ref(0)
const ingOrder = useIngOrder()

console.log('++++++++')
const userIdListData = ref([])
// fab悬浮

const show3 = ref(false)
const timerL = ref([])
const getIngData = async (isMore?: boolean, callback?: Function) => {
  let res;
  if (!currentTab.value) {
    res = await myPay({ page: data2.page, status: 1, status_ing: [1, 10][currentTab.value] })
  } else {
    res = await myRelease({ page: data2.page, status: 1, status_ing: [1, 10][currentTab.value] })
  }
  const dataList = res.data.list
  data2.hasMore = res.data.has_more
  // eslint-disable-next-line array-callback-return
  let userIdList = dataList.map((item) => {
    if (item.user_id_c !== userId.value) {
      return item.user_id_c
    }
    if (item.user_id_m !== userId.value) {
      return item.user_id_m
    }
    if (item.user_id_c === userId.value && item.user_id_m === userId.value) {
      return userId.value
    }
  })
  // 将id列表去重
  userIdList = [...new Set(userIdList)]
  userIdListData.value = [...userIdListData.value, ...userIdList]
  const subRes = await userById({ ids: userIdListData.value.join(',') })
  Info2.value = subRes.data

  callback && callback()
  if (res.code === 200) {
    data2.hasMore = res.data.has_more
    if (isMore) {
      data2.list = [...data2.list, ...res.data.list]
      toast.close()
      return
    }
    // list.value = res.data.list
    data2.list = dataList
    if (res.data.list.length === 0) {
      data2.list = []
    }
  } else {
    toast.show({
      msg: res.message,
    })
  }
  toast.close()
}
const handleShow3 = async () => {
  uni.stopPullDownRefresh()
  show3.value = true
  await getIngData()
}
const handleCloseShow3 = () => {
  // uni.startPullDownRefresh()
  show3.value = false
}
const handleDetail = async (item) => {
  const type = Number(userId.value) === Number(item.user_id_m) ? '1' : '0'
  navigateByUrl('交易流程', { id: item.id, type })
}
const currentTab = ref(0)
const toggleFab = (e, index) => {
  currentTab.value = index
  // 发起请求
  getIngData()
}
const scrollBottom = () => {
  if (data2.hasMore.value) {
    data2.page += 1
    getIngData(true)
  }
}
</script>

<template>
  <wd-fab
      v-if="useIng.IngNum"
      :active="fabStatus"
      :custom-class="'fab ' + `i${useIng.IngNum}`"
      :position="'right-bottom'"
      :gap="{bottom: 100}"
      draggable="true"
      inactiveIcon="slash"
      activeIcon="slash"
      @click="handleShow3"
  >
<!--    <wd-fab-->
<!--      :active="fabStatus"-->
<!--      :custom-class="'fab i1'"-->
<!--      :position="'right-bottom'"-->
<!--      :gap="{bottom: 100}"-->
<!--      draggable="true"-->
<!--      inactiveIcon="slash"-->
<!--      activeIcon="slash"-->
<!--      @click="handleShow3"-->
<!--  >-->
    <view style="width: 500rpx;border-radius: 20rpx;padding: 10rpx;">
      <view style="display: flex;justify-content: space-evenly;">
        <view>待放行</view>
        <view>待付款</view>
      </view>
    </view>
  </wd-fab>
  <view class="exchangeCenter" style="overflow-x: hidden">
    <x-navigator :title="'交换中心'" :show-action="false" />
    <view class="line-box">
      <view class="line" />
      <view class="line" />
    </view>
    <!--      全网信息 -->
    <view class="exchangeInfo" style="background: transparent">
      <view class="info-item">
        <view class="title">今日指导价</view>
        <view class="num">
          {{ formatCurrency(Number(rInfo.guidance_price)) }}
        </view>
      </view>
      <view class="info-item">
        <view class="title">今日成交量</view>
        <view class="num">
          {{ formatCurrency(Number(rInfo.day_ok)) }}
        </view>
      </view>
      <view class="info-item">
        <view class="title">全网需求量</view>
        <view class="num">
          {{ formatCurrency(Number(rInfo.sum_buy)) }}
        </view>
      </view>
    </view>
    <!-- 交易数据 -->
    <view style="min-height: 500rpx; background: #f8fafd">
      <view class="common-outer" style="height: 100%">
        <view class="tab-box ">
          <view class="tab-btn">
            <view class="tab-item" :class="tabIndex === 1 ? 'active' : ''" @click="toggleTab(1)">
              我要兑出
            </view>
            <view class="tab-item" :class="tabIndex === 0 ? 'active' : ''" @click="toggleTab(0)">
              我要兑入
            </view>
          </view>
          <m-icon
              :src="'/static/img/icon/order-icon.png'"
              :size="36"
              style="position: relative"
              @click="navigateByUrl('订单详情')"
          />
        </view>
        <view class="content">
          <e-card
              v-for="item in data.list"
              :key="item.id"
              :id="item.id"
              :type="mapType[item.type]"
              :nick_name="Info[item.user_id].nick_name"
              :avatar_url="
              Info[item.user_id].avatar === '0'
                ? '/static/img/default_avatar.png'
                : avatarObj[Info[item.user_id].avatar].url
            "
              :residue="Number(item.residue)"
              :pay-type="item.collections"
              :price="Number(item.price)"
              :min="item.min"
              :max="item.max"
              :praises="item.merchant.praises"
              :order-endtime="orderEndtime"
              :order-starttime="orderStarttime"
              :online_status="Number(item.status)"
              @show-modal="handleReceiveStatus"
              :is-bind="userStore.userInfo.g2fa"
          />
          <wd-loadmore :state="state" v-if="data.list.length && isBottom" />
        </view>
      </view>
    </view>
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
        <view class="title" v-if="!bindFlag && !userStore.userInfo.secret_password">未绑定游戏账号</view>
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
                    show2 = false
                    navigateByUrl(!bindFlag ? '账户详情' : '安全密码')
                  }
                "
              >
                <text v-if="!bindFlag">绑定中心</text>
                <text v-if="bindFlag && !userStore.userInfo.secret_password">安全密码</text>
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
          <view class="btn btn-bg-grey" @click="show2 = false">取消</view>
          <view
              class="btn"
              @click="
              () => {
                show2 = false
                navigateByUrl(!bindFlag ? '账户详情' : '安全密码')
              }
            "
          >
            确定
          </view>
        </view>
      </view>
    </wd-popup>
  </view>
  <wd-popup
      v-model="show3"
      :z-index="99999"
      :custom-style="`width:620rpx;background: transparent;`"
      :close-on-click-modal="false"
  >
      <view class="fab-content">
      <m-icon :src="'/static/img/icon/close_icon.png'" :size="26" style="right: 30rpx;top: 30rpx" @click="handleCloseShow3"/>
      <view class="fab-tab">
        <view class="fab-title" :class="{active: currentTab === 0}" @click="toggleFab($event, 0)">待付款</view>
        <view class="fab-title" :class="{active: currentTab === 1}" @click="toggleFab($event, 1)">待放行</view>
      </view>
      <scroll-view class="fab-main content-scroll" :scroll-y="true" @scrolltolower="scrollBottom">
        <view class="main-item " v-for="(item, index) in data2.list"
              @click="handleDetail(item);show3=false"
        >
          <view class="inner">
            <view class="i-left">
              <view class="i-item">
                <view class="sub-title">昵称:</view>
                <view class="sub-content">{{
                    item.user_id_m === userId
                        ? Info2[item.user_id_c].nick_name
                        : Info2[item.user_id_m].nick_name
                  }}</view>
              </view>
              <view class="i-item">
                <view class="sub-title">服务商:</view>
                <view class="sub-content">{{
                    Info2[item.user_id_m]
                        ? Info2[item.user_id_m].nick_name
                        : Info2[item.user_id_c].nick_name
                  }}</view>
              </view>
            </view>
            <view class="i-right">
              <view class="i-r-left">
                <view class="i-item">
                  <view class="num">{{ formatCurrency(Number(item.price)) }}</view>
                  <view class="unit">CNY</view>
                </view>
              </view>
              <view class="i-r-right">
                <view class="i-item">
                  <view class="sub-title">数量:</view>
                  <view class="sub-content">{{ item.number }}</view>
                </view>
                <view class="i-item">
                  <view class="count-num">{{  }}</view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
  </wd-popup>
  <wd-toast />

</template>

<style lang="scss" scoped>
@import '../../uni';

page {
  @extend .f-r;
  background-color: #f8fafd;
  background-repeat: no-repeat;
  background-size: cover;
}

.exchangeCenter {
  padding-bottom: 115rpx;
  background-image: url('@/static/img/bg/mine_bg.png');
  background-repeat: no-repeat;
  background-size: contain;
  .bold-num {
    font-size: 36rpx !important;
    font-weight: bold !important;
    line-height: 26rpx;
    color: #292929;
  }
  .flex-a-center {
    display: flex;
    align-items: center;
  }
  .text-left {
    text-align: left;
  }
  .common-outer {
    background: #f8fafd;
    border-radius: 52rpx;
    .tab-box {
      display: flex;
      align-items: center;
      justify-content: space-between;
      .tab-btn {
        display: flex;
        padding: 5rpx;
        margin: 30rpx 0 20rpx;
        font-size: 28rpx;
        font-weight: 400;
        line-height: 23rpx;
        color: #ffffff;
        background: #dadcdf;
        border-radius: 12rpx;
        .tab-item {
          padding: 20rpx 25rpx 20rpx 40rpx;
          &.active {
            padding: 20rpx 35rpx;
            font-weight: bold;
            color: #00807d;
            background: #ffffff;
            border-radius: 12rpx;
            box-shadow: 0rpx 0rpx 8rpx 0rpx rgba(21, 21, 24, 0.2);
          }
        }
      }
    }
  }
  .small-font {
    font-size: 10rpx;
  }
  .bigger-font {
    font-size: 72rpx;
  }

  .exchangeInfo {
    position: relative;
    z-index: 20;
    display: flex;
    justify-content: space-around;
    margin-bottom: 32rpx;
    .info-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      .title {
        margin-bottom: 33rpx;
        font-size: 24rpx;
        font-weight: 400;
        line-height: 26rpx;
        color: #7c807d;
      }
      .num {
        font-size: 30rpx;
        font-weight: 800;
        line-height: 26rpx;
        color: #00807d;
      }
    }
  }
  .line-box {
    position: absolute;
    z-index: 9999;
    display: flex;
    justify-content: space-evenly;
    width: 100%;
    height: 22rpx;
    padding-top: 0;
    .line {
      display: block;
      width: 2rpx;
      height: 25rpx;
      content: '';
      background-color: #889ba9;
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
  .banner {
    position: relative;
    background: linear-gradient(to right, #cbf7e8, #e7f7dc);
    border-radius: 15rpx;
    .ban-icon {
      right: 30rpx;
      bottom: 0;
    }
    .ban-inner {
      padding: 29rpx;
      .ban-top {
        display: flex;
        flex-direction: column;
        font-size: 20rpx;
      }
      .ban-center {
        position: relative;
        top: -10rpx;
        left: -21rpx;
        box-sizing: border-box;
        display: flex;
        height: 66rpx;
        font-family: PingFang-SC-Heavy, serif;
        color: #003429;
        .bigger-font {
          position: relative;
          z-index: 9;
          padding-left: 5rpx;
        }
        .bigger-font::after {
          position: absolute;
          bottom: -10rpx;
          left: 19rpx;
          z-index: -1;
          width: 100%;
          height: 20rpx;
          content: '';
          background: #fdde00;
        }
      }
      .ban-bottom {
        display: flex;
        flex-direction: column;
        .ban-btn {
          width: 116rpx;
          height: 42rpx;
          font-size: 22rpx;
          line-height: 42rpx;
          color: #ffffff;
          text-align: center;
          background: #0ab27d;
          border-radius: 21rpx;
          opacity: 0.3;
        }
      }
    }
  }
  .menu-box {
    position: relative;
    width: 100%;
    height: 141rpx;
    background: #ffffff;
    border-radius: 12rpx;
    box-shadow: 0rpx 2rpx 8rpx 0rpx rgba(21, 21, 24, 0.1);
    .menu-line {
      position: absolute;
      bottom: 0;
      z-index: 0;
      display: flex;
      justify-content: space-evenly;
      width: 100%;
      height: 100%;
      .line-icon {
        //opacity: 0.2;
        position: absolute;
        z-index: 9999;
        width: 4rpx;
        height: 141rpx;
      }
    }
    .menu-center {
      display: flex;
      align-items: center;
      justify-content: space-around;
      .menu-item {
        display: flex;
        flex-direction: column;
        width: 100rpx;
        .menu-icon {
          position: relative;
          display: flex;
          justify-content: center;
          margin-top: 28rpx;
          margin-bottom: 17rpx;
        }
        .normal {
          margin-bottom: 30rpx;
          font-size: 24rpx;
          line-height: 23rpx;
          text-align: center;
        }
      }
    }
  }
  .content {
    font-size: 30rpx;
    color: #00807d;
    .title {
      position: relative;
      display: inline-block;
    }
    .title::before {
      position: absolute;
      bottom: -20rpx;
      left: 50%;
      width: 32rpx;
      height: 8rpx;
      content: '';
      background: #00807d;
      border-radius: 4rpx;
      transform: translate(-50%);
    }
    .card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 30rpx;
      background: #ffffff;
      border-radius: 12rpx;
      .avatar {
        background-color: #007aff;
      }
      .left {
        display: flex;
      }
      .info {
        display: flex;
        flex-direction: column;
        justify-content: center;
        font-size: 30rpx;
        color: black;
        .info-b {
          font-size: 24rpx;
          color: #7c807d;
        }
      }
    }
  }
}
.service {
  position: fixed;
  bottom: 380rpx;
  right: 25rpx;
  .icon {
    right: 0;
  }
}

.btn-outer {
  display: flex;
  justify-content: center;
  width: 100%;
  background: white;
}
.close-btn {
  width: 85%;
  height: 88rpx;
  margin-bottom: 48rpx;
  line-height: 88rpx;
  color: white;
  text-align: center;
  background: linear-gradient(90deg, #09aa8c, #00807d);
  border-radius: 44rpx;
}
</style>
