// 不绑定游戏信息, 不能交易, 不能挂单, 不能添加支付方式
// 绑动态验证前判断是否设置安全密码
import { bindAddressAPI, getInfoAPI } from '@/service/user'

// 获取绑定信息并判定
export const getBindSafe = async (hasBind: boolean = true) => {
  let bindInfo = {}
  if (hasBind) {
    const _res = await bindAddressAPI()
    bindInfo = _res.data.bind_chuizi
  }
  const userRes = await getInfoAPI()
  const bind2fa = userRes.data.g2fa
  const safeInfo = userRes.data.secret_password
  let role = 1
  userRes.data.role.forEach(item => {
    if (role < item) {
      role = item
    }
  })
  return {
    bindFlag: Boolean(Object.entries(bindInfo).length),
    safeFlag: safeInfo,
    faFlag: bind2fa,
    role
  }
}
