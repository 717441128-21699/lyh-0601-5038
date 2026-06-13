export type MedicalOrderType = 'emergency' | 'routine' | 'vaccination' | 'surgery'
export type MedicalPriority = 'high' | 'medium' | 'low'
export type MedicalOrderStatus = 'pending' | 'in_progress' | 'completed' | 'escalated'

export interface Medication {
  name: string
  dosage: string
  frequency: string
  duration: string
}

export interface MedicalRecord {
  diagnosis: string
  treatment: string
  medications: Medication[]
  notes: string
  veterinarian: string
  date: string
}

export interface MedicalOrder {
  id: string
  animalId: string
  animalName: string
  animalAvatar?: string
  stationId: string
  stationName: string
  type: MedicalOrderType
  priority: MedicalPriority
  title: string
  description: string
  createdBy: string
  assignedTo?: string
  assignedName?: string
  status: MedicalOrderStatus
  createdAt: string
  startedAt?: string
  completedAt?: string
  escalatedAt?: string
  medicalRecord?: MedicalRecord
}

export interface CreateMedicalOrderForm {
  animalId: string
  type: MedicalOrderType
  priority: MedicalPriority
  title: string
  description: string
}
