<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '选择收款方式',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import { navigateByUrl } from '@/tool/navigate'
import { enums } from '@/service/common'
import { collection, defaultCollection, delCollection } from '@/service/pay'
import { getLocal, setLocal } from '@/utils'
import { useToast } from 'wot-design-uni'
import { getInfoAPI } from '@/service/user'
import {useConfigStore} from "@/store";
const isEdit = ref(false)
const list = ref([])
const checkList = ref([])
const id = ref('')
const show3 = ref(false)
const edit = () => {
  isEdit.value = !isEdit.value
}
const isServer = ref(false)
onLoad(async () => {
  const res = await getInfoAPI()
  if (res.data.merchant) {
    if (res.data.merchant.status) {
      setLocal('isServer', true)
    }
  } else {
    setLocal('isServer', false)
  }
  isServer.value = getLocal('isServer')
})

const currentPay = ref({})
const toast = useToast()
// 弹框
const show2 = ref(false)
// 要添加的付款方式
const currentType = ref(0)
// 去添加付款方式
const toAdd = () => {
  show2.value = false
  navigateByUrl('添加收款方式', { type: currentType.value })
}
const useConfig = useConfigStore()
// 复选框选择
const handleCheck = (_id: string) => {
  id.value = _id
  const delIndex = checkList.value.findIndex((item) => item === _id)
  if (delIndex === -1) {
    checkList.value.push(_id)
  } else {
    checkList.value.splice(delIndex, 1)
  }
  console.log(_id, checkList.value)
}
// 设为默认
const handleDefault = async () => {
  if (!isEdit.value) {
    show2.value = true
    return
  }
  const res = await defaultCollection({ id: checkList.value[0] })
  if (res.code === 200) {
    isEdit.value = false
    await getList()
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
}
const longpress = ref(false)
// 点击详情
const handleConfirm = async () => {
  const res = await defaultCollection({ id: currentPay.value.id })
  if (res.code === 200) {
    toast.success('设置成功')
    show3.value = false
    await getList()
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
}

// 删除
const handleDel = async () => {
  if (isEdit.value) {
    const res = await delCollection({ id: checkList.value.join(',') })
    await getList()
    if (res.code === 200) {
      toast.success('删除成功')
      checkList.value = []
      isEdit.value = false
    } else {
      toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
      checkList.value = []
    }
  } else {
    show2.value = true
  }
}
// 获取列表
const getList = async () => {
  const res = await collection()
  list.value = res.data
  if (!res.data.filter((item) => item.is_default === 1).length) {
    defaultCollection({ id: list.value[0].id })
  }
}
// TODO 列表分页
onShow(() => {
  getList()
})
const touchStartTime = ref(null)
const longPressTimeout = ref(null)
const handleTouchStart = (e, item) => {
  // 清除之前的定时器，以防多次触发
  if (longPressTimeout.value) {
    clearTimeout(longPressTimeout.value)
  }

  // 记录触摸开始的时间
  touchStartTime.value = new Date().getTime()

  // 设置一个定时器，在一定时间后触发长按事件
  longPressTimeout.value = setTimeout(() => {
    handleLongPress(e, item)
  }, 500) // 500ms 是长按时长，可以根据需要调整
}

const handleTouchEnd = (e, item) => {
  // 清除定时器，防止误触发
  if (longPressTimeout.value) {
    clearTimeout(longPressTimeout.value)
  }

  // 如果没有触发长按事件，则可以在此处理点击事件
  const touchEndTime = new Date().getTime()
  const touchDuration = touchEndTime - touchStartTime.value

  if (touchDuration < 500) {
    handleConfirmDetail(e, item)
  }
}
const handleTouchCancel = (e) => {
  // 当触摸被取消时，清除定时器
  if (longPressTimeout.value) {
    clearTimeout(longPressTimeout.value)
  }
}
const handleLongPress = (e, item) => {
  currentPay.value.id = item.id
  handleConfirm()
  console.log('长按事件触发')
  // 在这里执行长按事件的逻辑
}
const handleConfirmDetail = (_, item) => {
  if (item.is_default === 1 || isEdit.value) {
  } else {
    show3.value = true
    currentPay.value = item
  }
}
</script>

<template>
  <view style="height: 100vh; padding-bottom: 200rpx; overflow: scroll">
    <x-navigator :title="'选择收款方式'" :show-action="true">
      <template #right>
        <view @click="edit" style="font-size: 24rpx; color: #333333; text-align: center">
          {{ isEdit ? '完成' : '编辑' }}
        </view>
      </template>
    </x-navigator>
    <view class="outer common-outer">
      <view class="top-info" mt-12rpx>推荐收款方式</view>
      <view class="pay-item-box" mt-41rpx v-for="(item, index) in list" :key="index">
        <view
          :class="{ edit: isEdit, bg1: Number(item.type) === 1, bg2: Number(item.type) === 2 }"
          class="item"
          @touchstart="handleTouchStart($event, item)"
          @touchend="handleTouchEnd($event, item)"
          @touchcancel="handleTouchCancel"
          @longpress="longpress"
        >
          <view class="l">
            <!--          默认-->
            <m-icon
              v-if="item.is_default === 1"
              :src="'/static/img/icon/default_c.png'"
              :size="70"
              style="position: absolute; top: 0; right: 0; z-index: 9"
            />
            <view class="icon" mb-23rpx>
              <m-icon
                :src="`/static/img/icon/${{ 2: 0, 1: 1 }[Number(item.type)] ? 'alipay-icon' : 'bank-icon'}.png`"
                :size="48"
                style="position: relative"
              />
            </view>
            <view class="title" pt-10rpx style="line-height: 35rpx">
              {{
                { 2: 0, 1: 1 }[Number(item.type)]
                  ? item.card_number
                  : item.bank_name + ' ' + '|' + ' ' + item.card_number
              }}
            </view>
          </view>
          <view class="r">
            <m-icon
              :src="'/static/img/icon/arrow-white.png'"
              :size="36"
              style="position: relative"
            />
            <view
              v-if="isEdit"
              class="check"
              @click="
                () => {
                  if (item.can_delete) {
                    handleCheck(item.id)
                  } else {
                    toast.error('该收款方式无法被删除')
                  }
                }
              "
              :class="{ active: checkList.findIndex((aitem) => aitem === item.id) === -1 }"
            >
              <view
                class="inner"
                :class="{ active: checkList.findIndex((aitem) => aitem === item.id) !== -1 }"
              ></view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>

  <view
    class="footer common-b-btn-box"
    style="position: fixed; bottom: 0; justify-content: space-evenly"
  >
    <view class="btn" v-if="!isEdit" @click="show2 = true">添加收款方式</view>
    <view v-if="isEdit" class="btn" @click="handleDel" :class="checkList.length ? '' : 'in-active'">
      删除
    </view>
    <!-- <view v-if="isEdit" class="btn small" style="width: 45%" @click="handleDefault">设为默认</view> -->
  </view>
  <!--  弹窗-->
  <wd-popup
    v-model="show2"
    :close-on-click-modal="true"
    :custom-style="`width:620rpx;height: 650rpx;background: linear-gradient(0deg, #fffffd, #e9feee);border-radius: 15rpx;`"
    :z-index="99999"
  >
    <view class="content" style="height: 420rpx; background-color: white; border-radius: 30rpx">
      <view class="title">添加收款方式</view>
      <view class="info" style="text-align: center">请选择您要添加的收款方式</view>
      <view class="select-box" mt-28rpx>
        <view
          v-if="isServer"
          class="select-item"
          @click="currentType = 0"
          :class="!currentType ? 'active' : ''"
        >
          <view class="l">
            <m-icon class="l-icon" :src="'/static/img/icon/pay_light.png'" :size="30" mr-17rpx />
            <text class="main-blue" text-28rpx style="line-height: 27rpx">支付宝</text>
          </view>
          <view class="r">
            <m-icon
              :src="`/static/img/icon/${currentType ? 'in_' : ''}active.png`"
              style="position: relative"
            />
          </view>
        </view>
        <view
          class="select-item"
          @click="currentType = 1"
          :class="currentType ? 'active' : ''"
          mt-22rpx
        >
          <view class="l">
            <m-icon class="l-icon" :src="'/static/img/icon/bank_light.png'" :size="30" mr-17rpx />
            <text class="" text-28rpx style="line-height: 27rpx; color: #ffa937">银行卡</text>
          </view>
          <view class="r">
            <m-icon
              :src="`/static/img/icon/${currentType ? '' : 'in_'}active.png`"
              style="position: relative"
            />
          </view>
        </view>
      </view>
      <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
        <view class="btn btn-bg-grey" @click="show2 = false">取消</view>
        <view class="btn" @click="toAdd">确定</view>
      </view>
    </view>
  </wd-popup>
  <wd-popup
    v-model="show3"
    :close-on-click-modal="true"
    :custom-style="`width:620rpx;height: 420rpx;background: linear-gradient(0deg, #fffffd, #e9feee);border-radius: 15rpx;`"
    :z-index="99999"
  >
    <view class="content" style="height: 320rpx; background-color: white; border-radius: 30rpx">
      <view class="title">添加为默认</view>
      <view class="info" style="text-align: center">
        确定要将【{{
          { 2: 0, 1: 1 }[Number(currentPay.type)]
            ? currentPay.card_number
            : currentPay.bank_name + '|' + currentPay.card_number
        }}】设为默认收款方式吗?
      </view>
      <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
        <view class="btn btn-bg-grey" @click="show3 = false">取消</view>
        <view class="btn" @click="handleConfirm">确定</view>
      </view>
    </view>
  </wd-popup>
</template>

<style scoped lang="scss">
@import '../../../uni';
page {
  @extend .f-r;
  position: relative;
  height: 100vh;
  padding-bottom: 200rpx;
  overflow: scroll;
  background: #f8fafd;
}
.footer {
  position: absolute;
  bottom: 0;
  justify-content: space-evenly;
  padding: 24rpx 0rpx;
  background: white;
  .small {
    //width: 320rpx;
  }
}
.top-info {
  font-size: 28rpx;
  font-weight: 400;
  line-height: 26rpx;
  color: #292929;
}
.pay-item-box {
  display: flex;
  flex-direction: column;
  .item {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 212rpx;
    padding: 0 40rpx;
    border-radius: 22rpx;
    &.edit {
      width: 80%;
    }
    &.bg1 {
      background-image: url('@/static/img/icon/pay-bg1.png');
      background-position: right;
      background-size: cover;
    }
    &.bg2 {
      background-image: url('@/static/img/icon/pay-bg2.png');
      background-position: right;
      background-size: cover;
    }
    &:not(:first-child) {
      margin-top: 35rpx;
    }
    .l {
      display: flex;
      flex-direction: column;
    }
    .r {
      position: relative;
    }
  }
}
.check {
  position: absolute;
  top: 0;
  right: -290%;
  z-index: 99;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30rpx;
  height: 30rpx;
  //box-sizing: border-box;
  border: 4rpx solid #9fa4a0;
  border-radius: 50%;
  &.active {
    border: 3rpx solid #09aa8c;
    //padding: 4rpx;
  }
  .inner.active {
    box-sizing: border-box;
    width: 26rpx;
    height: 26rpx;
    margin: auto;
    background-color: #09aa8c;
    border: 3rpx solid white;
    border-radius: 50%;
  }
}

.title {
  font-size: 39rpx;
  font-weight: bold;
  line-height: 26rpx;
  color: #ffffff;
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
