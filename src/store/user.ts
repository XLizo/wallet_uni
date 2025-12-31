import { ongoingOrder, orderInfo } from '@/service/order'
import { getLocal } from '@/utils'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import {bindAddressAPI} from "@/service/user";

const initState = { nickname: '', avatar: '', token: '', user_id: '', role: [1], secret_password: false }
// 当前页面 0: 不触发订单, 1:在切换为其他页面时, 刷新触发时间, 2: (离开特殊页面时)正常触发
// 设置提醒时间
const isPlayTime = 1 * 60 * 1000
// 处理页面-时间触发条件
const handleCondition = async (currPage) => {
  console.log(first.value, 'f')
  // 如果离开订单列表页面有新订单则提醒
  console.log('处理器被触发', currPage)
  if (currPage) {
    if (currPage === 1) {
      // 如果有单子则刷新时间
      const res = await getNew(currentId.value)
      if (res[1]) {
        lastTime.value = Date.now()
        console.log('有单子')
      } else {
        console.log('订单列表无更新')
        console.log(lastTime.value, Date.now())
      }
    } else {
      // 在正常页面
      console.log('正常页面')
      const res = await getNew(currentId.value)
      if (first.value && res[0]) {
        lastTime.value = Date.now()
        play()
        first.value = 0
      }
      if (res[1]) {
        // 更新时间
        console.log('离开订单, 更新时间')
        lastTime.value += isPlayTime
      }
      console.log(lastTime.value, Date.now(), ' flag')
      // 根据时间判断是否播放
      if (updateTime(lastTime.value, Date.now())) {
        play()
      }
    }
  }
}
// 上一次触发时间
const lastTime = ref(10000000000000000000000000000000)
// 当前订单ID
const currentId = ref(0)
// 首次播放
const first = ref(1)
// 上一次提醒时间
// 查看是否有新订单
// 提醒放行(发货)
const g_m_l = ref([]) // 缓存
const g_m = ref(false) // 提醒
const g_c_l = ref([]) // 缓存
const g_c = ref(false) // 提醒

// 提醒付款
const p_m_l = ref([]) // 缓存
const p_m = ref(false) // 提醒
const p_c_l = ref([]) // 缓存
const p_c = ref(false) // 提醒
const getNew = async (currId): Promise<[boolean, boolean]> => {
  const res = await ongoingOrder()
  let cId
  let has = false
  if (res.data.length) {
    cId = res.data[0]
    has = true
  } else {
    has = false
  }
  return [has, cId === currentId.value]
}
// 比对时间并更新时间
const updateTime = (lastTime, currTime) => {
  return lastTime + isPlayTime < currTime
}

// 播放提醒
const play = () => {
  console.log('播放')
  const Audio = uni.createInnerAudioContext()
  Audio.src = '/static/message.mp3'
  Audio.play()
  lastTime.value = Date.now()
}
export const useUserStore = defineStore(
  'user',
  () => {
    const userInfo = ref<IUserInfo>({ ...initState })
    const currentPage = ref(2)
    const showKB = ref(false)
    const showPW = ref(false)
    const isBind = ref(false)
    const bindInfo = ref({})
    // 用户头像
    const avatar = ref(null)
    // 获取用户头像
    const getAvatar = (url) => {
      avatar.value = url
    }
    // 是否在登录页面
    const isLogin = ref(false)
    // 绑定地址
    const bindAddress = ref(null)
    const handleShowKB = () => {
      showKB.value = true
    }
    const playOrderTip = () => {
      if (canPlay) {
        console.log('可以播放')
        handleCondition(currentPage.value)
      }
    }
    const changeLogin = (status) => {
      isLogin.value = status
    }
    const setPage = (num) => {
      currentPage.value = num
    }
    // 定时器
    // 判断当前页面, 如果是非登录页, 非订单详情页则提醒, 在订单详情页则刷新时间
    const timerTip = () => handleCondition(currentPage.value)
    const canPlay = () => {
      return Boolean(userInfo.value.user_id)
    }
    const handleCloseKB = () => {
      showKB.value = false
    }
    const handleClosePW = () => {
      showPW.value = false
    }
    const handleShowPW = () => {
      showPW.value = true
    }
    const upgradeUserInfo = (val: IUserInfo) => {
      userInfo.value = {
        ...userInfo.value,
        ...val
      }
    }
    const setUserId = (val: number) => {
      userInfo.value.user_id = val
    }
    const setToken = (val: string) => {
      userInfo.value.token = val
    }
    const clearUserInfo = () => {
      userInfo.value = { ...initState }
    }
    // 一般没有reset需求，不需要的可以删除
    const reset = () => {
      userInfo.value = { ...initState }
    }
    // 获取绑定信息
    const getBindInfo = async () => {
      const bindRes = await bindAddressAPI()
      isBind.value = Boolean(Object.entries(bindRes.data).length)
      bindInfo.value  = bindRes.data.bind_chuizi
      bindAddress.value = bindRes.data
    }
    const isLogined = computed(() => !!userInfo.value.token)

    return {
      avatar,
      isLogin,
      bindAddress,
      currentPage,
      userInfo,
      bindInfo,
      isBind,
      getAvatar,
      changeLogin,
      timerTip,
      setPage,
      playOrderTip,
      setToken,
      setUserId,
      clearUserInfo,
      isLogined,
      reset,
      showKB,
      showPW,
      handleShowKB,
      handleCloseKB,
      handleShowPW,
      handleClosePW,
      upgradeUserInfo,
      getBindInfo
    }
  },
  {
    persist: true,
  },
)
