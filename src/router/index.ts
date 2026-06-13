import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import type { UserRole } from '../types/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'DashboardHome',
        component: () => import('../pages/Dashboard.vue')
      }
    ]
  },
  {
    path: '/animals',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true, roles: ['adopter', 'volunteer', 'station_master', 'headquarters'] as UserRole[] },
    children: [
      {
        path: '',
        name: 'AnimalList',
        component: () => import('../pages/animals/List.vue')
      },
      {
        path: ':id',
        name: 'AnimalDetail',
        component: () => import('../pages/animals/Detail.vue')
      },
      {
        path: 'register',
        name: 'AnimalRegister',
        component: () => import('../pages/animals/Register.vue'),
        meta: { roles: ['station_master', 'headquarters'] as UserRole[] }
      }
    ]
  },
  {
    path: '/adoptions',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'AdoptionList',
        component: () => import('../pages/adoptions/List.vue')
      },
      {
        path: 'apply',
        name: 'AdoptionApply',
        component: () => import('../pages/adoptions/Apply.vue'),
        meta: { roles: ['adopter', 'station_master', 'headquarters'] as UserRole[] }
      },
      {
        path: 'approval',
        name: 'AdoptionApproval',
        component: () => import('../pages/adoptions/Approval.vue'),
        meta: { roles: ['station_master', 'headquarters'] as UserRole[] }
      }
    ]
  },
  {
    path: '/volunteers',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'VolunteerList',
        component: () => import('../pages/volunteers/List.vue'),
        meta: { roles: ['station_master', 'headquarters'] as UserRole[] }
      },
      {
        path: 'schedule',
        name: 'VolunteerSchedule',
        component: () => import('../pages/volunteers/Schedule.vue'),
        meta: { roles: ['station_master', 'headquarters'] as UserRole[] }
      },
      {
        path: 'checkin',
        name: 'VolunteerCheckIn',
        component: () => import('../pages/volunteers/CheckIn.vue'),
        meta: { roles: ['volunteer', 'station_master', 'headquarters'] as UserRole[] }
      }
    ]
  },
  {
    path: '/medical',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'MedicalList',
        component: () => import('../pages/medical/List.vue')
      },
      {
        path: 'create',
        name: 'MedicalCreate',
        component: () => import('../pages/medical/Create.vue'),
        meta: { roles: ['station_master', 'headquarters'] as UserRole[] }
      },
      {
        path: ':id',
        name: 'MedicalDetail',
        component: () => import('../pages/medical/Detail.vue')
      }
    ]
  },
  {
    path: '/supplies',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'inventory',
        name: 'SupplyInventory',
        component: () => import('../pages/supplies/Inventory.vue'),
        meta: { roles: ['station_master', 'headquarters'] as UserRole[] }
      },
      {
        path: 'purchase',
        name: 'SupplyPurchase',
        component: () => import('../pages/supplies/Purchases.vue'),
        meta: { roles: ['station_master', 'headquarters'] as UserRole[] }
      },
      {
        path: 'records',
        name: 'SupplyRecords',
        component: () => import('../pages/supplies/Records.vue'),
        meta: { roles: ['station_master', 'headquarters'] as UserRole[] }
      }
    ]
  },
  {
    path: '/settings',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true, roles: ['headquarters'] as UserRole[] },
    children: [
      {
        path: 'rules',
        name: 'SettingsRules',
        component: () => import('../pages/settings/Rules.vue')
      },
      {
        path: 'users',
        name: 'SettingsUsers',
        component: () => import('../pages/settings/Users.vue')
      }
    ]
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('../pages/Error403.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    next('/login')
    return
  }

  if (to.path === '/login' && authStore.isLoggedIn) {
    next('/dashboard')
    return
  }

  if (to.meta.roles) {
    const requiredRoles = to.meta.roles as UserRole[]
    if (!authStore.hasPermission(requiredRoles)) {
      next('/403')
      return
    }
  }

  next()
})

export default router
