import test from "node:test";
import assert from "node:assert/strict";
import { bisection } from "../src/methods/bisection.js";

test("finds the known root of x^2 - 4 on [0, 3]", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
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

test("rejects an interval that does not bracket a root", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
        f,
        a: 1,
        b: 1.5,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /bracket|opposite signs/i);
});

test("stops at the iteration limit when tolerance is not reached", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
        f,
        a: 0,
        b: 3,
        tolerance: 1e-12,
        maxIterations: 2
    });

    assert.equal(result.status, "iteration-limit");
    assert.equal(result.iterations, 2);
    assert.equal(result.history.length, 2);
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.match(result.reason, /maximum|iteration/i);
});

test("stops when tolerance is reached before the iteration limit", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
        f,
        a: 0,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.ok(result.iterations < 50);
    assert.equal(result.history.length, result.iterations);
    assert.ok(Math.abs(result.root - 2) < 1e-5);
    assert.match(result.reason, /tolerance/i);
});

test("reports a numerical failure when an endpoint evaluation is not finite", () => {
    const f = (x) => Math.sqrt(x);

    const result = bisection({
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


test("reports a numerical failure when a midpoint evaluation is not finite", () => {
    const f = (x) => 1 / x;

    const result = bisection({
        f,
        a: -1,
        b: 1,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 1);
    assert.equal(result.history.length, 1);
    assert.match(result.reason, /finite|domain|division|zero/i);
});

test("rejects a non-positive tolerance", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
        f,
        a: 0,
        b: 3,
        tolerance: 0,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /tolerance|positive/i);
});


test("does not evaluate the function when tolerance is invalid", () => {
    let calls = 0;
    const f = (x) => {
        calls++;
        return x * x - 4;
    };

    const result = bisection({
        f,
        a: 0,
        b: 3,
        tolerance: 0,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(calls, 0);
});

test("rejects a non-positive iteration limit before evaluating f", () => {
    let calls = 0;
    const f = (x) => {
        calls++;
        return x * x - 4;
    };

    const result = bisection({
        f,
        a: 0,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 0
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.equal(calls, 0);
    assert.match(result.reason, /max|iteration|positive|integer/i);
});

test("reports a root at an endpoint immediately", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
        f,
        a: 2,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.equal(result.root, 2);
    assert.ok(Math.abs(result.fx) < 1e-12);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /endpoint|root/i);
});

test("stops only when the root estimate is within tolerance", () => {
    const f = (x) => (x - 1) ** 3;

    const result = bisection({
        f,
        a: 0,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.ok(Math.abs(result.root - 1) < 1e-6);
});

test("rejects reversed interval endpoints", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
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

test("rejects same-sign endpoints even when their product underflows", () => {
    const f = (x) => 1e-200 * (x + 1);

    const result = bisection({
        f,
        a: 0,
        b: 1,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /bracket|opposite signs|same sign/i);
});


test("rejects non-finite endpoints before evaluating f", () => {
    let calls = 0;
    const f = (x) => {
        calls++;
        return x * x - 4;
    };

    const result = bisection({
        f,
        a: NaN,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "invalid-input");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.equal(calls, 0);
    assert.match(result.reason, /endpoint|finite/i);
});

test("rejects non-integer and non-finite iteration limits", () => {
    const f = (x) => x * x - 4;

    for (const maxIterations of [-1, 1.5, NaN, Infinity]) {
        const result = bisection({
            f,
            a: 0,
            b: 3,
            tolerance: 1e-6,
            maxIterations
        });

        assert.equal(result.status, "invalid-input");
        assert.equal(result.root, null);
        assert.equal(result.fx, null);
        assert.equal(result.iterations, 0);
        assert.equal(result.history.length, 0);
        assert.match(result.reason, /maximum|iteration|positive|integer/i);
    }
});

test("converges on the first iteration when the interval is already within tolerance", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
        f,
        a: 0,
        b: 3,
        tolerance: 10,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.equal(result.iterations, 1);
    assert.equal(result.history.length, 1);
    assert.ok(Math.abs(result.root - 1.5) < 1e-12);
});

test("succeeds when convergence happens on the final allowed iteration", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
        f,
        a: 0,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 22
    });

    assert.equal(result.status, "success");
    assert.equal(result.iterations, 22);
    assert.equal(result.history.length, 22);
    assert.ok(Math.abs(result.root - 2) < 1e-6);
});

test("reports the iteration limit one iteration before convergence", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
        f,
        a: 0,
        b: 3,
        tolerance: 1e-6,
        maxIterations: 21
    });

    assert.equal(result.status, "iteration-limit");
    assert.equal(result.iterations, 21);
    assert.equal(result.history.length, 21);
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
});

test("reports an exact root at a midpoint", () => {
    const f = (x) => x;

    const result = bisection({
        f,
        a: -1,
        b: 1,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.equal(result.root, 0);
    assert.equal(result.fx, 0);
    assert.equal(result.iterations, 1);
    assert.equal(result.history.length, 1);
});

test("reports a root at the upper endpoint immediately", () => {
    const f = (x) => x * x - 4;

    const result = bisection({
        f,
        a: 0,
        b: 2,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.equal(result.root, 2);
    assert.equal(result.fx, 0);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
});

test("updates the bracket correctly when endpoint products underflow", () => {
    const f = (x) => 1e-200 * (x - 0.3);

    const result = bisection({
        f,
        a: -1,
        b: 1,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.equal(result.status, "success");
    assert.ok(Math.abs(result.root - 0.3) < 1e-6);
});