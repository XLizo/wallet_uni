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
import {enums, userById} from '@/service/common'
import { getBindSafe } from '@/config/logic'
import XSelectPay from "@/pages/workbench/components/xSelectPay.vue";
import {getContributionLogAPI, getServerList} from "@/service/workbench";
onShow(() => {})
const tabIndex: Ref<number | string> = ref(0)
const list = ref([])
const next = ref(false)
const total = ref(0)
const state = ref<string>('loading')
const handleToggle = (index) => {
  if (tabIndex.value !== index) {
    tabIndex.value = index
    pageForm.page = 1
    getData()
  }
}
const pageForm = reactive({
  page: 1,
  limit: 10,
})
const toast = useToast()

const getData = async (isMore?: boolean) => {
  const res = await getContributionLogAPI({...pageForm, user_id: searchId.value})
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
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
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
const serviceList = ref([])
const serviceId = ref([])
const serviceInfoList = ref({})
const searchId = ref(null)
const searchInfoBefore = ref('')
const searchList = ref([])
// 获取焦点时清空输入框内容
const handleFocus = () => {
  searchInfoBefore.value = null
  // searchId.value = null
}
const isSelectServive = ref(false)
const selectService = async (id) => {
  isSelectServive.value = true
  searchId.value = id
  searchInfoBefore.value = serviceInfoList.value[searchId.value] ? serviceInfoList.value[searchId.value].nick_name : null
  await getData()
  show3.value = false
  setTimeout(() => {
    searchId.value = null
  }, 500)
  // 每次选中后过一段时间关闭搜索内容
  setTimeout(() => {
    isSearch.value = false
  }, 500)
}

const getServiceList = async () => {
  const serviceListRes = await getServerList()
  serviceList.value = serviceListRes.data
  serviceId.value = [...new Set(serviceList.value.map(item => item.user_id))]
  const serviceInfoRes = await userById({ ids: serviceId.value.join(',') })
  serviceInfoList.value = serviceInfoRes.data
}
const searchService = ref([])
const isSearch = ref(false)
watch(searchInfoBefore, (value) => {
  if (value.length === 5) {
    searchId.value = value
    isSearch.value = true
    searchService.value = Object.entries(toRaw(serviceInfoList.value)).filter(item => searchId.value == item[0])
  }
})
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
  await getServiceList()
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
</script>

<template>
  <view class="record">
    <x-navigator :title="'贡献日志'" />
    <view class="top-info" mb-62rpx>
      <view class="center">
        <text class="sub-title">贡献值</text>
        <text class="num">{{ formatCurrency(found / 1000) }}</text>
      </view>
    </view>

    <view class="record-outer" style="background: #f8fafd;box-sizing: border-box;width: 100%;">
      <view style=";padding-top: 30rpx;">
        <view style="width: 100%;box-sizing: border-box;">
          <wd-collapse v-model="show3" accordion :custom-class="'cc-a'" @change="handleChange">
            <wd-collapse-item :name="'name'" :custom-class="'cc p0'">
              <template #title>
                <view
                    class="s-box">
                  <view class="s-select-box" :class="'c'">
                    <view class="select-item" style="display: flex;justify-content: space-between;">
                      <view class="select-ipt">
                        <input
                            class="ipt"
                            type="text"
                            v-model="searchInfoBefore"
                            style="width: 160%;"
                            @focus="handleFocus"
                            placeholder="请选择或输入您要查询服务商的用户ID"
                            placeholder-style="font-size: 28rpx;color: #CACACA;"
                        >
                      </view>
                      <view class="grey-line"></view>
                      <view style="position:absolute;right: 45rpx;z-index: 9999999">
                        <m-icon class="show-a" :class="show3 ? 'active' : 'inactive'" :src="'/static/img/icon/green-right-arrow.png'" :size="13" />
                      </view>
                    </view>
                  </view>
                </view>
              </template>
              <view class="select-list">
                <div class="inner">
                  <view
                      class="i-item"
                      v-for="(service, index) in
                      searchId && isSearch ? searchService: Object.entries(serviceInfoList)"
                      :key="index"
                      style=""
                      @click="selectService(service[1].user_id)"
                  >

                    {{ service[1].nick_name }}
                  </view>
                </div>
              </view>
            </wd-collapse-item>
          </wd-collapse>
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
              :src="'/static/img/icon/up-icon.png'"
              :size="36"
              style="top: -5rpx;position: relative; display: flex; align-items: flex-start"
            />
          </view>
          <view class="right">
            <view class="top">
              <view class="left">
                <view>{{ serviceInfoList[item.user_id].nick_name }}</view>
              </view>
              <view class="in-right" :class="Number(item.amount) < 0 ? 'trans-out' : 'trans-in'">
                {{ formatCurrency(item.number / 1000) }}
              </view>
            </view>
            <view mt-10rpx pt29rpx v-if="item.order_no" style="width: 100%;display: flex;justify-content: space-between;">
              <view>订单编号:</view>
              <view style="color: #CACACA;">{{ item.order_no }}</view>
            </view>
            <view class="bottom" pt29rpx style="display: flex;flex-direction: row;justify-content: space-between;">
              <view>{{ parseTimesStr(item.updated_at) }}</view>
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
<!--  <view class="footer-action">-->
<!--    <view class="btn l" @click="handleTo">划转</view>-->
<!--    <view class="btn r" @click="toast.info('敬请期待')">商店</view>-->
<!--  </view>-->
</template>

<style lang="scss">
@import '../../../uni';
@import '../../../style/record/index';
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
  top: 189rpx;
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
  }
}
</style>
