<route lang="json5" type="page">
{
  layout: 'tabbar',
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '个人中心',
  },
}
</route>
<script setup lang="ts">
import MIcon from '@/components/mIcon.vue'
import { ref } from 'vue'
import {navigateByUrl, switchTab, xRlaunch} from '@/tool/navigate'
import XNavigator from '@/components/xNavigator.vue'
import {checkTokenAPI, getBindInfoAPI, getFileAPI, getInfoAPI, inviteAPI, searchAPI} from '@/service/user'
import { useToast } from 'wot-design-uni'
import {copyToClipboard, setLocal, showToastCustom} from '@/utils'
import XAvatar from '@/components/xAvatar/index.vue'
import { useUserStore } from '@/store'
import { tabbarStore } from '@/components/fg-tabbar/tabbar'
import { appDataConfig } from '@/data/appDataConfig'
import { monetaryUnit } from '@/config/data'
import { getBindSafe } from '@/config/logic'
import {useIngOrder} from "@/store/ingOrder";

const useUser = useUserStore()
onShow(() => {
  console.log(useUser, '用户信息===')
})
const menuList = [
  '我的' + monetaryUnit,
  '收款方式',
  '钱包设置',
  '安全中心',
  '系统消息',
  '安全密码',
  '官方公告',
]
const menuList2 = ['关于我们', '隐私协议']
const visiable = ref(false)
const isBind = ref(false)
const userData: UserInfoT = reactive({
  user_id: 'xxxxx',
  avatar: '0',
  nick_name: 'XXXXX',
  id_card: '',
  real_name: '',
  role: '',
  type: '',
  exp_times: '',
  balance: 0,
})
const avatarObj = ref({})
// 获取用户信息
const getUserData = async () => {
  // const res = await getInfoAPI()
  // if (res.code === 200) {
  //   userData.nick_name = res.data.user.nick_name
  //   userData.avatar = res.data.user.avatar
  //   userData.user_id = res.data.user_id
  //   isBind.value = res.data.g2fa
  //   const _res = await getFileAPI({ ids: userData.avatar })
  //   avatarObj.value = _res.data
  //
  //   if (!Object.entries(_res.data).length) {
  //     avatarObj.value = [0]
  //   } else {
  //     userData.avatar = avatarObj.value[userData.avatar].url
  //   }
  // }
  setLocal('user_id', useUser.userInfo.user_id)
}
const handleClickMenu = (title) => {
  if (title === '我的' + monetaryUnit) {
    navigateByUrl('记录')
    return
  }
  if (title === '安全中心' || title === '收款方式') {
    if (!bindFlag.value || !useUser.userInfo.secret_password) {
      show2.value = true
      return
    }
    navigateByUrl(title, { bindState: useUser.userInfo.g2fa })
    return
  }
  if (title === '安全密码') {
    if (!bindFlag.value) {
      show3.value = true
      return
    }
  }
  navigateByUrl(title)
}
const handleTo = () => {
  navigateByUrl('验证设置', { codeUrl: codeUrl.value, bindState: bindState.value })
}
const mobile = ref('')
const toast = useToast()
const codeUrl = ref('')
const bindState = ref(false)
const handleLogOut = () => {
  useUser.clearUserInfo()
  navigateByUrl('登录')
}
const ingOrder = useIngOrder()
onShow(async () => {
  await getUserData()
  // 进入该页面默认绑定了游戏账号
  bindFlag.value = true
  ingOrder.setPage(2)
})
const showSuccess = ref(false)
const handleToDetail = () => {
  switchTab('记录')
  tabbarStore.setCurIdx(0)
}
const show3 = ref(false)
const bindFlag = ref(true)
const safeFlag = ref(false)
const show2 = ref(false)
const handleToGame = async () => {
  const res = await checkTokenAPI()
  navigateByUrl('游戏')
}
</script>

<template>
  <view class="userCenter">
    <x-navigator :title="'个人中心'" :show-action="false"/>
    <view
      class="topSection"
      style="padding: 0 40rpx"
      @click="navigateByUrl('个人信息', { userId: userData.user_id })"
    >
      <XAvatar
        v-for="(item, index) in 1"
        :key="index"
        :size="124"
        :url="useUser.avatar"
      />
      <view class="userContent" ml-15rpx>
        <view class="top">
<!--          {{ useUser.userInfo.user }}-->
          <text text-36rpx fw-700>{{ useUser.userInfo.user.nick_name }}</text>
        </view>
        <view class="bottom">
          <text style="margin-right: 7rpx" text-24rpx>UID:{{ useUser.userInfo.user_id }}</text>
          <m-icon
            @click.stop="copyToClipboard(useUser.userInfo.user_id)"
            :src="'/static/img/icon/copy_icon2.png'"
            :siez="36"
            style="position: relative; bottom: 3rpx"
          />
        </view>
      </view>
    </view>
    <view class="outer" style="padding: 0 20px; margin-top: 50rpx">
      <view class="menu" style="padding-right: 20rpx">
        <view
          class="m-item"
          v-for="(item, index) in menuList"
          :key="item"
          @click="handleClickMenu(item)"
        >
          <m-icon
            :src="`/static/img/icon/m1-${index + 1}.png`"
            :size="46"
            style="position: absolute; left: 65rpx"
            v-if="index !== 6"
          />
          <m-icon
            v-else
            :src="`/static/img/icon/m1-${index + 1}.png`"
            :size="36"
            style="position: absolute; left: 73rpx"
          />
          <view class="title">{{ item }}</view>
          <m-icon :src="'/static/img/icon/arrowRight_icon.png'" :size="36" style="right: 57rpx" />
        </view>
      </view>
      <view class="game" @click="handleToGame"></view>
      <view class="menu" mt-20rpx style="padding-right: 20rpx">
        <view
          class="m-item"
          v-for="(item, index) in menuList2"
          :key="item"
          @click="handleClickMenu(item)"
        >
          <m-icon
            :src="`/static/img/icon/m2-${index + 1}.png`"
            :size="46"
            style="position: absolute; left: 65rpx"
          />
          <view class="title">{{ item }}</view>
          <m-icon :src="'/static/img/icon/arrowRight_icon.png'" :size="36" style="right: 57rpx" />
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
        <view class="title" v-if="!bindFlag && !useUser.userInfo.secret_password">未绑定游戏账号</view>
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
                <text v-if="bindFlag && !useUser.userInfo.secret_password">安全密码</text>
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
    <wd-popup
      v-model="show3"
      class="modal"
      :close-on-click-modal="true"
      :custom-style="`width:620rpx;background: transparent;`"
      :z-index="99999"
    >
      <view
        class="modal-content"
        style="height: 420rpx; background-color: white; border-radius: 30rpx"
      >
        <view class="title">未绑定游戏账号</view>
        <view class="info" style="text-align: center" text-26rpx>
          <view>
            <text>
              请前往
              <text
                class="main-blue"
                style="text-decoration: underline"
                @click="
                  () => {
                    show3 = false
                    navigateByUrl('账户详情')
                  }
                "
              >
                <text>绑定中心</text>
              </text>
              绑定
            </text>
          </view>
        </view>
        <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
          <view class="btn btn-bg-grey" @click="show3 = false">取消</view>
          <view
            class="btn"
            @click="
              () => {
                show3 = false
                navigateByUrl('账户详情')
              }
            "
          >
            确定
          </view>
        </view>
      </view>
    </wd-popup>
    <wd-toast />
  </view>
</template>

<style lang="scss">
@import '../../uni';
.game {
  background: url("@/static/img/bg/game-ts.jpg");
  background-size: cover;
  border-radius: 12px;
  height: 170rpx;
  width: 100%;
  margin: 17rpx 0;
}
page {
  background-color: #f6f8fb;
  @extend .f-r;
}
.top-content {
  position: absolute;
  z-index: 1000;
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
.success {
  &.content {
    display: flex;
    flex-direction: column;
    align-items: center;
    background-color: white;
    background-image: url('@/static/img/bg/green_bg.png');
    background-repeat: no-repeat;
    background-size: cover;
    border-radius: 12rpx;
    .success-icon {
      position: relative;
      margin-top: 45rpx;
    }
    .warn-icon {
      position: relative;
      margin-top: 45rpx;
    }
    .tips {
      margin-top: 40rpx;
      font-size: 30rpx;
      line-height: 61rpx;
      color: #000000;
      .nick_name {
        color: #0ea38c;
        text-decoration: underline;
      }
      .number {
        color: #c61b1b;
      }
    }
    .confirm {
      width: 520rpx;
      margin-top: 91rpx;
      margin-bottom: 33rpx;
      line-height: 72rpx;
      color: white;
      text-align: center;
      vertical-align: center;
      background: #0ea38c;
      border-radius: 12rpx;
    }
  }
}

.userCenter {
  background-image: url('@/static/img/bg/mine_bg.png');
  background-repeat: no-repeat;
  background-size: contain;
  .add_sub {
    &.content {
      display: flex;
      flex-direction: column;
      align-items: center;
      background-image: url('@/static/img/bg/green_bg.png');
      background-size: cover;
      border-radius: 30rpx;
      .header {
        position: relative;
        display: flex;
        width: 100%;
        height: 149rpx;
        padding-top: 40rpx;
        .l {
          padding-left: 26rpx;
          .l-t {
            font-size: 34rpx;
            font-weight: 400;
            line-height: 61rpx;
            color: #000000;
          }
          .l-b {
            font-size: 26rpx;
            line-height: 61rpx;
            color: #086254;
            .nick_name {
              color: #fa1e1e;
            }
          }
        }
      }
      .ipt-box {
        display: flex;
        justify-content: center;
        width: 100%;
        height: 71rpx;
        margin-top: 31rpx;
        margin-bottom: 31rpx;
        font-size: 24rpx;
        .confirm {
          align-items: center;
          width: 183rpx;
          line-height: 65rpx;
          color: white;
          text-align: center;
          background: #0ea38c;
          border-radius: 32rpx;
        }

        .inner {
          display: flex;
          align-items: center;
          width: 90%;
          padding-left: 37rpx;
          line-height: 71rpx;
          vertical-align: center;
          background: white;
          border-radius: 35rpx;
          .r-action {
            position: absolute;
            right: 45rpx;
          }
        }
      }
    }
    .confirm-add {
      align-items: center;
      width: 520rpx;
      margin-top: 90rpx;
      margin-bottom: 31rpx;
      line-height: 72rpx;
      color: white;
      text-align: center;
      background: #cecece;
      border-radius: 12rpx;
      &.canAdd {
        background-color: #0ea38c;
      }
    }
    .item-box {
      display: flex;
      justify-content: space-between;
      .item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        padding: 35rpx;
        background-color: white;
        border-radius: 12rpx;
        .l {
          display: flex;
          align-items: center;
        }
        .content {
          .t {
            font-size: $small-size;
          }
          .b {
            display: flex;
            align-content: space-between;
            line-height: 30rpx;
            .wechat {
              font-size: 18rpx;
              color: #64c144;
            }
            .gold {
              font-size: 18rpx;
              color: #f4aa29;
            }
          }
        }
        .turn-out-btn {
          align-items: center;
          width: 159rpx;
          font-size: 24rpx;
          line-height: 59rpx;
          color: white;
          text-align: center;
          background-color: $btn-green;
          border-radius: 12rpx;
        }
      }
    }
  }
  .topSection {
    display: flex;
    align-items: center;
  }

  .top {
    display: flex;
    margin-bottom: 12rpx;
    font-size: $middle-size;
  }
  .bottom {
    display: flex;
    align-items: center;
    font-size: $small-size;
    line-height: 25rpx;
  }
  .avatar {
    width: 124rpx;
    height: 124rpx;
    margin-right: 23rpx;
    border-radius: 50%;
  }
  .detail {
    position: absolute;
    bottom: 37rpx;
    left: 73rpx;
    display: flex;
    flex-direction: column;
    color: white;
    .number {
      margin-bottom: 27rpx;
      font-size: 48rpx;
    }
    .title {
      display: flex;
      align-items: center;
      width: 100rpx;
      height: 25rpx;
      font-size: 24rpx;
      line-height: 25rpx;
    }
  }
  .menu {
    padding-left: 100rpx !important;
    background-color: white;
    border-radius: 23rpx;
    .m-inner {
      background-color: white;
    }
    .m-item {
      display: flex;
      align-items: center;
      padding: 38rpx 0rpx 28rpx;
      //border-bottom: 2rpx solid #ececec;
      .title {
        //margin-left: 24rpx;
        width: 90%;
        font-size: 28rpx;
        line-height: 24rpx;
        vertical-align: center;
        &:last-child {
          border-bottom: none;
        }
      }
    }
    .logOut {
      position: absolute;
      top: 1300rpx;
      left: 0;
      display: flex;
      justify-content: center;
      width: 100vw;
    }
    .logoutBtn {
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      //padding: 20rpx;
      width: 572rpx;
      height: 86rpx;
      background: #f4f5f6;
      //width: 60vw;
      border-radius: 12rpx;
      .btn-content {
        display: flex;
        align-items: center;
        font-size: 24rpx;
        color: #7c807d;
      }
    }
  }
}

.close-icon {
  position: absolute;
  top: -70rpx;
  right: 0;
  z-index: 9999999999999;
}
</style>
