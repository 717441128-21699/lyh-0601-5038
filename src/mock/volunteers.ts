import type { Volunteer, Schedule, CheckInRecord } from '../types/volunteer'

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

const volunteerNames = ['王小明', '李小红', '张大山', '刘芳', '陈晨', '杨阳', '赵磊', '黄婷婷',
  '周伟', '吴静', '徐鹏', '孙丽丽', '马超', '朱琳', '胡建国', '郭美美', '林晓峰', '何雅文',
  '高飞', '罗梦琪', '郑凯文', '梁雨欣', '谢俊杰', '唐雪儿', '韩志强', '冯婉清']

const skills = ['喂食', '清洁', '遛狗', '遛猫', '医疗辅助', '宠物美容', '行为训练', '行政助理', '摄影', '活动策划']

function generateVolunteers(count: number): Volunteer[] {
  const volunteers: Volunteer[] = []
  const stations = [
    { id: 'st-001', name: '阳光救助站' },
    { id: 'st-002', name: '爱心救助站' },
    { id: 'st-003', name: '希望救助站' },
    { id: 'st-004', name: '温馨救助站' },
    { id: 'st-005', name: '守护救助站' }
  ]

  for (let i = 1; i <= count; i++) {
    const station = randomChoice(stations)
    const volunteerSkills = Array.from({ length: Math.floor(Math.random() * 3) + 2 }, () => randomChoice(skills))
      .filter((v, i, a) => a.indexOf(v) === i)

    volunteers.push({
      id: `v-${i}`,
      userId: `u-v-${i}`,
      name: volunteerNames[i % volunteerNames.length],
      phone: `138${String(Math.floor(Math.random() * 90000000) + 10000000)}`,
      skills: volunteerSkills,
      stationId: station.id,
      stationName: station.name,
      totalHours: parseFloat((Math.random() * 200 + 10).toFixed(1)),
      status: Math.random() > 0.1 ? 'active' : 'inactive',
      joinedAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    })
  }
  return volunteers
}

export const volunteers = generateVolunteers(25)

function generateSchedules(): Schedule[] {
  const schedules: Schedule[] = []
  const shifts: Schedule['shift'][] = ['morning', 'afternoon', 'evening']
  const shiftTasks = {
    morning: ['喂食', '清洁', '遛狗', '健康检查'],
    afternoon: ['遛狗', '清洁', '陪伴互动', '整理物资'],
    evening: ['喂食', '清洁', '夜间巡查', '记录日志']
  }
  const statuses: Schedule['status'][] = ['scheduled', 'checked_in', 'completed', 'absent']

  const activeVolunteers = volunteers.filter(v => v.status === 'active')

  for (let dayOffset = -5; dayOffset < 15; dayOffset++) {
    const date = new Date()
    date.setDate(date.getDate() + dayOffset)
    const dateStr = date.toISOString().split('T')[0]

    const dayVolunteers = activeVolunteers.slice(0, 8 + Math.floor(Math.random() * 5))

    dayVolunteers.forEach((volunteer, idx) => {
      const shift = shifts[idx % 3]
      const statusDayOffset = dayOffset
      let status: Schedule['status']
      if (statusDayOffset < 0) {
        status = Math.random() > 0.1 ? 'completed' : 'absent'
      } else if (statusDayOffset === 0) {
        const rand = Math.random()
        if (rand < 0.3) status = 'checked_in'
        else if (rand < 0.5) status = 'completed'
        else status = 'scheduled'
      } else {
        status = 'scheduled'
      }

      const checkInTime = status === 'checked_in' || status === 'completed'
        ? `${dateStr}T0${8 + (shift === 'morning' ? 0 : shift === 'afternoon' ? 4 : 8)}:${Math.floor(Math.random() * 30).toString().padStart(2, '0')}:00`
        : undefined

      const checkOutTime = status === 'completed'
        ? `${dateStr}T${12 + (shift === 'morning' ? 0 : shift === 'afternoon' ? 4 : 8)}:${Math.floor(Math.random() * 30).toString().padStart(2, '0')}:00`
        : undefined

      const hoursWorked = status === 'completed' ? parseFloat((4 + Math.random() * 2).toFixed(1)) : undefined

      schedules.push({
        id: `sch-${dateStr}-${volunteer.id}`,
        volunteerId: volunteer.id,
        volunteerName: volunteer.name,
        stationId: volunteer.stationId,
        date: dateStr,
        shift,
        tasks: shiftTasks[shift].slice(0, Math.floor(Math.random() * 2) + 2),
        status,
        checkInTime,
        checkOutTime,
        hoursWorked
      })
    })
  }

  return schedules.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export const schedules = generateSchedules()

function generateCheckInRecords(): CheckInRecord[] {
  const records: CheckInRecord[] = []
  const completedSchedules = schedules.filter(s => s.status === 'completed' || s.status === 'checked_in')

  completedSchedules.slice(0, 50).forEach(schedule => {
    records.push({
      id: `cir-${schedule.id}`,
      scheduleId: schedule.id,
      volunteerId: schedule.volunteerId,
      volunteerName: schedule.volunteerName,
      stationId: schedule.stationId,
      date: schedule.date,
      checkInTime: schedule.checkInTime || `${schedule.date}T08:00:00`,
      checkOutTime: schedule.checkOutTime,
      hoursWorked: schedule.hoursWorked || 0
    })
  })

  return records.sort((a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime())
}

export const checkInRecords = generateCheckInRecords()

export function getVolunteers(params?: {
  page?: number
  pageSize?: number
  stationId?: string
  status?: string
}): Promise<{ list: Volunteer[], total: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...volunteers]

      if (params?.stationId && params.stationId !== 'all') {
        filtered = filtered.filter(v => v.stationId === params.stationId)
      }
      if (params?.status && params.status !== 'all') {
        filtered = filtered.filter(v => v.status === params.status)
      }

      const page = params?.page || 1
      const pageSize = params?.pageSize || 10
      const start = (page - 1) * pageSize
      const list = filtered.slice(start, start + pageSize)

      resolve({ list, total: filtered.length })
    }, 300)
  })
}

export function getSchedules(params?: {
  startDate?: string
  endDate?: string
  stationId?: string
  volunteerId?: string
}): Promise<Schedule[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...schedules]

      if (params?.startDate) {
        filtered = filtered.filter(s => s.date >= params.startDate!)
      }
      if (params?.endDate) {
        filtered = filtered.filter(s => s.date <= params.endDate!)
      }
      if (params?.stationId && params.stationId !== 'all') {
        filtered = filtered.filter(s => s.stationId === params.stationId)
      }
      if (params?.volunteerId) {
        filtered = filtered.filter(s => s.volunteerId === params.volunteerId)
      }

      resolve(filtered)
    }, 300)
  })
}

export function checkIn(scheduleId: string): Promise<Schedule | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const schedule = schedules.find(s => s.id === scheduleId)
      if (schedule && schedule.status === 'scheduled') {
        schedule.status = 'checked_in'
        schedule.checkInTime = new Date().toISOString()
      }
      resolve(schedule || null)
    }, 300)
  })
}

export function checkOut(scheduleId: string): Promise<Schedule | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const schedule = schedules.find(s => s.id === scheduleId)
      if (schedule && schedule.status === 'checked_in') {
        schedule.status = 'completed'
        schedule.checkOutTime = new Date().toISOString()
        const start = new Date(schedule.checkInTime!).getTime()
        const end = new Date(schedule.checkOutTime).getTime()
        schedule.hoursWorked = parseFloat(((end - start) / (1000 * 60 * 60)).toFixed(1))
      }
      resolve(schedule || null)
    }, 300)
  })
}

export function generateAutoSchedule(stationId: string, startDate: string, endDate: string): Promise<Schedule[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newSchedules: Schedule[] = []
      const stationVolunteers = volunteers.filter(v => v.stationId === stationId && v.status === 'active')
      const shifts: Schedule['shift'][] = ['morning', 'afternoon', 'evening']
      const shiftTasks = {
        morning: ['喂食', '清洁', '遛狗'],
        afternoon: ['遛狗', '陪伴互动', '整理'],
        evening: ['喂食', '夜间巡查', '记录']
      }

      const start = new Date(startDate)
      const end = new Date(endDate)
      let current = new Date(start)
      let volIdx = 0

      while (current <= end) {
        const dateStr = current.toISOString().split('T')[0]
        shifts.forEach(shift => {
          const volunteer = stationVolunteers[volIdx % stationVolunteers.length]
          newSchedules.push({
            id: `sch-auto-${dateStr}-${shift}-${volIdx}`,
            volunteerId: volunteer.id,
            volunteerName: volunteer.name,
            stationId,
            date: dateStr,
            shift,
            tasks: shiftTasks[shift],
            status: 'scheduled'
          })
          volIdx++
        })
        current.setDate(current.getDate() + 1)
      }

      resolve(newSchedules)
    }, 500)
  })
}

export function getCheckInRecords(params?: {
  page?: number
  pageSize?: number
  stationId?: string
  date?: string
}): Promise<{ list: CheckInRecord[], total: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...checkInRecords]

      if (params?.stationId && params.stationId !== 'all') {
        filtered = filtered.filter(r => r.stationId === params.stationId)
      }
      if (params?.date) {
        filtered = filtered.filter(r => r.date === params.date)
      }

      const page = params?.page || 1
      const pageSize = params?.pageSize || 10
      const start = (page - 1) * pageSize
      const list = filtered.slice(start, start + pageSize)

      resolve({ list, total: filtered.length })
    }, 300)
  })
}
