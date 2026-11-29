/**
 * 本地持久化：uni.storage 封装
 * key 统一加 lfd_ 前缀，避免与其他应用冲突
 */
const KEY = 'lfd_data_v1'

export function loadAll() {
  try {
    const raw = uni.getStorageSync(KEY)
    if (!raw) return null
    return typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch (e) {
    console.warn('读取本地数据失败', e)
    return null
  }
}

export function persistAll(data) {
  try {
    uni.setStorageSync(KEY, JSON.stringify(data))
    return true
  } catch (e) {
    console.warn('写入本地数据失败', e)
    return false
  }
}

export function clearAll() {
  try {
    uni.removeStorageSync(KEY)
    uni.removeStorageSync('lfd_token')
    return true
  } catch (e) {
    return false
  }
}

/** 生成唯一 id */
export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

export default { loadAll, persistAll, clearAll, uid }
