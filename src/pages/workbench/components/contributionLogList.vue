<script setup lang="ts">
import {formatCurrency, parseTimesStr} from "@/utils";
import MIcon from "@/components/mIcon.vue";
import {getContributionLogAPI, getServerList} from "@/service/workbench";
import {ref} from "vue";
import {userById} from "@/service/common";
const pageForm = reactive({
  page: 1,
  limit: 10,
})
const list = ref([])
const serviceId = ref([])
const serviceList = ref([])
const serviceInfoList = ref({})
const getServiceList = async () => {
  const serviceListRes = await getServerList()
  serviceList.value = serviceListRes.data
  serviceId.value = [...new Set(serviceList.value.map(item => item.user_id))]
  const serviceInfoRes = await userById({ ids: serviceId.value.join(',') })
  serviceInfoList.value = serviceInfoRes.data
}
const getData = async () => {
  const res = await getContributionLogAPI({...pageForm})
  if (res.code === 200) {
    list.value = res.data.list
    if (res.data.list.length === 0) {
      list.value = []
    }
  }
}
getData()
getServiceList()
</script>

<template>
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
        <view class="bottom" pt29rpx style="display: flex;flex-direction: row;justify-content: space-between;">
          <view>{{ parseTimesStr(item.updated_at) }}</view>
        </view>
      </view>
    </view>
  </view>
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

