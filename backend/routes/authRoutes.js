const express = require("express");
const router = express.Router();

const { login } = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");

router.post("/login", login);

router.get("/me", protect, (req, res) => {
    res.json({
        success: true,
        user: {
            id: req.user.id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role
        }
    });
});

module.exports = router;