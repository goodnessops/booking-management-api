const express = require("express");
const router = express.Router();

const {
    createInvoice,
    getInvoices,
    getInvoice,
    downloadInvoice
} = require("../controllers/invoiceController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Admin-only invoice creation
router.post("/", protect, adminOnly, createInvoice);

// Logged-in users can view their invoices
router.get("/", protect, getInvoices);

router.get("/:id", protect, getInvoice);

// Download invoice PDF
router.get("/:id/download", protect, downloadInvoice);

module.exports = router;