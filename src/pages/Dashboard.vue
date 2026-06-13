<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import * as echarts from 'echarts'
import { useSettingsStore } from '../stores/settings'
import {
  PawPrint,
  Heart,
  Users,
  Stethoscope,
  Package,
  RefreshCw,
  Download,
  Filter,
  TrendingUp,
  TrendingDown,
  Clock,
  Building2
} from 'lucide-vue-next'
import {
  getDashboardStats,
  getStationStatsList,
  getAdoptionTrend,
  getAnimalSpeciesDistribution,
  getVolunteerTrend,
  getMedicalStats,
  type DashboardStats,
  type StationStats,
  type ChartData
} from '../mock/dashboard'
import { getStatusText } from '../utils/format'

const settingsStore = useSettingsStore()

const stats = ref<DashboardStats | null>(null)
const stationStats = ref<StationStats[]>([])
const adoptionTrend = ref<ChartData | null>(null)
const speciesDistribution = ref<ChartData | null>(null)
const volunteerTrend = ref<ChartData | null>(null)
const medicalStats = ref<ChartData | null>(null)

const loading = ref(false)
const lastUpdateTime = ref('')
const refreshInterval = ref<number | null>(null)
const filterVisible = ref(false)

const filters = ref({
  species: 'all',
  stationId: 'all',
  dateRange: '7days'
})

const speciesOptions = [
  { value: 'all', label: '全部种类' },
  { value: 'dog', label: '犬类' },
  { value: 'cat', label: '猫类' },
  { value: 'other', label: '其他' }
]

const dateRangeOptions = [
  { value: '7days', label: '近7天' },
  { value: '30days', label: '近30天' },
  { value: '90days', label: '近90天' }
]

let trendChart: echarts.ECharts | null = null
let speciesChart: echarts.ECharts | null = null
let volunteerChart: echarts.ECharts | null = null
let medicalChart: echarts.ECharts | null = null

async function loadData() {
  loading.value = true
  try {
    const [
      statsData,
      stationData,
      trendData,
      speciesData,
      volunteerData,
      medicalData
    ] = await Promise.all([
      getDashboardStats({
        stationId: filters.value.stationId,
        species: filters.value.species
      }),
      getStationStatsList({ species: filters.value.species }),
      getAdoptionTrend(filters.value.dateRange === '7days' ? 7 : filters.value.dateRange === '30days' ? 30 : 90),
      getAnimalSpeciesDistribution(),
      getVolunteerTrend(filters.value.dateRange === '7days' ? 7 : filters.value.dateRange === '30days' ? 30 : 90),
      getMedicalStats()
    ])

    stats.value = statsData
    stationStats.value = stationData
    adoptionTrend.value = trendData
    speciesDistribution.value = speciesData
    volunteerTrend.value = volunteerData
    medicalStats.value = medicalData

    lastUpdateTime.value = new Date().toLocaleTimeString()

    updateCharts()
  } finally {
    loading.value = false
  }
}

function updateCharts() {
  if (trendChart && adoptionTrend.value) {
    trendChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: adoptionTrend.value.datasets.map(d => d.label), right: 0 },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: adoptionTrend.value.labels,
        axisLine: { lineStyle: { color: '#E5E7EB' } },
        axisLabel: { color: '#6B7280' }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#F3F4F6' } },
        axisLabel: { color: '#6B7280' }
      },
      series: adoptionTrend.value.datasets.map(dataset => ({
        name: dataset.label,
        type: 'line',
        smooth: true,
        data: dataset.data,
        lineStyle: { width: 2, color: dataset.color },
        itemStyle: { color: dataset.color },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: dataset.color + '30' },
            { offset: 1, color: dataset.color + '05' }
          ])
        }
      }))
    })
  }

  if (speciesChart && speciesDistribution.value) {
    speciesChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { orient: 'vertical', right: 10, top: 'center', itemGap: 12 },
      series: [{
        type: 'pie',
        radius: ['50%', '75%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: 'bold' }
        },
        data: speciesDistribution.value.labels.map((label, i) => ({
          value: speciesDistribution.value!.datasets[0].data[i],
          name: label,
          itemStyle: {
            color: ['#FF7A45', '#36B37E', '#6366F1'][i]
          }
        }))
      }]
    })
  }

  if (volunteerChart && volunteerTrend.value) {
    volunteerChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: volunteerTrend.value.datasets.map(d => d.label), right: 0 },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: volunteerTrend.value.labels,
        axisLine: { lineStyle: { color: '#E5E7EB' } },
        axisLabel: { color: '#6B7280' }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#F3F4F6' } },
        axisLabel: { color: '#6B7280' }
      },
      series: volunteerTrend.value.datasets.map((dataset, i) => ({
        name: dataset.label,
        type: 'bar',
        data: dataset.data,
        barWidth: i === 0 ? '35%' : '25%',
        itemStyle: {
          color: dataset.color,
          borderRadius: [4, 4, 0, 0]
        }
      }))
    })
  }

  if (medicalChart && medicalStats.value) {
    medicalChart.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 5,
        radius: '90%',
        axisLine: {
          lineStyle: {
            width: 18,
            color: [
              [0.3, '#EF4444'],
              [0.7, '#F59E0B'],
              [1, '#10B981']
            ]
          }
        },
        pointer: {
          icon: 'path://M2090.36389,615.30999 L2288.80945,1012.06543 C2292.67084,1019.78813 2283.72323,1028 2275.5808,1028 L1905.35596,1028 C1897.21368,1028 1888.21812,1019.81737 1892.11223,1012.06543 L2090.36389,615.30999 Z',
          length: '70%',
          width: 10,
          itemStyle: { color: '#374151' }
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        title: { show: false },
        detail: {
          valueAnimation: true,
          fontSize: 28,
          fontWeight: 'bold',
          color: '#1F2937',
          offsetCenter: [0, '40%'],
          formatter: '{value}%'
        },
        data: [{ value: stats.value?.medicalCompletionRate || 75 }]
      }]
    })
  }
}

function initCharts() {
  const trendEl = document.getElementById('trend-chart')
  const speciesEl = document.getElementById('species-chart')
  const volunteerEl = document.getElementById('volunteer-chart')
  const medicalEl = document.getElementById('medical-chart')

  if (trendEl) trendChart = echarts.init(trendEl)
  if (speciesEl) speciesChart = echarts.init(speciesEl)
  if (volunteerEl) volunteerChart = echarts.init(volunteerEl)
  if (medicalEl) medicalChart = echarts.init(medicalEl)

  window.addEventListener('resize', handleResize)
}

function handleResize() {
  trendChart?.resize()
  speciesChart?.resize()
  volunteerChart?.resize()
  medicalChart?.resize()
}

function startAutoRefresh() {
  refreshInterval.value = window.setInterval(() => {
    loadData()
  }, 10000)
}

function stopAutoRefresh() {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
    refreshInterval.value = null
  }
}

function exportReport() {
  const data = `
流浪动物救助管理平台 - 月度运营报表
生成时间: ${new Date().toLocaleString()}

=== 核心数据 ===
总动物数: ${stats.value?.totalAnimals || 0}
可领养数: ${stats.value?.totalAdoptable || 0}
已领养数: ${stats.value?.totalAdopted || 0}
领养率: ${stats.value?.adoptionRate || 0}%
志愿者人数: ${stats.value?.totalVolunteers || 0}
志愿者出勤率: ${stats.value?.volunteerAttendanceRate || 0}%
医疗工单数: ${stats.value?.totalMedicalOrders || 0}
医疗工单完成率: ${stats.value?.medicalCompletionRate || 0}%
低库存物资数: ${stats.value?.lowStockCount || 0}

=== 各站点数据 ===
${stationStats.value.map(s => `
${s.station.name}:
  - 动物数量: ${s.animalCount}
  - 领养率: ${s.adoptionRate}%
  - 志愿者数: ${s.volunteerCount}
  - 出勤率: ${s.attendanceRate}%
`).join('')}
  `.trim()

  const blob = new Blob([data], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `运营报表_${new Date().toISOString().split('T')[0]}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

function applyFilters() {
  loadData()
  filterVisible.value = false
}

onMounted(() => {
  initCharts()
  loadData()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  speciesChart?.dispose()
  volunteerChart?.dispose()
  medicalChart?.dispose()
})

const statCards = computed(() => {
  if (!stats.value) return []
  return [
    {
      title: '收容动物',
      value: stats.value.totalAnimals,
      unit: '只',
      icon: PawPrint,
      color: 'from-orange-400 to-orange-500',
      bgColor: 'bg-orange-50',
      iconColor: 'text-orange-500',
      trend: '+5.2%',
      trendUp: true
    },
    {
      title: '领养成功率',
      value: stats.value.adoptionRate,
      unit: '%',
      icon: Heart,
      color: 'from-pink-400 to-pink-500',
      bgColor: 'bg-pink-50',
      iconColor: 'text-pink-500',
      trend: '+3.1%',
      trendUp: true
    },
    {
      title: '志愿者人数',
      value: stats.value.totalVolunteers,
      unit: '人',
      icon: Users,
      color: 'from-green-400 to-green-500',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-500',
      trend: '+12.5%',
      trendUp: true
    },
    {
      title: '医疗工单',
      value: stats.value.totalMedicalOrders,
      unit: '单',
      icon: Stethoscope,
      color: 'from-blue-400 to-blue-500',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-500',
      trend: '-2.3%',
      trendUp: false
    },
    {
      title: '库存预警',
      value: stats.value.lowStockCount,
      unit: '项',
      icon: Package,
      color: 'from-red-400 to-red-500',
      bgColor: 'bg-red-50',
      iconColor: 'text-red-500',
      trend: '+1',
      trendUp: false
    },
    {
      title: '志愿者出勤率',
      value: stats.value.volunteerAttendanceRate,
      unit: '%',
      icon: Clock,
      color: 'from-purple-400 to-purple-500',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-500',
      trend: '+1.8%',
      trendUp: true
    }
  ]
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">数据概览</h1>
        <p class="text-gray-500 mt-1">实时监控各救助站运营数据</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="relative">
          <button
            @click="filterVisible = !filterVisible"
            class="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-700 text-sm transition-colors"
          >
            <Filter class="w-4 h-4" />
            筛选
          </button>

          <div
            v-if="filterVisible"
            class="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-100 p-4 z-50"
          >
            <h3 class="font-medium text-gray-800 mb-4">筛选条件</h3>

            <div class="space-y-4">
              <div>
                <label class="block text-sm text-gray-600 mb-1.5">动物种类</label>
                <select
                  v-model="filters.species"
                  class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                >
                  <option v-for="opt in speciesOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>

              <div>
                <label class="block text-sm text-gray-600 mb-1.5">救助站</label>
                <select
                  v-model="filters.stationId"
                  class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                >
                  <option value="all">全部站点</option>
                  <option v-for="station in settingsStore.allStations" :key="station.id" :value="station.id">
                    {{ station.name }}
                  </option>
                </select>
              </div>

              <div>
                <label class="block text-sm text-gray-600 mb-1.5">时间范围</label>
                <select
                  v-model="filters.dateRange"
                  class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 outline-none"
                >
                  <option v-for="opt in dateRangeOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
            </div>

            <div class="flex gap-2 mt-5">
              <button
                @click="filterVisible = false"
                class="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                @click="applyFilters"
                class="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg text-sm hover:bg-orange-600 transition-colors"
              >
                应用
              </button>
            </div>
          </div>
        </div>

        <button
          @click="loadData"
          :disabled="loading"
          class="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-700 text-sm transition-colors disabled:opacity-50"
        >
          <RefreshCw :class="['w-4 h-4', loading ? 'animate-spin' : '']" />
          刷新
        </button>

        <button
          @click="exportReport"
          class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 text-sm transition-all"
        >
          <Download class="w-4 h-4" />
          导出报表
        </button>
      </div>
    </div>

    <div class="flex items-center gap-2 text-sm text-gray-500">
      <Clock class="w-4 h-4" />
      <span>上次更新: {{ lastUpdateTime || '--' }}</span>
      <span class="text-gray-300">|</span>
      <span class="text-green-600 flex items-center gap-1">
        <span class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
        实时更新中（每10秒）
      </span>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <div
        v-for="(card, index) in statCards"
        :key="index"
        class="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between">
          <div :class="['w-10 h-10 rounded-lg flex items-center justify-center', card.bgColor]">
            <component :is="card.icon" :class="['w-5 h-5', card.iconColor]" />
          </div>
          <div :class="['flex items-center gap-1 text-xs', card.trendUp ? 'text-green-600' : 'text-red-500']">
            <TrendingUp v-if="card.trendUp" class="w-3 h-3" />
            <TrendingDown v-else class="w-3 h-3" />
            {{ card.trend }}
          </div>
        </div>
        <div class="mt-4">
          <div class="text-2xl font-bold text-gray-800">
            {{ card.value }}
            <span class="text-sm font-normal text-gray-500">{{ card.unit }}</span>
          </div>
          <div class="text-sm text-gray-500 mt-1">{{ card.title }}</div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-gray-800">入站领养趋势</h3>
          <div class="flex gap-4 text-xs">
            <div class="flex items-center gap-1.5">
              <span class="w-3 h-0.5 bg-orange-500 rounded"></span>
              <span class="text-gray-500">入站数</span>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="w-3 h-0.5 bg-green-500 rounded"></span>
              <span class="text-gray-500">领养数</span>
            </div>
          </div>
        </div>
        <div id="trend-chart" class="h-64"></div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm">
        <h3 class="font-semibold text-gray-800 mb-4">动物种类分布</h3>
        <div id="species-chart" class="h-64"></div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="bg-white rounded-xl p-5 shadow-sm">
        <h3 class="font-semibold text-gray-800 mb-4">志愿者服务趋势</h3>
        <div id="volunteer-chart" class="h-64"></div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm">
        <h3 class="font-semibold text-gray-800 mb-4">医疗工单完成率</h3>
        <div id="medical-chart" class="h-64"></div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm">
        <h3 class="font-semibold text-gray-800 mb-4">医疗工单状态</h3>
        <div class="space-y-4 mt-6">
          <div v-if="medicalStats">
            <div
              v-for="(label, idx) in medicalStats.labels"
              :key="label"
              class="flex items-center justify-between py-2"
            >
              <span class="text-sm text-gray-600">{{ label }}</span>
              <span class="text-sm font-medium text-gray-800">{{ medicalStats.datasets[0].data[idx] }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl p-5 shadow-sm">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-semibold text-gray-800">各站点运营数据</h3>
        <div class="flex items-center gap-1 text-sm text-gray-500">
          <Building2 class="w-4 h-4" />
          共 {{ stationStats.length }} 个站点
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-100">
              <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">救助站</th>
              <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">动物数量</th>
              <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">领养率</th>
              <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">志愿者数</th>
              <th class="text-center py-3 px-4 text-sm font-medium text-gray-500">出勤率</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in stationStats"
              :key="item.station.id"
              class="border-b border-gray-50 hover:bg-gray-50 transition-colors"
            >
              <td class="py-3 px-4">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Building2 class="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <div class="font-medium text-gray-800">{{ item.station.name }}</div>
                    <div class="text-xs text-gray-500">{{ item.station.district }}</div>
                  </div>
                </div>
              </td>
              <td class="text-center py-3 px-4">
                <span class="text-lg font-semibold text-gray-800">{{ item.animalCount }}</span>
                <span class="text-sm text-gray-500">只</span>
              </td>
              <td class="text-center py-3 px-4">
                <div class="flex items-center justify-center gap-2">
                  <div class="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      class="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full"
                      :style="{ width: item.adoptionRate + '%' }"
                    ></div>
                  </div>
                  <span class="text-sm font-medium text-gray-700">{{ item.adoptionRate }}%</span>
                </div>
              </td>
              <td class="text-center py-3 px-4">
                <span class="text-lg font-semibold text-gray-800">{{ item.volunteerCount }}</span>
                <span class="text-sm text-gray-500">人</span>
              </td>
              <td class="text-center py-3 px-4">
                <span :class="[
                  'text-sm font-medium px-2 py-1 rounded-full',
                  item.attendanceRate >= 90 ? 'bg-green-50 text-green-600' :
                  item.attendanceRate >= 70 ? 'bg-yellow-50 text-yellow-600' :
                  'bg-red-50 text-red-600'
                ]">
                  {{ item.attendanceRate }}%
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
