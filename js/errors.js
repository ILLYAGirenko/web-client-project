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
//# sourceMappingURL=errors.js.map