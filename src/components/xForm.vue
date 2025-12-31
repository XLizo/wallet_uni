<script setup lang="ts">

import UniFormsItem from "@/uni_modules/uni-forms/components/uni-forms-item/uni-forms-item.vue";
import UniEasyinput from "@/uni_modules/uni-easyinput/components/uni-easyinput/uni-easyinput.vue";
import {useFormStore} from "@/store/form";
import UniForms from "@/uni_modules/uni-forms/components/uni-forms/uni-forms.vue";
import {useToast} from "wot-design-uni";
defineOptions({
  name: 'xForm'
})
const prop = defineProps({
  // 表单配置
  cForm: '',
  // 提交按钮文字,
  btnText: '',
  // 是否在底部
  isBottom: {
    default: false,
  },
  // 相对定位底部
  reBottom: {
    default: false,
  },
  // 单表单无标题
  noLabel: {
    default: false
  },
  // 依赖数据
  dConfig: {
    type: Object,
    default: () => {
      return {}
    }
  },
  // 提交按钮文字
  btnText: {
    type: String,
    default: '提交'
  },
  // 是否在底部
  isBottom: {
    type: Boolean,
    default: false
  },
  // 单表单无标题
  noLabel: {
    type: Boolean,
    default: false
  },
  // 依赖数据
  dConfig: {
    type: Object,
    default: {}
  }
})
const useForm = useFormStore()
const form = useForm.formList[prop.cForm]
let formContent = ref({})
const customForm = ref()
// 额外规则

// 拿到规则集合
let rules = ref({})

const emit = defineEmits(['submit', 'inputV', 'toast', 'showTips'])
// 表单样式
const styles = {
  borderColor: 'transparent',
  backgroundColor: '#fafafa',
  color: '#333',
}
// 规则初始化
// 自定义规则初始化
// onReady(() => {
//   console.log(customForm.value, 'cus')
// })
onMounted(() => {
  // 表单初始化
  toRaw(form).forEach(item => {
    if (isArray(item.value)) {
      item.value.forEach((_i, index) => {
        formContent.value[_i] = ''
        rules.value[_i] = {}
        rules.value[_i].rules = [...item.rules[index]]
      })
    } else {
      formContent.value[item.value] = ''
      rules.value[item.value] = {}
      rules.value[item.value].rules = [...item.rules]
    }
  })
  // 添加依赖数据
  Object.keys(toRefs(prop.dConfig)).forEach((item, index) => {
    if (toRefs(prop.dConfig)[item] !== null) {
      formContent.value[item] = toRefs(prop.dConfig)[item]
    }
  })
  customForm.value.setRules(rules.value)
})

// customForm.value
function isArray(param) {
  return Array.isArray(param)
}

const submit = async () => {
  if (prop.cForm === 'hangUp') {
    if (!prop.dConfig.isCheckPay) {
      emit('toast', '请先选择支付方式')
      return
    }
  }
  try {
    const res = await customForm.value.validate()
    emit('submit', res)
  } catch (err) {
    emit('showTips', err[0].errorMessage)
  }
}
// 表单key
const key = []
toRaw(form).map(item => item.value).forEach(item => {
  if (isArray(item)) {
    item.forEach(i => {
      key.push(i)
    })
  } else {
    key.push(item)
  }
})
// 按钮变亮状态
const active = ref({})
key.forEach(item => {
  active.value[item] = 0
})
const toast = useToast()
const handleEmitInput = (value, label, key) => {
  emit('inputV', {value, label})
  if (value) {
    active.value[key] = true
  } else {
    active.value[key] = false
  }
}
</script>

<template>
  <uni-forms ref="customForm" labelWidth="80px" label-position="top" :rules="form.rules" :modelValue="formContent">
    <!--          表单-->
    <view class="xInput" :class="{'re' : reBottom}">
      <view :class="{'bg-white': prop.cForm === 'hangUp', 'p30' :reBottom}">
        <uni-forms-item
            v-for="(item, index) in form"
            :name="item.value"
            :label="item.label"
            :labelHidden="noLabel"
            :key="index"
            :class="{'mb': item.label === '单价'}"
        >
          <uni-easyinput
              v-if="!isArray(item.value)"
              v-model="formContent[item.value]"
              @input="handleEmitInput($event, item.label, item.value)"
              :disabled="item.disabled && !dConfig.is_server"
              :placeholder="item.placeholder"
              :styles="styles"
              :clearable="item.clearable"
              :inputBorder="true"
              :primaryColor="'#09AA8CFF'"
              placeholder-style="
                font-size: 28rpx;
                color: #cacaca;
"
          />
          <view class="unit" v-if="!isArray(item.value) && item.unit">{{ item.unit }}</view>
          <view v-if="isArray(item.value)" style="display: flex;justify-content: space-between;width: 100%;height: 100%;align-items: center;">
            <view class="sep-box">
              <uni-forms-item
                  :name="item.value[0]"
                  :labelHidden="item.noLabel"
              >
                <uni-easyinput
                    v-model="formContent[item.value[0]]"
                    :name="item.value[0]"
                    :placeholder="item.placeholder"
                    :styles="styles"
                    @input="handleEmitInput($event, item.label, item.value[0])"
                    :inputBorder="true"
                    :clearable="item.clearable"
                    :primaryColor="'#09AA8CFF'"
                    placeholder-style="
                font-size: 28rpx;
                color: #cacaca;
"
                />
              </uni-forms-item>
              <view class="unit">FWGHT</view>
            </view>
            -
            <view class="sep-box">
              <uni-forms-item
                  :name="item.value[1]"
                  :labelHidden="true"
              >
                <uni-easyinput
                    v-model="formContent[item.value[1]]"
                    :name="item.value[1]"
                    :placeholder="item.placeholder"
                    :styles="styles"
                    @input="handleEmitInput($event, item.label, item.value[1])"
                    :inputBorder="true"
                    :clearable="item.clearable"
                    :primaryColor="'#09AA8CFF'"
                    placeholder-style="
                font-size: 28rpx;
                color: #cacaca;
"
                />
              </uni-forms-item>

              <view class="unit">FWGHT</view>
            </view>
          </view>
        </uni-forms-item>
      </view>
      <slot name="inner"/>
      <view
          style="display: flex;width: 100%;justify-content: center"
          :class="{'re-bottom': reBottom}"
          >
        <view
            :class="{'isBottom' :isBottom, }"
        >
          <button type="primary" size="mini" @click="submit('customForm')" class="btn" :class="{'in-active': !Object.values(active).every(item => item === true)}">{{ prop.btnText }}</button>
        </view>
      </view>
    </view>
  </uni-forms>
</template>

<style lang="scss">
page {
  background: white;
}
.bg-white {
  background: white;
}
.mb {
  margin-bottom: 40rpx!important;
}
.p30 {
  padding: 0 30rpx;
}
.unit {
  position: absolute;
  right: 30rpx;
  top: 50%;
  transform: translateY(-50%);
  font-size: 28rpx;
}
.example {
  padding: 15px;
  background-color: #fff;
}
.sep-box {
  width: 47%;position:relative;
}
.segmented-control {
  margin-bottom: 15px;
}
.button-group {
  margin-top: 15px;
  display: flex;
  justify-content: space-around;
}
.form-item {
  display: flex;
  align-items: center;
  flex: 1;
}
.button {
  display: flex;
  align-items: center;
  height: 35px;
  line-height: 35px;
  margin-left: 10px;
}

.btn {
  box-sizing: border-box;
  width: 610rpx;
  height: 88rpx;
  font-size: 32rpx!important;
  font-weight: 400;
  line-height: 88rpx!important;
  color: #ffffff;
  text-align: center;
  vertical-align: center;
  background: linear-gradient(90deg, #09aa8c, #00807d);
  border-radius: 44rpx;
  &::after {
    border: none!important;
  }
  &.in-active {
    color: #7c807d !important;
    background: #f4f5f6;
  }
  &.small {
    //padding: 0 79rpx;
    box-sizing: border-box;
    width: 396rpx;
  }
}
.isBottom {
  //width: 100%;
  position: absolute;
  bottom: 69rpx;
  //top: 2415rpx;
  //z-index: 999;
  width: 80%;
}
.re {
  position: relative;
}
.re-bottom {
  position: absolute;
  display: flex;
  justify-content: center;
  bottom: -317rpx;
  //top: 2415rpx;
  //top: 310rpx;
  z-index: 999;
  width: 100%;
  background: transparent;
}
</style>
