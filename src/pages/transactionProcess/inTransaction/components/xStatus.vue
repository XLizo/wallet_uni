<script setup lang="ts">
import MIcon from '@/components/mIcon.vue'
import {
  copyToClipboard,
  formatCurrency,
  parseStempISO,
  parseTimesStr,
  parseTimesTemp,
} from '@/utils'
import { appDataConfig } from '@/data/appDataConfig'
import { monetaryUnit } from '../../../../config/data'
import { useUserStore } from '@/store'

defineOptions({
  name: 'Xstatus',
})

const comData = appDataConfig
// 兑入兑出状态
const prop = defineProps({
  orderInfo: {
    type: Object,
  },
  countdownNumber: {
    type: Number,
  },
  countDown: {
    type: String,
  },
  status: {
    // 兑入 0 兑出 1
    type: String,
    default: '1',
  },
  type: {
    type: Number,
    default: 0, // 0 未放行 400 投诉 500 取消 200 完成
  },
  isFinal: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Object,
  },
  orderStatus: {
    type: Number,
  },
  isServer: {
    type: Boolean,
  },
})
// 角色
const roleTxt = prop.isServer ? '服务商' : '用户'
console.log(prop.orderStatus, '订单状态')
const content = () => {
  const i = Number(prop.status)
  const type = prop.type
  return {
    title: [
      {
        0: '订单已生成',
        1: '等待放行',
      }[type],
      {
        0: `等待${roleTxt}付款`,
        1: `${roleTxt}标记已付款`,
      }[type],
    ][i],
    topTips: [
      {
        0: '倒计时结束后订单将自动取消',
        1: `若${roleTxt}未及时放行倒计时结束后系统将自动放行`,
      }[type],
      {
        0: `倒计时结束后若${roleTxt}未付款则订单自动取消`,
        1: '倒计时结束后将自动放行未收到款请尽快点击',
      }[type],
    ][i],
    moreTitle: [
      {
        0: '服务商收款信息',
        1: '用户收款信息',
      }[Number(!prop.isServer)],
      {
        0: '服务商信息',
        1: '用户信息',
      }[Number(!prop.isServer)],
    ][i],
    moreName: [
      {
        0: '姓名',
        1: `${roleTxt}昵称`,
      }[type],
      `${roleTxt}昵称`,
    ][i],
    contactInformationName: [
      {
        0: '联系方式',
        1: `${roleTxt}电话`,
      }[type],
      `${roleTxt}电话`,
    ][i],
  }
}
const userInfo = useUserStore()
const myUserId = userInfo.userInfo.user_id
const finalTxt = {
  1: '订单已完成',
  2: '订单异常投诉', // 商人投诉后展示
  3: '实名异常，服务商投诉', // 兑出投诉
  4: '未收款投诉', // 兑入投诉
  5: '订单已取消', // 超时 或投诉成功 -- 支付截至
  6: '成单中',
}
const finalDetailTxt = {
  3: '请联系客服，否则将影响您的账号使用。',
  4: '商家标记未收到付款，请与商家联系协商沟通确认。',
}
const isWaiting = '成单中'
// eslint-disable-next-line vue/no-dupe-keys
const iconSize = ref(0)
const iconStatus = (num) => {
  if (num === 1 || num === 6) {
    iconSize.value = 192
    return 'success_icon'
  } else if (num !== 5) {
    iconSize.value = 118
    return 'warn_icon'
  } else {
    iconSize.value = 130
    return 'error_icon'
  }
}
</script>

<template>
  <view class="x-status">
    <view class="card">
      <view v-if="!isFinal" class="item">
        <view class="left">
          <view class="title">{{ content().title }}</view>
          <view class="normal-text" v-if="!(Number(status) && Number(type))">
            {{ content().topTips }}
          </view>
          <view class="normal-text" v-if="Number(status) && Number(type)">
            {{ content().topTips }}
            <text style="color: #e8513b">投诉</text>
            按钮
          </view>
        </view>
        <view class="right">
          <view class="outer" style="position: relative">
            <m-icon
              class="await"
              :src="'/static/img/icon/circle.png'"
              :size="109"
              style="position: absolute"
            />
            <view class="inner">{{ countDown }}</view>
          </view>
        </view>
      </view>
      <!--      结算状态-->
      <view v-else class="final" mb-82rpx>
        <m-icon
          mb-40rpx
          :src="`/static/img/icon/${iconStatus(orderStatus)}.png`"
          style="position: relative"
          :size="iconSize"
        />
        <view class="title">
          <text>{{ finalTxt[orderStatus] }}</text>
          <!-- <text v-else>{{ finalTxt[orderStatus] }}</text> -->
        </view>
        <view class="tips" v-if="orderStatus === 3 || orderStatus === 4">
          {{ finalDetailTxt[orderStatus] }}
        </view>
      </view>
      <!--      兑入-->
      <view v-if="prop.status === '0'" mt-39rpx>
        <view v-if="type" class="item-title">
          <text class="main-green" mr-5rpx>兑入</text>
          <text>{{ monetaryUnit }}</text>
        </view>
        <view v-if="!type && !isFinal" class="item-content">
          <view class="ipt-box" mt-30rpx>
            <view
              class="ipt bold-num"
              placeholder-style="font-size: 28rpx;color: #cacaca;font-weight: 400;"
            >
              {{ formatCurrency(Number(orderInfo.number)) }}
            </view>
            <view class="r-unit">
              <text class="main-grey" text-28rpx mr-20rpx>{{ monetaryUnit }}</text>
              <!--              <text class="main-green">全部</text>-->
            </view>
          </view>
        </view>
        <!--        订单确认展示-->
        <view v-if="!type">
          <view class="item" mt-41rpx>
            <view class="sub-title">总额:</view>
            <view class="detail">
              <text v-if="!isFinal" class="price-num">
                {{ formatCurrency(Number(orderInfo.price * orderInfo.number)) }} CNY
              </text>
              <text v-else class="price-num">
                ¥ {{ formatCurrency(Number(orderInfo.price * orderInfo.number)) }}
              </text>
              <m-icon
                :src="'/static/img/icon/copy_icon.png'"
                :size="29"
                style="position: relative"
                @click="copyToClipboard(orderInfo.price * orderInfo.number)"
              />
            </view>
          </view>
          <view class="item" mt-39rpx>
            <view class="sub-title">数量:</view>
            <view class="detail">
              <text>{{ formatCurrency(orderInfo.number) }} {{ monetaryUnit }}</text>
            </view>
          </view>
          <view class="item" mt-39rpx>
            <view class="sub-title">单价:</view>
            <view class="detail">
              <text v-if="!isFinal">{{ formatCurrency(Number(orderInfo.price)) }} CNY</text>
              <text v-else>¥ {{ formatCurrency(Number(orderInfo.price)) }}</text>
            </view>
          </view>
          <view class="item" mt-66rpx>
            <view class="sub-title">订单号:</view>
            <view class="detail">
              <text mr-8rpx>{{ orderInfo.out_no }}</text>
              <m-icon
                :src="'/static/img/icon/copy_icon.png'"
                :size="29"
                style="position: relative"
                @click="copyToClipboard(orderInfo.out_no)"
              />
            </view>
          </view>
          <view class="item" mt-39rpx>
            <view class="sub-title">交易方式:</view>
            <view class="detail">
              <text mr-8rpx class="main-blue" v-if="Number(orderInfo.collection.type === 1)">支付宝</text>
              <text mr-8rpx v-else style="color: #FFA937;font-size: 26rpx;">{{ orderInfo.collection.bank_name }}</text>
              <!--              <view class="line-blue"></view>-->
              <!--              <text :class="Number(orderInfo.collection.type) ? 'main-blue' : 'bank-color'">-->
              <!--                {{ orderInfo.collection.card_number }}-->
              <!--              </text>-->
            </view>
          </view>
          <view class="item" mt-39rpx v-if="!finalTxt[orderStatus]">
            <view class="sub-title">{{ prop.type == 0 ? '支付截止时间' : '放行截止时间' }}:</view>
            <view class="detail">
              <text>{{ parseTimesTemp(countdownNumber) }}</text>
            </view>
          </view>
        </view>
        <!--        已付款-结算展示-->
        <view v-if="type">
          <view class="item" mt-41rpx>
            <view class="sub-title">总额:</view>
            <view class="detail">
              <text v-if="!isFinal" class="price-num">
                {{ formatCurrency(Number(orderInfo.price * orderInfo.number)) }} CNY
              </text>
              <text v-else class="price-num">
                ¥ {{ formatCurrency(Number(orderInfo.price * orderInfo.number)) }}
              </text>
            </view>
          </view>
          <view class="item" mt-39rpx>
            <view class="sub-title">数量:</view>
            <view class="detail">
              <text>{{ formatCurrency(orderInfo.number) }} {{ monetaryUnit }}</text>
            </view>
          </view>
          <view class="item" mt-39rpx>
            <view class="sub-title">单价:</view>
            <view class="detail">
              <text v-if="!isFinal">{{ formatCurrency(Number(orderInfo.price)) }} CNY</text>
              <text v-else>¥ {{ formatCurrency(Number(orderInfo.price)) }}</text>
            </view>
          </view>
          <view class="border"></view>
          <view class="item" mt-39rpx>
            <view class="sub-title">订单号:</view>
            <view class="detail">
              <text mr-8rpx>{{ orderInfo.out_no }}</text>
              <m-icon
                :src="'/static/img/icon/copy_icon.png'"
                :size="29"
                style="position: relative"
                @click="copyToClipboard(orderInfo.out_no)"
              />
            </view>
          </view>
          <view class="item" mt-39rpx>
            <view class="sub-title">创建时间:</view>
            <view class="detail">
              <text>{{ parseStempISO(orderInfo.created_at) }}</text>
            </view>
          </view>
          <view class="item" mt-39rpx v-if="!finalTxt[orderStatus]">
            <view class="sub-title">{{ prop.type == 0 ? '支付截止时间' : '放行截止时间' }}:</view>
            <view class="detail">
              <text>{{ parseTimesTemp(countdownNumber) }}</text>
            </view>
          </view>

        </view>
      </view>
      <!--      兑出-->
      <view v-if="prop.status === '1'" mt-39rpx>
        <view v-if="type" class="item-title">
          <text class="main-green" mr-5rpx>兑出</text>
          <text>{{ monetaryUnit }}</text>
        </view>
        <view class="item" mt-41rpx>
          <view class="sub-title">总额:</view>
          <view class="detail">
            <text v-if="!isFinal" class="price-num">
              {{ formatCurrency(orderInfo.price * orderInfo.number) }} CNY
            </text>
            <text v-else class="price-num">
              ¥ {{ formatCurrency(orderInfo.price * orderInfo.number) }}
            </text>
          </view>
        </view>
        <view class="item" mt-39rpx>
          <view class="sub-title">数量:</view>
          <view class="detail">
            <text>{{ formatCurrency(orderInfo.number) }} {{ monetaryUnit }}</text>
          </view>
        </view>
        <view class="item" mt-39rpx>
          <view class="sub-title">单价:</view>
          <view class="detail">
            <text v-if="!isFinal">{{ formatCurrency(Number(orderInfo.price)) }} CNY</text>
            <text v-else>¥ {{ formatCurrency(Number(orderInfo.price)) }}</text>
          </view>
        </view>
        <view class="border"></view>
        <view class="item" mt-39rpx>
          <view class="sub-title">订单号:</view>
          <view class="detail">
            <text mr-8rpx>{{ orderInfo.out_no }}</text>
            <m-icon :src="'/static/img/icon/copy_icon.png'" :size="29" style="position: relative" />
          </view>
        </view>
        <view class="item" mt-39rpx>
          <view class="sub-title">创建时间:</view>
          <view class="detail">
            <text>{{ parseTimesStr(orderInfo.created_at) }}</text>
          </view>
        </view>
        <view class="item" mt-39rpx v-if="!finalTxt[orderStatus]">
          <view class="sub-title">{{ prop.type == 0 ? '支付截止时间' : '放行截止时间' }}:</view>
          <view class="detail">
            <text>{{ parseTimesTemp(countdownNumber) }}</text>
          </view>
        </view>
      </view>
    </view>
    <view class="card" mt-20rpx>
      <view class="item-title" mb-53rpx v-if="Number(status) && !isFinal">
        {{ content().moreTitle }}
      </view>
      <!--      <view v-if="!Number(status) && !isFinal">-->
      <!--      最后展示?-->
      <view v-if="!Number(status)">
        <view class="item-title" mb-53rpx v-if="Number(status) && !isFinal">
          {{ content().moreTitle }}
        </view>
        <!-- <view class="item-title" mb-53rpx>
          {{ content().moreTitle }}
        </view> -->
        <view class="item">
          <view class="sub-title">{{ roleTxt }}姓名</view>
          <view class="detail">
            <!--            <text mr-8rpx v-if="!Number(status) && !Number(type)">-->
            <text mr-8rpx>
              {{ orderInfo.collection.real_name }}
            </text>
            <m-icon
              :src="'/static/img/icon/copy_icon.png'"
              :size="29"
              style="position: relative"
              @click="copyToClipboard(orderInfo.collection.real_name)"
            />
          </view>
        </view>
        <view class="item" mt-44rpx>
          <view class="sub-title">{{ content().contactInformationName }}</view>
          <view class="detail">
            <text mr-8rpx>{{ orderInfo.connectionInfo.phone }}</text>
            <m-icon
              :src="'/static/img/icon/copy_icon.png'"
              :size="29"
              style="position: relative"
              @click="copyToClipboard(orderInfo.connectionInfo.phone)"
            />
          </view>
        </view>
        <!--        付款时展示-->
        <view v-if="!(status && type)" class="item" mt-44rpx>
          <view class="sub-title" v-if="Number(orderInfo.collection.type) === 1">支付宝账号:</view>
          <view class="sub-title" v-else>银行卡号:</view>
          <view class="detail">
            <text mr-8rpx>{{ orderInfo.collection.card_number }}</text>
            <view class="qrView"></view>
            <m-icon
              :src="'/static/img/icon/copy_icon.png'"
              :size="29"
              style="position: relative"
              @click="copyToClipboard(orderInfo.collection.card_number)"
            />
          </view>
        </view>
      </view>
      <!--      最后展示?-->
      <!--      <view v-if="Number(status) && !isFinal">-->
      <view v-if="Number(status)">
        <view class="item">
          <view class="sub-title">{{ roleTxt }}昵称:</view>
          <view class="detail">
            <text mr-8rpx>{{ orderInfo.connectionInfo.nick_name }}</text>
            <m-icon
              :src="'/static/img/icon/copy_icon.png'"
              :size="29"
              style="position: relative"
              @click="copyToClipboard(orderInfo.connectionInfo.nick_name)"
            />
          </view>
        </view>
        <view class="item" mt-44rpx>
          <view class="sub-title">{{ roleTxt }}电话:</view>
          <view class="detail">
            <text mr-8rpx>{{ orderInfo.connectionInfo.phone }}</text>
            <m-icon
              :src="'/static/img/icon/copy_icon.png'"
              :size="29"
              style="position: relative"
              @click="copyToClipboard(orderInfo.connectionInfo.phone)"
            />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../../../../uni';
.tips {
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 26rpx;
  color: #9fa4a0;
}
.bold-num {
  font-size: 36rpx !important;
  font-weight: bold !important;
  line-height: 26rpx;
  color: #292929;
}

.final {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.card {
  padding: 33rpx 29rpx;
  background: #ffffff;
  border-radius: 12rpx;
  .item-title {
    font-size: 28rpx;
    font-weight: bold;
    line-height: 26rpx;
    color: #292929;
  }

  .item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .sub-title {
      @extend .main-grey;
    }
    .detail {
      display: flex;
      align-items: center;
      font-size: 24rpx;
      line-height: 26rpx;
      color: #333333;
    }
  }
  .title {
    font-size: 36rpx;
    font-weight: bold;
    line-height: 26rpx;
    color: #292929;
  }
  .normal-text {
    padding-top: 19rpx;
    font-size: 24rpx;
    line-height: 26rpx;
    color: #9fa4a0;
  }
  .r-unit {
    position: absolute;
    right: 30rpx;
  }
  .right {
    .outer {
      position: relative;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 104rpx;
      height: 104rpx;
      border-radius: 50%;
      box-shadow: 0rpx 0rpx 4rpx 0rpx rgba(74, 74, 74, 0.24);
      .inner {
        box-sizing: border-box;
        width: 80rpx;
        font-size: 24rpx;
        line-height: 80rpx;
        color: #e8503a;
        text-align: center;
        vertical-align: center;
        background: #f7fbff;
        border-radius: 50%;
        box-shadow: 0rpx 0rpx 4rpx 0rpx rgba(74, 74, 74, 0.24);
      }
    }
  }
  .ipt-box {
    position: relative;
    display: flex;
    align-items: center;
  }
  .ipt {
    width: 100%;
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
  .border {
    padding-bottom: 27rpx;
    border-bottom: 2rpx solid #f2f2f2;
  }
}
.line-blue {
  width: 6rpx;
  height: 28rpx;
  background: #02a9f1;
  border-radius: 3rpx;
}
.price-num {
  font-size: 32rpx;
}
@keyframes spin {
  0% {
    transform: rotate(0deg); /* 初始状态，无旋转 */
  }
  100% {
    transform: rotate(360deg); /* 结束状态，旋转 360° */
  }
}
.await {
  animation-name: spin; /* 使用定义好的动画名称 */
  animation-duration: 4s; /* 动画持续时间，可按需调整 */
  animation-timing-function: linear; /* 动画速度曲线，此处为匀速 */
  animation-iteration-count: infinite; /* 无限次循环播放动画 */
}
</style>
