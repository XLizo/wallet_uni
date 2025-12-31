interface UserInfoT {
  user_id: string
  avatar: string
  nick_name: string
  id_card: string
  real_name: string
  role: string
  type: string
  exp_times: string
  balance: number
}

interface PayCardT {
  card_number: string
  real_name: string
  bank_name: string
  type: string
  is_default: string
}

interface OrderInfoT {
  out_no: string
  id: string
  userm: {
    mobile: string
  }
  number: string
  collection: {
    card_number: string
    real_name: string
    bank_name: string
    type: string
  }
  created_at: string
  countdown: string
  user_id_m: string
  status_ing: string
  price: string
}
