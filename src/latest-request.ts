export function createLatestRequest() {
  let current: AbortController | undefined;
  return {
    cancel(): void {
      current?.abort();
    },
    async run<T>(operation: (signal: AbortSignal) => Promise<T>): Promise<T> {
      current?.abort();
      const controller = new AbortController();
      current = controller;
      try {
        const result = await operation(controller.signal);
        controller.signal.throwIfAborted();
        return result;
      } finally {
        if (current === controller) current = undefined;
      }
    },
  };
}

export function withTimeout<T>(
  operation: (signal: AbortSignal) => Promise<T>, signal: AbortSignal, ms = 5000,
): Promise<T> {
  return operation(AbortSignal.any([signal, AbortSignal.timeout(ms)]));
}
