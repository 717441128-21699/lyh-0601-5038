<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useSettingsStore } from '../../stores/settings'
import { getStockRecords } from '../../mock/supplies'
import type { StockRecord } from '../../types/supply'
import { formatDateTime } from '../../utils/format'
import {
  Package,
  Search,
  ArrowDownCircle,
  ArrowUpCircle,
  ChevronLeft,
  ChevronRight,
  User
} from 'lucide-vue-next'

const settingsStore = useSettingsStore()

const records = ref<StockRecord[]>([])
const total = ref(0)
const loading = ref(false)

const page = ref(1)
const pageSize = ref(10)
const typeFilter = ref('all')

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'in', label: '入库' },
  { value: 'out', label: '出库' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

async function loadData() {
  loading.value = true
  try {
    const result = await getStockRecords({
      page: page.value,
      pageSize: pageSize.value,
      type: typeFilter.value,
      stationId: settingsStore.currentStationId
    })
    records.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function getTypeIcon(type: string) {
  return type === 'in' ? ArrowDownCircle : ArrowUpCircle
}

function getTypeClass(type: string) {
  return type === 'in'
    ? 'bg-green-100 text-green-500'
    : 'bg-red-100 text-red-500'
}

function getQuantityClass(type: string) {
  return type === 'in' ? 'text-green-600' : 'text-red-600'
}

function getQuantityPrefix(type: string) {
  return type === 'in' ? '+' : '-'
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
    <div>
      <h1 class="text-2xl font-bold text-gray-800">出入库记录</h1>
      <p class="text-gray-500 mt-1">查看物资出入库历史记录</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Package class="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-gray-800">{{ total }}</div>
            <div class="text-xs text-gray-500">总记录数</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <ArrowDownCircle class="w-5 h-5 text-green-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-green-500">
              {{ records.filter(r => r.type === 'in').length }}
            </div>
            <div class="text-xs text-gray-500">入库记录</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <ArrowUpCircle class="w-5 h-5 text-red-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-red-500">
              {{ records.filter(r => r.type === 'out').length }}
            </div>
            <div class="text-xs text-gray-500">出库记录</div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl p-4 shadow-sm">
      <div class="flex items-center gap-4">
        <div class="flex-1 min-w-64">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索物资名称、操作人..."
              class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            />
          </div>
        </div>

        <select
          v-model="typeFilter"
          @change="loadData"
          class="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
        >
          <option v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="bg-white rounded-xl shadow-sm p-8">
      <div class="space-y-4">
        <div v-for="i in 5" :key="i" class="flex items-center gap-4 animate-pulse">
          <div class="w-10 h-10 bg-gray-100 rounded-full"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-gray-100 rounded w-1/4"></div>
            <div class="h-3 bg-gray-100 rounded w-1/3"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="records.length === 0" class="text-center py-16 bg-white rounded-xl">
      <Package class="w-16 h-16 mx-auto text-gray-300 mb-4" />
      <p class="text-gray-500">暂无出入库记录</p>
    </div>

    <div v-else class="bg-white rounded-xl shadow-sm overflow-hidden">
      <table class="w-full">
        <thead class="bg-gray-50">
          <tr>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">物资信息</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">类型</th>
            <th class="text-right py-3 px-4 text-sm font-medium text-gray-500">数量</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">操作人</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">操作时间</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">原因</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="record in records"
            :key="record.id"
            class="border-b border-gray-50 hover:bg-gray-50 transition-colors"
          >
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <div :class="['w-10 h-10 rounded-lg flex items-center justify-center', getTypeClass(record.type)]">
                  <component :is="getTypeIcon(record.type)" class="w-5 h-5" />
                </div>
                <div>
                  <div class="font-medium text-gray-800">{{ record.supplyName }}</div>
                  <div class="text-xs text-gray-500">{{ record.unit }}</div>
                </div>
              </div>
            </td>
            <td class="py-4 px-4 text-center">
              <span :class="[
                'px-2 py-1 text-xs font-medium rounded-full',
                record.type === 'in' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              ]">
                {{ record.type === 'in' ? '入库' : '出库' }}
              </span>
            </td>
            <td class="py-4 px-4 text-right">
              <span :class="['text-lg font-semibold', getQuantityClass(record.type)]">
                {{ getQuantityPrefix(record.type) }}{{ record.quantity }}
              </span>
              <span class="text-sm text-gray-500 ml-1">{{ record.unit }}</span>
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-2 text-sm text-gray-600">
                <User class="w-4 h-4 text-gray-400" />
                {{ record.operator }}
              </div>
            </td>
            <td class="py-4 px-4 text-sm text-gray-500">
              {{ formatDateTime(record.timestamp) }}
            </td>
            <td class="py-4 px-4 text-sm text-gray-500">
              {{ record.reason || '-' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="total > pageSize" class="flex items-center justify-between">
      <div class="text-sm text-gray-500">
        共 {{ total }} 条记录，第 {{ page }} / {{ totalPages }} 页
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
