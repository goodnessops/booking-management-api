const crypto = require("crypto");

const generateBookingReference = () => {
    return `BOOK-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
};

const generateInvoiceNumber = () => {
    return `INV-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
};

module.exports = {
    generateBookingReference,
    generateInvoiceNumber
};