<script>
import { loadAll, persistAll } from './common/storage.js'
import store from './common/store.js'
import { applyTheme } from './common/theme.js'

export default {
  onLaunch() {
    // 读取本地持久化数据（便签 / 日程 / 设置）
    const data = loadAll()
    store.hydrate(data)
    applyTheme(store.settings.theme)
    console.log('[凌菲达智能便签] 启动完成 v1.2.0')
  },
  onShow() {
    // 每次进入前台，校验登录态是否需要刷新
    const token = uni.getStorageSync('lfd_token')
    if (token) store.user.token = token
  },
  onHide() {
    persistAll(store.snapshot())
  }
}
</script>

<style>
/* 全局基础样式 */
page {
  background-color: #F5F3F8;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", Helvetica, "Microsoft YaHei", sans-serif;
  color: #1F1B2E;
  font-size: 28rpx;
}

view, text, scroll-view {
  box-sizing: border-box;
}

.lfd-page {
  min-height: 100vh;
  background-color: var(--lfd-bg, #F5F3F8);
}

.lfd-card {
  background: var(--lfd-card, #FFFFFF);
  border-radius: 24rpx;
  box-shadow: 0 6rpx 24rpx rgba(49, 21, 73, 0.08);
}

.lfd-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  border-radius: 44rpx;
  background: var(--lfd-primary, #311549);
  color: #FFFFFF;
  font-size: 30rpx;
  font-weight: 600;
}

.lfd-btn--ghost {
  background: transparent;
  border: 2rpx solid var(--lfd-primary, #311549);
  color: var(--lfd-primary, #311549);
}

.lfd-muted {
  color: #8A8398;
  font-size: 24rpx;
}
</style>
