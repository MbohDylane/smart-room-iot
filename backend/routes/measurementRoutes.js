const express = require("express");
const router = express.Router();

const {
    getMeasurements,
    getLatestMeasurement
} = require("../controllers/measurementController");

const {
    protect,
    adminOnly
} = require("../middlewares/authMiddleware");

router.use(protect);

router.get("/", adminOnly, getMeasurements);
router.get("/latest", adminOnly, getLatestMeasurement);

module.exports = router;