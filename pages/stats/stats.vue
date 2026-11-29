<template>
  <view class="sy lfd-page" :style="themeStyle">
    <view class="sy__nav" :style="{ paddingTop: (statusBar + 12) + 'px' }">
      <text class="sy__back" @click="back">‹</text>
      <text class="sy__nav-title">数据统计</text>
      <text class="sy__nav-ph"></text>
    </view>

    <!-- 概览 -->
    <view class="sy__grid">
      <view class="sy__kpi lfd-card">
        <text class="sy__kpi-num">{{ notes.length }}</text>
        <text class="sy__kpi-label">便签总数</text>
      </view>
      <view class="sy__kpi lfd-card">
        <text class="sy__kpi-num">{{ totalChars }}</text>
        <text class="sy__kpi-label">累计字数</text>
      </view>
      <view class="sy__kpi lfd-card">
        <text class="sy__kpi-num">{{ schedules.length }}</text>
        <text class="sy__kpi-label">日程总数</text>
      </view>
      <view class="sy__kpi lfd-card">
        <text class="sy__kpi-num">{{ doneRate }}%</text>
        <text class="sy__kpi-label">日程完成率</text>
      </view>
    </view>

    <!-- 标签分布 -->
    <view class="sy__card lfd-card">
      <text class="sy__card-title">便签标签分布</text>
      <view v-if="tagStats.length === 0" class="sy__empty lfd-muted">暂无数据</view>
      <view v-for="t in tagStats" :key="t.name" class="sy__bar-row">
        <text class="sy__bar-name">{{ t.name }}</text>
        <view class="sy__bar-track">
          <view class="sy__bar-fill" :style="{ width: t.pct + '%' }"></view>
        </view>
        <text class="sy__bar-val">{{ t.count }}</text>
      </view>
    </view>

    <!-- 近 7 天新增 -->
    <view class="sy__card lfd-card">
      <text class="sy__card-title">近 7 天便签新增</text>
      <view class="sy__chart">
        <view v-for="(d, i) in week" :key="i" class="sy__col">
          <text class="sy__col-val">{{ d.count || '' }}</text>
          <view class="sy__col-bar" :style="{ height: d.h + '%' }"></view>
          <text class="sy__col-day">{{ d.label }}</text>
        </view>
      </view>
    </view>

    <!-- 导出 -->
    <view class="sy__export">
      <view class="lfd-btn sy__export-btn" @click="exportData('json')">导出 JSON</view>
      <view class="lfd-btn lfd-btn--ghost sy__export-btn" @click="copyData">复制全部数据</view>
    </view>
    <text class="sy__tip">导出文件保存至手机存储 _downloads 目录，H5 端自动下载</text>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import store from '../../common/store.js'
import { themeVars } from '../../common/theme.js'
import { charCount } from '../../common/format.js'
import { exportData as doExport, toJSON } from '../../common/export.js'

const themeStyle = computed(() => themeVars(store.settings.theme))
const notes = computed(() => store.notes)
const schedules = computed(() => store.schedules)
const statusBar = ref(0)
try { statusBar.value = uni.getSystemInfoSync().statusBarHeight || 0 } catch (e) { /* ignore */ }

const totalChars = computed(() => store.notes.reduce((a, b) => a + charCount(b.content), 0))
const doneRate = computed(() => {
  const t = store.schedules.length
  if (!t) return 0
  return Math.round((store.schedules.filter(s => s.done).length / t) * 100)
})

const tagStats = computed(() => {
  const map = {}
  store.notes.forEach(n => {
    const k = n.tag || '未分类'
    map[k] = (map[k] || 0) + 1
  })
  const arr = Object.keys(map).map(name => ({ name, count: map[name] }))
  const max = Math.max(1, ...arr.map(a => a.count))
  return arr.map(a => ({ ...a, pct: Math.round((a.count / max) * 100) })).sort((a, b) => b.count - a.count)
})

const week = computed(() => {
  const days = []
  const base = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i)
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
    const end = start + 86400000
    const count = store.notes.filter(n => n.createdAt >= start && n.createdAt < end).length
    days.push({ label: `${d.getMonth() + 1}/${d.getDate()}`, count, h: 0 })
  }
  const max = Math.max(1, ...days.map(d => d.count))
  days.forEach(d => { d.h = Math.max(6, Math.round((d.count / max) * 100)) })
  return days
})

function back() { uni.navigateBack({ delta: 1, fail: () => uni.reLaunch({ url: '/pages/index/index' }) }) }
function exportData(fmt) { doExport(fmt) }
function copyData() {
  uni.setClipboardData({ data: toJSON(), success: () => uni.showToast({ title: '已复制', icon: 'none' }) })
}
</script>

<style scoped>
.sy { padding: 0 28rpx 60rpx; }
.sy__nav { display: flex; align-items: center; justify-content: space-between; padding-bottom: 20rpx; }
.sy__back { font-size: 46rpx; color: var(--lfd-primary, #311549); width: 60rpx; }
.sy__nav-title { font-size: 34rpx; font-weight: 700; color: var(--lfd-text, #1F1B2E); }
.sy__nav-ph { width: 60rpx; }
.sy__grid { display: flex; flex-wrap: wrap; justify-content: space-between; margin-bottom: 8rpx; }
.sy__kpi { width: 48%; padding: 30rpx 0; margin-bottom: 20rpx; display: flex; flex-direction: column; align-items: center; }
.sy__kpi-num { font-size: 46rpx; font-weight: 700; color: var(--lfd-primary, #311549); }
.sy__kpi-label { font-size: 24rpx; color: var(--lfd-muted, #8A8398); margin-top: 10rpx; }
.sy__card { padding: 28rpx; margin-bottom: 24rpx; }
.sy__card-title { display: block; font-size: 26rpx; font-weight: 700; color: var(--lfd-primary, #311549); margin-bottom: 22rpx; }
.sy__empty { display: block; padding: 20rpx 0; }
.sy__bar-row { display: flex; align-items: center; margin-bottom: 18rpx; }
.sy__bar-name { width: 120rpx; font-size: 24rpx; color: var(--lfd-text, #1F1B2E); }
.sy__bar-track { flex: 1; height: 22rpx; background: #F0EDF5; border-radius: 12rpx; overflow: hidden; }
.sy__bar-fill { height: 100%; background: linear-gradient(90deg, var(--lfd-primary, #311549), var(--lfd-accent, #DEF549)); border-radius: 12rpx; }
.sy__bar-val { width: 60rpx; text-align: right; font-size: 24rpx; color: var(--lfd-muted, #8A8398); }
.sy__chart { display: flex; align-items: flex-end; justify-content: space-between; height: 300rpx; }
.sy__col { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; }
.sy__col-val { font-size: 20rpx; color: var(--lfd-muted, #8A8398); margin-bottom: 6rpx; }
.sy__col-bar { width: 40rpx; background: var(--lfd-primary, #311549); border-radius: 10rpx 10rpx 0 0; }
.sy__col-day { font-size: 20rpx; color: var(--lfd-muted, #8A8398); margin-top: 10rpx; }
.sy__export { display: flex; gap: 20rpx; margin-top: 10rpx; }
.sy__export-btn { flex: 1; }
.sy__tip { display: block; text-align: center; font-size: 22rpx; color: #B4AFC0; margin-top: 18rpx; }
</style>
