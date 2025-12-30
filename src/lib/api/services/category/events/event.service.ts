import { BaseApiService } from '../../base.service'
import type { ResponseDto, ResponsePagingDto, PaginationRequest } from '../../../types/common'
import { eventMockService } from '@/lib/mock/event.mock'

export interface EventDto {
  id: string
  name: string
  address?: string
  province?: string
  ward?: string
  description?: string
  startDate?: string
  endDate?: string
  startTime?: string
  endTime?: string
  sendNotification?: boolean
  images?: string[]
  status: 'active' | 'inactive' | 'pending'
  createdAt?: string
  updatedAt?: string
}

export interface EventCreateRequestDto {
  name: string
  address?: string
  province?: string
  ward?: string
  description?: string
  startDate?: string
  endDate?: string
  startTime?: string
  endTime?: string
  sendNotification?: boolean
  images?: string[]
}

export interface EventUpdateRequestDto extends Partial<EventCreateRequestDto> {
  status?: 'active' | 'inactive' | 'pending'
}

export interface EventListQueryParams extends PaginationRequest {
  status?: string
  search?: string
}

export class EventService extends BaseApiService {
  constructor() {
    super('/categories/events')
  }

  list = async (params?: EventListQueryParams): Promise<ResponsePagingDto<EventDto>> => {
    return eventMockService.list(params)
  }

  getById = async (id: string): Promise<ResponseDto<EventDto>> => {
    return eventMockService.getById(id)
  }

  create = async (data: EventCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    return eventMockService.create(data)
  }

  update = async (id: string, data: EventUpdateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    return eventMockService.update(id, data)
  }

  deleteById = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return eventMockService.deleteById(id)
  }

  activate = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return eventMockService.activate(id)
  }

  suspend = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return eventMockService.suspend(id)
  }
}

export const eventService = new EventService()
