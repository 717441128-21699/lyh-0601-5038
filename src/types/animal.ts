export type AnimalSpecies = 'dog' | 'cat' | 'other'
export type AnimalGender = 'male' | 'female'
export type AnimalHealthStatus = 'healthy' | 'sick' | 'injured' | 'quarantine'
export type AnimalStatus = 'sheltered' | 'adoptable' | 'adopted' | 'locked' | 'deceased'

export interface HealthRecord {
  id: string
  date: string
  type: 'checkup' | 'vaccination' | 'treatment' | 'surgery'
  description: string
  veterinarian: string
}

export interface Animal {
  id: string
  uniqueCode: string
  name: string
  species: AnimalSpecies
  breed: string
  age: number
  ageUnit: 'day' | 'month' | 'year'
  gender: AnimalGender
  weight: number
  color: string
  healthStatus: AnimalHealthStatus
  personality: string[]
  description: string
  avatar?: string
  stationId: string
  stationName: string
  status: AnimalStatus
  lockExpiresAt?: string
  intakeDate: string
  healthRecords: HealthRecord[]
}

export interface AnimalRegisterForm {
  name: string
  species: AnimalSpecies
  breed: string
  age: number
  ageUnit: 'day' | 'month' | 'year'
  gender: AnimalGender
  weight: number
  color: string
  healthStatus: AnimalHealthStatus
  personality: string[]
  description: string
  stationId: string
}
