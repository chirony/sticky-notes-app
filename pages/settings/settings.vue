<template>
  <view class="st lfd-page" :style="themeStyle">
    <view class="st__nav" :style="{ paddingTop: (statusBar + 12) + 'px' }">
      <text class="st__back" @click="back">‹</text>
      <text class="st__nav-title">设置</text>
      <text class="st__nav-ph"></text>
    </view>

    <!-- 账号 -->
    <view class="st__card lfd-card">
      <view class="st__me">
        <image class="st__avatar" :src="logo" mode="aspectFill" />
        <view class="st__me-info">
          <text class="st__me-name">{{ profile.nickname || '凌菲达用户' }}</text>
          <text class="st__me-phone">{{ maskedPhone }}</text>
        </view>
        <text class="st__logout" @click="logout">退出登录</text>
      </view>
    </view>

    <!-- 外观主题 -->
    <view class="st__card lfd-card">
      <text class="st__card-title">外观主题</text>
      <view class="st__themes">
        <view
          v-for="t in themes" :key="t.id"
          class="st__theme" :class="{ active: settings.theme === t.id }"
          :style="{ background: t.primary, borderColor: settings.theme === t.id ? t.accent : 'transparent' }"
          @click="pickTheme(t.id)"
        >
          <view class="st__theme-dot" :style="{ background: t.accent }"></view>
          <text class="st__theme-name">{{ t.name }}</text>
        </view>
      </view>

      <view class="st__row" @click="pickLogo">
        <text class="st__row-label">自定义图标</text>
        <view class="st__row-right">
          <image v-if="settings.customLogo" class="st__mini" :src="settings.customLogo" mode="aspectFill" />
          <text class="st__row-value">{{ settings.customLogo ? '已设置' : '选择本地照片' }}</text>
          <text class="st__arrow">›</text>
        </view>
      </view>
      <view v-if="settings.customLogo" class="st__reset" @click="resetLogo">恢复默认图标</view>
    </view>

    <!-- 广播设置 -->
    <view class="st__card lfd-card">
      <text class="st__card-title">顶部广播窗口</text>
      <view class="st__row">
        <text class="st__row-label">计划倒计时短播报</text>
        <switch :checked="settings.broadcast.countdown" color="#311549" @change="e => setBc('countdown', e.detail.value)" />
      </view>
      <view class="st__row">
        <text class="st__row-label">随机短文长播报</text>
        <switch :checked="settings.broadcast.article" color="#311549" @change="e => setBc('article', e.detail.value)" />
      </view>
      <view class="st__row">
        <text class="st__row-label">重大实时新闻</text>
        <switch :checked="settings.broadcast.news" color="#311549" @change="e => setBc('news', e.detail.value)" />
      </view>
    </view>

    <!-- 提醒 -->
    <view class="st__card lfd-card">
      <text class="st__card-title">日程提醒</text>
      <view class="st__row">
        <text class="st__row-label">开启到点提醒</text>
        <switch :checked="settings.notify.enabled" color="#311549" @change="e => settings.notify.enabled = e.detail.value" />
      </view>
      <view class="st__row">
        <text class="st__row-label">提前提醒</text>
        <picker
          mode="selector" :range="advanceOptions" :value="advanceIndex"
          @change="e => settings.notify.advanceMin = advanceMins[e.detail.value]"
        >
          <view class="st__row-right">
            <text class="st__row-value">{{ settings.notify.advanceMin }} 分钟</text>
            <text class="st__arrow">›</text>
          </view>
        </picker>
      </view>
    </view>

    <!-- 数据 -->
    <view class="st__card lfd-card">
      <text class="st__card-title">数据</text>
      <view class="st__row" @click="goStats">
        <text class="st__row-label">数据统计</text>
        <view class="st__row-right"><text class="st__arrow">›</text></view>
      </view>
      <view class="st__row">
        <text class="st__row-label">导出格式</text>
        <picker mode="selector" :range="['JSON', 'CSV', 'TXT']" :value="fmtIndex" @change="e => fmtIndex = e.detail.value">
          <view class="st__row-right">
            <text class="st__row-value">{{ ['JSON', 'CSV', 'TXT'][fmtIndex] }}</text>
            <text class="st__arrow">›</text>
          </view>
        </picker>
      </view>
      <view class="st__btns">
        <view class="lfd-btn lfd-btn--ghost st__btn" @click="doExport">导出到本地</view>
        <view class="lfd-btn lfd-btn--ghost st__btn" @click="doCopy">复制数据</view>
      </view>
      <view class="st__mail">
        <input v-model="mailTo" class="st__mail-input" placeholder="接收邮箱，如 chirony@163.com" />
        <view class="lfd-btn st__mail-btn" @click="doMail">邮件发送</view>
      </view>
    </view>

    <!-- 服务器 -->
    <view class="st__card lfd-card">
      <text class="st__card-title">注册服务器</text>
      <input v-model="settings.server" class="st__fld" placeholder="https://api.a-lfd.com" />
    </view>

    <view class="st__card lfd-card">
      <view class="st__row" @click="goAbout">
        <text class="st__row-label">关于我们</text>
        <view class="st__row-right"><text class="st__row-value">v1.2</text><text class="st__arrow">›</text></view>
      </view>
    </view>

    <view class="st__copy">© 广州凌菲达网络科技有限公司</view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import store from '../../common/store.js'
import { THEMES, themeVars, applyTheme } from '../../common/theme.js'
import { persistAll, clearAll } from '../../common/storage.js'
import { exportData, toJSON, toCSV, toTXT } from '../../common/export.js'
import { post } from '../../common/request.js'

const themes = THEMES
const settings = store.settings
const profile = computed(() => store.user.profile || {})
const logo = computed(() => settings.customLogo || '/static/logo.png')
const themeStyle = computed(() => themeVars(settings.theme))
const statusBar = ref(0)
try { statusBar.value = uni.getSystemInfoSync().statusBarHeight || 0 } catch (e) { /* ignore */ }

const advanceMins = [0, 5, 10, 15, 30, 60]
const advanceOptions = ['准时', '提前 5 分钟', '提前 10 分钟', '提前 15 分钟', '提前 30 分钟', '提前 1 小时']
const advanceIndex = computed(() => Math.max(0, advanceMins.indexOf(settings.notify.advanceMin)))
const fmtIndex = ref(0)
const mailTo = ref('')

const maskedPhone = computed(() => {
  const p = profile.value.phone || ''
  return p ? p.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '未绑定手机号'
})

onShow(() => {
  if (!store.user.logged) {
    uni.showToast({ title: '请先登录', icon: 'none' })
    setTimeout(() => uni.reLaunch({ url: '/pages/index/index' }), 700)
  }
})

function back() { uni.navigateBack({ delta: 1, fail: () => uni.reLaunch({ url: '/pages/index/index' }) }) }
function pickTheme(id) { applyTheme(id); persistAll(store.snapshot()) }
function setBc(key, val) { settings.broadcast[key] = val; persistAll(store.snapshot()) }

function pickLogo() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      settings.customLogo = res.tempFilePaths[0]
      persistAll(store.snapshot())
      uni.showToast({ title: '图标已更新', icon: 'success' })
    }
  })
}
function resetLogo() { settings.customLogo = ''; persistAll(store.snapshot()) }

function doExport() {
  const fmt = ['json', 'csv', 'txt'][fmtIndex.value]
  exportData(fmt)
}
function doCopy() {
  uni.setClipboardData({
    data: toJSON(),
    success: () => uni.showToast({ title: '数据已复制', icon: 'none' })
  })
}
function doMail() {
  if (!/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(mailTo.value)) {
    uni.showToast({ title: '邮箱格式不正确', icon: 'none' })
    return
  }
  const fmt = ['json', 'csv', 'txt'][fmtIndex.value]
  const content = fmt === 'csv' ? toCSV() : fmt === 'txt' ? toTXT() : toJSON()
  uni.showLoading({ title: '发送中' })
  post('/api/export/mail', { email: mailTo.value, format: fmt, content, stats: { noteCount: store.notes.length, scheduleCount: store.schedules.length } })
    .then(() => uni.showToast({ title: '已发送', icon: 'success' }))
    .catch(err => uni.showToast({ title: err.message || '发送失败', icon: 'none' }))
    .finally(() => uni.hideLoading())
}
function goStats() { uni.navigateTo({ url: '/pages/stats/stats' }) }
function goAbout() { uni.navigateTo({ url: '/pages/about/about' }) }
function logout() {
  uni.showModal({
    title: '退出登录', content: '确定要退出当前账号吗？',
    success: (r) => {
      if (!r.confirm) return
      store.resetUser()
      uni.removeStorageSync('lfd_token')
      persistAll(store.snapshot())
      uni.reLaunch({ url: '/pages/index/index' })
    }
  })
}
</script>

<style scoped>
.st { padding: 0 28rpx 60rpx; }
.st__nav { display: flex; align-items: center; justify-content: space-between; padding-bottom: 20rpx; }
.st__back { font-size: 46rpx; color: var(--lfd-primary, #311549); width: 60rpx; }
.st__nav-title { font-size: 34rpx; font-weight: 700; color: var(--lfd-text, #1F1B2E); }
.st__nav-ph { width: 60rpx; }
.st__card { padding: 28rpx; margin-bottom: 24rpx; }
.st__card-title { display: block; font-size: 26rpx; font-weight: 700; color: var(--lfd-primary, #311549); margin-bottom: 20rpx; }
.st__me { display: flex; align-items: center; }
.st__avatar { width: 96rpx; height: 96rpx; border-radius: 28rpx; background: var(--lfd-primary, #311549); }
.st__me-info { flex: 1; margin-left: 22rpx; }
.st__me-name { display: block; font-size: 32rpx; font-weight: 700; color: var(--lfd-text, #1F1B2E); }
.st__me-phone { display: block; margin-top: 8rpx; font-size: 24rpx; color: var(--lfd-muted, #8A8398); }
.st__logout { font-size: 24rpx; color: #E5484D; }
.st__themes { display: flex; flex-wrap: wrap; }
.st__theme { width: 150rpx; height: 96rpx; border-radius: 20rpx; border: 4rpx solid transparent; margin: 0 16rpx 16rpx 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.st__theme-dot { width: 26rpx; height: 26rpx; border-radius: 50%; }
.st__theme-name { font-size: 20rpx; color: #fff; margin-top: 10rpx; }
.st__row { display: flex; align-items: center; justify-content: space-between; padding: 20rpx 0; border-top: 1rpx solid #F0EDF5; }
.st__row:first-of-type { border-top: none; }
.st__row-label { font-size: 28rpx; color: var(--lfd-text, #1F1B2E); }
.st__row-right { display: flex; align-items: center; }
.st__row-value { font-size: 26rpx; color: var(--lfd-muted, #8A8398); }
.st__arrow { font-size: 34rpx; color: #C7C2D2; margin-left: 10rpx; }
.st__mini { width: 44rpx; height: 44rpx; border-radius: 12rpx; margin-right: 14rpx; }
.st__reset { font-size: 24rpx; color: var(--lfd-primary, #311549); padding-top: 8rpx; }
.st__btns { display: flex; gap: 20rpx; margin-top: 20rpx; }
.st__btn { flex: 1; }
.st__mail { display: flex; align-items: center; margin-top: 20rpx; }
.st__mail-input { flex: 1; background: #F5F3F8; border-radius: 16rpx; padding: 22rpx; font-size: 26rpx; }
.st__mail-btn { margin-left: 18rpx; padding: 0 28rpx; height: 84rpx; font-size: 26rpx; }
.st__fld { background: #F5F3F8; border-radius: 16rpx; padding: 22rpx; font-size: 26rpx; width: 100%; }
.st__copy { text-align: center; font-size: 22rpx; color: #B4AFC0; margin-top: 20rpx; }
</style>
