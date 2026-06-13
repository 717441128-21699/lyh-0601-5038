import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Station } from '../types/user'
import { stations } from '../mock/users'

export const useSettingsStore = defineStore('settings', () => {
  const currentStationId = ref<string>('all')
  const allStations = ref<Station[]>(stations)

  const currentStation = computed(() => {
    if (currentStationId.value === 'all') return null
    return allStations.value.find(s => s.id === currentStationId.value) || null
  })

  function setCurrentStation(stationId: string) {
    currentStationId.value = stationId
    localStorage.setItem('current_station', stationId)
  }

  function loadSettings() {
    const savedStation = localStorage.getItem('current_station')
    if (savedStation) {
      currentStationId.value = savedStation
    }
  }

  const systemRules = ref({
    lockHours: 72,
    medicalEscalateHours: 2,
    volunteerReminderHours: 24,
    autoSchedule: true,
    lowStockAlert: true
  })

  function updateRules(rules: typeof systemRules.value) {
    systemRules.value = { ...systemRules.value, ...rules }
  }

  return {
    currentStationId,
    allStations,
    currentStation,
    setCurrentStation,
    loadSettings,
    systemRules,
    updateRules
  }
})
