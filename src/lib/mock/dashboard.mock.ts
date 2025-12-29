import type { ResponseDto } from '../api/types/common'

export interface DashboardStatsDto {
  overview: {
    totalVisits: number
    itinerariesCreated: number
    newUsers: number
    activeUsers: number
  }
  userGrowth: {
    thisYear: number[]
    lastYear: number[]
  }
  touristActivities: {
    categories: string[]
    data: number[]
  }
  tourismTypes: {
    categories: string[]
    data: number[]
  }
}

const STORAGE_KEY = 'dashboard_stats'

export const initialDashboardMockData: DashboardStatsDto = {
  overview: {
    totalVisits: 10540265,
    itinerariesCreated: 53265,
    newUsers: 6265,
    activeUsers: 16350265
  },
  userGrowth: {
    thisYear: [10000, 12000, 15000, 25000, 22000, 23000, 28000],
    lastYear: [8000, 9000, 11000, 13000, 12000, 18000, 20000]
  },
  touristActivities: {
    categories: [
      'Lưu trú du lịch',
      'Lưu trú khác',
      'Lựa chọn điểm',
      'Lựa nhà vệ OCOP',
      'Lựa hệ ngành',
      'Trải nghiệm SG',
      'Đánh giá',
      'Hỏi nữa',
      'Phản ánh'
    ],
    data: [18000, 30000, 35000, 12000, 25000, 17000, 33000, 38000, 13000]
  },
  tourismTypes: {
    categories: ['Lễ hội', 'Nghỉ dưỡng', 'Tầm linh'],
    data: [35000, 12000, 28000]
  }
}

const getStorageData = (): DashboardStatsDto => {
  if (typeof window === 'undefined') return initialDashboardMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialDashboardMockData)

  return initialDashboardMockData
}

const setStorageData = (data: DashboardStatsDto): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const dashboardMockService = {
  getStats: async (): Promise<ResponseDto<DashboardStatsDto>> => {
    await new Promise(resolve => setTimeout(resolve, 500)) // Simulate network delay

    const data = getStorageData()

    return {
      statusCode: 200,
      message: 'Success',
      data: data
    }
  }
}
