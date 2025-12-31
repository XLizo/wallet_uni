import { pages, subPackages, tabBar } from '@/pages.json'
import dayjs from 'dayjs'
import { useToast } from 'wot-design-uni'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import relativeTime from 'dayjs/plugin/relativeTime'
import accounting from 'accounting'
// eslint-disable-next-line import/no-named-as-default-member
dayjs.extend(utc)
// eslint-disable-next-line import/no-named-as-default-member
dayjs.extend(timezone)
// eslint-disable-next-line import/no-named-as-default-member
dayjs.extend(relativeTime)
const toast = useToast()

export function renderSomething(msg = '自定义消息', type = 'error') {
  const toast = useToast()
  toast.info({
    iconName: 'error',
    msg,
    duration: 3000,
  })
}
export function showToastCustom() {
  toast.info({
    iconName: 'error',
    msg: 121,
    duration: 3000,
  })
}
const getLastPage = () => {
  // getCurrentPages() 至少有1个元素，所以不再额外判断
  // const lastPage = getCurrentPages().at(-1)
  // 上面那个在低版本安卓中打包回报错，所以改用下面这个【虽然我加了src/interceptions/prototype.ts，但依然报错】
  const pages = getCurrentPages()
  return pages[pages.length - 1]
}

/** 判断当前页面是否是tabbar页  */
export const getIsTabbar = () => {
  if (!tabBar) {
    return false
  }
  if (!tabBar.list.length) {
    // 通常有tabBar的话，list不能有空，且至少有2个元素，这里其实不用处理
    return false
  }
  const lastPage = getLastPage()
  const currPath = lastPage.route
  return !!tabBar.list.find((e) => e.pagePath === currPath)
}

/**
 * 获取当前页面路由的 path 路劲和 redirectPath 路径
 * path 如 ‘/pages/login/index’
 * redirectPath 如 ‘/pages/demo/base/route-interceptor’
 */
export const currRoute = () => {
  const lastPage = getLastPage()
  const currRoute = (lastPage as any).$page
  // console.log('lastPage.$page:', currRoute)
  // console.log('lastPage.$page.fullpath:', currRoute.fullPath)
  // console.log('lastPage.$page.options:', currRoute.options)
  // console.log('lastPage.options:', (lastPage as any).options)
  // 经过多端测试，只有 fullPath 靠谱，其他都不靠谱
  const { fullPath } = currRoute as { fullPath: string }
  // console.log(fullPath)
  // eg: /pages/login/index?redirect=%2Fpages%2Fdemo%2Fbase%2Froute-interceptor (小程序)
  // eg: /pages/login/index?redirect=%2Fpages%2Froute-interceptor%2Findex%3Fname%3Dfeige%26age%3D30(h5)
  return getUrlObj(fullPath)
}

const ensureDecodeURIComponent = (url: string) => {
  if (url.startsWith('%')) {
    return ensureDecodeURIComponent(decodeURIComponent(url))
  }
  return url
}
/**
 * 解析 url 得到 path 和 query
 * 比如输入url: /pages/login/index?redirect=%2Fpages%2Fdemo%2Fbase%2Froute-interceptor
 * 输出: {path: /pages/login/index, query: {redirect: /pages/demo/base/route-interceptor}}
 */
export const getUrlObj = (url: string) => {
  const [path, queryStr] = url.split('?')
  // console.log(path, queryStr)

  if (!queryStr) {
    return {
      path,
      query: {},
    }
  }
  const query: Record<string, string> = {}
  queryStr.split('&').forEach((item) => {
    const [key, value] = item.split('=')
    // console.log(key, value)
    query[key] = ensureDecodeURIComponent(value) // 这里需要统一 decodeURIComponent 一下，可以兼容h5和微信y
  })
  return { path, query }
}
/**
 * 得到所有的需要登录的pages，包括主包和分包的
 * 这里设计得通用一点，可以传递key作为判断依据，默认是 needLogin, 与 route-block 配对使用
 * 如果没有传 key，则表示所有的pages，如果传递了 key, 则表示通过 key 过滤
 */
export const getAllPages = (key = 'needLogin') => {
  // 这里处理主包
  const mainPages = [
    ...pages
      .filter((page) => !key || page[key])
      .map((page) => ({
        ...page,
        path: `/${page.path}`,
      })),
  ]
  // 这里处理分包
  const subPages: any[] = []
  subPackages.forEach((subPageObj) => {
    // console.log(subPageObj)
    const { root } = subPageObj

    subPageObj.pages
      .filter((page) => !key || page[key])
      .forEach((page: { path: string } & Record<string, any>) => {
        subPages.push({
          ...page,
          path: `/${root}/${page.path}`,
        })
      })
  })
  const result = [...mainPages, ...subPages]
  // console.log(`getAllPages by ${key} result: `, result)
  return result
}

/**
 * 得到所有的需要登录的pages，包括主包和分包的
 * 只得到 path 数组
 */
export const getNeedLoginPages = (): string[] => getAllPages('needLogin').map((page) => page.path)

/**
 * 得到所有的需要登录的pages，包括主包和分包的
 * 只得到 path 数组
 */
export const needLoginPages: string[] = getAllPages('needLogin').map((page) => page.path)
export function copyToClipboard(data) {
  uni.setClipboardData({
    data,
    success() {
      uni.showToast({
        title: '已复制到剪贴板',
        icon: 'none',
      })
    },
  })
}

// 时间戳处理
export function parseTimesTemp(temp: string) {
  return dayjs(Number(temp) * 1000).format('YYYY-MM-DD HH:mm:ss')
}
export function parseTimesStr(temp: string) {
  return dayjs(temp).format('YYYY-MM-DD HH:mm:ss')
}

// 保存文件
export const saveFileSync = (tempFilePath) => {
  return new Promise((resolve, reject) => {
    uni.saveFile({
      tempFilePath,
      success: function (file) {
        resolve(file.savedFilePath)
      },
      fail: function (error) {
        reject(error)
      },
    })
  })
}
// uniapp本地同步缓存方法
export const setLocal = (key, value) => {
  return uni.setStorageSync(key, value)
}
// uniapp获取本地缓存方法
export const getLocal = (key) => {
  return uni.getStorageSync(key)
}

export const mapType = {
  1: 0,
  2: 1,
}

export const closeLoading = () => {
  toast.close()
}
export const parseStempISO = (isoTime) => {
  return dayjs(isoTime).tz('Asia/Shanghai').format('YYYY-MM-DD HH:mm:ss')
  // return dayjs(isoTime).tz('America/Toronto').format('YYYY-MM-DD HH:mm:ss');
}
// TODO 金额格式
export function formatCurrency(amount) {
  // 确保输入是一个数字
  if (isNaN(amount)) {
    return '0.00'
  }

  // 将数字转换为字符串并保留两位小数
  const amountStr = amount.toFixed(3)

  // 分离整数部分和小数部分
  let [integerPart, decimalPart] = amountStr.split('.')

  // 使用正则表达式来添加逗号分隔符
  integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  // 重新组合整数部分和小数部分
  return `${integerPart}.${decimalPart}`
}
// uniapp使用事件总线

