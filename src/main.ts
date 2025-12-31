import {createSSRApp } from 'vue'
import App from './App.vue'
import '../uni.promisify.adaptor'
App.mpType = 'app'
import store from './store'
import { routeInterceptor, requestInterceptor, prototypeInterceptor } from './interceptors'
import 'virtual:uno.css'
import '@/style/index.scss'
function isBrowser() {
  return typeof window !== 'undefined';
}

console.log(process.env)

export function createApp() {
  const app = createSSRApp(App)
  app.use(store)
  app.use(routeInterceptor)
  app.use(requestInterceptor)
  app.use(prototypeInterceptor)
  return {
    app,
  }
}
