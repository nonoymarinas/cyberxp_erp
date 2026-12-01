export interface ApiResponse<T> {

  success: boolean;

  message: string | null;

  errorCode: string | null;

  errors: Record<string, string[]> | null;

  traceId: string | null;

  data: T | null;

}