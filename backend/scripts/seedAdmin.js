require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const connectDB = require("../config/database");
const User = require("../models/user.js");

async function seedAdmin() {
    try {
        const { password } = await import("@inquirer/prompts");

        await connectDB();
        await User.init();

        const adminExists = await User.findOne({
            role: "ADMIN"
        });

        if (adminExists) {
            console.log("Un administrateur existe déjà.");
            return;
        }

        const secret = await password({
            message: "Choisissez votre mot de passe ADMIN",
            mask: "*"
        });

        if (secret.length < 12 ||
            Buffer.byteLength(secret, "utf8") > 72) {
            console.log("Minimum 12 caractères et maximum 72 octets.");
            return;
        }

        const confirmation = await password({
            message: "Confirmez votre mot de passe",
            mask: "*"
        });

        if (secret !== confirmation) {
            console.log("Les mots de passe ne correspondent pas.");
            return;
        }

        const hashedPassword = await bcrypt.hash(secret, 12);

        await User.create({
            name: "Jacob",
            email: "admin@smartroom.test",
            password: hashedPassword,
            role: "ADMIN",
            isActive: true
        });

        console.log("Administrateur créé avec succès !");
        console.log("Email : admin@smartroom.test");

    } catch (error) {
        console.error("Erreur :", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

seedAdmin();