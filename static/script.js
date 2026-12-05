const form = document.getElementById("studentForm");
const fields = document.getElementById("formFields");
const result = document.getElementById("result");
const errorBox = document.getElementById("error");

let featureNames = [];

// Load the feature names from FastAPI
async function loadSchema() {

    try {

        const response = await fetch("/input-template");

        if (!response.ok) {
            throw new Error("Unable to load student fields");
        }

        const data = await response.json();

        featureNames = data.required_features;

        fields.innerHTML = "";

        featureNames.forEach((name, index) => {

            const wrapper = document.createElement("div");
            wrapper.className = "field";

            const label = document.createElement("label");
            label.htmlFor = "feature_" + index;
            label.textContent = name;

            const input = document.createElement("input");

            input.type = "number";
            input.step = "any";
            input.id = "feature_" + index;
            input.name = name;
            input.placeholder = "Enter " + name;
            input.required = true;

            wrapper.appendChild(label);
            wrapper.appendChild(input);

            fields.appendChild(wrapper);

        });

    } catch (error) {

        errorBox.textContent = error.message;

    }
}

// Send student data to FastAPI
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    errorBox.textContent = "";
    result.classList.add("hidden");

    const studentData = {};

    let valid = true;

    featureNames.forEach((name, index) => {

        const value = document.getElementById(
            "feature_" + index
        ).value;

        if (value === "") {
            valid = false;
        } else {
            studentData[name] = Number(value);
        }

    });

    if (!valid) {

        errorBox.textContent =
            "Please fill in all student information.";

        return;

    }

    try {

        const response = await fetch("/predict", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(studentData)

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Prediction failed"
            );
        }

        // Display prediction
        document.getElementById("prediction").textContent =
            "Academic Outcome: " + data.prediction;

        const confidence = Math.max(
            ...Object.values(data.probabilities)
        );
        document.getElementById("confidence").textContent =
            "Estimated model confidence: " +
            (confidence * 100).toFixed(2) + "%";

        const probabilityBox =
            document.getElementById("probabilities");

        probabilityBox.innerHTML =
            "<h3>Class probabilities</h3>";

        Object.entries(data.probabilities).forEach(
            ([name, value]) => {

                const p = document.createElement("p");

                p.textContent = name + ": " +
                    (value * 100).toFixed(2) + "%";

                probabilityBox.appendChild(p);

            }
        );

        result.classList.remove("hidden");

    } catch (error) {

        errorBox.textContent = error.message;

    }

});

// Start application
loadSchema();