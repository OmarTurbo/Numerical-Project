import { bisection } from "./methods/bisection.js";
import { falsePosition } from "./methods/falsePosition.js";
import { secant } from "./methods/secant.js";
import { newton } from "./methods/newton.js";
import { compileExpression } from "./expression/evaluate.js";
import { attachHelperButtons } from "./inputHelpers.js";
import {
    clearInputErrors,
    getDomReferences,
    renderEmpty,
    renderError,
    renderMethodFields,
    renderResult,
    setInputError
} from "./ui.js";

const elements = getDomReferences();

const state = {
    equation: "",
    method: elements.method.value,
    tolerance: "",
    maxIterations: ""
};

elements.form.addEventListener("submit", handleSubmit);
elements.form.addEventListener("click", handleSubmitClick);
elements.form.addEventListener("reset", handleReset);
elements.method.addEventListener("change", handleMethodChange);

attachHelperButtons(elements.helperButtons, elements.equation);
renderMethodFields(elements, state.method);
renderEmpty(elements);

function handleSubmitClick(event) {
    const submitButton = event.target.closest?.('button[type="submit"]');

    if (!submitButton) {
        return;
    }

    event.preventDefault();
    handleSubmit(event);
}

function handleSubmit(event) {
    event.preventDefault();
    clearInputErrors(elements);

    const equation = elements.equation.value.trim();
    const method = elements.method.value;

    state.equation = equation;
    state.method = method;
    state.tolerance = elements.tolerance.value.trim();
    state.maxIterations = elements.maxIterations.value.trim();

    if (equation === "") {
        setInputError(elements.equation, true);
        renderError(elements, {
            method,
            equation,
            title: "Equation required",
            message: "Enter an equation such as x^2 - 4."
        });
        elements.equation.focus();
        return;
    }

    const compiled = compileExpression(equation);

    if (!compiled.ok) {
        setInputError(elements.equation, true);
        renderError(elements, {
            method,
            equation,
            title: "Equation error",
            message: compiled.error.message
        });
        elements.equation.focus();
        return;
    }

    const tolerance = readNumber(elements.tolerance);

    if (!Number.isFinite(tolerance) || tolerance <= 0) {
        setInputError(elements.tolerance, true);
        renderError(elements, {
            method,
            equation,
            title: "Invalid tolerance",
            message: "Tolerance must be a positive finite number."
        });
        elements.tolerance.focus();
        return;
    }

    const maxIterations = readNumber(elements.maxIterations);

    if (!Number.isInteger(maxIterations) || maxIterations <= 0) {
        setInputError(elements.maxIterations, true);
        renderError(elements, {
            method,
            equation,
            title: "Invalid iteration limit",
            message: "Maximum iterations must be a positive integer."
        });
        elements.maxIterations.focus();
        return;
    }

    const first = readNumber(elements.lower);
    const second = readNumber(elements.upper);

    if (!validateStartingValues(elements, method, first, second, equation)) {
        return;
    }

    const common = {
        f: compiled.evaluate,
        tolerance,
        maxIterations
    };
    let result;

    try {
        if (method === "bisection") {
            result = bisection({ ...common, a: first, b: second });
        } else if (method === "false-position") {
            result = falsePosition({ ...common, a: first, b: second });
        } else if (method === "secant") {
            result = secant({ ...common, x0: first, x1: second });
        } else {
            result = newton({ ...common, x0: first });
        }
    } catch (error) {
        renderError(elements, {
            method,
            equation,
            title: "Evaluation error",
            message: error.message || "The expression could not be evaluated."
        });
        return;
    }

    renderResult(elements, { method, equation, result });
}

function readNumber(input) {
    const value = input.value.trim();
    return value === "" ? NaN : Number(value);
}

function validateStartingValues(elements, method, first, second, equation) {
    if (method === "newton") {
        if (!Number.isFinite(first)) {
            setInputError(elements.lower, true);
            renderError(elements, {
                method,
                equation,
                title: "Invalid starting estimate",
                message: "Initial estimate x0 must be a finite number."
            });
            elements.lower.focus();
            return false;
        }

        return true;
    }

    if (!Number.isFinite(first)) {
        setInputError(elements.lower, true);
        renderError(elements, {
            method,
            equation,
            title: "Invalid starting value",
            message:
                method === "secant"
                    ? "First estimate x0 must be a finite number."
                    : "Lower endpoint a must be a finite number."
        });
        elements.lower.focus();
        return false;
    }

    if (!Number.isFinite(second)) {
        setInputError(elements.upper, true);
        renderError(elements, {
            method,
            equation,
            title: "Invalid starting value",
            message:
                method === "secant"
                    ? "Second estimate x1 must be a finite number."
                    : "Upper endpoint b must be a finite number."
        });
        elements.upper.focus();
        return false;
    }

    if (
        (method === "bisection" || method === "false-position") &&
        first >= second
    ) {
        setInputError(elements.lower, true);
        setInputError(elements.upper, true);
        renderError(elements, {
            method,
            equation,
            title: "Invalid bracket",
            message: "Lower endpoint a must be less than upper endpoint b."
        });
        elements.lower.focus();
        return false;
    }

    return true;
}

function handleMethodChange() {
    state.method = elements.method.value;
    renderMethodFields(elements, state.method);
    clearInputErrors(elements);
}

function handleReset() {
    queueMicrotask(() => {
        clearInputErrors(elements);
        state.equation = elements.equation.value.trim();
        state.method = elements.method.value;
        state.tolerance = elements.tolerance.value.trim();
        state.maxIterations = elements.maxIterations.value.trim();
        renderMethodFields(elements, state.method);
        renderEmpty(elements);
    });
}
