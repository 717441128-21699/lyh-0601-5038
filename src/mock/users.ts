import type { User, Station } from '../types/user'

export const stations: Station[] = [
  {
    id: 'st-001',
    name: '阳光救助站',
    address: '朝阳区阳光路88号',
    district: '朝阳区',
    contact: '张站长',
    phone: '13800138001',
    capacity: 200,
    currentCount: 156
  },
  {
    id: 'st-002',
    name: '爱心救助站',
    address: '海淀区爱心街126号',
    district: '海淀区',
    contact: '李站长',
    phone: '13800138002',
    capacity: 150,
    currentCount: 98
  },
  {
    id: 'st-003',
    name: '希望救助站',
    address: '丰台区希望路56号',
    district: '丰台区',
    contact: '王站长',
    phone: '13800138003',
    capacity: 180,
    currentCount: 142
  },
  {
    id: 'st-004',
    name: '温馨救助站',
    address: '东城区温馨巷33号',
    district: '东城区',
    contact: '赵站长',
    phone: '13800138004',
    capacity: 100,
    currentCount: 76
  },
  {
    id: 'st-005',
    name: '守护救助站',
    address: '西城区守护大道168号',
    district: '西城区',
    contact: '陈站长',
    phone: '13800138005',
    capacity: 120,
    currentCount: 89
  }
]

export const users: User[] = [
  {
    id: 'u-001',
    username: 'admin',
    name: '系统管理员',
    role: 'headquarters',
    phone: '13900139000',
    email: 'admin@rescue.org',
    status: 'active',
    createdAt: '2024-01-01'
  },
  {
    id: 'u-002',
    username: 'station1',
    name: '张站长',
    role: 'station_master',
    stationId: 'st-001',
    stationName: '阳光救助站',
    phone: '13800138001',
    email: 'zhang@rescue.org',
    status: 'active',
    createdAt: '2024-02-15'
  },
  {
    id: 'u-003',
    username: 'station2',
    name: '李站长',
    role: 'station_master',
    stationId: 'st-002',
    stationName: '爱心救助站',
    phone: '13800138002',
    email: 'li@rescue.org',
    status: 'active',
    createdAt: '2024-03-10'
  },
  {
    id: 'u-004',
    username: 'volunteer1',
    name: '王小明',
    role: 'volunteer',
    stationId: 'st-001',
    stationName: '阳光救助站',
    phone: '13811112222',
    email: 'wangxm@email.com',
    status: 'active',
    createdAt: '2024-04-20'
  },
  {
    id: 'u-005',
    username: 'volunteer2',
    name: '李小红',
    role: 'volunteer',
    stationId: 'st-001',
    stationName: '阳光救助站',
    phone: '13811113333',
    email: 'lixh@email.com',
    status: 'active',
    createdAt: '2024-05-10'
  },
  {
    id: 'u-006',
    username: 'adopter1',
    name: '刘先生',
    role: 'adopter',
    phone: '13922223333',
    email: 'liu@email.com',
    status: 'active',
    createdAt: '2024-06-01'
  },
  {
    id: 'u-007',
    username: 'adopter2',
    name: '陈女士',
    role: 'adopter',
    phone: '13922224444',
    email: 'chen@email.com',
    status: 'active',
    createdAt: '2024-06-15'
  }
]

export function login(username: string, password: string, role: string): Promise<User | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = users.find(u => u.username === username && u.role === role)
      if (user && password === '123456') {
        resolve({ ...user })
      } else {
        resolve(null)
      }
    }, 500)
  })
}
