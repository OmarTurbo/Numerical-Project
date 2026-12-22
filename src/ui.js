const METHOD_LABELS = {
    bisection: "Bisection",
    "false-position": "False Position",
    secant: "Secant",
    newton: "Newton"
};

const STATUS_STYLES = {
    success: {
        className: "status-success",
        icon: "✓",
        title: "Root estimate found"
    },
    "iteration-limit": {
        className: "status-warning",
        icon: "!",
        title: "Iteration limit reached"
    },
    "numerical-failure": {
        className: "status-warning",
        icon: "!",
        title: "Numerical failure"
    },
    "invalid-input": {
        className: "status-error",
        icon: "×",
        title: "Invalid input"
    },
    error: {
        className: "status-error",
        icon: "×",
        title: "Unable to calculate"
    },
    info: {
        className: "status-info",
        icon: "i",
        title: "Ready"
    }
};

export function getDomReferences() {
    return {
        form: document.querySelector("form"),
        equation: document.querySelector("#equ"),
        method: document.querySelector("#method"),
        lower: document.querySelector("#lower-endpoint"),
        upper: document.querySelector("#upper-endpoint"),
        tolerance: document.querySelector("#error-tolerance"),
        maxIterations: document.querySelector("#maximum-iterations"),
        lowerLabel: document.querySelector(".lower-endpoint-label"),
        upperLabel: document.querySelector(".upper-endpoint-label"),
        helperButtons: document.querySelectorAll("form section button[data-insert]"),
        resultSummary: document.querySelector("#result-summary"),
        status: document.querySelector("#result-status"),
        statusIcon: document.querySelector("#result-status-icon"),
        statusTitle: document.querySelector("#result-status-title"),
        statusMessage: document.querySelector("#result-status-message"),
        root: document.querySelector("#result-root"),
        fx: document.querySelector("#result-fx"),
        iterations: document.querySelector("#result-iterations"),
        historyBody: document.querySelector("#history-body")
    };
}

export function formatNumber(value) {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return "—";
    }

    if (value === 0) {
        return "0";
    }

    const absolute = Math.abs(value);

    if (absolute >= 1e7 || absolute < 1e-4) {
        return value.toExponential(4);
    }

    return value.toFixed(6).replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1");
}

export function getHistoryRows(method, history) {
    if (method === "newton") {
        return history.map((entry, index) => ({
            iteration: index + 1,
            estimate: entry.x1,
            fx: entry.fx1,
            error:
                Number.isFinite(entry.x0) && Number.isFinite(entry.x1)
                    ? Math.abs(entry.x1 - entry.x0)
                    : null
        }));
    }

    if (method === "secant") {
        return history.map((entry, index) => ({
            iteration: index + 1,
            estimate: entry.x2,
            fx: entry.fx2,
            error:
                Number.isFinite(entry.x1) && Number.isFinite(entry.x2)
                    ? Math.abs(entry.x2 - entry.x1)
                    : null
        }));
    }

    let previousEstimate = null;

    return history.map((entry, index) => {
        const estimate = entry.c;
        const error =
            previousEstimate === null || !Number.isFinite(estimate)
                ? null
                : Math.abs(estimate - previousEstimate);

        previousEstimate = estimate;

        return {
            iteration: index + 1,
            estimate,
            fx: entry.fc,
            error
        };
    });
}

export function renderMethodFields(elements, method) {
    elements.upper.style.display = "block";
    elements.upperLabel.style.display = "block";

    if (method === "secant") {
        elements.lowerLabel.textContent = "First estimate x₀";
        elements.upperLabel.textContent = "Second estimate x₁";
        return;
    }

    if (method === "newton") {
        elements.lowerLabel.textContent = "Initial estimate x₀";
        elements.upperLabel.style.display = "none";
        elements.upper.style.display = "none";
        return;
    }

    elements.lowerLabel.textContent = "Lower endpoint a";
    elements.upperLabel.textContent = "Upper endpoint b";
}

export function setInputError(input, hasError) {
    input.classList.toggle("input-error", hasError);
    input.setAttribute("aria-invalid", hasError ? "true" : "false");
}

export function clearInputErrors(elements) {
    const inputs = [
        elements.equation,
        elements.lower,
        elements.upper,
        elements.tolerance,
        elements.maxIterations
    ];

    for (const input of inputs) {
        setInputError(input, false);
    }
}

function setStatus(elements, statusKey, title, message) {
    const style = STATUS_STYLES[statusKey] ?? STATUS_STYLES.error;

    elements.status.classList.remove(
        "status-success",
        "status-warning",
        "status-error",
        "status-info"
    );
    elements.status.classList.add(style.className);
    elements.statusIcon.textContent = style.icon;
    elements.statusTitle.textContent = title ?? style.title;
    elements.statusMessage.textContent = message;
}

function appendCell(row, text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    row.append(cell);
}

function renderHistory(elements, rows) {
    elements.historyBody.replaceChildren();

    if (rows.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "No iterations recorded.";
        row.append(cell);
        elements.historyBody.append(row);
        return;
    }

    for (const rowData of rows) {
        const row = document.createElement("tr");

        appendCell(row, String(rowData.iteration));
        appendCell(row, formatNumber(rowData.estimate));
        appendCell(row, formatNumber(rowData.fx));
        appendCell(row, formatNumber(rowData.error));
        elements.historyBody.append(row);
    }
}

function resetMetrics(elements) {
    elements.root.textContent = "—";
    elements.fx.textContent = "—";
    elements.iterations.textContent = "—";
}

function methodLabel(method) {
    return METHOD_LABELS[method] ?? method;
}

export function renderEmpty(elements) {
    elements.resultSummary.textContent = "No calculation yet";
    setStatus(
        elements,
        "info",
        undefined,
        "Enter an equation and choose a method."
    );
    resetMetrics(elements);
    renderHistory(elements, []);
}

export function renderResult(elements, { method, equation, result }) {
    elements.resultSummary.textContent = `${methodLabel(method)} · ${equation}`;
    setStatus(elements, result.status, undefined, result.reason);
    elements.root.textContent = formatNumber(result.root);
    elements.fx.textContent = formatNumber(result.fx);
    elements.iterations.textContent = String(result.iterations);
    renderHistory(elements, getHistoryRows(method, result.history));
}

export function renderError(elements, { method, equation, title, message }) {
    elements.resultSummary.textContent = equation
        ? `${methodLabel(method)} · ${equation}`
        : "No calculation";
    setStatus(elements, "error", title, message);
    resetMetrics(elements);
    renderHistory(elements, []);
}
