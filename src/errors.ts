export class ServiceError extends Error {
  override name = "ServiceError";
}

export class NotFoundError extends ServiceError {
  override name = "NotFoundError";
  readonly id: string;

  constructor(id: string) {
    super(`Породу не знайдено — ${id}`);
    this.id = id;
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

export class HttpError extends ServiceError {
  override name = "HttpError";
  readonly status: number;

  constructor(status: number) {
    super(`Сервер відповів кодом ${status}`);
    this.status = status;
  }
}

export class NetworkError extends ServiceError {
  override name = "NetworkError";

  constructor(cause: unknown) {
    super("Збій мережі", { cause });
  }
}

export class ParseError extends ServiceError {
  override name = "ParseError";

  constructor(cause?: unknown) {
    super("Некоректна відповідь API", { cause });
  }
}

export function isTimeoutError(error: unknown): boolean {
  return error instanceof Error && error.name === "TimeoutError";
}
