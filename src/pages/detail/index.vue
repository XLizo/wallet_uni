<route lang="json5">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '账户详情',
  },
}
</route>
<script lang="ts" setup>
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import XAvatar from '@/components/xAvatar/index.vue'
import { bindAddressAPI, getFileAPI, getInfoAPI } from '@/service/user'
import { copyToClipboard, setLocal } from '@/utils'
import {useUserStore} from "@/store";
const data = reactive({
  address: {},
  bindInfo: {
    id: 0,
    qq: null,
    wx: null,
    coin: '',
    avatar: '',
    idCard: '',
    mobile: '',
    userId: '',
    user_id: 0,
    nickname: '',
    realName: '',
    alipayAccount: null,
  },
})
const userData = reactive({
  nick_name: '',
  avatar: '',
  user_id: '',
})
const avatarObj = ref({})
const useUser = useUserStore()
const getData = async () => {
  // const res = await getInfoAPI()
  // if (res.code === 200) {
  //   userData.nick_name = res.data.user.nick_name
  //   userData.avatar = res.data.user.avatar
  //   userData.user_id = res.data.user_id
  //   const _res = await getFileAPI({ ids: userData.avatar })
  //   avatarObj.value = _res.data
  //   if (!_res.data) {
  //     avatarObj.value = [0]
  //   }
  //   if (_res.data[userData.avatar]) {
  //     userData.avatar = _res.data[userData.avatar].url
  //   }
  // }
}
getData()
</script>

<template>
  <view class="detail" style="overflow-x: hidden">
    <x-navigator :title="'账户详情'" :show-action="true" />
    <view class="header">
      <x-avatar
        v-for="(item, index) in 1"
        :key="index"
        :url="useUser.avatar"
        :size="124"
        mr-15rpx
      />
      <view class="info">
        <view class="t" style="display: flex; align-items: center">
          <text mr10rpx>{{ useUser.userInfo.user.nick_name }}</text>
          <m-icon
            v-if="Object.entries(useUser.bindInfo).length > 0"
            :src="'/static/img/icon/isBind.png'"
            :size="128"
            style="position: relative"
          />
          <m-icon
            v-if="Object.entries(useUser.bindInfo).length === 0"
            :src="'/static/img/icon/unBind.png'"
            :size="100"
            style="position: relative"
          />
        </view>
        <view class="b">
          <view class="id" mr-7rpx>UID:{{ useUser.userInfo.user_id }}</view>
          <m-icon
            :src="'/static/img/icon/copy_icon2.png'"
            :siez="36"
            style="position: relative; bottom: 3rpx"
          />
        </view>
      </view>
    </view>
    <!--    商城信息-->
    <view class="content" v-if="Object.entries(useUser.bindInfo).length > 0">
      <view class="title" style="margin-bottom: 96rpx; font-size: 28rpx; font-weight: bold">
        商城信息
      </view>
      <view class="item expand">
        <view class="title main-grey">头像</view>
        <view class="detail" style="display: flex; align-items: center">
          <x-avatar :size="72" :url="useUser.bindInfo.avatar" style="position: absolute; right: 0" />
        </view>
      </view>
      <view class="item expand">
        <view class="title main-grey">昵称</view>
        <view class="">
          <text>{{ useUser.bindInfo.nickname }}</text>
        </view>
      </view>
      <view class="item expand">
        <view class="title main-grey">姓名</view>
        <view class="">
          <text>{{ useUser.bindInfo.realName }}</text>
        </view>
      </view>
      <view class="item expand">
        <view class="title main-grey">身份证账号</view>
        <view class="">
          <text>{{ useUser.bindInfo.idCard }}</text>
        </view>
      </view>
      <view class="item expand">
        <view class="title main-grey">支付宝账号</view>
        <view class="">
          <text>{{ useUser.bindInfo.alipayAccount }}</text>
        </view>
      </view>
    </view>
    <!--    地址-->
    <view class="content" mt-20rpx>
      <view
        class="item"
        v-for="(item, index) in ['合约Token地址', '合约CID密钥', '合约KEY密钥']"
        :key="index"
      >
        <view class="title">{{ item }}</view>
        <view class="detail" mt-29rpx>
          <view style="width: 100%; word-wrap: break-word; white-space: normal">
            {{ useUser.bindAddress['address' + (index + 1)] }}
          </view>
          <m-icon
            :src="'/static/img/icon/copy_icon.png'"
            :siez="36"
            style="position: absolute; right: 0; bottom: 20rpx"
            @click="copyToClipboard(useUser.bindAddress['address' + (index + 1)])"
          />
        </view>
      </view>
    </view>
    <view class="tips">
      <view class="title">特别提醒</view>
      <view class="t-detail" mt-53rpx>
        1.交换中心仅提供发布交换信息，不提供任何资金担保，支付结算，不参与销售存储等服务
      </view>
      <view class="t-detail" mt-17rpx>
        2.用户交换匹配后请在规定时间内完成订单，连续三次超时取消订单会导致服务商降权或用户交换中心账户锁定30天
      </view>
      <view class="t-detail" mt-17rpx>
        3.请在交换过程中仔细核对交换信息及交换价格，严格按照平台规则进行，并保护好个人信息，不要将个人信息泄露给陌生人，谨防上当
      </view>
      <view class="t-detail" mt-17rpx>
        4.由于用户交换过程中操作失误所产生的经济纠纷或损失，我司概不承担任何法律责任
      </view>
      <view class="t-detail" mt-17rpx>
        5.不得以任何外挂脚本形式扰乱正常市场交换，一经发现封禁账号，由此产生的经济损失我司概不承担法律责任
      </view>
      <view class="t-detail" mt-17rpx>
        6.用户不得利用本平台进行任何违法或违规行为，包括但不限于洗钱，传销，赌博，欺诈等各种形式的违法犯罪行为
      </view>
      <view class="t-detail" mt-17rpx>
        7.用户不得进行任何形式的恶意攻击，扰乱本交换中心的行为否则本司将保留追究其法律责任的权利
      </view>
    </view>
    <wd-toast />
  </view>
</template>

<style lang="scss">
@import '../../uni';
page {
  background-color: #f8fafd;
  @extend .f-r;
}
.detail {
  padding: 0 40rpx;
  .avatar {
    margin-right: 30rpx;
    background-color: #007aff;
  }
  .header {
    display: flex;
    align-items: center;
    margin-bottom: 51rpx;
    .info {
      display: flex;
      flex-direction: column;
      justify-content: center;
      height: 36rpx;
      .t {
        display: flex;
        align-items: center;
        font-size: 36rpx;
        font-weight: bold;
        color: #292929;
      }
      .b {
        display: flex;
        align-items: center;
        height: 36rpx;
        font-size: 24rpx;
        font-weight: 400;
        color: #9fa4a0;
        .id {
          line-height: 19rpx;
        }
      }
    }
  }
  .content {
    padding: 30rpx;
    background: #ffffff;
    border-radius: 12rpx;
    .item {
      position: relative;
      padding-bottom: 20rpx;
      border-bottom: 2rpx solid #f2f2f2;
      &.expand {
        display: flex;
        justify-content: space-between;
        padding-bottom: 48rpx;
      }
      &:not(:first-child) {
        margin-top: 47rpx;
      }
      .title {
        font-size: 28rpx;
        font-weight: bold;
        color: #292929;
        &.main-grey {
          font-weight: normal;
        }
      }
      .detail {
        padding-left: 31rpx;
        font-size: 28rpx;
        font-weight: 400;
        color: #292929;
      }
    }
  }
  .tips {
    margin-top: 20rpx;
    @extend .content;
    .title {
      font-size: 28rpx;
      font-weight: bold;
      color: #292929;
    }
    .t-detail {
      font-size: 24rpx;
      font-weight: 400;
      color: #9fa4a0;
    }
  }
}
</style>
