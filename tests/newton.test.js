import test from "node:test";
import assert from "node:assert/strict";
import { newton } from "../src/methods/newton.js";

test("finds the known root of x^2 - 4 from x0 = 3", () => {
    const f = (x) => x * x - 4;

    const result = newton({
        f,
        x0: 3,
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

test("reports a numerical failure when the derivative is zero", () => {
    const f = (x) => x * x - 4;

    const result = newton({
        f,
        x0: 0,
        tolerance: 1e-6,
        maxIterations: 10
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /derivative|zero|division/i);
});
test("rejects a non-finite initial estimate before evaluating f", () => {
    let calls = 0;
    const f = (x) => {
        calls++;
        return x * x - 4;
    };

    const result = newton({
        f,
        x0: NaN,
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

        const result = newton({
            f,
            x0: 3,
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

test("reports a root at the initial estimate immediately", () => {
    const f = (x) => x * x - 4;

    const result = newton({
        f,
        x0: 2,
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

test("reports a numerical failure when f(x0) is not finite", () => {
    const f = (x) => Math.sqrt(x);

    const result = newton({
        f,
        x0: -1,
        tolerance: 1e-6,
        maxIterations: 10
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 0);
    assert.equal(result.history.length, 0);
    assert.match(result.reason, /initial|function|finite|domain/i);
});

test("does not evaluate f at a non-finite Newton estimate", () => {
    let nonFiniteCalls = 0;
    const f = (x) => {
        if (!Number.isFinite(x)) {
            nonFiniteCalls++;
        }
        return 1.7e308 + 0.1 * x;
    };

    const result = newton({
        f,
        x0: 1e300,
        tolerance: 1e-6,
        maxIterations: 5
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 1);
    assert.equal(result.history.length, 1);
    assert.equal(result.history[0].fx1, null);
    assert.equal(nonFiniteCalls, 0);
    assert.match(result.reason, /estimate|finite|overflow|domain/i);
});

test("reports a numerical failure when f(x1) is not finite", () => {
    const f = (x) => Math.sqrt(x);

    const result = newton({
        f,
        x0: 1,
        tolerance: 1e-6,
        maxIterations: 1
    });

    assert.equal(result.status, "numerical-failure");
    assert.equal(result.root, null);
    assert.equal(result.fx, null);
    assert.equal(result.iterations, 1);
    assert.equal(result.history.length, 1);
    assert.match(result.reason, /function evaluation|function value|evaluation at/i);
});

test("stops at the iteration limit without claiming convergence", () => {
    const f = (x) => x * x - 4;

    const result = newton({
        f,
        x0: 3,
        tolerance: 1e-12,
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

        const result = newton({
            f,
            x0: 3,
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

test("uses a central-difference derivative approximation", () => {
    const f = (x) => x * x - 4;

    const result = newton({
        f,
        x0: 3,
        tolerance: 1e-6,
        maxIterations: 50
    });

    assert.ok(result.history.length > 0);
    assert.ok(Math.abs(result.history[0].dfx0 - 6) < 1e-4);
});

test("handles a very small but nonzero derivative", () => {
    const f = (x) => 1e-12 * x;

    const result = newton({
        f,
        x0: 1,
        tolerance: 1e-6,
        maxIterations: 10
    });

    assert.equal(result.status, "success");
    assert.ok(Math.abs(result.root) < 1e-6);
});