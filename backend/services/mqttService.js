const mqtt = require("mqtt");
const { z } = require("zod");
const Measurement = require("../models/Measurement.js");

const measurementSchema = z.object({
    deviceId: z.string().trim().min(1).max(64),
    temperature: z.number().min(-50).max(100),
    humidity: z.number().min(0).max(100),
    source: z.enum(["real", "simulated"]),
    timestamp: z.string().datetime()
}).strict();

const connectMQTT = () => {

    const client = mqtt.connect(process.env.MQTT_URL, {
        username: process.env.MQTT_USERNAME,
        password: process.env.MQTT_PASSWORD,
        reconnectPeriod: 3000,
        clientId: "smartroom_backend_10B"
    });

    client.on("connect", () => {
        console.log("MQTT connecté avec succès");

        client.subscribe(process.env.MQTT_TOPIC, (error, granted) => {
            if (error || !granted?.length || granted[0].qos === 128) {
                console.error("Erreur abonnement MQTT");
                return;
            }

            console.log("Abonnement réussi :",
                process.env.MQTT_TOPIC);
        });
    });

    client.on("message", async (topic, message) => {
        try {
            if (topic !== process.env.MQTT_TOPIC) return;
            if (message.length > 4096) return;

            const data = measurementSchema.parse(
                JSON.parse(message.toString())
            );

            console.log("Mesure reçue :", data);

            await Measurement.create(data);

            console.log("Mesure enregistrée dans MongoDB");

        } catch (error) {
            console.error("Erreur de traitement :", error.message);
        }
    });

    client.on("error", (error) => {
        console.error("Erreur MQTT :", error.message);
    });

    client.on("reconnect", () => {
        console.log("Reconnexion MQTT...");
    });

    return client;
};

module.exports = connectMQTT;