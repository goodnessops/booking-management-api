require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/userModel");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        const existingAdmin = await User.findOne({
            role: "admin"
        });

        if (existingAdmin) {
            console.log("An admin account already exists");
            return;
        }

        const adminPassword = "AdminPass123!";

        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        const admin = await User.create({
            name: "System Administrator",
            email: "admin@bookingapi.com",
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin account created successfully");
        console.log("Email:", admin.email);
        console.log("Password:", adminPassword);

    } catch (error) {
        console.error("Admin creation failed:", error.message);

    } finally {
        await mongoose.connection.close();
    }
};

createAdmin();