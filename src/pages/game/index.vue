<route lang="json5">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '游戏',
  },
}
</route>
<script setup lang="ts">
import {useUserStore} from "@/store";
import {back} from "@/tool/navigate";
import {checkTokenAPI, getInfoAPI} from "@/service/user";

const baseUrl = 'http://39.101.196.116/'
const url = 'http://39.101.196.116/'
const platform = ref('')
const app_ad_id = ref('')
const isLoading = ref(true)
const useUser = useUserStore()
const { token } = useUser.userInfo
const urlCallback = ref({
  userId: '',
  extra: ''
})
const isAdShow = ref(false)
onLoad((op) => {
  var self = this;
  //this.getWebview(op.id,op.type);
  uni.getSystemInfo({
    //成功获取的回调函数，返回值为系统信息
    success: (sysinfo) => {
      //console.log(JSON.stringify(sysinfo));
      platform.value = sysinfo.platform.toLowerCase();
      console.log(platform.value, '+++')
    },
    complete: () => {}
  });
  //this.$refs.adRewardedVideo.load();
})
const exit = async () =>  {
  const res = await checkTokenAPI()
}
function message(event) {
  if (event.detail.data[0].type === 'exit') {
    back()
  }
  // 检测Token是否失效
  if (event.detail.data[0].type === 'gameResult') {
    console.log('游戏结束')
    exit()
  }
}
function onadload(e) {
  uni.hideLoading();
  if(this.isAdShow){
    this.isAdShow = false;
    this.$refs.adRewardedVideo.show();
  }
  console.log('广告数据加载成功');
}
function onadclose(e) {
  var self = this;
  const detail = e.detail;
  // 用户点击了【关闭广告】按钮
  console.log('广告关闭广告==='+detail.isEnded);
  if (detail && detail.isEnded) {
    setTimeout(() => {
      //查询广告有效
      let param = "{\\\"code\\\":"+1+"}";
      var currentWebview = self.$scope.$getAppWebview();
      var wv = currentWebview.children()[0];
      wv.evalJS("NativeSavant.onNative("+990003+", \""+param+"\")");
    }, 1000)
  } else {
    // 播放中途退出
    // this.isLoading = true;
    // this.$refs.adRewardedVideo.load();
    console.log("onadclose " + detail.isEnded);
  }
}
function onaderror(e) {
  // 广告加载失败
  uni.hideLoading();
  this.isLoading = false;
  this.disabledFlag = false;
  console.log("onaderror: ", e.detail);
}


</script>

<template>
  <web-view v-if="platform=='android'" :src="`/hybrid/html/index.html?userToken=${token}`" class="webview"
            @message="message" ref="iframe"></web-view>
  <ad-rewarded-video ref="adRewardedVideo" :adpid="app_ad_id" :loadnext="true"
                     v-slot:default="{loading, error}" @load="onadload" @close="onadclose" @error="onaderror"
                     :url-callback="urlCallback">
  </ad-rewarded-video>
</template>

<style scoped lang="scss">
.webview {
  width: 100vw;
  height: 100vh;
}
</style>
