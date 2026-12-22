import test from "node:test";
import assert from "node:assert/strict";
import { insertText } from "../src/inputHelpers.js";

test("inserts text at the cursor", () => {
    assert.deepEqual(insertText("x^2 - 4", 1, 1, "*2"), {
        value: "x*2^2 - 4",
        cursor: 3
    });
});

test("replaces the selected text", () => {
    assert.deepEqual(insertText("x^2", 0, 3, "sin(x)"), {
        value: "sin(x)",
        cursor: 6
    });
});

test("places the cursor inside a function snippet", () => {
    assert.deepEqual(insertText("", 0, 0, "sqrt()", 1), {
        value: "sqrt()",
        cursor: 5
    });
});

test("handles a reversed selection", () => {
    assert.deepEqual(insertText("abcdef", 4, 1, "-"), {
        value: "a-ef",
        cursor: 2
    });
});

test("clamps the cursor position to the inserted text", () => {
    assert.deepEqual(insertText("", 0, 0, "()", 10), {
        value: "()",
        cursor: 0
    });
});
