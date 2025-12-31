<route lang="json5">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '绑定教程',
  },
}
</route>
<script setup lang="ts">
import { getCustomPage } from '@/service/common'
import XNavigator from "@/components/xNavigator.vue";

const content = ref('')
const title = ref('')
onLoad(async () => {
  const res = await getCustomPage()
  content.value = res.data.content
  title.value = res.data.title
})
</script>

<template>
  <x-navigator :title="title" />
  <view class="custom" v-html="content"></view>
</template>

<style scoped lang="scss"></style>
