import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date, format: string = 'YYYY-MM-DD'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

export function formatDateTime(date: string | Date): string {
  return formatDate(date, 'YYYY-MM-DD HH:mm')
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diff = now.getTime() - d.getTime()

  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 30) return `${days}天前`
  return formatDate(d)
}

export function generateId(prefix: string = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function debounce<T extends (...args: any[]) => any>(fn: T, delay: number): T {
  let timer: number | null = null
  return function (this: any, ...args: Parameters<T>) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), delay)
  } as T
}

export function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    healthy: 'text-green-600 bg-green-50',
    sick: 'text-yellow-600 bg-yellow-50',
    injured: 'text-red-600 bg-red-50',
    quarantine: 'text-purple-600 bg-purple-50',
    adoptable: 'text-green-600 bg-green-50',
    sheltered: 'text-blue-600 bg-blue-50',
    adopted: 'text-gray-600 bg-gray-50',
    locked: 'text-orange-600 bg-orange-50',
    pending: 'text-yellow-600 bg-yellow-50',
    approved: 'text-green-600 bg-green-50',
    rejected: 'text-red-600 bg-red-50',
    completed: 'text-gray-600 bg-gray-100',
    cancelled: 'text-gray-400 bg-gray-50',
    high: 'text-red-600 bg-red-50',
    medium: 'text-yellow-600 bg-yellow-50',
    low: 'text-green-600 bg-green-50',
    in_progress: 'text-blue-600 bg-blue-50',
    escalated: 'text-red-600 bg-red-50'
  }
  return colorMap[status] || 'text-gray-600 bg-gray-50'
}

export function getStatusText(status: string): string {
  const textMap: Record<string, string> = {
    dog: '犬类',
    cat: '猫类',
    other: '其他',
    male: '公',
    female: '母',
    healthy: '健康',
    sick: '生病',
    injured: '受伤',
    quarantine: '隔离中',
    adoptable: '可领养',
    sheltered: '收容中',
    adopted: '已领养',
    locked: '已锁定',
    deceased: '已死亡',
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝',
    completed: '已完成',
    cancelled: '已取消',
    high: '紧急',
    medium: '中等',
    low: '一般',
    pending_station: '待站长审批',
    pending_headquarters: '待总部审批',
    morning: '早班',
    afternoon: '午班',
    evening: '晚班',
    scheduled: '已排班',
    checked_in: '已签到',
    absent: '缺勤',
    emergency: '急诊',
    routine: '常规',
    vaccination: '疫苗',
    surgery: '手术',
    food: '食品',
    medical: '医疗',
    cleaning: '清洁',
    equipment: '设备'
  }
  return textMap[status] || status
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
