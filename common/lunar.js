/**
 * 农历 / 节气算法（离线，覆盖 1900-2100）
 * 数据表为标准农历压缩表，节气采用经典分钟偏移算法
 */

/* 农历数据表（1900-2100，共 201 项） */
const lunarInfo = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
  0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0,
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
  0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0,
  0x0a2e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
  0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
  0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
  0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252,
  0x0d520
]

const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
const ANIMALS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪']
const MONTH_CN = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊']
const DAY_CN = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十']

const sTermInfo = [0, 21208, 42467, 63836, 85337, 107014, 128867, 150921, 173149, 195551, 218072, 240693,
  263343, 285989, 308563, 331033, 353350, 375494, 397447, 419210, 440795, 462224, 483532, 504758]

export const SOLAR_TERMS = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
  '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至']

/* ---------- 基础推算 ---------- */
function lYearDays(y) {
  let sum = 348
  for (let i = 0x8000; i > 0x8; i >>= 1) sum += (lunarInfo[y - 1900] & i) ? 1 : 0
  return sum + leapDays(y)
}

function leapMonth(y) {
  return lunarInfo[y - 1900] & 0xf
}

function leapDays(y) {
  if (leapMonth(y)) return (lunarInfo[y - 1900] & 0x10000) ? 30 : 29
  return 0
}

function monthDays(y, m) {
  return (lunarInfo[y - 1900] & (0x10000 >> m)) ? 30 : 29
}

/** 第 n 个节气所在公历日（n: 0-23，0=小寒） */
export function getTermDay(y, n) {
  const offDate = new Date((31556925974.7 * (y - 1900) + sTermInfo[n] * 60000) + Date.UTC(1900, 0, 6, 2, 5))
  return offDate.getUTCDate()
}

/** 返回某公历日的节气名，无则空串 */
export function getTermName(y, m, d) {
  const first = getTermDay(y, (m - 1) * 2)
  const second = getTermDay(y, (m - 1) * 2 + 1)
  if (d === first) return SOLAR_TERMS[(m - 1) * 2]
  if (d === second) return SOLAR_TERMS[(m - 1) * 2 + 1]
  return ''
}

/* ---------- 公历 -> 农历 ---------- */
export function solar2lunar(y, m, d) {
  if (y < 1900 || y > 2100) return null
  const objDate = new Date(y, m - 1, d)
  let offset = Math.floor((objDate - new Date(1900, 0, 31)) / 86400000)
  let i, temp = 0
  for (i = 1900; i < 2101 && offset > 0; i++) {
    temp = lYearDays(i)
    offset -= temp
  }
  if (offset < 0) {
    offset += temp
    i--
  }
  const lYear = i
  const leap = leapMonth(lYear)
  let isLeap = false
  let j
  for (j = 1; j < 13 && offset > 0; j++) {
    if (leap > 0 && j === (leap + 1) && !isLeap) {
      --j
      isLeap = true
      temp = leapDays(lYear)
    } else {
      temp = monthDays(lYear, j)
    }
    if (isLeap && j === (leap + 1)) isLeap = false
    offset -= temp
  }
  if (offset === 0 && leap > 0 && j === leap + 1) {
    if (isLeap) isLeap = false
    else {
      isLeap = true
      --j
    }
  }
  if (offset < 0) {
    offset += temp
    --j
  }
  const lMonth = j
  const lDay = offset + 1

  const gzYear = GAN[(lYear - 4) % 10] + ZHI[(lYear - 4) % 12]
  const animal = ANIMALS[(lYear - 4) % 12]

  return {
    lYear,
    lMonth,
    lDay,
    isLeap,
    IMonthCn: (isLeap ? '闰' : '') + MONTH_CN[lMonth - 1] + '月',
    IDayCn: DAY_CN[lDay - 1],
    gzYear,
    animal,
    term: getTermName(y, m, d)
  }
}

/* ---------- 农历 -> 公历 ---------- */
export function lunar2solar(lYear, lMonth, lDay, isLeap = false) {
  if (lYear < 1900 || lYear > 2100) return null
  const leap = leapMonth(lYear)
  let offset = 0
  for (let i = 1900; i < lYear; i++) offset += lYearDays(i)
  for (let m = 1; m < lMonth; m++) offset += monthDays(lYear, m)
  if (leap > 0 && lMonth > leap) offset += leapDays(lYear)
  offset += lDay - 1
  if (isLeap && leap === lMonth) offset += monthDays(lYear, lMonth)
  const base = new Date(1900, 0, 31)
  base.setDate(base.getDate() + offset)
  return { year: base.getFullYear(), month: base.getMonth() + 1, day: base.getDate() }
}

export default { solar2lunar, lunar2solar, getTermDay, getTermName, SOLAR_TERMS }
