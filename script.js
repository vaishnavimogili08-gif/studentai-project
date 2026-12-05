// =====================================
// STUDENTAI JAVASCRIPT
// =====================================

// Express.js URL
const API_URL = "https://YOUR-NEW-BACKEND-URL.onrender.com";


// =====================================
// FOUR TAB NAVIGATION
// =====================================

function openTab(tabName) {

    document.querySelectorAll(".tab-content").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    document.getElementById(tabName).classList.add("active");

    const selectedLink = document.querySelector(
        `.nav-link[data-tab="${tabName}"]`
    );

    if (selectedLink) {
        selectedLink.classList.add("active");
    }

    const titles = {
        overview: "Overview",
        student: "Student Details",
        prediction: "AI Prediction",
        reports: "Trends & Reports"
    };

    document.getElementById("pageTitle").textContent =
        titles[tabName];

    if (tabName === "reports") {
        displayHistory();
    }

}


// Sidebar navigation

document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        openTab(this.dataset.tab);

    });

});


// =====================================
// PREDICTION FORM
// =====================================

const predictionForm =
    document.getElementById("predictionForm");

predictionForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const predictBtn =
        document.getElementById("predictBtn");

    const statusMessage =
        document.getElementById("statusMessage");

    predictBtn.disabled = true;

    predictBtn.textContent = "Processing...";

    statusMessage.textContent =
        "Analyzing student information...";


    try {

        const formData = new FormData(predictionForm);

        const studentData = {};

        formData.forEach((value, key) => {

            studentData[key] = Number(value);

        });


        // Send request to Express.js

        const response = await fetch(
            `${API_URL}/predict`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(studentData)
            }
        );


        const result = await response.json();

        if (!response.ok || result.success === false) {

            throw new Error(
                result.message || "Prediction request failed"
            );

        }


        // Save prediction

        sessionStorage.setItem(
            "studentPrediction",
            JSON.stringify(result)
        );

        sessionStorage.setItem(
            "studentDetails",
            JSON.stringify(studentData)
        );


        // Save local browser history

        let history = JSON.parse(
            localStorage.getItem("predictionHistory") || "[]"
        );

        history.unshift({

            outcome: result.student_outcome,

            model: result.model,

            database: result.database_saved,

            date: new Date().toLocaleString()

        });

        localStorage.setItem(
            "predictionHistory",
            JSON.stringify(history)
        );


        // Display result

        displayResults(result);

        statusMessage.textContent =
            "Prediction completed successfully!";


        // Automatically open third tab

        openTab("prediction");

        displayHistory();

    }

    catch(error) {

        console.error("Prediction Error:", error);

        statusMessage.textContent =
            "Error: " + error.message;

    }

    finally {

        predictBtn.disabled = false;

        predictBtn.textContent =
            "Predict Student Outcome →";

    }

});


// =====================================
// DISPLAY PREDICTION RESULTS
// =====================================

function displayResults(result) {

    document.getElementById("noResult").hidden = true;

    document.getElementById("resultContent").hidden = false;


    const prediction =
        result.student_outcome || "Unavailable";


    document.getElementById("predictionResult").textContent =
        prediction;


    document.getElementById("modelResult").textContent =
        result.model || "Random Forest";


    document.getElementById("featureResult").textContent =
        result.features || 16;


    document.getElementById("databaseResult").textContent =
        result.database_saved ? "Saved Successfully" : "Not Saved";


    // Class probabilities are not currently returned by FastAPI.

    document.getElementById("probabilityBars").textContent =
        "Class probabilities are not provided by the current API.";


    // Recommendation

    const recommendation =
        document.getElementById("recommendationText");


    const outcome = prediction.toLowerCase();


    if (outcome.includes("dropout")) {

        recommendation.textContent =
            "The model predicts a Dropout outcome. The institution should review the student's academic progress and consider appropriate academic guidance and support.";

    }

    else if (outcome.includes("graduate")) {

        recommendation.textContent =
            "The model predicts a Graduate outcome. Continue providing academic guidance and monitor the student's progress.";

    }

    else if (outcome.includes("enrolled")) {

        recommendation.textContent =
            "The model predicts an Enrolled outcome. Regular academic monitoring and timely guidance may help the student progress.";

    }

    else {

        recommendation.textContent =
            "Review the student's information and provide appropriate institutional guidance.";

    }

}


// =====================================
// PREDICTION HISTORY
// =====================================

function displayHistory() {

    const history = JSON.parse(
        localStorage.getItem("predictionHistory") || "[]"
    );


    const table =
        document.getElementById("historyTable");


    table.innerHTML = "";


    let dropoutCount = 0;

    let graduateCount = 0;


    if (history.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="5">
                    No predictions generated yet.
                </td>
            </tr>
        `;

    }


    history.forEach((item, index) => {

        if (item.outcome.toLowerCase().includes("dropout")) {
            dropoutCount++;
        }

        if (item.outcome.toLowerCase().includes("graduate")) {
            graduateCount++;
        }


        const row = document.createElement("tr");

        const values = [
            index + 1,
            item.outcome,
            item.model,
            item.date,
            item.database ? "Saved" : "Not Saved"
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        table.appendChild(row);

    });


    document.getElementById("totalPredictions").textContent =
        history.length;

    document.getElementById("dropoutPredictions").textContent =
        dropoutCount;

    document.getElementById("graduatePredictions").textContent =
        graduateCount;

}


// =====================================
// DOWNLOAD CSV REPORT
// =====================================

function downloadReport() {

    const history = JSON.parse(
        localStorage.getItem("predictionHistory") || "[]"
    );


    if (history.length === 0) {

        alert("No prediction history available!");

        return;

    }


    let csv = "S.No,Prediction,Model,Date,Database Status\n";


    history.forEach((item, index) => {

        const row = [
            index + 1,
            item.outcome,
            item.model,
            `"${item.date.replace(/"/g, '""')}"`,
            item.database ? "Saved" : "Not Saved"
        ];

        csv += row.join(",") + "\n";

    });


    const blob = new Blob(
        [csv],
        { type: "text/csv" }
    );


    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "StudentAI_Prediction_Report.csv";

    link.click();

    URL.revokeObjectURL(link.href);

}


// =====================================
// INITIALIZATION
// =====================================

displayHistory();