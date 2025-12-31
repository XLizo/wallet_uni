import { http } from '@/utils/http'

const apiList = {
  collection: '/app/collection/info',
  add: '/app/collection/add',
  del: '/app/collection/delete',
  default: '/app/collection/set_moren',
  detail: '/app/user/fund_log',
}
// 收款列表
export const collection = (data) => http.post(apiList.collection, { ...data })
// 添加收款
export const addCollection = (data) => http.post(apiList.add, { ...data })
// 删除
export const delCollection = (data) => http.post(apiList.del, { ...data })
// 设为默认
export const defaultCollection = (data) => http.post(apiList.default, { ...data })
// 资金明细
export const detailCollection = (data) => http.post(apiList.detail, { ...data })
