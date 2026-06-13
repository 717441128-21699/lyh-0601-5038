<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSettingsStore } from '../../stores/settings'
import { createMedicalOrder } from '../../mock/medical'
import { getAdoptableAnimals } from '../../mock/animals'
import type { Animal } from '../../types/animal'
import type { CreateMedicalOrderForm, MedicalOrderType, MedicalPriority } from '../../types/medical'
import { getStatusText } from '../../utils/format'
import {
  ArrowLeft,
  Stethoscope,
  Save,
  X
} from 'lucide-vue-next'

const router = useRouter()
const settingsStore = useSettingsStore()

const loading = ref(false)
const animals = ref<Animal[]>([])

const form = reactive<CreateMedicalOrderForm>({
  animalId: '',
  type: 'routine',
  priority: 'medium',
  title: '',
  description: ''
})

const typeOptions: { value: MedicalOrderType; label: string }[] = [
  { value: 'emergency', label: '急诊' },
  { value: 'routine', label: '常规' },
  { value: 'vaccination', label: '疫苗' },
  { value: 'surgery', label: '手术' }
]

const priorityOptions: { value: MedicalPriority; label: string }[] = [
  { value: 'high', label: '紧急' },
  { value: 'medium', label: '中等' },
  { value: 'low', label: '一般' }
]

async function loadAnimals() {
  const result = await getAdoptableAnimals()
  animals.value = result
}

async function handleSubmit() {
  if (!form.animalId || !form.title || !form.description) {
    alert('请填写完整信息')
    return
  }

  loading.value = true
  try {
    const result = await createMedicalOrder(form)
    alert('工单创建成功！')
    router.push(`/medical/${result.id}`)
  } catch (e) {
    alert('创建失败，请重试')
  } finally {
    loading.value = false
  }
}

function goBack() {
  router.back()
}

onMounted(() => {
  loadAnimals()
})
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="flex items-center gap-4">
      <button
        @click="goBack"
        class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <ArrowLeft class="w-5 h-5 text-gray-600" />
      </button>
      <div>
        <h1 class="text-2xl font-bold text-gray-800">创建医疗工单</h1>
        <p class="text-gray-500 text-sm mt-0.5">创建新的动物医疗工单</p>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm">
      <div class="p-6 border-b border-gray-50">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Stethoscope class="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <h2 class="font-semibold text-gray-800">工单信息</h2>
            <p class="text-sm text-gray-500">请填写工单的基本信息</p>
          </div>
        </div>
      </div>

      <div class="p-6 space-y-5">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            选择动物 <span class="text-red-500">*</span>
          </label>
          <select
            v-model="form.animalId"
            class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
          >
            <option value="">请选择动物</option>
            <option v-for="animal in animals" :key="animal.id" :value="animal.id">
              {{ animal.name }} - {{ animal.breed }} ({{ animal.uniqueCode }})
            </option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            工单标题 <span class="text-red-500">*</span>
          </label>
          <input
            v-model="form.title"
            type="text"
            placeholder="请输入工单标题"
            class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
          />
        </div>

        <div class="grid grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              工单类型
            </label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="opt in typeOptions"
                :key="opt.value"
                @click="form.type = opt.value"
                :class="[
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all border',
                  form.type === opt.value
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
              优先级
            </label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="opt in priorityOptions"
                :key="opt.value"
                @click="form.priority = opt.value"
                :class="[
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all border',
                  form.priority === opt.value
                    ? opt.value === 'high'
                      ? 'bg-red-50 border-red-400 text-red-600'
                      : opt.value === 'medium'
                      ? 'bg-yellow-50 border-yellow-400 text-yellow-600'
                      : 'bg-green-50 border-green-400 text-green-600'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                ]"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            病情描述 <span class="text-red-500">*</span>
          </label>
          <textarea
            v-model="form.description"
            rows="5"
            placeholder="请详细描述动物的病情和症状..."
            class="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all resize-none"
          ></textarea>
        </div>

        <div v-if="form.priority === 'high'" class="bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 class="font-medium text-red-800 text-sm">紧急工单提示</h4>
          <p class="text-sm text-red-700 mt-1">
            紧急工单将优先分配医疗资源，如2小时内未处理将自动升级给站长处理。
          </p>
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
          {{ loading ? '提交中...' : '创建工单' }}
        </button>
      </div>
    </div>
  </div>
</template>
