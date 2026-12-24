const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: process.env.MONGO_DB,
            user: process.env.MONGO_USER,
            pass: process.env.MONGO_PASSWORD,
            authSource: "admin",
            serverSelectionTimeoutMS: 10000
        });

        await mongoose.connection.db.command({ ping: 1 });

        console.log("MongoDB connecté avec succès");
        console.log("Base :", mongoose.connection.name);

    } catch (error) {
        console.error("Erreur MongoDB :", error.name);
        console.error("Code :", error.code);
        process.exit(1);
    }
};

module.exports = connectDB;