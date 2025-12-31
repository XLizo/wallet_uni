import { http } from '@/utils/http'

const apiList = {
  list: '/app/vorder/lists',
  hangUp: '/app/vorder/add',
  stop: '/app/vorder/stop',
  vdetail: '/app/pvorder/info',
}
/**
 * 挂单列表
 */
export const hangUpList = (data) => http.post(apiList.list, { ...data })
// 挂单
export const hangUp = (data) => http.post(apiList.hangUp, { ...data })
// 停流
export const stop = (data) => http.post(apiList.stop, { ...data })
// 详情
export const vdetail = (data) => http.post(apiList.vdetail, { ...data })
