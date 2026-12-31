import { delay } from "./delay.js";
import { HttpError, NetworkError, isTimeoutError } from "./errors.js";
export function isRetryable(error, signal) {
    if (signal?.aborted)
        return false;
    if (error instanceof HttpError) {
        return error.status === 429 || (error.status >= 500 && error.status < 600);
    }
    return error instanceof NetworkError || isTimeoutError(error);
}
export function backoffDelay(attempt, baseDelayMs, random = Math.random) {
    return Math.round(baseDelayMs * 2 ** (attempt - 1) * (1 + random()) / 2);
}
export async function retry(operation, { attempts = 3, baseDelayMs = 500, random, signal } = {}) {
    for (let attempt = 1;; attempt++) {
        signal?.throwIfAborted();
        try {
            return await operation(attempt);
        }
        catch (error) {
            if (attempt >= attempts || isRetryable(error, signal) === false)
                throw error;
            await delay(backoffDelay(attempt, baseDelayMs, random), signal);
        }
    }
}
//# sourceMappingURL=retry.js.map