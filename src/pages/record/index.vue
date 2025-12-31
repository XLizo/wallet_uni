<route lang="json5">
{
  layout: 'page',
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '记录',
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
import { getAccountAPI, getRecordAPI, searchTransAPI } from '@/service/user'
import { copyToClipboard, formatCurrency, parseTimesTemp } from '@/utils'
import { useToast } from 'wot-design-uni'
import { navigateByUrl } from '@/tool/navigate'
import { monetaryUnit } from '@/config/data'
import { enums } from '@/service/common'
import { getBindSafe } from '@/config/logic'
import {useConfigStore} from "@/store";
onShow(() => {})
const tabIndex: Ref<number | string> = ref(0)
const list = ref([])
const next = ref(false)
const total = ref(0)
const state = ref<string>('loading')
const useConfig = useConfigStore()
const handleToggle = (index) => {
  if (tabIndex.value !== index) {
    tabIndex.value = index
    pageForm.page = 1
    getData()
  }
}
const pageForm = reactive({
  page: 1,
  pageSize: 10,
})
const toast = useToast()
const handleTo = async () => {
  if (!bindFlag.value || !safeFlag.value) {
    show2.value = true
  } else {
    navigateByUrl('划转', { isBind: Number(faFlag.value) })
    show2.value = false
  }
}
const getData = async (isMore?: boolean) => {
  const res = await getRecordAPI({ type: !tabIndex.value ? '' : tabIndex.value, ...pageForm })
  if (res.code === 200) {
    next.value = res.data.has_more
    total.value = res.data.total
    if (!next.value) {
      state.value = 'finished'
    }
    if (isMore) {
      list.value = [...list.value, ...res.data.list]
      return
    }
    list.value = res.data.list
    if (res.data.list.length === 0) {
      list.value = []
    }
  } else {
    toast.show({
      msg: res.message,
    })
    toUid.value = ''
  }
}
const tabList = ['全部', '出账', '入账', '游戏']
const isBottom = ref(false) // 到达底部信标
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
const found = ref(0)
const faFlag = ref(0)
// 记录类型根据数据确定
onShow(async () => {
  pageForm.page = 1
  isBottom.value = false
  await getData()
  const res = await getAccountAPI()
  found.value = res.data[0].blance
  const flagObj = await getBindSafe()
  bindFlag.value = flagObj.bindFlag
  safeFlag.value = flagObj.safeFlag
  faFlag.value = flagObj.faFlag
})
const bindFlag = ref(false)
const safeFlag = ref(false)
const show2 = ref(false)
const toUid = ref('')
const handleSearch = async () => {
  await getData()
}
const iconType = ['trans-in', 'trans-out', 'buy', 'sell']
</script>

<template>
  <view class="record">
    <x-navigator :title="monetaryUnit">
      <template #right>
        <view text-24rpx style="position: absolute; right: 40rpx" @click="toast.info('敬请期待')">
          代币概况
        </view>
      </template>
    </x-navigator>
    <view class="top-info" mb-71rpx>
      <view class="center">
        <text class="num">{{ formatCurrency(found / 1000) }}</text>
      </view>
      <view class="right-info">
        <!--        <view class="t">-->
        <!--          <view class="i"></view>-->
        <!--          <view class="title">USDT</view>-->
        <!--        </view>-->
        <!--        <view class="b">-->
        <!--          <view class="i"></view>-->
        <!--          <view class="title">USD</view>-->
        <!--        </view>-->
      </view>
    </view>
    <view class="tab-box" style="justify-content: space-around; background: #f8fafd">
      <view
        class="tab-item"
        :class="tabIndex === index ? 'active' : ''"
        v-for="(item, index) in tabList"
        :key="index"
        style="font-size: 28rpx"
        @click="handleToggle(index)"
      >
        {{ item }}
      </view>
    </view>
    <view class="record-outer" style="padding: 30rpx 0; background: #f8fafd">
      <view class="record-content">
        <view
          class="item"
          mt-20rpx
          v-for="(item, index) in list"
          :key="index"
          style="background: white; border-radius: 12rpx"
        >
          <view class="left" style="position: relative" mr-19rpx>
            <m-icon
              :src="`/static/img/icon/${Number(item.amount) < 0 ? 'trans-out' : 'trans-in'}.png`"
              :size="36"
              style="position: relative; display: flex; align-items: flex-start"
            />
          </view>
          <view class="right">
            <view class="top">
              <view class="left">
                <view>{{ item.remark }}</view>
              </view>
              <view class="in-right" :class="Number(item.amount) < 0 ? 'trans-out' : 'trans-in'">
                {{ Number(item.amount) < 0 ? '' : '+' }}{{ formatCurrency(item.amount / 1000) }}
              </view>
            </view>
            <view mt-10rpx pt29rpx v-if="item.order_no" style="width: 100%;display: flex;justify-content: space-between;">
              <view style="font-size: 28rpx;">订单编号:</view>
              <view style="color: #CACACA;font-size: 24rpx;">{{ item.order_no }}</view>
            </view>
            <view class="bottom" pt29rpx style="display: flex;flex-direction: row;justify-content: space-between;">
              <view style="font-size: 28rpx;color: black;">创建时间: </view>
              <view>{{ parseTimesTemp(item.create_time) }}</view>
            </view>
          </view>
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
        <view class="title" v-if="!bindFlag && !safeFlag">未绑定游戏账号</view>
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
                <text v-if="bindFlag && !safeFlag">安全密码</text>
              </text>
              绑定
            </text>
          </view>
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
    <wd-loadmore :state="state" v-if="list.length && isBottom" />
  </view>
  <wd-toast />
  <view class="footer-action">
    <view class="btn l" @click="handleTo">划转</view>
    <view class="btn r" @click="toast.info('敬请期待')">商店</view>
  </view>
</template>

<style lang="scss">
@import '../../uni';
@import '../../style/record/index';
.record {
  background-image: url('@/static/img/bg/mine_bg.png');
  background-repeat: no-repeat;
  background-size: contain;
  @extend .f-r;
}
page {
  padding-bottom: 130rpx;
  background: #f8fafd;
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
.record {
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
  min-height: 600rpx;
  padding: 0 39rpx;
  margin-top: 30rpx;
  .item {
    display: flex;
    justify-content: space-between;
    padding: 30rpx;
    background: white;
    border-radius: 12rpx;
    .right {
      display: flex;
      flex-direction: column;
      width: 100%;
      .top {
        display: flex;
        justify-content: space-between;
        width: 100%;
        .left {
          font-size: 28rpx;
          line-height: 26rpx;
          color: #292929;
        }
        .in-right {
          font-size: 32rpx;
          line-height: 26rpx;
          &.trans-in {
            color: #00807d;
          }
          &.trans-out {
            color: #e8503a;
          }
          &.buy {
            color: #0789e9;
          }
          &.sell {
            color: #f49a1b;
          }
        }
      }
      .bottom {
        font-size: 24rpx;
        line-height: 26rpx;
        color: #cacaca;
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
</style>
