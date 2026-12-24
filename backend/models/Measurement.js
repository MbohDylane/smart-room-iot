const mongoose = require("mongoose");

const measurementSchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true
    },

    temperature: {
        type: Number,
        required: true
    },

    humidity: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },

    source: {
        type: String,
        enum: ["real", "simulated"],
        required: true
    },

    timestamp: {
        type: Date,
        required: true
    }
}, {
    timestamps: true
});

// Index pour accélérer les recherches historiques
measurementSchema.index({
    deviceId: 1,
    timestamp: -1
});

module.exports = mongoose.model(
    "Measurement",
    measurementSchema
);