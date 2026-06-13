export type AdoptionStatus = 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled'

export interface AdoptionApplication {
  id: string
  animalId: string
  animalName: string
  animalAvatar?: string
  applicantId: string
  applicantName: string
  applicantPhone: string
  applicantAddress: string
  hasExperience: boolean
  housingType: string
  householdSize: number
  reason: string
  matchScore: number
  status: AdoptionStatus
  isStandby: boolean
  standbyOrder?: number
  stationId: string
  stationName: string
  appliedAt: string
  approvedAt?: string
  lockExpiresAt?: string
  reviewer?: string
  reviewComment?: string
}

export interface AdoptionApplyForm {
  animalId: string
  applicantName: string
  applicantPhone: string
  applicantAddress: string
  hasExperience: boolean
  housingType: string
  householdSize: number
  reason: string
}
