import test from "node:test";
import assert from "node:assert/strict";
import { compileExpression } from "../src/expression/evaluate.js";
import { bisection } from "../src/methods/bisection.js";
import { falsePosition } from "../src/methods/falsePosition.js";
import { secant } from "../src/methods/secant.js";
import { newton } from "../src/methods/newton.js";

test("runs all four methods with a compiled expression", () => {
    const compiled = compileExpression("x^2 - 4");

    assert.equal(compiled.ok, true);

    const common = {
        f: compiled.evaluate,
        tolerance: 1e-6,
        maxIterations: 100
    };

    const bisectionResult = bisection({ ...common, a: 0, b: 3 });
    const falsePositionResult = falsePosition({ ...common, a: 0, b: 3 });
    const secantResult = secant({ ...common, x0: 1, x1: 3 });
    const newtonResult = newton({ ...common, x0: 3 });

    assert.equal(bisectionResult.status, "success");
    assert.equal(falsePositionResult.status, "success");
    assert.equal(secantResult.status, "success");
    assert.equal(newtonResult.status, "success");

    assert.ok(Math.abs(bisectionResult.root - 2) < 1e-5);
    assert.ok(Math.abs(falsePositionResult.root - 2) < 1e-5);
    assert.ok(Math.abs(secantResult.root - 2) < 1e-5);
    assert.ok(Math.abs(newtonResult.root - 2) < 1e-5);
});

test("matches the lecture false-position example with base-10 log", () => {
    const compiled = compileExpression("x*log(x)-1.2");

    assert.equal(compiled.ok, true);

    const result = falsePosition({
        f: compiled.evaluate,
        a: 2,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.ok(Math.abs(result.root - 2.74064609597) < 1e-6);
    assert.ok(Math.abs(result.fx) < 1e-5);
});

test("propagates expression evaluation errors out of a method", () => {
    const compiled = compileExpression("sqrt(x)");

    assert.equal(compiled.ok, true);
    assert.throws(
        () =>
            bisection({
                f: compiled.evaluate,
                a: -2,
                b: 1,
                tolerance: 1e-6,
                maxIterations: 10
            }),
        /sqrt is not defined for negative values/
    );
});
