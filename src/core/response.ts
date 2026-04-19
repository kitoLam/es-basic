export class ApiResponse {
  static success(message: string, data?: unknown | undefined) {
    return {
      message,
      data,
    };
  }

  static error(message: string, code?: string | number) {
    return {
      message,
      code: code,
    };
  }
}
