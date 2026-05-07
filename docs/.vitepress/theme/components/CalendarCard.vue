<template>
  <TkPageCard>
    <div class="card-widget" id="card-widget-calendar">
      <div class="item-headline">
        <i class="icon-calendar"></i>
      </div>
      <div class="item-content">
        <!-- 左侧：当前日期信息 -->
        <div id="calendar-area-left">
          <div id="calendar-week">
            <div>第{{ weekNumber }}周</div>
            <div>{{ weekDays[weekIndexToday] }}</div>
          </div>
          <div id="calendar-date">{{ todayDate }}</div>
          <div id="calendar-solar">
            {{ todayYear }}年{{ todayMonth }}月&nbsp;&nbsp;第{{ dayOfYear }}天
          </div>
          <div id="calendar-lunar">{{ lunarYear }}&nbsp;{{ lunarMonth }}&nbsp;{{ lunarDay }}</div>
        </div>

        <!-- 右侧：月历网格 -->
        <div id="calendar-area-right">
          <div id="calendar-main">
            <!-- 星期标题行：从周一开始，class 对应索引映射 -->
            <div class="calendar-r0">
              <div class="calendar-d1"><a>一</a></div>
              <div class="calendar-d2"><a>二</a></div>
              <div class="calendar-d3"><a>三</a></div>
              <div class="calendar-d4"><a>四</a></div>
              <div class="calendar-d5"><a>五</a></div>
              <div class="calendar-d6"><a>六</a></div>
              <div class="calendar-d0"><a>日</a></div>
            </div>

            <!-- 日历周循环 -->
            <div
              v-for="(week, weekIndex) in calendarWeeks"
              :key="weekIndex"
              :class="`calendar-r${weekIndex + 1}`"
            >
              <div v-for="(day, dayIndex) in week" :key="dayIndex" :class="getDayClass(dayIndex)">
                <a v-if="day.date" :class="{ now: day.isToday, 'other-month': day.isOtherMonth }">
                  {{ day.date }}
                </a>
                <a v-else></a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </TkPageCard>
</template>

<script setup lang="ts">
import { HolidayUtil, Lunar, Solar, SolarWeek } from 'lunar-typescript'
import { TkPageCard } from 'vitepress-theme-teek'
import { computed, onMounted, onUnmounted, ref } from 'vue'

// ---------- 常量 ----------
const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const WEEK_START = 1 // 周一为一周开始

// 辅助函数：根据索引获取对应的 CSS 类名（与标题行 class 对齐）
const getDayClass = (index: number) => {
  // index 0~5 对应周一至周六 -> class d1~d6；index 6 对应周日 -> class d0
  return `calendar-d${index === 6 ? 0 : index + 1}`
}

// ---------- 当前日期（原生 Date，用于计算网格） ----------
const today = ref(new Date())
// 对应的 Solar 对象（用于获取农历等）
const todaySolar = computed(() => Solar.fromDate(today.value))

// 左侧基础信息（基于 today）
const todayDate = computed(() => today.value.getDate())
const todayYear = computed(() => today.value.getFullYear())
const todayMonth = computed(() => today.value.getMonth() + 1)

/** 当前星期索引（0=周一） */
const weekIndexToday = computed(() => {
  const week = today.value.getDay() // 0=周日,1=周一,...,6=周六
  return week === 0 ? 6 : week - 1
})

/** 当前周数（以周一为一周起始） */
const weekNumber = computed(() => {
  return SolarWeek.fromDate(today.value, 1).getIndexInYear()
})

/** 当年第几天 */
const dayOfYear = computed(() => {
  const start = new Date(todayYear.value, 0, 0)
  const diff = today.value.getTime() - start.getTime()
  return Math.floor(diff / 86400000)
})

/** 农历信息（干支年、生肖、农历月、农历日） */
const lunarYear = computed(() => {
  const l = todaySolar.value.getLunar()
  return l.getYearInGanZhi() + l.getYearShengXiao() + '年'
})
const lunarMonth = computed(() => todaySolar.value.getLunar().getMonthInChinese() + '月')
const lunarDay = computed(() => todaySolar.value.getLunar().getDayInChinese())

// ---------- 日期详情类型定义 ----------
interface DayInfo {
  date: number
  text: string
  isFestival: boolean
  isToday: boolean
  isOtherMonth: boolean
  isHoliday: boolean
  isRest: boolean
  // 扩展字段（可选）
  solar?: Solar
  lunar?: Lunar
  lunarYear?: string
  lunarMonth?: string
  lunarDay?: string
}

/**
 * 构建单个日期的展示信息
 * @param date 原生 Date 对象
 * @param currentMonth 当前月份（0-11），用于判断是否属于当月
 */
function buildDayInfo(date: Date, currentMonth: number): DayInfo {
  const solar = Solar.fromDate(date)
  const lunar = solar.getLunar()
  const year = solar.getYear()
  const month = solar.getMonth()
  const day = solar.getDay()

  let text = lunar.getDayInChinese()

  // 阳历节日
  let festivals = solar.getFestivals()
  if (festivals.length) text = festivals[0]
  // 农历节日
  festivals = lunar.getFestivals()
  if (festivals.length) text = festivals[0]
  // 农历初一显示“X月”
  if (lunar.getDay() === 1) text = lunar.getMonthInChinese() + '月'
  // 节气
  const jq = lunar.getJieQi()
  if (jq) text = jq

  const isFestival = !!(solar.getFestivals().length || lunar.getFestivals().length || jq)
  const isToday = date.toDateString() === today.value.toDateString()
  const holiday = HolidayUtil.getHoliday(year, month, day)
  const isHoliday = !!holiday
  const isRest = isHoliday && !holiday!.isWork()

  return {
    date: day,
    text,
    isFestival,
    isToday,
    isOtherMonth: date.getMonth() !== currentMonth,
    isHoliday,
    isRest,
    // 可选扩展
    solar,
    lunar,
    lunarYear: lunar.getYearInGanZhi() + lunar.getYearShengXiao() + '年',
    lunarMonth: lunar.getMonthInChinese() + '月',
    lunarDay: lunar.getDayInChinese(),
  }
}

// ---------- 月历网格（6 行 × 7 列，使用原生 Date 操作） ----------
const calendarWeeks = computed(() => {
  const year = today.value.getFullYear()
  const month = today.value.getMonth() // 0-11

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)

  // 计算网格起始日期（周一为一周开始）
  let startDay = new Date(firstDayOfMonth)
  const firstDayWeek = firstDayOfMonth.getDay() // 0=周日
  let offset = firstDayWeek - WEEK_START
  if (offset < 0) offset += 7
  startDay.setDate(firstDayOfMonth.getDate() - offset)

  const weeks: DayInfo[][] = []
  let currentDate = new Date(startDay)

  // 生成最多 6 周
  for (let w = 0; w < 6; w++) {
    const week: DayInfo[] = []
    for (let d = 0; d < 7; d++) {
      week.push(buildDayInfo(currentDate, month))
      currentDate.setDate(currentDate.getDate() + 1)
    }
    weeks.push(week)

    // 如果当前日期已经超过当月最后一天且已生成至少 5 周，可提前结束
    if (currentDate > lastDayOfMonth && weeks.length >= 5) break
  }

  return weeks
})

// ---------- 自动刷新日期（跨天时更新） ----------
let intervalId: ReturnType<typeof setInterval> | null = null

function updateIfNeeded() {
  const now = new Date()
  if (now.toDateString() !== today.value.toDateString()) {
    today.value = now
  }
}

onMounted(() => {
  updateIfNeeded()
  intervalId = setInterval(updateIfNeeded, 60000) // 每分钟检查一次

  const handleVisibility = () => {
    if (!document.hidden) updateIfNeeded()
  }
  document.addEventListener('visibilitychange', handleVisibility)

  onUnmounted(() => {
    if (intervalId) clearInterval(intervalId)
    document.removeEventListener('visibilitychange', handleVisibility)
  })
})
</script>

<style scoped>
/* 样式保持与原代码一致（此处省略，实际使用原样式） */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Microsoft YaHei', sans-serif;
}

:root {
  --other-month-bg: #fa0000;
}

.card-widget {
  max-height: calc(100vh - 100px);
  position: relative;
}

#card-widget-calendar .item-headline {
  padding-bottom: 0;
  margin-left: 8px;
  font-size: 1em;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 10px;
}

#card-widget-calendar .item-headline i {
  font-size: 18px;
}

.item-content {
  display: flex;
}

#calendar-area-left,
#calendar-area-right {
  height: 100%;
  padding: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

#calendar-area-left {
  width: 45%;
}

#calendar-week {
  height: 1.2rem;
  font-size: 14px;
  letter-spacing: 1px;
  font-weight: 700;
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding-inline: 0.5rem;
  width: 100%;
}

#calendar-date {
  height: 3rem;
  line-height: 1.3;
  font-size: 36px;
  letter-spacing: 3px;
  color: var(--vp-c-brand-1);
  font-weight: 700;
  align-items: center;
  display: flex;
  position: absolute;
  top: calc(50% - 2.1rem);
}

#calendar-solar,
#calendar-lunar {
  height: 1rem;
  font-size: 11px;
  align-items: center;
  display: flex;
  position: absolute;
}

#calendar-solar {
  bottom: 2.1rem;
}

#calendar-lunar {
  bottom: 1rem;
}

#calendar-area-right {
  width: 55%;
}

#calendar-main {
  width: 100%;
}

.calendar-r0,
.calendar-r1,
.calendar-r2,
.calendar-r3,
.calendar-r4,
.calendar-r5,
.calendar-r6 {
  height: 1.2rem;
  display: flex;
}

.calendar-d0,
.calendar-d1,
.calendar-d2,
.calendar-d3,
.calendar-d4,
.calendar-d5,
.calendar-d6 {
  width: calc(100% / 7);
  display: flex;
  justify-content: center;
  align-items: center;
}

#calendar-main a {
  height: 1.2rem;
  width: 1.2rem;
  border-radius: 50%;
  font-size: 12px;
  line-height: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  text-decoration: none;
  color: var(--calendar-main-a-color);
  opacity: 0.8;
}

#calendar-main a.now {
  color: var(--calendar-main-a-color);
  font-weight: bold;
}

#calendar-main a.other-month {
  color: var(--other-month-color);
  opacity: 0.3;
}
</style>
