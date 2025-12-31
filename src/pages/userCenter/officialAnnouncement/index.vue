<route lang="json5" type="page">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '公告列表',
  },
}
</route>
<script setup lang="ts">
import XNavigator from '@/components/xNavigator.vue'
import MIcon from '@/components/mIcon.vue'
import { monetaryUnit } from '@/config/data'
import { useToast } from 'wot-design-uni'
import {
  getNoticeAPI,
  getNoticeDetailAPI,
  getNoticeDetailAPI2,
  getNoticeListAPI,
} from '@/service/user'
import { parseStempISO } from '../../../utils'
import XAvatar from '@/components/xAvatar/index.vue'
const detail = ref(false)
const receive = () => {
  detail.value = false
}
const data = reactive({
  list: [],
  page: 1,
  hasMore: false,
})
const toast = useToast()
const getData = async (isMore?: boolean) => {
  toast.loading({
    cover: false,
    msg: '加载中...',
    loadingColor: '#00807D',
  })
  const res = await getNoticeListAPI()
  data.list = res.data.list
  data.hasMore = res.data.has_more
  toast.close()
  // 没有下一页
  if (!data.hasMore) {
    state.value = 'finished'
  } else {
    // 下一页
    data.list = [...data.list, ...res.data.list]
  }
}

// 分页
const state = ref<string>('loading')
const isBottom = ref(false) // 到达底部信标
onReachBottom(() => {
  isBottom.value = true
  state.value = 'loading'
  if (data.hasMore) {
    data.page += 1
    getData(true)
  } else {
    state.value = 'finished'
  }
})
const detailInfo = reactive({
  id: 166,
  admin_id: 1,
  from_id: 0,
  user_id: 11003,
  cate: 0,
  is_read: 0,
  status: '0',
  type1: 1,
  content: '消息通知',
  template_id: 0,
  at_users: null,
  data: '{}',
  created_at: '2024-08-07T16:00:00.000000Z',
  updated_at: null,
  deleted_at: null,
  from_info: {
    nickname: '管理员',
    avatar: 0,
  },
})
const handleDetail = async (item) => {
  const res = await getNoticeDetailAPI2({ id: item.id })
  if (res.code === 200) {
    detail.value = true
    detailInfo.content = res.data.content
    detailInfo.created_at = res.data.created_at
    detailInfo.from_info = res.data.from_info
    detailInfo.from_id = res.data.from_id
  }
}
const richTextImg = (value,tag=true) => {
  if(value && value.indexOf('<img')!==-1){
    if(tag){
      return value.replace(/\<img/gi,"<img class='richTextImg' style='max-width:100%;height:auto'")
    }else{
      return value.replace(/\<img/gi,"<img class='richTextImg'")
    }
  }
  return value
}
getData()
</script>

<template>
  <x-navigator v-if="!detail" :title="'官方公告'" :show-action="true" @update-data="receive" />
  <x-navigator
    v-else
    :title="'公告详情'"
    :show-action="true"
    :other-left="true"
    @update-data="receive"
  />
  <view class="notice">
    <view class="card" :class="{'common-inner': !detail}" v-if="data.list.length">
      <!--      列表-->
      <view v-if="!detail">
        <view
          class="item"
          v-for="(item, index) in data.list"
          :key="index"
          @click="handleDetail(item)"
          mb-35rpx
        >
          <view class="t">
            <view class="l">
              <view class="title" mr-10rpx>{{ item.title }}</view>
              <!-- <m-icon
                v-if="!item.from_id"
                style="position: relative"
                :src="'/static/img/icon/notice-icon.png'"
                :size="54"
              /> -->
            </view>
            <!-- <view class="r">{{ parseStempISO(item.created_at) }}</view> -->
          </view>
          <view class="b">{{ item.content }}</view>
        </view>
      </view>
      <!--      详情-->
      <view v-else>
        <view class="detail-box">
          <!-- <view class="l">
            <view class="logo-box" mr-20rpx>
              <m-icon
                v-if="!detailInfo.from_id"
                :src="'/static/img/icon/TD_small.png'"
                :size="36"
                style="position: relative; left: 2rpx"
              />
              <x-avatar
                v-else
                :url="detailInfo.from_id.avatar"
                :size="36"
                style="position: relative; left: 2rpx"
              />
            </view>
          </view> -->
          <view class="r">
            <!-- <view class="l" mb-39rpx>
              <view class="title" mr-10rpx>{{ detailInfo.from_info.nickname }}</view>
              <m-icon
                v-if="!detailInfo.from_id"
                style="position: relative"
                :src="'/static/img/icon/notice-icon.png'"
                :size="54"
              />
            </view> -->
            <view class="b">
              <view class="detail-content" v-html="richTextImg(detailInfo.content)" style="color: black"></view>
              <view class="date">{{ parseStempISO(detailInfo.created_at) }}</view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <view v-else style="display: flex; flex-direction: column; align-items: center">
      <MIcon
        :src="'/static/img/icon/nothing-notice.png'"
        :size="417"
        style="position: relative; margin-top: 100rpx"
      />
      <text style="font-size: 28rpx; line-height: 42rpx; color: #9fa4a0">T T 您还没有任何消息</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import '../../../uni';
page {
  background: #f8fafd;
  @extend .f-r;
}
.notice {
  //padding: 0 40rpx;
  img {
    width: 100%;
  }
}
.richTextImg{
  max-width: 100%;
}
.card {
  background: #ffffff;
  border-radius: 12rpx;
  .detail-box {
    display: flex;
    .logo-box {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 44rpx;
      height: 44rpx;
      background: #00807d;
      border-radius: 50%;
    }
    .r {
      .l {
        display: flex;
        align-items: center;
      }
      .b {
        .detail-content {
          font-size: 28rpx;
          font-weight: 400;
          line-height: 40rpx;
          color: #9fa4a0;
          max-width: 100%;
          box-sizing: border-box;
          overflow: scroll;
          img {
            width: 100%!important;
          }
        }
        .date {
          margin-top: 61rpx;
          font-size: 24rpx;
          font-weight: 400;
          line-height: 19rpx;
          color: #cacaca;
        }
      }
    }
  }
}
.item {
  padding-bottom: 43rpx;
  border-bottom: 2rpx solid #f2f2f2;
  .t {
    display: flex;
    justify-content: space-between;
    margin-bottom: 18rpx;
    .l {
      display: flex;
      align-items: center;
    }
    .r {
      font-size: 24rpx;
      font-weight: 400;
      line-height: 23rpx;
      color: #cacaca;
    }
    .title {
      font-size: 32rpx;
      font-weight: 400;
      line-height: 25rpx;
      color: #292929;
    }
  }
  .b {
    max-width: 513rpx;
    overflow: hidden;
    font-size: 28rpx;
    line-height: 28rpx;
    color: #9fa4a0;
    text-overflow: ellipsis; /* 当文本溢出时，显示省略号 */
    white-space: nowrap; /* 防止文本换行 */
  }
}
</style>
