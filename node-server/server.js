// ==========================================
// STUDENTAI - NODE.JS + EXPRESS.JS
// ==========================================

const express = require("express");
const cors = require("cors");

const app = express();

const PORT = process.env.PORT || 3000;

const FASTAPI_URL =
    process.env.FASTAPI_URL ||
    "http://127.0.0.1:8000";


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());

app.use(express.json());


// ==========================================
// HOME
// ==========================================

app.get("/", (req, res) => {

    res.json({

        project: "StudentAI",

        server: "Express.js",

        status: "Running"

    });

});


// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/health", async (req, res) => {

    try {

        const response = await fetch(
            `${FASTAPI_URL}/health`
        );

        const result = await response.json();

        res.status(response.status).json(result);

    }

    catch (error) {

        res.status(503).json({

            success: false,

            message: "FastAPI connection failed"

        });

    }

});


// ==========================================
// STUDENT PREDICTION
// ==========================================

app.post("/predict", async (req, res) => {

    try {

        const studentData = req.body;

        const response = await fetch(
            `${FASTAPI_URL}/predict`,
            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(studentData)

            }
        );

        const result = await response.json();

        res.status(response.status).json(result);

    }

    catch (error) {

        console.error(error);

        res.status(500).json({

            success: false,

            message: "Unable to connect to prediction server"

        });

    }

});


// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {

    console.log(
        `StudentAI Server running at port ${PORT}`
    );

});