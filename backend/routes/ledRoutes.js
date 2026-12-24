const express = require("express");
const router = express.Router();

const {
    turnOn,
    turnOff
} = require("../controllers/ledController");

const {
    protect,
    adminOnly
} = require("../middlewares/authMiddleware");

router.use(protect);
router.use(adminOnly);

router.post("/on", turnOn);
router.post("/off", turnOff);

module.exports = router;