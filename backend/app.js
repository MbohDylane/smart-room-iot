const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const measurementRoutes = require("./routes/measurementRoutes");
const authRoutes = require("./routes/authRoutes");
const ledRoutes = require("./routes/ledRoutes");

const app = express();

app.use(helmet());
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Accueil
app.get("/", (req, res) => {
    res.json({
        message: "Smart Room Management System",
        sujet: 10,
        equipe: "B",
        status: "Serveur opérationnel"
    });
});

// Vérification du serveur
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "API fonctionnelle",
        date: new Date()
    });
});

// Routes
app.use("/api/measurements", measurementRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/led", ledRoutes);

module.exports = app;