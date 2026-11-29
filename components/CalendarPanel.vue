<template>
  <view class="cp">
    <!-- 月份导航 -->
    <view class="cp__head">
      <view class="cp__nav" @click="shift(-1)">‹</view>
      <text class="cp__title">{{ cursorY }} 年 {{ cursorM }} 月</text>
      <view class="cp__nav" @click="shift(1)">›</view>
      <view class="cp__today" @click="goToday">回到今天</view>
    </view>

    <!-- 星期表头 -->
    <view class="cp__week">
      <text v-for="w in weekDays" :key="w" class="cp__wk" :class="{ wknd: w === '日' || w === '六' }">{{ w }}</text>
    </view>

    <!-- 日期网格 -->
    <view class="cp__grid">
      <view
        v-for="(cell, i) in grid" :key="i"
        class="cp__cell"
        :class="{ empty: cell.empty, today: cell.isToday, sel: cell.isSel, fest: cell.festival }"
        @click="select(cell)"
      >
        <template v-if="!cell.empty">
          <text class="cp__day">{{ cell.day }}</text>
          <text class="cp__sub">{{ cell.sub }}</text>
          <view v-if="cell.hasSchedule" class="cp__dot"></view>
        </template>
      </view>
    </view>

    <!-- 选中日详情 -->
    <view class="cp__detail lfd-card">
      <view class="cp__detail-top">
        <text class="cp__detail-date">{{ selText }}</text>
        <text class="cp__detail-week">{{ selWeek }}</text>
      </view>
      <text class="cp__detail-lunar">{{ lunarText }}<text v-if="festivalText"> · {{ festivalText }}</text></text>
      <view class="cp__sch">
        <text class="cp__sch-title">当日日程（{{ daySchedules.length }}）</text>
        <view v-if="daySchedules.length === 0" class="cp__sch-empty lfd-muted">这一天暂无日程安排</view>
        <view v-for="s in daySchedules" :key="s.id" class="cp__sch-item">
          <text class="cp__sch-time">{{ s.time.slice(11, 16) }}</text>
          <text class="cp__sch-name" :class="{ done: s.done }">{{ s.title }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import store from '../common/store.js'
import { solar2lunar, SOLAR_TERMS } from '../common/lunar.js'
import { getFestivals } from '../common/holidays.js'

const weekDays = ['日', '一', '二', '三', '四', '五', '六']
const today = new Date()
const cursorY = ref(today.getFullYear())
const cursorM = ref(today.getMonth() + 1)
const selY = ref(today.getFullYear())
const selM = ref(today.getMonth() + 1)
const selD = ref(today.getDate())

function isToday(y, m, d) {
  return y === today.getFullYear() && m === today.getMonth() + 1 && d === today.getDate()
}
function hasSch(y, m, d) {
  return store.schedules.some(s => {
    const dt = new Date(s.time)
    return dt.getFullYear() === y && dt.getMonth() + 1 === m && dt.getDate() === d
  })
}

const grid = computed(() => {
  const y = cursorY.value, m = cursorM.value
  const first = new Date(y, m - 1, 1).getDay()
  const total = new Date(y, m, 0).getDate()
  const cells = []
  for (let i = 0; i < first; i++) cells.push({ empty: true, key: 'e' + i })
  for (let d = 1; d <= total; d++) {
    const l = solar2lunar(y, m, d)
    const fes = getFestivals(y, m, d)
    const festival = fes.filter(n => !SOLAR_TERMS.includes(n))
    const term = fes.find(n => SOLAR_TERMS.includes(n))
    let sub = ''
    if (festival.length) sub = festival[0]
    else if (term) sub = term
    else if (l && l.IDayCn === '初一') sub = l.IMonthCn
    else sub = l ? l.IDayCn : ''
    cells.push({
      empty: false, y, m, d, day: d, sub,
      festival: festival.length > 0,
      isToday: isToday(y, m, d),
      isSel: y === selY.value && m === selM.value && d === selD.value,
      hasSchedule: hasSch(y, m, d)
    })
  }
  return cells
})

const selText = computed(() => `${selY.value}年${selM.value}月${selD.value}日`)
const selWeek = computed(() => '周' + weekDays[new Date(selY.value, selM.value - 1, selD.value).getDay()])
const lunarInfo = computed(() => solar2lunar(selY.value, selM.value, selD.value))
const lunarText = computed(() => {
  const l = lunarInfo.value
  if (!l) return ''
  return `${l.gzYear}${l.animal}年 ${l.IMonthCn}${l.IDayCn}`
})
const festivalText = computed(() => getFestivals(selY.value, selM.value, selD.value).join(' · '))
const daySchedules = computed(() => store.schedules
  .filter(s => {
    const dt = new Date(s.time)
    return dt.getFullYear() === selY.value && dt.getMonth() + 1 === selM.value && dt.getDate() === selD.value
  })
  .sort((a, b) => new Date(a.time) - new Date(b.time)))

function shift(n) {
  let m = cursorM.value + n
  let y = cursorY.value
  if (m < 1) { m = 12; y-- }
  if (m > 12) { m = 1; y++ }
  cursorM.value = m
  cursorY.value = y
}
function goToday() {
  cursorY.value = today.getFullYear()
  cursorM.value = today.getMonth() + 1
  selY.value = today.getFullYear()
  selM.value = today.getMonth() + 1
  selD.value = today.getDate()
}
function select(cell) {
  if (cell.empty) return
  selY.value = cell.y; selM.value = cell.m; selD.value = cell.d
}
</script>

<style scoped>
.cp { padding-bottom: 160rpx; }
.cp__head { display: flex; align-items: center; justify-content: center; gap: 24rpx; padding: 10rpx 0 24rpx; }
.cp__nav { width: 60rpx; height: 60rpx; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 40rpx; color: var(--lfd-primary, #311549); }
.cp__title { font-size: 34rpx; font-weight: 700; color: var(--lfd-text, #1F1B2E); }
.cp__today { margin-left: 12rpx; font-size: 24rpx; color: var(--lfd-primary, #311549); background: var(--lfd-accent, #DEF549); padding: 8rpx 20rpx; border-radius: 24rpx; }
.cp__week { display: flex; margin-bottom: 8rpx; }
.cp__wk { flex: 1; text-align: center; font-size: 24rpx; color: var(--lfd-muted, #8A8398); }
.cp__wk.wknd { color: #C0563B; }
.cp__grid { display: flex; flex-wrap: wrap; background: #fff; border-radius: 24rpx; padding: 12rpx 8rpx; }
.cp__cell { width: 14.285%; height: 104rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; border-radius: 16rpx; }
.cp__cell.empty { visibility: hidden; }
.cp__day { font-size: 30rpx; color: var(--lfd-text, #1F1B2E); }
.cp__sub { font-size: 18rpx; color: var(--lfd-muted, #8A8398); margin-top: 4rpx; max-width: 90%; overflow: hidden; white-space: nowrap; }
.cp__cell.fest .cp__sub { color: #C0563B; }
.cp__cell.today { background: rgba(49, 21, 73, 0.08); }
.cp__cell.sel { background: var(--lfd-primary, #311549); }
.cp__cell.sel .cp__day, .cp__cell.sel .cp__sub { color: #fff; }
.cp__cell.sel .cp__sub { color: var(--lfd-accent, #DEF549); }
.cp__dot { position: absolute; bottom: 8rpx; width: 8rpx; height: 8rpx; border-radius: 50%; background: var(--lfd-accent, #DEF549); }
.cp__detail { margin-top: 24rpx; padding: 28rpx; }
.cp__detail-top { display: flex; align-items: baseline; justify-content: space-between; }
.cp__detail-date { font-size: 32rpx; font-weight: 700; color: var(--lfd-primary, #311549); }
.cp__detail-week { font-size: 26rpx; color: var(--lfd-muted, #8A8398); }
.cp__detail-lunar { display: block; margin-top: 10rpx; font-size: 26rpx; color: #5B5568; }
.cp__sch { margin-top: 24rpx; border-top: 1rpx solid #EFECF4; padding-top: 20rpx; }
.cp__sch-title { font-size: 26rpx; font-weight: 600; color: var(--lfd-text, #1F1B2E); }
.cp__sch-empty { display: block; margin-top: 12rpx; }
.cp__sch-item { display: flex; align-items: center; margin-top: 16rpx; }
.cp__sch-time { font-size: 24rpx; color: var(--lfd-primary, #311549); width: 90rpx; }
.cp__sch-name { font-size: 26rpx; color: #3B3546; }
.cp__sch-name.done { text-decoration: line-through; color: #A9A3B5; }
</style>
