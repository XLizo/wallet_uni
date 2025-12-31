import { http } from '@/utils/http'
// 获取绑定信息
export const getBindInfoAPI = () => {
  return http.post('trader/verify/info')
}

// 以下请求皆为post请求
// 登录
export const loginAPI = (data: LoginForm) => {
  // return http.post('/app/passport/login', { ...data })
  // 短信登录
  return http.post('/app/passport/login_phone', { ...data })
}
// 验证token是否有效
export const checkTokenAPI = (data) => {
  return http.post('/app/user/token', { ...data })
}
// 个人信息
export const getInfoAPI = (): Promise<IResData<UserInfoT>> => {
  return http.post('/app/user/info')
}
// 注册
export const registerAPI = (data) => {
  return http.post('api/v1/register', { ...data })
}
// 发送短信
export const sendSmsAPI = (data: SmsForm) => {
  return http.post('/app/index/send_login', { ...data })
  // return http.post('/app/index/send_register', { ...data })
}
// 发送修改安全密码短信
export const sendChangeSmsAPI = (data: SmsForm) => {
  return http.post('/app/user/send_resetspassword', { ...data })
}
// 获取图形验证码
export const getCaptchaAPI = (data): Promise<IResData<CatheRes>> => {
  return http.post('/app/captcha/image2', { ...data })
}
// 修改安全密码
export const changeSafePasswordAPI = (data) => {
  return http.post('/app/user/resetSPassword', { ...data })
}

// 下级列表
export const getFooAPI = (data: ListFrom): Promise<IResData<SubRes>> => {
  return http.post('trader/member', { ...data })
}
// 查看下级贡献
export const getFooContributionAPI = (data: {
  pageSize: string
  page: string
  memberId: any
}): Promise<IResData<SubContribute>> => {
  return http.post('trader/member/contribute', { ...data })
}
// 商人搜索
export const searchAPI = (data: { mobile: string }): Promise<IResData<SearchSRes>> => {
  return http.post('trader/search', { ...data })
}
// 邀请
export const inviteAPI = (data: { mobile: string }) => {
  return http.post('trader/invite', { ...data })
}
// 下级列表
export const getFooListAPI = (data: ListFrom) => {
  return http.post('trader/member', { ...data })
}
// 修改昵称
export const changeNicknameAPI = (data: { nickname: string }) => {
  return http.post('/app/user/edit_nickname', { ...data })
}
// 记录
export const getRecordAPI = (data) => {
  return http.post('/app/user/fund_log', { ...data })
}
// 绑定
export const bindAPI = (data?: { secret: string }) => {
  return http.post('/app/user/g2fa_bind', { ...data })
}
// 绑定信息
export const bindInfoAPI = (data?: { secret: string }) => {
  return http.post('/app/user/g2fa_info', { ...data })
}
// 解绑
export const unbindAPI = (data: { password: string }) => {
  return http.post('/app/user/g2fa_unbind', { ...data })
}
// 修改
export const uploadAvatarAPI = (data: { image: string }) => {
  return http.post('/app/user/edit_avatar', { ...data })
}
// 用户搜索
export const searchUserAPI = (data: { toUid: string }): Promise<IResData<SearchSRes>> => {
  return http.post('trader/transfer/search', { ...data })
}
// 修改社交信息
export const changeSocialAPI = (data: { wx: string; qq: string }) => {
  return http.post('trader/contact', { ...data })
}

// 服务商申请
export const applyAPI1 = (data) => {
  return http.post('/app/merchant/apply', { ...data })
}
// 会长申请
export const applyAPI = (data) => {
  return http.post('/app/union/apply', { ...data })
}

// 账户
export const getAccountAPI = () => {
  return http.post('/app/user/fund')
}
// 获取2fa
export const get2faAPI = () => {
  return http.post('/app/user/g2fa_info')
}
// 绑定验证
export const bind2faAPI = (data) => {
  return http.post('app/user/g2fa_bind', { ...data })
}
// 解绑
export const unbind2faAPI = (data) => {
  return http.post('/app/user/g2fa_unbind', { ...data })
}
// 获取token
export const getTokenAPI = (data?) => {
  return http.post('/app/index/token', { ...data })
}
// 挂单详情
export const getOrderDetailAPI = (data) => {
  return http.post('/app/vorder/info', { ...data })
}
// 挂单列表
export const getOrderListAPI = () => {
  return http.post('/app/vorder/lists')
}
// 挂单
export const orderAddAPI = (data) => {
  return http.post('/app/vorder/add', { ...data })
}
// 交换中心挂单详情
export const getOrderDetailExchangeAPI = (data) => {
  return http.post('/app/pvorder/info', { ...data })
}

// 我的挂单详情
export const getOrderDetailExchangeAPI2 = (data) => {
  return http.post('/app/vorder/info', { ...data })
}
// 配置信息
export const getConfigAPI = () => {
  return http.post('/app/index/config')
}
// 我已付款
export const payedAPI = (data) => {
  return http.post('/app/order/pay', { ...data })
}

// 实名投诉
export const complaintAPI = (data) => {
  return http.post('/app/order/complaint_real', { ...data })
}
// 未付款投诉
export const complaintAPI2 = (data) => {
  return http.post('/app/order/complaint_nopay', { ...data })
}
// 放行
export const passAPI = (data) => {
  return http.post('/app/order/setok', { ...data })
}
// 划转
export const transferAPI = (data) => {
  return http.post('/app/transfer/create', { ...data })
}
// 上传图片地址
export const uploadImgAPI = (data) => {
  return http.post('/app/user/edit_avatar', { ...data })
}
// 绑定地址
export const bindAddressAPI = () => {
  return http.post('/app/bind/info')
}
// 文件信息
export const getFileAPI = (data) => {
  return http.post('/app/index/file_infos', { ...data })
}
// 点赞
export const likeAPI = (data) => {
  return http.post('/app/order/merchant_praises', { ...data })
}
// 通知
export const getNoticeAPI = (data) => {
  return http.post('/app/internal/index', { ...data })
}
// 通知详情
export const getNoticeDetailAPI = (data) => {
  return http.post('/app/internal/info', { ...data })
}
// 取消投诉
export const cancelComplaintAPI = (data) => {
  return http.post('/app/order/complaint_clear', { ...data })
}
// 公告列表

export const getNoticeListAPI = () => {
  return http.post('/app/index/article_cate', { cate: 1 })
}

// 公告详情
export const getNoticeDetailAPI2 = (data) => {
  return http.post('/app/index/article_info', { ...data })
}

// 冻结
export const freezeAPI = (data) => {
  return http.post('/app/merchant/freeze', { ...data })
}
// 退出服务商信息
export const getOutAPI = () => {
  return http.post('/app/merchant/leave_info')
}
// 退出服务商
export const outAPI = (data) => {
  return http.post('/app/merchant/leave')
}
// 取消质押
export const cancelPledgeAPI = (data) => {
  return http.post('/app/merchant/unfreeze', { ...data })
}
