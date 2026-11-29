<template>
  <view class="sp">
    <view class="sp__summary">
      <text>未完成 {{ todo.length + overdue.length }}</text>
      <text class="sp__dot">·</text>
      <text>已完成 {{ done.length }}</text>
    </view>

    <view v-if="overdue.length" class="sp__group">
      <text class="sp__group-title overdue">已过期</text>
      <view v-for="s in overdue" :key="s.id" class="sp__item lfd-card">
        <view class="sp__check" @click="toggle(s)"></view>
        <view class="sp__body" @click="openEdit(s)">
          <text class="sp__title">{{ s.title }}</text>
          <text class="sp__meta">{{ s.time.replace('T', ' ').slice(0, 16) }} · 已过 {{ cd(s) }}</text>
        </view>
        <text class="sp__del" @click.stop="remove(s)">删除</text>
      </view>
    </view>

    <view class="sp__group">
      <text class="sp__group-title">待办日程</text>
      <view v-if="todo.length === 0" class="sp__empty lfd-muted">暂无待办，点击右下角 + 新建日程</view>
      <view v-for="s in todo" :key="s.id" class="sp__item lfd-card">
        <view class="sp__check" @click="toggle(s)"></view>
        <view class="sp__body" @click="openEdit(s)">
          <text class="sp__title">{{ s.title }}</text>
          <text class="sp__meta">{{ s.time.replace('T', ' ').slice(0, 16) }} · 还有 {{ cd(s) }}</text>
        </view>
        <text class="sp__del" @click.stop="remove(s)">删除</text>
      </view>
    </view>

    <view v-if="done.length" class="sp__group">
      <text class="sp__group-title done">已完成</text>
      <view v-for="s in done" :key="s.id" class="sp__item lfd-card">
        <view class="sp__check checked" @click="toggle(s)">✓</view>
        <view class="sp__body">
          <text class="sp__title done">{{ s.title }}</text>
          <text class="sp__meta">{{ s.time.replace('T', ' ').slice(0, 16) }}</text>
        </view>
        <text class="sp__del" @click.stop="remove(s)">删除</text>
      </view>
    </view>

    <!-- 编辑器 -->
    <view v-if="showEditor" class="sp__mask" @click="showEditor = false">
      <view class="sp__sheet" @click.stop>
        <text class="sp__sheet-title">{{ form.id ? '编辑日程' : '新建日程' }}</text>
        <input v-model="form.title" class="sp__fld" placeholder="日程标题" />
        <view class="sp__row">
          <picker mode="date" :value="form.date" @change="e => form.date = e.detail.value">
            <view class="sp__pick">📅 {{ form.date }}</view>
          </picker>
          <picker mode="time" :value="form.time" @change="e => form.time = e.detail.value">
            <view class="sp__pick">🕘 {{ form.time }}</view>
          </picker>
        </view>
        <textarea v-model="form.desc" class="sp__fld sp__fld--area" placeholder="备注（可选）" />
        <view class="sp__switch">
          <text>到点提醒我</text>
          <switch :checked="form.remind" color="#311549" @change="e => form.remind = e.detail.value" />
        </view>
        <view class="sp__sheet-btns">
          <view class="lfd-btn lfd-btn--ghost sp__btn" @click="showEditor = false">取消</view>
          <view class="lfd-btn sp__btn" @click="save">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import store from '../common/store.js'
import { uid, persistAll } from '../common/storage.js'
import { countdownText } from '../common/format.js'
import { schedulePush } from '../common/notify.js'

const showEditor = ref(false)
const form = ref(defaultForm())

function defaultForm() {
  const d = new Date(Date.now() + 3600000)
  const p = n => (n < 10 ? '0' + n : '' + n)
  return {
    id: '', title: '', desc: '', remind: true,
    date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
    time: `${p(d.getHours())}:${p(d.getMinutes())}`
  }
}

const sorted = computed(() => [...store.schedules].sort((a, b) => new Date(a.time) - new Date(b.time)))
const todo = computed(() => sorted.value.filter(s => !s.done && new Date(s.time).getTime() >= Date.now()))
const overdue = computed(() => sorted.value.filter(s => !s.done && new Date(s.time).getTime() < Date.now()))
const done = computed(() => sorted.value.filter(s => s.done))

function cd(s) {
  const r = countdownText(new Date(s.time).getTime())
  return r.past ? r.text : r.text
}

function openCreate() {
  form.value = defaultForm()
  showEditor.value = true
}
function openEdit(s) {
  const dt = new Date(s.time)
  const p = n => (n < 10 ? '0' + n : '' + n)
  form.value = {
    id: s.id, title: s.title, desc: s.desc || '', remind: s.remind !== false,
    date: `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`,
    time: `${p(dt.getHours())}:${p(dt.getMinutes())}`
  }
  showEditor.value = true
}
function save() {
  const f = form.value
  if (!f.title) {
    uni.showToast({ title: '请填写标题', icon: 'none' })
    return
  }
  const timeStr = `${f.date}T${f.time}:00`
  if (f.id) {
    const t = store.schedules.find(s => s.id === f.id)
    if (t) {
      t.title = f.title; t.desc = f.desc; t.time = timeStr; t.remind = f.remind
    }
  } else {
    const item = {
      id: uid('sch'), title: f.title, desc: f.desc, time: timeStr,
      remind: f.remind, done: false, createdAt: Date.now()
    }
    store.schedules.push(item)
    if (f.remind) schedulePush(item)
  }
  persistAll(store.snapshot())
  showEditor.value = false
  uni.showToast({ title: '已保存', icon: 'success' })
}
function toggle(s) {
  s.done = !s.done
  persistAll(store.snapshot())
}
function remove(s) {
  uni.showModal({
    title: '删除日程', content: `确定删除「${s.title}」？`,
    success: (r) => {
      if (!r.confirm) return
      const i = store.schedules.findIndex(x => x.id === s.id)
      if (i > -1) store.schedules.splice(i, 1)
      persistAll(store.snapshot())
    }
  })
}

defineExpose({ openCreate })
</script>

<style scoped>
.sp { padding-bottom: 160rpx; }
.sp__summary { display: flex; align-items: center; font-size: 24rpx; color: var(--lfd-muted, #8A8398); padding: 8rpx 4rpx 16rpx; }
.sp__dot { margin: 0 10rpx; }
.sp__group { margin-bottom: 26rpx; }
.sp__group-title { display: block; font-size: 26rpx; font-weight: 700; color: var(--lfd-primary, #311549); margin-bottom: 16rpx; }
.sp__group-title.overdue { color: #E5484D; }
.sp__group-title.done { color: #A9A3B5; }
.sp__empty { display: block; padding: 30rpx 10rpx; }
.sp__item { display: flex; align-items: center; padding: 24rpx 26rpx; margin-bottom: 16rpx; }
.sp__check { width: 40rpx; height: 40rpx; border-radius: 50%; border: 3rpx solid var(--lfd-primary, #311549); flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
.sp__check.checked { background: var(--lfd-primary, #311549); color: #fff; font-size: 24rpx; }
.sp__body { flex: 1; margin: 0 20rpx; }
.sp__title { display: block; font-size: 30rpx; color: var(--lfd-text, #1F1B2E); font-weight: 600; }
.sp__title.done { text-decoration: line-through; color: #A9A3B5; }
.sp__meta { display: block; margin-top: 8rpx; font-size: 24rpx; color: var(--lfd-muted, #8A8398); }
.sp__del { font-size: 24rpx; color: #E5484D; }
.sp__mask { position: fixed; left: 0; top: 0; right: 0; bottom: 0; background: rgba(20, 12, 32, 0.45); display: flex; align-items: flex-end; z-index: 99; }
.sp__sheet { width: 100%; background: #fff; border-radius: 28rpx 28rpx 0 0; padding: 32rpx 28rpx 48rpx; }
.sp__sheet-title { display: block; font-size: 32rpx; font-weight: 700; margin-bottom: 24rpx; color: var(--lfd-primary, #311549); }
.sp__fld { background: #F5F3F8; border-radius: 16rpx; padding: 20rpx 24rpx; font-size: 28rpx; margin-bottom: 18rpx; width: 100%; }
.sp__fld--area { height: 160rpx; }
.sp__row { display: flex; gap: 18rpx; margin-bottom: 18rpx; }
.sp__pick { flex: 1; background: #F5F3F8; border-radius: 16rpx; padding: 20rpx 24rpx; font-size: 28rpx; color: var(--lfd-text, #1F1B2E); }
.sp__switch { display: flex; align-items: center; justify-content: space-between; padding: 6rpx 4rpx 22rpx; font-size: 28rpx; }
.sp__sheet-btns { display: flex; gap: 20rpx; }
.sp__btn { flex: 1; }
</style>
