export function secant({ f, x0, x1, tolerance, maxIterations }) {
    if (!Number.isFinite(x0) || !Number.isFinite(x1)) {
        return {
            status: "invalid-input",
            root: null,
            fx: null,
            iterations: 0,
            reason: "Initial estimates x0 and x1 must be finite numbers.",
            history: []
        };
    }
    if (!Number.isInteger(maxIterations) || maxIterations <= 0) {
        return {
            status: "invalid-input",
            root: null,
            fx: null,
            iterations: 0,
            reason: "Maximum iterations must be a positive integer.",
            history: []
        };
    }
    if (!Number.isFinite(tolerance) || tolerance <= 0) {
        return {
            status: "invalid-input",
            root: null,
            fx: null,
            iterations: 0,
            reason: "Tolerance must be a positive finite number.",
            history: []
        };
    }
    let fx0 = f(x0);
    let fx1 = f(x1);
    let result = {
        history: [],
        root: null,
        fx: null,
        iterations: 0,
        status: "failure",
        reason: ""
    };

    if (!Number.isFinite(fx0) || !Number.isFinite(fx1)) {
        return {
            status: "numerical-failure",
            root: null,
            fx: null,
            iterations: 0,
            reason: "Function evaluation at an initial estimate produced a non-finite value. Check for division by zero or an invalid domain.",
            history: []
        };
    }
    if (fx0 === 0 || fx1 === 0) {
        return {
            status: "success",
            root: fx0 === 0 ? x0 : x1,
            fx: 0,
            iterations: 0,
            reason: "Root found exactly at an initial estimate.",
            history: []
        };
    }

    while (result.iterations < maxIterations) {

        const denominator = fx1 - fx0;

        if (!Number.isFinite(denominator) || denominator === 0) {
            result.status = "numerical-failure";
            result.reason = "Secant denominator is zero or non-finite. Choose different starting estimates.";
            return result;
        }
        result.iterations++;
        const x2 = x1 - fx1 * (x1 - x0) / denominator;
        if (!Number.isFinite(x2)) {
            result.history.push({ x0, x1, x2, fx0, fx1, fx2: null });
            result.status = "numerical-failure";
            result.reason = "The secant estimate was non-finite. Check for overflow or an invalid domain.";
            return result;
        }
        const fx2 = f(x2);


        result.history.push({ x0, x1, x2, fx0, fx1, fx2 });

        if (!Number.isFinite(fx2)) {
            result.status = "numerical-failure";
            result.reason = "Function evaluation at the new estimate produced a non-finite value. Check for division by zero or an invalid domain.";
            return result;
        }
        if (fx2 === 0 || Math.abs(x2 - x1) <= tolerance) {
            result.root = x2;
            result.fx = fx2;
            result.status = "success";
            result.reason = "Tolerance reached: the change between successive estimates is within the requested tolerance."; break;
        }
        x0 = x1;
        x1 = x2;
        fx0 = fx1;
        fx1 = fx2;
    }

    if (result.status !== "success") {
        result.reason = "Maximum iterations reached without convergence.";
        result.status = "iteration-limit";
    }
    return result;
}