<template>
  <view class="ab lfd-page" :style="themeStyle">
    <view class="ab__nav" :style="{ paddingTop: (statusBar + 12) + 'px' }">
      <text class="ab__back" @click="back">‹</text>
      <text class="ab__nav-title">关于我们</text>
      <text class="ab__nav-ph"></text>
    </view>

    <view class="ab__hero">
      <image class="ab__logo" :src="logo" mode="aspectFill" />
      <text class="ab__name">凌菲达智能便签</text>
      <text class="ab__ver">版本 {{ version }}</text>
    </view>

    <view class="ab__card lfd-card">
      <view class="ab__row">
        <text class="ab__label">版权</text>
        <text class="ab__value">广州凌菲达网络科技有限公司</text>
      </view>
      <view class="ab__row">
        <text class="ab__label">版本号</text>
        <text class="ab__value">{{ version }}</text>
      </view>
      <view class="ab__row" @click="copyMail">
        <text class="ab__label">联系邮箱</text>
        <text class="ab__value ab__value--link">chirony@163.com</text>
      </view>
      <view class="ab__row">
        <text class="ab__label">注册服务器</text>
        <text class="ab__value">{{ server }}</text>
      </view>
    </view>

    <view class="ab__card lfd-card">
      <text class="ab__desc">凌菲达智能便签是一款集便签记录、日历（含农历与节日）与日程提醒于一体的效率工具，支持 Android 与移动端双端使用。</text>
    </view>

    <text class="ab__copy">© {{ year }} 广州凌菲达网络科技有限公司 版权所有</text>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import store from '../../common/store.js'
import { themeVars } from '../../common/theme.js'

const version = '1.2'
const year = new Date().getFullYear()
const themeStyle = computed(() => themeVars(store.settings.theme))
const logo = computed(() => store.settings.customLogo || '/static/logo.png')
const server = computed(() => store.settings.server)
const statusBar = ref(0)
try { statusBar.value = uni.getSystemInfoSync().statusBarHeight || 0 } catch (e) { /* ignore */ }

function back() { uni.navigateBack({ delta: 1, fail: () => uni.reLaunch({ url: '/pages/index/index' }) }) }
function copyMail() {
  uni.setClipboardData({ data: 'chirony@163.com', success: () => uni.showToast({ title: '邮箱已复制', icon: 'none' }) })
}
</script>

<style scoped>
.ab { padding: 0 28rpx 60rpx; }
.ab__nav { display: flex; align-items: center; justify-content: space-between; padding-bottom: 20rpx; }
.ab__back { font-size: 46rpx; color: var(--lfd-primary, #311549); width: 60rpx; }
.ab__nav-title { font-size: 34rpx; font-weight: 700; color: var(--lfd-text, #1F1B2E); }
.ab__nav-ph { width: 60rpx; }
.ab__hero { display: flex; flex-direction: column; align-items: center; padding: 30rpx 0 50rpx; }
.ab__logo { width: 180rpx; height: 180rpx; border-radius: 44rpx; background: var(--lfd-primary, #311549); }
.ab__name { margin-top: 26rpx; font-size: 38rpx; font-weight: 700; color: var(--lfd-primary, #311549); }
.ab__ver { margin-top: 10rpx; font-size: 26rpx; color: var(--lfd-muted, #8A8398); }
.ab__card { padding: 12rpx 28rpx; margin-bottom: 24rpx; }
.ab__row { display: flex; align-items: center; justify-content: space-between; padding: 26rpx 0; border-top: 1rpx solid #F0EDF5; }
.ab__row:first-child { border-top: none; }
.ab__label { font-size: 28rpx; color: var(--lfd-text, #1F1B2E); }
.ab__value { font-size: 26rpx; color: var(--lfd-muted, #8A8398); max-width: 60%; text-align: right; }
.ab__value--link { color: var(--lfd-primary, #311549); }
.ab__desc { display: block; font-size: 26rpx; color: #5B5568; line-height: 1.7; padding: 20rpx 0; }
.ab__copy { display: block; text-align: center; font-size: 22rpx; color: #B4AFC0; margin-top: 30rpx; }
</style>
