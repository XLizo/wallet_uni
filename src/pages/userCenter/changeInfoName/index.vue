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
import {changeNicknameAPI, getInfoAPI} from '@/service/user'
import { useToast } from 'wot-design-uni'
import { back } from '@/tool/navigate'
import XForm from "@/components/xForm.vue";
import {useUserStore} from "@/store";
const nickName = ref('')
const toast = useToast()
const useUser = useUserStore()
const handleChange = async (param) => {
  const res = await changeNicknameAPI({ ...param })
  if (res.code === 200) {
    toast.success('修改成功')
    const res = await getInfoAPI()
    if (res.code === 200) {
      useUser.upgradeUserInfo(res.data)
    }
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
    <x-form
        :btn-text="'完成'"
        :c-form="'nickname'"
        @submit="handleChange"
        :is-bottom="true"
        :no-label="true"
    />
  </view>
  <wd-toast />
</template>

<style lang="scss">
@import '../../../uni';
page {
  @extend .f-r;
  background: white;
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
