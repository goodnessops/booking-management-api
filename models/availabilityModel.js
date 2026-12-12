const mongoose = require("mongoose");

const daySchema = new mongoose.Schema({
    day: {
        type: Number,
        required: true,
        min: 0,
        max: 6
    },
    is_open: {
        type: Boolean,
        default: true
    },
    start_time: {
        type: String,
        default: "09:00"
    },
    end_time: {
        type: String,
        default: "17:00"
    }
}, { _id: false });

const availabilitySchema = new mongoose.Schema({
    name: {
        type: String,
        default: "main_schedule",
        unique: true
    },
    slot_interval: {
        type: Number,
        default: 30,
        min: 15
    },
    days: {
        type: [daySchema],
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Availability", availabilitySchema);