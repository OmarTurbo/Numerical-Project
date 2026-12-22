# Root-Finding Workbench

A browser-based numerical methods project for solving equations of the form `f(x) = 0`.

The application is built with native HTML, CSS, and JavaScript. It provides four root-finding methods, a controlled expression parser, validation for invalid inputs and domains, and a display of the result, stop reason, and iteration history.

> Results are numerical estimates, not claims of exact roots.

## Features

- Four methods:
  - Bisection
  - False Position
  - Secant
  - Newton
- Equation entry with helper buttons
- Controlled expression parser with no `eval` or `Function`
- Explicit input validation and domain-error reporting
- Non-finite value protection
- Approximate root, residual `f(root)`, iteration count, and status display
- Scrollable iteration-history table
- Method-specific input labels and fields
- Reset support with default values
- Automated tests with Node's built-in test runner
- No runtime dependencies and no build step

## Root-finding methods

| Method | Starting inputs | Convergence check | Notes |
|---|---|---|---|
| Bisection | Lower endpoint `a`, upper endpoint `b` | `f(c) = 0` or `(b - a) / 2 <= tolerance` | Requires `f(a)` and `f(b)` to have opposite signs |
| False Position | Lower endpoint `a`, upper endpoint `b` | `f(c) = 0` or `|c_n - c_{n-1}| <= tolerance` | Requires a sign-changing bracket; can converge slowly on some functions |
| Secant | Two estimates `x0`, `x1` | `f(x2) = 0` or `|x2 - x1| <= tolerance` | Fails safely if the secant denominator is zero or non-finite |
| Newton | Initial estimate `x0` | `f(x1) = 0` or `|x1 - x0| <= tolerance` | Uses a central-difference derivative approximation |

### Newton derivative approximation

Newton's method does not require a separate derivative expression. The derivative is approximated numerically:

```text
h = 1e-6 * max(1, |x0|)
f'(x0) ≈ (f(x0 + h) - f(x0 - h)) / (2 * h)
```

If the derivative is zero or non-finite, the method stops with a numerical-failure status.

## Equation syntax

Expressions use one variable, `x`, and must follow the supported grammar.

### Supported tokens

| Token | Meaning |
|---|---|
| `123`, `3.14`, `.5` | Numbers |
| `x` | The variable |
| `+`, `-`, `*`, `/`, `^` | Arithmetic operators |
| `(`, `)` | Grouping parentheses |
| `sin(x)` | Sine, in radians |
| `cos(x)` | Cosine, in radians |
| `tan(x)` | Tangent, in radians |
| `sqrt(x)` | Square root |
| `abs(x)` | Absolute value |
| `ln(x)` | Natural logarithm |
| `log(x)` | Base-10 logarithm |
| `exp(x)` | Exponential function, `e^x` |

### Operator precedence

From lowest to highest precedence:

1. `+` and `-`
2. `*` and `/`
3. Unary `+` and `-`
4. `^`

Power is right-associative:

```text
2^3^2 = 2^(3^2) = 512
```

Unary minus applies after the power:

```text
-x^2 = -(x^2)
```

Negative exponents can be written as:

```text
2^-3 = 0.125
```

### Examples

| Equation | Method | Starting inputs | Approximate root |
|---|---|---|---|
| `x^2 - 4` | Bisection or False Position | `a = 0`, `b = 3` | `2` |
| `x^2 - 4` | Secant | `x0 = 1`, `x1 = 3` | `2` |
| `x^2 - 4` | Newton | `x0 = 3` | `2` |
| `x*log(x) - 1.2` | False Position | `a = 2`, `b = 3` | `2.740646` |
| `x*ln(x) - 1.2` | False Position | `a = 1`, `b = 2` | `1.888087` |
| `exp(x) - 2` | Newton | `x0 = 1` | `0.6931` |

### Important syntax rules

- Multiplication must be explicit:
  - Valid: `2*x`, `x*sin(x)`, `2*(x + 1)`
  - Invalid: `2x`, `2(x + 1)`, `x sin(x)`
- `log(x)` means base-10 logarithm.
- `ln(x)` means natural logarithm.
- `exp(1)` represents Euler's number `e`.
- Function names are case-sensitive and must use parentheses.
- Only the variable `x` is supported.
- Scientific notation such as `1e-6` is not part of the expression grammar.
- Constants such as `e` and `pi` are not built in. Use `exp(1)` for `e`; for `pi`, use a numeric decimal approximation.
- Functions take one argument.
- Domain restrictions are enforced:
  - `sqrt(x)` requires `x >= 0`
  - `ln(x)` and `log(x)` require `x > 0`
  - Division by zero is rejected
  - Non-finite intermediate or final results are rejected

## Running the app

No installation or build step is required.

Because the app uses browser ES modules, a local static server is recommended. From the project directory:

```powershell
py -m http.server 8000
```

or, if `python` is available:

```powershell
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

Alternatively, use the Live Server extension in VS Code or any other static file server. Opening `index.html` directly may work in some browsers, but module loading can be blocked by `file://` restrictions.

### Browser requirements

- Modern browser with ES module support
- JavaScript enabled
- No backend or database required

## Using the workbench

1. Enter an equation in the `Equation f(x)` field.
2. Optionally use the helper buttons to insert symbols and functions at the cursor.
3. Select a numerical method.
4. Enter the method's starting values:
   - Bisection / False Position: lower endpoint `a`, upper endpoint `b`
   - Secant: first estimate `x0`, second estimate `x1`
   - Newton: initial estimate `x0`
5. Enter a positive error tolerance.
6. Enter a positive integer maximum iteration count.
7. Click **Calculate**.
8. Review the status, approximate root, residual `f(root)`, iteration count, and iteration history.
9. Click **Reset** to restore the defaults and clear the result.

## Stopping rules and status messages

A run stops at the first applicable condition:

- an exact function value of zero,
- the method's tolerance condition being reached,
- the maximum iteration limit being reached,
- a validation or numerical failure.

Displayed statuses include:

| Status | Meaning |
|---|---|
| `Root estimate found` | The method reached its tolerance or found an exact root |
| `Iteration limit reached` | The maximum iteration count was exhausted without convergence |
| `Numerical failure` | A zero/non-finite denominator, derivative, or function value stopped the method |
| `Invalid input` | Required inputs are missing, invalid, or do not satisfy the method's requirements |
| `Equation error` | The expression could not be tokenized or parsed |
| `Evaluation error` | The expression could not be evaluated at a required point, such as `sqrt(-1)` or `ln(0)` |

The iteration-history table shows an error estimate based on the absolute change between successive estimates. The first row uses `—` because there is no previous estimate to compare against.

## Safety and validation

User expressions are never passed to `eval` or `Function`.

The expression pipeline is:

```text
source text -> tokenize -> parse to AST -> evaluate with x
```

Safety measures include:

- allowlisted functions and identifiers,
- explicit operator grammar,
- rejection of malformed expressions and trailing tokens,
- rejection of implicit multiplication,
- finite-number checks for `x` and every evaluated result,
- explicit handling of division by zero and logarithmic/square-root domains,
- method-level validation for endpoints, tolerances, iteration limits, and bracket signs,
- UI-level error handling that displays descriptive messages instead of crashing.

## Project structure

```text
.
├── index.html
├── style.css
├── package.json
├── README.md
├── docs/
│   ├── mockups/
│   │   └── root-finding-workbench.html
│   └── superpowers/
│       ├── plans/
│       │   └── 2026-12-14-root-finding-workbench.md
│       └── specs/
│           └── 2026-12-14-root-finding-workbench-design.md
├── src/
│   ├── main.js
│   ├── ui.js
│   ├── inputHelpers.js
│   ├── expression/
│   │   ├── tokenize.js
│   │   ├── parse.js
│   │   └── evaluate.js
│   └── methods/
│       ├── bisection.js
│       ├── falsePosition.js
│       ├── secant.js
│       └── newton.js
└── tests/
    ├── bisection.test.js
    ├── falsePosition.test.js
    ├── secant.test.js
    ├── newton.test.js
    ├── expression.test.js
    ├── inputHelpers.test.js
    ├── ui.test.js
    └── integration.test.js
```

### Module responsibilities

- `src/expression/tokenize.js`: converts source text into positioned tokens
- `src/expression/parse.js`: parses tokens into an AST
- `src/expression/evaluate.js`: evaluates an AST, handles domain errors, and exposes `compileExpression`
- `src/methods/*.js`: pure root-finding functions returning structured result objects
- `src/inputHelpers.js`: inserts helper-button syntax at the equation cursor
- `src/ui.js`: renders statuses, metrics, history rows, and method-specific fields
- `src/main.js`: connects DOM events, validation, expression compilation, and numerical methods

## Tests

Run the complete test suite with:

```powershell
node --test
```

or:

```powershell
npm test
```

Node.js 18 or newer is recommended. The suite covers:

- known-root convergence for all four methods,
- tolerance and iteration-limit behavior,
- invalid endpoints, brackets, tolerance, and iteration limits,
- zero and near-zero denominators/derivatives,
- non-finite values and domain failures,
- tokenizer, parser, and evaluator behavior,
- helper-button insertion behavior,
- UI formatting and history normalization,
- compiled-expression integration with the numerical methods.

Expected test count: **103 passing tests**.

## Known limitations

- Only the variable `x` is supported.
- Implicit multiplication is rejected; use `*` explicitly.
- Scientific notation is not supported in equations.
- Built-in constants `e` and `pi` are not provided.
- Functions accept only one argument.
- `log` is base 10; `ln` is natural log.
- Trigonometric functions use radians.
- A negative base with a non-integer exponent is rejected because JavaScript produces `NaN`; for example, `(-8)^(1/3)` is not evaluated as a real cube root.
- Newton's method uses a numerical derivative and can be sensitive to the initial estimate, function scale, and floating-point precision.
- Secant and Newton methods have no guaranteed convergence without a valid initial region.
- False Position can converge slowly and may require many iterations on some functions.
- Bisection and False Position require a sign-changing bracket on the supplied interval.
- The app does not claim that an approximate root is exact and does not perform symbolic algebra.
- There is no saved history, backend, or persistent storage.

## Assignment coverage

| Requirement | Implementation |
|---|---|
| Four root-finding methods | `src/methods/bisection.js`, `falsePosition.js`, `secant.js`, `newton.js` |
| Equation input and syntax helpers | `index.html`, `src/inputHelpers.js` |
| Safe expression execution | `src/expression/tokenize.js`, `parse.js`, `evaluate.js` |
| Input and numerical validation | `src/main.js`, `src/ui.js`, method modules, evaluator |
| Result summary and iteration history | `index.html`, `src/ui.js` |
| Tests and documentation | `tests/`, this README |
