<script setup lang="ts">
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { getLocal, setLocal } from '@/utils'
import { useConfigStore, useUserStore } from '@/store'
import { tabbarStore } from './components/fg-tabbar/tabbar'
import {getFileAPI, getInfoAPI} from './service/user'
import { switchTab } from './tool/navigate'
import {useIngOrder} from "@/store/ingOrder";
const useUser = useUserStore()
const tabbar = tabbarStore
const timerTip = useIngOrder().timerTip
// 订单轮询等待时间
const waitTime = 2 * 60
let timer
onLaunch(async () => {
  const useUser = useUserStore()
  // 首次进入
  setLocal('first', true)
  // 手动关闭App启动封面
  closeSplashscreen()
  const res = await getInfoAPI()
  if (res.code === 200) {
    switchTab('钱包')
    useUser.setUserId(res.data.user_id)
    useUser.upgradeUserInfo(res.data)
    const avatarId = res.data.user.avatar
    const _res = await getFileAPI({ ids: avatarId })
    const avatarUrl = res.data.user.avatar === '0' ? '/static/img/default_avatar.png' : Object.values(_res.data)[0].url
    useUser.getAvatar(avatarUrl)
    if (!useUser.userInfo.isBind) {
      await useUser.getBindInfo()
    }
    //定时器
    timerTip()
    timer = setInterval(() => {
      timerTip()
    }, waitTime * 1000)
    const configStore = useConfigStore()
    configStore.getConfig()
    clearInterval(timer)
  }
  tabbar.setCurIdx(0)
  // 获取交易时间
  setLocal('first', false)
})
// 关闭启动封面
const closeSplashscreen = () => {
  // #ifdef APP-PLUS
  setTimeout(() => {
    // 手动关闭App启动封面
    plus.navigator.closeSplashscreen()
  }, 1500)
  // #endif
}


onShow(() => {
  console.log('App Show')
  // var args = plus.runtime.arguments;
  // console.log(args, '参数====')
  // uni.showToast({
  //   title: args + '---',
  //   duration: 10000
  // })
  // if(args){
  //   // 处理args参数，如直达到某新页面等
  //   console.log(args, '参数====')
  // }
})
onHide(() => {
  console.log('App Hide')
})
onUnload(() => {
  clearInterval(timer)
})
</script>

<style lang="scss">
/* stylelint-disable selector-type-no-unknown */
page {
  background: #f8fafd;
}
button::after {
  border: none;
}

swiper,
scroll-view {
  flex: 1;
  height: 100%;
  overflow: hidden;
}

image {
  width: 100%;
  height: 100%;
  vertical-align: middle;
}

// 单行省略，优先使用 unocss: text-ellipsis
.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// 两行省略
.ellipsis-2 {
  display: -webkit-box;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

// 三行省略
.ellipsis-3 {
  display: -webkit-box;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}
</style>
