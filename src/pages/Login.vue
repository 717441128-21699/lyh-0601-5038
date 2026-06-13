<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { login } from '../mock/users'
import { PawPrint, Eye, EyeOff, Loader2 } from 'lucide-vue-next'
import type { UserRole, LoginForm } from '../types/user'

const router = useRouter()
const authStore = useAuthStore()

const roles: { value: UserRole; label: string }[] = [
  { value: 'headquarters', label: '总部管理员' },
  { value: 'station_master', label: '救助站长' },
  { value: 'volunteer', label: '志愿者' },
  { value: 'adopter', label: '领养人' }
]

const form = reactive<LoginForm>({
  username: 'admin',
  password: '123456',
  role: 'headquarters'
})

const showPassword = ref(false)
const loading = ref(false)
const errorMsg = ref('')

async function handleLogin() {
  if (!form.username || !form.password) {
    errorMsg.value = '请输入用户名和密码'
    return
  }

  loading.value = true
  errorMsg.value = ''

  try {
    const user = await login(form.username, form.password, form.role)
    if (user) {
      authStore.setUser(user)
      router.push('/dashboard')
    } else {
      errorMsg.value = '用户名或密码错误，请重试'
    }
  } catch (e) {
    errorMsg.value = '登录失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

function quickLogin(role: UserRole) {
  const roleMap: Record<UserRole, { username: string; password: string }> = {
    headquarters: { username: 'admin', password: '123456' },
    station_master: { username: 'station1', password: '123456' },
    volunteer: { username: 'volunteer1', password: '123456' },
    adopter: { username: 'adopter1', password: '123456' }
  }
  const creds = roleMap[role]
  form.username = creds.username
  form.password = creds.password
  form.role = role
}
</script>

<template>
  <div class="min-h-screen w-full flex">
    <div class="hidden lg:flex lg:w-1/2 relative overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-br from-orange-500 via-orange-400 to-amber-400"></div>
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-20 left-20 w-64 h-64 bg-white rounded-full blur-3xl"></div>
        <div class="absolute bottom-32 right-20 w-96 h-96 bg-amber-200 rounded-full blur-3xl"></div>
      </div>
      <div class="relative z-10 flex flex-col justify-center items-center w-full p-12 text-white">
        <div class="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-8">
          <PawPrint class="w-12 h-12 text-white" />
        </div>
        <h1 class="text-4xl font-bold mb-4">流浪动物救助管理平台</h1>
        <p class="text-lg text-white/80 text-center max-w-md">
          整合救助站收容、领养、志愿服务、医疗和物资管理全链路，让每一个生命都能被温柔以待
        </p>
        <div class="mt-12 grid grid-cols-3 gap-8 text-center">
          <div>
            <div class="text-3xl font-bold">5</div>
            <div class="text-sm text-white/70 mt-1">救助站点</div>
          </div>
          <div>
            <div class="text-3xl font-bold">500+</div>
            <div class="text-sm text-white/70 mt-1">救助动物</div>
          </div>
          <div>
            <div class="text-3xl font-bold">200+</div>
            <div class="text-sm text-white/70 mt-1">爱心志愿者</div>
          </div>
        </div>
      </div>
    </div>

    <div class="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-12 bg-white">
      <div class="w-full max-w-md">
        <div class="lg:hidden flex justify-center mb-8">
          <div class="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center">
            <PawPrint class="w-10 h-10 text-white" />
          </div>
        </div>

        <h2 class="text-2xl font-bold text-gray-800 mb-2">欢迎回来</h2>
        <p class="text-gray-500 mb-8">请登录您的账户继续使用</p>

        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">选择角色</label>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="role in roles"
              :key="role.value"
              @click="form.role = role.value"
              :class="[
                'px-4 py-2.5 rounded-lg text-sm font-medium transition-all border',
                form.role === role.value
                  ? 'bg-orange-50 border-orange-400 text-orange-600'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              ]"
            >
              {{ role.label }}
            </button>
          </div>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">用户名</label>
            <input
              v-model="form.username"
              type="text"
              placeholder="请输入用户名"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
              @keyup.enter="handleLogin"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">密码</label>
            <div class="relative">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入密码"
                class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all pr-10"
                @keyup.enter="handleLogin"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <Eye v-if="!showPassword" class="w-5 h-5" />
                <EyeOff v-else class="w-5 h-5" />
              </button>
            </div>
          </div>

          <div v-if="errorMsg" class="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">
            {{ errorMsg }}
          </div>

          <button
            @click="handleLogin"
            :disabled="loading"
            class="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-medium rounded-lg hover:from-orange-600 hover:to-orange-700 focus:ring-4 focus:ring-orange-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Loader2 v-if="loading" class="w-5 h-5 animate-spin" />
            <span>{{ loading ? '登录中...' : '登 录' }}</span>
          </button>
        </div>

        <div class="mt-8">
          <p class="text-sm text-gray-500 text-center mb-3">快速体验（默认密码 123456）</p>
          <div class="flex flex-wrap gap-2 justify-center">
            <button
              v-for="role in roles"
              :key="role.value"
              @click="quickLogin(role.value)"
              class="px-3 py-1.5 text-xs bg-gray-50 hover:bg-orange-50 text-gray-600 hover:text-orange-600 rounded-full transition-colors"
            >
              {{ role.label }}
            </button>
          </div>
        </div>

        <p class="text-center text-gray-400 text-xs mt-8">
          登录即表示同意《用户协议》和《隐私政策》
        </p>
      </div>
    </div>
  </div>
</template>
