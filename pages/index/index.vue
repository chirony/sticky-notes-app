<template>
  <view class="idx lfd-page" :style="themeStyle">
    <!-- 自定义导航栏 -->
    <view class="idx__navbar" :style="{ paddingTop: statusBar + 'px' }">
      <view class="idx__brand">
        <image class="idx__logo" :src="logo" mode="aspectFill" />
        <view class="idx__brand-txt">
          <text class="idx__name">凌菲达智能便签</text>
          <text class="idx__slogan">便签 · 日历 · 日程</text>
        </view>
      </view>
      <view class="idx__actions">
        <view class="idx__avatar" @click="goUser">{{ userLabel }}</view>
        <view class="idx__gear" @click="goSettings">设置</view>
      </view>
    </view>

    <!-- 动态小广播窗口 -->
    <view class="idx__brd">
      <BroadcastBar />
    </view>

    <!-- 三板块切换 -->
    <view class="idx__tabs">
      <view
        v-for="t in tabs" :key="t.key"
        class="idx__tab" :class="{ active: active === t.key }"
        @click="active = t.key"
      >
        <text class="idx__tab-ico">{{ t.icon }}</text>
        <text class="idx__tab-txt">{{ t.name }}</text>
      </view>
    </view>

    <!-- 内容区 -->
    <view class="idx__body">
      <NotePanel v-show="active === 'note'" ref="noteRef" />
      <CalendarPanel v-show="active === 'cal'" />
      <SchedulePanel v-show="active === 'sch'" ref="schRef" />
    </view>

    <!-- 悬浮新增 -->
    <view v-if="active !== 'cal'" class="idx__fab" @click="onFab">＋</view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import store from '../../common/store.js'
import { themeVars } from '../../common/theme.js'
import BroadcastBar from '../../components/BroadcastBar.vue'
import NotePanel from '../../components/NotePanel.vue'
import CalendarPanel from '../../components/CalendarPanel.vue'
import SchedulePanel from '../../components/SchedulePanel.vue'
import { startWatcher, stopWatcher } from '../../common/notify.js'
import { get } from '../../common/request.js'

const tabs = [
  { key: 'note', name: '便签', icon: '🗒' },
  { key: 'cal', name: '日历', icon: '📅' },
  { key: 'sch', name: '日程', icon: '⏰' }
]
const active = ref('note')
const noteRef = ref(null)
const schRef = ref(null)
const statusBar = ref(0)

const themeStyle = computed(() => themeVars(store.settings.theme))
const logo = computed(() => store.settings.customLogo || '/static/logo.png')
const userLabel = computed(() => (store.user.logged ? (store.user.profile?.nickname || '我的') : '登录'))

onLoad(() => {
  try {
    const info = uni.getSystemInfoSync()
    statusBar.value = info.statusBarHeight || 0
  } catch (e) { /* ignore */ }
  startWatcher()
  fetchNews()
})

onShow(() => {
  const token = uni.getStorageSync('lfd_token')
  if (token && !store.user.token) {
    store.user.token = token
    store.user.logged = true
  }
})

onUnload(() => stopWatcher())

function fetchNews() {
  get('/api/news', {}, { auth: false })
    .then(list => { if (Array.isArray(list)) store.news.splice(0, store.news.length, ...list) })
    .catch(() => { /* 静默失败，广播自动降级 */ })
}

function onFab() {
  if (active.value === 'note') noteRef.value?.openCreate()
  else if (active.value === 'sch') schRef.value?.openCreate()
}

function goSettings() {
  if (!store.user.logged) {
    uni.showModal({
      title: '需要登录',
      content: '设置内容需登录后才能修改，是否前往登录？',
      confirmText: '去登录',
      success: (r) => { if (r.confirm) uni.navigateTo({ url: '/pages/login/login' }) }
    })
    return
  }
  uni.navigateTo({ url: '/pages/settings/settings' })
}

function goUser() {
  if (store.user.logged) uni.navigateTo({ url: '/pages/settings/settings' })
  else uni.navigateTo({ url: '/pages/login/login' })
}
</script>

<style scoped>
.idx { padding: 0 28rpx; }
.idx__navbar { display: flex; align-items: center; justify-content: space-between; padding-bottom: 20rpx; }
.idx__brand { display: flex; align-items: center; }
.idx__logo { width: 76rpx; height: 76rpx; border-radius: 20rpx; background: var(--lfd-primary, #311549); }
.idx__brand-txt { display: flex; flex-direction: column; margin-left: 18rpx; }
.idx__name { font-size: 32rpx; font-weight: 700; color: var(--lfd-primary, #311549); }
.idx__slogan { font-size: 20rpx; color: var(--lfd-muted, #8A8398); margin-top: 2rpx; }
.idx__actions { display: flex; align-items: center; }
.idx__avatar { font-size: 24rpx; color: #fff; background: var(--lfd-primary, #311549); padding: 12rpx 24rpx; border-radius: 30rpx; }
.idx__gear { font-size: 24rpx; color: var(--lfd-primary, #311549); margin-left: 18rpx; }
.idx__brd { margin-bottom: 24rpx; }
.idx__tabs { display: flex; background: #fff; border-radius: 24rpx; padding: 10rpx; margin-bottom: 24rpx; }
.idx__tab { flex: 1; display: flex; flex-direction: column; align-items: center; padding: 14rpx 0; border-radius: 18rpx; }
.idx__tab.active { background: var(--lfd-primary, #311549); }
.idx__tab-ico { font-size: 32rpx; }
.idx__tab-txt { font-size: 24rpx; color: var(--lfd-muted, #8A8398); margin-top: 4rpx; }
.idx__tab.active .idx__tab-txt { color: var(--lfd-accent, #DEF549); }
.idx__body { position: relative; }
.idx__fab { position: fixed; right: 44rpx; bottom: 60rpx; width: 108rpx; height: 108rpx; border-radius: 50%; background: var(--lfd-primary, #311549); color: var(--lfd-accent, #DEF549); font-size: 60rpx; display: flex; align-items: center; justify-content: center; box-shadow: 0 10rpx 30rpx rgba(49, 21, 73, 0.35); z-index: 50; }
</style>
