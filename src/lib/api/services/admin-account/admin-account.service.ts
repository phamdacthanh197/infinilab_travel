import { BaseApiService } from '../base.service'
import type { PaginationRequest, ResponseDto, ResponsePagingDto } from '../../types/common'
import { adminAccountMockService } from '@/lib/mock/admin-account.mock'

export interface AdminAccountDto {
  id: string
  fullName: string
  email: string
  phoneNumber: string
  status: 'active' | 'inactive'
  role: 'admin' | 'user'
  password?: string
  createdAt: string
  updatedAt: string
  avatar?: string
  gender?: 'male' | 'female'
  birthday?: string
  address?: string
}

export interface AdminAccountCreateRequestDto {
  fullName: string
  email: string
  phoneNumber: string
  password?: string
  role?: 'admin' | 'user'
  avatar?: string
  gender?: 'male' | 'female'
  birthday?: string
  address?: string
}

export interface AdminAccountListQueryParams extends PaginationRequest {
  status?: 'active' | 'inactive'
  search?: string
  fromDate?: string
  toDate?: string
}

export class AdminAccountService extends BaseApiService {
  constructor() {
    super('/admin-accounts')
  }

  list = async (params?: AdminAccountListQueryParams): Promise<ResponsePagingDto<AdminAccountDto>> => {
    return adminAccountMockService.list(params)
  }

  getById = async (id: string): Promise<ResponseDto<AdminAccountDto>> => {
    return adminAccountMockService.getById(id)
  }

  deleteById = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.deleteById(id)
  }

  create = async (data: AdminAccountCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.create(data)
  }

  update = async (id: string, data: AdminAccountCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.update(id, data)
  }

  activate = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.activate(id)
  }

  suspend = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.suspend(id)
  }
}

export const adminAccountService = new AdminAccountService()
