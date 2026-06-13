<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useSettingsStore } from '../../stores/settings'
import { getSchedules, generateAutoSchedule } from '../../mock/volunteers'
import type { Schedule, ScheduleShift } from '../../types/volunteer'
import { getStatusColor, getStatusText } from '../../utils/format'
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Clock,
  Users
} from 'lucide-vue-next'
import dayjs from 'dayjs'

const settingsStore = useSettingsStore()

const currentDate = ref(dayjs())
const schedules = ref<Schedule[]>([])
const loading = ref(false)
const generating = ref(false)

const weekDays = ['日', '一', '二', '三', '四', '五', '六']

const currentMonth = computed(() => currentDate.value.format('YYYY年MM月'))

const calendarDays = computed(() => {
  const startOfMonth = currentDate.value.startOf('month')
  const endOfMonth = currentDate.value.endOf('month')
  const startDay = startOfMonth.day()
  const daysInMonth = endOfMonth.date()

  const days = []

  for (let i = 0; i < startDay; i++) {
    days.push({
      date: startOfMonth.subtract(startDay - i, 'day'),
      isCurrentMonth: false
    })
  }

  for (let i = 1; i <= daysInMonth; i++) {
    days.push({
      date: currentDate.value.date(i),
      isCurrentMonth: true
    })
  }

  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    days.push({
      date: endOfMonth.add(i, 'day'),
      isCurrentMonth: false
    })
  }

  return days
})

function getSchedulesForDate(dateStr: string) {
  return schedules.value.filter(s => s.date === dateStr)
}

function prevMonth() {
  currentDate.value = currentDate.value.subtract(1, 'month')
  loadSchedules()
}

function nextMonth() {
  currentDate.value = currentDate.value.add(1, 'month')
  loadSchedules()
}

function goToToday() {
  currentDate.value = dayjs()
  loadSchedules()
}

async function loadSchedules() {
  loading.value = true
  try {
    const startDate = currentDate.value.startOf('month').format('YYYY-MM-DD')
    const endDate = currentDate.value.endOf('month').format('YYYY-MM-DD')

    const result = await getSchedules({
      startDate,
      endDate,
      stationId: settingsStore.currentStationId
    })
    schedules.value = result
  } finally {
    loading.value = false
  }
}

async function handleAutoSchedule() {
  if (!confirm('确定要自动生成排班吗？将根据各站动物数量和区域自动分配志愿者。')) return

  generating.value = true
  try {
    const startDate = currentDate.value.startOf('month').format('YYYY-MM-DD')
    const endDate = currentDate.value.endOf('month').format('YYYY-MM-DD')

    const result = await generateAutoSchedule(
      settingsStore.currentStationId === 'all' ? 'st-001' : settingsStore.currentStationId,
      startDate,
      endDate
    )
    schedules.value = [...schedules.value, ...result]
    alert('排班生成成功！')
  } finally {
    generating.value = false
  }
}

function getShiftColor(shift: ScheduleShift) {
  const colors = {
    morning: 'bg-blue-100 text-blue-700 border-blue-200',
    afternoon: 'bg-green-100 text-green-700 border-green-200',
    evening: 'bg-purple-100 text-purple-700 border-purple-200'
  }
  return colors[shift]
}

function isToday(date: dayjs.Dayjs) {
  return date.format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD')
}

onMounted(() => {
  loadSchedules()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">排班管理</h1>
        <p class="text-gray-500 mt-1">管理志愿者排班，支持自动生成</p>
      </div>
      <div class="flex items-center gap-3">
        <button
          @click="handleAutoSchedule"
          :disabled="generating"
          class="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-sm disabled:opacity-50"
        >
          <Sparkles :class="['w-5 h-5', generating ? 'animate-spin' : '']" />
          自动排班
        </button>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <div class="p-4 border-b border-gray-100 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            @click="prevMonth"
            class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft class="w-5 h-5 text-gray-600" />
          </button>
          <h2 class="text-lg font-semibold text-gray-800 min-w-36 text-center">
            {{ currentMonth }}
          </h2>
          <button
            @click="nextMonth"
            class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight class="w-5 h-5 text-gray-600" />
          </button>
          <button
            @click="goToToday"
            class="ml-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600"
          >
            今天
          </button>
        </div>

        <div class="flex items-center gap-4 text-sm">
          <div class="flex items-center gap-1.5">
            <span class="w-3 h-3 rounded-full bg-blue-400"></span>
            <span class="text-gray-600">早班</span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="w-3 h-3 rounded-full bg-green-400"></span>
            <span class="text-gray-600">午班</span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="w-3 h-3 rounded-full bg-purple-400"></span>
            <span class="text-gray-600">晚班</span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-7 border-b border-gray-100">
        <div
          v-for="day in weekDays"
          :key="day"
          class="py-3 text-center text-sm font-medium text-gray-500"
        >
          {{ day }}
        </div>
      </div>

      <div class="grid grid-cols-7">
        <div
          v-for="(day, idx) in calendarDays"
          :key="idx"
          :class="[
            'min-h-32 border-b border-r border-gray-50 p-2',
            !day.isCurrentMonth ? 'bg-gray-50/50' : '',
            isToday(day.date) ? 'bg-orange-50/30' : ''
          ]"
        >
          <div class="flex items-center justify-between mb-2">
            <span
              :class="[
                'text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full',
                !day.isCurrentMonth ? 'text-gray-300' : 'text-gray-700',
                isToday(day.date) ? 'bg-orange-500 text-white' : ''
              ]"
            >
              {{ day.date.date() }}
            </span>
            <span
              v-if="getSchedulesForDate(day.date.format('YYYY-MM-DD')).length > 0"
              class="text-xs text-gray-400"
            >
              {{ getSchedulesForDate(day.date.format('YYYY-MM-DD')).length }}人
            </span>
          </div>

          <div class="space-y-1">
            <div
              v-for="schedule in getSchedulesForDate(day.date.format('YYYY-MM-DD')).slice(0, 3)"
              :key="schedule.id"
              :class="[
                'text-xs px-1.5 py-0.5 rounded border truncate cursor-pointer hover:opacity-80',
                getShiftColor(schedule.shift)
              ]"
              :title="`${schedule.volunteerName} - ${getStatusText(schedule.shift)}`"
            >
              {{ schedule.volunteerName }}
            </div>
            <div
              v-if="getSchedulesForDate(day.date.format('YYYY-MM-DD')).length > 3"
              class="text-xs text-gray-400 text-center"
            >
              +{{ getSchedulesForDate(day.date.format('YYYY-MM-DD')).length - 3 }} 更多
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl p-5 shadow-sm">
      <h3 class="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Users class="w-5 h-5 text-orange-500" />
        今日排班
      </h3>

      <div v-if="loading" class="text-center py-8 text-gray-500">
        加载中...
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 rounded-full bg-blue-500"></div>
            <span class="text-sm font-medium text-gray-700">早班</span>
          </div>
          <div class="space-y-2">
            <div
              v-for="schedule in getSchedulesForDate(dayjs().format('YYYY-MM-DD')).filter(s => s.shift === 'morning')"
              :key="schedule.id"
              class="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
            >
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center text-blue-700 text-xs font-medium">
                  {{ schedule.volunteerName.charAt(0) }}
                </div>
                <span class="text-sm text-gray-700">{{ schedule.volunteerName }}</span>
              </div>
              <span :class="['text-xs px-2 py-0.5 rounded-full', getStatusColor(schedule.status)]">
                {{ getStatusText(schedule.status) }}
              </span>
            </div>
          </div>
        </div>

        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 rounded-full bg-green-500"></div>
            <span class="text-sm font-medium text-gray-700">午班</span>
          </div>
          <div class="space-y-2">
            <div
              v-for="schedule in getSchedulesForDate(dayjs().format('YYYY-MM-DD')).filter(s => s.shift === 'afternoon')"
              :key="schedule.id"
              class="flex items-center justify-between p-3 bg-green-50 rounded-lg"
            >
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 bg-green-200 rounded-full flex items-center justify-center text-green-700 text-xs font-medium">
                  {{ schedule.volunteerName.charAt(0) }}
                </div>
                <span class="text-sm text-gray-700">{{ schedule.volunteerName }}</span>
              </div>
              <span :class="['text-xs px-2 py-0.5 rounded-full', getStatusColor(schedule.status)]">
                {{ getStatusText(schedule.status) }}
              </span>
            </div>
          </div>
        </div>

        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 rounded-full bg-purple-500"></div>
            <span class="text-sm font-medium text-gray-700">晚班</span>
          </div>
          <div class="space-y-2">
            <div
              v-for="schedule in getSchedulesForDate(dayjs().format('YYYY-MM-DD')).filter(s => s.shift === 'evening')"
              :key="schedule.id"
              class="flex items-center justify-between p-3 bg-purple-50 rounded-lg"
            >
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center text-purple-700 text-xs font-medium">
                  {{ schedule.volunteerName.charAt(0) }}
                </div>
                <span class="text-sm text-gray-700">{{ schedule.volunteerName }}</span>
              </div>
              <span :class="['text-xs px-2 py-0.5 rounded-full', getStatusColor(schedule.status)]">
                {{ getStatusText(schedule.status) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
