import type { UserDto, UserListQueryParams, UserCreateRequestDto } from '../api/services/user/user.service'
import type { ResponseDto, ResponsePagingDto } from '../api/types/common'

const STORAGE_KEY = 'users'

export const initialUserMockData: UserDto[] = [
  {
    id: '1',
    fullName: 'Nguyễn Minh Anh',
    email: 'minh.anh01@gmail.com',
    phoneNumber: '0977 658 314',
    status: 'active',
    createdAt: '2023-10-20T00:00:00Z',
    updatedAt: '2023-10-20T00:00:00Z'
  },
  {
    id: '2',
    fullName: 'Trần Thị Hòa',
    email: 'hoa.tran92@yahoo.com',
    phoneNumber: '0902 477 153',
    status: 'active',
    createdAt: '2023-10-21T00:00:00Z',
    updatedAt: '2023-10-21T00:00:00Z'
  },
  {
    id: '3',
    fullName: 'Lê Văn Nam',
    email: 'nam.levn@gmail.com',
    phoneNumber: '0989 264 830',
    status: 'active',
    createdAt: '2023-10-22T00:00:00Z',
    updatedAt: '2023-10-22T00:00:00Z'
  },
  {
    id: '4',
    fullName: 'Phạm Thị Mai',
    email: 'mai.pham89@outlook.com',
    phoneNumber: '0936 280 517',
    status: 'active',
    createdAt: '2023-10-23T00:00:00Z',
    updatedAt: '2023-10-23T00:00:00Z'
  },
  {
    id: '5',
    fullName: 'Đỗ Quốc Huy',
    email: 'quochuy.do@gmail.com',
    phoneNumber: '0972 481 536',
    status: 'active',
    createdAt: '2023-10-24T00:00:00Z',
    updatedAt: '2023-10-24T00:00:00Z'
  },
  {
    id: '6',
    fullName: 'Nguyễn Thị Lấp Lánh Ánh Sao Mai',
    email: 'trangthu.nguyen@gmail.com',
    phoneNumber: '0918 735 942',
    status: 'active',
    createdAt: '2023-10-25T00:00:00Z',
    updatedAt: '2023-10-25T00:00:00Z'
  },
  {
    id: '7',
    fullName: 'Bùi Văn Cường',
    email: 'cuong.bui@gmail.com',
    phoneNumber: '0945 226 718',
    status: 'inactive',
    createdAt: '2023-10-26T00:00:00Z',
    updatedAt: '2023-10-26T00:00:00Z'
  },
  {
    id: '8',
    fullName: 'Hoàng Thị Hạnh',
    email: 'hanh.hoang@hotmail.com',
    phoneNumber: '0906 844 273',
    status: 'active',
    createdAt: '2023-10-27T00:00:00Z',
    updatedAt: '2023-10-27T00:00:00Z'
  },
  {
    id: '9',
    fullName: 'Vũ Đức Long',
    email: 'long.vu@gmail.com',
    phoneNumber: '0974 512 839',
    status: 'active',
    createdAt: '2023-10-28T00:00:00Z',
    updatedAt: '2023-10-28T00:00:00Z'
  },
  {
    id: '10',
    fullName: 'Phan Ngọc Linh',
    email: 'linh.phan@gmail.com',
    phoneNumber: '0981 235 467',
    status: 'active',
    createdAt: '2023-10-29T00:00:00Z',
    updatedAt: '2023-10-29T00:00:00Z'
  }
]

const getStorageData = (): UserDto[] => {
  if (typeof window === 'undefined') return initialUserMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialUserMockData)

  return initialUserMockData
}

const setStorageData = (data: UserDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const userMockService = {
  list: async (params?: UserListQueryParams): Promise<ResponsePagingDto<UserDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    let data = getStorageData()

    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(item => {
        return (
          item.fullName.toLowerCase().includes(searchLower) ||
          item.email.toLowerCase().includes(searchLower) ||
          item.phoneNumber.toLowerCase().includes(searchLower)
        )
      })
    }

    if (params?.status && params.status !== ('all' as 'active' | 'inactive')) {
      data = data.filter(item => item.status === params.status)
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

  getById: async (id: string): Promise<ResponseDto<UserDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const data = getStorageData()
    const item = data.find(d => d.id === id)

    if (!item) {
      throw new Error('User not found')
    }

    return {
      statusCode: 200,
      message: 'Success',
      data: item
    }
  },

  deleteById: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const filteredData = storageData.filter(item => item.id !== id)

    if (filteredData.length === storageData.length) {
      throw new Error('User not found')
    }

    setStorageData(filteredData)

    return {
      statusCode: 200,
      message: 'Deleted successfully',
      data: { id }
    }
  },

  create: async (data: UserCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()

    const newItem: UserDto = {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      status: 'active', // Default status
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    setStorageData([newItem, ...storageData])

    return {
      statusCode: 201,
      message: 'Created successfully',
      data: { id: newItem.id }
    }
  },

  activate: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('User not found')
    }

    storageData[index].status = 'active'
    storageData[index].updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Activated successfully',
      data: { id }
    }
  },

  suspend: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('User not found')
    }

    storageData[index].status = 'inactive'
    storageData[index].updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Suspended successfully',
      data: { id }
    }
  }
}
