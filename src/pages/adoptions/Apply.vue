<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getAdoptableAnimals, getAnimalById } from '../../mock/animals'
import { submitAdoptionApplication, calculateMatchScore } from '../../mock/adoptions'
import type { Animal } from '../../types/animal'
import type { AdoptionApplyForm } from '../../types/adoption'
import { getStatusText } from '../../utils/format'
import {
  ArrowLeft,
  Heart,
  Send,
  PawPrint,
  Home,
  Users,
  Clock,
  Sparkles
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const calculating = ref(false)
const animals = ref<Animal[]>([])
const selectedAnimal = ref<Animal | null>(null)
const matchScore = ref(0)

const form = reactive<AdoptionApplyForm>({
  animalId: '',
  applicantName: '',
  applicantPhone: '',
  applicantAddress: '',
  hasExperience: false,
  housingType: '',
  householdSize: 1,
  reason: ''
})

const housingOptions = ['公寓', '别墅', '普通住宅', '复式', '平房']

async function loadAnimals() {
  const result = await getAdoptableAnimals()
  animals.value = result

  const animalId = route.query.animalId as string
  if (animalId) {
    form.animalId = animalId
    const animal = await getAnimalById(animalId)
    selectedAnimal.value = animal
    if (animal) {
      calculateScore()
    }
  }
}

async function onAnimalChange() {
  if (form.animalId) {
    const animal = animals.value.find(a => a.id === form.animalId)
    selectedAnimal.value = animal || null
    calculateScore()
  } else {
    selectedAnimal.value = null
    matchScore.value = 0
  }
}

async function calculateScore() {
  if (!selectedAnimal.value) return
  calculating.value = true
  try {
    const score = await calculateMatchScore(selectedAnimal.value.personality, form)
    matchScore.value = score
  } finally {
    calculating.value = false
  }
}

async function handleSubmit() {
  if (!form.animalId || !form.applicantName || !form.applicantPhone) {
    alert('请填写必填信息')
    return
  }

  loading.value = true
  try {
    const result = await submitAdoptionApplication(form)
    alert('申请提交成功！请等待审核')
    router.push('/adoptions')
  } catch (e) {
    alert('提交失败，请重试')
  } finally {
    loading.value = false
  }
}

function goBack() {
  router.back()
}

const scoreLevel = computed(() => {
  if (matchScore.value >= 90) return { text: '非常匹配', color: 'text-green-600', bgColor: 'bg-green-50' }
  if (matchScore.value >= 75) return { text: '较为匹配', color: 'text-blue-600', bgColor: 'bg-blue-50' }
  if (matchScore.value >= 60) return { text: '一般匹配', color: 'text-yellow-600', bgColor: 'bg-yellow-50' }
  return { text: '匹配度较低', color: 'text-gray-600', bgColor: 'bg-gray-50' }
})

onMounted(() => {
  loadAnimals()
})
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
        <h1 class="text-2xl font-bold text-gray-800">提交领养申请</h1>
        <p class="text-gray-500 text-sm mt-0.5">填写领养申请表单</p>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm">
      <div class="p-6 border-b border-gray-50">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
            <Heart class="w-5 h-5 text-pink-500" />
          </div>
          <div>
            <h2 class="font-semibold text-gray-800">领养申请</h2>
            <p class="text-sm text-gray-500">请认真填写以下信息，我们将根据条件进行匹配</p>
          </div>
        </div>
      </div>

      <div class="p-6 space-y-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            选择动物 <span class="text-red-500">*</span>
          </label>
          <select
            v-model="form.animalId"
            @change="onAnimalChange"
            class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
          >
            <option value="">请选择要领养的动物</option>
            <option v-for="animal in animals" :key="animal.id" :value="animal.id">
              {{ animal.name }} - {{ animal.breed }} ({{ animal.uniqueCode }})
            </option>
          </select>
        </div>

        <div v-if="selectedAnimal" class="bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl p-5">
          <div class="flex items-start gap-4">
            <div class="w-16 h-16 bg-white rounded-lg flex items-center justify-center shadow-sm">
              <PawPrint class="w-8 h-8 text-orange-300" />
            </div>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <h3 class="font-semibold text-gray-800">{{ selectedAnimal.name }}</h3>
                <span class="px-2 py-0.5 text-xs bg-white text-orange-600 rounded-full">
                  {{ getStatusText(selectedAnimal.species) }}
                </span>
              </div>
              <p class="text-sm text-gray-600 mt-1">
                {{ selectedAnimal.breed }} · {{ selectedAnimal.age }}{{ getStatusText(selectedAnimal.ageUnit) }} · {{ getStatusText(selectedAnimal.gender) }}
              </p>
              <div class="flex flex-wrap gap-1.5 mt-2">
                <span
                  v-for="trait in selectedAnimal.personality"
                  :key="trait"
                  class="px-2 py-0.5 text-xs bg-white/80 text-gray-600 rounded-full"
                >
                  {{ trait }}
                </span>
              </div>
            </div>

            <div class="text-center">
              <div class="text-2xl font-bold text-orange-500">
                {{ matchScore }}%
              </div>
              <div :class="['text-xs mt-1', scoreLevel.color]">
                {{ scoreLevel.text }}
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              申请人姓名 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.applicantName"
              type="text"
              placeholder="请输入姓名"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              联系电话 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.applicantPhone"
              type="tel"
              placeholder="请输入手机号"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            <Home class="w-4 h-4 inline mr-1.5" />
            居住地址
          </label>
          <input
            v-model="form.applicantAddress"
            type="text"
            placeholder="请输入详细居住地址"
            class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
          />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              住房类型
            </label>
            <select
              v-model="form.housingType"
              @change="calculateScore"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            >
              <option value="">请选择</option>
              <option v-for="opt in housingOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              <Users class="w-4 h-4 inline mr-1.5" />
              家庭人数
            </label>
            <input
              v-model.number="form.householdSize"
              type="number"
              min="1"
              class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              <Sparkles class="w-4 h-4 inline mr-1.5" />
              养宠经验
            </label>
            <div class="flex items-center gap-4 h-[42px]">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="form.hasExperience" :value="true" @change="calculateScore" class="text-orange-500" />
                <span class="text-sm text-gray-700">有</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="form.hasExperience" :value="false" @change="calculateScore" class="text-orange-500" />
                <span class="text-sm text-gray-700">无</span>
              </label>
            </div>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1.5">
            领养理由
          </label>
          <textarea
            v-model="form.reason"
            @input="calculateScore"
            rows="4"
            placeholder="请简要描述您的领养理由..."
            class="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none transition-all resize-none"
          ></textarea>
        </div>

        <div class="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h4 class="font-medium text-amber-800 text-sm mb-2">温馨提示</h4>
          <ul class="text-sm text-amber-700 space-y-1 list-disc list-inside">
            <li>申请提交后，救助站工作人员会在3个工作日内进行审核</li>
            <li>审核通过后，动物将为您保留72小时，请及时办理领养手续</li>
            <li>如审核未通过，您可以申请其他动物或加入候补名单</li>
            <li>请确保填写信息真实有效，虚假信息将影响您的领养资格</li>
          </ul>
        </div>
      </div>

      <div class="p-6 border-t border-gray-50 flex justify-end gap-3">
        <button
          @click="goBack"
          class="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
        >
          取消
        </button>
        <button
          @click="handleSubmit"
          :disabled="loading"
          class="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 flex items-center gap-2"
        >
          <Send class="w-4 h-4" />
          {{ loading ? '提交中...' : '提交申请' }}
        </button>
      </div>
    </div>
  </div>
</template>
