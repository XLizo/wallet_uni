<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '申请入驻',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import {apply, applyAPI, cancelPledgeAPI, freezeAPI, getAccountAPI, outAPI, uploadImgAPI} from '@/service/user'
import {useConfigStore, useUserStore} from '@/store'
import {back, navigateByUrl, switchTab} from '@/tool/navigate'
import { useToast } from 'wot-design-uni'
import { REconfig } from '@/config/RE'
import {formatCurrency, parseTimesStr} from "../../../utils";
const useConfig = useConfigStore()
console.log(useConfig, 'config')
const reject = ref(0)
const nextStatus = ref(false)
const exp_time = ref(null)
const more_info = ref('')
// const previewImage = ref(null);
onLoad(async (options) => {
  pageStatus.value = options.status
  exp_time.value = options.exp_time
  more_info.value = options.reject_desc
  if (exp_time.value) {
    exp_time.value = parseTimesStr(exp_time.value * 1000)
  }
  const account = await getAccountAPI()
  balance.value = account.data[0].blance
  if (options.status === '0') {
    navTitle.value = navTitleMap[0]
  } else {
    navTitle.value = navTitleMap[1]
  }
})
const useUser = useUserStore()
const toast = useToast()
const token = useUser.userInfo.token
// 申请表单
const iptItem = ref([
  {
    label: '姓名',
    value: 'name',
  },
  {
    label: '身份证',
    value: 'id_card',
  },
  {
    label: '电子邮箱',
    value: 'email',
  },
])
const form = reactive({
  name: '',
  id_card: '',
  recipient: '',
  email: '',
  phone: '',
  address_detail: '',
  address_id: '',
  zmImg: '',
  fmImg: '',
})
const fileList1 = ref<any[]>([])
const fileList2 = ref<any[]>([])
const fileList3 = ref<any[]>([])
const fileList4 = ref<any[]>([])
// 申请按钮状态
const inActive = () => {
  return (
      form.name &&
      Boolean(IdCardRule(form.id_card)) &&
      Boolean(form.recipient) &&
      EmailRule(form.email) &&
      PhoneRule(form.phone) &&
      Boolean(form.address_detail) &&
      Boolean(form.address_id) &&
      Boolean(fileList1.value.length !== 0) &&
      Boolean(fileList2.value.length !== 0) &&
      Boolean(fileList3.value.length !== 0) &&
      Boolean(fileList4.value.length !== 0)
  )
}
// 表单提示文字
const formTips = (name, value) => {
  // 表单名
  // 先验证是否为空
  if (!value) {
    console.log(value, 'value')
    return mapName[name] + '不能为空'
  } else {
    if (tipsRule[name].check) {
      if (!tipsRule[name].rule(value)) {
        return mapName[name] + '输入有误'
      }
    }
  }
  return ''
}
const mapName = {
  name: '姓名',
  id_card: '身份证',
  recipient: '收件人',
  email: '电子邮箱',
  phone: '手机号',
  address_detail: '地址详情',
  address_id: '收货地址',
  zm: '正面照',
  fm: '反面照',
}
// 规则
const ZnRule = (value) => {
  return REconfig.NOzn.test(value)
}
const PhoneRule = (value) => {
  return REconfig.PHONE.test(value)
}
const EmailRule = (value) => {
  return REconfig.EMAIL.test(value)
}
const IdCardRule = (value) => {
  return REconfig.idCard.test(value)
}
const tipsRule = {
  name: {
    check: false,
    message: '',
    rule: '',
  },
  id_card: {
    check: true,
    message: '',
    rule: IdCardRule,
  },
  recipient: {
    check: false,
    message: '',
    rule: IdCardRule,
  },
  email: {
    check: true,
    message: '',
    rule: EmailRule,
  },
  phone: {
    check: true,
    message: '',
    rule: PhoneRule,
  },
  address_detail: {
    check: false,
  },
  address_id: {
    check: false,
  },
  zm: {
    check: false,
  },
  fm: {
    check: false,
  },
}
const disabled = ref(false)
const onKeyVinInput = async (e) => {
  const inputRule = /[^\u4e00-\u9fa5]+/g // 修改inputRule 的值
  await nextTick()
  form.name = form.name.replace(inputRule, '')
}
const currentRule = ref([])
const handleBlur = (name) => {
  currentRule.value.push(name)
  console.log(form[name])
}
const handleFocus = (name) => {
  if (currentRule.value.indexOf(name) !== -1) {
    currentRule.value.splice(currentRule.value.indexOf(name), 1)
  }
  console.log(currentRule.value)
}
const findRule = (name) => {
  const arr = [...currentRule.value]
  return arr.indexOf(name) !== -1
}
const handleSubmit = async () => {
  console.log('---')
  if (!PhoneRule(form.phone)) {
    toast.error('手机号输入有误')
  }
  if (!inActive() || disabled.value) {
    return
  }
  console.log('++')
  disabled.value = true
  const res = await applyAPI({
    name: form.name,
    id_card: form.id_card,
    recipient: form.recipient,
    email: form.email,
    phone: form.phone,
    address_detail: form.address_detail,
    address_id: form.address_id,
    zm: fileList1.value,
    fm: fileList2.value,
    shouchi: fileList3.value,
    chengnuoshu: fileList4.value,
  })
  if (res.code === 200) {
    toast.success('申请已发送')

    setTimeout(() => {
      pageStatus.value = '3'
      model.value = true
      form.name = null
      form.id_card = null
      form.email = null
      form.phone = null
      form.address_detail = null
      form.address_id = null
      fileList1.value = []
      fileList2.value = []
      fileList3.value = []
      fileList4.value = []
      // back()
    }, 1000)
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
  disabled.value = false
}
// 请求基准地址
const baseUrl = import.meta.env.VITE_SERVER_BASEURL
// 上传
async function handleChange1({ fileList: files }) {
  const res = JSON.parse(files[0].response)
  if (res.code === 200) {
    fileList1.value = res.data.id
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    fileList1.value = []
  }
}
async function handleChange2({ fileList: files }) {
  const res = JSON.parse(files[0].response)
  if (res.code === 200) {
    fileList2.value = res.data.id
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    fileList2.value = []
  }
}
async function handleChange3({ fileList: files }) {
  const res = JSON.parse(files[0].response)
  if (res.code === 200) {
    fileList3.value = res.data.id
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    fileList3.value = []
  }
}
async function handleChange4({ fileList: files }) {
  const res = JSON.parse(files[0].response)
  if (res.code === 200) {
    fileList4.value = res.data.id
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    fileList4.value = []
  }
}

// 导航状态
const navTitle = ref('')
const navTitleMap = [
  '质押',
  '质押状态',
  '申请入驻',
]
// 页面状态
// 0: 质押中 1: 已质押 2: 申请入驻 3: 申请状态: 申请中 4: 申请状态: 失败 5: 取消质押审核中 6: 服务商
const pageStatus = ref('0')
const isProcessing = ref(false)
// 点击质押提示
const showTips = ref(false)
const showTips2 = ref(false)
// 联系客服
const model = ref(false)
// 复制
const handleCopy = () => {
  copyToClipboard(contact_information)
  toast.success({
    msg: '复制成功',
    zIndex: 1002
  })
}
// 查看实例
const showExample = ref(false)
const currentE = ref(0)
const showEMap = ['身份证正面', '身份证反面', '身份证信息可见并露出手肘', '身份证+承诺书', '承诺书模板']
const handleShowE = (_, index) => {
  currentE.value = index
  showExample.value = true
  showTitle.value = showEMap[index]
}
const showTitle = ref('身份证正面')
// 质押
const nextStep = ref(true)
// 是否质押
const hasPledge = ref(true)
// 获取当前日期
let today = new Date();

// 创建一个新的日期对象，代表15天后
let futureDate = new Date();
futureDate.setDate(today.getDate() + 15);

// 余额
// 获取余额
const balance = ref(0)

// 确认质押
const handleConfirm1 = async () => {
  showTips.value = false
  console.log(balance.value)
  if (Number(balance.value / 1000) < Number(useConfig.merchant_apply_freeze)) {
    toast.error({
      msg: '余额不足',
      zIndex: '10000000000'
    })
  } else {
    // TODO 确认质押
    const res = await freezeAPI()
    if (res.code === 200) {
      toast.success('质押成功')
      showTips.value = false
      pageStatus.value = '2'
      navTitle.value = navTitleMap[1]
    } else {
      toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
    }
  }
}
const handleConfirm2 = async () => {
  showTips2.value = false
  const res = await outAPI()
  if (res.code === 200) {
    toast.success({
      msg: '退出申请已提交审核',
      zIndex: 100000
    })
    pageStatus.value = '5'
  } else {
    toast.error({
       msg: res.message,
       zIndex: 100000
    })
  }
}
// 取消质押
const handleCancelF = async () => {
  console.log('----')
  const res = await cancelPledgeAPI()
  if (res.code === 200) {
    toast.success('取消质押成功')
    pageStatus.value = '0'
  } else {
    toast.show({
      iconClass: 'link-unlink',
      msg: res.message,
      duration: 3000,
      zIndex: 100000
    })
  }
}
// 返回
const handleBack = () => {
  if (pageStatus.value === '3' || pageStatus.value === '2') {
    switchTab('交易中心')
  } else {
    back()
  }
}
const handleShowPre = () => {
  uni.previewImage({urls: ['/static/img/promise.jpg']})
}
</script>

<template>
  <view :class="{h100: isProcessing, outer: pageStatus === '0' || pageStatus === '1' }">
    <x-navigator :title="navTitle" :show-action="true" @update-data="handleBack"/>
    <!--    质押-->
    <view v-if="!nextStatus">
      <div style="padding-bottom: 50rpx;">
        <div class="c-outer" style="padding: 0 40rpx">
<!--          <div class="card" style="padding: 20rpx 0 0">-->
          <div class="card">
            质押须知
<!--            <image src="/static/img/bg/dail.jpg" mode="widthFix" style="width: 100%" />-->
<!--            <div class="grey-line"></div>-->
<!--            <div style="padding: 0 30rpx 30rpx">-->
            <div>
              <div v-if="pageStatus !== '0'">
                <div mt-30rpx style="display: flex;width: 100%;justify-content: space-between;">
                  <div class="grey-title">质押状态</div>
                  <div class="normal-text" v-if="pageStatus !== '5'">已质押</div>
                  <div class="normal-text" v-else>质押退回审核中</div>
                </div>
                <div mt-30rpx style="display: flex;width: 100%;justify-content: space-between;">
                  <div class="grey-title">质押时间</div>
                  <div class="normal-text">{{ exp_time }}</div>
                </div>
                <div mt-30rpx style="display: flex;width: 100%;justify-content: space-between;">
                  <div class="grey-title">质押金额</div>
                  <div class="num-detail">
                    <div class="num">{{ formatCurrency(useConfig.merchant_apply_freeze) }}</div>
                    <div class="unit">FWGHT</div>
                  </div>
                </div>
              </div>
              <div v-else>
                <div mt-30rpx style="display: flex;width: 100%;justify-content: space-between;">
                  <div class="grey-title">质押金额</div>
                  <div class="num-detail">
                    <div class="num">{{ formatCurrency(useConfig.merchant_apply_freeze) }}</div>
                    <div class="unit">FWGHT</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </view>
<!--      v-if="(!isProcessing && Number(reject) !== 2) || Number(reject) === 9"-->
    <!--    申请-->
    <view  v-if="pageStatus === '2' && nextStatus" class="toApply">
      <view class="card">
        <view
            class="ipt-item"
            v-for="(item, index) in iptItem"
            :key="index"
            style="position: relative"
        >
          <view class="sub-title">{{ item.label }}</view>
          <input
              v-if="item.label !== '姓名'"
              clearable="true"
              @blur="handleBlur(item.value)"
              @focus="handleFocus(item.value)"
              class="ipt"
              v-model="form[item.value]"
              disableColor
              :placeholder="'请输入您的' + item.label"
              placeholder-style="font-size: 28rpx;color: #cacaca;"
          />
          <input
              v-else
              class="ipt"
              @input="onKeyVinInput"
              @blur="handleBlur(item.value)"
              @focus="handleFocus(item.value)"
              v-model="form[item.value]"
              :placeholder="'请输入您的' + item.label"
              placeholder-style="font-size: 28rpx;color: #cacaca;"
          />
          <view
              style="bottom: -40rpx; left: 30rpx"
              class="common-rule"
              v-if="item.label === '身份证'"
          >
            <text v-if="findRule(item.value)">
              {{ formTips(item.value, form.id_card) }}
            </text>
          </view>
          <view
              style="bottom: -40rpx; left: 30rpx"
              class="common-rule"
              v-if="item.label === '姓名' && !form.name"
          >
            <text v-show="findRule(item.value)">
              {{ formTips(item.value, form.id_card) }}
            </text>
          </view>
          <view
              style="position: relative; left: 30rpx; padding-top: 5rpx; margin-top: 5rpx"
              class="common-rule"
              v-if="item.value === 'email'"
          >
            <text v-if="findRule(item.value)">
              {{ formTips(item.value, form.email) }}
            </text>
          </view>
        </view>
      </view>
      <view class="card" mt-20rpx>
        <view class="main-title">快递收货地址</view>
        <view class="ipt-item" style="position: relative">
          <view class="sub-title">收件人</view>
          <input
              class="ipt"
              :placeholder="'请输入收件人名字'"
              @blur="handleBlur('recipient')"
              @focus="handleFocus('recipient')"
              v-model="form.recipient"
              placeholder-style="font-size: 28rpx;color: #cacaca;"
          />
          <view style="bottom: -40rpx; left: 30rpx" class="common-rule">
            <!-- <text v-if="findRule('recipient')"> -->
            <text v-if="findRule('recipient')">{{ formTips('recipient', form.recipient) }}</text>
          </view>
        </view>
        <view class="ipt-item" style="position: relative">
          <view class="sub-title">手机号</view>
          <input
              class="ipt"
              :placeholder="'请输入手机号'"
              @blur="handleBlur('phone')"
              @focus="handleFocus('phone')"
              v-model="form.phone"
              placeholder-style="font-size: 28rpx;color: #cacaca;"
              maxlength="11"
          />
          <view style="bottom: -40rpx; left: 30rpx" class="common-rule">
            <text v-if="findRule('phone')">
              {{ formTips('phone', form.phone) }}
            </text>
          </view>
        </view>

        <view class="ipt-item">
          <view class="sub-title">所在地区</view>
          <input
              class="ipt"
              :placeholder="'请输入所在地区'"
              @blur="handleBlur('address_id')"
              @focus="handleFocus('address_id')"
              v-model="form.address_id"
              placeholder-style="font-size: 28rpx;color: #cacaca;"
          />
          <view style="bottom: -40rpx; left: 30rpx" class="common-rule">
            <text v-if="findRule('address_id')">
              {{ formTips('address_id', form.address_id) }}
            </text>
          </view>
        </view>
        <view class="ipt-item">
          <view class="sub-title">地址详情</view>
          <input
              class="ipt"
              @blur="handleBlur('address_detail')"
              @focus="handleFocus('address_detail')"
              v-model="form.address_detail"
              :placeholder="'小区、写字楼、门牌号等详细信息'"
              placeholder-style="font-size: 28rpx;color: #cacaca;"
          />
          <view
              style="position: relative; left: 30rpx; padding-top: 5rpx; margin-top: 5rpx"
              class="common-rule"
          >
            <text v-if="findRule('address_detail')">
              {{ formTips('address_detail', form.address_detail) }}
            </text>
          </view>
        </view>
      </view>
      <view class="card" mt-20rpx>
        <view class="main-title">上传身份证</view>
        <view class="img-box" mt-52rpx>
          <view class="item">
            <!-- :accept="'jpg/jpeg/png/gif/bmp'" -->
            <wd-upload
                :file-list="fileList1"
                :limit="1"
                :header="{
              token: token,
            }"
                :action="baseUrl + '/app/file/upload_img'"
                @change="handleChange1"
                custom-preview-class="previewImg"
            >
              <template #default>
                <view class="ic1" :class="fileList1.length > 0 ? 'active' : ''"></view>
              </template>
            </wd-upload>
            <view class="red-tips">身份证正面</view>
            <view class="blue-tips" @click="handleShowE($event, 0)">查看案例图></view>
          </view>
          <view class="item">
            <wd-upload
                :file-list="fileList2"
                :limit="1"
                :header="{
              token: token,
            }"
                :action="baseUrl + '/app/file/upload_img'"
                @change="handleChange2"
                custom-preview-class="previewImg"
            >
              <template #default>
                <view class="ic2" :class="fileList2.length > 0 ? 'active' : ''"></view>
              </template>
            </wd-upload>
            <view class="red-tips">身份证反面</view>
            <view class="blue-tips" @click="handleShowE($event, 1)">查看案例图></view>
          </view>
        </view>
        <view class="img-box" mt-52rpx>
          <view class="item">
            <!-- :accept="'jpg/jpeg/png/gif/bmp'" -->
            <wd-upload
                :file-list="fileList3"
                :limit="1"
                :header="{
              token: token,
            }"
                :action="baseUrl + '/app/file/upload_img'"
                @change="handleChange3"
                custom-preview-class="previewImg"
            >
              <template #default>
                <view class="ic4" :class="fileList3.length > 0 ? 'active' : ''"></view>
              </template>
            </wd-upload>
            <view class="red-tips">身份证信息可见并露出手肘</view>
            <view class="blue-tips" @click="handleShowE($event, 2)">查看案例图></view>
          </view>
          <view class="item">
            <wd-upload
                :file-list="fileList4"
                :limit="1"
                :header="{
              token: token,
            }"
                :action="baseUrl + '/app/file/upload_img'"
                @change="handleChange4"
                custom-preview-class="previewImg"
            >
              <template #default>
                <view class="ic3" :class="fileList4.length > 0 ? 'active' : ''"></view>
              </template>
            </wd-upload>
            <view class="red-tips">身份证+承诺书</view>
            <view class="blue-tips" @click="handleShowE($event, 3)">查看案例图></view>
          </view>
        </view>
        <div class="grey-line"></div>
        <div class="download-txt">
          <view class="blue-tips" style="font-size: 24rpx;" @click="handleShowPre">查看承诺书模板>
          </view>



<!--          <div class="dl-title">承诺书下载链接：</div>-->
<!--          <div class="link"><uni-link style="color: #1072EC;" href="https://www.baidu.com" text="https://www.baidu.com"/></div>-->
        </div>
        <!--        <view class="tips">-->
        <!--          <text>-->
        <!--            身份证拍照时需要加一个手写纸条-->
        <!--            <br />-->
        <!--            内容“仅供服务商认证实用+日期”-->
        <!--          </text>-->
        <!--        </view>-->
      </view>
    </view>
<!--    v-if="isProcessing && Number(reject) !== 9"-->
    <!--    审核中-->
    <view  v-if="pageStatus === '3' && nextStatus" class="processing">
      <m-icon
          v-if="pageStatus === '3'"
          :src="'/static/img/icon/processing-icon.png'"
          :size="90"
          mt-160rpx
      />
      <view class="info" fw-700 mt-320rpx>审核中 请您稍后</view>
    </view>
    <!--    申请失败-->
    <view v-if="pageStatus === '4' && nextStatus" class="processing">
      <m-icon :src="'/static/img/icon/error_icon.png'" :size="150" mt-160rpx />
      <view class="info" fw-700 mt-350rpx>您之前的审核已被拒绝, 请重新申请</view>
      <view class="info" mt-20rpx v-if="more_info">拒绝原因:
        {{ more_info }}
      </view>
    </view>
    <!--    质押按钮-->
    <view v-if="!nextStatus" mt-100rpx>
      <view
          class="footer-btn common-b-btn-box f2"
          :class="{addClass: pageStatus !== '0'}"
          style="position: fixed;"
      >
        <view
            class="btn in-active"
            style="width: 400rpx;margin-top: 24rpx;"
            mr-30rpx
            @click="showTips2 = true"
            v-if="pageStatus === '6'"
        >
          退出服务商
        </view>
        <view
            class="btn in-active"
            style="width: 400rpx;margin-top: 24rpx;"
            mr-30rpx
            @click="handleCancelF"
            v-if="pageStatus !== '0' && pageStatus !== '3' && pageStatus !== '6' && pageStatus !== '5'"
        >
          取消质押
        </view>
        <view
            class="btn in-active"
            style="width: 400rpx;margin-top: 24rpx;"
            mr-30rpx
            v-if="pageStatus === '5'"
        >
          退出审核中
        </view>
        <view
            class="btn"
            style="width: 400rpx;margin-top: 24rpx;"
            @click="nextStatus = true;navTitle = navTitleMap[2]"
            v-if="pageStatus !== '0' && pageStatus !== '1' && pageStatus !== '5' && pageStatus !== '6'"
        >
          下一步
        </view>
        <view
            v-if="pageStatus === '0'"
            class="btn"
            @click="showTips = true"
        >
          质押
        </view>
      </view>
    </view>
    <!--    申请-->
    <view v-if="nextStatus">
<!--      v-if="(!isProcessing && Number(reject) !== 2) || Number(reject) === 9"-->
      <view
          v-if="pageStatus === '2'"
          class="footer-btn common-b-btn-box f1"
          style="position: relative"
      >
        <view

            class="btn"
            :class="{
          'in-active': !inActive() || disabled,
        }"
            @click="handleSubmit"
        >
          确定
        </view>
      </view>
<!--      v-if="!isProcessing && Number(reject) === 2"-->

      <view
          v-if="pageStatus === '4'"
          class="footer-btn common-b-btn-box f3"
          style="position: fixed; bottom: 0rpx; background-color: transparent"
      >
        <view
            class="btn"
            @click="
          () => {
            pageStatus = '2'
          }
        "
        >
          重新申请
        </view>
      </view>
    </view>
    <!--    联系客服-->
    <view class="service" v-if="nextStatus" @click="model=true">
      <m-icon :src="'/src/static/img/icon/service-icon.png'" :size="133" class="icon"/>
    </view>
    <!--    提示-->
    <wd-popup
        v-model="showTips"
        class="modal-E"
        :close-on-click-modal="true"
        :custom-style="`width:620rpx;background: transparent;`"
        :z-index="99999"
    >
      <view
          class="modal-E modal-content"
          style="height: 400rpx; background-color: white; border-radius: 30rpx"
      >
        <view class="title">{{ '温馨提示' }}</view>
        <view class="info" style="text-align: center" text-26rpx>
          确定花费 {{ useConfig.merchant_apply_freeze }} FWGHT作为质押金吗?
        </view>
        <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
          <view class="btn btn-bg-grey" @click="showTips = false">取消</view>
          <view
              class="btn"
              @click="handleConfirm1"
          >
            确定
          </view>
        </view>
      </view>
    </wd-popup>
    <wd-popup
        v-model="showTips2"
        class="modal-E"
        :close-on-click-modal="true"
        :custom-style="`width:620rpx;background: transparent;`"
        :z-index="99999"
    >
      <view
          class="modal-E modal-content"
          style="height: 400rpx; background-color: white; border-radius: 30rpx"
      >
        <view class="title">{{ '温馨提示' }}</view>
        <view class="info" style="text-align: center" text-26rpx>
          确定要退出服务商吗?
        </view>
        <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
          <view class="btn btn-bg-grey" @click="showTips2 = false">取消</view>
          <view
              class="btn"
              @click="handleConfirm2"
          >
            确定
          </view>
        </view>
      </view>
    </wd-popup>
    <!--    查看案例-->
    <wd-popup
        v-model="showExample"
        class="modal-E"
        :close-on-click-modal="true"
        :custom-style="`width:620rpx;background: transparent;`"
        :z-index="99999"
    >
      <view
          class="modal-E modal-content"
          style="height: 700rpx; background-color: white; border-radius: 30rpx"
      >
        <view class="title">{{ showTitle }}</view>
        <view class="info" style="text-align: center" text-26rpx>
          <view>
            <m-icon :src="'/static/img/icon/showImg1.png'" :size="409" style="position: relative"/>
          </view>
        </view>
        <view class="m-btn-box" style="display: flex; justify-content: space-evenly">
          <view class="btn btn-bg-grey" @click="showExample = false">取消</view>
          <view
              class="btn"
          >
            确定
          </view>
        </view>
      </view>
    </wd-popup>
    <wd-popup
        v-model="model"
        class="modal"
        :close-on-click-modal="false"
        :custom-style="`width:80%;background: white;height: 80%;border-radius: 12rpx;`"
        :z-index="1000"
    >
      <view
          class="modal-content"
          style="box-sizing: border-box; width: 100%; height: 80%; background: white"
      >
        <m-icon :src="'/static/img/icon/copy_icon.png'" style="position:absolute;top: 507rpx;z-index: 1001;right: 37rpx" :size="33" @click="handleCopy"/>
        <image src="/static/img/icon/service-scroll.png" mode="widthFix" style="width: 600rpx"></image>
        <view class="btn-outer">
          <view class="close-btn" @click="model = false;pageStatus = '3'">我知道了</view>
        </view>
      </view>
    </wd-popup>
  </view>
</template>

<style scoped lang="scss">
@import '../../../uni';
page {
   @extend .f-r;
  position: relative;
  background: #f8fafd;
}

.service {
  position: fixed;
  bottom: 380rpx;
  right: 25rpx;
  .icon {
    right: 0;
  }
}

.modal-E {
  &.modal-content {
    box-sizing: border-box;
    width: 620rpx;
    height: 756rpx;
    padding: 60rpx 40rpx 0;
    background: linear-gradient(0deg, #fffffd, #e9feee);
    border-radius: 15rpx;
    .title {
      margin-bottom: 48rpx;
      font-size: 32rpx;
      font-weight: bold;
      line-height: 26rpx;
      color: #000000;
      text-align: center;
    }
    .inner {
      padding: 21rpx 41rpx;
      background: white;
      border-radius: 15rpx;
    }
    .m-btn-box {
      //margin: 0 auto;
      position: absolute;
      bottom: 60rpx;
      left: 0;
      display: flex;
      justify-content: center;
      width: 100%;
      background: transparent;
      .btn {
        @extend .text-center;
        width: 250rpx;
        height: 88rpx;
        margin-top: 67rpx;
        line-height: 88rpx;
        color: white;
        background: linear-gradient(90deg, #09aa8c, #00807d);
        border-radius: 44rpx;
      }
    }
  }
}
// 我知道了
.btn-outer {
  display: flex;
  justify-content: center;
  width: 100%;
  background: white;
}
// 关闭
.close-btn {
  width: 85%;
  height: 88rpx;
  margin-bottom: 48rpx;
  line-height: 88rpx;
  color: white;
  text-align: center;
  background: linear-gradient(90deg, #09aa8c, #00807d);
  border-radius: 44rpx;
}
.grey-title {
  font-size: 24rpx;
  color: #9FA4A0;
  line-height: 26rpx;
}
.normal-text {
  font-size: 24rpx;
  color: #292929;
}
.num-detail {
  display: flex;
  align-items: center;
  line-height: 32rpx;
  vertical-align: center;
  .num {
    color: #00807D;
    font-weight: bold;
    line-height: 32rpx;
    vertical-align: center;
    padding-right: 10rpx;
  }
  .unit {
    vertical-align: center;
    font-weight: bold;
    font-size: 32rpx;
    color: black;
    line-height: 32rpx;
  }
}
.outer {
  padding-bottom: 30rpx;
}
.processing {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}
.h100 {
  height: 100vh;
  padding-bottom: 0;
  background: white;
}
.toApply {
  padding: 0 40rpx;
}
.card {
  padding: 29rpx;
  background: #ffffff;
  border-radius: 12rpx;
  .tips {
    display: flex;
    justify-content: center;
    margin-top: 46rpx;
    font-size: 22rpx;
    font-weight: 400;
    color: #e8503a;
  }
  .ipt-item {
    position: relative;
    &:not(:last-child) {
      margin-bottom: 48rpx;
    }
  }
  .main-title {
    margin-bottom: 51rpx;
    font-size: 28rpx;
    font-weight: bold;
    line-height: 28rpx;
    color: #292929;
  }
  .sub-title {
    margin-bottom: 21rpx;
    font-size: 26rpx;
    font-weight: 400;
    line-height: 25rpx;
    color: #292929;
  }
  .ipt {
    height: 104rpx;
    padding-left: 30rpx;
    line-height: 104rpx;
    vertical-align: center;
    background-color: #fafafa;
    border-radius: 12rpx;
  }
}
.toApply {
  padding-bottom: 132rpx;
}

.grey-line {
  background: #F2F2F2;
  width: 100%;
  height: 2rpx;
  margin-top: 44rpx;
}
.img-box {
  display: flex;
  justify-content: space-evenly;
  padding-bottom: 90rpx;
  .item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 258rpx;
    height: 193rpx;
    //background: #fafafa;
    background: white;
    position: relative;

    .ic1 {
      width: 258rpx;
      height: 193rpx;
      background-image: url('@/static/img/icon/ic_bg1.png');
      background-size: contain;
    }
    .ic2 {
      width: 258rpx;
      height: 193rpx;
      background-image: url('@/static/img/icon/ic_bg2.png');
      background-size: contain;
    }
    .ic3 {
      width: 258rpx;
      height: 193rpx;
      background-image: url('@/static/img/icon/ul-i1.png');
      background-size: contain;
    }
    .ic4 {
      width: 258rpx;
      height: 193rpx;
      background-image: url('@/static/img/icon/ul-i2.png');
      background-size: contain;
    }
    .red-tips {
      position: absolute;
      text-wrap: nowrap;
      color: #E8503A;
      font-size: 24rpx;
      bottom: -58rpx;
    }
    .blue-tips {
      position: absolute;
      font-size: 18rpx;
      color: #1072EC;
      bottom: -91rpx;
    }
  }
}
.blue-tips {
  font-size: 18rpx;
  color: #1072EC;
}
.download-txt {
  display: flex;
  flex-direction: column;
  margin-top: 37rpx;
  .dl-title {
    font-size: 24rpx;
    color: #9FA4A0;
  }
  .link {
    font-size: 18rpx;
    color: #1072EC;
    text-decoration-line: underline;
  }
}
.previewImg {
  width: 258rpx;
}
.footer-btn {
  position: absolute;
  bottom: 0;
  width: 100%;
  padding: 24rpx 0;
  background: white;
}
.addClass {
  padding: 0 40rpx;box-sizing: border-box;height: 144rpx
}
</style>
