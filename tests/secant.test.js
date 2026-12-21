import test from "node:test";
import assert from "node:assert/strict";
import { secant } from "../src/methods/secant.js";

test("finds the known root of x^2 - 4 from x0 = 1 and x1 = 3", () => {
    const f = (x) => x * x - 4;

    const result = secant({
        f,
        x0: 1,
        x1: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.ok(Math.abs(result.root - 2) < 1e-5);
    assert.ok(Math.abs(result.fx) < 1e-5);
    assert.ok(result.iterations > 0);
    assert.equal(result.history.length, result.iterations);
    assert.equal(typeof result.reason, "string");
});

test("stops when the change between estimates is within tolerance", () => {
    const f = (x) => (x - 1) ** 3;

    const result = secant({
        f,
        x0: 0,
        x1: 3,
        tolerance: 1e-4,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.equal(result.iterations, 29);
    assert.equal(result.history.length, 29);
    assert.ok(Math.abs(result.root - 1) < 1e-3);
    assert.match(result.reason, /tolerance|change|estimate/i);
});

test("rejects non-finite initial estimates before evaluating f", () => {
    let calls = 0;
    const f = (x) => {
        calls++;
        return x * x - 4;
    };

    const result = secant({
        f,
        x0: NaN,
        x1: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.equal(calls, 0);
    assert.match(result.reason, /initial|estimate|finite/i);
});
test("rejects invalid tolerance before evaluating f", () => {
    for (const tolerance of [0, -1, NaN, Infinity]) {
        let calls = 0;
        const f = (x) => {
            calls++;
            return x * x - 4;
        };

        const result = secant({
            f,
            x0: 1,
            x1: 3,
            tolerance,
            maxIterations: 50
        });

        assert.equal(result.status, "invalid-input");
        assert.equal(result.root, null);
        assert.equal(result.fx, null);
        assert.equal(result.iterations, 0);
        assert.equal(result.history.length, 0);
        assert.equal(calls, 0);
        assert.match(result.reason, /tolerance|positive|finite/i);
    }
});


test("reports a numerical failure when the secant denominator is zero", () => {
    const f = (x) => x * x;

    const result = secant({
        f,
        x0: -1,
        x1: 1,
        tolerance: 1e-6,
        maxIterations: 10
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /denominator|zero|division|secant/i);
});

test("reports a numerical failure when f(x2) is not finite", () => {
    const f = (x) => 1 / (x - 0.5);

    const result = secant({
        f,
        x0: 0,
        x1: 1,
        tolerance: 1e-6,
        maxIterations: 1
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 1);
    assert.equal(result.history.length, 1);
    assert.match(result.reason, /function|evaluation|estimate|finite|domain|division/i);
});

test("reports a root at an initial estimate immediately", () => {
    const f = (x) => x * x - 4;

    const result = secant({
        f,
        x0: 2,
        x1: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.equal(result.root, 2);
    assert.equal(result.fx, 0);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /initial|estimate|root/i);
});

test("does not evaluate f at a non-finite estimate", () => {
    let nonFiniteCalls = 0;
    const f = (x) => {
        if (!Number.isFinite(x)) {
            nonFiniteCalls++;
        }
        return 1e308 + 1e307 * x;
    };

    const result = secant({
        f,
        x0: 0,
        x1: 2,
        tolerance: 1e-6,
        maxIterations: 10
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 1);
    assert.equal(result.history.length, 1);
    assert.equal(result.history[0].fx2, null);
    assert.equal(nonFiniteCalls, 0);
    assert.match(result.reason, /estimate|finite|overflow|domain/i);
});

test("stops at the iteration limit without claiming convergence", () => {
    const f = (x) => x * x - 4;

    const result = secant({
        f,
        x0: 1,
        x1: 3,
        tolerance: 1e-6,
        maxIterations: 2
    });

    assert.equal(result.status, "iteration-limit");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 2);
    assert.equal(result.history.length, 2);
    assert.match(result.reason, /maximum|iteration|limit/i);
});

test("rejects invalid iteration limits before evaluating f", () => {
    for (const maxIterations of [0, -1, 1.5, NaN, Infinity]) {
        let calls = 0;
        const f = (x) => {
            calls++;
            return x * x - 4;
        };

        const result = secant({
            f,
            x0: 1,
            x1: 3,
            tolerance: 1e-6,
            maxIterations
        });

        assert.equal(result.status, "invalid-input");
        assert.equal(result.root, null);
        assert.equal(result.fx, null);
        assert.equal(result.iterations, 0);
        assert.equal(result.history.length, 0);
        assert.equal(calls, 0);
        assert.match(result.reason, /max|iteration|positive|integer/i);
    }
});

test("reports a numerical failure when an initial evaluation is not finite", () => {
    const f = (x) => Math.sqrt(x);

    const result = secant({
        f,
        x0: -1,
        x1: 4,
        tolerance: 1e-6,
        maxIterations: 10
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /initial|finite|domain/i);
});

test("reports a root at the second initial estimate immediately", () => {
    const f = (x) => x * x - 4;

    const result = secant({
        f,
        x0: 0,
        x1: 2,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.equal(result.root, 2);
    assert.equal(result.fx, 0);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /initial|estimate|root/i);
});

test("reports a numerical failure when both initial estimates are equal", () => {
    const f = (x) => x * x - 4;

    const result = secant({
        f,
        x0: 1,
        x1: 1,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /denominator|zero|starting|estimate/i);
});

test("reports a numerical failure when the denominator overflows", () => {
    const f = (x) => 1e308 * x;

    const result = secant({
        f,
        x0: -1,
        x1: 1,
        tolerance: 1e-6,
        maxIterations: 10
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /denominator|zero|finite|starting/i);
});