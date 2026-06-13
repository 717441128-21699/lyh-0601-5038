import type { MedicalOrder, CreateMedicalOrderForm, MedicalRecord, Medication } from '../types/medical'

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

const titles = {
  emergency: ['紧急外伤处理', '急性肠胃炎', '中毒急救', '骨折紧急处理', '呼吸困难急救'],
  routine: ['常规体检', '皮肤检查', '耳朵清洁', '指甲修剪', '口腔检查'],
  vaccination: ['狂犬疫苗接种', '三联疫苗接种', '体内驱虫', '体外驱虫', '年度加强针'],
  surgery: ['绝育手术', '肿瘤切除', '骨折手术', '牙科手术', '眼科手术']
}

const descriptions = {
  emergency: ['需要立即处理的严重伤情', '症状危急，需紧急救治', '生命体征不稳，需抢救'],
  routine: ['日常健康检查', '常规护理项目', '定期健康维护'],
  vaccination: ['按计划进行疫苗接种', '免疫程序所需接种', '年度常规免疫'],
  surgery: ['需要手术治疗', '择期手术安排', '手术治疗方案']
}

const veterinarians = ['王兽医', '李兽医', '张兽医', '刘兽医', '陈兽医']

function generateMedicalOrders(count: number): MedicalOrder[] {
  const orders: MedicalOrder[] = []
  const types: MedicalOrder['type'][] = ['emergency', 'routine', 'vaccination', 'surgery']
  const priorities: MedicalOrder['priority'][] = ['high', 'medium', 'low']
  const statuses: MedicalOrder['status'][] = ['pending', 'in_progress', 'completed', 'escalated']
  const stations = [
    { id: 'st-001', name: '阳光救助站' },
    { id: 'st-002', name: '爱心救助站' },
    { id: 'st-003', name: '希望救助站' },
    { id: 'st-004', name: '温馨救助站' },
    { id: 'st-005', name: '守护救助站' }
  ]

  const animalNames = ['小黄', '豆豆', '花花', '旺财', '咪咪', '小白', '黑子', '球球', '毛毛', '甜甜']

  for (let i = 1; i <= count; i++) {
    const station = randomChoice(stations)
    const type = randomChoice(types)
    const priority = type === 'emergency' ? 'high' : randomChoice(priorities)
    const status = randomChoice(statuses)
    const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)

    let startedAt: string | undefined
    let completedAt: string | undefined
    let escalatedAt: string | undefined
    let medicalRecord: MedicalRecord | undefined

    if (status !== 'pending') {
      startedAt = new Date(createdAt.getTime() + Math.random() * 2 * 60 * 60 * 1000).toISOString()
    }
    if (status === 'completed') {
      completedAt = new Date(new Date(startedAt!).getTime() + Math.random() * 8 * 60 * 60 * 1000).toISOString()
      medicalRecord = generateMedicalRecord(type)
    }
    if (status === 'escalated') {
      escalatedAt = new Date(createdAt.getTime() + 3 * 60 * 60 * 1000).toISOString()
    }

    orders.push({
      id: `mo-${i}`,
      animalId: `a-${Math.floor(Math.random() * 60) + 1}`,
      animalName: randomChoice(animalNames),
      stationId: station.id,
      stationName: station.name,
      type,
      priority,
      title: randomChoice(titles[type]),
      description: randomChoice(descriptions[type]),
      createdBy: randomChoice(veterinarians),
      assignedTo: status !== 'pending' ? randomChoice(veterinarians) : undefined,
      assignedName: status !== 'pending' ? randomChoice(veterinarians) : undefined,
      status,
      createdAt: createdAt.toISOString(),
      startedAt,
      completedAt,
      escalatedAt,
      medicalRecord
    })
  }

  return orders.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    const statusOrder = { pending: 0, in_progress: 1, escalated: 2, completed: 3 }
    if (statusOrder[a.status] !== statusOrder[b.status]) {
      return statusOrder[a.status] - statusOrder[b.status]
    }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })
}

function generateMedicalRecord(type: MedicalOrder['type']): MedicalRecord {
  const medications: Medication[] = [
    { name: '阿莫西林', dosage: '250mg', frequency: '每日2次', duration: '7天' },
    { name: '布洛芬', dosage: '100mg', frequency: '每日1次', duration: '3天' }
  ]

  const diagnoses = {
    emergency: ['外伤性骨折', '急性中毒', '严重感染', '呼吸困难综合征'],
    routine: ['健康状况良好', '轻微皮肤炎症', '牙结石', '轻微贫血'],
    vaccination: ['疫苗接种成功', '免疫程序完成', '驱虫效果良好'],
    surgery: ['手术成功，恢复良好', '术后情况稳定', '愈合情况理想']
  }

  const treatments = {
    emergency: ['紧急救治处理', '输液治疗', '抗感染治疗', '对症支持治疗'],
    routine: ['常规护理', '局部用药', '营养补充', '观察随访'],
    vaccination: ['疫苗接种', '留观30分钟', '无不良反应'],
    surgery: ['手术治疗', '术后护理', '抗感染治疗', '定期换药']
  }

  return {
    diagnosis: randomChoice(diagnoses[type]),
    treatment: randomChoice(treatments[type]),
    medications: type === 'emergency' || type === 'surgery' ? medications : medications.slice(0, 1),
    notes: '治疗效果良好，建议定期复查',
    veterinarian: randomChoice(veterinarians),
    date: new Date().toISOString().split('T')[0]
  }
}

export const medicalOrders = generateMedicalOrders(35)

export function getMedicalOrders(params?: {
  page?: number
  pageSize?: number
  status?: string
  priority?: string
  type?: string
  stationId?: string
}): Promise<{ list: MedicalOrder[], total: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...medicalOrders]

      if (params?.status && params.status !== 'all') {
        filtered = filtered.filter(o => o.status === params.status)
      }
      if (params?.priority && params.priority !== 'all') {
        filtered = filtered.filter(o => o.priority === params.priority)
      }
      if (params?.type && params.type !== 'all') {
        filtered = filtered.filter(o => o.type === params.type)
      }
      if (params?.stationId && params.stationId !== 'all') {
        filtered = filtered.filter(o => o.stationId === params.stationId)
      }

      const page = params?.page || 1
      const pageSize = params?.pageSize || 10
      const start = (page - 1) * pageSize
      const list = filtered.slice(start, start + pageSize)

      resolve({ list, total: filtered.length })
    }, 300)
  })
}

export function getMedicalOrderById(id: string): Promise<MedicalOrder | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const order = medicalOrders.find(o => o.id === id)
      resolve(order || null)
    }, 200)
  })
}

export function createMedicalOrder(form: CreateMedicalOrderForm): Promise<MedicalOrder> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newOrder: MedicalOrder = {
        id: `mo-${Date.now()}`,
        animalId: form.animalId,
        animalName: '待确认',
        stationId: 'st-001',
        stationName: '阳光救助站',
        type: form.type,
        priority: form.priority,
        title: form.title,
        description: form.description,
        createdBy: '当前兽医',
        status: 'pending',
        createdAt: new Date().toISOString()
      }
      medicalOrders.unshift(newOrder)
      resolve(newOrder)
    }, 500)
  })
}

export function updateMedicalOrderStatus(id: string, status: MedicalOrder['status'], record?: MedicalRecord): Promise<MedicalOrder | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const order = medicalOrders.find(o => o.id === id)
      if (order) {
        order.status = status
        if (status === 'in_progress') {
          order.startedAt = new Date().toISOString()
        }
        if (status === 'completed') {
          order.completedAt = new Date().toISOString()
          order.medicalRecord = record
        }
        if (status === 'escalated') {
          order.escalatedAt = new Date().toISOString()
        }
      }
      resolve(order || null)
    }, 300)
  })
}
