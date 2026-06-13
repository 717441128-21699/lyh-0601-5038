<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMedicalOrderById, updateMedicalOrderStatus } from '../../mock/medical'
import type { MedicalOrder, MedicalRecord } from '../../types/medical'
import { getStatusColor, getStatusText, formatDateTime } from '../../utils/format'
import {
  ArrowLeft,
  Stethoscope,
  AlertTriangle,
  Clock,
  User,
  Building2,
  FileText,
  Pill,
  CheckCircle,
  Send
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const order = ref<MedicalOrder | null>(null)
const loading = ref(true)
const processing = ref(false)

const showRecordForm = ref(false)
const medicalRecord = ref<MedicalRecord>({
  diagnosis: '',
  treatment: '',
  medications: [],
  notes: '',
  veterinarian: '',
  date: ''
})

const newMedication = ref({
  name: '',
  dosage: '',
  frequency: '',
  duration: ''
})

async function loadData() {
  loading.value = true
  try {
    const id = route.params.id as string
    const data = await getMedicalOrderById(id)
    order.value = data
  } finally {
    loading.value = false
  }
}

function goBack() {
  router.back()
}

function getPriorityColor(priority: string) {
  const colors = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    low: 'bg-green-100 text-green-700 border-green-200'
  }
  return colors[priority as keyof typeof colors] || ''
}

function getTypeIcon(type: string) {
  const icons: Record<string, any> = {
    emergency: AlertTriangle,
    routine: Stethoscope,
    vaccination: Pill,
    surgery: Stethoscope
  }
  return icons[type] || Stethoscope
}

async function startTreatment() {
  if (!order.value) return
  processing.value = true
  try {
    const result = await updateMedicalOrderStatus(order.value.id, 'in_progress')
    if (result) {
      order.value = result
    }
  } finally {
    processing.value = false
  }
}

function openRecordForm() {
  showRecordForm.value = true
  medicalRecord.value = {
    diagnosis: '',
    treatment: '',
    medications: [],
    notes: '',
    veterinarian: '',
    date: new Date().toISOString().split('T')[0]
  }
}

function addMedication() {
  if (!newMedication.value.name) return
  medicalRecord.value.medications.push({ ...newMedication.value })
  newMedication.value = { name: '', dosage: '', frequency: '', duration: '' }
}

function removeMedication(index: number) {
  medicalRecord.value.medications.splice(index, 1)
}

async function submitRecord() {
  if (!order.value || !medicalRecord.value.diagnosis) {
    alert('请填写诊断结果')
    return
  }

  processing.value = true
  try {
    const result = await updateMedicalOrderStatus(
      order.value.id,
      'completed',
      medicalRecord.value
    )
    if (result) {
      order.value = result
      showRecordForm.value = false
      alert('医疗记录已提交')
    }
  } finally {
    processing.value = false
  }
}

async function escalateOrder() {
  if (!confirm('确定要将此工单升级给站长处理吗？')) return
  if (!order.value) return

  processing.value = true
  try {
    const result = await updateMedicalOrderStatus(order.value.id, 'escalated')
    if (result) {
      order.value = result
      alert('工单已升级')
    }
  } finally {
    processing.value = false
  }
}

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
        <h1 class="text-2xl font-bold text-gray-800">工单详情</h1>
        <p class="text-gray-500 text-sm mt-0.5">医疗工单信息和处置记录</p>
      </div>
    </div>

    <div v-if="loading" class="bg-white rounded-xl p-8 shadow-sm animate-pulse">
      <div class="h-6 bg-gray-100 rounded w-1/3 mb-4"></div>
      <div class="h-4 bg-gray-100 rounded w-2/3 mb-2"></div>
      <div class="h-4 bg-gray-100 rounded w-1/2"></div>
    </div>

    <div v-else-if="!order" class="text-center py-16 bg-white rounded-xl">
      <Stethoscope class="w-16 h-16 mx-auto text-gray-300 mb-4" />
      <p class="text-gray-500">未找到该工单</p>
    </div>

    <template v-else>
      <div class="bg-white rounded-xl shadow-sm overflow-hidden">
        <div class="p-6 border-b border-gray-50">
          <div class="flex items-start justify-between">
            <div class="flex items-start gap-4">
              <div :class="[
                'w-14 h-14 rounded-xl flex items-center justify-center',
                order.type === 'emergency' ? 'bg-red-100' : 'bg-blue-100'
              ]">
                <component
                  :is="getTypeIcon(order.type)"
                  :class="['w-7 h-7', order.type === 'emergency' ? 'text-red-500' : 'text-blue-500']"
                />
              </div>
              <div>
                <h2 class="text-xl font-semibold text-gray-800">{{ order.title }}</h2>
                <div class="flex items-center gap-3 mt-2">
                  <span :class="['px-2.5 py-1 text-xs font-medium rounded-full', getStatusColor(order.status)]">
                    {{ getStatusText(order.status) }}
                  </span>
                  <span :class="['px-2.5 py-1 text-xs font-medium rounded-full border', getPriorityColor(order.priority)]">
                    {{ getStatusText(order.priority) }}优先级
                  </span>
                  <span class="text-sm text-gray-500">{{ getStatusText(order.type) }}</span>
                </div>
              </div>
            </div>

            <div class="flex gap-2">
              <button
                v-if="order.status === 'pending'"
                @click="startTreatment"
                :disabled="processing"
                class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm transition-colors"
              >
                开始处理
              </button>
              <button
                v-if="order.status === 'in_progress'"
                @click="openRecordForm"
                :disabled="processing"
                class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm transition-colors flex items-center gap-2"
              >
                <CheckCircle class="w-4 h-4" />
                完成治疗
              </button>
              <button
                v-if="order.status !== 'completed' && order.status !== 'escalated'"
                @click="escalateOrder"
                :disabled="processing"
                class="px-4 py-2 border border-red-200 text-red-500 rounded-lg hover:bg-red-50 text-sm transition-colors"
              >
                升级站长
              </button>
            </div>
          </div>
        </div>

        <div class="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <span class="text-sm text-gray-500">动物名称</span>
            <p class="font-medium text-gray-800 mt-1">{{ order.animalName }}</p>
          </div>
          <div>
            <span class="text-sm text-gray-500">所属站点</span>
            <p class="font-medium text-gray-800 mt-1 flex items-center gap-1">
              <Building2 class="w-4 h-4 text-gray-400" />
              {{ order.stationName }}
            </p>
          </div>
          <div>
            <span class="text-sm text-gray-500">创建人</span>
            <p class="font-medium text-gray-800 mt-1 flex items-center gap-1">
              <User class="w-4 h-4 text-gray-400" />
              {{ order.createdBy }}
            </p>
          </div>
          <div>
            <span class="text-sm text-gray-500">创建时间</span>
            <p class="font-medium text-gray-800 mt-1 flex items-center gap-1">
              <Clock class="w-4 h-4 text-gray-400" />
              {{ formatDateTime(order.createdAt) }}
            </p>
          </div>
          <div v-if="order.startedAt">
            <span class="text-sm text-gray-500">开始时间</span>
            <p class="font-medium text-gray-800 mt-1">{{ formatDateTime(order.startedAt) }}</p>
          </div>
          <div v-if="order.completedAt">
            <span class="text-sm text-gray-500">完成时间</span>
            <p class="font-medium text-gray-800 mt-1">{{ formatDateTime(order.completedAt) }}</p>
          </div>
          <div v-if="order.escalatedAt">
            <span class="text-sm text-gray-500">升级时间</span>
            <p class="font-medium text-red-500 mt-1">{{ formatDateTime(order.escalatedAt) }}</p>
          </div>
          <div v-if="order.assignedName">
            <span class="text-sm text-gray-500">主治兽医</span>
            <p class="font-medium text-gray-800 mt-1">{{ order.assignedName }}</p>
          </div>
        </div>

        <div class="px-6 pb-6">
          <h4 class="text-sm font-medium text-gray-700 mb-2">工单描述</h4>
          <p class="text-gray-600 bg-gray-50 rounded-lg p-4">{{ order.description }}</p>
        </div>
      </div>

      <div v-if="order.medicalRecord" class="bg-white rounded-xl p-6 shadow-sm">
        <h3 class="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FileText class="w-5 h-5 text-orange-500" />
          医疗记录
        </h3>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <span class="text-sm text-gray-500">诊断结果</span>
            <p class="font-medium text-gray-800 mt-1">{{ order.medicalRecord.diagnosis }}</p>
          </div>
          <div>
            <span class="text-sm text-gray-500">治疗方案</span>
            <p class="font-medium text-gray-800 mt-1">{{ order.medicalRecord.treatment }}</p>
          </div>
          <div>
            <span class="text-sm text-gray-500">主治医师</span>
            <p class="font-medium text-gray-800 mt-1">{{ order.medicalRecord.veterinarian }}</p>
          </div>
          <div>
            <span class="text-sm text-gray-500">治疗日期</span>
            <p class="font-medium text-gray-800 mt-1">{{ order.medicalRecord.date }}</p>
          </div>
        </div>

        <div v-if="order.medicalRecord.medications.length > 0" class="mt-6">
          <h4 class="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <Pill class="w-4 h-4" />
            用药记录
          </h4>
          <div class="bg-gray-50 rounded-lg overflow-hidden">
            <table class="w-full text-sm">
              <thead class="bg-gray-100">
                <tr>
                  <th class="text-left py-2 px-4 font-medium text-gray-600">药品名称</th>
                  <th class="text-left py-2 px-4 font-medium text-gray-600">剂量</th>
                  <th class="text-left py-2 px-4 font-medium text-gray-600">频次</th>
                  <th class="text-left py-2 px-4 font-medium text-gray-600">疗程</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(med, idx) in order.medicalRecord.medications"
                  :key="idx"
                  class="border-t border-gray-100"
                >
                  <td class="py-2 px-4 text-gray-800">{{ med.name }}</td>
                  <td class="py-2 px-4 text-gray-600">{{ med.dosage }}</td>
                  <td class="py-2 px-4 text-gray-600">{{ med.frequency }}</td>
                  <td class="py-2 px-4 text-gray-600">{{ med.duration }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-if="order.medicalRecord.notes" class="mt-6">
          <h4 class="text-sm font-medium text-gray-700 mb-2">备注</h4>
          <p class="text-gray-600 bg-gray-50 rounded-lg p-4">{{ order.medicalRecord.notes }}</p>
        </div>
      </div>

      <div v-if="showRecordForm" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" @click.self="showRecordForm = false">
        <div class="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div class="p-5 border-b border-gray-50">
            <h3 class="font-semibold text-gray-800">填写医疗记录</h3>
          </div>

          <div class="p-5 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">诊断结果 <span class="text-red-500">*</span></label>
              <input
                v-model="medicalRecord.diagnosis"
                type="text"
                placeholder="请输入诊断结果"
                class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">治疗方案</label>
              <textarea
                v-model="medicalRecord.treatment"
                rows="3"
                placeholder="请输入治疗方案"
                class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none resize-none"
              ></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">用药记录</label>
              <div class="space-y-2 mb-3">
                <div
                  v-for="(med, idx) in medicalRecord.medications"
                  :key="idx"
                  class="flex items-center gap-2 text-sm bg-gray-50 rounded-lg px-3 py-2"
                >
                  <span class="flex-1">{{ med.name }}</span>
                  <span class="text-gray-500">{{ med.dosage }} / {{ med.frequency }} / {{ med.duration }}</span>
                  <button @click="removeMedication(idx)" class="text-red-400 hover:text-red-500">
                    删除
                  </button>
                </div>
              </div>
              <div class="flex gap-2">
                <input
                  v-model="newMedication.name"
                  type="text"
                  placeholder="药品名称"
                  class="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                />
                <input
                  v-model="newMedication.dosage"
                  type="text"
                  placeholder="剂量"
                  class="w-20 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                />
                <input
                  v-model="newMedication.frequency"
                  type="text"
                  placeholder="频次"
                  class="w-20 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                />
                <button
                  @click="addMedication"
                  class="px-3 py-2 bg-orange-500 text-white rounded-lg text-sm hover:bg-orange-600"
                >
                  添加
                </button>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">主治医师</label>
              <input
                v-model="medicalRecord.veterinarian"
                type="text"
                placeholder="请输入主治医师姓名"
                class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
              <textarea
                v-model="medicalRecord.notes"
                rows="2"
                placeholder="其他备注信息"
                class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none resize-none"
              ></textarea>
            </div>
          </div>

          <div class="p-5 border-t border-gray-50 flex justify-end gap-3">
            <button
              @click="showRecordForm = false"
              class="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 text-sm"
            >
              取消
            </button>
            <button
              @click="submitRecord"
              :disabled="processing"
              class="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 text-sm flex items-center gap-2"
            >
              <Send class="w-4 h-4" />
              提交记录
            </button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
