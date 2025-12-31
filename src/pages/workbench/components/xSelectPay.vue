<script setup lang="ts">
// 列表数据
// 是否单选
// 选择之后触发事件返回数据
defineOptions({
  name: 'xSelectPay'
})
const props = defineProps({
  status: {
    type: Number,
  },
  list: {
    type: Array,
    default: () => [],
  },
  type: {
    type: Number,
    default: 0,
  },
  isSingle: {
    type: Boolean,
    default: false,
  },
  isCancel: {
    type: Boolean,
    default: false,
  },
})
const checkList = ref([])
const id = ref('')
const emit = defineEmits(['sChange', 'handleClose'])
const handleCheck = (e, _id: string, canCheck) => {
  checkList.value = []
  id.value = _id
  const delIndex = checkList.value.findIndex((item) => item === _id)
  if (delIndex === -1) {
    checkList.value.push(_id)
  } else {
    checkList.value.splice(delIndex, 1)
  }
  confirm()
}
const confirm = () => {
  const detailList = []
  detailList.push(props.list.filter(item => item.id === checkList.value[0][0]))
  emit('sChange', [toRaw(checkList.value), props.type[0]])
  // emit('handleClose')
}
</script>

<template>
  <view class="contain" style="background: white; padding: 0rpx 35rpx 32rpx;">
  <scroll-view class="container" :scroll-y="true" >
    <view style="padding: 0 10rpx;margin-bottom: 31rpx;">
      <view style="height: 2rpx;background: #F2F2F2;"></view>
    </view>
    <view class="select-item" v-for="item in list" @click="handleCheck($event, item.id, checkList.findIndex((aitem) => aitem === item.id) !== -1 ? 'active' : 'inactive')">
      <view
          class="l"
          :class="checkList.findIndex((aitem) => aitem === item.id) !== -1 ? 'active' : 'inactive'"
          style="flex-shrink: 0"
      >
        <view class="a-i"></view>
      </view>
      <view class="r" style="position:relative;">
        <image
            style="position: relative;width: 415rpx;"
            :src="`/static/img/icon/pay-bg${[1, 2][type]}.png`"
            mode="widthFix"
        />
        <image
            :src="`/static/img/icon/pay${[1, 2][type]}_s.png`"
            style="
              left: 25rpx;
              flex-shrink: 0;
              position:absolute;"
            :style="{
                width: ['36rpx', '34rpx'][type],
                height: ['36rpx', '22rpx'][type],
                top: ['20rpx', '30rpx'][type]
            }"
        />
        <view class="p-name"
              style="
                    position:absolute;
                    top: 25rpx;
                    left: 81rpx;
"
        >{{ {1 : item.real_name, 2: item.bank_name}[item.type] }}</view>
        <view class="card_number"
              style="
                    position:absolute;
                    top: 81rpx;
                    left: 25rpx;
"
        >
          {{ item.card_number }}
        </view>
      </view>
    </view>
  </scroll-view>
  </view>

</template>

<style scoped lang="scss">
.select-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
  .p-name {
    font-weight: bold;
    font-size: 28rpx;
    color: #FFFFFF;
    line-height: 26rpx;
  }
  .card_number {
    font-weight: bold;
    font-size: 24rpx;
    color: #FFFFFF;
    line-height: 26rpx;
  }
  .l {
    width: 36rpx!important;
    height: 36rpx!important;
    box-sizing: border-box;
    flex-shrink: 0;
    display: inline-block;
    margin-right: 15rpx;
    &.inactive {
      border: 2rpx solid #999999;
      border-radius: 50%;
    }
    &.active {
      border: 2rpx solid #00807D;
      padding: 6rpx;
      border-radius: 50%;
      .a-i {
        width: 100%;
        height: 100%;
        box-sizing: border-box;
        background: #00807D;
        border-radius: 50%;
      }
    }
    //margin-right: 8rpx;
  }
  .r {
    display: inline-block;
  }
}
</style>
