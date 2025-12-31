<template>
  <view class="container">
    <uni-section title="基本用法" type="line">
      <x-form :c-form="'hangUp'" />
    </uni-section>
  </view>
</template>
<script setup lang="ts">
import UniEasyinput from "@/uni_modules/uni-easyinput/components/uni-easyinput/uni-easyinput.vue";
import UniFormsItem from "@/uni_modules/uni-forms/components/uni-forms-item/uni-forms-item.vue";
import UniForms from "@/uni_modules/uni-forms/components/uni-forms/uni-forms.vue";
import XForm from "@/components/xForm.vue";
defineOptions({
  name: 'customForms'
})
</script>

<style lang="scss">

</style>

