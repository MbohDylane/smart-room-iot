const User = require("../models/user.js");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { z } = require("zod");

const loginSchema = z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1).max(72)
        .refine(p => Buffer.byteLength(p) <= 72)
}).strict();

const login = async (req, res) => {
    try {
        const result = loginSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: "Données invalides"
            });
        }

        const { email, password } = result.data;

        const user = await User.findOne({ email })
            .select("+password");

        if (!user || !user.isActive ||
            !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                message: "Identifiants incorrects"
            });
        }

        const token = jwt.sign(
            { sub: user.id },
            process.env.JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: "1h",
                issuer: "smartroom",
                audience: "smartroom-api"
            }
        );

        res.json({
            success: true,
            message: "Connexion réussie",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur interne du serveur"
        });
    }
};

module.exports = { login };