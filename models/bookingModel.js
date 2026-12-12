const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true
    },
    booking_reference: {
        type: String,
        required: true,
        unique: true
    },
    service_name: {
        type: String,
        required: true
    },
    customer_name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true
    },
    duration: {
        type: Number,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    booking_date: {
        type: Date,
        required: true
    },
    booking_time: {
        type: String,
        required: true
    },
    booking_status: {
        type: String,
        default: "pending",
        enum: ["pending", "confirmed", "cancelled", "completed"]
    },
    payment_status: {
        type: String,
        default: "pending",
        enum: ["pending", "paid", "failed"]
    },
    email_sent: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Booking", bookingSchema);