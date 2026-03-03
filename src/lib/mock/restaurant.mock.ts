import type { PaginationRequest, ResponseDto, ResponsePagingDto } from '../api/types/common'

export interface RestaurantDto {
  id: string
  name: string
  type: string
  phoneNumber?: string
  address?: string
  description?: string
  images?: string[]
  googleMapLink?: string
  operatingTime?: string
  price?: string
  amenities?: string[]
  status: 'active' | 'inactive' | 'pending' | 'draft'
  createdAt?: string
  updatedAt?: string
}

const STORAGE_KEY = 'category_restaurants'

const getRestaurants = (): RestaurantDto[] => {
  if (typeof window === 'undefined') {
    return []
  }

  const stored = localStorage.getItem(STORAGE_KEY)

  return stored ? JSON.parse(stored) : []
}

const saveRestaurants = (items: RestaurantDto[]) => {
  if (typeof window === 'undefined') {
    return
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

// Initial mock data
if (typeof window !== 'undefined' && !localStorage.getItem(STORAGE_KEY)) {
  const initialData: RestaurantDto[] = [
    {
      id: '1',
      name: 'Nhà hàng Sen Tây Hồ',
      type: 'nha_hang',
      phoneNumber: '02437199242',
      address: '614 Lạc Long Quân, Tây Hồ, Hà Nội',
      description: 'Nhà hàng buffet nổi tiếng tại Hà Nội.',
      status: 'active',
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      name: 'Nhà hàng Ngon',
      type: 'quan_an',
      phoneNumber: '02439428162',
      address: '18 Phan Bội Châu, Hoàn Kiếm, Hà Nội',
      description: 'Nơi hội tụ tinh hoa ẩm thực ba miền.',
      status: 'active',
      createdAt: new Date().toISOString()
    }
  ]

  saveRestaurants(initialData)
}

export const restaurantMockService = {
  list: async (
    params?: PaginationRequest & { search?: string; status?: string }
  ): Promise<ResponsePagingDto<RestaurantDto>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    let items = getRestaurants()

    if (params?.search) {
      const search = params.search.toLowerCase()

      items = items.filter(i => i.name.toLowerCase().includes(search) || i.address?.toLowerCase().includes(search))
    }

    if (params?.status && params.status !== 'all') {
      items = items.filter(i => i.status === params.status)
    }

    const page = params?.page || 1
    const perPage = params?.perPage || 10
    const total = items.length
    const data = items.slice((page - 1) * perPage, page * perPage)

    return {
      statusCode: 200,
      message: 'Success',
      data,
      _metadata: {
        pagination: {
          page,
          perPage,
          total,
          totalPage: Math.ceil(total / perPage)
        }
      }
    }
  },

  getById: async (id: string): Promise<ResponseDto<RestaurantDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const items = getRestaurants()
    const item = items.find(i => i.id === id)

    if (!item) {
      throw new Error('Not found')
    }

    return {
      statusCode: 200,
      message: 'Success',
      data: item
    }
  },

  create: async (data: any): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const items = getRestaurants()
    const newId = Math.random().toString(36).substring(7)

    const newItem: RestaurantDto = {
      ...data,
      id: newId,
      status: 'active',
      createdAt: new Date().toISOString()
    }

    items.unshift(newItem)
    saveRestaurants(items)

    return {
      statusCode: 201,
      message: 'Created',
      data: { id: newId }
    }
  },

  update: async (id: string, data: any): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const items = getRestaurants()
    const index = items.findIndex(i => i.id === id)

    if (index === -1) {
      throw new Error('Not found')
    }

    items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() }
    saveRestaurants(items)

    return {
      statusCode: 200,
      message: 'Updated',
      data: { id }
    }
  },

  deleteById: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    let items = getRestaurants()

    items = items.filter(i => i.id !== id)
    saveRestaurants(items)

    return {
      statusCode: 200,
      message: 'Deleted',
      data: { id }
    }
  },

  activate: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return restaurantMockService.update(id, { status: 'active' })
  },

  suspend: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return restaurantMockService.update(id, { status: 'inactive' })
  },

  bulkCreate: async (dataList: any[]): Promise<ResponseDto<{ count: number }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const items = getRestaurants()

    const newItems = dataList.map((data, index) => ({
      ...data,
      id: Math.random().toString(36).substring(7) + index,
      status: 'active',
      createdAt: new Date().toISOString()
    }))

    items.unshift(...newItems)
    saveRestaurants(items)

    return {
      statusCode: 201,
      message: 'Success',
      data: { count: newItems.length }
    }
  }
}
