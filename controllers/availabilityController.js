const Availability = require("../models/availabilityModel");
const Booking = require("../models/bookingModel");
const Service = require("../models/serviceModel");

const defaultDays = [
    { day: 0, is_open: false, start_time: "09:00", end_time: "17:00" },
    { day: 1, is_open: true, start_time: "09:00", end_time: "17:00" },
    { day: 2, is_open: true, start_time: "09:00", end_time: "17:00" },
    { day: 3, is_open: true, start_time: "09:00", end_time: "17:00" },
    { day: 4, is_open: true, start_time: "09:00", end_time: "17:00" },
    { day: 5, is_open: true, start_time: "09:00", end_time: "17:00" },
    { day: 6, is_open: false, start_time: "09:00", end_time: "17:00" }
];

const getSchedule = async () => {
    let schedule = await Availability.findOne({
        name: "main_schedule"
    });

    if (!schedule) {
        schedule = await Availability.create({
            name: "main_schedule",
            slot_interval: 30,
            days: defaultDays
        });
    }

    return schedule;
};

const toMinutes = (time) => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
};

// Get weekly schedule
const getWeeklySchedule = async (req, res) => {
    try {
        const schedule = await getSchedule();

        res.status(200).json({
            schedule
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Admin updates weekly schedule
const updateWeeklySchedule = async (req, res) => {
    try {
        const { days, slot_interval } = req.body;

        if (!Array.isArray(days) || days.length !== 7) {
            return res.status(400).json({
                message: "Provide all seven days of the week"
            });
        }

        if (
            !Number.isInteger(slot_interval) ||
            slot_interval < 15 ||
            slot_interval > 120
        ) {
            return res.status(400).json({
                message: "Slot interval must be between 15 and 120 minutes"
            });
        }

        const validTime = (time) =>
            typeof time === "string" &&
            /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

        const dayNumbers = days.map(item => item.day);

        if (
            new Set(dayNumbers).size !== 7 ||
            dayNumbers.some(day => !Number.isInteger(day) || day < 0 || day > 6)
        ) {
            return res.status(400).json({
                message: "Each weekday from 0 to 6 must appear exactly once"
            });
        }

        for (const item of days) {
            if (typeof item.is_open !== "boolean") {
                return res.status(400).json({
                    message: "Each day must have an is_open boolean value"
                });
            }

            if (
                !validTime(item.start_time) ||
                !validTime(item.end_time) ||
                toMinutes(item.end_time) <= toMinutes(item.start_time)
            ) {
                return res.status(400).json({
                    message: "Provide valid opening and closing times"
                });
            }
        }

        const schedule = await Availability.findOneAndUpdate(
            { name: "main_schedule" },
            {
                name: "main_schedule",
                days,
                slot_interval
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Weekly availability updated successfully",
            schedule
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get available slots for a date and service
const getAvailableSlots = async (req, res) => {
    try {
        const { date, service } = req.query;

        if (!date || !service) {
            return res.status(400).json({
                message: "Date and service ID are required"
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                message: "Date must use YYYY-MM-DD format"
            });
        }

        const bookingDate = new Date(`${date}T00:00:00.000Z`);

        if (
            Number.isNaN(bookingDate.getTime()) ||
            bookingDate.toISOString().slice(0, 10) !== date
        ) {
            return res.status(400).json({
                message: "Invalid booking date"
            });
        }

        const today = new Date().toISOString().slice(0, 10);

        if (date < today) {
            return res.status(400).json({
                message: "Date cannot be in the past"
            });
        }

        const selectedService = await Service.findOne({
            _id: service,
            is_active: true
        });

        if (!selectedService) {
            return res.status(404).json({
                message: "Service not found or inactive"
            });
        }

        const schedule = await getSchedule();

        const weekday = bookingDate.getUTCDay();

        const workingDay = schedule.days.find(
            item => item.day === weekday
        );

        if (!workingDay || !workingDay.is_open) {
            return res.status(200).json({
                date,
                service: selectedService.name,
                available_slots: []
            });
        }

        const bookings = await Booking.find({
            booking_date: bookingDate,
            booking_status: {
                $in: ["pending", "confirmed"]
            }
        });

        const opening = toMinutes(workingDay.start_time);
        const closing = toMinutes(workingDay.end_time);

        const duration = selectedService.duration;
        const interval = schedule.slot_interval;

        const availableSlots = [];

        for (
            let start = opening;
            start + duration <= closing;
            start += interval
        ) {
            const end = start + duration;

            const occupied = bookings.some(booking => {
                const existingStart = toMinutes(booking.booking_time);
                const existingEnd = existingStart + booking.duration;

                return start < existingEnd && end > existingStart;
            });

            if (!occupied) {
                const hours = String(Math.floor(start / 60)).padStart(2, "0");
                const minutes = String(start % 60).padStart(2, "0");

                availableSlots.push(`${hours}:${minutes}`);
            }
        }

        res.status(200).json({
            date,
            service: selectedService.name,
            duration,
            available_slots: availableSlots
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getWeeklySchedule,
    updateWeeklySchedule,
    getAvailableSlots
};