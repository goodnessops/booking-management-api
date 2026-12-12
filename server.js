require("dotenv").config();

const express = require("express");
const connectDB = require("./config/database");

const authRoutes = require("./routes/authRoute");
const bookingRoutes = require("./routes/bookingRoute");
const serviceRoutes = require("./routes/serviceRoute");
const invoiceRoutes = require("./routes/invoiceRoute");
const categoryRoutes = require("./routes/categoryRoute");
const availabilityRoutes = require("./routes/availabilityRoute");

const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Booking API is running");
});

app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/availability", availabilityRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();