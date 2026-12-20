const form = document.querySelector("form");
const equationInput = document.querySelector("#equ");
const methodSelect = document.querySelector("#method");
const lowerEndpointLabel = document.querySelector('label[for="lower-endpoint"]');
const upperEndpointLabel = document.querySelector('label[for="upper-endpoint"]');

const state = {
    equation: "",
    method: methodSelect.value,
    tolerance: "",
    maxIterations: ""
};

form.addEventListener("submit", handleSubmit);
methodSelect.addEventListener("change", handleMethodChange);

function handleSubmit(event) {
    event.preventDefault();

    state.equation = equationInput.value.trim();
    state.method = methodSelect.value;

    console.log("Equation:", state.equation);
    console.log("Method:", state.method);
    console.log("Current state:", state);
}

function handleMethodChange() {
    state.method = methodSelect.value;
    updateStartingValueLabels(state.method);

    console.log("Selected method:", state.method);
}

function updateStartingValueLabels(method) {
    if (method === "secant") {
        lowerEndpointLabel.textContent = "First estimate x₀";
        upperEndpointLabel.textContent = "Second estimate x₁";
        return;
    }

    if (method === "newton") {
        lowerEndpointLabel.textContent = "Initial estimate x₀";
        upperEndpointLabel.textContent = "Unused for Newton's method";
        return;
    }

    lowerEndpointLabel.textContent = "Lower endpoint a";
    upperEndpointLabel.textContent = "Upper endpoint b";
}
