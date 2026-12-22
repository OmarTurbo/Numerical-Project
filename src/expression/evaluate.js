import { parse } from "./parse.js";

export class ExpressionEvaluationError extends Error {
    constructor(message, position, code = "EVALUATION_ERROR") {
        super(`${message} at position ${position}.`);
        this.name = "ExpressionEvaluationError";
        this.position = position;
        this.code = code;
    }
}

function createEvaluationError(message, position, code) {
    return new ExpressionEvaluationError(message, position, code);
}

function evaluateBinary(node, x) {
    const left = evaluateNode(node.left, x);
    const right = evaluateNode(node.right, x);
    let result;

    if (node.operator === "+") {
        result = left + right;
    } else if (node.operator === "-") {
        result = left - right;
    } else if (node.operator === "*") {
        result = left * right;
    } else if (node.operator === "/") {
        if (right === 0) {
            throw createEvaluationError(
                "Division by zero is not allowed",
                node.position,
                "DIVISION_BY_ZERO"
            );
        }

        result = left / right;
    } else if (node.operator === "^") {
        result = left ** right;
    } else {
        throw createEvaluationError(
            `Unsupported operator "${node.operator}"`,
            node.position,
            "UNSUPPORTED_OPERATOR"
        );
    }

    if (!Number.isFinite(result)) {
        throw createEvaluationError(
            `The result of "${node.operator}" is not a finite number`,
            node.position,
            "NON_FINITE_RESULT"
        );
    }

    return result;
}

function evaluateUnary(node, x) {
    const operand = evaluateNode(node.operand, x);
    const result = node.operator === "-" ? -operand : operand;

    if (!Number.isFinite(result)) {
        throw createEvaluationError(
            `The result of unary "${node.operator}" is not a finite number`,
            node.position,
            "NON_FINITE_RESULT"
        );
    }

    return result;
}

function evaluateCall(node, x) {
    const argument = evaluateNode(node.argument, x);
    let result;

    if (node.name === "sin") {
        result = Math.sin(argument);
    } else if (node.name === "cos") {
        result = Math.cos(argument);
    } else if (node.name === "tan") {
        result = Math.tan(argument);
    } else if (node.name === "sqrt") {
        if (argument < 0) {
            throw createEvaluationError(
                `sqrt is not defined for negative values (received ${argument})`,
                node.position,
                "DOMAIN_ERROR"
            );
        }

        result = Math.sqrt(argument);
    } else if (node.name === "abs") {
        result = Math.abs(argument);
    } else if (node.name === "ln") {
        if (argument <= 0) {
            throw createEvaluationError(
                `ln is not defined for zero or negative values (received ${argument})`,
                node.position,
                "DOMAIN_ERROR"
            );
        }

        result = Math.log(argument);
    } else if (node.name === "log") {
        if (argument <= 0) {
            throw createEvaluationError(
                `log is not defined for zero or negative values (received ${argument})`,
                node.position,
                "DOMAIN_ERROR"
            );
        }

        result = Math.log10(argument);
    } else if (node.name === "exp") {
        result = Math.exp(argument);
    } else {
        throw createEvaluationError(
            `Unsupported function "${node.name}"`,
            node.position,
            "UNSUPPORTED_FUNCTION"
        );
    }

    if (!Number.isFinite(result)) {
        throw createEvaluationError(
            `Function "${node.name}" produced a non-finite value`,
            node.position,
            "NON_FINITE_RESULT"
        );
    }

    return result;
}

function evaluateNode(node, x) {
    if (!node || typeof node !== "object") {
        throw createEvaluationError(
            "Expression node is missing or invalid",
            0,
            "INVALID_AST"
        );
    }

    if (node.type === "number") {
        if (!Number.isFinite(node.value)) {
            throw createEvaluationError(
                `Number ${node.value} is not finite`,
                node.position,
                "NON_FINITE_NUMBER"
            );
        }

        return node.value;
    }

    if (node.type === "variable") {
        return x;
    }

    if (node.type === "unary") {
        return evaluateUnary(node, x);
    }

    if (node.type === "binary") {
        return evaluateBinary(node, x);
    }

    if (node.type === "call") {
        return evaluateCall(node, x);
    }

    throw createEvaluationError(
        `Unsupported expression node "${node.type}"`,
        node.position,
        "UNSUPPORTED_NODE"
    );
}

export function evaluate(ast, x) {
    if (!Number.isFinite(x)) {
        throw createEvaluationError(
            "x must be a finite number",
            ast && Number.isFinite(ast.position) ? ast.position : 0,
            "INVALID_INPUT"
        );
    }

    return evaluateNode(ast, x);
}

export function compileExpression(source) {
    let ast;

    try {
        ast = parse(source);
    } catch (error) {
        return {
            ok: false,
            error
        };
    }

    return {
        ok: true,
        ast,
        evaluate: (x) => evaluate(ast, x)
    };
}
