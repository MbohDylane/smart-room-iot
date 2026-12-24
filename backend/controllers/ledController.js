const sendCommand = (req, res, command) => {
    const client = req.app.locals.mqttClient;
    const topic = process.env.MQTT_LED_TOPIC;

    if (!client || !client.connected) {
        return res.status(503).json({
            success: false,
            message: "MQTT non connecté"
        });
    }

    if (!topic) {
        return res.status(500).json({
            success: false,
            message: "Topic LED non configuré"
        });
    }

    const timeout = setTimeout(() => {
        res.status(504).json({
            success: false,
            message: "Confirmation MQTT non reçue"
        });
    }, 10000);

    client.publish(
        topic,
        command,
        { qos: 1, retain: false },
        (error) => {
            clearTimeout(timeout);

            if (res.headersSent) return;

            if (error) {
                return res.status(502).json({
                    success: false,
                    message: "Erreur de publication MQTT"
                });
            }

            console.log("Commande LED envoyée :", command);

            return res.status(200).json({
                success: true,
                message: "Commande envoyée au serveur MQTT",
                command: command
            });
        }
    );
};

const turnOn = (req, res) => {
    sendCommand(req, res, "ON");
};

const turnOff = (req, res) => {
    sendCommand(req, res, "OFF");
};

module.exports = { turnOn, turnOff };