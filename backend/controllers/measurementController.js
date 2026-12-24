const Measurement = require("../models/Measurement.js");

// Consulter les 100 dernières mesures
const getMeasurements = async (req, res) => {
    try {
        const measurements = await Measurement.find()
            .sort({ timestamp: -1 })
            .limit(100);

        res.status(200).json({
            success: true,
            count: measurements.length,
            data: measurements
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Erreur de récupération des mesures"
        });
    }
};

// Consulter la dernière mesure
const getLatestMeasurement = async (req, res) => {
    try {
        const measurement = await Measurement.findOne()
            .sort({ timestamp: -1 });

        if (!measurement) {
            return res.status(404).json({
                message: "Aucune mesure disponible"
            });
        }

        res.status(200).json({
            success: true,
            data: measurement
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Erreur serveur"
        });
    }
};

module.exports = {
    getMeasurements,
    getLatestMeasurement
};