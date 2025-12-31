<template>
  <wd-tabbar
    fixed
    v-model="tabbarStore.curIdx"
    safeAreaInsetBottom
    placeholder
    :bordered="false"
    :custom-style="'height: 175rpx;background: #fff;'"
    :activeColor="'#0EA38C'"
    @change="selectTabBar"

  >
    <view :class="isTest ? 'test' : ''"></view>
    <block v-for="(item, idx) in tabbarList" :key="item.path">
      <wd-tabbar-item
        v-if="item.iconType === 'wot'"
        :title="item.text"
        :icon="item.icon"
      ></wd-tabbar-item>
      <wd-tabbar-item
        v-else-if="item.iconType === 'unocss' || item.iconType === 'iconfont'"
        :title="item.text"
      >
        <template #icon>
          <view
            h-40rpx
            w-40rpx
            :class="[item.icon, idx === tabbarStore.curIdx ? 'is-active' : 'is-inactive']"
          ></view>
        </template>
      </wd-tabbar-item>
      <wd-tabbar-item v-else-if="item.iconType === 'local'" :title="item.text">
        <template #icon>
          <view style="margin-bottom: 18rpx">
<!--            未高亮-->
            <image v-if="idx !== tabbarStore.curIdx && (idx !== 2)" :src="'/' + item.iconPath" h-48rpx w-48rpx />
            <image v-if="idx !== tabbarStore.curIdx  && (idx === 2) " :src="['/' + item.iconPath, '/static/tabbar/w1.png', '/static/tabbar/w2.png'][workbenchType]" h-48rpx w-48rpx />
<!--            高亮-->
            <image
              v-if="(idx === tabbarStore.curIdx) && (idx === 2)"
              :src="['/' + item.selectedIconPath, '/static/tabbar/w1_active.png', '/static/tabbar/w2_active.png'][workbenchType]"
              h-48rpx
              w-48rpx
            />
            <image
                v-if="(idx === tabbarStore.curIdx) && idx !== 2"
                :src="'/' + item.selectedIconPath "
                h-48rpx
                w-48rpx
            />
          </view>
        </template>
      </wd-tabbar-item>
    </block>
  </wd-tabbar>
</template>

<script setup lang="ts">
// unocss icon 默认不生效，需要在这里写一遍才能生效！注释掉也是生效的，但是必须要有！
// i-carbon-code
import { tabBar } from '@/pages.json'
import { tabbarStore } from './tabbar'
import curr_env from "../../../config";
import {useUserStore} from "@/store";

/** tabbarList 里面的 path 从 pages.config.ts 得到 */
const tabbarList = tabBar.list.map((item) => ({ ...item, path: `/${item.pagePath}` }))
let isTest = ref(false)
function selectTabBar({ value: index }: { value: number }) {
  const url = tabbarList[index].path
  tabbarStore.setCurIdx(index)
  uni.switchTab({ url })
}
const workbenchType = ref(0)
const mapType = {
  1: 0,
  20: 0,
  40: 1,
  30: 2
}
// #ifdef APP-PLUS
if (curr_env === '__UNI__B7A0274') {
  isTest.value = true
}
// #endif
// #ifdef H5
if (import.meta.env.VITE_APP_TITLE === 'FWGHT-测试') {
  isTest.value = true
}
// #endif

onLoad(() => {
  // 解决原生 tabBar 未隐藏导致有2个 tabBar 的问题
  // #ifdef APP-PLUS | H5
  const useUser = useUserStore()
  console.log(useUser.userInfo, '===info===')
  let role = useUser.userInfo.role.length === 1 ? '1' : useUser.userInfo.role[1]
  workbenchType.value = mapType[role]
  uni.hideTabBar({
    fail(err) {
      console.log('hideTabBar fail: ', err)
    },
    success(res) {
      console.log('hideTabBar success: ', res)
    },
  })
  // #endif
})
</script>
<style lang="scss" scoped>
.setHeight {
  height: 172rpx;
}
.test {
  width: 100%;
  height: 180rpx;
  position: absolute;
  background: url("@/static/img/test.png");
  background-position: center;
  left: -20px;
  top: -18px;
}
</style>
