const express = require("express");
const router = express.Router();

const {
    createBooking,
    getBookings,
    getBooking,
    updateBooking,
    cancelBooking,
    updateBookingStatus
} = require("../controllers/bookingController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

const {
    validateBooking
} = require("../validators/bookingValidator");

router.post("/", protect, validateBooking, createBooking);

router.get("/", protect, getBookings);

router.get("/:id", protect, getBooking);

router.put("/:id", protect, updateBooking);

router.patch("/:id/cancel", protect, cancelBooking);

router.patch("/:id/status", protect, adminOnly, updateBookingStatus);

module.exports = router;