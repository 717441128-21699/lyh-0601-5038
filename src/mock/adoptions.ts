import type { AdoptionApplication, AdoptionApplyForm } from '../types/adoption'

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

const applicantNames = ['张伟', '王芳', '李娜', '刘洋', '陈静', '杨帆', '赵敏', '黄磊', '周杰', '吴婷',
  '徐丽', '孙明', '马超', '朱红', '胡军', '郭涛', '林峰', '何欣', '高远', '罗琳']

const housingTypes = ['公寓', '别墅', '普通住宅', '复式', '平房']

const reasons = [
  '一直想养一只宠物陪伴家人',
  '孩子非常喜欢小动物，想培养他的爱心',
  '家里空间大，适合养宠物',
  '退休后时间充裕，想有个伴',
  '之前养过宠物，有丰富经验',
  '看到流浪动物很可怜，想给它们一个家',
  '朋友推荐，觉得领养很有意义'
]

function generateApplications(count: number): AdoptionApplication[] {
  const apps: AdoptionApplication[] = []
  const statuses: AdoptionApplication['status'][] = ['pending', 'approved', 'rejected', 'completed', 'cancelled']
  const stationIds = ['st-001', 'st-002', 'st-003', 'st-004', 'st-005']
  const stationNames = ['阳光救助站', '爱心救助站', '希望救助站', '温馨救助站', '守护救助站']

  for (let i = 1; i <= count; i++) {
    const stationIdx = Math.floor(Math.random() * stationIds.length)
    const status = randomChoice(statuses)
    const isStandby = status === 'pending' && Math.random() > 0.7

    const app: AdoptionApplication = {
      id: `ad-${i}`,
      animalId: `a-${Math.floor(Math.random() * 60) + 1}`,
      animalName: randomChoice(['小黄', '豆豆', '花花', '旺财', '咪咪', '小白', '黑子', '球球']),
      applicantId: `u-app-${i}`,
      applicantName: randomChoice(applicantNames),
      applicantPhone: `138${String(Math.floor(Math.random() * 90000000) + 10000000)}`,
      applicantAddress: randomChoice(['朝阳区', '海淀区', '丰台区', '东城区', '西城区']) + randomChoice(['某某路', '某某街', '某某巷']) + Math.floor(Math.random() * 200) + '号',
      hasExperience: Math.random() > 0.5,
      housingType: randomChoice(housingTypes),
      householdSize: Math.floor(Math.random() * 5) + 1,
      reason: randomChoice(reasons),
      matchScore: Math.floor(Math.random() * 40) + 60,
      status,
      isStandby,
      standbyOrder: isStandby ? Math.floor(Math.random() * 3) + 1 : undefined,
      stationId: stationIds[stationIdx],
      stationName: stationNames[stationIdx],
      appliedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      approvedAt: status !== 'pending' ? new Date(Date.now() - Math.random() * 25 * 24 * 60 * 60 * 1000).toISOString() : undefined,
      lockExpiresAt: status === 'approved' ? new Date(Date.now() + Math.random() * 72 * 60 * 60 * 1000).toISOString() : undefined,
      reviewer: status !== 'pending' ? randomChoice(['张站长', '李站长', '王站长', '赵站长']) : undefined,
      reviewComment: status === 'rejected' ? randomChoice([
        '居住条件不符合要求',
        '申请资料不完整',
        '已有类似申请通过',
        '经验不足'
      ]) : undefined
    }
    apps.push(app)
  }

  return apps.sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
}

export const adoptionApplications = generateApplications(40)

export function getAdoptionApplications(params?: {
  page?: number
  pageSize?: number
  status?: string
  stationId?: string
  applicantId?: string
}): Promise<{ list: AdoptionApplication[], total: number }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...adoptionApplications]

      if (params?.status && params.status !== 'all') {
        filtered = filtered.filter(a => a.status === params.status)
      }
      if (params?.stationId && params.stationId !== 'all') {
        filtered = filtered.filter(a => a.stationId === params.stationId)
      }
      if (params?.applicantId) {
        filtered = filtered.filter(a => a.applicantId === params.applicantId)
      }

      const page = params?.page || 1
      const pageSize = params?.pageSize || 10
      const start = (page - 1) * pageSize
      const list = filtered.slice(start, start + pageSize)

      resolve({ list, total: filtered.length })
    }, 300)
  })
}

export function submitAdoptionApplication(form: AdoptionApplyForm): Promise<AdoptionApplication> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newApp: AdoptionApplication = {
        id: `ad-${Date.now()}`,
        animalId: form.animalId,
        animalName: '待确认',
        applicantId: 'current-user',
        applicantName: form.applicantName,
        applicantPhone: form.applicantPhone,
        applicantAddress: form.applicantAddress,
        hasExperience: form.hasExperience,
        housingType: form.housingType,
        householdSize: form.householdSize,
        reason: form.reason,
        matchScore: Math.floor(Math.random() * 30) + 65,
        status: 'pending',
        isStandby: false,
        stationId: 'st-001',
        stationName: '阳光救助站',
        appliedAt: new Date().toISOString()
      }
      adoptionApplications.unshift(newApp)
      resolve(newApp)
    }, 500)
  })
}

export function approveAdoption(id: string, comment?: string): Promise<AdoptionApplication | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const app = adoptionApplications.find(a => a.id === id)
      if (app) {
        app.status = 'approved'
        app.reviewer = '当前站长'
        app.reviewComment = comment
        app.approvedAt = new Date().toISOString()
        app.lockExpiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString()
      }
      resolve(app || null)
    }, 300)
  })
}

export function rejectAdoption(id: string, comment: string): Promise<AdoptionApplication | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const app = adoptionApplications.find(a => a.id === id)
      if (app) {
        app.status = 'rejected'
        app.reviewer = '当前站长'
        app.reviewComment = comment
      }
      resolve(app || null)
    }, 300)
  })
}

export function calculateMatchScore(animalPersonality: string[], form: AdoptionApplyForm): Promise<number> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let score = 60
      if (form.hasExperience) score += 10
      if (form.householdSize >= 2) score += 5
      if (form.housingType === '别墅' || form.housingType === '复式') score += 10
      if (form.reason.length > 50) score += 5
      score += animalPersonality.length * 2
      score = Math.min(99, score)
      resolve(score)
    }, 200)
  })
}
