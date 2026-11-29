import App from './App'
import { createSSRApp } from 'vue'

// 全局单例状态（轻量响应式 store，无需第三方依赖）
import store from './common/store.js'
import { initTheme } from './common/theme.js'

export function createApp() {
  const app = createSSRApp(App)
  // 挂到全局属性，页面内可通过 getCurrentInstance().proxy.$store 访问，
  // 也可直接 import store 使用（推荐）
  app.config.globalProperties.$store = store
  return { app }
}

initTheme()
