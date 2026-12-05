const express = require("express");
const path = require("path");

const app = express();
const PORT = 3102;

app.use(express.json());

// Serve HTML, CSS and JavaScript files
app.use(express.static(__dirname, {
    index: "index.html"
}));

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/test", (req, res) => {
    res.send("Express is working correctly!");
});

app.get("/index.html", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"), (err) => {
        if (err) {
            console.log("HTML loading error:", err);
            res.status(500).send("Unable to load index.html");
        }
    });
});

// Test route
app.get("/api/status", (req, res) => {
    res.json({
        project: "StudentAI",
        server: "Express.js",
        status: "Running"
    });
});

// Prediction route
app.post("/api/predict", async (req, res) => {
    try {
        const response = await fetch(
            "http://127.0.0.1:8000/predict",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(req.body)
            }
        );

        const result = await response.json();
        res.status(response.status).json(result);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "FastAPI connection failed"
        });
    }
});

app.get("/debug", (req, res) => {
    res.json({
        serverDirectory: __dirname,
        htmlExists: require("fs").existsSync(
            path.join(__dirname, "index.html")
        ),
        htmlPath: path.join(__dirname, "index.html")
    });
});

app.listen(PORT, () => {
    console.log(`StudentAI Express Server running at port ${PORT}`);
});