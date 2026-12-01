export interface PaginatedResult<T> {
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly totalRecords: number;
  readonly totalPages: number;
  readonly items: readonly T[];
}