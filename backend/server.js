require("dotenv").config();

const http = require("http");
const app = require("./app");
const connectDB = require("./config/database");
const connectMQTT = require("./services/mqttService");

const PORT = Number(process.env.PORT) || 5050;

const server = http.createServer(app);

server.on("error", (error) => {
    console.error("Erreur serveur :", error.message);
    process.exit(1);
});

const startServer = async () => {
    await connectDB();

    const mqttClient = connectMQTT();
app.locals.mqttClient = mqttClient;

    server.listen(PORT, "127.0.0.1", () => {
        console.log("==============================");
        console.log("Smart Room Management System");
        console.log("Sujet 10 - Equipe B");
        console.log(`Serveur : http://127.0.0.1:${PORT}`);
        console.log("==============================");
    });
};

startServer();