export type UserRole = 'adopter' | 'volunteer' | 'station_master' | 'headquarters'

export interface User {
  id: string
  username: string
  name: string
  role: UserRole
  stationId?: string
  stationName?: string
  phone: string
  email: string
  avatar?: string
  status: 'active' | 'inactive'
  createdAt: string
}

export interface Station {
  id: string
  name: string
  address: string
  district: string
  contact: string
  phone: string
  capacity: number
  currentCount: number
}

export interface LoginForm {
  username: string
  password: string
  role: UserRole
}
