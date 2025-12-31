<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '服务商列表',
  },
}
</route>

<script setup lang="ts">

import XNavigator from "@/components/xNavigator.vue";
import {back, navigateByUrl} from "@/tool/navigate";
import MIcon from "@/components/mIcon.vue";
import {cancelDelServerAPI, delServerAPI, freezeServerAPI, getServerList, unfreezeServerAPI} from "@/service/workbench";
import {ref} from "vue";
import {userById} from "@/service/common";
import {useConfigStore} from "@/store";
import {useToast} from "wot-design-uni";
import XAvatar from "@/components/xAvatar/index.vue";
import {copyToClipboard, parseStempISO, parseTimesStr} from "@/utils";
import ServiceActionBtn from "@/pages/workbench/serviceList/components/serviceActionBtn.vue";
import {getFileAPI} from "@/service/user";
// 要查询的userId
const userIdListData = ref([])
const tabIndex = ref(0)
const tabList = ref(['全部', '已冻结', '已取消', '已有效'])
const toast = useToast()
const data = reactive({
  page: 1,
  pageSize: 10,
})
const useConfig = useConfigStore()
const newList = ref([])
const handleToggle = (index, callback) => {
  tabIndex.value = index
  type.value = {
    0: 11,
    1: 10,
    2: 0,
    3: 1
  }[index]
  if (callback) {
    if (type.value !== 11) {
      newList.value = toRaw(list.value).filter(i => {
        return i.status === type.value
      })
      newList.value.forEach(item => {
        if (userInfoDict.value[item.user_id].avatar == '0') {
          item.avatar = 0
        } else {
          item.avatar = userInfoDict.value[item.user_id].avatar
        }
      })
    } else {
      newList.value = list.value
    }
  } else {
    getData()
  }
}
const list = ref([])
const next = ref(false)
const hasMore = ref(false)
const userInfoDict = ref({})
const getTypeList = (cList) => {
  if (type.value === 11) {
    list.value = cList
    newList.value = cList
    console.log(newList.value, 'new')
  }
}
const getData = async () => {
  const res = await getServerList()
  getTypeList(res.data)
  let userIdList = [...new Set(res.data.map(item => item.user_id))]
  userIdListData.value = [...userIdListData.value, ...userIdList]
  const subRes = await userById({ ids: userIdListData.value.join(',') })
  userInfoDict.value = subRes.data
  const fileRes  = await getFileAPI({ ids: Object.entries(subRes.data).map(item => item[1].avatar).join(',')})
  fileInfo.value = fileRes.data
  newList.value.forEach(item => {
    if (userInfoDict.value[item.user_id].avatar == '0') {
      item.avatar = 0
    } else {
      item.avatar = userInfoDict.value[item.user_id].avatar
    }
  })
}
const showAction = ref(false)
// 当前操作状态
const actionStatus = ref(null)
// 操作弹框标题
const actionTitleMap = {
  'del': '删除服务商',
  'freeze': '冻结服务商',
  'thaw': '解冻服务商',
  'reject': '拒绝原因',
  'revoke': '撤销删除'
}
const rejectReason = ref('')
// 操作弹框提示
const actionTipsMap = {
  4: '确认要撤销删除该服务商吗?'
}
const user_id = ref(null)
const actionTitle = ref('标题')
const actionTips = ref('提示内容')
// 当前选中服务商id
const merchant_id = ref(null)
const fileInfo = ref({})
// 确认操作
const handleConfirmAction = async (status, id) => {
  merchant_id.value = id
  actionStatus.value = status
  actionTitle.value = actionTitleMap[status]
  actionTips.value = actionTipsMap[status]
  showAction.value = true
}
// 冻结原因
const desc = ref('')
// 当前分类
const type = ref(3)
// 申请删除id
const applyId = ref(null)
// 选中用户id
const handleConfirmNext = async () => {
  switch (actionStatus.value) {
    case 'freeze':
      const res1 = await freezeServerAPI({merchant_id: merchant_id.value, desc: desc.value, })
        if (res1.code === 200) {
          showAction.value = false
          toast.success('冻结成功')
          desc.value = null
          await getData()
        } else {
          toast.show({
            iconClass: 'link-unlink',
            msg: res.message,
            duration: 3000,
            zIndex: 100000
          })
        }
      break
    case 'thaw':
      const res2 = await unfreezeServerAPI({merchant_id: merchant_id.value, desc: desc.value})
      if (res2.code === 200) {
        showAction.value = false
        toast.success('解冻成功')
        desc.value = null
        await getData()
      } else {
        toast.show({
          iconClass: 'link-unlink',
          msg: res2.message,
          duration: 3000,
          zIndex: 100000
        })
      }
      break
    case 'del':
      const res3 = await delServerAPI({merchant_id: merchant_id.value, merchant_user_id: user_id.value, desc: desc.value})
      if (res3.code === 200) {
        showAction.value = false
        toast.success('删除服务商请求已提交至后台')
        desc.value = null
        await getData()
      } else {
        toast.show({
          iconClass: 'link-unlink',
          msg: res3.message,
          duration: 3000,
          zIndex: 100000
        })
      }
      break
    case 'revoke':
      const res4 = await cancelDelServerAPI({id: applyId.value})
      if (res4.code === 200) {
        showAction.value = false
        toast.success('撤销删除成功')
        desc.value = null
        await getData()
      } else {
        toast.show({
          iconClass: 'link-unlink',
          msg: res4.message,
          duration: 3000,
          zIndex: 100000
        })
      }
      break
    case 'reject':
      showAction.value = false
      break
  }
}
const handleShowActionModel = (param) => {
  showAction.value = true
  const {status, applyId: apply_id, reject_desc: rejectDesc, user_id: userId, merchant_id: merchantId} = param
  user_id.value = userId
  merchant_id.value = merchantId
  actionStatus.value = status
  applyId.value = apply_id
  rejectReason.value = rejectDesc
}
handleToggle(0)
</script>

<template>
  <view class="list">
    <x-navigator :title="'服务商列表'" />
    <view class="tab-box" style="justify-content: space-around; background: #f8fafd">
      <view
          class="tab-item"
          :class="tabIndex === index ? 'active' : ''"
          v-for="(item, index) in tabList"
          :key="index"
          style="font-size: 28rpx"
          @click="handleToggle(index, true)"
      >
        {{ item }}
      </view>
    </view>
    <view class="container">
      <view v-if="newList.length">
        <view
            class="list-card"
            v-for="(item, index) in newList"
            :key="index"
            mb-20rpx
        >
          <view class="header-info">
            <view class="name" style="min-height: 45rpx">
              <text class="del text" :class="{
                0: 'del',
                1: 'efficient',
                10: 'freeze'
              }[item.status]">{{ useConfig.enumsConfig.MerchantStatus[item.status] }}</text>
              {{ userInfoDict[item.user_id].nick_name }}
            </view>
            <view class="action" style="display: flex;min-height: 45rpx;min-width: 50rpx;">
              <service-action-btn :item="item" @show-model="handleShowActionModel" />
              <!--            <m-icon :src="'/src/static/img/icon/status3.png'" :size="36" style="position:relative;" />-->
            </view>
          </view>
          <view class="main-info">
            <XAvatar
                mr-30rpx
                v-for="(i, _index) in 1"
                :key="_index"
                :size="120"
                :url="newList[index].avatar === 0 ? '/static/img/default_avatar.png' : fileInfo[userInfoDict[item.user_id].avatar].url"
            />
          </view>
          <view class="info-item">
            <view class="item">
              <view class="label">UID:</view>
              <view class="value" style="display: flex;align-items: center;">
                <view>
                  {{ userInfoDict[item.user_id].user_id }}
                </view>
                <m-icon ml-10rpx
                        :src="'/static/img/icon/copy_icon.png'"
                        :size="25"
                        style="position:relative;"
                        @click="copyToClipboard(userInfoDict[item.user_id].user_id)"
                />
              </view>
            </view>
            <view class="item">
              <view class="label">备注:</view>
              <view class="value">
                <view>{{ item.union_desc }}</view>
              </view>
            </view>
            <view class="item">
              <view class="label">{{ ['手机号:', '用户昵称:'][0] }}</view>
              <view class="value" style="display: flex;align-items: center;">
                <view>{{ item.user_phone }}</view>
                <m-icon ml-10rpx
                        :src="'/static/img/icon/copy_icon.png'"
                        :size="25"
                        style="position:relative;"
                        @click="copyToClipboard(item.user_phone)"
                />
              </view>
            </view>
            <view class="item">
              <view class="label">创建日期</view>
              <view class="value" style="display: flex;align-items: center;">
                <view>{{ parseStempISO(item.created_at) }}</view>
              </view>
            </view>
            <view class="item" v-if="item.union_exit">
              <view class="label">退出日期</view>
              <view class="value" style="display: flex;align-items: center;">
                <view>{{ parseStempISO(item.union_exit.updated_at) }}</view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
  <wd-popup
      v-model="showAction"
      :close-on-click-modal="true"
      :custom-style="`width:620rpx;background: transparent;`"
      :z-index="99999"
  >
    <view class="content"
          style="height: 538rpx;
            background-color: white;
            border-radius: 30rpx"
    >
      <m-icon @click="showAction = false;desc=null" :src="'/static/img/icon/close_icon.png'" :size="26" style="position:absolute;top: 30rpx;right: 30rpx"/>
      <view class="title">{{ actionTitleMap[actionStatus] }}</view>
      <view style="text-align: center;position:relative;top: 55rpx">
        <input
            v-if="actionStatus !== 'reject'"
            style="text-align: left"
            v-model="desc"
            type="text"
            class="add-service-ipt"
            placeholder="请输入原因"
            placeholder-style="
                font-size: 28rpx;
                color: #cacaca;"
        />
        <view v-else style="font-size: 32rpx">{{ rejectReason }}</view>
      </view>
      <view class="m-btn-box" style="display: flex; justify-content: center;padding: 0 40rpx;box-sizing: border-box">
        <view class="btn" @click="handleConfirmNext" style="width: 100%;display: flex;justify-content: center">
          <text style="font-size: 32rpx;">确定</text>
        </view>
      </view>
    </view>
  </wd-popup>
</template>

<style scoped lang="scss">
@import '../../../uni';
@import '../../../style/record/index';

.add-service-ipt {
  height: 108rpx;
  box-sizing: border-box;
  background: #FFFFFF;
  border-radius: 12rpx;
  border: 2px solid #F4F5F6;
  padding-left: 32rpx;
}
// 公共弹窗样式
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
    }
  }
}
.container {
  min-height: 600rpx;
  background: #f8f9fd;
  padding: 30rpx 40rpx 31rpx;
  width: 100%;
  box-sizing: border-box;
  .list-card {
    //height: 430rpx;
    box-sizing: border-box;
    padding: 30rpx;
    background: #FFFFFF;
    border-radius: 12rpx;
    width: 100%;
    .sub-title {
      line-height: 23rpx;
      font-size: 24rpx;
      color: #7C807D;
    }
    .header-info {
      display: flex;
      justify-content: space-between;
      .name {
        line-height: 27rpx;
        font-weight: bold;
        font-size: 28rpx;
      }
      .text {
        &.del {
          color: #E8503A;
        }
        &.freeze {
          color: #F49A1B;
        }
        &.efficient {
          color: #0789E9;
        }
      }
      .action-btn {
        width: 100rpx;
        height: 50rpx;
        line-height: 50rpx;
        border-radius: 25rpx;
        box-sizing: border-box;
        text-align: center;
        font-size: 20rpx;
        color: #FFFFFF;
        &.del {
          background: #E8503A;
        }
        &.del.grey {
          width: 120rpx;
          background: #8f9298;
        }
        &.freeze {
          background: #F49A1B;
        }
        &.thaw {
          background: #0AB27D;
        }
      }
    }
    .main-info {
      display: flex;
      align-items: center;
      margin-bottom: 29rpx;
      .avatar {
        margin-right: 30rpx;
      }
      .data {
        .num {
          line-height: 40rpx;
          font-weight: 400;
          font-size: 44rpx;
          color: #292929;
          margin-top: 16rpx;
        }
        .unit {
          font-size: 24rpx;
          color: #9FA4A0;
        }
      }
    }
    .info-item {
      display: flex;
      flex-direction: column;
      .item {
        &:not(:first-child) {
          margin-top: 28rpx;
        }
        display: flex;
        justify-content: space-between;
        .label {
          line-height: 23rpx;
          font-size: 24rpx;
          color: #9FA4A0;
        }
        .total {
          line-height: 25rpx;
          font-size: 32rpx;
          color: #333333;
        }
        .value {
          line-height: 19rpx;
          font-size: 24rpx;
          color: #222222;
        }
        .grey {
          line-height: 22rpx;
          font-weight: 400;
          font-size: 24rpx;
          color: #9FA4A0;
        }
      }
    }
  }
}
.list {
  width: 100%;
  height: 100%;
  background-image: url('@/static/img/bg/mine_bg.png');
  background-repeat: no-repeat;
  background-size: contain;
  @extend .f-r;
}
page {
  @extend .f-r;
  position: relative;
  background: #f8fafd;
}
.outer {
  padding: 40rpx;
  .card {
    background: white;
    border-radius: 12rpx;
  }
}
.tab-box {
  //background-color: #FDFDFD;
  display: flex;
  justify-content: space-between;
  padding: 0 39rpx;
  background-image: url('src/static/img/bg/record-tab-bg.png');
  background-repeat: no-repeat;
  background-size: cover;
  border-top-left-radius: 30rpx;
  border-top-right-radius: 30rpx;
  //border-bottom: #F3F3F3 2rpx solid;
  .tab-item {
    position: relative;
    height: 56rpx;
    padding-top: 30rpx;
    font-size: 22rpx;
    color: #9fa4a0;
    &.active {
      font-weight: bold;
      color: $dark-green;
    }
    &.active::before {
      position: absolute;
      bottom: 0rpx;
      left: 50%;
      width: 32rpx;
      height: 8rpx;
      content: '';
      background: #00807d;
      border-radius: 4rpx;
      transform: translate(-50%);
    }
  }
}

</style>
