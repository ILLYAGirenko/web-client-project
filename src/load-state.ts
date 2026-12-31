import { HttpError, NetworkError, NotFoundError, ParseError, ServiceError, isTimeoutError } from "./errors.js";
import { isRetryable } from "./retry.js";

export interface ErrorInfo {
  message: string;
  canRetry: boolean;
}

export type LoadState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "empty" }
  | ({ status: "error" } & ErrorInfo);

export function toListState<T>(data: T[]): LoadState<T[]> {
  return data.length ? { status: "success", data } : { status: "empty" };
}

export function describeError(error: unknown): ErrorInfo {
  if (error instanceof NotFoundError) return { message: "Породу не знайдено", canRetry: false };
  if (error instanceof ParseError) return { message: "Сервер повернув некоректні дані.", canRetry: false };
  if (error instanceof NetworkError) {
    return { message: "Немає з’єднання із сервером. Перевірте мережу.", canRetry: true };
  }
  if (isTimeoutError(error)) return { message: "Час очікування відповіді вичерпано.", canRetry: true };
  if (error instanceof HttpError) {
    const canRetry = isRetryable(error);
    const message = error.status === 429 ? "Забагато запитів. Зачекайте трохи."
      : canRetry ? "Сервер тимчасово недоступний." : "Сервер відхилив запит.";
    return { message, canRetry };
  }
  return { message: "Не вдалося завантажити дані.", canRetry: error instanceof ServiceError };
}
