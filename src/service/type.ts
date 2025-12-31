interface ListFrom {
  page: string
  pageSize: string
}
interface LoginForm {
  password: string
  username: string
}
interface SmsForm {
  mobile: string
  smsCode: string
}
interface SmsForm2 {
  mobile: string
}
interface CatheRes {
  captchaImage: string
  captchaId: string
}
interface SearchSRes {
  online: number
  userId: string
  nickname: string
  mobile: string
  wx: string
  qq: string
  coin: string
  traderAvatar: string
}
interface RecordRes {
  list: {
    amount: string
    createTime: number
    id: number
    otherInfo: {
      otherId: string
      otherMobile: string
      otherNickName: string
    }
    otherId: string
    otherMobile: string
    otherNickName: string
    propId: number
    propName: string
    type: number
  }[]
  page: number
  pageSize: number
  total: number
  next: boolean
}
interface SubRes {
  list: {
    lastLoginTime: string
    mobile: string
    traderAvatar: string
    traderNickname: string
    traderId: string
  }[]
  page: number
  pageSize: number
  total: number
}
interface SubContribute {
  list: {
    amount: string
    createTime: number
    propId: number
    propName: string
    traderId: string
  }[]
  page: number
  pageSize: number
  total: number
}

interface UserInfo {
  online: number
  coin: string
  createDate: string
  inviteUserId: string
  mobile: string
  star: string
  traderAvatar: string
  traderNickname: string
  userId: string
}
