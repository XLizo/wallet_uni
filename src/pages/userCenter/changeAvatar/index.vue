<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '修改头像',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import { ref } from 'vue'
import XUpload from '@/components/xUpload/index.vue'
import { getFileAPI, getInfoAPI, uploadAvatarAPI } from '@/service/user'
import { useToast, useMessage } from 'wot-design-uni'
import { useUserStore } from '@/store'
import { Base64 } from 'js-base64'
import { back } from '@/tool/navigate'
const action = ref('')
const showUrl = ref('')
const useDefault = ref(false)
onLoad(async (options) => {
  const res = await getInfoAPI()
  showUrl.value = res.data.user.avatar
  if (showUrl.value === '0') {
    useDefault.value = true
  }
  if (showUrl.value !== '0') {
    const _res = await getFileAPI({ ids: res.data.user.avatar })
    showUrl.value = _res.data[showUrl.value].url
  }
})
const useUser = useUserStore()
const url = ref('')
const receive = (param) => {
  url.value = param
}
const token = useUser.userInfo.token

const uploadData = ref('')
const toast = useToast()
const fileList1 = ref<any[]>([])
const srcId = ref('')
async function handleChange1({ fileList: files }) {
  isLoading.value = true
  const res = JSON.parse(files[0].response)
  srcId.value = res.data.id
  fileList1.value = []
  if (res.code === 200) {
    toast.success('上传成功')
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
  showUrl.value = res.data.url
  isLoading.value = false
  console.log(isLoading.value)
}
const isLoading = ref(false)
const saveInfo = async () => {
  if (!srcId.value) {
    toast.error('请先上传头像')
    return
  }
  const res = await uploadAvatarAPI({
    avatar: srcId.value,
  })
  if (res.code === 200) {
    toast.success('保存成功')
    const userInfoRes = await getInfoAPI()
    const avatarId = userInfoRes.data.user.avatar
    const _res = await getFileAPI({ ids: avatarId })
    const avatarUrl = userInfoRes.data.user.avatar === '0' ? '/static/img/default_avatar.png' : Object.values(_res.data)[0].url
    useUser.getAvatar(avatarUrl)

    srcId.value = ''
    back()
  }
}

const messageBox = useMessage()
const beforeUpload = ({ files, resolve }) => {
  resolve(true)
  isLoading.value = true
  console.log('Up')
}
// 请求基准地址
const baseUrl = import.meta.env.VITE_SERVER_BASEURL
</script>

<template>
  <view class="changeAvatar">
    <x-navigator :title="'修改头像'" />

    <!--    custom-preview-class-->
    <view class="center-content">
      <view class="upload">
        <view class="show-img default-icon" v-if="showUrl">
          <m-icon
            :src="useDefault ? '/static/img/default_avatar.png' : showUrl"
            :size="268"
            style="position: relative"
          />
        </view>
        <view
          class=""
          :style="{ visibility: !isLoading ? '.visible' : 'hidden' }"
          style="width: 268rpx; height: 268rpx"
        >
          <wd-upload
            :file-list="fileList1"
            :limit="1"
            :before-upload="beforeUpload"
            :header="{
              token: token,
            }"
            :action="baseUrl + `/app/file/upload_img`"
            @change="handleChange1"
            custom-preview-class="previewImg"
          >
            <template #default>
              <m-icon class="camera-icon" :src="'/static/img/icon/camera_icon.png'" :size="79" />
            </template>
          </wd-upload>
        </view>
        <!--        <x-upload @upload-image="receive" @show-image="receiveShow" @get-upload="handleGet">-->
      </view>
    </view>
    <view class="action">
      <!--      <x-upload-->
      <!--        class="common-btn"-->
      <!--        @get-upload="handleGet"-->
      <!--        @upload-image="receive"-->
      <!--        @show-image="receiveShow"-->
      <!--      >-->
      <!--        从手机相册中选择-->
      <!--      </x-upload>-->
      <view style="box-sizing: border-box; width: 100%; padding: 0 60rpx">
        <view class="common-btn" @click="saveInfo">保存头像</view>
      </view>
    </view>
    <wd-toast />
  </view>
</template>

<style lang="scss">
page {
  background: #f8fafd;
  @extend .f-r;
}
.previewImg {
  width: 268rpx;
  height: 268rpx;
}
.center-content {
  display: flex;
  justify-content: center;
  margin-top: 163rpx;
}
.show-img {
  width: 268rpx;
  height: 268rpx;
  overflow: hidden;
  border-radius: 50%;
}
.upload {
  position: relative;
  width: 268rpx;
  .default-icon {
    position: relative;
  }
  .camera-icon {
    position: absolute;
    right: 0;
    bottom: -21rpx;
  }
}
.common-btn {
  width: 100%;
  margin-bottom: 17rpx;
  font-size: 32rpx;
  line-height: 88rpx;
  color: white;
  text-align: center;
  vertical-align: center;
  background: linear-gradient(90deg, #09aa8c, #00807d);
  border-radius: 44rpx;
}
.action {
  position: absolute;
  bottom: 69rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}
</style>
