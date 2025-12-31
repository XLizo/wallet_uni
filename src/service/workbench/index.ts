import { http } from '@/utils/http'

// 服务商列表
export const getServerList = (data) => {
  return http.post('/app/union/merchant_list', {...data})
}
// 冻结金额
export const freezeAPI = (data) => {
  return http.post('/app/union/freeze', {...data})
}
// 冻结记录
export const freezeRecordAPI = (data) => {
  return http.post('/app/union/freeze_log', {...data})
}
// 解冻金额
export const unfreezeAPI = (data) => {
  return http.post('/app/union/unfreeze', {...data})
}
// 增加服务商
export const addServerAPI = (data: {union_desc: string, merchant_user_id: string}) => {
  return http.post('/app/union/add_merchant', {...data})
}
// 冻结服务商
export const freezeServerAPI = (data: {merchant_id: string, desc: string}) => {
  return http.post('/app/union/merchant_freeze', {...data})
}
// 解冻
export const unfreezeServerAPI = (data: {merchant_id: string, merchant_user_id: string, desc: string}) => {
  return http.post('/app/union/merchant_unfreeze', {...data})
}
// 删除服务商
export const delServerAPI = (data: {merchant_id: string}) => {
  return http.post('/app/union/merchant_exit', {...data})
}
// 撤销删除
export const cancelDelServerAPI = (data: {id: string}) => {
  return http.post('/app/union/merchant_unexit', {...data})
}
// 搜索服务商
export const searchServerAPI = (data: {mobile: string}) => {
  return http.post('/app/union/search', {...data})
}
// 贡献日志
export const getContributionLogAPI = (data) => {
  return http.post('/app/union/contribute_log', {...data})
}
// 会长列表
export const getUnionListAPI = (data) => {
  return http.post('/app/index/union_list', {...data})
}
