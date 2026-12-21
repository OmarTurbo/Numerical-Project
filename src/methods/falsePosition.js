export function falsePosition({ f, a, b, tolerance, maxIterations }) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
        return {
            status: "invalid-input",
            root: null,
            fx: null,
            iterations: 0,
            reason: "Endpoints a and b must be finite numbers.",
            history: []
        };
    }
    if (a >= b) {
        return {
            status: "invalid-input",
            root: null,
            fx: null,
            iterations: 0,
            reason: "Lower endpoint a must be less than upper endpoint b.",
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


    let fa = f(a);
    let fb = f(b);
    let result = {
        history: [],
        root: null,
        fx: null,
        iterations: 0,
        status: "failure",
        reason: ""
    };

    if (!Number.isFinite(fa) || !Number.isFinite(fb)) {
        return {
            status: "numerical-failure",
            root: null,
            fx: null,
            iterations: 0,        // for endpoint failure
            reason: "Function evaluation at an endpoint produced a non-finite value. Check for an invalid domain or division by zero.",
            history: [],
        };
    }

    if (fa === 0 || fb === 0) {
        return {
            status: "success",
            root: fa === 0 ? a : b,
            fx: 0,
            iterations: 0,
            reason: "Root found exactly at an endpoint.",
            history: []
        };
    }

    if (Math.sign(fa) === Math.sign(fb)) {
        return {
            history: [],
            root: null,
            fx: null,
            iterations: 0,
            status: "invalid-input",
            reason: "The function must have opposite signs at the endpoints a and b."
        };
    }

    let previousEstimate = null;
    while (result.iterations < maxIterations) {
        result.iterations++;
        const scaled = Math.max(Math.abs(fa), Math.abs(fb));
        const scaledFa = fa / scaled;
        const scaledFb = fb / scaled;
        const denominator = scaledFb - scaledFa;
        if (!Number.isFinite(denominator) || denominator === 0) {
            result.status = "numerical-failure";
            result.reason = "Denominator in false position formula is non-finite or zero. Check for division by zero or an invalid domain.";
            return result;
        }
        const c = (a * scaledFb - b * scaledFa) / denominator;

        if (!Number.isFinite(c)) {
            result.history.push({ a, b, c, fa, fb, fc: null });
            result.status = "numerical-failure";
            result.reason = "The false-position estimate was non-finite. Check for overflow or an invalid domain.";
            return result;
        }
        const fc = f(c);
        result.history.push({ a, b, c, fa, fb, fc });
        if (!Number.isFinite(fc)) {
            result.status = "numerical-failure";
            result.reason = "Function evaluation at the false-position estimate produced a non-finite value. Check for division by zero or an invalid domain.";
            return result;
        }
        if (fc === 0) {
            result.root = c;
            result.fx = fc;
            result.status = "success";
            result.reason = "Root found exactly at the false position.";
            break;
        }

        if (previousEstimate !== null && Math.abs(c - previousEstimate) <= tolerance) {
            result.root = c;
            result.fx = fc;
            result.status = "success";
            result.reason = "Tolerance reached: the change between successive estimates is within the requested tolerance.";
            break;
        }


        if (Math.sign(fa) !== Math.sign(fc)) {
            b = c;
            fb = fc;
        } else {
            a = c;
            fa = fc;
        }
        previousEstimate = c;
    }
    if (result.status !== "success") {
        result.status = "iteration-limit";
        result.reason = "Maximum iterations reached without convergence.";
    }
    return result;
}