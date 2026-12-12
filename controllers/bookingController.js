const Booking = require("../models/bookingModel");
const Service = require("../models/serviceModel");
const Availability = require("../models/availabilityModel");

const {
    generateBookingReference
} = require("../utils/generateReferenceUtil");

const {
    sendBookingEmail
} = require("../services/emailService");

const toMinutes = (time) => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
};

// Create booking
const createBooking = async (req, res) => {
    try {
        const {
            service,
            booking_date,
            booking_time
        } = req.body;

        const selectedService = await Service.findOne({
            _id: service,
            is_active: true
        });

        if (!selectedService) {
            return res.status(404).json({
                message: "Selected service not found or unavailable"
            });
        }

        const bookingDate = new Date(
            `${booking_date}T00:00:00.000Z`
        );

        const schedule = await Availability.findOne({
            name: "main_schedule"
        });

        if (!schedule) {
            return res.status(400).json({
                message: "Booking schedule has not been configured"
            });
        }

        const weekday = bookingDate.getUTCDay();

        const workingDay = schedule.days.find(
            item => item.day === weekday
        );

        if (!workingDay || !workingDay.is_open) {
            return res.status(400).json({
                message: "Bookings are not available on this day"
            });
        }

        const start = toMinutes(booking_time);
        const end = start + selectedService.duration;

        const opening = toMinutes(workingDay.start_time);
        const closing = toMinutes(workingDay.end_time);

        if (
            start < opening ||
            end > closing ||
            (start - opening) % schedule.slot_interval !== 0
        ) {
            return res.status(400).json({
                message: "Selected time is outside the available schedule"
            });
        }

        const existingBookings = await Booking.find({
            booking_date: bookingDate,
            booking_status: {
                $in: ["pending", "confirmed"]
            }
        });

        const conflict = existingBookings.some(booking => {
            const existingStart = toMinutes(booking.booking_time);
            const existingEnd = existingStart + booking.duration;

            return start < existingEnd && end > existingStart;
        });

        if (conflict) {
            return res.status(409).json({
                message: "This appointment slot is no longer available"
            });
        }

        const booking = await Booking.create({
            user: req.user._id,
            service: selectedService._id,
            booking_reference: generateBookingReference(),
            service_name: selectedService.name,
            customer_name: req.user.name,
            email: req.user.email,
            duration: selectedService.duration,
            amount: selectedService.price,
            booking_date: bookingDate,
            booking_time
        });

        let emailSent = false;

        try {
            await sendBookingEmail(booking);

            emailSent = true;
            booking.email_sent = true;

            await booking.save();

        } catch (emailError) {
            console.log("Booking email failed:", emailError.message);
        }

        res.status(201).json({
            message: "Booking created successfully",
            email_sent: emailSent,
            booking
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get bookings
const getBookings = async (req, res) => {
    try {
        const filter = req.user.role === "admin"
            ? {}
            : { user: req.user._id };

        const bookings = await Booking.find(filter)
            .populate("user", "name email")
            .populate("service", "name duration price");

        res.status(200).json({
            count: bookings.length,
            bookings
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get single booking
const getBooking = async (req, res) => {
    try {
        const filter = {
            _id: req.params.id
        };

        if (req.user.role !== "admin") {
            filter.user = req.user._id;
        }

        const booking = await Booking.findOne(filter)
            .populate("service", "name duration price");

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json({
            booking
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update booking date and time
const updateBooking = async (req, res) => {
    try {
        const { booking_date, booking_time } = req.body;

        if (!booking_date || !booking_time) {
            return res.status(400).json({
                message: "Booking date and time are required"
            });
        }

        const filter = {
            _id: req.params.id,
            booking_status: { $in: ["pending", "confirmed"] }
        };

        if (req.user.role !== "admin") {
            filter.user = req.user._id;
        }

        const currentBooking = await Booking.findOne(filter);

        if (!currentBooking) {
            return res.status(404).json({
                message: "Editable booking not found"
            });
        }

        const schedule = await Availability.findOne({
            name: "main_schedule"
        });

        const newDate = new Date(`${booking_date}T00:00:00.000Z`);

        if (
            Number.isNaN(newDate.getTime()) ||
            newDate.toISOString().slice(0, 10) !== booking_date ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(booking_time)
        ) {
            return res.status(400).json({
                message: "Invalid booking date or time"
            });
        }

        if (booking_date < new Date().toISOString().slice(0, 10)) {
            return res.status(400).json({
                message: "Booking date cannot be in the past"
            });
        }

        if (!schedule) {
            return res.status(400).json({
                message: "Booking schedule has not been configured"
            });
        }

        const workingDay = schedule.days.find(
            item => item.day === newDate.getUTCDay()
        );

        if (!workingDay || !workingDay.is_open) {
            return res.status(400).json({
                message: "Bookings are not available on this day"
            });
        }

        const start = toMinutes(booking_time);
        const end = start + currentBooking.duration;
        const opening = toMinutes(workingDay.start_time);
        const closing = toMinutes(workingDay.end_time);

        if (
            start < opening ||
            end > closing ||
            (start - opening) % schedule.slot_interval !== 0
        ) {
            return res.status(400).json({
                message: "Selected time is outside the available schedule"
            });
        }

        const otherBookings = await Booking.find({
            _id: { $ne: currentBooking._id },
            booking_date: newDate,
            booking_status: { $in: ["pending", "confirmed"] }
        });

        const conflict = otherBookings.some(booking => {
            const existingStart = toMinutes(booking.booking_time);
            const existingEnd = existingStart + booking.duration;

            return start < existingEnd && end > existingStart;
        });

        if (conflict) {
            return res.status(409).json({
                message: "This appointment slot is no longer available"
            });
        }

        currentBooking.booking_date = newDate;
        currentBooking.booking_time = booking_time;

        await currentBooking.save();

        res.status(200).json({
            message: "Booking rescheduled successfully",
            booking: currentBooking
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Cancel booking
const cancelBooking = async (req, res) => {
    try {
        const filter = {
            _id: req.params.id,
            booking_status: { $in: ["pending", "confirmed"] }
        };

        if (req.user.role !== "admin") {
            filter.user = req.user._id;
        }

        const booking = await Booking.findOneAndUpdate(
            filter,
            { booking_status: "cancelled" },
            { new: true }
        );

        if (!booking) {
            return res.status(404).json({
                message: "Cancellable booking not found"
            });
        }

        res.status(200).json({
            message: "Booking cancelled successfully",
            booking
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Admin updates booking status
const updateBookingStatus = async (req, res) => {
    try {
        const allowedStatuses = [
            "pending",
            "confirmed",
            "cancelled",
            "completed"
        ];

        const { booking_status } = req.body;

        if (!allowedStatuses.includes(booking_status)) {
            return res.status(400).json({
                message: "Invalid booking status"
            });
        }

        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { booking_status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json({
            message: "Booking status updated successfully",
            booking
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createBooking,
    getBookings,
    getBooking,
    updateBooking,
    cancelBooking,
    updateBookingStatus
};