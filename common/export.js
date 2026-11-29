import store from './store.js'
import { fmtDateTime } from './format.js'

/**
 * 数据导出：支持 JSON / CSV / TXT
 * - App 端：写入手机存储 _downloads 目录
 * - H5 端：使用 Blob 触发浏览器下载
 * - 通用：返回文本内容，便于“复制”或“邮件发送”
 */

export function buildPayload() {
  const notes = store.notes.map(n => ({
    id: n.id, title: n.title, content: n.content, tag: n.tag,
    createdAt: fmtDateTime(n.createdAt), updatedAt: fmtDateTime(n.updatedAt)
  }))
  const schedules = store.schedules.map(s => ({
    id: s.id, title: s.title, time: s.time, desc: s.desc, done: s.done
  }))
  return {
    app: '凌菲达智能便签',
    version: '1.2',
    vendor: '广州凌菲达网络科技有限公司',
    exportedAt: fmtDateTime(new Date()),
    stats: {
      noteCount: notes.length,
      scheduleCount: schedules.length,
      noteChars: notes.reduce((a, b) => a + (b.content || '').length, 0)
    },
    notes,
    schedules
  }
}

export function toJSON() {
  return JSON.stringify(buildPayload(), null, 2)
}

export function toCSV() {
  const rows = [['类型', '标题', '内容/备注', '标签', '时间']]
  store.notes.forEach(n => rows.push(['便签', n.title, (n.content || '').replace(/[\r\n,]/g, ' '), n.tag || '', fmtDateTime(n.createdAt)]))
  store.schedules.forEach(s => rows.push(['日程', s.title, (s.desc || '').replace(/[\r\n,]/g, ' '), '', s.time]))
  return '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')
}

export function toTXT() {
  const p = buildPayload()
  let out = `凌菲达智能便签 数据导出\n导出时间：${p.exportedAt}\n共 ${p.stats.noteCount} 条便签 / ${p.stats.scheduleCount} 条日程\n\n`
  p.notes.forEach((n, i) => {
    out += `【便签 ${i + 1}】${n.title}\n${n.content}\n` + (n.tag ? `标签：${n.tag}\n` : '') + `创建：${n.createdAt}\n\n`
  })
  p.schedules.forEach((s, i) => {
    out += `【日程 ${i + 1}】${s.title}\n时间：${s.time}\n备注：${s.desc || '无'}\n状态：${s.done ? '已完成' : '未完成'}\n\n`
  })
  return out
}

/** 保存并下载（返回内容供邮件发送复用） */
export function exportData(format = 'json') {
  const content = format === 'csv' ? toCSV() : format === 'txt' ? toTXT() : toJSON()
  const ext = format === 'csv' ? 'csv' : format === 'txt' ? 'txt' : 'json'
  const filename = `lfd-sticky-${Date.now()}.${ext}`

  // #ifdef APP-PLUS
  try {
    const dir = '_downloads'
    plus.io.resolveLocalFileSystemURL('_downloads/', (entry) => {
      entry.getFile(filename, { create: true }, (fileEntry) => {
        fileEntry.createWriter((writer) => {
          writer.write(content)
          uni.showModal({ title: '导出成功', content: `已保存到手机存储：${dir}/${filename}`, showCancel: false })
        })
      })
    }, () => {
      // 降级：复制到剪贴板
      uni.setClipboardData({ data: content, success: () => uni.showToast({ title: '已复制到剪贴板', icon: 'none' }) })
    })
    return { filename, content }
  } catch (e) {
    /* fallthrough */
  }
  // #endif

  // #ifdef H5
  if (typeof document !== 'undefined') {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
    return { filename, content }
  }
  // #endif

  // 其它端降级
  uni.setClipboardData({ data: content, success: () => uni.showToast({ title: '已复制到剪贴板', icon: 'none' }) })
  return { filename, content }
}

export default { buildPayload, toJSON, toCSV, toTXT, exportData }
