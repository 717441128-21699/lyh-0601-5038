export type SupplyCategory = 'food' | 'medical' | 'cleaning' | 'equipment' | 'other'
export type PurchaseStatus = 'pending_station' | 'pending_headquarters' | 'approved' | 'rejected' | 'completed'
export type StockRecordType = 'in' | 'out'

export interface Supply {
  id: string
  name: string
  category: SupplyCategory
  unit: string
  quantity: number
  safeLevel: number
  stationId: string
  stationName: string
  lastUpdated: string
}

export interface PurchaseRequest {
  id: string
  supplyId: string
  supplyName: string
  supplyCategory: SupplyCategory
  quantity: number
  unit: string
  reason: string
  stationId: string
  stationName: string
  status: PurchaseStatus
  requestedBy: string
  requestedAt: string
  stationApprovedBy?: string
  stationApprovedAt?: string
  hqApprovedBy?: string
  hqApprovedAt?: string
}

export interface StockRecord {
  id: string
  supplyId: string
  supplyName: string
  type: StockRecordType
  quantity: number
  unit: string
  reason: string
  stationId: string
  operator: string
  timestamp: string
}
