import { solar2lunar } from './lunar.js'

/* 公历固定节日 */
const SOLAR_FESTIVAL = {
  '1-1': '元旦',
  '2-14': '情人节',
  '3-8': '妇女节',
  '3-12': '植树节',
  '4-1': '愚人节',
  '5-1': '劳动节',
  '5-4': '青年节',
  '6-1': '儿童节',
  '7-1': '建党节',
  '8-1': '建军节',
  '9-10': '教师节',
  '10-1': '国庆节',
  '12-24': '平安夜',
  '12-25': '圣诞节'
}

/* 农历固定节日（key: 月-日，闰月不重复计） */
const LUNAR_FESTIVAL = {
  '1-1': '春节',
  '1-15': '元宵节',
  '2-2': '龙抬头',
  '5-5': '端午节',
  '7-7': '七夕节',
  '7-15': '中元节',
  '8-15': '中秋节',
  '9-9': '重阳节',
  '12-8': '腊八节',
  '12-23': '小年'
}

/**
 * 计算某公历日期对应的全部节日（含农历节日、节气节日、除夕）
 * @returns {Array<string>} 节日名数组
 */
export function getFestivals(y, m, d) {
  const list = []
  const solarKey = `${m}-${d}`
  if (SOLAR_FESTIVAL[solarKey]) list.push(SOLAR_FESTIVAL[solarKey])

  const lunar = solar2lunar(y, m, d)
  if (lunar) {
    const lk = `${lunar.lMonth}-${lunar.lDay}`
    if (!lunar.isLeap && LUNAR_FESTIVAL[lk]) list.push(LUNAR_FESTIVAL[lk])
    // 除夕：农历十二月最后一天（次日为正月初一）
    if (lunar.lMonth === 12 && !lunar.isLeap) {
      const next = new Date(y, m - 1, d + 1)
      const nl = solar2lunar(next.getFullYear(), next.getMonth() + 1, next.getDate())
      if (nl && nl.lMonth === 1 && nl.lDay === 1) list.push('除夕')
    }
    // 节气即节日
    if (lunar.term === '清明') list.push('清明节')
    if (lunar.term) list.push(lunar.term)
  }
  return [...new Set(list)]
}

/** 只取“节庆日”（用于日历红点标记） */
export function getHolidayNames(y, m, d) {
  return getFestivals(y, m, d).filter(n => !n.endsWith('节') || ['春节', '元宵节', '清明节', '端午节', '中秋节', '重阳节', '腊八节', '小年'].includes(n))
}

/** 判断是否为节庆日（含节气） */
export function isHoliday(y, m, d) {
  return getFestivals(y, m, d).length > 0
}

export default { getFestivals, getHolidayNames, isHoliday }
