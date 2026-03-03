import type {
  AccommodationCreateRequestDto,
  AccommodationDto,
  AccommodationListQueryParams,
  AccommodationUpdateRequestDto
} from '../api/services/category/accommodation/accommodation.service'
import type { ResponseDto, ResponsePagingDto } from '../api/types/common'

const STORAGE_KEY = 'accommodations'

export const initialAccommodationMockData: AccommodationDto[] = [
  {
    id: 'a1',
    name: 'Khu nghỉ dưỡng Biển Xanh',
    phoneNumber: '0988123456',
    address: 'Thị trấn Lăng Cô, Huyện Phú Lộc',
    province: 'Thừa Thiên Huế',
    ward: 'Lăng Cô',
    description: 'Resort ven biển với bãi biển riêng, phù hợp nghỉ dưỡng gia đình.',
    images: [],
    status: 'active',
    createdAt: '2025-10-20T00:00:00Z',
    updatedAt: '2025-10-20T00:00:00Z'
  },
  {
    id: 'a2',
    name: 'Homestay Suối Nguồn',
    phoneNumber: '0911222333',
    address: 'Xã Tả Van, Huyện Sa Pa',
    province: 'Lào Cai',
    ward: 'Tả Van',
    description: 'Homestay view ruộng bậc thang, trải nghiệm văn hóa bản địa.',
    images: [],
    status: 'active',
    createdAt: '2025-10-22T00:00:00Z',
    updatedAt: '2025-10-22T00:00:00Z'
  },
  {
    id: 'a3',
    name: 'Khách sạn Hồ Gươm Central',
    phoneNumber: '02438234567',
    address: 'Phố Hàng Trống, Quận Hoàn Kiếm',
    province: 'Hà Nội',
    ward: 'Hàng Trống',
    description: 'Khách sạn trung tâm gần Hồ Gươm, thuận tiện di chuyển.',
    images: [],
    status: 'active',
    createdAt: '2025-10-23T00:00:00Z',
    updatedAt: '2025-10-23T00:00:00Z'
  },
  {
    id: 'a4',
    name: 'Ecolodge Tràng An',
    phoneNumber: '0909090909',
    address: 'Xã Trường Yên, Huyện Hoa Lư',
    province: 'Ninh Bình',
    ward: 'Trường Yên',
    description: 'Khu lưu trú sinh thái gần quần thể Tràng An.',
    images: [],
    status: 'active',
    createdAt: '2025-10-24T00:00:00Z',
    updatedAt: '2025-10-24T00:00:00Z'
  },
  {
    id: 'a5',
    name: 'Farmstay Đồng Quê',
    phoneNumber: '0977666888',
    address: 'Xã Đông Minh, Huyện Tiền Hải',
    province: 'Thái Bình',
    ward: 'Đông Minh',
    description: 'Trải nghiệm nông trại ven biển, phù hợp nhóm gia đình.',
    images: [],
    status: 'inactive',
    createdAt: '2025-10-18T00:00:00Z',
    updatedAt: '2025-10-18T00:00:00Z'
  },
  {
    id: 'a6',
    name: 'Nhà nghỉ Đèo Hải Vân',
    phoneNumber: '0933444555',
    address: 'Đèo Hải Vân, Thị trấn Lăng Cô',
    province: 'Thừa Thiên Huế',
    ward: 'Lăng Cô',
    description: 'Điểm dừng chân gần đèo, thuận tiện phượt thủ.',
    images: [],
    status: 'active',
    createdAt: '2025-10-19T00:00:00Z',
    updatedAt: '2025-10-19T00:00:00Z'
  },
  {
    id: 'a7',
    name: 'Bungalow Cồn Vành',
    phoneNumber: '0966555444',
    address: 'Xã Đông Minh, Huyện Tiền Hải',
    province: 'Thái Bình',
    ward: 'Đông Minh',
    description: 'Bungalow hướng biển, dịch vụ BBQ buổi tối.',
    images: [],
    status: 'active',
    createdAt: '2025-10-21T00:00:00Z',
    updatedAt: '2025-10-21T00:00:00Z'
  },
  {
    id: 'a8',
    name: 'Nhà khách Thác Prenn',
    phoneNumber: '0263388999',
    address: 'Phường 3, TP Đà Lạt',
    province: 'Lâm Đồng',
    ward: 'Phường 3',
    description: 'Nhà khách gần thác Prenn, không gian yên tĩnh.',
    images: [],
    status: 'active',
    createdAt: '2025-10-17T00:00:00Z',
    updatedAt: '2025-10-17T00:00:00Z'
  }
]

const getStorageData = (): AccommodationDto[] => {
  if (typeof window === 'undefined') return initialAccommodationMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialAccommodationMockData)

  return initialAccommodationMockData
}

const setStorageData = (data: AccommodationDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const accommodationMockService = {
  list: async (params?: AccommodationListQueryParams): Promise<ResponsePagingDto<AccommodationDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    let data = getStorageData()

    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(item => {
        return (
          item.name.toLowerCase().includes(searchLower) ||
          item.address?.toLowerCase().includes(searchLower) ||
          item.description?.toLowerCase().includes(searchLower) ||
          item.phoneNumber?.toLowerCase().includes(searchLower)
        )
      })
    }

    if (params?.status && params.status !== ('all' as 'active' | 'inactive')) {
      data = data.filter(item => item.status === params.status)
    }

    if (params?.orderBy) {
      data.sort((a, b) => {
        const aValue = a[params.orderBy as keyof AccommodationDto] as string
        const bValue = b[params.orderBy as keyof AccommodationDto] as string

        if (aValue < bValue) return params.orderDirection === 'asc' ? -1 : 1
        if (aValue > bValue) return params.orderDirection === 'asc' ? 1 : -1

        return 0
      })
    }

    const page = params?.page || 1
    const perPage = params?.perPage || 10
    const startIndex = (page - 1) * perPage
    const endIndex = startIndex + perPage
    const paginatedData = data.slice(startIndex, endIndex)

    return {
      statusCode: 200,
      message: 'Success',
      data: paginatedData,
      _metadata: {
        pagination: {
          page,
          perPage,
          total: data.length,
          totalPage: Math.ceil(data.length / perPage),
          search: params?.search,
          orderBy: params?.orderBy,
          orderDirection: params?.orderDirection
        }
      }
    }
  },

  getById: async (id: string): Promise<ResponseDto<AccommodationDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const data = getStorageData()
    const item = data.find(d => d.id === id)

    if (!item) {
      throw new Error('Accommodation not found')
    }

    return {
      statusCode: 200,
      message: 'Success',
      data: item
    }
  },

  create: async (data: AccommodationCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const newId = String(Date.now())

    const newItem: AccommodationDto = {
      id: newId,
      name: data.name,
      phoneNumber: data.phoneNumber,
      address: data.address,
      province: data.province,
      ward: data.ward,
      description: data.description,
      images: data.images ?? [],
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    storageData.push(newItem)
    setStorageData(storageData)

    return {
      statusCode: 201,
      message: 'Created successfully',
      data: { id: newId }
    }
  },

  update: async (id: string, data: AccommodationUpdateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('Accommodation not found')
    }

    storageData[index] = {
      ...storageData[index],
      ...data,
      province: data.province ?? storageData[index].province ?? '',
      ward: data.ward ?? storageData[index].ward ?? '',
      phoneNumber: data.phoneNumber ?? storageData[index].phoneNumber ?? '',
      images: data.images ?? storageData[index].images ?? [],
      updatedAt: new Date().toISOString()
    }

    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Updated successfully',
      data: { id }
    }
  },

  deleteById: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const filteredData = storageData.filter(item => item.id !== id)

    if (filteredData.length === storageData.length) {
      throw new Error('Accommodation not found')
    }

    setStorageData(filteredData)

    return {
      statusCode: 200,
      message: 'Deleted successfully',
      data: { id }
    }
  },

  activate: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const item = storageData.find(d => d.id === id)

    if (!item) {
      throw new Error('Accommodation not found')
    }

    item.status = 'active'
    item.updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Activated successfully',
      data: { id }
    }
  },

  suspend: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const item = storageData.find(d => d.id === id)

    if (!item) {
      throw new Error('Accommodation not found')
    }

    item.status = 'inactive'
    item.updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Suspended successfully',
      data: { id }
    }
  },

  bulkCreate: async (dataList: AccommodationCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    await new Promise(resolve => setTimeout(resolve, 1000))

    const storageData = getStorageData()
    const now = new Date().toISOString()

    const newItems: AccommodationDto[] = dataList.map((data, index) => ({
      id: String(Date.now() + index),
      name: data.name,
      phoneNumber: data.phoneNumber,
      address: data.address,
      province: data.province,
      ward: data.ward,
      description: data.description,
      images: data.images ?? [],
      status: 'active',
      createdAt: now,
      updatedAt: now
    }))

    const updatedData = [...storageData, ...newItems]

    setStorageData(updatedData)

    return {
      statusCode: 201,
      message: `Bulk created ${newItems.length} accommodations successfully`,
      data: { count: newItems.length }
    }
  }
}
