import { tokenize } from "./tokenize.js";

function createSyntaxError(message, position) {
    const error = new SyntaxError(`${message} at position ${position}.`);
    error.position = position;
    return error;
}

function describeToken(token) {
    if (token.type === "number") {
        return `number ${token.value}`;
    }

    if (token.type === "variable") {
        return `variable "${token.value}"`;
    }

    if (token.type === "function") {
        return `function "${token.value}"`;
    }

    if (token.type === "operator") {
        return `operator "${token.value}"`;
    }

    if (token.type === "leftParen") {
        return '"("';
    }

    if (token.type === "rightParen") {
        return '")"';
    }

    return token.type;
}

function tokenLength(token) {
    if (token.type === "number") {
        return String(token.value).length;
    }

    if (token.type === "variable" || token.type === "function") {
        return token.value.length;
    }

    return 1;
}

function getEndPosition(tokens) {
    if (tokens.length === 0) {
        return 0;
    }

    const lastToken = tokens[tokens.length - 1];
    return lastToken.position + tokenLength(lastToken);
}

export function parse(input) {
    const tokens = Array.isArray(input) ? input : tokenize(input);
    let index = 0;

    function current() {
        return tokens[index];
    }

    function isAtEnd() {
        return index >= tokens.length;
    }

    function consume() {
        return tokens[index++];
    }

    function isOperator(...values) {
        const token = current();
        return Boolean(
            token &&
            token.type === "operator" &&
            values.includes(token.value)
        );
    }

    function parseExpression() {
        return parseAdditive();
    }

    function parseAdditive() {
        let node = parseMultiplicative();

        while (isOperator("+", "-")) {
            const operator = consume();
            const right = parseMultiplicative();

            node = {
                type: "binary",
                operator: operator.value,
                left: node,
                right,
                position: operator.position
            };
        }

        return node;
    }

    function parseMultiplicative() {
        let node = parseUnary();

        while (isOperator("*", "/")) {
            const operator = consume();
            const right = parseUnary();

            node = {
                type: "binary",
                operator: operator.value,
                left: node,
                right,
                position: operator.position
            };
        }

        return node;
    }

    function parseUnary() {
        if (isOperator("+", "-")) {
            const operator = consume();
            const operand = parseUnary();

            return {
                type: "unary",
                operator: operator.value,
                operand,
                position: operator.position
            };
        }

        return parsePower();
    }

    function parsePower() {
        const base = parsePrimary();

        if (!isOperator("^")) {
            return base;
        }

        const operator = consume();
        const exponent = parseUnary();

        return {
            type: "binary",
            operator: operator.value,
            left: base,
            right: exponent,
            position: operator.position
        };
    }

    function parsePrimary() {
        const token = current();

        if (!token) {
            throw createSyntaxError(
                "Expected an expression",
                getEndPosition(tokens)
            );
        }

        if (token.type === "number") {
            index++;
            return {
                type: "number",
                value: token.value,
                position: token.position
            };
        }

        if (token.type === "variable") {
            index++;
            return {
                type: "variable",
                name: token.value,
                position: token.position
            };
        }

        if (token.type === "function") {
            index++;

            const openParen = current();

            if (!openParen || openParen.type !== "leftParen") {
                throw createSyntaxError(
                    `Expected "(" after function "${token.value}"`,
                    openParen ? openParen.position : token.position + token.value.length
                );
            }

            index++;
            const argument = parseExpression();
            const closeParen = current();

            if (!closeParen || closeParen.type !== "rightParen") {
                throw createSyntaxError(
                    `Expected ")" after function "${token.value}" argument`,
                    closeParen ? closeParen.position : getEndPosition(tokens)
                );
            }

            index++;
            return {
                type: "call",
                name: token.value,
                argument,
                position: token.position
            };
        }

        if (token.type === "leftParen") {
            index++;
            const expression = parseExpression();
            const closeParen = current();

            if (!closeParen || closeParen.type !== "rightParen") {
                throw createSyntaxError(
                    'Expected ")"',
                    closeParen ? closeParen.position : getEndPosition(tokens)
                );
            }

            index++;
            return expression;
        }

        throw createSyntaxError(
            `Unexpected token ${describeToken(token)}`,
            token.position
        );
    }

    const ast = parseExpression();

    if (!isAtEnd()) {
        const token = current();
        throw createSyntaxError(
            `Unexpected token ${describeToken(token)}`,
            token.position
        );
    }

    return ast;
}
