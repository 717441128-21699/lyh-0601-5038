<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { getAnimalById } from '../../mock/animals'
import type { Animal } from '../../types/animal'
import { getStatusColor, getStatusText, formatDate, formatDateTime } from '../../utils/format'
import {
  ArrowLeft,
  PawPrint,
  Calendar,
  MapPin,
  Scale,
  Clock,
  FileText,
  Heart,
  QrCode,
  Syringe,
  Stethoscope,
  Scissors
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const animal = ref<Animal | null>(null)
const loading = ref(true)

async function loadData() {
  loading.value = true
  try {
    const id = route.params.id as string
    const data = await getAnimalById(id)
    animal.value = data
  } finally {
    loading.value = false
  }
}

function goBack() {
  router.back()
}

function canAdopt() {
  return animal.value?.status === 'adoptable' && authStore.hasPermission(['adopter', 'station_master', 'headquarters'])
}

function goToAdopt() {
  router.push({ path: '/adoptions/apply', query: { animalId: animal.value?.id } })
}

const healthRecordTypeMap = computed(() => ({
  checkup: { icon: Stethoscope, label: '体检' },
  vaccination: { icon: Syringe, label: '疫苗' },
  treatment: { icon: Heart, label: '治疗' },
  surgery: { icon: Scissors, label: '手术' }
}))

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-4">
      <button
        @click="goBack"
        class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <ArrowLeft class="w-5 h-5 text-gray-600" />
      </button>
      <div>
        <h1 class="text-2xl font-bold text-gray-800">动物详情</h1>
        <p class="text-gray-500 text-sm mt-0.5">电子档案信息</p>
      </div>
    </div>

    <div v-if="loading" class="animate-pulse space-y-6">
      <div class="bg-white rounded-xl h-64"></div>
      <div class="bg-white rounded-xl h-80"></div>
    </div>

    <div v-else-if="!animal" class="text-center py-16 bg-white rounded-xl">
      <PawPrint class="w-16 h-16 mx-auto text-gray-300 mb-4" />
      <p class="text-gray-500">未找到该动物信息</p>
    </div>

    <template v-else>
      <div class="bg-white rounded-xl shadow-sm overflow-hidden">
        <div class="flex flex-col md:flex-row">
          <div class="w-full md:w-80 h-64 md:h-auto bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center relative">
            <PawPrint class="w-24 h-24 text-orange-300" />
            <span
              :class="[
                'absolute top-4 left-4 px-3 py-1 text-sm font-medium rounded-full',
                getStatusColor(animal.status)
              ]"
            >
              {{ getStatusText(animal.status) }}
            </span>
          </div>

          <div class="flex-1 p-6">
            <div class="flex items-start justify-between">
              <div>
                <h2 class="text-2xl font-bold text-gray-800">{{ animal.name }}</h2>
                <div class="flex items-center gap-3 mt-2">
                  <span class="text-sm text-gray-500 font-mono flex items-center gap-1">
                    <QrCode class="w-4 h-4" />
                    {{ animal.uniqueCode }}
                  </span>
                  <span
                    :class="[
                      'px-2 py-0.5 text-xs rounded-full',
                      getStatusColor(animal.healthStatus)
                    ]"
                  >
                    {{ getStatusText(animal.healthStatus) }}
                  </span>
                </div>
              </div>

              <button
                v-if="canAdopt()"
                @click="goToAdopt"
                class="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all text-sm font-medium flex items-center gap-2"
              >
                <Heart class="w-4 h-4" />
                申请领养
              </button>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div class="bg-gray-50 rounded-lg p-3">
                <div class="text-xs text-gray-500 mb-1">品种</div>
                <div class="font-medium text-gray-800">{{ animal.breed }}</div>
              </div>
              <div class="bg-gray-50 rounded-lg p-3">
                <div class="text-xs text-gray-500 mb-1">年龄</div>
                <div class="font-medium text-gray-800">{{ animal.age }} {{ getStatusText(animal.ageUnit) }}</div>
              </div>
              <div class="bg-gray-50 rounded-lg p-3">
                <div class="text-xs text-gray-500 mb-1">性别</div>
                <div class="font-medium text-gray-800">{{ getStatusText(animal.gender) }}</div>
              </div>
              <div class="bg-gray-50 rounded-lg p-3">
                <div class="text-xs text-gray-500 mb-1">体重</div>
                <div class="font-medium text-gray-800">{{ animal.weight }} kg</div>
              </div>
            </div>

            <div class="mt-6">
              <div class="text-sm text-gray-500 mb-2">性格特点</div>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="trait in animal.personality"
                  :key="trait"
                  class="px-3 py-1 bg-orange-50 text-orange-600 text-sm rounded-full"
                >
                  {{ trait }}
                </span>
              </div>
            </div>

            <div class="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 md:grid-cols-3 gap-4">
              <div class="flex items-center gap-2 text-sm text-gray-600">
                <MapPin class="w-4 h-4 text-gray-400" />
                <span>{{ animal.stationName }}</span>
              </div>
              <div class="flex items-center gap-2 text-sm text-gray-600">
                <Calendar class="w-4 h-4 text-gray-400" />
                <span>入站: {{ formatDate(animal.intakeDate) }}</span>
              </div>
              <div class="flex items-center gap-2 text-sm text-gray-600">
                <Scale class="w-4 h-4 text-gray-400" />
                <span>毛色: {{ animal.color }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white rounded-xl p-5 shadow-sm">
          <h3 class="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FileText class="w-5 h-5 text-orange-500" />
            动物简介
          </h3>
          <p class="text-gray-600 leading-relaxed">{{ animal.description }}</p>
        </div>

        <div class="bg-white rounded-xl p-5 shadow-sm">
          <h3 class="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Clock class="w-5 h-5 text-orange-500" />
            状态信息
          </h3>
          <div class="space-y-3">
            <div class="flex justify-between items-center py-2 border-b border-gray-50">
              <span class="text-gray-500 text-sm">当前状态</span>
              <span :class="['px-2 py-1 text-xs rounded-full', getStatusColor(animal.status)]">
                {{ getStatusText(animal.status) }}
              </span>
            </div>
            <div class="flex justify-between items-center py-2 border-b border-gray-50">
              <span class="text-gray-500 text-sm">健康状况</span>
              <span :class="['px-2 py-1 text-xs rounded-full', getStatusColor(animal.healthStatus)]">
                {{ getStatusText(animal.healthStatus) }}
              </span>
            </div>
            <div class="flex justify-between items-center py-2 border-b border-gray-50">
              <span class="text-gray-500 text-sm">动物种类</span>
              <span class="text-gray-700 text-sm">{{ getStatusText(animal.species) }}</span>
            </div>
            <div class="flex justify-between items-center py-2">
              <span class="text-gray-500 text-sm">入站时间</span>
              <span class="text-gray-700 text-sm">{{ formatDate(animal.intakeDate) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm">
        <h3 class="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Stethoscope class="w-5 h-5 text-orange-500" />
          健康记录
        </h3>

        <div v-if="animal.healthRecords.length === 0" class="text-center py-8 text-gray-500">
          暂无健康记录
        </div>

        <div v-else class="relative">
          <div class="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-100"></div>
          <div class="space-y-6">
            <div
              v-for="record in animal.healthRecords"
              :key="record.id"
              class="relative flex gap-4 pl-10"
            >
              <div class="absolute left-3 top-0.5 w-5 h-5 bg-white border-2 border-orange-400 rounded-full flex items-center justify-center">
                <div class="w-2 h-2 bg-orange-400 rounded-full"></div>
              </div>
              <div class="flex-1 bg-gray-50 rounded-lg p-4">
                <div class="flex items-center justify-between mb-2">
                  <div class="flex items-center gap-2">
                    <component
                      :is="healthRecordTypeMap[record.type].icon"
                      class="w-4 h-4 text-orange-500"
                    />
                    <span class="font-medium text-gray-800 text-sm">
                      {{ healthRecordTypeMap[record.type].label }}
                    </span>
                  </div>
                  <span class="text-xs text-gray-500">{{ formatDate(record.date) }}</span>
                </div>
                <p class="text-sm text-gray-600">{{ record.description }}</p>
                <p class="text-xs text-gray-400 mt-2">主治医师：{{ record.veterinarian }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
