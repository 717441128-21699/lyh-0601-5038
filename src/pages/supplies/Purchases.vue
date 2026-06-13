<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useSettingsStore } from '../../stores/settings'
import {
  getPurchaseRequests,
  approvePurchaseRequest,
  rejectPurchaseRequest
} from '../../mock/supplies'
import type { PurchaseRequest } from '../../types/supply'
import { getStatusColor, getStatusText, formatDate } from '../../utils/format'
import {
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Building2,
  User
} from 'lucide-vue-next'

const authStore = useAuthStore()
const settingsStore = useSettingsStore()

const requests = ref<PurchaseRequest[]>([])
const total = ref(0)
const loading = ref(false)
const selectedRequest = ref<PurchaseRequest | null>(null)

const page = ref(1)
const pageSize = ref(10)
const statusFilter = ref('all')

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'pending_station', label: '待站长审批' },
  { value: 'pending_headquarters', label: '待总部审批' },
  { value: 'approved', label: '已批准' },
  { value: 'rejected', label: '已拒绝' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

function canApprove(req: PurchaseRequest) {
  const role = authStore.user?.role
  if (role === 'headquarters' && req.status === 'pending_headquarters') return true
  if (role === 'station_master' && req.status === 'pending_station' && req.stationId === settingsStore.currentStationId) return true
  return false
}

async function loadData() {
  loading.value = true
  try {
    const result = await getPurchaseRequests({
      page: page.value,
      pageSize: pageSize.value,
      status: statusFilter.value,
      stationId: settingsStore.currentStationId
    })
    requests.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function openDetail(req: PurchaseRequest) {
  selectedRequest.value = req
}

function closeDetail() {
  selectedRequest.value = null
}

async function handleApprove(req: PurchaseRequest) {
  if (!confirm('确定批准此采购申请？')) return
  const role = authStore.user?.role === 'headquarters' ? 'headquarters' : 'station'
  const result = await approvePurchaseRequest(req.id, role)
  if (result) {
    alert('审批通过')
    loadData()
    if (selectedRequest.value?.id === req.id) {
      selectedRequest.value = result
    }
  }
}

async function handleReject(req: PurchaseRequest) {
  const reason = prompt('请输入拒绝原因：')
  if (reason === null) return
  if (!reason?.trim()) {
    alert('请填写拒绝原因')
    return
  }
  const role = authStore.user?.role === 'headquarters' ? 'headquarters' : 'station'
  const result = await rejectPurchaseRequest(req.id, role, reason)
  if (result) {
    alert('已拒绝')
    loadData()
    if (selectedRequest.value?.id === req.id) {
      selectedRequest.value = result
    }
  }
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
      <h1 class="text-2xl font-bold text-gray-800">采购申请</h1>
      <p class="text-gray-500 mt-1">物资采购申请和审批管理</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="text-2xl font-bold text-gray-800">{{ total }}</div>
        <div class="text-xs text-gray-500 mt-1">总申请数</div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="text-2xl font-bold text-yellow-500">
          {{ requests.filter(r => r.status === 'pending_station').length }}
        </div>
        <div class="text-xs text-gray-500 mt-1">待站长审批</div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="text-2xl font-bold text-orange-500">
          {{ requests.filter(r => r.status === 'pending_headquarters').length }}
        </div>
        <div class="text-xs text-gray-500 mt-1">待总部审批</div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="text-2xl font-bold text-green-500">
          {{ requests.filter(r => r.status === 'approved').length }}
        </div>
        <div class="text-xs text-gray-500 mt-1">已批准</div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="text-2xl font-bold text-red-500">
          {{ requests.filter(r => r.status === 'rejected').length }}
        </div>
        <div class="text-xs text-gray-500 mt-1">已拒绝</div>
      </div>
    </div>

    <div class="bg-white rounded-xl p-4 shadow-sm">
      <div class="flex items-center gap-4">
        <div class="flex-1 min-w-64">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索物资名称..."
              class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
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
          <div class="w-10 h-10 bg-gray-100 rounded-lg"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-gray-100 rounded w-1/4"></div>
            <div class="h-3 bg-gray-100 rounded w-1/3"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="requests.length === 0" class="text-center py-16 bg-white rounded-xl">
      <FileText class="w-16 h-16 mx-auto text-gray-300 mb-4" />
      <p class="text-gray-500">暂无采购申请</p>
    </div>

    <div v-else class="bg-white rounded-xl shadow-sm overflow-hidden">
      <table class="w-full">
        <thead class="bg-gray-50">
          <tr>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">物资信息</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">申请站点</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">数量</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">申请人</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">状态</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">申请时间</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="req in requests"
            :key="req.id"
            @click="openDetail(req)"
            class="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText class="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <div class="font-medium text-gray-800">{{ req.supplyName }}</div>
                  <div class="text-xs text-gray-500">{{ getStatusText(req.supplyCategory) }}</div>
                </div>
              </div>
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-1 text-sm text-gray-600">
                <Building2 class="w-4 h-4 text-gray-400" />
                {{ req.stationName }}
              </div>
            </td>
            <td class="py-4 px-4 text-center text-sm text-gray-700">
              {{ req.quantity }} {{ req.unit }}
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-1 text-sm text-gray-600">
                <User class="w-4 h-4 text-gray-400" />
                {{ req.requestedBy }}
              </div>
            </td>
            <td class="py-4 px-4 text-center">
              <span :class="['px-2 py-1 text-xs font-medium rounded-full', getStatusColor(req.status)]">
                {{ getStatusText(req.status) }}
              </span>
            </td>
            <td class="py-4 px-4 text-sm text-gray-500">
              {{ formatDate(req.requestedAt) }}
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

    <div v-if="selectedRequest" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" @click.self="closeDetail">
      <div class="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 class="text-lg font-semibold text-gray-800">采购申请详情</h3>
          <button @click="closeDetail" class="p-1 hover:bg-gray-100 rounded-lg">
            <X class="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div class="p-6 space-y-5">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <span class="text-sm text-gray-500">物资名称</span>
              <p class="font-medium text-gray-800 mt-1">{{ selectedRequest.supplyName }}</p>
            </div>
            <div>
              <span class="text-sm text-gray-500">物资分类</span>
              <p class="font-medium text-gray-800 mt-1">{{ getStatusText(selectedRequest.supplyCategory) }}</p>
            </div>
            <div>
              <span class="text-sm text-gray-500">采购数量</span>
              <p class="font-medium text-gray-800 mt-1">{{ selectedRequest.quantity }} {{ selectedRequest.unit }}</p>
            </div>
            <div>
              <span class="text-sm text-gray-500">申请状态</span>
              <p class="mt-1">
                <span :class="['px-2 py-1 text-xs font-medium rounded-full', getStatusColor(selectedRequest.status)]">
                  {{ getStatusText(selectedRequest.status) }}
                </span>
              </p>
            </div>
            <div>
              <span class="text-sm text-gray-500">所属站点</span>
              <p class="font-medium text-gray-800 mt-1 flex items-center gap-1">
                <Building2 class="w-4 h-4 text-gray-400" />
                {{ selectedRequest.stationName }}
              </p>
            </div>
            <div>
              <span class="text-sm text-gray-500">申请人</span>
              <p class="font-medium text-gray-800 mt-1 flex items-center gap-1">
                <User class="w-4 h-4 text-gray-400" />
                {{ selectedRequest.requestedBy }}
              </p>
            </div>
          </div>

          <div>
            <h4 class="text-sm font-medium text-gray-700 mb-2">申请理由</h4>
            <p class="text-gray-600 bg-gray-50 rounded-lg p-3 text-sm">{{ selectedRequest.reason }}</p>
          </div>

          <div class="grid grid-cols-2 gap-4 text-sm">
            <div v-if="selectedRequest.stationApprovedBy">
              <span class="text-gray-500">站长审批人</span>
              <p class="text-gray-800 mt-1">{{ selectedRequest.stationApprovedBy }}</p>
            </div>
            <div v-if="selectedRequest.stationApprovedAt">
              <span class="text-gray-500">站长审批时间</span>
              <p class="text-gray-800 mt-1">{{ formatDate(selectedRequest.stationApprovedAt) }}</p>
            </div>
            <div v-if="selectedRequest.hqApprovedBy">
              <span class="text-gray-500">总部审批人</span>
              <p class="text-gray-800 mt-1">{{ selectedRequest.hqApprovedBy }}</p>
            </div>
            <div v-if="selectedRequest.hqApprovedAt">
              <span class="text-gray-500">总部审批时间</span>
              <p class="text-gray-800 mt-1">{{ formatDate(selectedRequest.hqApprovedAt) }}</p>
            </div>
          </div>
        </div>

        <div v-if="canApprove(selectedRequest)" class="p-6 border-t border-gray-50 flex justify-end gap-3">
          <button
            @click="handleReject(selectedRequest)"
            class="px-5 py-2.5 border border-red-200 text-red-500 rounded-lg hover:bg-red-50 text-sm transition-colors flex items-center gap-2"
          >
            <X class="w-4 h-4" />
            拒绝
          </button>
          <button
            @click="handleApprove(selectedRequest)"
            class="px-5 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 text-sm transition-all flex items-center gap-2"
          >
            <Check class="w-4 h-4" />
            批准
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
