import type { TaskMyState } from '@/utils/enum';
import type { ENUM_COMMON_STATUS, ENUM_GENDER, TaskState } from './api';

// Query Parameter Types
export interface PaginationQueryParams {
  search?: string;
  perPage?: number;
  class?: string;
  page?: number;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
}
