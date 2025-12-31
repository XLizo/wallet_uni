<route lang="json5" type="page">
{
style: {
navigationStyle: 'custom',
navigationBarTitleText: '修改昵称',
},
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import { ref } from 'vue'
import { changeNicknameAPI } from '@/service/user'
import { useToast } from 'wot-design-uni'
import { back } from '@/tool/navigate'
const nickName = ref('')
const toast = useToast()
const handleChange = async () => {
  console.log('触发')
  const res = await changeNicknameAPI({ nickname: nickName.value })
  if (res.code === 200) {
    toast.success('修改成功')
    setTimeout(() => {
      back()
    }, 1000)
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
}
</script>

<template>
  <x-navigator :title="'修改昵称'" />
  <view class="outer" style="padding: 35rpx">
    <view class="ipt-box">
      <input
          class="ipt"
          :placeholder="'请输入要修改的昵称'"
          v-model="nickName"
          placeholder-style="font-size: 28rpx;color: #cacaca;"
      />
      <m-icon
          @click="nickName = ''"
          :src="'/static/img/icon/closeCircle_icon.png'"
          class="close-icon-ipt"
          :size="30"
          v-show="nickName.length"
      />
    </view>
    <view class="center">
      <view class="confirm" @click="handleChange">完成</view>
    </view>
  </view>
  <wd-toast />
</template>

<style lang="scss">
@import '../../../uni';
page {
  @extend .f-r;
  background: #ffffff;
}
.ipt-box {
  position: relative;
  display: flex;
  align-items: center;
  height: 71rpx;
  /* padding-left: 35rpx; */
  text-align: left;
  background: #ffffff;
  border-radius: 12rpx;
  .ipt {
    box-sizing: border-box;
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
}

.close-icon-ipt {
  right: 16rpx;
  display: flex;
  align-items: center;
  height: 71rpx;
}
.center {
  display: flex;
  justify-content: center;
}
.confirm {
  position: absolute;
  bottom: 69rpx;
  width: 80%;
  font-size: 32rpx;
  line-height: 88rpx;
  color: white;
  text-align: center;
  vertical-align: center;
  background: linear-gradient(90deg, #09aa8c, #00807d);
  border-radius: 44rpx;
}
</style>
