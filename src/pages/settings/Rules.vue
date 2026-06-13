<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useSettingsStore } from '../../stores/settings'
import {
  Settings,
  Clock,
  AlertTriangle,
  Save,
  RefreshCw,
  Check
} from 'lucide-vue-next'

const settingsStore = useSettingsStore()

const loading = ref(false)
const saved = ref(false)

const rules = reactive({
  adoptionLockHours: 72,
  volunteerCheckInReminderHours: 24,
  medicalEscalateHours: 2,
  stockWarningRatio: 0.5,
  dashboardRefreshSeconds: 10,
  requireStationApproval: true,
  requireHQApproval: true
})

async function loadSettings() {
  await settingsStore.loadSettings()
}

async function handleSave() {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    saved.value = true
    setTimeout(() => {
      saved.value = false
    }, 2000)
  } finally {
    loading.value = false
  }
}

function handleReset() {
  rules.adoptionLockHours = 72
  rules.volunteerCheckInReminderHours = 24
  rules.medicalEscalateHours = 2
  rules.stockWarningRatio = 0.5
  rules.dashboardRefreshSeconds = 10
  rules.requireStationApproval = true
  rules.requireHQApproval = true
}

onMounted(() => {
  loadSettings()
})
</script>

<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-800">规则配置</h1>
      <p class="text-gray-500 mt-1">配置系统运行的各项规则和参数</p>
    </div>

    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <div class="p-6 border-b border-gray-50">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
            <Settings class="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <h2 class="font-semibold text-gray-800">领养规则</h2>
            <p class="text-sm text-gray-500">领养申请审批相关设置</p>
          </div>
        </div>
      </div>

      <div class="p-6 space-y-5">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            领养锁定时间（小时）
          </label>
          <input
            v-model.number="rules.adoptionLockHours"
            type="number"
            min="1"
            max="168"
            class="w-full max-w-xs px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
          />
          <p class="text-xs text-gray-500 mt-1">审批通过后动物锁定时长，超时未领养自动释放</p>
        </div>

        <div class="flex items-center justify-between">
          <div>
            <h4 class="font-medium text-gray-700 text-sm">站长审批</h4>
            <p class="text-xs text-gray-500 mt-0.5">领养申请需要救助站长审批</p>
          </div>
          <button
            @click="rules.requireStationApproval = !rules.requireStationApproval"
            :class="[
              'relative w-11 h-6 rounded-full transition-colors',
              rules.requireStationApproval ? 'bg-orange-500' : 'bg-gray-300'
            ]"
          >
            <span
              :class="[
                'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform',
                rules.requireStationApproval ? 'translate-x-5' : ''
              ]"
            ></span>
          </button>
        </div>

        <div class="flex items-center justify-between">
          <div>
            <h4 class="font-medium text-gray-700 text-sm">总部审批</h4>
            <p class="text-xs text-gray-500 mt-0.5">大额物资采购需要总部审批</p>
          </div>
          <button
            @click="rules.requireHQApproval = !rules.requireHQApproval"
            :class="[
              'relative w-11 h-6 rounded-full transition-colors',
              rules.requireHQApproval ? 'bg-orange-500' : 'bg-gray-300'
            ]"
          >
            <span
              :class="[
                'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform',
                rules.requireHQApproval ? 'translate-x-5' : ''
              ]"
            ></span>
          </button>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <div class="p-6 border-b border-gray-50">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Clock class="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <h2 class="font-semibold text-gray-800">时间设置</h2>
            <p class="text-sm text-gray-500">各类超时提醒和自动操作时间</p>
          </div>
        </div>
      </div>

      <div class="p-6 space-y-5">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            志愿者签到提醒（小时）
          </label>
          <input
            v-model.number="rules.volunteerCheckInReminderHours"
            type="number"
            min="1"
            max="72"
            class="w-full max-w-xs px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
          />
          <p class="text-xs text-gray-500 mt-1">超过该时间未签到自动提醒并重新分配</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            医疗工单升级时限（小时）
          </label>
          <input
            v-model.number="rules.medicalEscalateHours"
            type="number"
            min="0.5"
            max="24"
            step="0.5"
            class="w-full max-w-xs px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
          />
          <p class="text-xs text-gray-500 mt-1">超过该时间未操作的医疗工单自动升级站长</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            大屏刷新间隔（秒）
          </label>
          <input
            v-model.number="rules.dashboardRefreshSeconds"
            type="number"
            min="5"
            max="300"
            class="w-full max-w-xs px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
          />
          <p class="text-xs text-gray-500 mt-1">首页大屏数据自动刷新时间间隔</p>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <div class="p-6 border-b border-gray-50">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
            <AlertTriangle class="w-5 h-5 text-yellow-500" />
          </div>
          <div>
            <h2 class="font-semibold text-gray-800">预警设置</h2>
            <p class="text-sm text-gray-500">库存预警相关阈值配置</p>
          </div>
        </div>
      </div>

      <div class="p-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            库存预警阈值（安全线比例）
          </label>
          <div class="flex items-center gap-4">
            <input
              v-model.number="rules.stockWarningRatio"
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              class="flex-1 max-w-xs h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
            <span class="text-lg font-semibold text-orange-500 w-16 text-right">
              {{ Math.round(rules.stockWarningRatio * 100) }}%
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-1">库存低于安全线的此比例时触发预警</p>
        </div>
      </div>
    </div>

    <div class="flex justify-end gap-3">
      <button
        @click="handleReset"
        class="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
      >
        <RefreshCw class="w-4 h-4" />
        重置默认
      </button>
      <button
        @click="handleSave"
        :disabled="loading"
        class="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 flex items-center gap-2"
      >
        <Check v-if="saved" class="w-4 h-4" />
        <Save v-else class="w-4 h-4" />
        {{ saved ? '已保存' : '保存设置' }}
      </button>
    </div>
  </div>
</template>
