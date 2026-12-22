import test from "node:test";
import assert from "node:assert/strict";
import { formatNumber, getHistoryRows } from "../src/ui.js";

test("formats finite numbers for display", () => {
    assert.equal(formatNumber(2), "2");
    assert.equal(formatNumber(2.000012), "2.000012");
    assert.equal(formatNumber(1.23456789), "1.234568");
    assert.equal(formatNumber(0.00001), "1.0000e-5");
    assert.equal(formatNumber(12345678), "1.2346e+7");
});

test("formats missing and non-finite values as a dash", () => {
    assert.equal(formatNumber(null), "—");
    assert.equal(formatNumber(undefined), "—");
    assert.equal(formatNumber(Infinity), "—");
    assert.equal(formatNumber(NaN), "—");
});

test("normalizes bracketing history rows", () => {
    assert.deepEqual(
        getHistoryRows("bisection", [
            { a: 0, b: 3, c: 1.5, fc: -1.75 },
            { a: 1.5, b: 3, c: 2.25, fc: 1.0625 }
        ]),
        [
            { iteration: 1, estimate: 1.5, fx: -1.75, error: null },
            { iteration: 2, estimate: 2.25, fx: 1.0625, error: 0.75 }
        ]
    );
});

test("normalizes Newton history rows", () => {
    const rows = getHistoryRows("newton", [
        {
            x0: 3,
            fx0: 5,
            dfx0: 6,
            x1: 2.166666666666667,
            fx1: 0.6944444444444446
        }
    ]);

    assert.equal(rows.length, 1);
    assert.equal(rows[0].iteration, 1);
    assert.ok(Math.abs(rows[0].estimate - 2.166666666666667) < 1e-12);
    assert.ok(Math.abs(rows[0].fx - 0.6944444444444446) < 1e-12);
    assert.ok(Math.abs(rows[0].error - 0.833333333333333) < 1e-12);
});

test("normalizes secant history rows", () => {
    assert.deepEqual(
        getHistoryRows("secant", [
            { x0: 1, x1: 3, x2: 2.5, fx0: -3, fx1: 5, fx2: 2.25 }
        ]),
        [
            { iteration: 1, estimate: 2.5, fx: 2.25, error: 0.5 }
        ]
    );
});

test("returns no history rows for an empty history", () => {
    assert.deepEqual(getHistoryRows("newton", []), []);
});
