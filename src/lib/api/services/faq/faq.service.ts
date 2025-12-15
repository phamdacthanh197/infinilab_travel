import { BaseApiService } from '../base.service'
import type { PaginationRequest, RequestConfig, ResponseDto, ResponsePagingDto } from '../../types/common'
import { faqMockService } from '@/lib/mock/faq.mock'

export interface FaqDto {
  id: string
  question: string
  answer: string
  order?: number
  createdAt?: string
  updatedAt?: string
}

export interface FaqCreateRequestDto {
  question: string
  answer: string
  order?: number
}

export interface FaqUpdateRequestDto {
  question?: string
  answer?: string
  order?: number
}

export interface FaqListQueryParams extends PaginationRequest {
  search?: string
  orderBy?: 'order' | 'createdAt' | 'question'
  orderDirection?: 'asc' | 'desc'
}

export class FaqService extends BaseApiService {
  constructor() {
    super('/faq')
  }

  list = async (
    params?: FaqListQueryParams,
    config?: RequestConfig
  ): Promise<ResponsePagingDto<FaqDto>> => {
    return faqMockService.list(params)
  }

  getById = async (id: string, config?: RequestConfig): Promise<ResponseDto<FaqDto>> => {
    return faqMockService.getById(id)
  }

  create = async (data: FaqCreateRequestDto, config?: RequestConfig): Promise<ResponseDto<{ id: string }>> => {
    return faqMockService.create(data)
  }

  update = async (
    id: string,
    data: FaqUpdateRequestDto,
    config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return faqMockService.update(id, data)
  }

  deleteById = async (id: string, config?: RequestConfig): Promise<ResponseDto<{ id: string }>> => {
    return faqMockService.deleteById(id)
  }
}

export const faqService = new FaqService()

