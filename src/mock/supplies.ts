import type { Supply, PurchaseRequest, StockRecord } from '../types/supply'

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

const supplyItems = {
  food: [
    { name: '狗粮（成犬）', unit: '袋', safeLevel: 50 },
    { name: '狗粮（幼犬）', unit: '袋', safeLevel: 30 },
    { name: '猫粮（成猫）', unit: '袋', safeLevel: 40 },
    { name: '猫粮（幼猫）', unit: '袋', safeLevel: 25 },
    { name: '宠物罐头', unit: '箱', safeLevel: 20 },
    { name: '宠物零食', unit: '袋', safeLevel: 30 }
  ],
  medical: [
    { name: '碘伏', unit: '瓶', safeLevel: 20 },
    { name: '医用纱布', unit: '包', safeLevel: 50 },
    { name: '医用手套', unit: '盒', safeLevel: 30 },
    { name: '体温计', unit: '支', safeLevel: 10 },
    { name: '驱虫药', unit: '盒', safeLevel: 15 },
    { name: '消炎药', unit: '盒', safeLevel: 20 },
    { name: '止痛药', unit: '盒', safeLevel: 15 }
  ],
  cleaning: [
    { name: '消毒液', unit: '桶', safeLevel: 15 },
    { name: '宠物香波', unit: '瓶', safeLevel: 20 },
    { name: '清洁抹布', unit: '包', safeLevel: 40 },
    { name: '垃圾袋', unit: '卷', safeLevel: 30 },
    { name: '猫砂', unit: '袋', safeLevel: 40 }
  ],
  equipment: [
    { name: '牵引绳', unit: '根', safeLevel: 20 },
    { name: '宠物笼', unit: '个', safeLevel: 10 },
    { name: '食盆', unit: '个', safeLevel: 30 },
    { name: '饮水器', unit: '个', safeLevel: 15 },
    { name: '梳子', unit: '把', safeLevel: 15 }
  ],
  other: [
    { name: '记录表格', unit: '本', safeLevel: 20 },
    { name: '打印机纸', unit: '包', safeLevel: 10 }
  ]
}

function generateSupplies(): Supply[] {
  const supplies: Supply[] = []
  const stations = [
    { id: 'st-001', name: '阳光救助站' },
    { id: 'st-002', name: '爱心救助站' },
    { id: 'st-003', name: '希望救助站' },
    { id: 'st-004', name: '温馨救助站' },
    { id: 'st-005', name: '守护救助站' }
  ]

  let id = 1
  stations.forEach(station => {
    Object.entries(supplyItems).forEach(([category, items]) => {
      items.forEach(item => {
        const quantity = Math.random() > 0.3
          ? item.safeLevel + Math.floor(Math.random() * 50)
          : Math.floor(Math.random() * item.safeLevel)

        supplies.push({
          id: `s-${id++}`,
          name: item.name,
          category: category as Supply['category'],
          unit: item.unit,
          quantity,
          safeLevel: item.safeLevel,
          stationId: station.id,
          stationName: station.name,
          lastUpdated: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
        })
      })
    })
  })

  return supplies
}

export const supplies = generateSupplies()

function generatePurchaseRequests(): PurchaseRequest[] {
  const requests: PurchaseRequest[] = []
  const statuses: PurchaseRequest['status'][] = ['pending_station', 'pending_headquarters', 'approved', 'rejected', 'completed']
  const stations = [
    { id: 'st-001', name: '阳光救助站' },
    { id: 'st-002', name: '爱心救助站' },
    { id: 'st-003', name: '希望救助站' }
  ]

  const reasons = [
    '库存不足，需要补充',
    '月度常规采购',
    '新增动物，需求增加',
    '应急物资储备',
    '老旧设备更新'
  ]

  for (let i = 1; i <= 20; i++) {
    const station = randomChoice(stations)
    const status = randomChoice(statuses)
    const category = randomChoice(Object.keys(supplyItems)) as keyof typeof supplyItems
    const item = randomChoice(supplyItems[category])

    requests.push({
      id: `pr-${i}`,
      supplyId: `s-${Math.floor(Math.random() * supplies.length) + 1}`,
      supplyName: item.name,
      supplyCategory: category,
      quantity: Math.floor(Math.random() * 30) + 10,
      unit: item.unit,
      reason: randomChoice(reasons),
      stationId: station.id,
      stationName: station.name,
      status,
      requestedBy: randomChoice(['张站长', '李站长', '王站长']),
      requestedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      stationApprovedBy: status !== 'pending_station' ? randomChoice(['张站长', '李站长']) : undefined,
      stationApprovedAt: status !== 'pending_station' ? new Date(Date.now() - Math.random() * 25 * 24 * 60 * 60 * 1000).toISOString() : undefined,
      hqApprovedBy: (status === 'approved' || status === 'completed' || status === 'rejected') ? '总部管理员' : undefined,
      hqApprovedAt: (status === 'approved' || status === 'completed' || status === 'rejected') ? new Date(Date.now() - Math.random() * 20 * 24 * 60 * 60 * 1000).toISOString() : undefined
    })
  }

  return requests.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime())
}

export const purchaseRequests = generatePurchaseRequests()

function generateStockRecords(): StockRecord[] {
  const records: StockRecord[] = []
  const types: StockRecord['type'][] = ['in', 'out']
  const reasons = {
    in: ['采购入库', '捐赠入库', '调拨入库', '盘盈'],
    out: ['日常消耗', '医疗使用', '调拨出库', '盘亏']
  }

  for (let i = 1; i <= 60; i++) {
    const type = randomChoice(types)
    const supply = randomChoice(supplies)

    records.push({
      id: `sr-${i}`,
      supplyId: supply.id,
      supplyName: supply.name,
      type,
      quantity: Math.floor(Math.random() * 20) + 1,
      unit: supply.unit,
      reason: randomChoice(reasons[type]),
      stationId: supply.stationId,
      operator: randomChoice(['张站长', '李站长', '王小明', '李小红']),
      timestamp: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString()
    })
  }

  return records.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

export const stockRecords = generateStockRecords()

export function getSupplies(params?: {
  page?: number
  pageSize?: number
  category?: string
  stationId?: string
  lowStock?: boolean
}): Promise<{ list: Supply[], total: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...supplies]

      if (params?.category && params.category !== 'all') {
        filtered = filtered.filter(s => s.category === params.category)
      }
      if (params?.stationId && params.stationId !== 'all') {
        filtered = filtered.filter(s => s.stationId === params.stationId)
      }
      if (params?.lowStock) {
        filtered = filtered.filter(s => s.quantity < s.safeLevel)
      }

      const page = params?.page || 1
      const pageSize = params?.pageSize || 10
      const start = (page - 1) * pageSize
      const list = filtered.slice(start, start + pageSize)

      resolve({ list, total: filtered.length })
    }, 300)
  })
}

export function getPurchaseRequests(params?: {
  page?: number
  pageSize?: number
  status?: string
  stationId?: string
}): Promise<{ list: PurchaseRequest[], total: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...purchaseRequests]

      if (params?.status && params.status !== 'all') {
        filtered = filtered.filter(p => p.status === params.status)
      }
      if (params?.stationId && params.stationId !== 'all') {
        filtered = filtered.filter(p => p.stationId === params.stationId)
      }

      const page = params?.page || 1
      const pageSize = params?.pageSize || 10
      const start = (page - 1) * pageSize
      const list = filtered.slice(start, start + pageSize)

      resolve({ list, total: filtered.length })
    }, 300)
  })
}

export function approvePurchaseRequest(id: string, level: 'station' | 'headquarters'): Promise<PurchaseRequest | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const request = purchaseRequests.find(p => p.id === id)
      if (request) {
        if (level === 'station') {
          request.status = 'pending_headquarters'
          request.stationApprovedBy = '当前站长'
          request.stationApprovedAt = new Date().toISOString()
        } else {
          request.status = 'approved'
          request.hqApprovedBy = '总部管理员'
          request.hqApprovedAt = new Date().toISOString()
        }
      }
      resolve(request || null)
    }, 300)
  })
}

export function rejectPurchaseRequest(id: string, level: 'station' | 'headquarters', reason: string): Promise<PurchaseRequest | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const request = purchaseRequests.find(p => p.id === id)
      if (request) {
        request.status = 'rejected'
        if (level === 'station') {
          request.stationApprovedBy = '当前站长'
          request.stationApprovedAt = new Date().toISOString()
        } else {
          request.hqApprovedBy = '总部管理员'
          request.hqApprovedAt = new Date().toISOString()
        }
      }
      resolve(request || null)
    }, 300)
  })
}

export function getStockRecords(params?: {
  page?: number
  pageSize?: number
  stationId?: string
  type?: string
}): Promise<{ list: StockRecord[], total: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...stockRecords]

      if (params?.stationId && params.stationId !== 'all') {
        filtered = filtered.filter(r => r.stationId === params.stationId)
      }
      if (params?.type && params.type !== 'all') {
        filtered = filtered.filter(r => r.type === params.type)
      }

      const page = params?.page || 1
      const pageSize = params?.pageSize || 10
      const start = (page - 1) * pageSize
      const list = filtered.slice(start, start + pageSize)

      resolve({ list, total: filtered.length })
    }, 300)
  })
}
