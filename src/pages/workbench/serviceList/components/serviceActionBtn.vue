<script setup lang="ts">
import {enumMap} from "@/data/enums/enums";

defineOptions({
  name: 'ServiceActionBtn'
})
const props = defineProps({
  item: Object
})
const emit = defineEmits(['showModel'])
// 操作原因map
const MerchantStatus = enumMap.unionEnum.MerchantStatus
const UnionMerchantExitStatus = enumMap.unionEnum.UnionMerchantExitStatus
// 各个按钮展示需要满足的条件
const btnCanShowCondition = {
  'del': {
    name: '取消',
    merchantStatus: ['FREEZE'], // 冻结
    unionMerchantExitStatus: ['REVOKE', 'REJECT', null] // 撤销, 拒绝
  },
  'freeze': {
    name: '冻结',
    merchantStatus: ['NORMAL'], // 正常
    unionMerchantExitStatus: []
  },
  'thaw': {
    name: '解冻',
    merchantStatus: ['FREEZE'],
    unionMerchantExitStatus: []
  },
  'revoke': {
    name: '撤销',
    merchantStatus: ['FREEZE'],
    unionMerchantExitStatus: ['APPLICATION']
  },
  'reject': {
    name: '被拒绝',
    merchantStatus: ['FREEZE'],
    unionMerchantExitStatus: ['REJECT']
  }
}
// 返回要显示的按钮
const renderStatus = (merchantStatus, unionMerchantExitStatus) => {
  const curStatus = []
  Object.entries(btnCanShowCondition).forEach(item => {
    if (
        // 第一条件判断
        item[1].merchantStatus[0] === MerchantStatus[merchantStatus]
        &&
        (
            (
                // 包含第二条件
                item[1].unionMerchantExitStatus.includes(UnionMerchantExitStatus[unionMerchantExitStatus])
                // 或者所需要的第二条件为空 同时 第二条件也为空
                || item[1].unionMerchantExitStatus.includes(null) && !unionMerchantExitStatus
            )
            ||
            // 不需要满足第二条件 同时 没有第二条件
            (item[1].unionMerchantExitStatus.length === 0 && !unionMerchantExitStatus)
        )
    ) {
      curStatus.push(item[0])
    }
  })
  return curStatus
}
const handleShowModel = (status, user_id, id, reject_desc, union_exit_id) => {
  console.log('click')
  emit('showModel', {status, user_id, merchant_id:id ,applyId: union_exit_id, reject_desc, })
}
const btnProp = {
  'del': {
    text: '取消',
    action: async () => {

    }
  },
  'freeze': {
    text: '冻结',
    action: async () => {

    }
  },
  'thaw': {
    text: '解冻',
    action: async () => {

    }
  },
  'revoke': {
    text: '撤销取消',
    action: async () => {

    }
  },
  'reject': {
    text: '拒绝原因',
    action: async () => {

    }
  }
}
// 删除不需要的数组内容
const delOther = (arr, value) => {
  if (arr.includes(value)) {
    console.log('true')
    arr.splice(arr.findIndex(item => item === 'reject'), 1)
    return arr
  } else {
    return arr
  }
}
</script>

<template>
  <view class="btn">
<!--    文字-->

    <view
        ml-20rpx
        v-for="(btn, index) in delOther(renderStatus(item.status, item.union_exit && item.union_exit.status), 'reject')"
        :key="index"
        class="action-btn"
        :class="btn"
        @click="handleShowModel(btn, item.user_id, item.id, item.union_exit && item.union_exit.reject_desc, item.union_exit && item.union_exit.id)"
    >
      {{ btnProp[btn].text }}
    </view>
    <image
        v-if="renderStatus(item.status, item.union_exit && item.union_exit.status).includes('reject')"
        mode="widthFixed" src="/static/img/icon/error-icon.png"
        @click="handleShowModel('reject', item.user_id, item.id, item.union_exit && item.union_exit.reject_desc,  item.union_exit && item.union_exit.id)"
        style="width: 32rpx;height: 32rpx;position:relative;top: 10rpx;right: -10rpx"/>
  </view>
</template>

<style lang="scss">
.btn {
  display: flex;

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
  &.revoke {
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
</style>
