interface Delayed<Args extends unknown[]> {
  (...args: Args): void;
  cancel(): void;
}

export function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number,
): Delayed<Args> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  function delayed(...args: Args): void {
    clearTimeout(timer);
    timer = setTimeout(() => callback(...args), delay);
  }
  delayed.cancel = () => clearTimeout(timer);
  return delayed;
}
