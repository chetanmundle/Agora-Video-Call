export interface AppResponse<T> {
  isSuccess: boolean;
  message: string;
  statusCode: number;
  data: T;
}
