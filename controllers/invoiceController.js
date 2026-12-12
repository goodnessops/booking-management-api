const mongoose = require("mongoose");

const Invoice = require("../models/invoiceModel");
const Booking = require("../models/bookingModel");

const {
    generateInvoiceNumber
} = require("../utils/generateReferenceUtil");

const {
    generateInvoicePDF
} = require("../services/invoiceService");

// Create invoice
const createInvoice = async (req, res) => {
    try {
        const { bookingId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findById(bookingId);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        const existingInvoice = await Invoice.findOne({
            booking: booking._id
        });

        if (existingInvoice) {
            return res.status(400).json({
                message: "Invoice already exists for this booking"
            });
        }

        const invoice = await Invoice.create({
            invoice_number: generateInvoiceNumber(),
            booking: booking._id,
            booking_reference: booking.booking_reference,
            customer_name: booking.customer_name,
            email: booking.email,
            service_name: booking.service_name,
            booking_date: booking.booking_date,
            booking_time: booking.booking_time,
            duration: booking.duration,
            amount: booking.amount,
            currency: booking.currency,
            payment_status: booking.payment_status
        });

        res.status(201).json({
            message: "Invoice created successfully",
            invoice
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get all invoices
const getInvoices = async (req, res) => {
    try {
        let invoices;

        if (req.user.role === "admin") {
            invoices = await Invoice.find().populate("booking");
        } else {
            const bookings = await Booking.find({
                user: req.user._id
            }).select("_id");

            const bookingIds = bookings.map(item => item._id);

            invoices = await Invoice.find({
                booking: { $in: bookingIds }
            }).populate("booking");
        }

        res.status(200).json({
            count: invoices.length,
            invoices
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get single invoice
const getInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id)
            .populate("booking");

        if (!invoice) {
            return res.status(404).json({
                message: "Invoice not found"
            });
        }

        if (
            req.user.role !== "admin" &&
            invoice.booking.user.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        res.status(200).json({
            invoice
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Download invoice PDF
const downloadInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id)
            .populate("booking");

        if (!invoice) {
            return res.status(404).json({
                message: "Invoice not found"
            });
        }

        if (
            req.user.role !== "admin" &&
            invoice.booking.user.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        generateInvoicePDF(invoice, res);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createInvoice,
    getInvoices,
    getInvoice,
    downloadInvoice
};