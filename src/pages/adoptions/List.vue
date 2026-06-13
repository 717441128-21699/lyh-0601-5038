<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { useSettingsStore } from '../../stores/settings'
import { getAdoptionApplications } from '../../mock/adoptions'
import type { AdoptionApplication } from '../../types/adoption'
import { getStatusColor, getStatusText, formatDateTime } from '../../utils/format'
import {
  HeartHandshake,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  MapPin
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const settingsStore = useSettingsStore()

const applications = ref<AdoptionApplication[]>([])
const total = ref(0)
const loading = ref(false)

const page = ref(1)
const pageSize = ref(10)
const statusFilter = ref('all')
const keyword = ref('')

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待审批' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已拒绝' },
  { value: 'completed', label: '已完成' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

async function loadData() {
  loading.value = true
  try {
    const result = await getAdoptionApplications({
      page: page.value,
      pageSize: pageSize.value,
      status: statusFilter.value,
      stationId: settingsStore.currentStationId
    })
    applications.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  loadData()
}

function goToApply() {
  router.push('/adoptions/apply')
}

function canApply() {
  return authStore.hasPermission(['adopter', 'station_master', 'headquarters'])
}

function canApprove() {
  return authStore.hasPermission(['station_master', 'headquarters'])
}

function goToApproval() {
  router.push('/adoptions/approval')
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
        <h1 class="text-2xl font-bold text-gray-800">领养申请</h1>
        <p class="text-gray-500 mt-1">管理所有领养申请记录</p>
      </div>
      <div class="flex items-center gap-3">
        <button
          v-if="canApprove()"
          @click="goToApproval"
          class="px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          审批管理
        </button>
        <button
          v-if="canApply()"
          @click="goToApply"
          class="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-sm"
        >
          <Plus class="w-5 h-5" />
          提交申请
        </button>
      </div>
    </div>

    <div class="bg-white rounded-xl p-4 shadow-sm">
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex-1 min-w-64">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              v-model="keyword"
              type="text"
              placeholder="搜索申请人、动物名称..."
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

    <div v-if="loading" class="space-y-3">
      <div v-for="i in 5" :key="i" class="bg-white rounded-xl p-4 shadow-sm animate-pulse">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-gray-100 rounded-full"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-gray-100 rounded w-1/4"></div>
            <div class="h-3 bg-gray-100 rounded w-1/3"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="applications.length === 0" class="text-center py-16 bg-white rounded-xl">
      <HeartHandshake class="w-16 h-16 mx-auto text-gray-300 mb-4" />
      <p class="text-gray-500">暂无领养申请记录</p>
    </div>

    <div v-else class="bg-white rounded-xl shadow-sm overflow-hidden">
      <table class="w-full">
        <thead class="bg-gray-50">
          <tr>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">申请人</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">动物名称</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">救助站</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">匹配度</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">状态</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">申请时间</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">候补</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="app in applications"
            :key="app.id"
            class="border-b border-gray-50 hover:bg-gray-50 transition-colors"
          >
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <User class="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <div class="font-medium text-gray-800">{{ app.applicantName }}</div>
                  <div class="text-xs text-gray-500">{{ app.applicantPhone }}</div>
                </div>
              </div>
            </td>
            <td class="py-4 px-4">
              <span class="font-medium text-gray-800">{{ app.animalName }}</span>
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-1 text-sm text-gray-600">
                <MapPin class="w-4 h-4 text-gray-400" />
                {{ app.stationName }}
              </div>
            </td>
            <td class="py-4 px-4 text-center">
              <div class="inline-flex items-center gap-2">
                <div class="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full"
                    :style="{ width: app.matchScore + '%' }"
                  ></div>
                </div>
                <span class="text-sm font-medium text-gray-700">{{ app.matchScore }}%</span>
              </div>
            </td>
            <td class="py-4 px-4 text-center">
              <span :class="['px-2 py-1 text-xs font-medium rounded-full', getStatusColor(app.status)]">
                {{ getStatusText(app.status) }}
              </span>
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-1 text-sm text-gray-500">
                <Clock class="w-4 h-4 text-gray-400" />
                {{ formatDateTime(app.appliedAt) }}
              </div>
            </td>
            <td class="py-4 px-4 text-center">
              <span v-if="app.isStandby" class="text-xs bg-amber-50 text-amber-600 px-2 py-1 rounded-full">
                第{{ app.standbyOrder }}位
              </span>
              <span v-else class="text-xs text-gray-400">-</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="total > pageSize" class="flex items-center justify-between">
      <div class="text-sm text-gray-500">
        共 {{ total }} 条，第 {{ page }} / {{ totalPages }} 页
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
