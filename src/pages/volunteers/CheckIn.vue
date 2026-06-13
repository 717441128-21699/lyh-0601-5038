<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useSettingsStore } from '../../stores/settings'
import { getSchedules, checkIn, checkOut } from '../../mock/volunteers'
import type { Schedule } from '../../types/volunteer'
import { getStatusColor, getStatusText, formatDateTime, formatDate } from '../../utils/format'
import {
  QrCode,
  Clock,
  LogIn,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Calendar
} from 'lucide-vue-next'
import dayjs from 'dayjs'

const authStore = useAuthStore()
const settingsStore = useSettingsStore()

const today = ref(dayjs())
const todaySchedules = ref<Schedule[]>([])
const loading = ref(false)
const checkingIn = ref(false)
const checkingOut = ref(false)

const currentDate = ref(dayjs())
const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

const weekDates = computed(() => {
  const startOfWeek = currentDate.value.startOf('week')
  const dates = []
  for (let i = 0; i < 7; i++) {
    dates.push(startOfWeek.add(i, 'day'))
  }
  return dates
})

function isToday(date: dayjs.Dayjs) {
  return date.format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD')
}

function isSelected(date: dayjs.Dayjs) {
  return date.format('YYYY-MM-DD') === today.value.format('YYYY-MM-DD')
}

function selectDate(date: dayjs.Dayjs) {
  today.value = date
  loadTodaySchedules()
}

function prevWeek() {
  currentDate.value = currentDate.value.subtract(1, 'week')
}

function nextWeek() {
  currentDate.value = currentDate.value.add(1, 'week')
}

async function loadTodaySchedules() {
  loading.value = true
  try {
    const dateStr = today.value.format('YYYY-MM-DD')
    const result = await getSchedules({
      startDate: dateStr,
      endDate: dateStr,
      stationId: settingsStore.currentStationId
    })
    todaySchedules.value = result
  } finally {
    loading.value = false
  }
}

const mySchedule = computed(() => {
  if (authStore.userRole !== 'volunteer') return null
  return todaySchedules.value.find(s => s.volunteerName === authStore.user?.name)
})

async function handleCheckIn(scheduleId: string) {
  checkingIn.value = true
  try {
    const result = await checkIn(scheduleId)
    if (result) {
      alert('签到成功！')
      loadTodaySchedules()
    }
  } catch (e) {
    alert('签到失败，请重试')
  } finally {
    checkingIn.value = false
  }
}

async function handleCheckOut(scheduleId: string) {
  checkingOut.value = true
  try {
    const result = await checkOut(scheduleId)
    if (result) {
      alert(`签退成功！本次服务时长 ${result.hoursWorked} 小时`)
      loadTodaySchedules()
    }
  } catch (e) {
    alert('签退失败，请重试')
  } finally {
    checkingOut.value = false
  }
}

onMounted(() => {
  loadTodaySchedules()
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-800">签到记录</h1>
      <p class="text-gray-500 mt-1">扫码签到，记录志愿服务时长</p>
    </div>

    <div v-if="authStore.userRole === 'volunteer' && mySchedule" class="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
      <div class="flex items-start justify-between">
        <div>
          <h3 class="text-lg font-semibold">我的今日排班</h3>
          <p class="text-white/80 text-sm mt-1">{{ getStatusText(mySchedule.shift) }} · {{ mySchedule.tasks.join('、') }}</p>
        </div>
        <div class="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
          <QrCode class="w-8 h-8 text-white" />
        </div>
      </div>

      <div class="mt-6 flex items-center justify-between">
        <div>
          <div class="text-sm text-white/70">状态</div>
          <div class="font-semibold mt-1">
            {{ getStatusText(mySchedule.status) }}
          </div>
        </div>
        <div class="flex gap-3">
          <button
            v-if="mySchedule.status === 'scheduled'"
            @click="handleCheckIn(mySchedule.id)"
            :disabled="checkingIn"
            class="px-5 py-2.5 bg-white text-orange-600 rounded-xl font-medium hover:bg-white/90 transition-colors flex items-center gap-2"
          >
            <LogIn class="w-4 h-4" />
            签到
          </button>
          <button
            v-if="mySchedule.status === 'checked_in'"
            @click="handleCheckOut(mySchedule.id)"
            :disabled="checkingOut"
            class="px-5 py-2.5 bg-white/20 text-white rounded-xl font-medium hover:bg-white/30 transition-colors flex items-center gap-2"
          >
            <LogOut class="w-4 h-4" />
            签退
          </button>
          <div v-if="mySchedule.status === 'completed'" class="text-right">
            <div class="text-2xl font-bold">{{ mySchedule.hoursWorked }}h</div>
            <div class="text-xs text-white/70">服务时长</div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <div class="p-4 border-b border-gray-100">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <button
              @click="prevWeek"
              class="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft class="w-5 h-5 text-gray-600" />
            </button>
            <span class="font-medium text-gray-800">
              {{ weekDates[0].format('MM月DD日') }} - {{ weekDates[6].format('MM月DD日') }}
            </span>
            <button
              @click="nextWeek"
              class="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight class="w-5 h-5 text-gray-600" />
            </button>
          </div>
          <Calendar class="w-5 h-5 text-gray-400" />
        </div>
      </div>

      <div class="grid grid-cols-7">
        <div
          v-for="(date, idx) in weekDates"
          :key="idx"
          @click="selectDate(date)"
          :class="[
            'py-3 text-center cursor-pointer transition-colors border-b border-r border-gray-50',
            isSelected(date) ? 'bg-orange-50' : 'hover:bg-gray-50',
            idx === 6 ? 'border-r-0' : ''
          ]"
        >
          <div class="text-xs text-gray-500 mb-1">{{ weekDays[idx] }}</div>
          <div
            :class="[
              'w-9 h-9 mx-auto rounded-full flex items-center justify-center text-sm font-medium',
              isToday(date) ? 'bg-orange-500 text-white' : '',
              isSelected(date) && !isToday(date) ? 'bg-orange-100 text-orange-600' : 'text-gray-700'
            ]"
          >
            {{ date.date() }}
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm">
      <div class="p-4 border-b border-gray-50">
        <h3 class="font-semibold text-gray-800">
          {{ today.format('MM月DD日') }} 签到记录
        </h3>
        <p class="text-sm text-gray-500 mt-1">共 {{ todaySchedules.length }} 条排班</p>
      </div>

      <div v-if="loading" class="p-8 text-center text-gray-500">
        加载中...
      </div>

      <div v-else-if="todaySchedules.length === 0" class="p-12 text-center">
        <Clock class="w-12 h-12 mx-auto text-gray-300 mb-3" />
        <p class="text-gray-500">今日暂无排班</p>
      </div>

      <div v-else class="divide-y divide-gray-50">
        <div
          v-for="schedule in todaySchedules"
          :key="schedule.id"
          class="p-4 hover:bg-gray-50 transition-colors"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                {{ schedule.volunteerName.charAt(0) }}
              </div>
              <div>
                <div class="font-medium text-gray-800">{{ schedule.volunteerName }}</div>
                <div class="text-sm text-gray-500">
                  {{ getStatusText(schedule.shift) }} · {{ schedule.tasks.join('、') }}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-4">
              <div class="text-right text-sm">
                <div v-if="schedule.checkInTime" class="text-gray-600">
                  签到: {{ formatDateTime(schedule.checkInTime).split(' ')[1] }}
                </div>
                <div v-if="schedule.checkOutTime" class="text-gray-600">
                  签退: {{ formatDateTime(schedule.checkOutTime).split(' ')[1] }}
                </div>
                <div v-if="schedule.hoursWorked" class="text-orange-500 font-medium">
                  {{ schedule.hoursWorked }} 小时
                </div>
              </div>

              <span :class="['px-2 py-1 text-xs font-medium rounded-full', getStatusColor(schedule.status)]">
                {{ getStatusText(schedule.status) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
