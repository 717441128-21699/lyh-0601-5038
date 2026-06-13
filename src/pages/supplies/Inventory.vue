<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useSettingsStore } from '../../stores/settings'
import { getSupplies } from '../../mock/supplies'
import type { Supply } from '../../types/supply'
import { getStatusText, formatDateTime } from '../../utils/format'
import {
  Package,
  Search,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  Building2
} from 'lucide-vue-next'

const settingsStore = useSettingsStore()

const supplies = ref<Supply[]>([])
const total = ref(0)
const loading = ref(false)
const onlyLowStock = ref(false)

const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const categoryFilter = ref('all')

const categoryOptions = [
  { value: 'all', label: '全部分类' },
  { value: 'food', label: '食品' },
  { value: 'medical', label: '医疗' },
  { value: 'cleaning', label: '清洁' },
  { value: 'equipment', label: '设备' },
  { value: 'other', label: '其他' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const lowStockCount = computed(() => {
  return supplies.value.filter(s => s.quantity < s.safeLevel).length
})

async function loadData() {
  loading.value = true
  try {
    const result = await getSupplies({
      page: page.value,
      pageSize: pageSize.value,
      category: categoryFilter.value,
      stationId: settingsStore.currentStationId,
      lowStock: onlyLowStock.value
    })
    supplies.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  loadData()
}

function toggleLowStock() {
  onlyLowStock.value = !onlyLowStock.value
  page.value = 1
  loadData()
}

function getStockPercentage(supply: Supply) {
  if (supply.safeLevel === 0) return 100
  const pct = Math.round((supply.quantity / supply.safeLevel) * 100)
  return Math.min(100, Math.max(0, pct))
}

function isLowStock(supply: Supply) {
  return supply.quantity < supply.safeLevel
}

function getStockColor(supply: Supply) {
  const pct = getStockPercentage(supply)
  if (pct < 50) return 'bg-red-500'
  if (pct < 80) return 'bg-yellow-500'
  return 'bg-green-500'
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
        <h1 class="text-2xl font-bold text-gray-800">库存管理</h1>
        <p class="text-gray-500 mt-1">管理救助站物资库存</p>
      </div>
      <button
        @click="toggleLowStock"
        :class="[
          'flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all',
          onlyLowStock
            ? 'bg-red-500 text-white'
            : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
        ]"
      >
        <AlertTriangle class="w-5 h-5" />
        库存预警
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Package class="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-gray-800">{{ total }}</div>
            <div class="text-xs text-gray-500">物资种类</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <AlertTriangle class="w-5 h-5 text-red-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-red-500">{{ lowStockCount }}</div>
            <div class="text-xs text-gray-500">库存预警</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <TrendingDown class="w-5 h-5 text-green-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-gray-800">92%</div>
            <div class="text-xs text-gray-500">库存充足率</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <Building2 class="w-5 h-5 text-purple-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-gray-800">{{ settingsStore.allStations.length }}</div>
            <div class="text-xs text-gray-500">站点数</div>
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
              placeholder="搜索物资名称..."
              class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
              @keyup.enter="handleSearch"
            />
          </div>
        </div>

        <select
          v-model="categoryFilter"
          @change="loadData"
          class="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
        >
          <option v-for="opt in categoryOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="bg-white rounded-xl shadow-sm p-8">
      <div class="space-y-4">
        <div v-for="i in 5" :key="i" class="flex items-center gap-4 animate-pulse">
          <div class="w-10 h-10 bg-gray-100 rounded-lg"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-gray-100 rounded w-1/4"></div>
            <div class="h-3 bg-gray-100 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="supplies.length === 0" class="text-center py-16 bg-white rounded-xl">
      <Package class="w-16 h-16 mx-auto text-gray-300 mb-4" />
      <p class="text-gray-500">暂无物资数据</p>
    </div>

    <div v-else class="bg-white rounded-xl shadow-sm overflow-hidden">
      <table class="w-full">
        <thead class="bg-gray-50">
          <tr>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">物资名称</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">分类</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">所属站点</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">库存数量</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">安全库存</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">库存状态</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">更新时间</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="supply in supplies"
            :key="supply.id"
            :class="[
              'border-b border-gray-50 hover:bg-gray-50 transition-colors',
              isLowStock(supply) ? 'bg-red-50/30' : ''
            ]"
          >
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <div :class="[
                  'w-10 h-10 rounded-lg flex items-center justify-center',
                  isLowStock(supply) ? 'bg-red-100' : 'bg-blue-100'
                ]">
                  <Package :class="['w-5 h-5', isLowStock(supply) ? 'text-red-500' : 'text-blue-500']" />
                </div>
                <div>
                  <div class="font-medium text-gray-800">{{ supply.name }}</div>
                  <div class="text-xs text-gray-500">单位: {{ supply.unit }}</div>
                </div>
              </div>
            </td>
            <td class="py-4 px-4">
              <span class="text-sm text-gray-700">{{ getStatusText(supply.category) }}</span>
            </td>
            <td class="py-4 px-4 text-sm text-gray-600">{{ supply.stationName }}</td>
            <td class="py-4 px-4 text-center">
              <span :class="['text-lg font-semibold', isLowStock(supply) ? 'text-red-500' : 'text-gray-800']">
                {{ supply.quantity }}
              </span>
              <span class="text-sm text-gray-500 ml-1">{{ supply.unit }}</span>
            </td>
            <td class="py-4 px-4 text-center text-sm text-gray-600">
              {{ supply.safeLevel }} {{ supply.unit }}
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <div class="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    :class="['h-full rounded-full transition-all', getStockColor(supply)]"
                    :style="{ width: getStockPercentage(supply) + '%' }"
                  ></div>
                </div>
                <span
                  v-if="isLowStock(supply)"
                  class="text-xs text-red-500 font-medium flex items-center gap-1 whitespace-nowrap"
                >
                  <AlertTriangle class="w-3.5 h-3.5" />
                  预警
                </span>
              </div>
            </td>
            <td class="py-4 px-4 text-sm text-gray-500">
              {{ formatDateTime(supply.lastUpdated) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="total > pageSize" class="flex items-center justify-between">
      <div class="text-sm text-gray-500">
        共 {{ total }} 项，第 {{ page }} / {{ totalPages }} 页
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
