const { Resend } = require("resend");

const sendBookingEmail = async (booking) => {
    try {
        const resend = new Resend(process.env.RESEND_API_KEY);

        const response = await resend.emails.send({
            from: process.env.EMAIL_FROM,
            to: booking.email,
            subject: "Booking Confirmation",
            html: `
                <h2>Booking Received</h2>
                <p>Hello ${booking.customer_name},</p>
                <p>Your booking has been received successfully.</p>
                <p><strong>Booking Reference:</strong> ${booking.booking_reference}</p>
                <p><strong>Session:</strong> ${booking.session_type}</p>
                <p><strong>Date:</strong> ${booking.booking_date}</p>
                <p><strong>Time:</strong> ${booking.booking_time}</p>
                <p>Thank you for booking with us.</p>
            `
        });

        if (response.error) {
            throw new Error(response.error.message);
        }

        return response;

    } catch (error) {
        throw new Error(`Email sending failed: ${error.message}`);
    }
};

module.exports = {
    sendBookingEmail
};