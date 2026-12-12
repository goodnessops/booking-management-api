const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema({
    invoice_number: {
        type: String,
        required: true,
        unique: true
    },
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
        required: true
    },
    booking_reference: {
        type: String,
        required: true
    },
    customer_name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    service_name: {
        type: String,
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
    duration: {
        type: Number,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: "USD"
    },
    payment_status: {
        type: String,
        default: "pending",
        enum: ["pending", "paid", "failed"]
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Invoice", invoiceSchema);