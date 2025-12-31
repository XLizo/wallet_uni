<template>
  <view class="upload-container" :style="{ width: width + 'rpx', height: height + 'rpx' }">
    <view @click="chooseImage">
      <slot />
    </view>
    <!--    <image v-if="imageSrc" :src="imageSrc" class="uploaded-image" mode="widthFix" :style="{width: width + 'rpx'}"></image>-->
  </view>
</template>

<script>
import { pathToBase64 } from 'image-tools'
import { useUserStore } from '@/store'
import { saveFileSync } from '@/utils'
// 请求基准地址
const baseUrl = import.meta.env.VITE_SERVER_BASEURL
export default {
  name: 'xUpload',
  data() {
    return {
      imageSrc: '',
      token: '',
    }
  },
  props: ['width', 'height'],
  created() {
    const userInfo = useUserStore()
    this.token = userInfo.userInfo.token
  },
  emits: ['uploadImage', 'showImage', 'getUpload'],
  methods: {
    chooseImage() {
      uni.chooseImage({
        count: 1, // 可以选择一张图片
        sizeType: ['original', 'compressed'], // 可以指定是原图还是压缩图
        sourceType: ['album'], // 可以指定来源是相册还是相机
        success: async (res) => {
          const tempFilePaths = res.tempFilePaths
          this.imageSrc = tempFilePaths[0]
          let ewm = res.tempFilePaths[0]
          const path = await saveFileSync(ewm)
          ewm = await pathToBase64(path)
          this.$emit('getUpload', ewm)
          this.$emit('showImage', this.imageSrc)
        },
      })
    },
    uploadImage(filePath) {
      const app = this
      uni.uploadFile({
        url: baseUrl + '/app/file/upload_img', // 替换成你的上传接口地址
        filePath,
        name: 'file',
        header: {
          token: app.token,
        },
        success: async (uploadFileRes) => {
          const tempFilePaths = uploadFileRes.tempFilePaths
          // 处理上传成功逻辑
          const data = JSON.parse(uploadFileRes.data).data
          if (tempFilePaths.length > 0) {
            const filePath = tempFilePaths[0]

            // 创建文件系统管理器
            const fs = uni.getFileSystemManager()

            // 将图片文件转换为 base64 编码
            const fileContent = await new Promise((resolve, reject) => {
              fs.readFile({
                filePath,
                encoding: 'base64',
                success: (res) => {
                  resolve(res.data)
                },
                fail: (err) => {
                  reject(err)
                },
              })
            })

            // base64 编码前缀
            const prefix = 'data:image/jpeg;base64,'

            // 完整的 base64 图片字符串
            const base64Image = prefix + fileContent
            this.$emit('uploadImage', uploadFileRes)
            // 在这里可以使用 base64Image 字符串做你想做的事情，例如上传到服务器
          }
        },
      })
    },
  },
}
</script>

<style scoped>
.upload-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.uploaded-image {
  height: 100%;
  margin-top: 20px;
}
</style>
