<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '隐私协议',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import XAvatar from '@/components/xAvatar/index.vue'
import { navigateByUrl } from '@/tool/navigate'
import { userById } from '@/service/common'
import { useUserStore } from '@/store'
import { getLocal, setLocal } from '@/utils'
import { getFileAPI, getInfoAPI } from '@/service/user'
// 查询用户信息
const userId = getLocal('user_id')
// {
//   "user_id": 2,
//     "avatar": "0",
//     "status": 0,
//     "nick_name": null
// }
const userInfo = reactive({
  avatar: '0',
  nick_name: '',
  real_name: '',
  id_card: '',
})
const avatarObj = ref({})
const useUser = useUserStore()
onShow(async () => {
  // eslint-disable-next-line camelcase
  // searchInfo({ ids: userId })
  // const res = await getInfoAPI()
  // if (res.code === 200) {
  //   userInfo.avatar = res.data.user.avatar
  //   userInfo.real_name = res.data.real.real_name
  //   userInfo.nick_name = res.data.user.nick_name
  //   userInfo.id_card = res.data.real.id_card
  //   setLocal('real_name', res.data.real.real_name)
  //   const _res = await getFileAPI({ ids: userInfo.avatar })
  //   avatarObj.value = _res.data
  // }
})
</script>

<template>
  <x-navigator :title="'个人信息'" :show-action="true" />
  <view class="userInfo">
    <view class="item" @click="navigateByUrl('修改头像')">
      <view class="title">头像</view>
      <view class="info">
        <view style="width: 68rpx; height: 68rpx; overflow: hidden; border-radius: 50%">
          <m-icon
            v-for="(item, index) in 1"
            :key="index"
            style="position: relative"
            :size="68"
            :src="useUser.avatar"
          />
        </view>

        <m-icon
          :src="'/static/img/icon/right-grey-icon.png'"
          :size="36"
          style="position: absolute; right: 0rpx"
        />
      </view>
    </view>
    <view class="item" @click="navigateByUrl('修改昵称')">
      <view class="title">昵称</view>
      <view class="info">
        <view>{{ useUser.userInfo.user.nick_name }}</view>
        <m-icon
          :src="'/static/img/icon/right-grey-icon.png'"
          :size="36"
          style="position: absolute; right: 0"
        />
      </view>
    </view>
    <view class="item">
      <view class="title">名字</view>
      <view class="info">
        <view v-if="useUser.userInfo.real.real_name">{{ useUser.userInfo.real.real_name }}</view>
        <view v-else>空</view>
        <m-icon
          :src="'/static/img/icon/right-grey-icon.png'"
          :size="36"
          style="position: absolute; right: 0"
        />
      </view>
    </view>
    <view class="item">
      <view class="title">身份证</view>
      <view class="info">
        <view v-if="useUser.userInfo.real.id_card">{{ useUser.userInfo.real.id_card }}</view>
        <view v-else>空</view>
        <m-icon
          :src="'/static/img/icon/right-grey-icon.png'"
          :size="36"
          style="position: absolute; right: 0"
        />
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../../../uni';
page {
  @extend .f-r;
}
.userInfo {
  padding: 0 70rpx;
}
.item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 50rpx 0;
  &:not(:last-child) {
    border-bottom: 2rpx solid #f2f2f2;
  }
}
.title {
  font-size: 26rpx;
  line-height: 26rpx;
  color: #292929;
}
.info {
  display: flex;
  align-items: center;
  padding-right: 50rpx;
  font-size: 28rpx;
  line-height: 26rpx;
  color: #9fa4a0;
}
</style>
