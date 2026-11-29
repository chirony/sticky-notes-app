<template>
  <view class="lg lfd-page" :style="themeStyle">
    <view class="lg__top" :style="{ paddingTop: (statusBar + 60) + 'px' }">
      <image class="lg__logo" :src="logo" mode="aspectFill" />
      <text class="lg__title">欢迎回来</text>
      <text class="lg__sub">登录后可修改设置并同步便签数据</text>
    </view>

    <view class="lg__form lfd-card">
      <view class="lg__mode">
        <text class="lg__mode-item" :class="{ active: mode === 'pwd' }" @click="mode = 'pwd'">密码登录</text>
        <text class="lg__mode-item" :class="{ active: mode === 'code' }" @click="mode = 'code'">验证码登录</text>
      </view>

      <input v-model="phone" class="lg__fld" type="number" maxlength="11" placeholder="请输入手机号" />
      <input v-if="mode === 'pwd'" v-model="password" class="lg__fld" password placeholder="请输入密码" />
      <view v-else class="lg__code-row">
        <input v-model="code" class="lg__fld lg__fld--code" type="number" maxlength="6" placeholder="短信验证码" />
        <view class="lg__send" :class="{ disabled: counting > 0 }" @click="sendCode">
          {{ counting > 0 ? counting + 's' : '获取验证码' }}
        </view>
      </view>

      <view class="lfd-btn lg__submit" @click="doLogin">登 录</view>

      <view class="lg__foot">
        <text>还没有账号？</text>
        <text class="lg__link" @click="goRegister">立即注册</text>
      </view>
      <text class="lg__tip">服务器：{{ server }}</text>
    </view>

    <view class="lg__back" @click="goHome">返回首页</view>
  </view>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import store from '../../common/store.js'
import { themeVars } from '../../common/theme.js'
import { post } from '../../common/request.js'
import { persistAll } from '../../common/storage.js'

const mode = ref('pwd')
const phone = ref('')
const password = ref('')
const code = ref('')
const counting = ref(0)
let timer = null

const themeStyle = computed(() => themeVars(store.settings.theme))
const logo = computed(() => store.settings.customLogo || '/static/logo.png')
const server = computed(() => store.settings.server)
const statusBar = ref(0)
try { statusBar.value = uni.getSystemInfoSync().statusBarHeight || 0 } catch (e) { /* ignore */ }

function validPhone() {
  if (!/^1\d{10}$/.test(phone.value)) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
    return false
  }
  return true
}

function sendCode() {
  if (counting.value > 0) return
  if (!validPhone()) return
  post('/api/auth/send-code', { phone: phone.value, scene: 'login' }, { auth: false })
    .then(() => {
      uni.showToast({ title: '验证码已发送', icon: 'none' })
      counting.value = 60
      timer = setInterval(() => {
        counting.value--
        if (counting.value <= 0) clearInterval(timer)
      }, 1000)
    })
    .catch(err => uni.showToast({ title: err.message, icon: 'none' }))
}

function doLogin() {
  if (!validPhone()) return
  if (mode.value === 'pwd' && !password.value) {
    uni.showToast({ title: '请输入密码', icon: 'none' })
    return
  }
  if (mode.value === 'code' && !code.value) {
    uni.showToast({ title: '请输入验证码', icon: 'none' })
    return
  }
  const payload = { phone: phone.value, type: mode.value }
  if (mode.value === 'pwd') payload.password = password.value
  else payload.code = code.value

  post('/api/auth/login', payload, { auth: false })
    .then(data => {
      store.user.token = data.token
      store.user.profile = data.user
      store.user.logged = true
      uni.setStorageSync('lfd_token', data.token)
      persistAll(store.snapshot())
      uni.showToast({ title: '登录成功', icon: 'success' })
      setTimeout(() => uni.reLaunch({ url: '/pages/index/index' }), 800)
    })
    .catch(err => uni.showToast({ title: err.message, icon: 'none' }))
}

function goRegister() { uni.navigateTo({ url: '/pages/register/register' }) }
function goHome() { uni.reLaunch({ url: '/pages/index/index' }) }

onUnmounted(() => { if (timer) clearInterval(timer) })
</script>

<style scoped>
.lg { padding: 0 48rpx; }
.lg__top { display: flex; flex-direction: column; align-items: center; padding-bottom: 60rpx; }
.lg__logo { width: 160rpx; height: 160rpx; border-radius: 40rpx; background: var(--lfd-primary, #311549); }
.lg__title { margin-top: 28rpx; font-size: 44rpx; font-weight: 700; color: var(--lfd-primary, #311549); }
.lg__sub { margin-top: 12rpx; font-size: 26rpx; color: var(--lfd-muted, #8A8398); }
.lg__form { padding: 36rpx 32rpx; }
.lg__mode { display: flex; margin-bottom: 30rpx; }
.lg__mode-item { flex: 1; text-align: center; font-size: 28rpx; color: var(--lfd-muted, #8A8398); padding-bottom: 16rpx; }
.lg__mode-item.active { color: var(--lfd-primary, #311549); font-weight: 700; border-bottom: 4rpx solid var(--lfd-accent, #DEF549); }
.lg__fld { background: #F5F3F8; border-radius: 16rpx; padding: 24rpx; font-size: 28rpx; margin-bottom: 24rpx; width: 100%; }
.lg__code-row { display: flex; align-items: center; }
.lg__fld--code { flex: 1; margin-bottom: 0; }
.lg__send { margin-left: 18rpx; padding: 0 24rpx; height: 88rpx; line-height: 88rpx; border-radius: 16rpx; background: var(--lfd-primary, #311549); color: #fff; font-size: 26rpx; }
.lg__send.disabled { background: #C7C2D2; }
.lg__submit { margin-top: 18rpx; }
.lg__foot { display: flex; align-items: center; justify-content: center; margin-top: 28rpx; font-size: 26rpx; color: var(--lfd-muted, #8A8398); }
.lg__link { color: var(--lfd-primary, #311549); font-weight: 600; margin-left: 8rpx; }
.lg__tip { display: block; text-align: center; margin-top: 20rpx; font-size: 22rpx; color: #B4AFC0; }
.lg__back { text-align: center; margin-top: 60rpx; font-size: 26rpx; color: var(--lfd-muted, #8A8398); }
</style>
