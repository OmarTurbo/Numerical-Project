const form = document.querySelector("form");
const equationInput = document.querySelector("#equ");
const methodSelect = document.querySelector("#method");
const lowerEndpointInput = document.querySelector('#lower-endpoint');
const upperEndpointInput = document.querySelector('#upper-endpoint');
const lowerEndpointLabel = document.querySelector('.lower-endpoint-label');
const upperEndpointLabel = document.querySelector('.upper-endpoint-label');

const state = {
    equation: "",
    method: methodSelect.value,
    tolerance: "",
    maxIterations: ""
};

form.addEventListener("submit", handleSubmit);
form.addEventListener("reset", handleReset);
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
    upperEndpointLabel.style.display = "block";
    upperEndpointInput.style.display = "block";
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
        upperEndpointLabel.style.display = "none";
        upperEndpointInput.style.display = "none";
        return;
    }

    lowerEndpointLabel.textContent = "Lower endpoint a";
    upperEndpointLabel.textContent = "Upper endpoint b";
}

function handleReset() {
    equationInput.value = "";
    methodSelect.value = "false-position";
    lowerEndpointInput.value = "";
    upperEndpointInput.value = "";
    lowerEndpointLabel.textContent = "Lower endpoint a";
    upperEndpointLabel.textContent = "Upper endpoint b";
    upperEndpointLabel.style.display = "block";
    upperEndpointInput.style.display = "block";
}
