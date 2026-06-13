export type VolunteerStatus = 'active' | 'inactive'
export type ScheduleShift = 'morning' | 'afternoon' | 'evening'
export type ScheduleStatus = 'scheduled' | 'checked_in' | 'completed' | 'absent'

export interface Volunteer {
  id: string
  userId: string
  name: string
  phone: string
  avatar?: string
  skills: string[]
  stationId: string
  stationName: string
  totalHours: number
  status: VolunteerStatus
  joinedAt: string
}

export interface Schedule {
  id: string
  volunteerId: string
  volunteerName: string
  volunteerAvatar?: string
  stationId: string
  date: string
  shift: ScheduleShift
  tasks: string[]
  checkInTime?: string
  checkOutTime?: string
  hoursWorked?: number
  status: ScheduleStatus
}

export interface CheckInRecord {
  id: string
  scheduleId: string
  volunteerId: string
  volunteerName: string
  stationId: string
  date: string
  checkInTime: string
  checkOutTime?: string
  hoursWorked: number
}
