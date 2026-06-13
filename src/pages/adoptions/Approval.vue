<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useSettingsStore } from '../../stores/settings'
import { getAdoptionApplications, approveAdoption, rejectAdoption } from '../../mock/adoptions'
import type { AdoptionApplication } from '../../types/adoption'
import { getStatusColor, getStatusText, formatDateTime, formatDate } from '../../utils/format'
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  MapPin,
  Home,
  Users,
  Heart,
  AlertTriangle,
  Lock
} from 'lucide-vue-next'

const settingsStore = useSettingsStore()

const applications = ref<AdoptionApplication[]>([])
const loading = ref(false)
const selectedApp = ref<AdoptionApplication | null>(null)
const showDetail = ref(false)
const rejectModalOpen = ref(false)
const rejectReason = ref('')

const pendingApps = computed(() => applications.value.filter(a => a.status === 'pending'))

async function loadData() {
  loading.value = true
  try {
    const result = await getAdoptionApplications({
      page: 1,
      pageSize: 50,
      status: 'pending',
      stationId: settingsStore.currentStationId
    })
    applications.value = result.list
  } finally {
    loading.value = false
  }
}

function viewDetail(app: AdoptionApplication) {
  selectedApp.value = app
  showDetail.value = true
}

function closeDetail() {
  showDetail.value = false
  selectedApp.value = null
}

async function handleApprove(app: AdoptionApplication) {
  if (!confirm('确定通过该领养申请吗？通过后动物将被锁定72小时。')) return

  try {
    const result = await approveAdoption(app.id)
    if (result) {
      alert('审批通过！动物已锁定72小时')
      loadData()
      closeDetail()
    }
  } catch (e) {
    alert('操作失败，请重试')
  }
}

function openRejectModal(app: AdoptionApplication) {
  selectedApp.value = app
  rejectReason.value = ''
  rejectModalOpen.value = true
}

async function handleReject() {
  if (!rejectReason.value) {
    alert('请填写拒绝原因')
    return
  }

  if (!selectedApp.value) return

  try {
    const result = await rejectAdoption(selectedApp.value.id, rejectReason.value)
    if (result) {
      alert('已拒绝该申请')
      loadData()
      rejectModalOpen.value = false
      closeDetail()
    }
  } catch (e) {
    alert('操作失败，请重试')
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-800">领养审批</h1>
      <p class="text-gray-500 mt-1">审核领养申请，通过后自动锁定动物72小时</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
            <Clock class="w-5 h-5 text-yellow-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-gray-800">{{ pendingApps.length }}</div>
            <div class="text-sm text-gray-500">待审批</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <CheckCircle class="w-5 h-5 text-green-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-gray-800">
              {{ applications.filter(a => a.status === 'approved').length }}
            </div>
            <div class="text-sm text-gray-500">已通过</div>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
            <Lock class="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <div class="text-2xl font-bold text-gray-800">
              {{ applications.filter(a => a.status === 'approved' && a.lockExpiresAt).length }}
            </div>
            <div class="text-sm text-gray-500">锁定中</div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <div class="p-4 border-b border-gray-50">
        <h2 class="font-semibold text-gray-800">待审批申请</h2>
        <p class="text-sm text-gray-500 mt-1">点击查看详情并进行审批操作</p>
      </div>

      <div v-if="loading" class="p-8 text-center">
        <div class="animate-spin w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full mx-auto"></div>
        <p class="text-gray-500 mt-3 text-sm">加载中...</p>
      </div>

      <div v-else-if="pendingApps.length === 0" class="p-12 text-center">
        <CheckCircle class="w-16 h-16 mx-auto text-green-200 mb-4" />
        <p class="text-gray-500">暂无待审批申请</p>
      </div>

      <div v-else class="divide-y divide-gray-50">
        <div
          v-for="app in pendingApps"
          :key="app.id"
          @click="viewDetail(app)"
          class="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <User class="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-medium text-gray-800">{{ app.applicantName }}</span>
                  <span class="text-xs text-gray-400">{{ app.applicantPhone }}</span>
                </div>
                <div class="text-sm text-gray-500 mt-0.5">
                  申请领养 <span class="text-orange-600 font-medium">{{ app.animalName }}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-4">
              <div class="text-right">
                <div class="flex items-center gap-1 text-sm">
                  <span class="text-orange-500 font-bold text-lg">{{ app.matchScore }}%</span>
                  <span class="text-gray-400">匹配度</span>
                </div>
                <div class="text-xs text-gray-400 mt-0.5">{{ formatDateTime(app.appliedAt) }}</div>
              </div>

              <div v-if="app.isStandby" class="px-2 py-1 bg-amber-50 text-amber-600 text-xs rounded-full">
                候补 #{{ app.standbyOrder }}
              </div>

              <div class="flex gap-2">
                <button
                  @click.stop="handleApprove(app)"
                  class="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                  title="通过"
                >
                  <CheckCircle class="w-5 h-5" />
                </button>
                <button
                  @click.stop="openRejectModal(app)"
                  class="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"
                  title="拒绝"
                >
                  <XCircle class="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showDetail && selectedApp" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" @click.self="closeDetail">
      <div class="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b border-gray-50 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-800">申请详情</h2>
          <button @click="closeDetail" class="p-1 hover:bg-gray-100 rounded-lg">
            <XCircle class="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div class="p-6 space-y-6">
          <div class="bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl p-5">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm">
                  <Heart class="w-6 h-6 text-pink-400" />
                </div>
                <div>
                  <h3 class="font-semibold text-gray-800">{{ selectedApp.animalName }}</h3>
                  <p class="text-sm text-gray-500">{{ selectedApp.stationName }}</p>
                </div>
              </div>
              <div class="text-right">
                <div class="text-2xl font-bold text-orange-500">{{ selectedApp.matchScore }}%</div>
                <div class="text-xs text-gray-500">匹配度</div>
              </div>
            </div>
          </div>

          <div>
            <h4 class="font-medium text-gray-800 mb-3 flex items-center gap-2">
              <User class="w-4 h-4 text-gray-400" />
              申请人信息
            </h4>
            <div class="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
              <div>
                <span class="text-xs text-gray-500">姓名</span>
                <p class="font-medium text-gray-800">{{ selectedApp.applicantName }}</p>
              </div>
              <div>
                <span class="text-xs text-gray-500">电话</span>
                <p class="font-medium text-gray-800">{{ selectedApp.applicantPhone }}</p>
              </div>
              <div class="col-span-2">
                <span class="text-xs text-gray-500">地址</span>
                <p class="font-medium text-gray-800">{{ selectedApp.applicantAddress }}</p>
              </div>
            </div>
          </div>

          <div>
            <h4 class="font-medium text-gray-800 mb-3 flex items-center gap-2">
              <Home class="w-4 h-4 text-gray-400" />
              家庭情况
            </h4>
            <div class="grid grid-cols-3 gap-4 bg-gray-50 rounded-lg p-4">
              <div>
                <span class="text-xs text-gray-500">住房类型</span>
                <p class="font-medium text-gray-800">{{ selectedApp.housingType || '-' }}</p>
              </div>
              <div>
                <span class="text-xs text-gray-500">家庭人数</span>
                <p class="font-medium text-gray-800">{{ selectedApp.householdSize }} 人</p>
              </div>
              <div>
                <span class="text-xs text-gray-500">养宠经验</span>
                <p class="font-medium text-gray-800">{{ selectedApp.hasExperience ? '有' : '无' }}</p>
              </div>
            </div>
          </div>

          <div>
            <h4 class="font-medium text-gray-800 mb-3 flex items-center gap-2">
              <AlertTriangle class="w-4 h-4 text-gray-400" />
              领养理由
            </h4>
            <div class="bg-gray-50 rounded-lg p-4">
              <p class="text-gray-700 text-sm leading-relaxed">{{ selectedApp.reason }}</p>
            </div>
          </div>

          <div class="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
            <span>申请时间：{{ formatDateTime(selectedApp.appliedAt) }}</span>
            <span :class="['px-2 py-1 rounded-full text-xs font-medium', getStatusColor(selectedApp.status)]">
              {{ getStatusText(selectedApp.status) }}
            </span>
          </div>
        </div>

        <div class="p-6 border-t border-gray-50 flex justify-end gap-3">
          <button
            @click="closeDetail"
            class="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
          >
            关闭
          </button>
          <button
            @click="openRejectModal(selectedApp)"
            class="px-5 py-2.5 border border-red-200 text-red-500 rounded-lg hover:bg-red-50 transition-colors"
          >
            拒绝申请
          </button>
          <button
            @click="handleApprove(selectedApp)"
            class="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
          >
            通过申请
          </button>
        </div>
      </div>
    </div>

    <div v-if="rejectModalOpen" class="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4" @click.self="rejectModalOpen = false">
      <div class="bg-white rounded-xl w-full max-w-md">
        <div class="p-5 border-b border-gray-50">
          <h3 class="font-semibold text-gray-800">拒绝领养申请</h3>
        </div>
        <div class="p-5">
          <label class="block text-sm font-medium text-gray-700 mb-2">拒绝原因</label>
          <textarea
            v-model="rejectReason"
            rows="4"
            placeholder="请填写拒绝原因..."
            class="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all resize-none"
          ></textarea>
        </div>
        <div class="p-5 border-t border-gray-50 flex justify-end gap-3">
          <button
            @click="rejectModalOpen = false"
            class="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 text-sm"
          >
            取消
          </button>
          <button
            @click="handleReject"
            class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"
          >
            确认拒绝
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
