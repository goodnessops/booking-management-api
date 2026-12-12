const express = require("express");
const router = express.Router();

const {
    getWeeklySchedule,
    updateWeeklySchedule,
    getAvailableSlots
} = require("../controllers/availabilityController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

router.get("/schedule", getWeeklySchedule);

router.put(
    "/schedule",
    protect,
    adminOnly,
    updateWeeklySchedule
);

router.get("/slots", getAvailableSlots);

module.exports = router;