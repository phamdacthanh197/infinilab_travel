import { BaseApiService } from '../../base.service'
import type { PaginationRequest, ResponseDto, ResponsePagingDto } from '../../../types/common'
import { accommodationMockService } from '@/lib/mock/accommodation.mock'

export interface AccommodationDto {
  id: string
  name: string
  type?: string
  phoneNumber?: string
  address?: string
  province?: string
  ward?: string
  description?: string
  images?: string[]
  link?: string
  openingTime?: string
  closingTime?: string
  priceList?: string
  amenities?: string
  status: 'active' | 'inactive' | 'draft'
  createdAt?: string
  updatedAt?: string
}

export interface AccommodationCreateRequestDto {
  name: string
  type?: string
  phoneNumber?: string
  address?: string
  province?: string
  ward?: string
  description?: string
  images?: string[]
  link?: string
  openingTime?: string
  closingTime?: string
  priceList?: string
  amenities?: string
}

export interface AccommodationUpdateRequestDto {
  name?: string
  type?: string
  phoneNumber?: string
  address?: string
  province?: string
  ward?: string
  description?: string
  images?: string[]
  link?: string
  openingTime?: string
  closingTime?: string
  priceList?: string
  amenities?: string
  status?: 'active' | 'inactive' | 'draft'
}

export interface AccommodationListQueryParams extends PaginationRequest {
  status?: 'active' | 'inactive' | 'draft'
  search?: string
}

export class AccommodationService extends BaseApiService {
  constructor() {
    super('/categories/accommodation')
  }

  list = async (
    params?: AccommodationListQueryParams
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponsePagingDto<AccommodationDto>> => {
    return accommodationMockService.list(params)
  }

  getById = async (
    id: string
    // eslint-disable-next-line lines-around-comment

    // config?: RequestConfig
  ): Promise<ResponseDto<AccommodationDto>> => {
    return accommodationMockService.getById(id)
  }

  create = async (
    data: AccommodationCreateRequestDto
    // eslint-disable-next-line lines-around-comment

    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return accommodationMockService.create(data)
  }

  update = async (
    id: string,
    data: AccommodationUpdateRequestDto
    // eslint-disable-next-line lines-around-comment

    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return accommodationMockService.update(id, data)
  }

  deleteById = async (
    id: string
    // eslint-disable-next-line lines-around-comment

    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return accommodationMockService.deleteById(id)
  }

  activate = async (
    id: string
    // eslint-disable-next-line lines-around-comment

    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return accommodationMockService.activate(id)
  }

  suspend = async (
    id: string
    // eslint-disable-next-line lines-around-comment

    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return accommodationMockService.suspend(id)
  }

  bulkCreate = async (dataList: AccommodationCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    return accommodationMockService.bulkCreate(dataList)
  }
}

export const accommodationService = new AccommodationService()
