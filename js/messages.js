const missing = new Map([
    ["rating", "Оберіть оцінку"],
    ["consent", "Підтвердьте згоду з правилами публікації відгуку."],
    ["email", "Введіть адресу електронної пошти."],
    ["category", "Оберіть розмірну групу."],
    ["species", "Оберіть вид тварини."],
]);
export function getNativeMessage(field) {
    const state = field.validity;
    if (state.badInput)
        return field.type === "date" ? "Введіть повну дату." : "Введіть число.";
    if (state.valueMissing)
        return missing.get(field.name) ?? "Заповніть це поле.";
    if (state.typeMismatch)
        return "Введіть адресу у форматі name@example.com.";
    if (state.patternMismatch)
        return field.name === "phone"
            ? "Введіть + і 8–15 цифр без пробілів. Перша цифра має бути від 1 до 9."
            : "Використовуйте малі латинські літери й цифри, між словами ставте один дефіс.";
    if ("minLength" in field && state.tooShort)
        return `Мінімальна кількість символів — ${field.minLength}.`;
    if ("minLength" in field && state.tooLong)
        return `Максимальна кількість символів — ${field.maxLength}.`;
    if (!(field instanceof HTMLInputElement))
        return "";
    if (state.rangeUnderflow)
        return `Найменше допустиме значення — ${field.min}.`;
    if (state.rangeOverflow)
        return `Найбільше допустиме значення — ${field.max}.`;
    if (state.stepMismatch)
        return `Введіть число з кроком ${(field.step || "1").replace(".", ",")}.`;
    return "";
}
//# sourceMappingURL=messages.js.map