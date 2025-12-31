<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '挂单详情',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import { getOrderDetailExchangeAPI, getOrderDetailExchangeAPI2 } from '@/service/user'
import { config, enums } from '@/service/common'
import { monetaryUnit } from '@/config/data'
import { formatCurrency } from '../../../utils'
import {useConfigStore} from "@/store";
const id = ref('')
const dataInfo = ref({})
const orderStatus = ref({})
// 公共配置
let configData = ref({})
const useConfig = useConfigStore()
configData.value = useConfig.enumsConfig
onLoad(async (options) => {
  const res = await getOrderDetailExchangeAPI2({ id: options.id })
  dataInfo.value = res.data
  dataInfo.value.collections = Object.values(dataInfo.value.collections)
  orderStatus.value = res.data.order_info
})

</script>

<template>
  <x-navigator :title="'挂单信息'" :show-action="true" />
  <view class="container">
    <view class="card">
      <view class="title">基本信息</view>
      <view class="item">
        <view class="normal">单价:</view>
        <view class="info">{{ formatCurrency(Number(dataInfo.price)) }} CNY</view>
      </view>
      <view class="item">
        <view class="normal">限额:</view>
        <view class="info">
          {{ formatCurrency(dataInfo.min) }} ~ {{ formatCurrency(dataInfo.max) }} {{ monetaryUnit }}
        </view>
      </view>
      <view class="item">
        <view class="normal">总量:</view>
        <view class="info">{{ formatCurrency(dataInfo.number) }} {{ monetaryUnit }}</view>
      </view>
      <view class="item">
        <view class="normal">剩余:</view>
        <view class="info">{{ formatCurrency(dataInfo.residue) }} {{ monetaryUnit }}</view>
      </view>
      <view class="item">
        <view class="normal">已售:</view>
        <view class="info">
          {{ formatCurrency(dataInfo.number - dataInfo.residue) }} {{ monetaryUnit }}
        </view>
      </view>
      <view class="item">
        <view class="normal">状态:</view>
        <view class="info">{{ configData.OrderStatus[dataInfo.status] }}</view>
      </view>
      <view class="item">
        <view class="normal">总价:</view>
        <view class="info">{{ formatCurrency(dataInfo.price * dataInfo.number) }} CNY</view>
      </view>
    </view>
    <view class="card" mt20rpx>
      <view class="title">交易信息</view>
      <view class="item">
        <view class="normal">成单数:</view>
        <view class="info">{{ formatCurrency(orderStatus.count) }}</view>
      </view>
      <view class="item">
        <view class="normal">进行中:</view>
        <view class="info">{{ formatCurrency(orderStatus.ing) }}</view>
      </view>
      <view class="item">
        <view class="normal">已完成:</view>
        <view class="info">{{ formatCurrency(orderStatus.done) }}</view>
      </view>
      <view class="item">
        <view class="normal">已取消:</view>
        <view class="info">{{ formatCurrency(orderStatus.cancel) }}</view>
      </view>
    </view>
    <view class="card" mt20rpx>
      <view class="title">{{ dataInfo.type === 1 ? '收' : '付' }}款信息</view>
      <view class="item">
        <view class="normal">商家姓名:</view>
        <view class="info" v-if="dataInfo.collections.length > 1">
          <view class="info">{{ dataInfo.collections[0].real_name }} | {{ dataInfo.collections[1].real_name }}</view>
        </view>
        <view v-else>
          <view class="info">{{ dataInfo.collections[0].real_name }}</view>
        </view>
      </view>
      <view class="item">
        <view class="normal">商家{{ dataInfo.type === 1 ? '收' : '付'}}款方式:</view>
        <view class="info" v-if="dataInfo.collections.length > 1">
          支付宝 | 银行卡
        </view>
        <view class="info" v-else>
          {{ dataInfo.collections[0].type === 1 ? '支付宝' : '银行卡' }}
        </view>
      </view>
      <view  v-if="dataInfo.collections.length > 1">
        <view class="item">
          <view class="normal">
            {{ dataInfo.collections[0].type === 1 ? '支付宝账号:' : '银行卡号' }}
          </view>
          <view class="info">
            {{ dataInfo.collections[0].bank_name }} {{ dataInfo.collections[0].type === 1 ? '' : '|' }}
            {{ dataInfo.collections[0].card_number }}
          </view>
        </view>
        <view class="item" mb-39rpx>
          <view class="normal">
            {{ dataInfo.collections[1].type === 1 ? '支付宝账号:' : '银行卡号' }}
          </view>
          <view class="info">
            {{ dataInfo.collections[1].bank_name }} {{ dataInfo.collections[1].type === 1 ? '' : '|' }}
            {{ dataInfo.collections[1].card_number }}
          </view>
        </view>
      </view>
      <view v-else>
        <view class="item" mb-39rpx>
          <view class="normal">
            {{ dataInfo.collections[0].type === 1 ? '支付宝账号:' : '银行卡号' }}
          </view>
          <view class="info">
            {{ dataInfo.collections[0].bank_name }} {{ dataInfo.collections[0].type === 1 ? '' : '|' }}
            {{ dataInfo.collections[0].card_number }}
          </view>
        </view>
      </view>
      <view class="item">
        <view class="normal">商家电话:</view>
        <view class="info">{{ dataInfo.user_info.phone }}</view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../../../uni';
page {
  @extend .f-r;
  background: #f8fafd;
}
.container {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0 40rpx;
  font-size: 24rpx;
  line-height: 26rpx;
  color: #9fa4a0;
}
.card {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 30rpx 29rpx;
  background: #ffffff;
  border-radius: 12rpx;
  .title {
    margin-bottom: 53rpx;
    font-size: 28rpx;
    font-weight: bold;
    color: #292929;
  }
  .item {
    display: flex;
    justify-content: space-between;
    &:not(:last-child) {
      margin-bottom: 39rpx;
    }
    .info {
      color: black;
    }
  }
}
</style>
