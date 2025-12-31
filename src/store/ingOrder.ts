import {defineStore} from "pinia";
import {ref} from "vue";
import {remindOrder} from "@/service/order";
import {isEqual} from "@/uni_modules/uni-forms/components/uni-forms/utils";
import {useUserStore} from "@/store/user";
import {setLocal} from "@/utils";
// 静态配置
// 当前页面 0: 不触发订单, 1:在切换为其他页面时, 刷新触发时间, 2: (离开特殊页面时)正常触发
// 设置提醒时间
const isPlayTime = 5 * 60 * 1000
// 处理页面-时间触发条件
// 判断是否有订单
const hasOrder = (res: Array) => {
  return res.some(item => item.length !== 0)
}
// 判断是否有进行中
const hasIngOrder = () => {
  return g_c_l.value.length &&
      g_m_l.value.length &&
      p_c_l.value.length &&
      p_m_l.value.length
}
// 接受数据
const getOrder = (res) => {
  [g_c_l, g_m_l, p_c_l, p_m_l].forEach((item, index) => {
    item.value = res[index]
  })
  console.log(res, 'res============')
  IngNum.value = res[1].length + res[2].length
  console.log(IngNum.value, '---ingOrder---')
  setLocal('ing_order')
}
// 判断是否有新订单
const hasNewOrder = (res: Array, flag) => {
  const ingA = [toRaw(g_c_l.value) , toRaw(g_m_l.value), toRaw(p_c_l.value), toRaw(p_m_l.value)]
  let isDiffer = false
  res.forEach((item, index) => {
    // 相同长度判断不同, 进行中减少则不判断
    if (!isEqual(item, ingA[index]) && ingA[index].length >= item.length) {
      isDiffer = true
      cTipType.value = tipType[index] // 拿到提醒类型
      console.log('新订单: ', item)
    }
    if (flag) {
      res.forEach((item, index) => {
        if(item.length > 0) {
          cTipType.value = tipType[index] // 拿到提醒类型
        }
      })
    }
  })
  return isDiffer
}
const handleCondition = async (currPage) => {
  console.log('触发')
  IngNum.value = 0
  console.log(currPage, 'f')
  // 如果离开订单列表页面有新订单则提醒
  if (currPage) {
    if (currPage === 1) {
      console.log('订单列表')
      // 如果有单子则刷新时间
      const res = await getNew()
      if (hasNewOrder(res)) {
        // 有变化则缓存
        // 比对数值是否有变化
        getOrder(res)
        console.log('更新时间1')
        lastTime.value = Date.now()
      } else {
        console.log('订单列表无更新')
      }
    } else {
      // 在正常页面
      console.log('正常页面')
      const res = await getNew()
      console.log('---------getNew--------')
      // 第一次进入 且 有进行中
      if (first.value) {
        console.log('第一次获取数据')
        if (res.some(item => item.length > 0)){
          hasNewOrder(res, true)
          getOrder(res)
          console.log('第一次获取数据')
          console.log('更新时间2')
          lastTime.value = Date.now()
          play()
          first.value = 0
        }
      } else {
        // 第一次后判断是否有新订单
        if (hasIngOrder() && hasNewOrder(res)) {
          console.log('第一次之后有新订单')
          getOrder(res)
          console.log(IngNum.value, 'ing-true?')
          IngNum.value = res[1].length + res[2].length
          lastTime.value += isPlayTime
        } else {
          // 没有新订单则查看是否有订单
          if (hasIngOrder()) {
            // 如果没有新的了, 则刷新时间
            console.log('更新时间3')
            lastTime.value = Date.now()
            IngNum.value = 0
          }
        }
      }
      getOrder(res)
      // 根据时间判断是否播放
      if (updateTime(lastTime.value, Date.now())) {
        play()
      } else {
        console.log('无最新数据')
        console.log(IngNum.value, 'ing-true')
      }
    }

  }
}
// 上一次触发时间
const lastTime = ref(10000000000000000000000000000000)
// 首次播放
const first = ref(1)
// 上一次提醒时间
// 查看是否有新订单
// 提醒放行(发货)
const g_m_l = ref([]) // 缓存
const g_c_l = ref([]) // 缓存

// 提醒付款
const p_m_l = ref([]) // 缓存
const p_c_l = ref([]) // 缓存

const tipType = {
  0: 'g_c',
  1: 'g_m',
  2: 'p_m',
  3: 'p_c',
}
const WGTversion = ref('')
const version = ref('')
// console.log(uni.getAppBaseInfo(), 'info')
// #ifdef H5
version.value = uni.getAppBaseInfo().appVersion
WGTversion.value = uni.getAppBaseInfo().appVersion
// #endif

// #ifdef APP-PLUS
plus.runtime.getProperty(plus.runtime.appid, (widgetInfo) => {
  WGTversion.value = widgetInfo.version
  version.value = plus.runtime.version
  console.log(WGTversion.value , '版本')
})
// #endif

// 当前提醒类型
const cTipType = ref('')
// 获取数据
const getNew = async () => {
  console.log('+++++++++getNew++++++++++++++')
  const res = await remindOrder({app_version: version.value, wgt_version: WGTversion.value})
  console.log('res================= ', res.code)
  if(res.code !== 200) {
    uni.showToast({
      title: res.message,
      icon: "none",
      duration: 5000
    })
    return [0, 0, 0, 0]
  }
  return [res.data.waitgood_c, res.data.waitgood_m, res.data.waitpay_c, res.data.waitpay_m]
}
// 比对时间并更新时间
const updateTime = (lastTime, currTime) => {
  console.log(lastTime + isPlayTime, currTime, '-----------timer-----------')
  return lastTime + isPlayTime < currTime
}

// 播放提醒
const play = () => {
  console.log('播放--', cTipType.value)
  const Audio = uni.createInnerAudioContext()
  Audio.src = '/static/' + cTipType.value + '.mp3'
  Audio.play()
  console.log('更新时间4')
  lastTime.value = Date.now()
}
// 判断当前页面, 如果是非登录页, 非订单详情页则提醒, 在订单详情页则刷新时间
// 我要处理的订单数据
const IngNum = ref(0)
console.log(IngNum.value, '>>>>')
export const useIngOrder = defineStore('ingOrder',
  () => {
    const currentPage = ref(2)
    const playOrderTip = () => {
      if (userStore.userInfo.user_id) {
        console.log('可以播放')
        handleCondition(currentPage.value)
      }
    }
    const setPage = (num) => {
      currentPage.value = num
    }
    // 定时器
    // 判断当前页面, 如果是非登录页, 非订单详情页则提醒, 在订单详情页则刷新时间
    const timerTip = () => handleCondition(currentPage.value)
    return {
      currentPage,
      IngNum,
      playOrderTip,
      setPage,
      timerTip,
    }
  },
  {
    persist: true,
})
