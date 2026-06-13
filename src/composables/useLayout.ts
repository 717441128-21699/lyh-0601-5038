import { ref, computed, onMounted } from 'vue'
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
  Building2
} from 'lucide-vue-next'
import type { UserRole } from '../types/user'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const settingsStore = useSettingsStore()

const sidebarCollapsed = ref(false)
const userMenuOpen = ref(false)
const stationMenuOpen = ref(false)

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
    const hasAccess = item.roles.includes(authStore.user.role)
    if (!hasAccess) return false
    if (item.children) {
      return item.children.some(child => child.roles.includes(authStore.user!.role))
    }
    return true
  })
})

function isActive(path: string): boolean {
  return route.path.startsWith(path)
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

onMounted(() => {
  settingsStore.loadSettings()
})
