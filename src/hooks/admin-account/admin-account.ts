import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { adminAccountService } from '@/lib/api/services/admin-account/admin-account.service'
import type {
  AdminAccountListQueryParams,
  AdminAccountCreateRequestDto
} from '@/lib/api/services/admin-account/admin-account.service'

const QUERY_KEY = 'admin-accounts'

export const useAdminAccounts = (params?: AdminAccountListQueryParams) => {
  return useQuery({
    queryKey: [QUERY_KEY, params],
    queryFn: () => adminAccountService.list(params)
  })
}

export const useAdminAccount = (id: string) => {
  return useQuery({
    queryKey: [QUERY_KEY, id],
    queryFn: () => adminAccountService.getById(id),
    enabled: !!id
  })
}

export const useCreateAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: AdminAccountCreateRequestDto) => adminAccountService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useUpdateAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: AdminAccountCreateRequestDto }) =>
      adminAccountService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useDeleteAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => adminAccountService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useActivateAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => adminAccountService.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useSuspendAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => adminAccountService.suspend(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}
