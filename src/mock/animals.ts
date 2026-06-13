import type { Animal, AnimalRegisterForm } from '../types/animal'

const personalities = ['温顺', '活泼', '亲人', '独立', '胆小', '好奇', '粘人', '安静', '调皮', '忠诚']

const dogBreeds = ['中华田园犬', '金毛寻回犬', '拉布拉多', '泰迪', '比熊', '博美', '哈士奇', '柯基', '柴犬', '边牧']
const catBreeds = ['中华田园猫', '橘猫', '狸花猫', '英短', '美短', '布偶猫', '暹罗猫', '波斯猫', '缅因猫', '加菲猫']

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function generateUniqueCode(index: number): string {
  return `ANM-${String(index).padStart(6, '0')}`
}

function generateHealthRecords(count: number) {
  const types: Array<'checkup' | 'vaccination' | 'treatment' | 'surgery'> = ['checkup', 'vaccination', 'treatment', 'surgery']
  const records = []
  for (let i = 0; i < count; i++) {
    records.push({
      id: `hr-${Date.now()}-${i}`,
      date: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      type: randomChoice(types),
      description: randomChoice([
        '常规体检，各项指标正常',
        '接种狂犬疫苗',
        '皮肤炎症治疗',
        '绝育手术',
        '体内外驱虫',
        '感冒治疗',
        '牙齿清洁'
      ]),
      veterinarian: randomChoice(['王兽医', '李兽医', '张兽医', '刘兽医'])
    })
  }
  return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export const animals: Animal[] = []

const animalNames = ['小黄', '豆豆', '花花', '旺财', '咪咪', '小白', '黑子', '球球', '毛毛', '甜甜',
  '大壮', '小雪', '皮皮', '乐乐', '乖乖', '团团', '圆圆', '豆豆', '多多', '少少',
  '蓝蓝', '绿绿', '紫紫', '红红', '橙橙', '灰灰', '棕棕', '黑黑', '白白', '花花',
  '星星', '月月', '阳阳', '雨雨', '雪雪', '风风', '云云', '雷雷', '电电', '霜霜']

const stations = [
  { id: 'st-001', name: '阳光救助站' },
  { id: 'st-002', name: '爱心救助站' },
  { id: 'st-003', name: '希望救助站' },
  { id: 'st-004', name: '温馨救助站' },
  { id: 'st-005', name: '守护救助站' }
]

for (let i = 1; i <= 80; i++) {
  const station = randomChoice(stations)
  const species = Math.random() > 0.4 ? 'dog' : 'cat'
  const isOther = Math.random() > 0.95
  const actualSpecies = isOther ? 'other' : species

  const breed = actualSpecies === 'dog' ? randomChoice(dogBreeds)
    : actualSpecies === 'cat' ? randomChoice(catBreeds)
      : randomChoice(['兔子', '仓鼠', '乌龟', '鸟类'])

  const statusRand = Math.random()
  let status: Animal['status']
  if (statusRand < 0.1) status = 'adopted'
  else if (statusRand < 0.15) status = 'locked'
  else if (statusRand < 0.6) status = 'adoptable'
  else status = 'sheltered'

  const healthRand = Math.random()
  let healthStatus: Animal['healthStatus']
  if (healthRand < 0.7) healthStatus = 'healthy'
  else if (healthRand < 0.85) healthStatus = 'sick'
  else if (healthRand < 0.95) healthStatus = 'injured'
  else healthStatus = 'quarantine'

  const ageUnit = randomChoice(['day', 'month', 'year'] as const)
  let age: number
  if (ageUnit === 'day') age = Math.floor(Math.random() * 30) + 1
  else if (ageUnit === 'month') age = Math.floor(Math.random() * 12) + 1
  else age = Math.floor(Math.random() * 15) + 1

  const animal: Animal = {
    id: `a-${i}`,
    uniqueCode: generateUniqueCode(i),
    name: animalNames[i % animalNames.length] + (i > animalNames.length ? Math.floor(i / animalNames.length) : ''),
    species: actualSpecies,
    breed,
    age,
    ageUnit,
    gender: Math.random() > 0.5 ? 'male' : 'female',
    weight: parseFloat((Math.random() * 30 + 1).toFixed(1)),
    color: randomChoice(['黄色', '白色', '黑色', '棕色', '灰色', '花色', '橘色', '黑白', '虎斑']),
    healthStatus,
    personality: Array.from({ length: Math.floor(Math.random() * 3) + 2 }, () => randomChoice(personalities))
      .filter((v, i, a) => a.indexOf(v) === i),
    description: randomChoice([
      '性格温和，喜欢亲近人类',
      '活泼好动，充满活力',
      '安静乖巧，适合家庭饲养',
      '有些胆小，需要耐心陪伴',
      '非常聪明，学习能力强',
      '粘人可爱，喜欢被抚摸'
    ]),
    stationId: station.id,
    stationName: station.name,
    status,
    lockExpiresAt: status === 'locked'
      ? new Date(Date.now() + Math.random() * 72 * 60 * 60 * 1000).toISOString()
      : undefined,
    intakeDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    healthRecords: generateHealthRecords(Math.floor(Math.random() * 5) + 1)
  }

  animals.push(animal)
}

export function getAnimals(params?: {
  page?: number
  pageSize?: number
  species?: string
  status?: string
  stationId?: string
  keyword?: string
}): Promise<{ list: Animal[], total: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...animals]

      if (params?.species && params.species !== 'all') {
        filtered = filtered.filter(a => a.species === params.species)
      }
      if (params?.status && params.status !== 'all') {
        filtered = filtered.filter(a => a.status === params.status)
      }
      if (params?.stationId && params.stationId !== 'all') {
        filtered = filtered.filter(a => a.stationId === params.stationId)
      }
      if (params?.keyword) {
        const kw = params.keyword.toLowerCase()
        filtered = filtered.filter(a =>
          a.name.toLowerCase().includes(kw) ||
          a.uniqueCode.toLowerCase().includes(kw) ||
          a.breed.toLowerCase().includes(kw)
        )
      }

      const page = params?.page || 1
      const pageSize = params?.pageSize || 10
      const start = (page - 1) * pageSize
      const list = filtered.slice(start, start + pageSize)

      resolve({ list, total: filtered.length })
    }, 300)
  })
}

export function getAnimalById(id: string): Promise<Animal | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const animal = animals.find(a => a.id === id)
      resolve(animal || null)
    }, 200)
  })
}

export function registerAnimal(form: AnimalRegisterForm): Promise<Animal> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const station = stations.find(s => s.id === form.stationId)
      const newAnimal: Animal = {
        id: `a-${Date.now()}`,
        uniqueCode: generateUniqueCode(animals.length + 1),
        ...form,
        stationName: station?.name || '',
        status: 'sheltered',
        intakeDate: new Date().toISOString().split('T')[0],
        healthRecords: [{
          id: `hr-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          type: 'checkup',
          description: '入站体检',
          veterinarian: '系统'
        }]
      }
      animals.unshift(newAnimal)
      resolve(newAnimal)
    }, 500)
  })
}

export function getAdoptableAnimals(): Promise<Animal[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const adoptable = animals.filter(a => a.status === 'adoptable')
      resolve(adoptable)
    }, 300)
  })
}
