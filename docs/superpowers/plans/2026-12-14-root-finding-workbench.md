# Root-Finding Workbench Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a native HTML/CSS/JavaScript root-finding workbench that teaches practical front-end skills while satisfying the PDF requirements.

**Architecture:** A static browser app with a semantic form and result view. Pure numerical and expression-parsing modules produce structured results; UI modules validate input, manage state, and render summaries and iteration history.

**Tech Stack:** Native HTML5, CSS3, modern browser JavaScript modules, browser console/manual tests, and optional Node's built-in test runner for pure modules; no runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-12-14-root-finding-workbench-design.md`

## Global Constraints

- Use only HTML, CSS, and JavaScript; no backend, framework, or build tool.
- Support Bisection, False Position, Secant, and Newton's method.
- Do not use raw `eval` or `Function` to execute user expressions.
- Document equation syntax and stopping/error measures.
- Report approximate results, not exact-root claims.
- Handle invalid inputs, unsafe numerical conditions, and non-convergence clearly.

## Review Focus

- Unsupported or malformed expressions must be rejected before calculation; test parser errors.
- Bracketing methods must reject intervals that do not bracket a root; test same-sign endpoints.
- Secant and Newton denominator/derivative failures must stop safely; test zero and near-zero cases.
- Non-finite values and domain errors must become user-readable statuses; test `sqrt(-1)` and division by zero.
- Tolerance and iteration-limit boundaries must be predictable; test immediate convergence and limit exhaustion.

### Task 1: Project skeleton and semantic form

**Files:** Create `index.html`, `styles.css`, `src/main.js`, `README.md`.

- [ ] Create the semantic page structure: equation input, helper-button region, method selector, method-specific parameter regions, stopping controls, run/reset controls, status region, summary region, and iteration table.
- [ ] Add accessible labels, descriptions, validation attributes, and a visible syntax example.
- [ ] Add the module script and a minimal reset/run placeholder that does not calculate yet.
- [ ] Verify the page loads directly in a browser and keyboard focus order is sensible.

### Task 2: CSS foundation and responsive states

**Files:** Modify `styles.css`.

- [ ] Implement readable layout, spacing, typography, responsive behavior, form controls, table overflow, and success/error/warning states.
- [ ] Verify the interface remains usable at narrow and wide viewport sizes.

### Task 3: Application state, events, and rendering boundary

**Files:** Create `src/state.js`, `src/dom.js`, `src/ui.js`; modify `src/main.js`.

- [ ] Define the application state shape and DOM-reference boundary.
- [ ] Implement method selection to show only relevant starting inputs.
- [ ] Implement reset behavior and a render path for structured result objects.
- [ ] Verify events update the interface without calculation logic embedded in click handlers.

### Task 4: Bisection calculation

**Files:** Create `src/methods/bisection.js`, `tests/bisection.test.js`.

- [ ] Write tests for a known bracketed root, tolerance stop, iteration-limit stop, invalid bracket, and non-finite evaluation.
- [ ] Implement a pure function returning `{ status, root, fx, iterations, reason, history }` with explicit bracket validation and stopping checks.
- [ ] Run the tests and verify the algorithm does not claim success when its requirements are unmet.

### Task 5: False Position calculation

**Files:** Create `src/methods/falsePosition.js`, `tests/falsePosition.test.js`.

- [ ] Write tests for a known bracketed root, tolerance stop, invalid bracket, and denominator safety.
- [ ] Implement the regula falsi update separately from Bisection and return the same result shape.
- [ ] Run the tests and compare its iteration history with Bisection for the same equation.

### Task 6: Secant and Newton calculations

**Files:** Create `src/methods/secant.js`, `src/methods/newton.js`, `tests/secant.test.js`, `tests/newton.test.js`.

- [ ] Write tests for successful convergence and iteration-limit stops for both methods.
- [ ] Write tests for equal/near-equal Secant function values, numerical-derivative step behavior, and zero/near-zero Newton derivatives.
- [ ] Implement Secant with explicit denominator checks and Newton with a documented central-difference derivative approximation plus finite-value checks.
- [ ] Run tests and explain why their starting inputs differ from bracketing methods.

### Task 7: Controlled expression parser

**Files:** Create `src/expression/tokenize.js`, `src/expression/parse.js`, `src/expression/evaluate.js`, `tests/expression.test.js`.

- [ ] Write tests for numbers, `x`, operators, precedence, parentheses, supported functions, malformed syntax, unsupported names, and domain errors.
- [ ] Implement tokenization, validation/parsing, and evaluation without `eval` or `Function`.
- [ ] Return either a callable controlled expression or a descriptive parse/evaluation error.
- [ ] Run parser tests and manually verify the documented examples.

### Task 8: Equation input helpers and calculation integration

**Files:** Create `src/inputHelpers.js`; modify `src/main.js`, `src/ui.js`.

- [ ] Implement helper buttons that insert syntax at the input cursor without destroying existing text.
- [ ] Connect parsed expressions and selected methods to the method functions.
- [ ] Validate required numeric fields, tolerance, iteration limit, and method-specific requirements before running.
- [ ] Render summary, stop reason, errors, and iteration history.
- [ ] Manually run all four methods from the browser.

### Task 9: Documentation and assignment test record

**Files:** Modify `README.md`; create `docs/test-record.md`.

- [ ] Document browser requirements, run instructions, equation grammar, helper buttons, stopping/error measures, method limitations, and project structure.
- [ ] Record successful known-root tests, validation failures, unmet requirements, and at least one non-convergent case with observed results.
- [ ] Map each PDF requirement to a feature or document section.

### Task 10: Final learning review

**Files:** No new production files; review all project files.

- [ ] Explain the HTML structure, CSS layout, event flow, state shape, parser safety, pure method interfaces, and rendering path without reading notes.
- [ ] Check keyboard accessibility, responsive layout, clear status messages, no console errors, and no forbidden execution APIs.
- [ ] Re-run the complete test record and perform a final PDF checklist review.
