import { http } from '@/utils/http'

const apiList = {
  List: '/app/pvorder/lists',
  tradingInfo: '/exchange/tradingInfo',
  detailList: '/app/pvorder/info',
  orderConfirm: '/order/confirm',
  appStatus: '/app/merchant/apply_info',
  appStatus2: '/app/union/apply_info',
  addOrder: '/app/order/add',
  orderDetail: '/app/order/info',
  complaint: '/app/order/complaint_real',
  pay: '/app/order/pay',
  noPay: '/app/order/complaint_nopay',
  down: '/app/vorder/stop',
}

// 兑出列表
export const eList = (data) => http.post(apiList.List, { ...data })
// 兑入列表
export const iList = (data) => http.post(apiList.List, { ...data })
// 收款信息
export const tradingInfo = (data) => http.post(apiList.tradingInfo, { ...data })
// 列表详情
export const detailList = (data) => http.post(apiList.detailList, { ...data })
// 订单确认
export const orderConfirm = (data) => http.post(apiList.orderConfirm, { ...data })
// 申请信息
export const appStatus1 = (data) => http.post(apiList.appStatus, { ...data })
// 会长申请信息
export const appStatus = (data) => http.post(apiList.appStatus2, { ...data })
// 下架
export const down = (data) => http.post(apiList.down, { ...data })
// 生成订单
export const addOrder = (data) => http.post(apiList.addOrder, { ...data })
// 订单详情
export const orderDetail = (data) => http.post(apiList.orderDetail, { ...data })
// 投诉 - 实名
export const complaint = (data) => http.post(apiList.complaint, { ...data })
// 付款
export const hasPay = (data) => http.post(apiList.pay, { ...data })
// 投诉 - 未付款
export const userNoPay = (data) => http.post(apiList.noPay, { ...data })
