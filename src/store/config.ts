import {config, enums} from '@/service/common'
import { defineStore } from 'pinia'
import {bindAddressAPI} from "@/service/user";

export const useConfigStore = defineStore('config', () => {
  const orderStarttime = ref('')
  const orderEndtime = ref('')
  const currentStatus = ref(1)
  const contact_information = ref('')
  // 申请服务商费用
  const merchant_apply_freeze = ref(null)
  // 申请天数
  const merchant_apply_freeze_day = ref(null)
  // 看到自己的挂单
  const buy_me = ref(false)
  // 枚举字段
  const enumsConfig = ref({})
  // 去除100记录类型
  const beforeOrderStatus = ref({})
  // 所有记录类型
  const OrderStatus = ref({})
  // 会长申请冻结
  const union_min_freeze = ref(null)
  // 挂单买入提示
  const vorder_union_buy_commission = ref([])
  // 挂单卖出提示
  const vorder_union_sell_commission = ref([])
  // 钱包获取绑定地址
  const bind_address1 = ref('')

  const getConfig = async () => {
    config().then((res) => {
      orderStarttime.value = res.data.order_starttime
      orderEndtime.value = res.data.order_endtime
      contact_information.value = res.data.contact_information
      buy_me.value = res.data.buy_me
      merchant_apply_freeze.value = res.data.merchant_apply_freeze
      merchant_apply_freeze_day.value = res.data.merchant_apply_freeze_day
      union_min_freeze.value = res.data.union_min_freeze
      vorder_union_buy_commission.value = res.data.vorder_union_buy_commission
      vorder_union_sell_commission.value = res.data.vorder_union_sell_commission
    })
    enums().then(res => {
      enumsConfig.value = res.data
      OrderStatus.value = res.data.OrderStatus
      let before = res.data.OrderStatus
      delete before['100']
      beforeOrderStatus.value = before
    })
    const _res = await bindAddressAPI()
    bind_address1.value = _res.data.address1
  }
  const setStatus = (status) => {
    currentStatus.value = status
  }
  return {
    bind_address1,
    OrderStatus,
    beforeOrderStatus,
    orderEndtime,
    orderStarttime,
    contact_information,
    merchant_apply_freeze,
    merchant_apply_freeze_day,
    vorder_union_buy_commission,
    vorder_union_sell_commission,
    enumsConfig,
    union_min_freeze,
    getConfig,
    currentStatus,
    buy_me,
    setStatus,
  }
})
