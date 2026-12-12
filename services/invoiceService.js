const PDFDocument = require("pdfkit");

const generateInvoicePDF = (invoice, res) => {
    const doc = new PDFDocument();

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
        "Content-Disposition",
        `attachment; filename=${invoice.invoice_number}.pdf`
    );

    doc.pipe(res);

    doc.fontSize(22)
        .text("BOOKING INVOICE", { align: "center" });

    doc.moveDown();

    doc.fontSize(12);

    doc.text(`Invoice Number: ${invoice.invoice_number}`);
    doc.text(`Booking Reference: ${invoice.booking_reference}`);

    doc.moveDown();

    doc.text(`Customer Name: ${invoice.customer_name}`);
    doc.text(`Email: ${invoice.email}`);

    doc.moveDown();

    doc.text(`Service: ${invoice.service_name}`);
    doc.text(`Booking Date: ${invoice.booking_date.toDateString()}`);
    doc.text(`Booking Time: ${invoice.booking_time}`);
    doc.text(`Duration: ${invoice.duration} minutes`);

    doc.moveDown();

    doc.text(`Amount: ${invoice.currency} ${invoice.amount}`);
    doc.text(`Payment Status: ${invoice.payment_status}`);

    doc.moveDown();

    doc.text("Thank you for booking with us.");

    doc.end();
};

module.exports = {
    generateInvoicePDF
};