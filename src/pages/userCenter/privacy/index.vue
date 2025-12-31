<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '隐私协议',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
const content = [
  {
    title: '一、我們(Fun Walking商城，以下簡稱“我們”)如何收集和使用您的用戶資訊',
    content: [],
  },
  {
    title: '二、我們如何使用 Cookie 和同類技術',
    content: [],
  },
  {
    title: '三、我們如何共用、轉讓、公開披露您的用戶資訊',
    content: [],
  },
  {
    title: '四、我們如何保護您的用戶資訊',
    content: [
      '我們深知用戶資訊對您的重要性，並會盡全力保護您的用戶資訊安全可靠。我們致力於維持您對我們的信任，恪守以下原則，保護您的用戶資訊：權責一致原則、目的明確原則、選擇同意原則、最少夠用原則、確保安全原則、主體參與原則、公開透明原則等。同時，我們承諾，我們將按業界成熟的安全標準，採取相應的安全保護措施來保護您的用戶資訊。',
      '請在使用我們的產品（或服務）前，仔細閱讀並瞭解本隱私政策。',
    ],
  },
  {
    title: '一、我們如何收集和使用您的用戶資訊',
    content: [
      '（一）您使用我司產品或服務過程中我們收集和使用的資訊',
      '我們僅會出於本政策所述的業務功能，收集和使用您的用戶資訊，收集用戶資訊的目的在於向您提供產品或服務，您有權自行選擇是否提供該資訊，但多數情況下，如果您不提供，我們可能無法向您提供相應的服務，也無法回應您遇到的問題：',
      '在您使用我們的服務時，允許我們收集您自行向我們提供的或為向您提供服務所必要的資訊包括：手機號碼、帳號資訊、設備資訊、日誌資訊、IP地址、位置資訊、IMEI、軟體安裝列表、MAC地址等。',
      '特別注意一點：app運行過程中會通過獲取IMEI以及其他上述資訊，此些資訊僅用於登錄驗證和安全識別用途，不會挪作他用，敬請用戶放心。',
      '我們保證會依法對收集後的用戶資訊進行去標識化或匿名化處理，對於無法單獨或者與其他資訊結合識別自然人個人身份的資訊，不屬於法律意義上的個人資訊。如果我們將非個人資訊與其他資訊結合識別到您的個人身份時，或者與您的個人資訊結合使用時，我們會在結合使用期間，將此類資訊作為您的個人資訊按照本隱私政策對其進行處理和保護。',
      '為了更好運營和改善我們的技術和服務，或出於商業策略的變化，當我們提供的產品或服務所需的用戶資訊收集、使用、處理超出上述範圍或者要將收集到的用戶資訊用於本隱私政策未載明的其他用途，或當我們要將基於特定目的收集而來的資訊用於其他目的時，我們會在獲取用戶資訊後的合理期限內或處理用戶資訊前通知您，並獲得您的授權同意。',
      '應用運行期間需要收集您的設備唯一識別碼（IMEI/android ID/DEVICE_ID/IDFA、SIM 卡 IMSI 資訊）以提供統計分析服務，並通過應用啟動數據及異常錯誤日誌分析改進性能和用戶體驗，為用戶提供更好的服務。',
    ],
  },
  {
    title: '（二）個人資訊的保存',
    content: [
      '1.資訊保存期限',
      '2. 在用戶使用我們服務期間，我們會持續保存用戶的個人資訊。',
      '3. 當您自主刪除個人資訊或註銷帳戶，我們將按照法律、法規規定的最短期限保留您的現有個人資訊，在法律法規要求的最短保存期限內，我們將不再對您的個人資訊進行商業化使用。當您的個人資訊超出上述保存期限，我們將會對其進行匿名化處理。',
      'a.為配合人民檢察院、公安機關、國家安全機關偵查用戶使用我們服務過程中產生的犯罪行為、更好保護其他用戶生命財產安全，當用戶自主刪除個人資訊或註銷帳戶，我們將在刑法規定的犯罪追訴時效期間內，加密隔離存檔用戶個人資訊。',
      'b.如您使用我們服務的過程中，存在嚴重違反法律法規、平臺協議、平臺規則等情形，您的違法、違約記錄及相應的平臺信用記錄，將被永久保存。',
    ],
  },
  {
    title: '4. 資訊存放地域',
    content: [
      '我們收集的您的個人資訊，將在中國內地存儲和使用。',
      '目前我們不存在向境外提供個人資訊的場景。如將來涉及向境外傳輸個人資訊，我們將明確向您告知個人資訊出境的目的、接收方、安全保障措施等情況，並另行征得您的同意。',
    ],
  },
  {
    title: '5. 安全保護措施',
    content: [
      '本公司將採用嚴格的安全制度以及行業通行的安全技術和程式來確保您的個人資訊不丟失、洩露、毀損或被未經授權的訪問、使用。',
      '我們採取以下安全技術措施保護您的個人資訊：',
      'a.用戶個人資訊被加密儲存在伺服器中，並通過數據隔離技術進行存儲。',
      'b.數據傳輸過程中使用加密傳輸協議。',
      'c.嚴格控制數據訪問許可權，設立完善的敏感數據訪問許可權申請、審批制度。',
      'd.建立數據安全監控和審計制度，進行全面數據安全控制。',
    ],
  },
  {
    title: '6.安全事件處置',
    content: [
      '為應對個人資訊洩露、毀損、丟失等可能出現的安全風險，已經在公司範圍內頒佈多項制度，明確了安全事故、安全漏洞的分類分級標準，以及針對上述安全事故和漏洞，內部處理流程（包括應急回應流程）和補救措施。',
      '一旦發生安全事件，我們將及時向您告知事件基本情況和風險、我們已經採取或將要採取的措施、您如何自行降低風險的建議等。',
    ],
  },
  {
    title: '6. 停止運營',
    content: [
      '如停止運營，我們將至少提前30日在我們發佈公告，並及時停止收集個人資訊。',
      '停止運營後，我們將停止對個人資訊的商業化使用，並在滿足法律法規規定的最短保存期後，對收集的個人資訊進行匿名化處理。',
    ],
  },
  {
    title: '（三）征得授權同意的例外',
    content: [
      '請您理解，根據法律法規及相關國家標準，以下情形中，我們收集和使用您的用戶資訊無需征得您的授權同意：',
      '1、與國家安全、國防安全直接相關的；',
      '2、與公共安全、公共衛生、重大公共利益直接相關的；',
      '3、與犯罪偵查、起訴、審判和判決執行等直接相關的；',
      '4、出於維護您或其他個人的生命、財產等重大合法權益但又很難得到本人同意的；',
      '5、所收集的您的用戶資訊是您自行向社會公眾公開的；',
      '6、從合法公開披露的資訊中收集的您的用戶資訊，如合法的新聞報導、政府資訊公開等管道；',
      '7、根據您的要求簽訂或履行合同所必需的；',
      '8、用於維護軟體及相關服務的安全穩定運行所必需的，例如發現、處置軟體及相關服務的故障；',
      '9、 個人資訊控制者為新聞單位且其在開展合法的新聞報導所必需的；',
      '10、學術研究機構基於公共利益開展統計或學術研究所必要，且對外提供學術研究或描述的結果時，對結果中所包含的個人資訊進行去標識化處理的。',
      '11、法律法規規定的其他情形。',
    ],
  },
  {
    title: '二、我們如何使用 Cookie 和同類技術',
    content: [
      '（一）Cookie',
      '為確保網站正常運轉，我們會在您的電腦或移動設備上存儲名為 Cookie 的小數據檔。Cookie 通常包含識別字、站點名稱以及一些號碼和字元。借助於 Cookie，網站能夠存儲您的訪問偏好數據。',
      '我們不會將 Cookie 用於本政策所述目的之外的任何用途。您可根據自己的偏好管理或刪除 Cookie。您可以清除電腦上保存的所有 Cookie，大部分網路流覽器都設有阻止Cookie 的功能。但如果您這麼做，則需要在每一次訪問我們的網站時親自更改用戶設置。',
      '（二）網站信標和像素標籤',
      '除 Cookie 外，我們還會在網站上使用網站信標和像素標籤等其他同類技術。例如，我們向您發送的電子郵件可能含有鏈接至我們網站內容的點擊URL。',
      '如果您點擊該鏈接，我們則會跟蹤此次點擊，幫助我們瞭解您的產品或服務偏好並改善客戶服務。網站信標通常是一種嵌入到網站或電子郵件中的透明圖像。借助於電子郵件中的像素標籤，我們能夠獲知電子郵件是否被打開。如果您不希望自己的活動以這種方式被追蹤，則可以隨時從我們的寄信名單中退訂。',
      '（三）Do Not Track（請勿追蹤）',
      '很多網路流覽器均設有Do Not Track功能，該功能可向網站發佈Do Not Track請求。目前，主要互聯網標準組織尚未設立相關政策來規定網站應如何應對此類請求。但如果您的流覽器啟用了 Do Not Track，那麼我們的所有網站都會尊重您的選擇。',
    ],
  },
  {
    title: '三、我們如何共用、轉讓、公開披露您的用戶資訊',
    content: [
      '（一）共用',
      '我們不會與其他的任何公司、組織和個人分享您的用戶資訊，但以下情況除外：',
      '1、在獲取明確同意的情況下共用：獲得您的明確同意後，我們會與其他方共用您的用戶資訊。',
      '2、我們可能會根據法律法規規定，或按政府主管部門的強制性要求，對外共用您的用戶資訊。',
      '（二）轉讓',
      '我們不會將您的用戶資訊轉讓給任何公司、組織和個人，但以下情況除外：',
      '1、在獲取明確同意的情況下轉讓：獲得您的明確同意後，我們會向其他方轉讓您的用戶資訊；',
      '2、在涉及合併、收購或破產清算時，如涉及到用戶資訊轉讓，我們會再要求新的持有您用戶資訊的公司、組織繼續受此隱私政策的約束，否則我們將要求該公司、組織重新向您徵求授權同意。',
      '（三）公開披露',
      '我們僅會在以下情況下，公開披露您的用戶資訊：',
      '1、獲得您明確同意後；',
      '2、基於法律的披露：在法律、法律程式、訴訟或政府主管部門強制性要求的情況下，我們可能會公開披露您的用戶資訊。',
      '（四）共用、轉讓、公開披露資訊時事先征得授權同意的例外',
      '請您理解，根據法律法規及相關國家標準，以下情形中，我們共用、轉讓、公開披露您的用戶資訊無需征得您的授權同意：',
      '1、與國家安全、國防安全直接相關的；',
      '2、與公共安全、公共衛生、重大公共利益直接相關的；',
      '3、與犯罪偵查、起訴、審判和判決執行等直接相關的；',
      '4、出於維護您或其他個人的生命、財產等重大合法權益但又很難得到本人同意的；',
      '5、您自行向社會公眾公開的資訊；',
      '6、從合法公開披露的資訊中收集的，如合法的新聞報導、政府資訊公開等管道。',
    ],
  },
]
</script>

<template>
  <x-navigator :title="'隐私协议'" :show-action="true" />
  <view class="content">
    <view class="inner">
      <h4>FWGHT流量變現平臺隱私協議</h4>
      <view class="normal">
        尊敬的用戶：
        <br />
        鑒於您在使用FWGHT流量變現平臺服務過程中涉及的個人隱私和資訊安全問題，特此向您明確說明本流量變現平臺的隱私協議。請您務必認真閱讀並理解本協議內容，以保障您的合法權益。
        <br />
        本隱私協議旨在明確FWGHT流量變現平臺對用戶個人資訊的收集、使用、存儲及保護措施，確保用戶隱私資訊得到合法、安全、有效的處理。我們承諾將嚴格遵守相關法律法規，保障用戶隱私權益不受侵犯。
        <br />
        在您使用FWGHT流量變現平臺服務過程中，我們可能需要收集您的個人資訊，包括但不限於姓名、身份證號碼、聯繫方式等。這些資訊將有助於我們為您提供更加便捷、高效的服務。同時，我們將採取合理的技術和管理手段，確保您的個人資訊得到妥善保護，防止洩露、濫用和非法獲取。
        <br />
        我們承諾，未經您明確同意，我們不會將您的個人資訊用於與提供流量變現平臺服務無關的其他用途。我們會對您的個人資訊進行保密處理，並僅在法律法規允許的範圍內向第三方共用您的個人資訊。在共用過程中，我們將與第三方簽署嚴格的保密協議，確保您的個人資訊得到妥善保護。
        <br />
        此外，我們還將定期對個人資訊進行備份和加密處理，以防止因意外事件或人為因素導致的資訊丟失或洩露。我們將不斷完善隱私保護措施，提升用戶隱私保護水準。
        請您理解，雖然我們會盡最大努力保護您的個人資訊，但互聯網環境並非絕對安全。因此，您在使用FWGHT流量變現平臺服務時，也需自行承擔一定的風險。建議您加強個人資訊保護意識，不要將個人資訊洩露給未經授權的第三方。
        <br />
        我們懇請您在使用FWGHT流量變現平臺服務過程中，積極關注我們的隱私政策更新，
        以便及時瞭解我們對用戶隱私保護的最新措施。如您對本隱私協議有任何疑問或建議，請隨時聯繫我們的客服人員，我們將竭誠為您解答和提供幫助。
      </view>
      <h4>一、用戶權利</h4>
      <view class="normal">
        您有權要求FWGHT流量變現平臺明確告知收集、使用您個人資訊的目的、方式和範圍；
        <br />
        您有權查閱、更正或刪除FWGHT流量變現平臺收集的有關您的個人資訊；
        <br />
        您有權拒絕FWGHT流量變現平臺對其個人資訊的某些收集、使用行為，但您應當明白，拒絕提供某些個人資訊可能會導致您無法使用本流量變現平臺的某些服務或功能；
        <br />
        您有權對FWGHT流量變現平臺的隱私保護措施提出質疑、投訴或舉報，我們將及時回應並處理您的合理請求。
      </view>
      <h4>二、用戶義務</h4>
      <view class="normal">
        您應當保證所提供的個人資訊的真實性、準確性、完整性；
        <br />
        您應當妥善保管自己的帳戶資訊、密碼等，防止被他人冒用或盜用；
        <br />
        您應當遵守國家法律法規，不得利用FWGHT流量變現平臺服務從事任何違法、違規活動；
        <br />
        您應當尊重他人的隱私權，不得非法獲取、使用、傳播他人的個人資訊。
      </view>
      <h4>三、法律適用與爭議解決</h4>
      <view class="normal">
        本隱私協議受中華人民共和國法律法規的管轄。如因本隱私協議產生任何爭議，雙方應首先友好協商解決；協商不成的，任何一方均有權向FWGHT流量變現平臺所在地有管轄權的人民法院提起訴訟。
      </view>
      <br />
      <h4>四、協議變更與通知</h4>
      <view class="normal">
        FWGHT流量變現平臺可能會根據法律法規的變化、業務發展的需要等因素對本隱私協議進行修訂。修訂後的隱私協議將通過本流量變現平臺官方網站或其他適當方式通知您。請您及時關注並瞭解最新的隱私協議內容。如您繼續使用本流量變現平臺服務，則視為接受修訂後的隱私協議。
      </view>
      <h4>五、其他</h4>
      <view class="normal">
        本隱私協議是FWGHT流量變現平臺與用戶之間關於個人資訊保護的約定，具有法律效力。本隱私協議未盡事宜，按照國家有關法律法規執行。
        <br />
        最後，我們再次感謝您對FWGHT流量變現平臺的信任與支持。我們將持續努力，不斷提升服務品質，為您提供更加安全、便捷、高效的交易體驗。如您對本隱私協議或FWGHT流量變現平臺的其他事項有任何疑問或建議，請隨時與我們聯繫，我們將竭誠為您服務。
        <br />
        <br />
        <br />
        感謝您的信任與支持，我們將一如既往地致力於為您提供更加安全、可靠、優質的流量變現平臺服務。
        <br />
        <br />
        <br />
        最後修訂日期：2024年6月3日星期一
        <br />
        <br />
        <br />
      </view>

      <h4>FWGHT Traffic Monetization Platform Privacy Policy</h4>
      Dear User:
      <view class="normal">
        Given the personal privacy and information security issues involved in your use of the FWGHT
        Traffic Monetization Platform services, we hereby clarify the privacy policy of this traffic
        monetization platform to you. Please be sure to carefully read and understand the content of
        this agreement to protect your legitimate rights and interests. This privacy policy aims to
        clarify the collection, use, storage, and protection measures of the FWGHT Traffic
        Monetization Platform for users' personal information, ensuring that user privacy
        information is processed legally, safely, and effectively. We promise to strictly comply
        with relevant laws and regulations to protect users' privacy rights from infringement.
        During your use of the FWGHT Traffic Monetization Platform services, we may need to collect
        your personal information, including but not limited to your name, ID number, contact
        information, etc. This information will help us provide you with more convenient and
        efficient services. At the same time, we will adopt reasonable technical and management
        measures to ensure that your personal information is properly protected and prevent its
        disclosure, misuse, and illegal access. We promise that without your explicit consent, we
        will not use your personal information for any other purposes unrelated to the provision of
        traffic monetization platform services. We will keep your personal information confidential
        and only share it with third parties within the scope permitted by laws and regulations. In
        the process of sharing, we will sign strict confidentiality agreements with third parties to
        ensure that your personal information is properly protected. In addition, we will regularly
        backup and encrypt personal information to prevent information loss or disclosure due to
        accidental events or human factors. We will continuously improve privacy protection measures
        and enhance the level of user privacy protection. Please understand that although we will
        make every effort to protect your personal information, the Internet environment is not
        absolutely safe. Therefore, when using the FWGHT Traffic Monetization Platform services, you
        also need to bear certain risks. It is recommended that you strengthen your awareness of
        personal information protection and do not disclose your personal information to
        unauthorized third parties. We urge you to actively pay attention to our privacy policy
        updates during your use of the FWGHT Traffic Monetization Platform services so that you can
        keep up with our latest measures to protect user privacy. If you have any questions or
        suggestions about this privacy policy, please feel free to contact our customer service
        personnel, and we will be happy to answer and provide assistance to you.
      </view>
      <h5>1. User Rights</h5>
      <view class="normal">
        You have the right to request that the FWGHT Traffic Monetization Platform clearly inform
        you of the purposes, methods, and scope of collecting and using your personal information;
        You have the right to access, correct, or delete the personal information collected by the
        FWGHT Traffic Monetization Platform about you; You have the right to refuse certain
        collection and use of your personal information by the FWGHT Traffic Monetization Platform,
        but you should understand that refusing to provide certain personal information may result
        in your inability to use certain services or functions of this traffic monetization
        platform; You have the right to question, complain, or report on the privacy protection
        measures of the FWGHT Traffic Monetization Platform, and we will respond and handle your
        reasonable requests promptly.
      </view>
      <h5>2. User Obligations</h5>
      <view class="normal">
        You should ensure the authenticity, accuracy, and completeness of the personal information
        provided; You should properly keep your account information, passwords, etc., to prevent
        them from being misused or stolen by others; You should comply with national laws and
        regulations and shall not use the FWGHT Traffic Monetization Platform services to engage in
        any illegal activities; You should respect the privacy rights of others and shall not
        illegally obtain, use, or disseminate the personal information of others.
      </view>
      <h5>3. Legal Applicability and Dispute Resolution</h5>
      <view class="normal">
        This privacy policy is governed by the laws and regulations of the People's Republic of
        China. Any disputes arising from this privacy policy shall be first resolved through
        friendly consultation between the parties; if no agreement is reached through consultation,
        either party has the right to file a lawsuit with the people's court having jurisdiction
        over the location of the FWGHT Traffic Monetization Platform.　
      </view>
      <h5>4. Agreement Amendments and Notifications</h5>
      <view class="normal">
        The FWGHT Traffic Monetization Platform may revise this privacy policy based on changes in
        laws and regulations, business development needs, and other factors. The revised privacy
        policy will be notified to you through the official website of this traffic monetization
        platform or other appropriate means. Please pay attention to and understand the latest
        content of the privacy policy in time. If you continue to use the services of this traffic
        monetization platform, it shall be deemed that you have accepted the revised privacy
        policy.　
      </view>
      <h5>5. Others</h5>
      <view class="normal">
        This privacy policy is an agreement between the FWGHT Traffic Monetization Platform and
        users regarding the protection of personal information and has legal effect. Matters not
        covered in this privacy policy shall be implemented according to relevant national laws and
        regulations.　 Finally, we would like to thank you again for your trust and support for the
        FWGHT Traffic Monetization Platform.
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../../../uni';
page {
  @extend .f-r;
}
.about {
  height: 100vh;
}
.content {
  padding: 13rpx;
  margin-top: 20rpx;
  .inner {
    padding: 20rpx 36rpx;
    font-size: 30rpx;
    background-color: white;
    border-radius: 25rpx;
  }
}
h4 {
  padding: 25rpx;
}
h5 {
  padding: 20rpx;
}
.normal {
  margin-bottom: 15rpx;
  font-size: 25rpx;
}
</style>
