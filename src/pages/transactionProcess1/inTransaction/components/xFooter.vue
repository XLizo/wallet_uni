<script setup>
import MIcon from '@/components/mIcon.vue'

defineOptions({
  name: 'XFooter',
})
const prop = defineProps({
  status: {
    type: Number,
    default: 0, // 0 入 1 出
  },
  type: {
    type: Number,
    default: 0,
  },
  isFinal: {
    type: Boolean,
    default: false,
  },
  isComplaint: {
    type: Boolean,
    default: false,
  },
  isLike: {
    type: Boolean,
  },
  orderStatus: {
    type: String,
  },
  canPraise: {
    type: Boolean,
  },
  canFinal: {
    type: Boolean,
  },
  isPraise: {
    type: Number,
  },
  isServer: {
    type: Boolean,
  },
})
// 角色
const roleTxt = prop.isServer ? '服务商' : '用户'
// 右侧按钮文本
const btnTxt = () => {
  const status = prop.status
  const type = prop.type
  const isFinal = prop.isFinal
  if (isFinal) {
    if (prop.isComplaint) {
      return '取消投诉并放行'
    }
    if (Number(prop.orderStatus) === 1) {
      if (prop.canPraise && !prop.isPraise) {
        return '点赞商家'
      }
      if (!prop.canPraise && prop.isPraise) {
        return '已点赞'
      }
    }

    return '联系客服'
  }
  if (status) {
    return [`等待${roleTxt}付款`, '已收款放行'][type]
  } else {
    return ['我已完成付款', '等待放行'][type]
  }
}
// 右侧按钮样式
const rightBtn = () => {
  const status = prop.status
  const type = prop.type
  let classStr
  if (prop.isPraise) {
    return 'in-active'
  }
  // 完成阶段
  if (prop.canFinal) {
    classStr += ' small'
    return classStr
  }
  if (prop.isFinal) {
    return ''
  }
  // 买家已付款
  classStr = (!status && type) || (status && !type) ? 'in-active' : ''
  if (prop.isComplaint && !prop.isFinal) {
    classStr += ' small'
  }
  return classStr
}

// 右侧按钮事件
const emit = defineEmits(['click-right', 'click-left'])
const handleRight = () => {
  // const status = prop.status
  // const type = prop.type
  // 买家 点击已付款
  const txt = btnTxt()
  if (
    txt === '我已完成付款' ||
    txt === '取消投诉并放行' ||
    txt === '点赞商家' ||
    txt === '联系客服' ||
    txt === '已收款放行'
  ) {
    emit('click-right', true)
  }
}
// 可投诉类型
const typeOfComplaint = [' 实名异常投诉', '未收款投诉'][prop.status]
// 投诉按钮
const handleComplaint = () => {
  emit('click-left', true)
}
</script>

<template>
  <view class="footer">
    <view class="btn-box common-b-btn-box" :class="(status && type) || canFinal ? 'inner-p' : ''">
      <!--      等待放行 和等待商家付款时 按钮不可用-->
      <!--      买家未付款 投诉-->
      <!--      卖家付款前 投诉-->
      <view
        class="other-btn"
        v-if="(((status && type) || (!status && !type)) && isComplaint) || canFinal"
        @click="handleComplaint"
      >
        <text v-if="canFinal">取消投诉并放行</text>
        <text v-else>{{ typeOfComplaint }}</text>
      </view>
      <view
        v-if="!isFinal || canPraise || (isFinal && Number(orderStatus) === 2)"
        class="btn"
        :class="rightBtn()"
        @click="handleRight"
        style="display: flex; justify-content: center"
      >
        <m-icon
          v-if="canPraise || isPraise"
          :src="`/static/img/icon/${isLike ? 'in-like' : 'like'}.png`"
          :size="36"
          style="position: relative; bottom: 3rpx; margin-right: 15rpx"
        />
        <view>{{ btnTxt() }}</view>
      </view>
      <view
        v-else
        class="btn"
        :class="rightBtn()"
        @click="handleRight"
        style="display: flex; justify-content: center"
      >
        <m-icon
          v-if="canPraise || isPraise"
          :src="`/static/img/icon/${isPraise ? 'in-like' : 'like'}.png`"
          :size="36"
          style="position: relative; bottom: 3rpx; margin-right: 15rpx"
        />
        <view>{{ btnTxt() }}</view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../../../../uni';
.footer {
  position: fixed;
  bottom: 0;
  display: flex;
  justify-content: center;
  width: 100%;
  padding: 24rpx 0;
  background-color: white;
}
.other-btn {
  width: 236rpx;
  height: 88rpx;
  line-height: 88rpx;
  color: white;
  text-align: center;
  background: #ff980e;
  border-radius: 44rpx;
}
// 间距
.inner-p {
  justify-content: space-evenly !important;
}
.common-b-btn-box {
  justify-content: space-evenly;
}
</style>
