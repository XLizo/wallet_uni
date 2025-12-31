<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '添加收款方式',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import { addCollection } from '@/service/pay'
import { back } from '@/tool/navigate'
import { useToast } from 'wot-design-uni'
import { getLocal, setLocal } from '@/utils'
import { getInfoAPI } from '@/service/user'
import { REconfig } from '@/config/RE'
import XForm from "@/components/xForm.vue";
const status = ref(0)
const realName = ref('')
const isServer = ref(false)
const dConfig = reactive({
  real_name: '',
  is_server: false
})
onLoad(async (option) => {
  status.value = Number(option.type)
  // 获取实名 以及服务商信息
  const res = await getInfoAPI()
  realName.value = res.data.real.real_name
  isServer.value = getLocal('isServer')
  dConfig.real_name = res.data.real.real_name
  dConfig.is_server = getLocal('isServer')
})
const bankName = ref('')

const cardNumber = ref('')
const disabled = ref(true)
const toast = useToast()
const testAlipayAccount = (account) => {
  return /^(?:\d{11}|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/.test(account)
}
const add = async (param) => {
  console.log(param)
  if (!disabled.value) {
    return
  }
  // if (!testAlipayAccount(cardNumber.value) && { 1: 2, 0: 1 }[status.value] === 1) {
  //   toast.error('请填写正确的支付宝账号')
  //   return
  // }
  if ({ 1: 2, 0: 1 }[status.value] === 2) {
    cardNumber.value = Number(cardNumber.value)
  }
  const res = await addCollection({
    type: { 1: 2, 0: 1 }[status.value],
    ...param
  })
  if (res.code === 200) {
    toast.success('添加成功')
    setTimeout(() => {
      back()
    }, 1500)
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    disabled.value = false
  }
  disabled.value = false
}
const onKeyVinInput = async (e) => {
  // 匹配中文
  const inputRule = /[^\u4e00-\u9fa5]+/g // 修改inputRule 的值
  await nextTick()
  bankName.value = bankName.value.replace(inputRule, '')
}
const onKeyVinInput2 = async (e) => {
  // 匹配姓名
  const inputRule = /[^\u4e00-\u9fa5\u00B7]+/g // 修改inputRule 的值
  await nextTick()
  realName.value = realName.value.replace(inputRule, '')
}
const ZnRule = (value) => {
  return REconfig.NOzn.test(value)
}
</script>

<template>
  <view>
    <x-navigator :title="(!status ? '支付宝' : '银行卡') + '收款'" :show-action="true" />
    <view v-if="!status">
      <view class="card">
<!--        <view class="sub-title">姓名</view>-->
<!--        <input-->
<!--          class="ipt main-grey"-->
<!--          :disabled="!isServer"-->
<!--          v-model="realName"-->
<!--          @input="onKeyVinInput2"-->
<!--          maxlength="10"-->
<!--        />-->
<!--        <view class="sub-title" mt-48rpx>支付宝账号</view>-->
<!--        <input-->
<!--          class="ipt"-->
<!--          v-model="cardNumber"-->
<!--          placeholder="请输入您的支付宝账号"-->
<!--          placeholder-style="font-size: 28rpx;color: #cacaca;"-->
<!--        />-->
        <x-form
            :is-bottom="true"
            :c-form="'addAlipay'"
            :btn-text="'确定'"
            @submit="add"
            :d-config="dConfig"
        />
      </view>
    </view>
    <view v-else>
      <view class="card">
<!--        <view class="sub-title">姓名</view>-->
<!--        <input-->
<!--          class="ipt main-grey"-->
<!--          :disabled="!isServer"-->
<!--          v-model="realName"-->
<!--          @input="onKeyVinInput2"-->
<!--          maxlength="10"-->
<!--        />-->
<!--        <view class="sub-title" mt-48rpx>银行名称</view>-->
<!--        <input-->
<!--          class="ipt"-->
<!--          type="text"-->
<!--          @input="onKeyVinInput"-->
<!--          placeholder="请输入绑定银行名称"-->
<!--          v-model="bankName"-->
<!--          placeholder-style="font-size: 28rpx;color: #cacaca;"-->
<!--        />-->
<!--        <view class="sub-title" mt-48rpx>银行卡号</view>-->
<!--        <input-->
<!--          class="ipt"-->
<!--          type="number"-->
<!--          placeholder="请输入您的银行卡号"-->
<!--          v-model="cardNumber"-->
<!--          placeholder-style="font-size: 28rpx;color: #cacaca;"-->
<!--        />-->
        <x-form
            :is-bottom="true"
            :c-form="'addBankCard'"
            :btn-text="'确定'"
            @submit="add"
            :d-config="dConfig"
        />
      </view>
    </view>
  </view>

<!--  <view-->
<!--    class="footer"-->
<!--    style="position: absolute; bottom: 40rpx; display: flex; justify-content: center; width: 100%"-->
<!--  >-->
<!--    <view class="common-b-btn-box">-->
<!--      <view-->
<!--        class="btn"-->
<!--        :class="{ 'in-active': !cardNumber.length && !bankName.length }"-->
<!--        v-if="status === 1"-->
<!--        @click="add"-->
<!--      >-->
<!--        确定-->
<!--      </view>-->
<!--      <view-->
<!--        class="btn"-->
<!--        :class="{ 'in-active': !cardNumber.length }"-->
<!--        v-if="status === 0"-->
<!--        @click="add"-->
<!--      >-->
<!--        确定-->
<!--      </view>-->
<!--    </view>-->
<!--  </view>-->
  <wd-toast />
</template>

<style scoped lang="scss">
@import '../../../../uni';
page {
  background: white;
}
.card {
  width: 100%;
  box-sizing: border-box;
  padding: 29rpx 71rpx 29rpx 71rpx;
  background: #ffffff;
  border-radius: 12rpx;
  .tips {
    display: flex;
    justify-content: center;
    margin-top: 46rpx;
    font-size: 22rpx;
    font-weight: 400;
    color: #e8503a;
  }
  .ipt-item {
    &:not(:last-child) {
      margin-bottom: 48rpx;
    }
  }
  .main-title {
    margin-bottom: 51rpx;
    font-size: 28rpx;
    font-weight: bold;
    line-height: 28rpx;
    color: #292929;
  }
  .sub-title {
    margin-bottom: 21rpx;
    font-size: 26rpx;
    font-weight: 400;
    line-height: 25rpx;
    color: #292929;
  }
  .ipt {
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
}
.ic1 {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 214rpx;
  height: 214rpx;
  background: #fafafa;
  border-radius: 12rpx;
}
</style>
