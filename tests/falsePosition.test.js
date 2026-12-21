import test from "node:test";
import assert from "node:assert/strict";
import { falsePosition } from "../src/methods/falsePosition.js";

test("finds the known root of x^2 - 4 on [0, 3]", () => {
    const f = (x) => x * x - 4;

    const result = falsePosition({
        f,
        a: 0,
        b: 3,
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

test("stops when the change between successive estimates is within tolerance", () => {
    const f = (x) => x * x - 4;

    const result = falsePosition({
        f,
        a: 0,
        b: 3,
        tolerance: 1e-2,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.equal(result.iterations, 5);
    assert.equal(result.history.length, 5);
    assert.ok(Math.abs(result.root - 2) < 1e-2);
    assert.ok(Math.abs(result.fx) < 1e-2);
    assert.match(result.reason, /tolerance|change|estimate/i);
});

test("handles large finite endpoint values without denominator overflow", () => {
    const f = (x) => 1.7e308 * (x - 0.5);

    const result = falsePosition({
        f,
        a: 0,
        b: 1.2,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.ok(Math.abs(result.root - 0.5) < 1e-6);
    assert.equal(result.history.length, result.iterations);
    assert.match(result.reason, /root|tolerance|estimate/i);
});

test("does not evaluate f at a non-finite estimate", () => {
    let nonFiniteCalls = 0;
    const f = (x) => {
        if (!Number.isFinite(x)) {
            nonFiniteCalls++;
        }
        return x - 1.65e308;
    };

    const result = falsePosition({
        f,
        a: 1.6e308,
        b: 1.7e308,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 1);
    assert.equal(result.history.length, 1);
    assert.equal(result.history[0].fc, null);
    assert.equal(nonFiniteCalls, 0);
    assert.match(result.reason, /estimate|finite|overflow|domain/i);
});

test("reports a numerical failure when f(c) is not finite", () => {
    const f = (x) => 1 / (x - 0.5);

    const result = falsePosition({
        f,
        a: 0,
        b: 1,
        tolerance: 1e-6,
        maxIterations: 10
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 1);
    assert.equal(result.history.length, 1);
    assert.match(result.reason, /function|evaluation|estimate|finite|domain|division/i);
});

test("rejects an interval that does not bracket a root", () => {
    const f = (x) => x * x + 1;

    const result = falsePosition({
        f,
        a: 0,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /opposite signs|bracket|same sign/i);
});

test("rejects reversed interval endpoints", () => {
    const f = (x) => x * x - 4;

    const result = falsePosition({
        f,
        a: 3,
        b: 0,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /lower|upper|order|less|a.*b/i);
});

test("rejects equal interval endpoints", () => {
    const f = (x) => x * x - 4;

    const result = falsePosition({
        f,
        a: 2,
        b: 2,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.iterations, 0);
    assert.match(result.reason, /lower|upper|less|order/i);
});

test("rejects same-sign endpoints even when their product underflows", () => {
    const f = (x) => 1e-200 * (x + 1);

    const result = falsePosition({
        f,
        a: 0,
        b: 1,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /bracket|opposite signs|same sign/i);
});

test("reports a numerical failure when an endpoint evaluation is not finite", () => {
    const f = (x) => Math.sqrt(x);

    const result = falsePosition({
        f,
        a: -1,
        b: 4,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /finite|domain|sqrt/i);
});

test("reports a root at an endpoint immediately", () => {
    const f = (x) => x * x - 4;

    const result = falsePosition({
        f,
        a: 2,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.equal(result.root, 2);
    assert.equal(result.fx, 0);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /endpoint|root/i);
});

test("stops at the iteration limit without claiming convergence", () => {
    const f = (x) => x * x - 4;

    const result = falsePosition({
        f,
        a: 0,
        b: 3,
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

test("rejects invalid tolerance before evaluating f", () => {
    let calls = 0;
    const f = (x) => {
        calls++;
        return x * x - 4;
    };

    const result = falsePosition({
        f,
        a: 0,
        b: 3,
        tolerance: 0,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.equal(calls, 0);
    assert.match(result.reason, /tolerance|positive|finite/i);
});

test("rejects invalid iteration limits before evaluating f", () => {
    for (const maxIterations of [0, -1, 1.5, NaN, Infinity]) {
        let calls = 0;
        const f = (x) => {
            calls++;
            return x * x - 4;
        };

        const result = falsePosition({
            f,
            a: 0,
            b: 3,
            tolerance: 1e-6,
            maxIterations
        });

        assert.equal(result.status, "invalid-input");
        assert.equal(result.root, null);
        assert.equal(result.iterations, 0);
        assert.equal(result.history.length, 0);
        assert.equal(calls, 0);
        assert.match(result.reason, /max|iteration|positive|integer/i);
    }
});

test("rejects non-finite endpoints before evaluating f", () => {
    let calls = 0;
    const f = (x) => {
        calls++;
        return x * x - 4;
    };

    const result = falsePosition({
        f,
        a: NaN,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.equal(calls, 0);
    assert.match(result.reason, /endpoint|finite/i);
});