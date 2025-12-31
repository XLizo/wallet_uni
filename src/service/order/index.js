import { http } from '@/utils/http'

const apiList = {
  orderList: '/app/order/lists',
  endOrder: '/app/order/setok',
}
/**
 * 订单列表
 * @param data
 * @returns {Promise<unknown>}
 */
export const orderInfo = (data) => http.post(apiList.orderList, { ...data })
// 完成订单
export const endOrder = (data) => http.post(apiList.endOrder, { ...data })
// 进行中订单
export const ongoingOrder = (data) => http.post('/app/order/ing_ids', { ...data })
// 提醒订单数量
export const remindOrder = (data) => http.post('/app/order/ing_number', {...data})
// 我的待付款
export const myPay = () => http.post('/app/order/my_waitpay')
// 我的待放行
export const myRelease = () => http.post('/app/order/my_waitgood')
