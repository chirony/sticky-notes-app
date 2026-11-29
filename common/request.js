import store from './store.js'

/**
 * 统一网络请求封装（对接注册服务器 api.a-lfd.com）
 * - 自动带 token
 * - 统一错误提示
 * - 服务器地址取自 settings.server，便于测试环境切换
 */
export function baseURL() {
  return (store.settings.server || 'https://api.a-lfd.com').replace(/\/+$/, '')
}

export function request(options) {
  const { url, method = 'GET', data = {}, headers = {}, auth = true } = options
  const header = { 'Content-Type': 'application/json', ...headers }
  if (auth && store.user.token) {
    header.Authorization = `Bearer ${store.user.token}`
  }
  return new Promise((resolve, reject) => {
    uni.request({
      url: baseURL() + url,
      method,
      data,
      header,
      timeout: 15000,
      success(res) {
        const body = res.data || {}
        if (res.statusCode >= 200 && res.statusCode < 300 && body.code === 0) {
          resolve(body.data)
        } else {
          const msg = body.message || `请求失败(${res.statusCode})`
          reject(new Error(msg))
        }
      },
      fail(err) {
        reject(new Error(err.errMsg || '网络异常，请检查网络连接'))
      }
    })
  })
}

export const get = (url, data, opt = {}) => request({ url, method: 'GET', data, ...opt })
export const post = (url, data, opt = {}) => request({ url, method: 'POST', data, ...opt })

export default { request, get, post, baseURL }
