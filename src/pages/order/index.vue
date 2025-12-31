<route lang="json5">
{
  layout: 'page',
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '订单详情',
  },
}
</route>
<script setup lang="ts">
// eslint-disable-next-line import/namespace,import/default,import/no-named-as-default,import/no-named-as-default-member
import checkUpdate from '@/uni_modules/uni-upgrade-center-app/utils/check-update'
import MIcon from '@/components/mIcon.vue'
import { ref } from 'vue'
import IsEmpty from '@/components/isEmpty.vue'
import XNavigator from '@/components/xNavigator.vue'
import { getRecordAPI } from '@/service/user'
import {copyToClipboard, formatCurrency, getLocal, parseTimesTemp} from '@/utils'
import { useToast } from 'wot-design-uni'
import { orderInfo } from '@/service/order'
import { enums, userById } from '@/service/common'
import { navigateByUrl } from '@/tool/navigate'
import {useConfigStore, useUserStore} from '@/store'
import {useIngOrder} from "@/store/ingOrder";
onShow(() => {
  // 条件编译
  // #ifdef APP-PLUS
  checkUpdate()
  if (plus.runtime.version !== '1.0.0') {
    checkUpdate()
  }
  // #endif
})
const tabIndex = ref('')
const list = ref([])
const next = ref(false)
const total = ref(0)
const state = ref<string>('loading')

const statusMap = ['', '1', '101', '110', '80']
const tabList = ['全部', '进行中', '已完成', '已取消', '投诉中']
// 'trans-in', 'trans-out', 'buy', 'sell'
const mapClass = {
  '1': 'orderWait',
  '100': 'orderWait',
  '80': 'orderCancel',
  '101': 'orderSuccess',
  '110': 'orderError',
}
const handleToggle = (index) => {
  data.page = 1
  list.value = []
  tabIndex.value = statusMap[index]
  getData()
}

const data = reactive({
  page: 1,
  pageSize: 10,
})
const hasMore = ref(false)
const toast = useToast()
// 要查询的userId
const userIdListData = ref([])
// 用户信息
const Info = ref([])
// 获取userid
const useUser = useUserStore()
const userId = useUser.userInfo.user_id
const mapOrderStatusIng = ref({})
const orderStatus = ref(0)
const ingOrder = useIngOrder()
onLoad(() => {
  // 设置当前页面
  ingOrder.setPage(1)
})
const firstShow = ref(true)
const useConfig = useConfigStore()
orderStatus.value = useConfig.OrderStatus
mapOrderStatusIng.value = useConfig.beforeOrderStatus
// eslint-disable-next-line @typescript-eslint/ban-types
const getData = async (isMore?: boolean, callback?: Function) => {
  const res = await orderInfo({ page: data.page, status: tabIndex.value })
  const dataList = res.data.list
  hasMore.value = res.data.has_more
  // eslint-disable-next-line array-callback-return
  let userIdList = dataList.map((item) => {
    if (item.user_id_c !== useUser.userInfo.user_id) {
      return item.user_id_c
    }
    if (item.user_id_m !== useUser.userInfo.user_id) {
      return item.user_id_m
    }
    if (item.user_id_c === useUser.userInfo.user_id && item.user_id_m === useUser.userInfo.user_id) {
      return useUser.userInfo.user_id
    }
  })
  // 将id列表去重
  userIdList = [...new Set(userIdList)]
  userIdListData.value = [...userIdListData.value, ...userIdList]
  const subRes = await userById({ ids: userIdListData.value.join(',') })
  Info.value = subRes.data

  callback && callback()
  if (res.code === 200) {
    hasMore.value = res.data.has_more
    total.value = res.data.total
    if (!hasMore.value) {
      state.value = 'finished'
    }
    if (isMore) {
      list.value = [...list.value, ...res.data.list]
      toast.close()
      return
    }
    // list.value = res.data.list
    list.value = dataList
    if (res.data.list.length === 0) {
      list.value = []
    }
  } else {
    toast.show({
      msg: res.message,
    })
  }
  toast.close()
}
const isBottom = ref(false) // 到达底部信标
onReachBottom(() => {
  // TODO 测试抽离该逻辑
  // 判断分页字段
  isBottom.value = true
  state.value = 'loading'
  if (hasMore.value) {
    data.page += 1
    getData(true)
  } else {
    state.value = 'finished'
  }
})
firstShow.value = true
// 记录类型根据数据确定
onShow(() => {
  data.page = 1
  isBottom.value = false
  if (firstShow.value) {
    getData()
    firstShow.value = false
  }
})

const iconType = ['trans-in', 'trans-out', 'buy', 'sell']
const handleDetail = async (item) => {
  const type = Number(useUser.userInfo.user_id) === Number(item.user_id_m) ? '1' : '0'
  navigateByUrl('交易流程', { id: item.id, type })
}
const showDetail = ref(false)
</script>

<template>
  <view class="record">
<!--    <x-navigator :title="'订单列表'" style="background: transparent">-->
<!--      <template #right>-->
<!--        <image-->
<!--            @click="showDetail=true"-->
<!--            :src="'/src/static/img/icon/question-icon.png'"-->
<!--            style="width: 36rpx;height: 36rpx;position:relative;right: -80rpx;"-->
<!--        />-->
<!--      </template>-->
<!--    </x-navigator>-->
    <x-navigator :title="'订单列表'" style="background: transparent">
    </x-navigator>
    <view class="tab-box" style="background: #f8fafd">
      <view
        class="tab-item"
        :class="tabIndex === statusMap[index] ? 'active' : ''"
        v-for="(item, index) in tabList"
        style="font-size: 28rpx"
        :key="index"
        @click="handleToggle(index)"
      >
        {{ item }}
      </view>
    </view>
    <view
      class="record-content"
      style="min-height: 500rpx; padding-top: 20rpx; background: #f8fafd"
    >
      <view v-if="list.length">
        <view
          mt-20rpx
          class="item"
          v-for="(item, index) in list"
          :key="index"
          @click="handleDetail(item)"
        >
          <view class="type-title" mb-49rpx>
            <view>
              <text class="title" :class="mapClass[item.status]">
                {{ Number(item.status) === 100 ? '成交中' : mapOrderStatusIng[item.status] }}
              </text>
              <text>转{{ item.user_id_m == useUser.userInfo.user_id ? '出' : '入' }}</text>
              <text>{{ monetaryUnit }}</text>
            </view>

            <view>
              <m-icon
                :src="`/static/img/icon/${mapClass[item.status]}.png`"
                :size="36"
                style="position: relative"
              />
            </view>
          </view>
          <view class="price">
            <view class="title">单价</view>
            <view class="number">
              <text class="num">{{ formatCurrency(Number(item.price)) }}</text>
              CNY
            </view>
          </view>
          <view class="show-item">
            <view class="s-item" mt-58rpx>
              <view class="left">数量:</view>
              <view class="right">
                <text>{{ item.number }} {{ monetaryUnit }}</text>
              </view>
            </view>
            <view class="s-item" mt-28rpx>
              <view class="left">总额:</view>
              <view class="right">
                <text class="cny">￥ {{ formatCurrency(Number((item.number * item.price))) }}</text>
              </view>
            </view>
            <view class="s-item" mt-28rpx>
              <view class="left">订单号:</view>
              <view class="right">
                <view>{{ item.out_no }}</view>
              </view>
            </view>
            <view class="s-item" mt-28rpx>
              <view class="left">{{ item.opposite_role ? '用户' : '服务商' }}昵称:</view>
              <view class="right">
                <text>
                  {{
                    Info[item.user_id_m]
                      ? Info[item.user_id_m].nick_name
                      : Info[item.user_id_c].nick_name
                  }}
                </text>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view v-else>
        <is-empty style="margin-top: 200rpx" />
      </view>
    </view>
    <wd-loadmore :state="state" v-if="list.length && isBottom" />
  </view>
  <wd-popup
      v-model="showDetail"
      :close-on-click-modal="true"
      :custom-style="`background: transparent;`"
      :z-index="99999"
  >
    <view class="content" style="height: 800rpx; background-color: white; border-radius: 30rpx">
      <view class="title">手续费说明</view>
      <view class="info" style="text-align: center">
        <view class="header">
          <view class="t-title">手续费</view>
          <view class="sep"></view>
          <view class="t-title">挂单数量</view>
        </view>
        <view class="item">
          <view class="i-data">10</view>
          <view class="i-data">0-200</view>
        </view>
        <view class="item">
          <view class="i-data">10</view>
          <view class="i-data">0-200</view>
        </view>
      </view>
      <view class="m-btn-box" style="display: flex; justify-content: space-evenly;box-sizing: border-box;padding: 0 40rpx;">
        <view class="btn" @click="showDetail = false" style="width: 100%">确定</view>
      </view>
    </view>
  </wd-popup>
  <wd-toast />
</template>

<style lang="scss">
@import '../../style/record/index';
page {
  padding-bottom: 130rpx;
  background-image: url('@/static/img/bg/mine_bg.png');
  background-repeat: no-repeat;
  background-size: 100%;
}
.record {
  @extend .f-r;
  .top-info {
    position: relative;
    .center {
      display: flex;
      justify-content: center;
      .num {
        font-size: 52rpx;
        font-weight: bold;
        color: #00807d;
      }
    }
    .right-info {
      position: absolute;
      right: 39rpx;
      bottom: 0;
      display: flex;
      flex-direction: column;
      .t,
      .b {
        display: flex;
        align-items: center;
      }
      .i {
        width: 16rpx;
        height: 16rpx;
        margin-right: 10rpx;
        border-radius: 4rpx;
      }
      .t {
        .i {
          background: #0789e9;
        }
      }
      .b {
        .i {
          background: #8e59f2;
        }
      }
    }
  }
}
.record-content {
  padding: 0 39rpx;
  .item {
    box-sizing: border-box;
    width: 100%;
    padding: 30rpx;
    background: #ffffff;
    border-radius: 12rpx;
    .type-title {
      display: flex;
      justify-content: space-between;
      font-weight: bold;
      color: #292929;
      .title {
        margin-right: 11rpx;
        font-size: 28rpx;
        color: #00807d;
        &.orderSuccess {
          color: #00807d;
        }
        &.orderCancel {
          color: #f49a1b;
        }
        &.orderWait {
          color: #0789e9;
        }
        &.orderError {
          color: #e8503a;
        }
      }
    }
    .show-item {
      display: flex;
      flex-direction: column;
      font-size: 24rpx;
      font-weight: 400;
      line-height: 23rpx;
      color: #9fa4a0;
      .cny {
        font-size: 32rpx;
        font-weight: 400;
        color: #292929;
      }
      .s-item {
        display: flex;
        justify-content: space-between;
        .left {
          text-align: left;
        }
      }
    }
    .price {
      .title {
        font-size: 24rpx;
        font-weight: 400;
        color: #7c807d;
      }
      .number {
        font-size: 24rpx;
        font-weight: 400;
        color: #9fa4a0;

        .num {
          font-size: 44rpx;
          color: #292929;
        }
      }
    }
  }
}
.footer-action {
  position: fixed;
  bottom: 0;
  display: flex;
  justify-content: space-evenly;
  width: 100%;
  height: 110rpx;
  padding-top: 24rpx;
  background-color: white;
  .btn {
    width: 320rpx;
    height: 88rpx;
    font-size: 32rpx;
    font-weight: 400;
    line-height: 88rpx;
    color: #ffffff;
    text-align: center;
    vertical-align: center;
    border-radius: 44rpx;
    &.l {
      background: #f49a1b;
    }
    &.r {
      background: linear-gradient(90deg, #09aa8c, #00807d);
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
// 手续费说明表格
.info {
  border-radius: 32rpx;
  .sep {
    position: absolute;
    width: 2rpx;
    height: 24rpx;
    background: #d9c6a1;
    left: 50%;
    transform: translate(-50%);
  }
  .header {
    display: flex;
    align-items: center;
    height: 65rpx;
    line-height: 65rpx;
    box-sizing: border-box;
    font-weight: normal;
    font-size: 28rpx;
    background: #fff1d5;
    border-radius: 32rpx 32rpx 0 0;
    .t-title {
      width: 50%;
      text-align: center;
      font-weight: normal;
    }
  }
  .item {
    height: 65rpx;
    background: #F2F2F2;
    display: flex;
    align-items: center;
    .i-data {
      width: 50%;
      text-align: center;
    }
    &:last-child {
      border-radius: 0 0 32rpx 32rpx;
    }
    &:nth-child(odd) {
      background: #fdfdfd;
    }
  }
}
</style>
