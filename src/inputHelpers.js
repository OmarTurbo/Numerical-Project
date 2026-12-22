export function insertText(
    value,
    selectionStart,
    selectionEnd,
    text,
    cursorBack = 0
) {
    const start = Math.min(selectionStart, selectionEnd);
    const end = Math.max(selectionStart, selectionEnd);
    const safeCursorBack = Math.max(0, Math.min(cursorBack, text.length));

    return {
        value: value.slice(0, start) + text + value.slice(end),
        cursor: start + text.length - safeCursorBack
    };
}

export function insertAtCursor(input, text, cursorBack = 0) {
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    const result = insertText(input.value, start, end, text, cursorBack);

    input.value = result.value;
    input.setSelectionRange(result.cursor, result.cursor);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();

    return result;
}

export function attachHelperButtons(buttons, input) {
    for (const button of buttons) {
        button.addEventListener("click", () => {
            const text = button.dataset.insert;

            if (text === undefined) {
                return;
            }

            const cursorBack = Number(button.dataset.cursorBack ?? 0);
            insertAtCursor(
                input,
                text,
                Number.isFinite(cursorBack) ? cursorBack : 0
            );
        });
    }
}
