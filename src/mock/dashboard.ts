import type { Station } from '../types/user'
import { stations } from './users'
import { animals } from './animals'
import { adoptionApplications } from './adoptions'
import { schedules, volunteers } from './volunteers'
import { medicalOrders } from './medical'
import { supplies } from './supplies'

export interface DashboardStats {
  totalAnimals: number
  totalAdoptable: number
  totalAdopted: number
  adoptionRate: number
  totalVolunteers: number
  volunteerAttendanceRate: number
  totalMedicalOrders: number
  medicalCompletionRate: number
  lowStockCount: number
}

export interface StationStats {
  station: Station
  animalCount: number
  adoptionRate: number
  volunteerCount: number
  attendanceRate: number
}

export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    color?: string
  }[]
}

function getStationStats(stationId: string) {
  const stationAnimals = animals.filter(a => a.stationId === stationId)
  const adoptedCount = stationAnimals.filter(a => a.status === 'adopted').length
  const totalCount = stationAnimals.length
  const adoptionRate = totalCount > 0 ? Math.round((adoptedCount / totalCount) * 100) : 0

  const stationVolunteers = volunteers.filter(v => v.stationId === stationId && v.status === 'active')

  const today = new Date().toISOString().split('T')[0]
  const todaySchedules = schedules.filter(s => s.stationId === stationId && s.date === today)
  const checkedInCount = todaySchedules.filter(s => s.status === 'checked_in' || s.status === 'completed').length
  const attendanceRate = todaySchedules.length > 0 ? Math.round((checkedInCount / todaySchedules.length) * 100) : 95

  return {
    animalCount: stationAnimals.length,
    adoptionRate,
    volunteerCount: stationVolunteers.length,
    attendanceRate
  }
}

export function getDashboardStats(params?: {
  stationId?: string
  species?: string
  startDate?: string
  endDate?: string
}): Promise<DashboardStats> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredAnimals = [...animals]
      let filteredAdoptions = [...adoptionApplications]
      let filteredMedical = [...medicalOrders]

      if (params?.stationId && params.stationId !== 'all') {
        filteredAnimals = filteredAnimals.filter(a => a.stationId === params.stationId)
        filteredAdoptions = filteredAdoptions.filter(a => a.stationId === params.stationId)
        filteredMedical = filteredMedical.filter(m => m.stationId === params.stationId)
      }
      if (params?.species && params.species !== 'all') {
        filteredAnimals = filteredAnimals.filter(a => a.species === params.species)
      }

      const totalAnimals = filteredAnimals.length
      const totalAdoptable = filteredAnimals.filter(a => a.status === 'adoptable').length
      const totalAdopted = filteredAnimals.filter(a => a.status === 'adopted').length
      const adoptionRate = totalAnimals > 0 ? Math.round((totalAdopted / totalAnimals) * 100) : 0

      const activeVolunteers = volunteers.filter(v => v.status === 'active').length
      const today = new Date().toISOString().split('T')[0]
      const todaySchedules = schedules.filter(s => s.date === today)
      const checkedInCount = todaySchedules.filter(s => s.status === 'checked_in' || s.status === 'completed').length
      const volunteerAttendanceRate = todaySchedules.length > 0
        ? Math.round((checkedInCount / todaySchedules.length) * 100)
        : 92

      const totalMedicalOrders = filteredMedical.length
      const completedMedical = filteredMedical.filter(m => m.status === 'completed').length
      const medicalCompletionRate = totalMedicalOrders > 0 ? Math.round((completedMedical / totalMedicalOrders) * 100) : 0

      const lowStockCount = supplies.filter(s => s.quantity < s.safeLevel).length

      resolve({
        totalAnimals,
        totalAdoptable,
        totalAdopted,
        adoptionRate,
        totalVolunteers: activeVolunteers,
        volunteerAttendanceRate,
        totalMedicalOrders,
        medicalCompletionRate,
        lowStockCount
      })
    }, 300)
  })
}

export function getStationStatsList(params?: {
  species?: string
}): Promise<StationStats[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const stats = stations.map(station => {
        let stationAnimals = animals.filter(a => a.stationId === station.id)
        if (params?.species && params.species !== 'all') {
          stationAnimals = stationAnimals.filter(a => a.species === params.species)
        }

        const adopted = stationAnimals.filter(a => a.status === 'adopted').length
        const total = stationAnimals.length
        const adoptionRate = total > 0 ? Math.round((adopted / total) * 100) : 0

        const stationVolunteers = volunteers.filter(v => v.stationId === station.id && v.status === 'active')

        const today = new Date().toISOString().split('T')[0]
        const todaySchedules = schedules.filter(s => s.stationId === station.id && s.date === today)
        const checkedIn = todaySchedules.filter(s => s.status === 'checked_in' || s.status === 'completed').length
        const attendanceRate = todaySchedules.length > 0 ? Math.round((checkedIn / todaySchedules.length) * 100) : 90 + Math.floor(Math.random() * 10)

        return {
          station,
          animalCount: stationAnimals.length,
          adoptionRate,
          volunteerCount: stationVolunteers.length,
          attendanceRate
        }
      })

      resolve(stats)
    }, 300)
  })
}

export function getAdoptionTrend(days: number = 7): Promise<ChartData> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const labels: string[] = []
      const intakeData: number[] = []
      const adoptionData: number[] = []

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        labels.push(`${date.getMonth() + 1}/${date.getDate()}`)
        intakeData.push(Math.floor(Math.random() * 10) + 3)
        adoptionData.push(Math.floor(Math.random() * 8) + 2)
      }

      resolve({
        labels,
        datasets: [
          { label: '入站数', data: intakeData, color: '#FF7A45' },
          { label: '领养数', data: adoptionData, color: '#36B37E' }
        ]
      })
    }, 300)
  })
}

export function getAnimalSpeciesDistribution(): Promise<ChartData> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const dogCount = animals.filter(a => a.species === 'dog').length
      const catCount = animals.filter(a => a.species === 'cat').length
      const otherCount = animals.filter(a => a.species === 'other').length

      resolve({
        labels: ['犬类', '猫类', '其他'],
        datasets: [
          {
            label: '数量',
            data: [dogCount, catCount, otherCount],
            color: '#FF7A45'
          }
        ]
      })
    }, 300)
  })
}

export function getVolunteerTrend(days: number = 7): Promise<ChartData> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const labels: string[] = []
      const signInData: number[] = []
      const hoursData: number[] = []

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        labels.push(`${date.getMonth() + 1}/${date.getDate()}`)
        signInData.push(Math.floor(Math.random() * 15) + 10)
        hoursData.push(Math.floor(Math.random() * 50) + 30)
      }

      resolve({
        labels,
        datasets: [
          { label: '签到人数', data: signInData, color: '#36B37E' },
          { label: '服务时长(小时)', data: hoursData, color: '#FF7A45' }
        ]
      })
    }, 300)
  })
}

export function getMedicalStats(): Promise<ChartData> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const pending = medicalOrders.filter(m => m.status === 'pending').length
      const inProgress = medicalOrders.filter(m => m.status === 'in_progress').length
      const completed = medicalOrders.filter(m => m.status === 'completed').length
      const escalated = medicalOrders.filter(m => m.status === 'escalated').length

      resolve({
        labels: ['待处理', '进行中', '已完成', '已升级'],
        datasets: [
          {
            label: '工单数量',
            data: [pending, inProgress, completed, escalated]
          }
        ]
      })
    }, 300)
  })
}
