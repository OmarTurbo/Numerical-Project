import test from "node:test";
import assert from "node:assert/strict";
import { tokenize } from "../src/expression/tokenize.js";
import { parse } from "../src/expression/parse.js";
import {
    compileExpression,
    evaluate,
    ExpressionEvaluationError
} from "../src/expression/evaluate.js";

test("tokenizes a number", () => {
    assert.deepEqual(tokenize("42"), [
        { type: "number", value: 42, position: 0 }
    ]);
});
test("tokenizes the variable x and ignores whitespace", () => {
    assert.deepEqual(tokenize(" x "), [
        { type: "variable", value: "x", position: 1 }
    ]);
});

test("tokenizes a decimal number", () => {
    assert.deepEqual(tokenize("3.14"), [
        { type: "number", value: 3.14, position: 0 }
    ]);
});

test("tokenizes the base-10 logarithm function", () => {
    assert.deepEqual(tokenize("log(x)"), [
        { type: "function", value: "log", position: 0 },
        { type: "leftParen", position: 3 },
        { type: "variable", value: "x", position: 4 },
        { type: "rightParen", position: 5 }
    ]);
});

test("parses a number", () => {
    assert.deepEqual(parse("42"), {
        type: "number",
        value: 42,
        position: 0
    });
});

test("parses a variable", () => {
    assert.deepEqual(parse("x"), {
        type: "variable",
        name: "x",
        position: 0
    });
});

test("respects multiplication before addition", () => {
    assert.deepEqual(parse("2 + 3 * x"), {
        type: "binary",
        operator: "+",
        left: { type: "number", value: 2, position: 0 },
        right: {
            type: "binary",
            operator: "*",
            left: { type: "number", value: 3, position: 4 },
            right: { type: "variable", name: "x", position: 8 },
            position: 6
        },
        position: 2
    });
});

test("makes exponentiation right-associative", () => {
    assert.deepEqual(parse("2^3^2"), {
        type: "binary",
        operator: "^",
        left: { type: "number", value: 2, position: 0 },
        right: {
            type: "binary",
            operator: "^",
            left: { type: "number", value: 3, position: 2 },
            right: { type: "number", value: 2, position: 4 },
            position: 3
        },
        position: 1
    });
});

test("applies unary minus to the whole power", () => {
    assert.deepEqual(parse("-x^2"), {
        type: "unary",
        operator: "-",
        operand: {
            type: "binary",
            operator: "^",
            left: { type: "variable", name: "x", position: 1 },
            right: { type: "number", value: 2, position: 3 },
            position: 2
        },
        position: 0
    });
});

test("parses a function call", () => {
    assert.deepEqual(parse("sin(x)"), {
        type: "call",
        name: "sin",
        argument: { type: "variable", name: "x", position: 4 },
        position: 0
    });
});

test("rejects a function without parentheses", () => {
    assert.throws(
        () => parse("sin x"),
        /Expected "\(" after function "sin"/
    );
});

test("rejects an incomplete expression", () => {
    assert.throws(
        () => parse("x +"),
        /Expected an expression/
    );
});

test("rejects trailing tokens", () => {
    assert.throws(
        () => parse("x + 1)"),
        /Unexpected token "\)"/
    );
});

test("evaluates arithmetic with precedence", () => {
    assert.equal(evaluate(parse("2 + 3 * x"), 4), 14);
});

test("evaluates right-associative exponentiation", () => {
    assert.equal(evaluate(parse("2^3^2"), 0), 512);
});

test("evaluates unary minus after exponentiation", () => {
    assert.equal(evaluate(parse("-x^2"), 3), -9);
    assert.equal(evaluate(parse("2^-3"), 0), 0.125);
});

test("evaluates parentheses and supported functions", () => {
    const result = evaluate(
        parse("sin(0) + cos(0) + tan(0) + sqrt(9) + abs(-2) + ln(exp(1))"),
        0
    );

    assert.ok(Math.abs(result - 7) < 1e-12);
});

test("evaluates log as base-10 logarithm", () => {
    assert.equal(evaluate(parse("log(100)"), 0), 2);
    assert.ok(Math.abs(evaluate(parse("log(2) + log(5)"), 0) - 1) < 1e-12);
});

test("compiles an expression into a callable", () => {
    const compiled = compileExpression("x^2 - 4");

    assert.equal(compiled.ok, true);
    assert.equal(compiled.evaluate(3), 5);
});

test("returns a descriptive parse error", () => {
    const compiled = compileExpression("2x");

    assert.equal(compiled.ok, false);
    assert.match(compiled.error.message, /Implicit multiplication/);
});

test("rejects division by zero", () => {
    assert.throws(
        () => evaluate(parse("1 / x"), 0),
        (error) => {
            assert.ok(error instanceof ExpressionEvaluationError);
            assert.equal(error.code, "DIVISION_BY_ZERO");
            assert.match(error.message, /Division by zero/);
            return true;
        }
    );
});

test("rejects the square root of a negative number", () => {
    assert.throws(
        () => evaluate(parse("sqrt(x)"), -1),
        (error) => {
            assert.ok(error instanceof ExpressionEvaluationError);
            assert.equal(error.code, "DOMAIN_ERROR");
            assert.match(error.message, /sqrt is not defined/);
            return true;
        }
    );
});

test("rejects the logarithm of zero", () => {
    assert.throws(
        () => evaluate(parse("ln(x)"), 0),
        /ln is not defined for zero or negative values/
    );
});

test("rejects the base-10 logarithm of zero", () => {
    assert.throws(
        () => evaluate(parse("log(x)"), 0),
        /log is not defined for zero or negative values/
    );
});

test("rejects a non-finite x value", () => {
    assert.throws(
        () => evaluate(parse("x"), Infinity),
        /x must be a finite number/
    );
});

test("rejects a non-finite result", () => {
    assert.throws(
        () => evaluate(parse("exp(1000)"), 0),
        /produced a non-finite value/
    );
});

test("propagates evaluation errors through a compiled expression", () => {
    const compiled = compileExpression("sqrt(x)");

    assert.throws(
        () => compiled.evaluate(-1),
        /sqrt is not defined/
    );
});