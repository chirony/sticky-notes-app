import store from './store.js'
import { uid, persistAll } from './storage.js'

/**
 * 计划提醒
 * - App 端：使用 5+ (plus) 本地通知，可在后台/锁屏收到
 * - H5 端：降级为页面内提示 + 浏览器通知（若用户授权）
 */

function buildBody(item) {
  const t = new Date(item.time).toLocaleString()
  return `${item.title}（${t}${item.desc ? ' · ' + item.desc : ''}）`
}

/** 触发一次提醒（前台可见） */
export function fireReminder(item) {
  const body = buildBody(item)
  // #ifdef H5
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try { new Notification('凌菲达智能便签 · 日程提醒', { body }) } catch (e) { /* ignore */ }
  }
  // #endif
  uni.showModal({
    title: '日程提醒',
    content: body,
    showCancel: false,
    confirmText: '知道了'
  })
}

/** 注册 App 端本地推送（需在 App 端 onLaunch 后调用） */
export function schedulePush(item) {
  // #ifdef APP-PLUS
  try {
    const late = new Date(item.time).getTime() - Date.now()
    if (late <= 0) return
    plus.push.createMessage(buildBody(item), JSON.stringify({ id: item.id, type: 'schedule' }), {
      title: '凌菲达智能便签',
      cover: false,
      delay: Math.min(late, 2147483647)
    })
  } catch (e) {
    console.warn('创建本地推送失败', e)
  }
  // #endif
}

/** 前台定时轮询检查到点未提醒的日程（简易兜底） */
let timer = null
const fired = new Set()

export function startWatcher() {
  stopWatcher()
  timer = setInterval(() => {
    if (!store.settings.notify.enabled) return
    const now = Date.now()
    store.schedules.forEach(item => {
      if (item.done || fired.has(item.id)) return
      const ts = new Date(item.time).getTime()
      const lead = (store.settings.notify.advanceMin || 0) * 60000
      if (ts <= now && ts > now - 60000) {
        fired.add(item.id)
        fireReminder(item)
      } else if (lead > 0 && ts - now <= lead && ts > now) {
        fired.add(item.id + '_lead')
        uni.showToast({ title: `即将开始：${item.title}`, icon: 'none', duration: 3000 })
      }
    })
  }, 20000)
}

export function stopWatcher() {
  if (timer) clearInterval(timer)
  timer = null
}

/** 创建一条日程 */
export function createSchedule(payload) {
  const item = {
    id: uid('sch'),
    title: payload.title || '未命名日程',
    time: payload.time,               // ISO 字符串
    desc: payload.desc || '',
    remind: payload.remind !== false,
    done: false,
    createdAt: Date.now()
  }
  store.schedules.push(item)
  schedulePush(item)
  persistAll(store.snapshot())
  return item
}

export default { fireReminder, schedulePush, startWatcher, stopWatcher, createSchedule }
