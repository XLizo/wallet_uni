<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '关于我们',
  },
}
</route>

<template>
  <view class="agreement">
    <XNavigator :title="'关于我们'"></XNavigator>
    <view class="content">
      <view class="inner">
        <view class="version">
          <view>版本号:{{ version }}</view>
          <view>包版本号:{{ WGTversion }}</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
const version = ref('')
const WGTversion = ref('')
onReady(() => {
  plus.runtime.getProperty(plus.runtime.appid, (widgetInfo) => {
    WGTversion.value = widgetInfo.version
  })
  version.value = plus.runtime.version
  console.log(plus.runtime.version, '版本号')
})
const contentList = [
  {
    title: '一、服務概述',
    content: [
      'FUN WALING商城致力於為用戶提供優質、便捷的線上購物體驗。用戶在使用FUN WALING商城的各項服務時，應遵守本服務條款以及相關法律法規。',
    ],
  },
  {
    title: '二、用戶註冊與帳戶安全',
    content: [
      '用戶註冊時應提供真實、準確的個人資訊，並妥善保管帳戶密碼，不得將帳戶轉讓或借予他人使用。',
      '用戶應定期更新帳戶資訊，確保資訊的準確性和有效性。',
      '用戶如發現帳戶異常或被盜用，應立即聯繫FUN WALING商城客服進行處理。',
    ],
  },
  {
    title: '三、商品資訊與服務保障',
    content: [
      'FUN WALING商城提供的商品資訊均來源於合作商家，用戶應自行判斷商品資訊的真實性、準確性及合法性。',
      'FUN WALING商城對合作商家進行嚴格篩選，確保商品品質和服務水準。但用戶在使用商品或服務過程中產生的問題，需與商家協商解決。',
      '用戶購買商品時，應仔細閱讀商品詳情、價格、售後服務等資訊，確保自己的權益得到保障。',
    ],
  },
  {
    title: '四、交易規則與支付安全',
    content: [
      '用戶在進行交易時，應遵循FUN WALING商城的交易規則，包括但不限於訂單確認、支付、發貨、收貨等流程。',
      '用戶應確保支付帳戶的安全性，不得使用他人的支付帳戶進行交易。',
      '用戶應妥善保管交易憑證，以便在需要時進行維權。',
    ],
  },
  {
    title: '五、知識產權保護',
    content: [
      'FUN WALING商城尊重並保護知識產權，用戶在使用商城服務時，不得侵犯他人的知識產權。',
      '用戶在使用商城服務時，如發現任何侵犯知識產權的行為，應立即向FUN WALING商城舉報。',
    ],
  },
  {
    title: '六、免責條款',
    content: [
      'FUN WALING商城對於因不可抗力、技術故障、網路延遲等原因導致的服務中斷或延遲，不承擔任何責任。',
      'FUN WALING商城對於用戶在使用商城服務過程中產生的糾紛、損失或損害，不承擔任何直接或間接的責任。',
    ],
  },
  {
    title: '七、其他條款',
    content: [
      '本服務條款自發布之日起生效，FUN WALING商城有權隨時修改本條款。修改後的條款將在商城網站進行公示，用戶應定期查看並遵守最新條款。',
      '用戶在使用FUN WALING商城服務時，應遵守國家法律法規以及商城的相關規定。如有違反，商城有權採取相應的處理措施。',
    ],
  },
  {
    title: '八、退換貨政策',
    content: [
      '用戶有權在符合FUN WALING商城退換貨政策的前提下，對購買的商品進行退換貨申請。',
      '用戶應確保退換貨商品及其配件、包裝、贈品等完好無損，並按照商城的退換貨流程進行操作。',
      '退換貨申請需經過商城審核，審核通過後方可進行退換貨處理。商城將在合理時間內處理用戶的退換貨請求，並儘快與用戶溝通處理結果。',
    ],
  },
  {
    title: '九、隱私保護',
    content: [
      'FUN WALING商城尊重用戶的隱私權，將依法保護用戶的個人資訊。',
      '商城僅在必要情況下收集用戶的個人資訊，並承諾不會將用戶資訊洩露給任何第三方。',
      '商城將採取合理的技術和管理措施，確保用戶個人資訊的安全性和保密性。',
    ],
  },
  {
    title: '十、爭議解決',
    content: [
      '用戶在使用FUN WALING商城服務過程中如發生任何爭議，應首先與商城客服進行友好協商解決。',
      '若協商無果，用戶可選擇向商城所在地的人民法院提起訴訟解決爭議。',
    ],
  },
  {
    title: '十一、附則',
    content: [
      '本服務條款的解釋權歸FUN WALING商城所有。商城有權根據業務發展和用戶需求對本條款進行不定期的修訂和更新。',
      '用戶在使用商城服務時，應同時遵守商城發佈的其他相關規定和公告。請用戶在使用FUN WALING商城服務時，認真閱讀並理解本服務條款的全部內容，確保自己的權益得到充分保障。商城將竭誠為用戶提供優質、便捷的購物體驗，期待與您共同打造一個美好的購物環境。',
    ],
  },
]
</script>

<style lang="scss" scoped>
@import '../../../uni';
page {
  @extend .f-r;
}
h4 {
  padding: 25rpx;
}
.normal {
  margin-bottom: 15rpx;
  font-size: 25rpx;
}

.about {
  height: 100vh;
}
.content {
  padding: 13rpx;
  margin-top: 20rpx;
  .inner {
    padding: 80rpx 36rpx;
    font-size: 30rpx;
    background-color: white;
    border-radius: 25rpx;
  }
}
</style>
