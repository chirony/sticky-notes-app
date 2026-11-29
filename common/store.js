import { reactive } from 'vue'

/**
 * 全局轻量状态（响应式单例）
 * 数据来源：common/storage.js 的本地持久化 + 服务端同步
 */
const store = {
  // 用户态
  user: reactive({
    token: '',
    profile: null,
    logged: false
  }),

  // 设置态
  settings: reactive({
    theme: 'purple',          // 主题 id
    customLogo: '',           // 自定义 App 图标（本地照片路径）
    broadcast: {
      countdown: true,        // 计划倒计时短播报
      article: true,          // 随机短文长播报
      news: true              // 重大实时新闻
    },
    notify: {
      enabled: true,
      advanceMin: 10          // 提前多少分钟提醒
    },
    server: 'https://api.a-lfd.com'
  }),

  // 业务数据
  notes: reactive([]),        // 便签
  schedules: reactive([]),    // 日程
  news: reactive([]),         // 实时新闻缓存
  articleIndex: 0,

  // ---- 方法 ----
  hydrate(data) {
    if (!data) return
    if (data.notes) {
      this.notes.splice(0, this.notes.length, ...data.notes)
    }
    if (data.schedules) {
      this.schedules.splice(0, this.schedules.length, ...data.schedules)
    }
    if (data.settings) {
      Object.assign(this.settings, data.settings)
      if (data.settings.broadcast) Object.assign(this.settings.broadcast, data.settings.broadcast)
      if (data.settings.notify) Object.assign(this.settings.notify, data.settings.notify)
    }
    if (data.user) {
      Object.assign(this.user, data.user)
    }
    if (data.articleIndex != null) this.articleIndex = data.articleIndex
  },

  snapshot() {
    return {
      notes: JSON.parse(JSON.stringify(this.notes)),
      schedules: JSON.parse(JSON.stringify(this.schedules)),
      settings: JSON.parse(JSON.stringify(this.settings)),
      user: { token: this.user.token, profile: this.user.profile, logged: this.user.logged },
      articleIndex: this.articleIndex
    }
  },

  resetUser() {
    this.user.token = ''
    this.user.profile = null
    this.user.logged = false
  }
}

export default store
