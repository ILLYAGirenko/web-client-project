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
