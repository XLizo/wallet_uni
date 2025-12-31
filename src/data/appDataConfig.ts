const userInfo: UserInfoT = {
  user_id: 'xxxxx',
  avatar: '0',
  nick_name: 'XXXXX',
  id_card: '',
  real_name: '',
  role: '',
  type: '',
  exp_times: '',
  balance: 0,
}

const payCard: PayCardT = {
  card_number: '',
  real_name: '',
  bank_name: '',
  type: '',
  is_default: '',
}

const orderInfo: OrderInfoT = {
  out_no: '',
  id: '',
  userm: {
    mobile: '',
    real_name: '',
  },
  number: '',
  collection: {
    card_number: '',
    real_name: '',
    bank_name: '',
    type: '',
  },
  created_at: '',
  countdown: '',
  user_id_m: '',
  status_ing: '10',
  price: '',
}
const exchangeCenter = {
  topData: {
    price: '', // 今日指导价
    sum_buy: '', // 全网需求量
    day_ok: '', // 今日成交量
  },
  eCard: {
    id: '',
    nick_name: '',
    avatar: '',
    residue: '', // 交易货币量
    collection: {
      type: '', // 钱包类型
    },
    price: '', // 价格
  },
}
export const appDataConfig = {
  userInfo,
  payCard,
  orderInfo,
}
