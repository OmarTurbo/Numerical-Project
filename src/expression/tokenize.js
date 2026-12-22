const SUPPORTED_FUNCTIONS = new Set([
    "sin",
    "cos",
    "tan",
    "sqrt",
    "abs",
    "ln",
    "log",
    "exp"
]);

const OPERATORS = new Set(["+", "-", "*", "/", "^"]);

function isDigit(character) {
    return character >= "0" && character <= "9";
}

function isIdentifierStart(character) {
    return /[A-Za-z_]/.test(character);
}

function isIdentifierPart(character) {
    return /[A-Za-z0-9_]/.test(character);
}

function createSyntaxError(message, position) {
    const error = new SyntaxError(`${message} at position ${position}.`);
    error.position = position;
    return error;
}

function endsValue(token) {
    return (
        token.type === "number" ||
        token.type === "variable" ||
        token.type === "rightParen"
    );
}

function startsValue(token) {
    return (
        token.type === "number" ||
        token.type === "variable" ||
        token.type === "leftParen" ||
        token.type === "function"
    );
}

export function tokenize(expression) {
    if (typeof expression !== "string") {
        throw new TypeError("Expression must be a string.");
    }

    const tokens = [];
    let index = 0;

    function addToken(token) {
        const previous = tokens[tokens.length - 1];

        if (previous && endsValue(previous) && startsValue(token)) {
            throw createSyntaxError(
                "Implicit multiplication is not supported; use * between values",
                token.position
            );
        }

        tokens.push(token);
    }

    while (index < expression.length) {
        const character = expression[index];

        if (/\s/.test(character)) {
            index++;
            continue;
        }

        if (
            isDigit(character) ||
            (character === "." && isDigit(expression[index + 1]))
        ) {
            const start = index;
            let hasDigits = false;

            while (isDigit(expression[index])) {
                hasDigits = true;
                index++;
            }

            if (expression[index] === ".") {
                index++;

                while (isDigit(expression[index])) {
                    hasDigits = true;
                    index++;
                }

                if (!isDigit(expression[index - 1])) {
                    throw createSyntaxError(
                        "A decimal point must be followed by a digit",
                        index - 1
                    );
                }
            }

            if (!hasDigits) {
                throw createSyntaxError("Malformed number", start);
            }

            if (expression[index] === ".") {
                throw createSyntaxError(
                    "Malformed number: multiple decimal points",
                    index
                );
            }

            addToken({
                type: "number",
                value: Number(expression.slice(start, index)),
                position: start
            });

            continue;
        }

        if (isIdentifierStart(character)) {
            const start = index;

            while (
                index < expression.length &&
                isIdentifierPart(expression[index])
            ) {
                index++;
            }

            const identifier = expression.slice(start, index);

            if (identifier === "x") {
                addToken({
                    type: "variable",
                    value: "x",
                    position: start
                });
                continue;
            }

            if (SUPPORTED_FUNCTIONS.has(identifier)) {
                addToken({
                    type: "function",
                    value: identifier,
                    position: start
                });
                continue;
            }

            throw createSyntaxError(
                `Unsupported identifier "${identifier}"`,
                start
            );
        }

        if (OPERATORS.has(character)) {
            addToken({
                type: "operator",
                value: character,
                position: index
            });
            index++;
            continue;
        }

        if (character === "(") {
            addToken({ type: "leftParen", position: index });
            index++;
            continue;
        }

        if (character === ")") {
            addToken({ type: "rightParen", position: index });
            index++;
            continue;
        }

        throw createSyntaxError(
            `Unsupported character "${character}"`,
            index
        );
    }

    return tokens;
}
