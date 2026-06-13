<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { useSettingsStore } from '../../stores/settings'
import { getMedicalOrders } from '../../mock/medical'
import type { MedicalOrder, MedicalPriority, MedicalOrderStatus } from '../../types/medical'
import { getStatusColor, getStatusText, formatDateTime } from '../../utils/format'
import {
  Stethoscope,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Clock,
  User,
  Building2
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const settingsStore = useSettingsStore()

const orders = ref<MedicalOrder[]>([])
const total = ref(0)
const loading = ref(false)

const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const statusFilter = ref('all')
const priorityFilter = ref('all')
const typeFilter = ref('all')

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待处理' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'escalated', label: '已升级' }
]

const priorityOptions = [
  { value: 'all', label: '全部优先级' },
  { value: 'high', label: '紧急' },
  { value: 'medium', label: '中等' },
  { value: 'low', label: '一般' }
]

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'emergency', label: '急诊' },
  { value: 'routine', label: '常规' },
  { value: 'vaccination', label: '疫苗' },
  { value: 'surgery', label: '手术' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

async function loadData() {
  loading.value = true
  try {
    const result = await getMedicalOrders({
      page: page.value,
      pageSize: pageSize.value,
      status: statusFilter.value,
      priority: priorityFilter.value,
      type: typeFilter.value,
      stationId: settingsStore.currentStationId
    })
    orders.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  loadData()
}

function goToDetail(id: string) {
  router.push(`/medical/${id}`)
}

function goToCreate() {
  router.push('/medical/create')
}

function canCreate() {
  return authStore.hasPermission(['station_master', 'headquarters'])
}

function getPriorityColor(priority: MedicalPriority) {
  const colors = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    low: 'bg-green-100 text-green-700 border-green-200'
  }
  return colors[priority]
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
        <h1 class="text-2xl font-bold text-gray-800">医疗工单</h1>
        <p class="text-gray-500 mt-1">管理动物医疗工单和治疗记录</p>
      </div>
      <button
        v-if="canCreate()"
        @click="goToCreate"
        class="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-sm"
      >
        <Plus class="w-5 h-5" />
        创建工单
      </button>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-white rounded-xl p-4 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
            <Clock class="w-5 h-5 text-yellow-500" />
          </div>
          <div>
            <div class="text-xl font-bold text-gray-800">
              {{ orders.filter(o => o.status === 'pending').length }}
            </div>
            <div class="text-xs text-gray-500">待处理</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-4 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Stethoscope class="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <div class="text-xl font-bold text-gray-800">
              {{ orders.filter(o => o.status === 'in_progress').length }}
            </div>
            <div class="text-xs text-gray-500">进行中</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-4 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <User class="w-5 h-5 text-green-500" />
          </div>
          <div>
            <div class="text-xl font-bold text-gray-800">
              {{ orders.filter(o => o.status === 'completed').length }}
            </div>
            <div class="text-xs text-gray-500">已完成</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-4 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <AlertTriangle class="w-5 h-5 text-red-500" />
          </div>
          <div>
            <div class="text-xl font-bold text-gray-800">
              {{ orders.filter(o => o.status === 'escalated').length }}
            </div>
            <div class="text-xs text-gray-500">已升级</div>
          </div>
        </div>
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
              placeholder="搜索工单标题、动物名称..."
              class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
              @keyup.enter="handleSearch"
            />
          </div>
        </div>

        <div class="flex items-center gap-2">
          <select
            v-model="typeFilter"
            @change="loadData"
            class="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
          >
            <option v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>

          <select
            v-model="priorityFilter"
            @change="loadData"
            class="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
          >
            <option v-for="opt in priorityOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>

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

    <div v-else-if="orders.length === 0" class="text-center py-16 bg-white rounded-xl">
      <Stethoscope class="w-16 h-16 mx-auto text-gray-300 mb-4" />
      <p class="text-gray-500">暂无医疗工单</p>
    </div>

    <div v-else class="bg-white rounded-xl shadow-sm overflow-hidden">
      <table class="w-full">
        <thead class="bg-gray-50">
          <tr>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">工单信息</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">类型</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">优先级</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">所属站点</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">状态</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">创建时间</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="order in orders"
            :key="order.id"
            @click="goToDetail(order.id)"
            class="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <div :class="['w-10 h-10 rounded-lg flex items-center justify-center', order.type === 'emergency' ? 'bg-red-100' : 'bg-blue-100']">
                  <Stethoscope :class="['w-5 h-5', order.type === 'emergency' ? 'text-red-500' : 'text-blue-500']" />
                </div>
                <div>
                  <div class="font-medium text-gray-800">{{ order.title }}</div>
                  <div class="text-xs text-gray-500">{{ order.animalName }} · {{ order.createdBy }}</div>
                </div>
              </div>
            </td>
            <td class="py-4 px-4">
              <span class="text-sm text-gray-700">{{ getStatusText(order.type) }}</span>
            </td>
            <td class="py-4 px-4 text-center">
              <span :class="['px-2 py-1 text-xs font-medium rounded-full', getPriorityColor(order.priority)]">
                {{ getStatusText(order.priority) }}
              </span>
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-1 text-sm text-gray-600">
                <Building2 class="w-4 h-4 text-gray-400" />
                {{ order.stationName }}
              </div>
            </td>
            <td class="py-4 px-4 text-center">
              <span :class="['px-2 py-1 text-xs font-medium rounded-full', getStatusColor(order.status)]">
                {{ getStatusText(order.status) }}
              </span>
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-1 text-sm text-gray-500">
                <Clock class="w-4 h-4 text-gray-400" />
                {{ formatDateTime(order.createdAt) }}
              </div>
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
