<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { useSettingsStore } from '../../stores/settings'
import { getAnimals } from '../../mock/animals'
import type { Animal } from '../../types/animal'
import { getStatusColor, getStatusText, formatDate } from '../../utils/format'
import {
  Search,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
  PawPrint,
  QrCode,
  Heart
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const settingsStore = useSettingsStore()

const animals = ref<Animal[]>([])
const total = ref(0)
const loading = ref(false)

const page = ref(1)
const pageSize = ref(12)
const keyword = ref('')
const speciesFilter = ref('all')
const statusFilter = ref('all')

const speciesOptions = [
  { value: 'all', label: '全部种类' },
  { value: 'dog', label: '犬类' },
  { value: 'cat', label: '猫类' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'adoptable', label: '可领养' },
  { value: 'sheltered', label: '收容中' },
  { value: 'adopted', label: '已领养' },
  { value: 'locked', label: '已锁定' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

async function loadData() {
  loading.value = true
  try {
    const result = await getAnimals({
      page: page.value,
      pageSize: pageSize.value,
      species: speciesFilter.value,
      status: statusFilter.value,
      stationId: settingsStore.currentStationId,
      keyword: keyword.value
    })
    animals.value = result.list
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
  router.push(`/animals/${id}`)
}

function goToRegister() {
  router.push('/animals/register')
}

function goToAdopt(animalId: string) {
  router.push({ path: '/adoptions/apply', query: { animalId } })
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

function canRegister() {
  return authStore.hasPermission(['station_master', 'headquarters'])
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">动物管理</h1>
        <p class="text-gray-500 mt-1">管理所有救助动物信息</p>
      </div>
      <button
        v-if="canRegister()"
        @click="goToRegister"
        class="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-sm"
      >
        <Plus class="w-5 h-5" />
        入站登记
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
              placeholder="搜索动物名称、编号、品种..."
              class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
              @keyup.enter="handleSearch"
            />
          </div>
        </div>

        <div class="flex items-center gap-2">
          <select
            v-model="speciesFilter"
            @change="loadData"
            class="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
          >
            <option v-for="opt in speciesOptions" :key="opt.value" :value="opt.value">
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

    <div v-if="loading" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <div v-for="i in 8" :key="i" class="bg-white rounded-xl p-4 shadow-sm animate-pulse">
        <div class="w-full h-40 bg-gray-100 rounded-lg mb-4"></div>
        <div class="h-5 bg-gray-100 rounded w-3/4 mb-2"></div>
        <div class="h-4 bg-gray-100 rounded w-1/2"></div>
      </div>
    </div>

    <div v-else-if="animals.length === 0" class="text-center py-16 bg-white rounded-xl">
      <PawPrint class="w-16 h-16 mx-auto text-gray-300 mb-4" />
      <p class="text-gray-500">暂无动物数据</p>
    </div>

    <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <div
        v-for="animal in animals"
        :key="animal.id"
        @click="goToDetail(animal.id)"
        class="bg-white rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer group overflow-hidden"
      >
        <div class="relative h-44 bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
          <PawPrint class="w-16 h-16 text-orange-200" />
          <span
            :class="[
              'absolute top-3 right-3 px-2 py-1 text-xs font-medium rounded-full',
              getStatusColor(animal.status)
            ]"
          >
            {{ getStatusText(animal.status) }}
          </span>
          <span
            :class="[
              'absolute top-3 left-3 px-2 py-1 text-xs font-medium rounded-full',
              getStatusColor(animal.healthStatus)
            ]"
          >
            {{ getStatusText(animal.healthStatus) }}
          </span>
        </div>
        <div class="p-4">
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">
              {{ animal.name }}
            </h3>
            <span class="text-xs text-gray-400 font-mono">{{ animal.uniqueCode }}</span>
          </div>
          <p class="text-sm text-gray-500 mt-1">
            {{ getStatusText(animal.species) }} · {{ animal.breed }} · {{ animal.age }}{{ getStatusText(animal.ageUnit) }}
          </p>
          <div class="flex flex-wrap gap-1.5 mt-3">
            <span
              v-for="trait in animal.personality.slice(0, 3)"
              :key="trait"
              class="px-2 py-0.5 text-xs bg-gray-50 text-gray-600 rounded-full"
            >
              {{ trait }}
            </span>
          </div>
          <div class="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
            <span class="text-xs text-gray-400">{{ animal.stationName }}</span>
            <button
              v-if="animal.status === 'adoptable'"
              @click.stop="goToAdopt(animal.id)"
              class="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-600 font-medium"
            >
              <Heart class="w-3.5 h-3.5" />
              申请领养
            </button>
          </div>
        </div>
      </div>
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
