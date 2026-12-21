import test from "node:test";
import assert from "node:assert/strict";
import { tokenize } from "../src/expression/tokenize.js";

test("tokenizes a number", () => {
    assert.deepEqual(tokenize("42"), [
        { type: "number", value: 42, position: 0 }
    ]);
});