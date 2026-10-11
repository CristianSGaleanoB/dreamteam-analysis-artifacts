export interface HttpResult {
  status: number;
  body?: unknown;
}

export interface ApiError {
  error: string;
}