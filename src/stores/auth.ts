import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, UserRole } from '../types/user'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string>('')
  const isLoggedIn = computed(() => !!user.value)
  const userRole = computed(() => user.value?.role || null)

  function setUser(userData: User) {
    user.value = userData
    token.value = `mock-token-${userData.id}`
    localStorage.setItem('auth_user', JSON.stringify(userData))
    localStorage.setItem('auth_token', token.value)
  }

  function logout() {
    user.value = null
    token.value = ''
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_token')
  }

  function checkAuth() {
    const savedUser = localStorage.getItem('auth_user')
    const savedToken = localStorage.getItem('auth_token')
    if (savedUser && savedToken) {
      user.value = JSON.parse(savedUser)
      token.value = savedToken
      return true
    }
    return false
  }

  function hasPermission(requiredRoles: UserRole[]): boolean {
    if (!user.value) return false
    return requiredRoles.includes(user.value.role)
  }

  function getRoleName(role: UserRole): string {
    const roleNames: Record<UserRole, string> = {
      adopter: '领养人',
      volunteer: '志愿者',
      station_master: '救助站长',
      headquarters: '总部管理员'
    }
    return roleNames[role] || role
  }

  return {
    user,
    token,
    isLoggedIn,
    userRole,
    setUser,
    logout,
    checkAuth,
    hasPermission,
    getRoleName
  }
})
