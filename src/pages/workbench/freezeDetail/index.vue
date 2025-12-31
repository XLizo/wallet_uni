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
import {copyToClipboard, formatCurrency, parseTimesStr, parseTimesTemp} from '@/utils'
import { useToast } from 'wot-design-uni'
import { navigateByUrl } from '@/tool/navigate'
import { monetaryUnit } from '@/config/data'
import { enums } from '@/service/common'
import { getBindSafe } from '@/config/logic'
import XSelectPay from "@/pages/workbench/components/xSelectPay.vue";
import {freezeAPI, freezeRecordAPI, unfreezeAPI} from "@/service/workbench";
import {useConfigStore} from "@/store";
onShow(() => {})
onLoad((options) => {
  showNext.value = options.isServer
  status.value = options.status
})
const showNext = ref(false)
const tabIndex: Ref<number | string> = ref(0)
const list = ref([])
const next = ref(false)
const total = ref(0)
const state = ref<string>('loading')
const status = ref(0)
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
  const res = await freezeRecordAPI({ type: !tabIndex.value ? '' : tabIndex.value, ...pageForm })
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
const tabList = ['全部', '出账', '入账']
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
  await getConfig()
  await getData()
  const res = await getAccountAPI()
  found.value = res.data[3].blance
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
const show3 = ref(false)
const cShow = ref('')
const cIds = ref([0, 0])
const handleChange = (param) => {
  cShow.value = param.value
}
const showIpt = ref(false)
// *- 追加冻结金额 -*
const number = ref(null)
// 弹框标题
const freezeTitle = ref('')
const handleFreeze = async () => {
  if (freezeTitle.value === '缴纳冻结金额') {
    if (!number.value) {
      toast.info('请输入冻结金额')
    } else {
      const res = await freezeAPI({number: number.value})
      if (res.code === 200) {
        showIpt.value = false
        toast.success('冻结成功')
        number.value = null
        await getData()
        const res = await getAccountAPI()
        found.value = res.data[3].blance
      } else {
        toast.show({
          iconClass: 'link-unlink',
          msg: res.message,
          duration: 3000,
          zIndex: 100000
        })
      }
    }
  } else {
    if (!number.value) {
      toast.info('请输入解冻金额')
    } else {
      const res = await unfreezeAPI({number: number.value})
      if (res.code === 200) {
        showIpt.value = false
        toast.success('解冻成功')
        number.value = null
        await getData()
        const res = await getAccountAPI()
        found.value = res.data[3].blance
      } else {
        toast.show({
          iconClass: 'link-unlink',
          msg: res.message,
          duration: 3000,
          zIndex: 100000
        })
      }
    }
  }

}
const handleToApply = () => {
  if (found.value / 1000 < useConfig.union_min_freeze) {
    toast.error('保证金余额不足' + String(useConfig.union_min_freeze))
    return
  }
  navigateByUrl('服务商入驻协议', {status: status.value})
}
const useConfig = useConfigStore()
console.log(useConfig)
</script>

<template>
  <view class="record">
    <x-navigator :title="'冻结详情'" />
    <view class="top-info" mb-62rpx>
      <view class="center">
        <text class="sub-title">冻结余额</text>
        <text class="num">{{ formatCurrency(found / 1000) }}</text>
      </view>
    </view>

    <view class="record-outer" style="background: #f8fafd;box-sizing: border-box;width: 100%;">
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
      <view class="green-title">服务商贡献值</view>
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
                :src="item.number < 0 ? '/static/img/icon/out-icon.png' : '/static/img/icon/up-icon.png'"
                :size="36"
                style="top: -5rpx;position: relative; display: flex; align-items: flex-start"
            />
          </view>
          <view class="right">
            <view class="top">
              <view class="left">
                <view>{{ item.desc1 }}</view>
              </view>
              <view class="in-right" :class="Number(item.number) < 0 ? 'trans-out' : 'trans-in'">
                {{ formatCurrency(item.number) }}
              </view>
            </view>
            <view class="bottom" pt29rpx style="display: flex;flex-direction: row;justify-content: space-between;">
              <view>{{ parseTimesStr(item.create_time) }}</view>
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
  <wd-popup
      v-model="showIpt"
      :close-on-click-modal="true"
      :custom-style="`width:620rpx;background: transparent;`"
      :z-index="99999"
  >
    <view class="content"
          style="height: 538rpx;
            background-color: white;
            border-radius: 30rpx"
    >
      <m-icon @click="showIpt = false;number = null" :src="'/static/img/icon/close_icon.png'" :size="26" style="position:absolute;top: 30rpx;right: 30rpx"/>
      <view class="title">{{ freezeTitle }}</view>
        <view class="ipt-box">
          <input
              v-model="number"
              type="text"
              class="add-service-ipt"
              :placeholder="`请输入您要${ freezeTitle === '缴纳冻结金额' ? '冻结' : '解冻' }的金额`"
              placeholder-style="
                        font-size: 28rpx;
                        color: #cacaca;
        "/>
        </view>
      <view class="m-btn-box" style="display: flex; justify-content: space-evenly;padding: 0 40rpx;box-sizing: border-box">
        <view class="btn" @click="handleFreeze" style="width: 100%">确定</view>
      </view>
    </view>
  </wd-popup>
  <wd-toast />

  <view v-if="showNext !== '0'" class="footer-action">
      <view class="btn l" @click="showIpt = true;freezeTitle = '缴纳冻结金额'">缴纳</view>
      <view class="btn r" @click="showIpt = true;freezeTitle = '解冻金额'">解冻</view>
  </view>
  <view v-if="showNext === '0'" class="footer-action">
    <view class="btn l small" @click="showIpt = true;freezeTitle = '缴纳冻结金额'">缴纳</view>
    <view class="btn r small" @click="handleToApply">申请会长</view>
    <view class="btn r small " @click="showIpt = true;freezeTitle = '解冻金额'">解冻</view>
  </view>
</template>

<style lang="scss">
@import '../../../uni';
@import '../../../style/record/index';
.ipt-box {
  height: 108rpx;
  background: #FFFFFF;
  border-radius: 12rpx;
  border: 2px solid #F4F5F6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 32rpx;
  box-sizing: border-box;
  position: relative;
  top: 40rpx;
}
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
      &.small {
        width: 100rpx;
      }
    }
  }
}
.green-title {
  position: absolute;
  top: 195rpx;
  left: 42rpx;
  line-height: 29rpx;
  font-weight: 800;
  font-size: 30rpx;
  color: #00807D;
}
.record-outer {
  position: relative;
  border-radius: 52rpx;
}
.s-box {
  position: relative;
  top: -15rpx;
  background: white;
  width: 100%;
  height: 104rpx;
  display: flex;
  align-items: center;
  border-radius: 12rpx;
  padding: 0 35rpx;
}
:deep(.wd-collapse) {
  background: transparent;
}
:deep(.wd-collapse-item__wrapper) {}
.grey-line {
  width: 1rpx;
  height: 46rpx;
  background: #e1e1e1;
  position: absolute;
  right: 107rpx;
}
.select-list {
  position: relative;
  top: -12rpx;
  z-index: 9999999999;
  width: calc(100%);
  margin-top: 1rpx;
  padding: 16rpx 40rpx 16rpx;
  box-sizing: border-box;
  .inner {
    background: #FFFFFF;
    border-radius: 12rpx;
    box-shadow: 0rpx 0rpx 16rpx 0rpx rgba(21,21,24,0.1);
    padding: 30rpx;
    .i-item:not(:last-child) {
      margin-bottom: 40rpx;
    }
    line-height: 24rpx;
    font-size: 28rpx;
    color: #292929;
  }
}
.show-a {
  transition: transform 0.3s ease-in-out;
  transform: rotate(0deg);
  &.active {
    transform: rotate(90deg);
  }
  &.inactive {
    transform: rotate(0deg);
  }
}
.cc-a {
  position: absolute;
  width: calc(100%);
  border-radius: 12rpx;
}
.cc {
  width: calc(100%);
  box-sizing: border-box;
  position: absolute;
  &::after {
    background: transparent!important;
  }
}
:deep(.p0 .wd-collapse-item__body) {
  padding: 0!important;
}
:deep(.wd-collapse-item__header) {
  height: 104rpx!important;
  padding: 40rpx 40rpx 0!important;
  box-sizing: border-box;
}
.record {
  background-image: url('@/static/img/bg/mine_bg.png');
  background-repeat: no-repeat;
  background-size: contain;
  @extend .f-r;
}
.record-content {
  position: relative;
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
      flex-direction: column;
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
    &.small {
      width: 220rpx;
    }
  }
}
</style>
