function objectToQueryString(obj) {
  return Object.keys(obj)
    .map((key) => `${key}=${obj[key]}`)
    .join('&')
}

export function navigateByUrl(url, params = {}) {
  let resURL = mapUrl[url]
  if (Object.keys(params).length > 0) {
    resURL += `?${objectToQueryString(params)}`
  }
  if ([...Object.keys(mapUrl)].includes(url)) {
    uni.navigateTo({
      url: resURL,
    })
  }
}
const mapUrl = {
  记录: '/pages/record/index',
  修改昵称: '/pages/userCenter/changeInfoName/index',
  修改头像: '/pages/userCenter/changeAvatar/index',
  安全中心: '/pages/userCenter/checkSetting/index',
  登录: '/pages/login/index',
  分账系统: '/pages/userCenter/subordinate/index',
  下级贡献: '/pages/userCenter/subordinate/contribution/index',
  在线状态: '/pages/userCenter/changeOnline/index',
  社交信息: '/pages/userCenter/changeSocial/index',
  账户详情: '/pages/detail/index',
  申请入驻: '/pages/workbench/toApply/index',
  退出质押: '/pages/workbench/exit/index',
  挂单: '/pages/workbench/hangUp/index',
  关于我们: '/pages/userCenter/aboutUs/index',
  系统消息: '/pages/userCenter/notice/index',
  官方公告: '/pages/userCenter/officialAnnouncement/index',
  安全密码: '/pages/userCenter/changeSafe/index',
  隐私协议: '/pages/userCenter/privacy/index',
  个人信息: '/pages/userCenter/userInfo/index',
  添加收款方式: '/pages/userCenter/mangePay/addPay/index',
  收款方式: '/pages/userCenter/mangePay/index',
  我的收款方式: '/pages/transactionProcess/selectPay/index',
  钱包设置: '/pages/userCenter/setWallet/index',
  兑入兑出: '/pages/transactionProcess/index',
  交易流程: '/pages/transactionProcess/inTransaction/index',
  订单详情: '/pages/order/index',
  挂单详情: '/pages/workbench/hangUpDetail/index',
  划转: '/pages/record/toTransfer/index',
  教程: '/pages/customH5/index',
  测试: '/pages/testForm/index',
  服务商入驻协议: '/pages/workbench/deal/index',
  服务商列表: '/pages/workbench/serviceList/index',
  贡献日志: '/pages/workbench/contributionLog/index',
  会长列表: '/pages/workbench/presidentList/index',
  冻结详情: '/pages/workbench/freezeDetail/index',
  游戏: '/pages/game/index',
}
export function switchTab(name) {
  const list = {
    记录: '/pages/record/index',
    我的: '/pages/userCenter/index',
    交易中心: '/pages/exchangeCenter/index',
    钱包: '/pages/wallet/index',
  }
  uni.switchTab({
    url: list[name],
  })
}

export function xRlaunch(url, params = {}) {
  let resURL = mapUrl[url]
  if (Object.keys(params).length > 0) {
    resURL += `?${objectToQueryString(params)}`
  }
  if ([...Object.keys(mapUrl)].includes(url)) {
    uni.reLaunch({
      url: resURL,
    })
  }
}
export function back() {
  uni.navigateBack({
    delta: 1,
  })
}
