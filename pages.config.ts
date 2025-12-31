import { defineUniPages } from '@uni-helper/vite-plugin-uni-pages'

export default defineUniPages({
  globalStyle: {
    navigationStyle: 'default',
    navigationBarTitleText: 'unibest',
    navigationBarBackgroundColor: '#f8f8f8',
    navigationBarTextStyle: 'black',
    backgroundColor: '#FFFFFF',
  },
  easycom: {
    autoscan: true,
    custom: {
      // '^fg-(.*)': '@/components/fg-$1.vue',
      '^wd-(.*)': 'wot-design-uni/components/wd-$1/wd-$1.vue',
      '^(?!z-paging-refresh|z-paging-load-more)z-paging(.*)':
        'z-paging/components/z-paging$1/z-paging$1.vue',
    },
  },
  tabBar: {
    custom: true,
    color: '#999999',
    selectedColor: '#018d71',
    backgroundColor: '#fff',
    borderStyle: 'black',
    height: '50px',
    fontSize: '10px',
    iconWidth: '24px',
    spacing: '3px',
    list: [
      // 注意tabbar路由需要使用 layout:tabbar 布局
      {
        iconPath: 'static/tabbar/wallet.png',
        selectedIconPath: 'static/tabbar/wallet_active.png',
        pagePath: 'pages/wallet/index',
        text: '钱包',
        iconType: 'local',
      },
      {
        iconPath: 'static/tabbar/exchangeCenter.png',
        selectedIconPath: 'static/tabbar/exchangeCenter_active.png',
        pagePath: 'pages/exchangeCenter/index',
        text: '交换中心',
        iconType: 'local',
      },
      {
        iconPath: 'static/tabbar/workbench.png',
        selectedIconPath: 'static/tabbar/workbench_active.png',
        pagePath: 'pages/workbench/index',
        text: '工作台',
        iconType: 'local',
      },
      {
        iconPath: 'static/tabbar/mine.png',
        selectedIconPath: 'static/tabbar/mine_active.png',
        pagePath: 'pages/userCenter/index',
        text: '个人中心',
        iconType: 'local',
      },
    ],
  },
  pages: [
    {
      path: 'uni_modules/uni-upgrade-center-app/pages/upgrade-popup',
      type: 'page',
      style: {
        disableScroll: true,
        'app-plus': {
          backgroundColorTop: 'transparent',
          background: 'transparent',
          titleNView: false,
          scrollIndicator: false,
          popGesture: 'none',
          animationType: 'fade-in',
          animationDuration: 200,
        },
      },
    },
  ],
})
