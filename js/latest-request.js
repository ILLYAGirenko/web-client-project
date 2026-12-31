export function createLatestRequest() {
    let current;
    return {
        cancel() {
            current?.abort();
        },
        async run(operation) {
            current?.abort();
            const controller = new AbortController();
            current = controller;
            try {
                const result = await operation(controller.signal);
                controller.signal.throwIfAborted();
                return result;
            }
            finally {
                if (current === controller)
                    current = undefined;
            }
        },
    };
}
export function withTimeout(operation, signal, ms = 5000) {
    return operation(AbortSignal.any([signal, AbortSignal.timeout(ms)]));
}
//# sourceMappingURL=latest-request.js.map