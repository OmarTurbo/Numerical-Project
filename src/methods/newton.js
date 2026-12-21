export function newton({ f, x0, tolerance, maxIterations }) {
    if (!Number.isFinite(x0)) {
        return {
            status: "invalid-input",
            root: null,
            fx: null,
            iterations: 0,
            reason: "Initial estimate x0 must be a finite number.",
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
    let fx0 = f(x0);
    let result = {
        history: [],
        root: null,
        fx: null,
        iterations: 0,
        status: "failure",
        reason: ""
    };

    if (!Number.isFinite(fx0)) {
        return {
            status: "numerical-failure",
            root: null,
            fx: null,
            iterations: 0,
            reason: "Function evaluation at the initial estimate produced a non-finite value. Check for division by zero or an invalid domain.",
            history: []
        };
    }

    if (fx0 === 0) {
        return {
            status: "success",
            root: x0,
            fx: 0,
            iterations: 0,
            reason: "Root found exactly at the initial estimate.",
            history: []
        };
    }



    while (result.iterations < maxIterations) {
        const h = 1e-6 * Math.max(1, Math.abs(x0));
        const dfx0 = (f(x0 + h) - f(x0 - h)) / (2 * h);

        if (!Number.isFinite(dfx0) || dfx0 === 0) {
            result.status = "numerical-failure";
            result.reason = "Newton derivative is zero or non-finite. Choose a different initial estimate.";
            return result;
        }

        result.iterations++;

        const x1 = x0 - fx0 / dfx0;
        if (!Number.isFinite(x1)) {
            result.history.push({ x0, fx0, dfx0, x1, fx1: null });
            result.status = "numerical-failure";
            result.reason = "The Newton estimate was non-finite. Check for overflow or an invalid domain.";
            return result;
        }

        const fx1 = f(x1);
        result.history.push({ x0, fx0, dfx0, x1, fx1 });
        if (!Number.isFinite(fx1)) {
            result.status = "numerical-failure";
            result.reason = "Function evaluation at the Newton estimate produced a non-finite value. Check for division by zero or an invalid domain.";
            return result;
        }
        if (fx1 === 0 || Math.abs(x1 - x0) <= tolerance) {
            result.root = x1;
            result.fx = fx1;
            result.status = "success";
            result.reason = "Tolerance reached: the estimate is within the requested tolerance.";
            break;
        }
        x0 = x1;
        fx0 = fx1;

    }

    if (result.status !== "success") {
        result.reason = "Maximum iterations reached without convergence.";
        result.status = "iteration-limit";
    }
    return result;
}