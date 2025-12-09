// Query Parameter Types
export interface PaginationQueryParams {
  search?: string;
  perPage?: number;
  class?: string;
  page?: number;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
}
