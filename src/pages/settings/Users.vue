<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '../../stores/auth'
import type { User, UserRole } from '../../types/user'
import {
  Users,
  Search,
  Shield,
  Building2,
  Mail,
  Phone,
  ChevronLeft,
  ChevronRight
} from 'lucide-vue-next'

const authStore = useAuthStore()

const mockUsers = ref<User[]>([])
const total = ref(0)
const loading = ref(false)

const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const roleFilter = ref('all')

const roleOptions = [
  { value: 'all', label: '全部角色' },
  { value: 'adopter', label: '领养人' },
  { value: 'volunteer', label: '志愿者' },
  { value: 'station_master', label: '救助站长' },
  { value: 'headquarters', label: '总部管理员' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

function getRoleText(role: UserRole): string {
  const map: Record<UserRole, string> = {
    adopter: '领养人',
    volunteer: '志愿者',
    station_master: '救助站长',
    headquarters: '总部管理员'
  }
  return map[role]
}

function getRoleColor(role: UserRole): string {
  const map: Record<UserRole, string> = {
    adopter: 'bg-blue-100 text-blue-700',
    volunteer: 'bg-green-100 text-green-700',
    station_master: 'bg-purple-100 text-purple-700',
    headquarters: 'bg-orange-100 text-orange-700'
  }
  return map[role]
}

async function loadData() {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    mockUsers.value = [
      {
        id: '1',
        username: 'admin',
        name: '管理员',
        email: 'admin@example.com',
        phone: '13800000000',
        role: 'headquarters',
        stationId: '',
        stationName: '总部',
        status: 'active',
        createdAt: '2024-01-01 00:00:00'
      },
      {
        id: '2',
        username: 'zhang',
        name: '张站长',
        email: 'zhang@example.com',
        phone: '13800000001',
        role: 'station_master',
        stationId: '1',
        stationName: '爱心救助站',
        status: 'active',
        createdAt: '2024-01-15 09:30:00'
      },
      {
        id: '3',
        username: 'li',
        name: '李站长',
        email: 'li@example.com',
        phone: '13800000002',
        role: 'station_master',
        stationId: '2',
        stationName: '守护宠物救助中心',
        status: 'active',
        createdAt: '2024-02-10 14:20:00'
      },
      {
        id: '4',
        username: 'wang',
        name: '王小志愿者',
        email: 'wang@example.com',
        phone: '13800000003',
        role: 'volunteer',
        stationId: '1',
        stationName: '爱心救助站',
        status: 'active',
        createdAt: '2024-03-05 11:00:00'
      },
      {
        id: '5',
        username: 'chen',
        name: '陈志愿者',
        email: 'chen@example.com',
        phone: '13800000004',
        role: 'volunteer',
        stationId: '2',
        stationName: '守护宠物救助中心',
        status: 'active',
        createdAt: '2024-03-12 16:45:00'
      },
      {
        id: '6',
        username: 'liu',
        name: '刘先生',
        email: 'liu@example.com',
        phone: '13800000005',
        role: 'adopter',
        stationId: '',
        stationName: '-',
        status: 'active',
        createdAt: '2024-04-01 08:15:00'
      },
      {
        id: '7',
        username: 'zhao',
        name: '赵女士',
        email: 'zhao@example.com',
        phone: '13800000006',
        role: 'adopter',
        stationId: '',
        stationName: '-',
        status: 'active',
        createdAt: '2024-04-15 13:30:00'
      }
    ]
    total.value = mockUsers.value.length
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
        <h1 class="text-2xl font-bold text-gray-800">用户管理</h1>
        <p class="text-gray-500 mt-1">管理系统用户和权限配置</p>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Users class="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-gray-800">{{ total }}</div>
            <div class="text-xs text-gray-500">总用户数</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
            <Shield class="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-orange-500">
              {{ mockUsers.filter(u => u.role === 'headquarters').length }}
            </div>
            <div class="text-xs text-gray-500">管理员</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <Building2 class="w-5 h-5 text-purple-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-purple-500">
              {{ mockUsers.filter(u => u.role === 'station_master').length }}
            </div>
            <div class="text-xs text-gray-500">救助站长</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Users class="w-5 h-5 text-green-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-green-500">
              {{ mockUsers.filter(u => u.role === 'volunteer').length }}
            </div>
            <div class="text-xs text-gray-500">志愿者</div>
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
              v-model="keyword"
              type="text"
              placeholder="搜索用户名、邮箱、手机号..."
              class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
              @keyup.enter="handleSearch"
            />
          </div>
        </div>

        <select
          v-model="roleFilter"
          @change="loadData"
          class="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
        >
          <option v-for="opt in roleOptions" :key="opt.value" :value="opt.value">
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

    <div v-else class="bg-white rounded-xl shadow-sm overflow-hidden">
      <table class="w-full">
        <thead class="bg-gray-50">
          <tr>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">用户信息</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">角色</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">所属站点</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">邮箱</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">手机号</th>
            <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">状态</th>
            <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">注册时间</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="user in mockUsers"
            :key="user.id"
            class="border-b border-gray-50 hover:bg-gray-50 transition-colors"
          >
            <td class="py-4 px-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-medium">
                  {{ user.name.charAt(0) }}
                </div>
                <div>
                  <div class="font-medium text-gray-800">{{ user.name }}</div>
                  <div class="text-xs text-gray-500">@{{ user.username }}</div>
                </div>
              </div>
            </td>
            <td class="py-4 px-4">
              <span :class="['px-2 py-1 text-xs font-medium rounded-full', getRoleColor(user.role)]">
                {{ getRoleText(user.role) }}
              </span>
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-1 text-sm text-gray-600">
                <Building2 class="w-4 h-4 text-gray-400" />
                {{ user.stationName || '-' }}
              </div>
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-1 text-sm text-gray-600">
                <Mail class="w-4 h-4 text-gray-400" />
                {{ user.email }}
              </div>
            </td>
            <td class="py-4 px-4">
              <div class="flex items-center gap-1 text-sm text-gray-600">
                <Phone class="w-4 h-4 text-gray-400" />
                {{ user.phone }}
              </div>
            </td>
            <td class="py-4 px-4 text-center">
              <span :class="[
                'px-2 py-1 text-xs font-medium rounded-full',
                user.status === 'active'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-500'
              ]">
                {{ user.status === 'active' ? '正常' : '停用' }}
              </span>
            </td>
            <td class="py-4 px-4 text-sm text-gray-500">
              {{ user.createdAt }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="total > pageSize" class="flex items-center justify-between">
      <div class="text-sm text-gray-500">
        共 {{ total }} 位用户，第 {{ page }} / {{ totalPages }} 页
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
