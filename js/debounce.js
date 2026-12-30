export function debounce(callback, delay) {
    let timer;
    function delayed(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => callback(...args), delay);
    }
    delayed.cancel = () => clearTimeout(timer);
    return delayed;
}
//# sourceMappingURL=debounce.js.map