import {defineStore} from "pinia";
import {useConfigStore} from "@/store/config";

export const useFormStore = defineStore(
    'form',
    () => {
      const config = useConfigStore()
      // 当前表单
      const currentForm = ref('')
      // 表单内容
      const formContent = ref({})
      // TODO 获取指导价格
      // 兑入对出切换
      const hungUpStatus = ref(1)
      const changeStatus = (data) => {
        hungUpStatus.value = data
      }
      // 当前余额
      const balance = ref(0)
      const min = ref([])
      const max = ref([])
      const min_num = ref([])
      const max_num = ref([])
      // 提示内容
      const tipsContent = ref('')
      // 获取服务商身份
      // 拿到依赖数据
      const identity = ref('')
      const getIdentity = (data) => {
        balance.value = data.balance
        min.value = data.min_limit
        max.value = data.max_limit
        min_num.value = data.min_num_limit
        max_num.value = data.max_num_limit
      }
      // 所有表单的配置
      const formList = {
        // 挂单
        'hangUp': [
          {
            label: '单价',
            value: 'price',
            placeholder: '请输入单价',
            clearable: false,
            unit: 'CNY',
            rules: [
              {
                required: true,
                errorMessage: '单价不能为空',
              },
              {
                validateFunction:function(rule,value,data,callback){
                  if (Number(value) < min.value[Number(!hungUpStatus.value)]) {
                    callback('已小于最低单价')
                  } else if (Number(value) > max.value[Number(!hungUpStatus.value)]) {
                    callback('已大于最高单价')
                  }
                  return true
                }
              }
            ]
          },
          {
            label: '请输入限额',
            value: ['min', 'max'],
            noLabel: true,
            placeholder: '',
            clearable: false,
            unit: '',
            rules:[
              [
                {
                  required: true,
                  errorMessage: '最小限额不能为空',
                },
                {
                  validateFunction:function(rule,value,data,callback){
                    if (Number(value) === 0 && Number(hungUpStatus.value) === 1) {
                      callback('兑出最小限额不能为0')
                    }
                    return true
                  }
                },
                {
                  validateFunction:function(rule,value,data,callback){
                    if (Number(value) < min_num.value[Number(!hungUpStatus.value)]) {
                      callback('不得低于最小限额' + min_num.value[Number(!hungUpStatus.value)])
                    }
                  }
                }
              ],
              [
                {
                  required: true,
                  errorMessage: '最大限额不能为空',
                },
                {
                  validateFunction:function(rule,value,data,callback){
                    if (Number(value) === 1 && Number(hungUpStatus.value) === 1) {
                      callback('兑出最大限额不能为1')
                    }
                    return true
                  }
                },
                {
                  validateFunction:function(rule,value,data,callback){
                    if (Number(value) < Number(data.min)) {
                      callback('最大限额不能小于最小限额')
                    } else if ((Number(value) > Number(balance.value/ 1000)) && Number(hungUpStatus.value) === 1) {
                      callback('余额不足')
                    }
                    return true
                  }
                },
                {
                  validateFunction:function(rule,value,data,callback){
                    if (Number(value) > max_num.value[Number(!hungUpStatus.value)]) {
                      callback('不得高于最大限额' + max_num.value[Number(!hungUpStatus.value)])
                    }
                  }
                }
              ]
            ],
          },
          {
            label: '挂单数量',
            value: 'number',
            placeholder: '请输入挂单数量',
            clearable: false,
            unit: 'FWGHT',
            rules:[
              {
                required: true,
                errorMessage: '挂单数量不能为空',
              },
              {
                validateFunction:function(rule,value,data,callback){
                  if (Number(value) === 1 && Number(value) > Number(balance.value/1000)) {
                    console.log('=====0====')
                    callback('余额不足')
                    return
                  }
                  let resultNumber = 0
                  console.log('=====1====')
                  if (Number(hungUpStatus.value) === 0) {
                    Object.entries(config.vorder_union_buy_commission).forEach(item => {
                      if (Number(value) > Number(item[0])) {
                        resultNumber = Number(item[1])
                      }
                    })
                    if (balance.value/1000 < resultNumber) {
                      callback('兑入手续费不足')
                      console.log('=====2====')
                      return
                    }
                  } else {
                    Object.entries(config.vorder_union_sell_commission).forEach(item => {
                      if (Number(value) > Number(item[0])) {
                        resultNumber = Number(item[1])
                      }
                      console.log('=====3.1====')
                    })
                    if (Number(balance.value/1000) < Number(value) + resultNumber) {
                      callback('兑出手续费不足')
                      console.log('=====3====')
                      return
                    }
                  }
                  console.log(callback(),'---------')
                  return true
                }
              }
            ]
          }
        ],
        // 兑入兑出
        'trade': [
          {
            label: '数量',
            value: 'number',
            placeholder: '请输入数量',
            rules: [
              {
                required: true,
                errorMessage: '数量不能为空',
              },
            ]
          }
        ],
        // '划转'
        'transfer': [
          {
            label: '数量',
            value: 'number',
            placeholder: '请输入划转数量',
            rules: [
              {
                required: true,
                errorMessage: '数量划转不能为空',
              },
            ]
          }
        ],
        // 申请
        'apply': [
          {
            label: '姓名',
            value: 'name',
            placeholder: '请输入姓名',
            rules: [
              {
                required: true,
                errorMessage: '姓名不能为空',
              },
            ]
          },
          {
            label: '身份证',
            value: 'id_card',
            placeholder: '请输入身份证',
            rules: [
              {
                required: true,
                errorMessage: '身份证不能为空',
              },
            ]
          },
          {
            label: '电子邮箱',
            value: 'email',
            placeholder: '请输入电子邮箱',
            rules: [
              {
                required: true,
                errorMessage: '电子邮箱不能为空',
              },
            ]
          },
          {
            label: '收件人',
            value: 'recipient',
            placeholder: '请输入收件人名字',
            rules: [
              {
                required: true,
                errorMessage: '收件人名字不能为空',
              },
            ]
          },
          {
            label: '手机号',
            value: 'recipient',
            placeholder: '请输入手机号',
            rules: [
              {
                required: true,
                errorMessage: '手机号不能为空',
              },
            ]
          },
          {
            label: '所在地区',
            value: 'recipient',
            placeholder: '请输入所在地区',
            rules: [
              {
                required: true,
                errorMessage: '所在地区不能为空',
              },
            ]
          },
          {
            label: '地址详情',
            value: 'address_detail',
            placeholder: '小区、写字楼、门牌号等详细信息',
            rules: [
              {
                required: true,
                errorMessage: '地址详情不能为空',
              },
            ]
          },
        ],
        // 修改昵称
        'nickname': [
          {
            label: '昵称',
            noLabel: true,
            value: 'nickname',
            placeholder: '请输入要修改的昵称',
            rules: [
              {
                required: true,
                errorMessage: '昵称不能为空',
              },
            ]
          }
        ],
        // 添加支付宝
        'addAlipay': [
          {
            label: '姓名',
            value: 'real_name',
            disabled: true,
            placeholder: '请输入姓名',
            rules: [
              {
                required: true,
                errorMessage: '姓名不能为空',
              },
              {
                pattern: /^[\u4e00-\u9fa5\u00B7]+$/,
                errorMessage: '姓名输入有误',
              },
            ]
          },
          {
            label: '支付宝账号',
            value: 'card_number',
            placeholder: '请输入您的支付宝账号',
            rules: [
              {
                required: true,
                errorMessage: '支付宝账号不能为空',
              },
              {
                pattern: /^(?:\d{11}|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/,
                errorMessage: '支付宝账号输入有误',
              },
            ]
          },
        ],
        // 添加银行卡
        'addBankCard': [
          {
            label: '姓名',
            value: 'real_name',
            disabled: true,
            placeholder: '请输入姓名',
            rules: [
              {
                required: true,
                errorMessage: '姓名不能为空',
              },
              {
                pattern: /^[\u4e00-\u9fa5\u00B7]+$/,
                errorMessage: '姓名输入有误',
              },
            ]
          },
          {
            label: '银行名称',
            value: 'bank_name',
            placeholder: '请输入银行名称',
            rules: [
              {
                required: true,
                errorMessage: '银行名称不能为空',
              },
              {
                pattern: /^[\u4e00-\u9fa5]+$/,
                errorMessage: '银行名称输入有误',
              },
            ]
          },
          {
            label: '银行卡号',
            value: 'card_number',
            placeholder: '请输入您的银行卡号',
            rules: [
              {
                required: true,
                errorMessage: '银行卡号不能为空',
              },
              {
                pattern: /^[0-9]{16,19}$/,
                errorMessage: '银行卡号输入有误',
              },
            ]
          },
        ],
      }
      // 设置提示内容
      const setTipsContent = (param) => {
        tipsContent.value = param
      }
      return {
        currentForm,
        formList,
        formContent,
        identity,
        changeStatus,
        getIdentity,
        setTipsContent
      }
    }
)
