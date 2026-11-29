/**
 * 格式化工具
 */
export function pad(n) {
  return n < 10 ? '0' + n : '' + n
}

export function fmtDate(d, sep = '-') {
  const dt = d instanceof Date ? d : new Date(d)
  return `${dt.getFullYear()}${sep}${pad(dt.getMonth() + 1)}${sep}${pad(dt.getDate())}`
}

export function fmtTime(d) {
  const dt = d instanceof Date ? d : new Date(d)
  return `${pad(dt.getHours())}:${pad(dt.getMinutes())}`
}

export function fmtDateTime(d) {
  return `${fmtDate(d)} ${fmtTime(d)}`
}

/** 与当前时间的差值描述，用于倒计时短播报 */
export function countdownText(targetTs, now = Date.now()) {
  let diff = targetTs - now
  const past = diff < 0
  diff = Math.abs(diff)
  const day = Math.floor(diff / 86400000)
  const hour = Math.floor((diff % 86400000) / 3600000)
  const min = Math.floor((diff % 3600000) / 60000)
  const sec = Math.floor((diff % 60000) / 1000)
  let text = ''
  if (day > 0) text = `${day}天${hour}小时`
  else if (hour > 0) text = `${hour}小时${min}分`
  else if (min > 0) text = `${min}分${sec}秒`
  else text = `${sec}秒`
  return { past, text, day, hour, min, sec }
}

/** 字符串按字符数统计（中文算 1） */
export function charCount(str) {
  if (!str) return 0
  return String(str).replace(/\s/g, '').length
}

export default { pad, fmtDate, fmtTime, fmtDateTime, countdownText, charCount }
