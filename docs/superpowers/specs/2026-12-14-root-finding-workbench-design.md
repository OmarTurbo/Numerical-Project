# Root-Finding Workbench Design

## Intent

Build a native front-end learning project that implements the numerical root-finding assignment as an interactive browser application. The project is primarily a vehicle for strengthening practical HTML, CSS, and JavaScript skills used by a junior front-end engineer.

The application solves equations written as `f(x) = 0` using Bisection, False Position, Secant, or Newton's method. It must show an approximate result honestly and explain how the run ended.

## Goals

- Use only native HTML, CSS, and JavaScript; no backend, framework, or build tool.
- Let users type an equation and use helper buttons for common symbols, operators, parentheses, and supported functions.
- Teach semantic markup, responsive styling, DOM events, state, validation, modular JavaScript, numerical algorithms, and testing.
- Implement all four required methods with their correct starting inputs and stopping behavior.
- Display the selected method, approximate root, function value when available, iteration count, stop reason, and iteration history.
- Give understandable validation and numerical-failure messages instead of crashing.
- Provide a README, usage guide, equation syntax, tests, and known limitations.

## Non-goals

- No backend, accounts, saved sessions, database, or server API.
- No full computer-algebra system or unrestricted mathematical language.
- No framework, package manager, or production-grade expression parser in the first version.
- No claim that a numerical estimate is an exact root.

## Constraints and decisions

- Starting files: `index.html`, `styles.css`, and JavaScript files split by responsibility as the project grows.
- The user enters expressions such as `x^2 - 4`; the UI includes buttons to insert syntax, but typing remains supported.
- Raw `eval` and `Function` execution are not allowed. Expressions must be tokenized, validated against a documented grammar, and evaluated by a small controlled parser.
- Initial supported syntax will be deliberately small: numbers, `x`, `+`, `-`, `*`, `/`, `^`, parentheses, and a documented set of functions such as `sin`, `cos`, `tan`, `sqrt`, `abs`, `ln`, and `exp`.
- Multiplication must be explicit (`2*x`), and the interface must show examples and the exact supported syntax.
- Tolerance and maximum iterations are both supported; a run stops at the first condition reached or at a safety failure.
- The error measure will be documented and shown: primarily absolute change between successive estimates, with residual `|f(x)|` shown when useful.
- Newton's method will calculate the derivative numerically from `f(x)` using a documented central-difference approximation; the user will not enter a separate derivative expression in the first version.
- Methods will be implemented as pure calculation functions returning structured results; UI code will render those results.
- The learner writes the implementation and explains each milestone before moving on.

## User flow

1. Read a short usage guide and equation syntax example.
2. Enter an equation in the expression field.
3. Use optional helper buttons to insert symbols or functions at the cursor.
4. Choose a method.
5. Enter method-specific starting values: interval endpoints for Bisection/False Position, two estimates for Secant, and one estimate for Newton.
6. Enter positive tolerance and a positive integer iteration limit.
7. Run the method.
8. Read the status, summary metrics, and iteration table.
9. Reset and run another equation.

## Learning sequence

1. Translate the PDF requirements into a page flow and acceptance checklist.
2. Build semantic HTML and verify form behavior without JavaScript.
3. Style the layout responsively and add visual states.
4. Add JavaScript modules, DOM references, application state, and event handling.
5. Implement and test Bisection first.
6. Add False Position, Secant, and Newton separately, comparing their inputs and failure modes.
7. Build the controlled expression tokenizer/parser and helper-button insertion behavior.
8. Add validation, numerical safety checks, iteration rendering, and reset behavior.
9. Test known roots, invalid inputs, unmet method requirements, and non-convergence.
10. Write documentation and complete a final requirement-by-requirement review.

## Success criteria

The learner can run the app in a browser, explain the page structure and event flow, explain the four algorithms and their limitations, describe why arbitrary expression execution is unsafe, and demonstrate tests for both successful and unsuccessful runs. The submitted project satisfies every required item in the PDF without hiding limitations.
