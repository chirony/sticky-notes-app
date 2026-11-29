<template>
  <view class="brd" @click="onTap">
    <view class="brd__tag">
      <text class="brd__icon">{{ current.icon }}</text>
      <text class="brd__label">{{ current.label }}</text>
    </view>
    <view class="brd__stage">
      <view class="brd__track" :class="{ 'is-scroll': current.type === 'article' }" :key="current.key">
        <text class="brd__text">{{ current.text }}</text>
      </view>
    </view>
    <view class="brd__dots">
      <view v-for="(t, i) in typeList" :key="t" class="brd__dot" :class="{ active: i === idx }"></view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import store from '../common/store.js'
import { countdownText } from '../common/format.js'
import { randomArticle } from '../common/articles.js'

const now = ref(Date.now())
const idx = ref(0)
const currentArticle = ref(randomArticle())

let tickTimer = null
let rotateTimer = null

const typeList = computed(() => {
  const b = store.settings.broadcast || {}
  const r = []
  if (b.countdown !== false) r.push('countdown')
  if (b.article !== false) r.push('article')
  if (b.news !== false) r.push('news')
  return r.length ? r : ['countdown']
})

const currentType = computed(() => typeList.value[idx.value % typeList.value.length])

/* 最近一条未完成日程 */
const nextSchedule = computed(() => {
  const list = store.schedules.filter(s => !s.done)
    .map(s => ({ ...s, ts: new Date(s.time).getTime() }))
    .sort((a, b) => a.ts - b.ts)
  const future = list.find(s => s.ts >= now.value)
  return future || list[list.length - 1] || null
})

const current = computed(() => {
  const type = currentType.value
  if (type === 'countdown') {
    const s = nextSchedule.value
    if (!s) return { type, key: 'cd0', icon: '⏱', label: '计划倒计时', text: '今天暂无待办日程，享受当下 ☕' }
    const cd = countdownText(s.ts, now.value)
    return {
      type, key: 'cd' + s.id,
      icon: '⏱', label: '计划倒计时',
      text: cd.past ? `《${s.title}》已开始 ${cd.text}` : `距《${s.title}》还有 ${cd.text}`
    }
  }
  if (type === 'article') {
    const a = currentArticle.value
    return { type, key: 'ar' + a.id, icon: '📖', label: '每日短读', text: `${a.text} —— ${a.book}·${a.author}` }
  }
  const news = store.news && store.news[0]
  return {
    type, key: 'nw' + (news ? news.title : '0'),
    icon: '📡', label: '实时要闻',
    text: news ? `${news.title}（${news.source || '网络'}）` : '要闻加载中，稍候为您播报…'
  }
})

function rotate() {
  idx.value = (idx.value + 1) % typeList.value.length
  if (currentType.value === 'article') currentArticle.value = randomArticle(currentArticle.value.id)
}

function onTap() {
  const c = current.value
  if (c.type === 'article') {
    const a = currentArticle.value
    uni.showModal({
      title: `${a.book}·${a.author}`,
      content: a.text,
      showCancel: true, cancelText: '换一篇', confirmText: '知道了',
      success: (r) => { if (r.cancel) { currentArticle.value = randomArticle(a.id) } }
    })
  } else if (c.type === 'countdown' && nextSchedule.value) {
    const s = nextSchedule.value
    uni.showModal({ title: s.title, content: `时间：${s.time}\n${s.desc || ''}`, showCancel: false, confirmText: '知道了' })
  } else if (c.type === 'news') {
    const news = store.news && store.news[0]
    uni.showModal({ title: news ? news.title : '实时要闻', content: news ? `来源：${news.source || '网络'}\n${news.summary || ''}` : '暂无内容', showCancel: false })
  }
}

onMounted(() => {
  tickTimer = setInterval(() => { now.value = Date.now() }, 1000)
  rotateTimer = setInterval(rotate, 8000)
})
onUnmounted(() => {
  clearInterval(tickTimer)
  clearInterval(rotateTimer)
})
</script>

<style scoped>
.brd {
  display: flex;
  align-items: center;
  height: 84rpx;
  padding: 0 20rpx;
  border-radius: 42rpx;
  background: var(--lfd-primary, #311549);
  overflow: hidden;
}
.brd__tag {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding-right: 16rpx;
  margin-right: 16rpx;
  border-right: 1rpx solid rgba(255, 255, 255, 0.22);
}
.brd__icon { font-size: 28rpx; margin-right: 8rpx; }
.brd__label { font-size: 24rpx; color: var(--lfd-accent, #DEF549); font-weight: 600; }
.brd__stage { flex: 1; overflow: hidden; height: 44rpx; display: flex; align-items: center; }
.brd__track { white-space: nowrap; }
.brd__track.is-scroll { animation: lfd-marquee 26s linear infinite; }
.brd__text { font-size: 26rpx; color: #FFFFFF; }
.brd__dots { display: flex; align-items: center; margin-left: 12rpx; }
.brd__dot { width: 8rpx; height: 8rpx; border-radius: 50%; background: rgba(255, 255, 255, 0.35); margin-left: 6rpx; }
.brd__dot.active { background: var(--lfd-accent, #DEF549); width: 18rpx; border-radius: 4rpx; }
@keyframes lfd-marquee {
  0% { transform: translateX(100%); }
  100% { transform: translateX(-100%); }
}
</style>
