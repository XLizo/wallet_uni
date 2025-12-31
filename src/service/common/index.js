import { http } from '@/utils/http'

const apiList = {
  upload: '/app/file/upload',
  enums: '/app/index/enums',
  userById: '/app/index/users_pinfo',
  topInfo: '/app/index/tradingInfo',
  config: '/app/index/config',
}
/**
 * 文件上传
 * @param data
 * @returns {Promise<unknown>}
 */
export const upload = (data) => http.post(apiList.upload, { ...data })

// 枚举配置
export const enums = (data) => http.post(apiList.enums, { ...data })

// 用户信息查询
export const userById = (data) => http.post(apiList.userById, { ...data })

// 交换中心顶部信息
export const topInfo = (data) => http.post(apiList.topInfo, { ...data })

// 配置信息
export const config = (data) => http.post(apiList.config, { ...data })
// 自定义页面
export const getCustomPage = (data) =>
  http.post('/app/index/article_info', { unid: 'public_announcement' })
// 冻结信息
export const getFreezeInfo = (data) =>
  http.post('/app/merchant/freeze_info', { ...data })
