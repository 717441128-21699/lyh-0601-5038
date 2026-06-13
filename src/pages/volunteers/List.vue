<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useSettingsStore } from '../../stores/settings'
import { getVolunteers } from '../../mock/volunteers'
import type { Volunteer } from '../../types/volunteer'
import { getStatusText, formatDate } from '../../utils/format'
import {
  Users,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Star
} from 'lucide-vue-next'

const settingsStore = useSettingsStore()

const volunteers = ref<Volunteer[]>([])
const total = ref(0)
const loading = ref(false)

const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const statusFilter = ref('all')

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'active', label: '活跃' },
  { value: 'inactive', label: '停用' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

async function loadData() {
  loading.value = true
  try {
    const result = await getVolunteers({
      page: page.value,
      pageSize: pageSize.value,
      stationId: settingsStore.currentStationId,
      status: statusFilter.value
    })
    volunteers.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  loadData()
}

function prevPage() {
  if (page.value > 1) {
    page.value--
    loadData()
  }
}

function nextPage() {
  if (page.value < totalPages.value) {
    page.value++
    loadData()
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">志愿者管理</h1>
        <p class="text-gray-500 mt-1">管理救助站志愿者信息</p>
      </div>
      <button
        class="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-sm"
      >
        <Plus class="w-5 h-5" />
        添加志愿者
      </button>
    </div>

    <div class="bg-white rounded-xl p-4 shadow-sm">
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex-1 min-w-64">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              v-model="keyword"
              type="text"
              placeholder="搜索志愿者姓名、电话..."
              class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
              @keyup.enter="handleSearch"
            />
          </div>
        </div>

        <select
          v-model="statusFilter"
          @change="loadData"
          class="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
        >
          <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="bg-white rounded-xl shadow-sm p-8">
      <div class="space-y-4">
        <div v-for="i in 5" :key="i" class="flex items-center gap-4 animate-pulse">
          <div class="w-12 h-12 bg-gray-100 rounded-full"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-gray-100 rounded w-1/4"></div>
            <div class="h-3 bg-gray-100 rounded w-1/3"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="volunteers.length === 0" class="text-center py-16 bg-white rounded-xl">
      <Users class="w-16 h-16 mx-auto text-gray-300 mb-4" />
      <p class="text-gray-500">暂无志愿者数据</p>
    </div>

    <div v-else class="bg-white rounded-xl shadow-sm overflow-hidden">
      <table class="w-full">
        <thead class="bg-gray-50">
          <tr>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">志愿者</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">技能专长</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">所属站点</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">累计服务</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">状态</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">加入时间</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="volunteer in volunteers"
            :key="volunteer.id"
            class="border-b border-gray-50 hover:bg-gray-50 transition-colors"
          >
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center text-white font-medium text-sm">
                  {{ volunteer.name.charAt(0) }}
                </div>
                <div>
                  <div class="font-medium text-gray-800">{{ volunteer.name }}</div>
                  <div class="text-xs text-gray-500">{{ volunteer.phone }}</div>
                </div>
              </div>
            </td>
            <td class="py-4 px-4">
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="skill in volunteer.skills.slice(0, 3)"
                  :key="skill"
                  class="px-2 py-0.5 text-xs bg-blue-50 text-blue-600 rounded-full"
                >
                  {{ skill }}
                </span>
              </div>
            </td>
            <td class="py-4 px-4 text-sm text-gray-600">{{ volunteer.stationName }}</td>
            <td class="py-4 px-4 text-center">
              <div class="flex items-center justify-center gap-1">
                <Clock class="w-4 h-4 text-orange-400" />
                <span class="font-medium text-gray-800">{{ volunteer.totalHours }} 小时</span>
              </div>
            </td>
            <td class="py-4 px-4 text-center">
              <span
                :class="[
                  'px-2 py-1 text-xs font-medium rounded-full',
                  volunteer.status === 'active'
                    ? 'bg-green-50 text-green-600'
                    : 'bg-gray-100 text-gray-500'
                ]"
              >
                {{ getStatusText(volunteer.status) }}
              </span>
            </td>
            <td class="py-4 px-4 text-sm text-gray-500">{{ formatDate(volunteer.joinedAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="total > pageSize" class="flex items-center justify-between">
      <div class="text-sm text-gray-500">
        共 {{ total }} 人，第 {{ page }} / {{ totalPages }} 页
      </div>
      <div class="flex items-center gap-1">
        <button
          @click="prevPage"
          :disabled="page <= 1"
          class="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft class="w-4 h-4 text-gray-600" />
        </button>
        <button
          v-for="p in Math.min(5, totalPages)"
          :key="p"
          @click="page = p; loadData()"
          :class="[
            'w-9 h-9 rounded-lg text-sm font-medium transition-colors',
            page === p
              ? 'bg-orange-500 text-white'
              : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
          ]"
        >
          {{ p }}
        </button>
        <button
          @click="nextPage"
          :disabled="page >= totalPages"
          class="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight class="w-4 h-4 text-gray-600" />
        </button>
      </div>
    </div>
  </div>
</template>
