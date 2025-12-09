import { BaseApiService } from '../../base.service'
import type { ResponseDto, ResponsePagingDto, RequestConfig } from '../../../types/common'
import type { PaginationRequest } from '../../../types/common'
import { touristDestinationMockService } from '@/lib/mock/tourist-destination.mock'

/**
 * Tourist Destination types
 */
export interface TouristDestinationDto {
  id: string
  name: string
  address?: string
  province?: string
  ward?: string
  description?: string
  fairyTale?: string
  images?: string[]
  status: 'active' | 'inactive' | 'pending'
  createdAt?: string
  updatedAt?: string
}

export interface TouristDestinationCreateRequestDto {
  name: string
  address?: string
  province?: string
  ward?: string
  description?: string
  fairyTale?: string
  images?: string[]
}

export interface TouristDestinationUpdateRequestDto {
  name?: string
  address?: string
  province?: string
  ward?: string
  description?: string
  fairyTale?: string
  images?: string[]
  status?: 'active' | 'inactive' | 'pending'
}

export interface TouristDestinationListQueryParams extends PaginationRequest {
  status?: 'active' | 'inactive' | 'pending'
  search?: string
}

/**
 * Tourist Destination Service
 * Handles all tourist destination-related API calls for category/tourism
 * Currently uses mock service with sessionStorage
 */
export class TouristDestinationService extends BaseApiService {
  constructor() {
    super('/categories/tourism')
  }

  
  /**
   * Get all tourist destinations with pagination
   */
  list = async (
    params?: TouristDestinationListQueryParams,
    config?: RequestConfig
  ): Promise<ResponsePagingDto<TouristDestinationDto>> => {
    // Use mock service for now
    return touristDestinationMockService.list(params)
  }

  /**
   * Get a single tourist destination by ID
   */
  getById = async (
    id: string,
    config?: RequestConfig
  ): Promise<ResponseDto<TouristDestinationDto>> => {
    // Use mock service for now
    return touristDestinationMockService.getById(id)
  }

  /**
   * Create a new tourist destination
   */
  create = async (
    data: TouristDestinationCreateRequestDto,
    config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    // Use mock service for now
    return touristDestinationMockService.create(data)
  }

  /**
   * Update an existing tourist destination
   */
  update = async (
    id: string,
    data: TouristDestinationUpdateRequestDto,
    config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    // Use mock service for now
    return touristDestinationMockService.update(id, data)
  }

  /**
   * Delete a tourist destination
   */
  deleteById = async (
    id: string,
    config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    // Use mock service for now
    return touristDestinationMockService.deleteById(id)
  }

  /**
   * Activate a tourist destination
   */
  activate = async (
    id: string,
    config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    // Use mock service for now
    return touristDestinationMockService.activate(id)
  }

  /**
   * Suspend a tourist destination
   */
  suspend = async (
    id: string,
    config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    // Use mock service for now
    return touristDestinationMockService.suspend(id)
  }
}

export const touristDestinationService = new TouristDestinationService()

