import { HttpError, NetworkError, NotFoundError, ParseError, ServiceError, isTimeoutError } from "./errors.js";
import { isRetryable } from "./retry.js";
export function toListState(data) {
    return data.length ? { status: "success", data } : { status: "empty" };
}
export function describeError(error) {
    if (error instanceof NotFoundError)
        return { message: "Породу не знайдено", canRetry: false };
    if (error instanceof ParseError)
        return { message: "Сервер повернув некоректні дані.", canRetry: false };
    if (error instanceof NetworkError) {
        return { message: "Немає з’єднання із сервером. Перевірте мережу.", canRetry: true };
    }
    if (isTimeoutError(error))
        return { message: "Час очікування відповіді вичерпано.", canRetry: true };
    if (error instanceof HttpError) {
        const canRetry = isRetryable(error);
        const message = error.status === 429 ? "Забагато запитів. Зачекайте трохи."
            : canRetry ? "Сервер тимчасово недоступний." : "Сервер відхилив запит.";
        return { message, canRetry };
    }
    return { message: "Не вдалося завантажити дані.", canRetry: error instanceof ServiceError };
}
//# sourceMappingURL=load-state.js.map