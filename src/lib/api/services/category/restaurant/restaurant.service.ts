import { BaseApiService } from '../../base.service'
import type { PaginationRequest, ResponseDto, ResponsePagingDto } from '../../../types/common'
import { restaurantMockService } from '@/lib/mock/restaurant.mock'
import type { RestaurantDto } from '@/lib/mock/restaurant.mock'
import type { RestaurantExcelRowData } from '@/types/excel-import/restaurant-excel.types'

export interface RestaurantCreateRequestDto {
  name: string
  type: string
  email?: string
  phoneNumber?: string
  address?: string
  description?: string
  images?: string[]
}

export interface RestaurantUpdateRequestDto {
  name?: string
  type?: string
  email?: string
  phoneNumber?: string
  address?: string
  description?: string
  images?: string[]
  status?: 'active' | 'inactive' | 'pending'
}

export interface RestaurantListQueryParams extends PaginationRequest {
  status?: 'active' | 'inactive' | 'pending'
  search?: string
}

export class RestaurantService extends BaseApiService {
  constructor() {
    super('/category/restaurant')
  }

  list = async (params?: RestaurantListQueryParams): Promise<ResponsePagingDto<RestaurantDto>> => {
    return restaurantMockService.list(params)
  }

  getById = async (id: string): Promise<ResponseDto<RestaurantDto>> => {
    return restaurantMockService.getById(id)
  }

  create = async (data: RestaurantCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    return restaurantMockService.create(data)
  }

  update = async (id: string, data: RestaurantUpdateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    return restaurantMockService.update(id, data)
  }

  deleteById = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return restaurantMockService.deleteById(id)
  }

  activate = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return restaurantMockService.activate(id)
  }

  suspend = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return restaurantMockService.suspend(id)
  }

  bulkCreate = async (dataList: RestaurantCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    return restaurantMockService.bulkCreate(dataList)
  }
}

export const restaurantService = new RestaurantService()
export type { RestaurantDto }
