<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useSettingsStore } from '../../stores/settings'
import { registerAnimal } from '../../mock/animals'
import type { AnimalRegisterForm, AnimalSpecies, AnimalGender, AnimalHealthStatus } from '../../types/animal'
import { getStatusText } from '../../utils/format'
import {
  ArrowLeft,
  PawPrint,
  Save,
  X
} from 'lucide-vue-next'

const router = useRouter()
const settingsStore = useSettingsStore()

const loading = ref(false)

const form = reactive<AnimalRegisterForm>({
  name: '',
  species: 'dog',
  breed: '',
  age: 1,
  ageUnit: 'year',
  gender: 'male',
  weight: 0,
  color: '',
  healthStatus: 'healthy',
  personality: [],
  description: '',
  stationId: settingsStore.currentStationId === 'all' ? 'st-001' : settingsStore.currentStationId
})

const personalityOptions = ['温顺', '活泼', '亲人', '独立', '胆小', '好奇', '粘人', '安静', '调皮', '忠诚']

const speciesOptions: { value: AnimalSpecies; label: string }[] = [
  { value: 'dog', label: '犬类' },
  { value: 'cat', label: '猫类' },
  { value: 'other', label: '其他' }
]

const healthOptions: { value: AnimalHealthStatus; label: string }[] = [
  { value: 'healthy', label: '健康' },
  { value: 'sick', label: '生病' },
  { value: 'injured', label: '受伤' },
  { value: 'quarantine', label: '隔离中' }
]

function togglePersonality(trait: string) {
  const index = form.personality.indexOf(trait)
  if (index > -1) {
    form.personality.splice(index, 1)
  } else {
    form.personality.push(trait)
  }
}

async function handleSubmit() {
  if (!form.name || !form.breed) {
    alert('请填写完整信息')
    return
  }

  loading.value = true
  try {
    const result = await registerAnimal(form)
    alert(`登记成功！唯一编号：${result.uniqueCode}`)
    router.push(`/animals/${result.id}`)
  } catch (e) {
    alert('登记失败，请重试')
  } finally {
    loading.value = false
  }
}

function goBack() {
  router.back()
}
</script>

<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <div class="flex items-center gap-4">
      <button
        @click="goBack"
        class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <ArrowLeft class="w-5 h-5 text-gray-600" />
      </button>
      <div>
        <h1 class="text-2xl font-bold text-gray-800">动物入站登记</h1>
        <p class="text-gray-500 text-sm mt-0.5">录入新救助动物的基本信息</p>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm">
      <div class="p-6 border-b border-gray-50">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
            <PawPrint class="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <h2 class="font-semibold text-gray-800">基本信息</h2>
            <p class="text-sm text-gray-500">填写动物的基本档案信息</p>
          </div>
        </div>
      </div>

      <div class="p-6 space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              动物名称 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.name"
              type="text"
              placeholder="请输入动物名称"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              所属救助站
            </label>
            <select
              v-model="form.stationId"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            >
              <option
                v-for="station in settingsStore.allStations"
                :key="station.id"
                :value="station.id"
              >
                {{ station.name }}
              </option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              动物种类
            </label>
            <select
              v-model="form.species"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            >
              <option v-for="opt in speciesOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              品种 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.breed"
              type="text"
              placeholder="请输入品种"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              性别
            </label>
            <div class="flex gap-2 h-[42px] items-center">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="form.gender" value="male" class="text-orange-500" />
                <span class="text-sm text-gray-700">公</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="form.gender" value="female" class="text-orange-500" />
                <span class="text-sm text-gray-700">母</span>
              </label>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              年龄
            </label>
            <input
              v-model.number="form.age"
              type="number"
              min="0"
              placeholder="年龄"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              单位
            </label>
            <select
              v-model="form.ageUnit"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            >
              <option value="day">天</option>
              <option value="month">月</option>
              <option value="year">岁</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              体重 (kg)
            </label>
            <input
              v-model.number="form.weight"
              type="number"
              step="0.1"
              min="0"
              placeholder="体重"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              毛色
            </label>
            <input
              v-model="form.color"
              type="text"
              placeholder="毛色"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            健康状况
          </label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="opt in healthOptions"
              :key="opt.value"
              @click="form.healthStatus = opt.value"
              :class="[
                'px-4 py-2 rounded-lg text-sm font-medium transition-all border',
                form.healthStatus === opt.value
                  ? 'bg-orange-50 border-orange-400 text-orange-600'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              ]"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            性格特点
          </label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="trait in personalityOptions"
              :key="trait"
              @click="togglePersonality(trait)"
              :class="[
                'px-3 py-1.5 rounded-full text-sm transition-all',
                form.personality.includes(trait)
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              ]"
            >
              {{ trait }}
            </button>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            动物描述
          </label>
          <textarea
            v-model="form.description"
            rows="4"
            placeholder="请输入动物的详细描述..."
            class="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all resize-none"
          ></textarea>
        </div>
      </div>

      <div class="p-6 border-t border-gray-50 flex justify-end gap-3">
        <button
          @click="goBack"
          class="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
        >
          <X class="w-4 h-4" />
          取消
        </button>
        <button
          @click="handleSubmit"
          :disabled="loading"
          class="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 flex items-center gap-2"
        >
          <Save class="w-4 h-4" />
          {{ loading ? '提交中...' : '提交登记' }}
        </button>
      </div>
    </div>
  </div>
</template>
