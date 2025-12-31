<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '会长列表',
  },
}
</route>
<script setup lang="ts">

import XNavigator from "@/components/xNavigator.vue";
import MIcon from "@/components/mIcon.vue";
import {getUnionListAPI} from "@/service/workbench";
import {userById} from "@/service/common";
import XAvatar from "@/components/xAvatar/index.vue";
import {getFileAPI} from "@/service/user";
import {copyToClipboard} from "@/utils";
const list = ref([])
const userInfo = ref({})
const fileInfo = ref({})
const getList = async () => {
  const listRes = await getUnionListAPI()
  const userIdListData = listRes.data.map(item => item.user_id)
  const subRes = await userById({ ids: userIdListData.join(',') })
  const fileRes  = await getFileAPI({ ids: Object.entries(subRes.data).map(item => item[1].avatar).join(',')})
  fileInfo.value = fileRes.data
  userInfo.value = subRes.data
  if (listRes.code === 200) {
    list.value = listRes.data
  }
}
getList()
</script>

<template>
<!--  !会长列表!-->
  <x-navigator :title="'会长列表'" />
  <view class="container">
    <view class="card" v-for="(item, index) in list" v-if="list.length > 0" mb-20rpx>
      <x-avatar :size="120" :url="userInfo[item.user_id].avatar === '0' ? '/static/img/default_avatar.png' : fileInfo[userInfo[item.user_id].avatar].url" mr-30rpx/>
      <view class="info">
        <view class="item">
          <view class="label">昵称:</view>
          <view class="value">{{ userInfo[item.user_id].nick_name }}</view>
        </view>
        <view class="item">
          <view class="label">姓名:</view>
          <view class="value">{{ item.realname }}</view>
        </view>
        <view class="item">
          <view class="label">手机号:</view>
          <view class="value" style="display: flex;align-items: center;">
            <view>{{ item.user_phone }}</view>
            <m-icon ml-10rpx :src="'/static/img/icon/copy_icon.png'" :size="30" style="position:relative;" @click="copyToClipboard(item.user_phone)"/>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.container {
  width: 100%;
  box-sizing: border-box;
  padding: 40rpx;
  .card {
    padding: 30rpx;
    height: 180rpx;
    box-sizing: border-box;
    display: flex;
    background: #FFFFFF;
    border-radius: 12rpx;
    justify-content: space-between;
  }
  .info {
    width: calc(100% - 180rpx);
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    .item {
      display: flex;
      justify-content: space-between;
      .label {
        font-weight: 400;
        font-size: 26rpx;
        color: #9FA4A0;
      }
      .value {
        font-weight: 400;
        font-size: 26rpx;
      }
    }
  }
  border-radius: 12rpx;
}
</style>
