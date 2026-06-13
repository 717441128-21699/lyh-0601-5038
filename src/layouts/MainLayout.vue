<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useSettingsStore } from '../stores/settings'
import {
  LayoutDashboard,
  PawPrint,
  HeartHandshake,
  Users,
  Stethoscope,
  Package,
  Settings,
  Menu,
  ChevronDown,
  LogOut,
  Building2,
  X
} from 'lucide-vue-next'
import type { UserRole } from '../types/user'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const settingsStore = useSettingsStore()

const sidebarCollapsed = ref(false)
const userMenuOpen = ref(false)
const stationMenuOpen = ref(false)
const expandedMenus = ref<string[]>([])

interface MenuItem {
  path: string
  name: string
  icon: any
  roles: UserRole[]
  children?: MenuItem[]
}

const menuItems: MenuItem[] = [
  {
    path: '/dashboard',
    name: '首页大屏',
    icon: LayoutDashboard,
    roles: ['adopter', 'volunteer', 'station_master', 'headquarters']
  },
  {
    path: '/animals',
    name: '动物管理',
    icon: PawPrint,
    roles: ['adopter', 'volunteer', 'station_master', 'headquarters'],
    children: [
      { path: '/animals', name: '动物列表', icon: null, roles: ['adopter', 'volunteer', 'station_master', 'headquarters'] },
      { path: '/animals/register', name: '入站登记', icon: null, roles: ['station_master', 'headquarters'] }
    ]
  },
  {
    path: '/adoptions',
    name: '领养管理',
    icon: HeartHandshake,
    roles: ['adopter', 'volunteer', 'station_master', 'headquarters'],
    children: [
      { path: '/adoptions', name: '申请列表', icon: null, roles: ['adopter', 'volunteer', 'station_master', 'headquarters'] },
      { path: '/adoptions/apply', name: '提交申请', icon: null, roles: ['adopter', 'station_master', 'headquarters'] },
      { path: '/adoptions/approval', name: '审批管理', icon: null, roles: ['station_master', 'headquarters'] }
    ]
  },
  {
    path: '/volunteers',
    name: '志愿服务',
    icon: Users,
    roles: ['volunteer', 'station_master', 'headquarters'],
    children: [
      { path: '/volunteers', name: '志愿者列表', icon: null, roles: ['station_master', 'headquarters'] },
      { path: '/volunteers/schedule', name: '排班管理', icon: null, roles: ['station_master', 'headquarters'] },
      { path: '/volunteers/checkin', name: '签到记录', icon: null, roles: ['volunteer', 'station_master', 'headquarters'] }
    ]
  },
  {
    path: '/medical',
    name: '医疗工单',
    icon: Stethoscope,
    roles: ['volunteer', 'station_master', 'headquarters'],
    children: [
      { path: '/medical', name: '工单列表', icon: null, roles: ['volunteer', 'station_master', 'headquarters'] },
      { path: '/medical/create', name: '创建工单', icon: null, roles: ['station_master', 'headquarters'] }
    ]
  },
  {
    path: '/supplies/inventory',
    name: '物资管理',
    icon: Package,
    roles: ['station_master', 'headquarters'],
    children: [
      { path: '/supplies/inventory', name: '库存管理', icon: null, roles: ['station_master', 'headquarters'] },
      { path: '/supplies/purchase', name: '采购申请', icon: null, roles: ['station_master', 'headquarters'] },
      { path: '/supplies/records', name: '出入库记录', icon: null, roles: ['station_master', 'headquarters'] }
    ]
  },
  {
    path: '/settings/rules',
    name: '系统设置',
    icon: Settings,
    roles: ['headquarters'],
    children: [
      { path: '/settings/rules', name: '规则配置', icon: null, roles: ['headquarters'] },
      { path: '/settings/users', name: '用户管理', icon: null, roles: ['headquarters'] }
    ]
  }
]

const visibleMenuItems = computed(() => {
  if (!authStore.user) return []
  return menuItems.filter(item => {
    if (!authStore.user) return false
    if (item.children) {
      return item.children.some(child => child.roles.includes(authStore.user!.role))
    }
    return item.roles.includes(authStore.user.role)
  })
})

function isActive(path: string): boolean {
  if (path === '/dashboard') {
    return route.path === '/dashboard'
  }
  return route.path.startsWith(path)
}

function isMenuExpanded(path: string): boolean {
  return expandedMenus.value.includes(path) || isActive(path)
}

function toggleMenu(path: string) {
  const index = expandedMenus.value.indexOf(path)
  if (index > -1) {
    expandedMenus.value.splice(index, 1)
  } else {
    expandedMenus.value.push(path)
  }
}

function navigateTo(path: string) {
  router.push(path)
}

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

function toggleUserMenu() {
  userMenuOpen.value = !userMenuOpen.value
}

function toggleStationMenu() {
  stationMenuOpen.value = !stationMenuOpen.value
}

function logout() {
  authStore.logout()
  router.push('/login')
}

function selectStation(stationId: string) {
  settingsStore.setCurrentStation(stationId)
  stationMenuOpen.value = false
}

function getCurrentStationName() {
  if (settingsStore.currentStationId === 'all') return '全部站点'
  return settingsStore.currentStation?.name || '全部站点'
}

function getRoleName() {
  return authStore.getRoleName(authStore.user?.role || 'adopter')
}

function handleClickOutside(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (!target.closest('.user-menu-container')) {
    userMenuOpen.value = false
  }
  if (!target.closest('.station-menu-container')) {
    stationMenuOpen.value = false
  }
}

onMounted(() => {
  settingsStore.loadSettings()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex">
    <aside
      :class="[
        'fixed left-0 top-0 h-full bg-white shadow-lg z-40 transition-all duration-300',
        sidebarCollapsed ? 'w-16' : 'w-60'
      ]"
    >
      <div class="h-16 flex items-center justify-between px-4 border-b border-gray-100">
        <div v-if="!sidebarCollapsed" class="flex items-center gap-2">
          <div class="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
            <PawPrint class="w-5 h-5 text-white" />
          </div>
          <span class="font-bold text-gray-800">救助管理平台</span>
        </div>
        <div v-else class="w-full flex justify-center">
          <div class="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
            <PawPrint class="w-5 h-5 text-white" />
          </div>
        </div>
      </div>

      <nav class="py-4 px-2 overflow-y-auto" style="height: calc(100% - 4rem)">
        <ul class="space-y-1">
          <li v-for="item in visibleMenuItems" :key="item.path">
            <div v-if="item.children && item.children.length > 0">
              <button
                @click="toggleMenu(item.path)"
                :class="[
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm',
                  isActive(item.path)
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-gray-600 hover:bg-gray-50'
                ]"
              >
                <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
                <span v-if="!sidebarCollapsed" class="flex-1 text-left">{{ item.name }}</span>
                <ChevronDown
                  v-if="!sidebarCollapsed"
                  :class="['w-4 h-4 transition-transform', isMenuExpanded(item.path) ? 'rotate-180' : '']"
                />
              </button>
              <div
                v-if="!sidebarCollapsed && isMenuExpanded(item.path)"
                class="mt-1 ml-4 pl-4 border-l border-gray-100 space-y-1"
              >
                <button
                  v-for="child in item.children.filter(c => authStore.user && c.roles.includes(authStore.user.role))"
                  :key="child.path"
                  @click="navigateTo(child.path)"
                  :class="[
                    'w-full text-left px-3 py-2 rounded-lg text-sm transition-all',
                    route.path === child.path
                      ? 'bg-orange-50 text-orange-600 font-medium'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  ]"
                >
                  {{ child.name }}
                </button>
              </div>
            </div>
            <button
              v-else
              @click="navigateTo(item.path)"
              :class="[
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm',
                isActive(item.path)
                  ? 'bg-orange-50 text-orange-600 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              ]"
            >
              <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
              <span v-if="!sidebarCollapsed">{{ item.name }}</span>
            </button>
          </li>
        </ul>
      </nav>
    </aside>

    <div :class="['flex-1 flex flex-col transition-all duration-300', sidebarCollapsed ? 'ml-16' : 'ml-60']">
      <header class="h-16 bg-white shadow-sm flex items-center justify-between px-6 sticky top-0 z-30">
        <div class="flex items-center gap-4">
          <button @click="toggleSidebar" class="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Menu class="w-5 h-5 text-gray-600" />
          </button>

          <div class="relative station-menu-container">
            <button
              @click.stop="toggleStationMenu"
              class="flex items-center gap-2 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors"
            >
              <Building2 class="w-4 h-4" />
              <span>{{ getCurrentStationName() }}</span>
              <ChevronDown :class="['w-4 h-4 transition-transform', stationMenuOpen ? 'rotate-180' : '']" />
            </button>
            <div
              v-if="stationMenuOpen"
              class="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50"
            >
              <button
                @click="selectStation('all')"
                :class="[
                  'w-full text-left px-4 py-2 text-sm hover:bg-gray-50',
                  settingsStore.currentStationId === 'all' ? 'text-orange-600 bg-orange-50' : 'text-gray-700'
                ]"
              >
                全部站点
              </button>
              <button
                v-for="station in settingsStore.allStations"
                :key="station.id"
                @click="selectStation(station.id)"
                :class="[
                  'w-full text-left px-4 py-2 text-sm hover:bg-gray-50',
                  settingsStore.currentStationId === station.id ? 'text-orange-600 bg-orange-50' : 'text-gray-700'
                ]"
              >
                {{ station.name }}
              </button>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div class="relative user-menu-container">
            <button
              @click.stop="toggleUserMenu"
              class="flex items-center gap-3 px-2 py-1.5 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div class="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                {{ authStore.user?.name?.charAt(0) || 'U' }}
              </div>
              <div class="text-left hidden sm:block">
                <div class="text-sm font-medium text-gray-700">{{ authStore.user?.name }}</div>
                <div class="text-xs text-gray-500">{{ getRoleName() }}</div>
              </div>
              <ChevronDown :class="['w-4 h-4 text-gray-400 transition-transform', userMenuOpen ? 'rotate-180' : '']" />
            </button>

            <div
              v-if="userMenuOpen"
              class="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50"
            >
              <button
                @click="logout"
                class="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut class="w-4 h-4" />
                退出登录
              </button>
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1 p-6">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
