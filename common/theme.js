import store from './store.js'

/**
 * 主题定义：每套主题包含主色 / 强调色 / 背景 / 卡片 / 文本
 * 在页面根节点绑定 :style="themeVars" 即可全局生效
 */
export const THEMES = [
  {
    id: 'purple', name: '紫韵（默认）',
    primary: '#311549', accent: '#DEF549',
    bg: '#F5F3F8', card: '#FFFFFF', text: '#1F1B2E', muted: '#8A8398'
  },
  {
    id: 'blue', name: '海蓝',
    primary: '#123B6E', accent: '#4FC3F7',
    bg: '#EEF4FB', card: '#FFFFFF', text: '#132A43', muted: '#7C8DA0'
  },
  {
    id: 'green', name: '森绿',
    primary: '#14432A', accent: '#A5E887',
    bg: '#EFF6EF', card: '#FFFFFF', text: '#17321F', muted: '#7E9483'
  },
  {
    id: 'sunset', name: '暖橙',
    primary: '#5A2410', accent: '#FFB26B',
    bg: '#FBF3EC', card: '#FFFFFF', text: '#3A1B0C', muted: '#A08170'
  },
  {
    id: 'dark', name: '暗夜',
    primary: '#1B1E27', accent: '#DEF549',
    bg: '#0F1116', card: '#1B1E27', text: '#EDEEF2', muted: '#8B8F9C'
  }
]

export function getTheme(id) {
  return THEMES.find(t => t.id === id) || THEMES[0]
}

/** 把主题色转成可绑定到 style 的 CSS 变量对象 */
export function themeVars(id) {
  const t = getTheme(id)
  return {
    '--lfd-primary': t.primary,
    '--lfd-accent': t.accent,
    '--lfd-bg': t.bg,
    '--lfd-card': t.card,
    '--lfd-text': t.text,
    '--lfd-muted': t.muted
  }
}

export function applyTheme(id) {
  const t = getTheme(id)
  store.settings.theme = t.id
  // eslint-disable-next-line no-undef
  // H5 / App-vue 环境下同步到 document（uni-app 页面内使用主题变量绑定即可）
  // #ifdef H5
  if (typeof document !== 'undefined') {
    const root = document.documentElement
    root.style.setProperty('--lfd-primary', t.primary)
    root.style.setProperty('--lfd-accent', t.accent)
    root.style.setProperty('--lfd-bg', t.bg)
    root.style.setProperty('--lfd-card', t.card)
    root.style.setProperty('--lfd-text', t.text)
    root.style.setProperty('--lfd-muted', t.muted)
  }
  // #endif
  return t
}

export function initTheme() {
  applyTheme(store.settings.theme || 'purple')
}

export default { THEMES, getTheme, themeVars, applyTheme, initTheme }
