<template>
  <view class="rg lfd-page" :style="themeStyle">
    <view class="rg__top" :style="{ paddingTop: (statusBar + 50) + 'px' }">
      <image class="rg__logo" :src="logo" mode="aspectFill" />
      <text class="rg__title">创建账号</text>
      <text class="rg__sub">手机号 + 验证码即可注册</text>
    </view>

    <view class="rg__form lfd-card">
      <input v-model="phone" class="rg__fld" type="number" maxlength="11" placeholder="手机号" />
      <view class="rg__code-row">
        <input v-model="code" class="rg__fld rg__fld--code" type="number" maxlength="6" placeholder="短信验证码" />
        <view class="rg__send" :class="{ disabled: counting > 0 }" @click="sendCode">
          {{ counting > 0 ? counting + 's' : '获取验证码' }}
        </view>
      </view>
      <input v-model="password" class="rg__fld" password placeholder="设置密码（6-20 位）" />
      <input v-model="password2" class="rg__fld" password placeholder="确认密码" />
      <input v-model="nickname" class="rg__fld" maxlength="16" placeholder="昵称（可选）" />

      <view class="lfd-btn rg__submit" @click="doRegister">注 册</view>

      <view class="rg__agree">
        <view class="rg__box" :class="{ on: agreed }" @click="agreed = !agreed">{{ agreed ? '✓' : '' }}</view>
        <text class="rg__agree-txt">我已阅读并同意《用户协议》与《隐私政策》</text>
      </view>

      <view class="rg__foot">
        <text>已有账号？</text>
        <text class="rg__link" @click="goLogin">去登录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import store from '../../common/store.js'
import { themeVars } from '../../common/theme.js'
import { post } from '../../common/request.js'

const phone = ref('')
const code = ref('')
const password = ref('')
const password2 = ref('')
const nickname = ref('')
const agreed = ref(false)
const counting = ref(0)
let timer = null

const themeStyle = computed(() => themeVars(store.settings.theme))
const logo = computed(() => store.settings.customLogo || '/static/logo.png')
const statusBar = ref(0)
try { statusBar.value = uni.getSystemInfoSync().statusBarHeight || 0 } catch (e) { /* ignore */ }

function sendCode() {
  if (counting.value > 0) return
  if (!/^1\d{10}$/.test(phone.value)) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
    return
  }
  post('/api/auth/send-code', { phone: phone.value, scene: 'register' }, { auth: false })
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

function doRegister() {
  if (!/^1\d{10}$/.test(phone.value)) return uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
  if (!code.value) return uni.showToast({ title: '请输入验证码', icon: 'none' })
  if (!/^.{6,20}$/.test(password.value)) return uni.showToast({ title: '密码需 6-20 位', icon: 'none' })
  if (password.value !== password2.value) return uni.showToast({ title: '两次密码不一致', icon: 'none' })
  if (!agreed.value) return uni.showToast({ title: '请先同意用户协议', icon: 'none' })

  post('/api/auth/register', {
    phone: phone.value, code: code.value, password: password.value, nickname: nickname.value
  }, { auth: false })
    .then(() => {
      uni.showToast({ title: '注册成功', icon: 'success' })
      setTimeout(() => uni.redirectTo({ url: '/pages/login/login' }), 900)
    })
    .catch(err => uni.showToast({ title: err.message, icon: 'none' }))
}

function goLogin() { uni.redirectTo({ url: '/pages/login/login' }) }
onUnmounted(() => { if (timer) clearInterval(timer) })
</script>

<style scoped>
.rg { padding: 0 48rpx; }
.rg__top { display: flex; flex-direction: column; align-items: center; padding-bottom: 44rpx; }
.rg__logo { width: 140rpx; height: 140rpx; border-radius: 36rpx; background: var(--lfd-primary, #311549); }
.rg__title { margin-top: 24rpx; font-size: 42rpx; font-weight: 700; color: var(--lfd-primary, #311549); }
.rg__sub { margin-top: 10rpx; font-size: 26rpx; color: var(--lfd-muted, #8A8398); }
.rg__form { padding: 36rpx 32rpx; }
.rg__fld { background: #F5F3F8; border-radius: 16rpx; padding: 24rpx; font-size: 28rpx; margin-bottom: 24rpx; width: 100%; }
.rg__code-row { display: flex; align-items: center; margin-bottom: 24rpx; }
.rg__fld--code { flex: 1; margin-bottom: 0; }
.rg__send { margin-left: 18rpx; padding: 0 24rpx; height: 88rpx; line-height: 88rpx; border-radius: 16rpx; background: var(--lfd-primary, #311549); color: #fff; font-size: 26rpx; }
.rg__send.disabled { background: #C7C2D2; }
.rg__submit { margin-top: 12rpx; }
.rg__agree { display: flex; align-items: center; margin-top: 26rpx; }
.rg__box { width: 34rpx; height: 34rpx; border-radius: 8rpx; border: 2rpx solid var(--lfd-primary, #311549); display: flex; align-items: center; justify-content: center; font-size: 22rpx; color: var(--lfd-primary, #311549); }
.rg__box.on { background: var(--lfd-accent, #DEF549); }
.rg__agree-txt { font-size: 24rpx; color: var(--lfd-muted, #8A8398); margin-left: 12rpx; }
.rg__foot { display: flex; align-items: center; justify-content: center; margin-top: 30rpx; font-size: 26rpx; color: var(--lfd-muted, #8A8398); }
.rg__link { color: var(--lfd-primary, #311549); font-weight: 600; margin-left: 8rpx; }
</style>
