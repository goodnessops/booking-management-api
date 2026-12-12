const mongoose = require("mongoose");

const validateBooking = (req, res, next) => {
    const {
        service,
        booking_date,
        booking_time
    } = req.body;

    if (!service || !booking_date || !booking_time) {
        return res.status(400).json({
            message: "Service, booking date and booking time are required"
        });
    }

    if (!mongoose.Types.ObjectId.isValid(service)) {
        return res.status(400).json({
            message: "Invalid service ID"
        });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(booking_date)) {
        return res.status(400).json({
            message: "Booking date must use YYYY-MM-DD format"
        });
    }

    const parsedDate = new Date(`${booking_date}T00:00:00.000Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== booking_date
    ) {
        return res.status(400).json({
            message: "Invalid booking date"
        });
    }

    if (booking_date < new Date().toISOString().slice(0, 10)) {
        return res.status(400).json({
            message: "Booking date cannot be in the past"
        });
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(booking_time)) {
        return res.status(400).json({
            message: "Booking time must use HH:mm format"
        });
    }

    next();
};

module.exports = {
    validateBooking
};