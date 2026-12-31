export class ServiceError extends Error {
    name = "ServiceError";
}
export class NotFoundError extends ServiceError {
    name = "NotFoundError";
    id;
    constructor(id) {
        super(`Породу не знайдено — ${id}`);
        this.id = id;
    }
}
export function isAbortError(error) {
    return error instanceof Error && error.name === "AbortError";
}
export class HttpError extends ServiceError {
    name = "HttpError";
    status;
    constructor(status) {
        super(`Сервер відповів кодом ${status}`);
        this.status = status;
    }
}
export class NetworkError extends ServiceError {
    name = "NetworkError";
    constructor(cause) {
        super("Збій мережі", { cause });
    }
}
export class ParseError extends ServiceError {
    name = "ParseError";
    constructor(cause) {
        super("Некоректна відповідь API", { cause });
    }
}
export function isTimeoutError(error) {
    return error instanceof Error && error.name === "TimeoutError";
}
//# sourceMappingURL=errors.js.map