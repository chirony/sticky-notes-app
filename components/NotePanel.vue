<template>
  <view class="np">
    <!-- 统计条 -->
    <view class="np__stat">
      <text>共 {{ store.notes.length }} 条便签</text>
      <text class="np__dot">·</text>
      <text>合计 {{ totalChars }} 字</text>
    </view>

    <!-- 搜索 + 标签 -->
    <view class="np__search">
      <input v-model="keyword" class="np__input" placeholder="搜索便签标题或内容" confirm-type="search" />
    </view>
    <scroll-view scroll-x class="np__tags">
      <view v-for="t in allTags" :key="t" class="np__tag" :class="{ active: activeTag === t }" @click="activeTag = t">{{ t }}</view>
    </scroll-view>

    <!-- 列表 -->
    <view v-if="filtered.length === 0" class="np__empty">
      <text class="np__empty-ico">📝</text>
      <text class="np__empty-txt">还没有便签，点击右下角 + 记录一条</text>
    </view>
    <view v-for="n in filtered" :key="n.id" class="np__card lfd-card" @click="openEdit(n)">
      <view class="np__card-head">
        <text class="np__card-title">{{ n.title || '无标题' }}</text>
        <text v-if="n.tag" class="np__badge">{{ n.tag }}</text>
      </view>
      <text class="np__card-body">{{ n.content }}</text>
      <view class="np__card-foot">
        <text class="lfd-muted">{{ fmtDateTime(n.updatedAt || n.createdAt) }}</text>
        <text class="np__del" @click.stop="removeNote(n)">删除</text>
      </view>
    </view>

    <!-- 编辑器 -->
    <view v-if="showEditor" class="np__mask" @click="showEditor = false">
      <view class="np__sheet" @click.stop>
        <text class="np__sheet-title">{{ editing.id ? '编辑便签' : '新建便签' }}</text>
        <input v-model="editing.title" class="np__fld" placeholder="标题" />
        <textarea v-model="editing.content" class="np__fld np__fld--area" placeholder="记点什么…" maxlength="-1" />
        <view class="np__tag-row">
          <view v-for="t in presetTags" :key="t" class="np__tag" :class="{ active: editing.tag === t }" @click="editing.tag = editing.tag === t ? '' : t">{{ t }}</view>
        </view>
        <view class="np__sheet-btns">
          <view class="lfd-btn lfd-btn--ghost np__btn" @click="showEditor = false">取消</view>
          <view class="lfd-btn np__btn" @click="saveNote">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import store from '../common/store.js'
import { uid, persistAll } from '../common/storage.js'
import { fmtDateTime, charCount } from '../common/format.js'

const presetTags = ['工作', '生活', '灵感', '待办', '重要']
const keyword = ref('')
const activeTag = ref('全部')
const showEditor = ref(false)
const editing = ref({ id: '', title: '', content: '', tag: '' })

const allTags = computed(() => {
  const set = new Set(['全部', ...presetTags])
  store.notes.forEach(n => { if (n.tag) set.add(n.tag) })
  return [...set]
})

const totalChars = computed(() => store.notes.reduce((a, b) => a + charCount(b.content), 0))

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return store.notes
    .filter(n => activeTag.value === '全部' || n.tag === activeTag.value)
    .filter(n => !kw || (n.title || '').toLowerCase().includes(kw) || (n.content || '').toLowerCase().includes(kw))
    .sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt))
})

function openCreate() {
  editing.value = { id: '', title: '', content: '', tag: '' }
  showEditor.value = true
}
function openEdit(n) {
  editing.value = { id: n.id, title: n.title, content: n.content, tag: n.tag || '' }
  showEditor.value = true
}
function saveNote() {
  const e = editing.value
  if (!e.title && !e.content) {
    uni.showToast({ title: '内容不能为空', icon: 'none' })
    return
  }
  if (e.id) {
    const t = store.notes.find(n => n.id === e.id)
    if (t) {
      t.title = e.title; t.content = e.content; t.tag = e.tag; t.updatedAt = Date.now()
    }
  } else {
    store.notes.push({
      id: uid('note'), title: e.title, content: e.content, tag: e.tag || '',
      createdAt: Date.now(), updatedAt: Date.now()
    })
  }
  persistAll(store.snapshot())
  showEditor.value = false
  uni.showToast({ title: '已保存', icon: 'success' })
}
function removeNote(n) {
  uni.showModal({
    title: '删除便签', content: `确定删除「${n.title || '无标题'}」？`,
    success: (r) => {
      if (!r.confirm) return
      const i = store.notes.findIndex(x => x.id === n.id)
      if (i > -1) store.notes.splice(i, 1)
      persistAll(store.snapshot())
      uni.showToast({ title: '已删除', icon: 'none' })
    }
  })
}

defineExpose({ openCreate })
</script>

<style scoped>
.np { padding-bottom: 160rpx; }
.np__stat { display: flex; align-items: center; font-size: 24rpx; color: var(--lfd-muted, #8A8398); padding: 8rpx 4rpx 16rpx; }
.np__dot { margin: 0 10rpx; }
.np__search { margin-bottom: 16rpx; }
.np__input { height: 76rpx; background: #fff; border-radius: 38rpx; padding: 0 28rpx; font-size: 26rpx; }
.np__tags { white-space: nowrap; margin-bottom: 20rpx; }
.np__tag { display: inline-block; padding: 10rpx 26rpx; margin-right: 14rpx; border-radius: 30rpx; background: #fff; color: var(--lfd-muted, #8A8398); font-size: 24rpx; }
.np__tag.active { background: var(--lfd-primary, #311549); color: #fff; }
.np__card { padding: 26rpx; margin-bottom: 20rpx; }
.np__card-head { display: flex; align-items: center; justify-content: space-between; }
.np__card-title { font-size: 30rpx; font-weight: 600; color: var(--lfd-text, #1F1B2E); }
.np__badge { font-size: 20rpx; color: var(--lfd-primary, #311549); background: var(--lfd-accent, #DEF549); padding: 4rpx 14rpx; border-radius: 20rpx; }
.np__card-body { display: block; margin: 14rpx 0; font-size: 26rpx; color: #5B5568; line-height: 1.6; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; }
.np__card-foot { display: flex; align-items: center; justify-content: space-between; }
.np__del { font-size: 24rpx; color: #E5484D; }
.np__empty { display: flex; flex-direction: column; align-items: center; padding: 120rpx 0; }
.np__empty-ico { font-size: 80rpx; }
.np__empty-txt { margin-top: 20rpx; color: var(--lfd-muted, #8A8398); font-size: 26rpx; }
.np__mask { position: fixed; left: 0; top: 0; right: 0; bottom: 0; background: rgba(20, 12, 32, 0.45); display: flex; align-items: flex-end; z-index: 99; }
.np__sheet { width: 100%; background: #fff; border-radius: 28rpx 28rpx 0 0; padding: 32rpx 28rpx 48rpx; }
.np__sheet-title { display: block; font-size: 32rpx; font-weight: 700; margin-bottom: 24rpx; color: var(--lfd-primary, #311549); }
.np__fld { background: #F5F3F8; border-radius: 16rpx; padding: 20rpx 24rpx; font-size: 28rpx; margin-bottom: 18rpx; width: 100%; }
.np__fld--area { height: 240rpx; }
.np__tag-row { display: flex; flex-wrap: wrap; margin: 4rpx 0 20rpx; }
.np__tag-row .np__tag { background: #F5F3F8; margin-bottom: 12rpx; }
.np__tag-row .np__tag.active { background: var(--lfd-primary, #311549); color: #fff; }
.np__sheet-btns { display: flex; gap: 20rpx; }
.np__btn { flex: 1; }
</style>
