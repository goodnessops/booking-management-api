require("dotenv").config();

const mongoose = require("mongoose");

const Category = require("./models/categoryModel");
const Service = require("./models/serviceModel");

const services = [
    {
        category: "CONSULTATION",
        name: "Initial Consultation",
        description: "First-time consultation and professional assessment.",
        duration: 60,
        price: 50
    },
    {
        category: "CONSULTATION",
        name: "Follow-up Consultation",
        description: "Follow-up session for existing clients.",
        duration: 30,
        price: 30
    },
    {
        category: "THERAPY",
        name: "Individual Therapy",
        description: "One-on-one therapy session.",
        duration: 60,
        price: 70
    },
    {
        category: "THERAPY",
        name: "Physiotherapy Session",
        description: "Individual physiotherapy session.",
        duration: 45,
        price: 60
    },
    {
        category: "COACHING_TRAINING",
        name: "Career Coaching",
        description: "Professional career development and guidance.",
        duration: 60,
        price: 50
    },
    {
        category: "COACHING_TRAINING",
        name: "Personal Training",
        description: "Individual fitness training session.",
        duration: 60,
        price: 40
    },
    {
        category: "MEDICAL_CHECKUP",
        name: "General Checkup",
        description: "General health assessment appointment.",
        duration: 45,
        price: 65
    },
    {
        category: "MEDICAL_CHECKUP",
        name: "Dental Checkup",
        description: "Routine dental examination.",
        duration: 30,
        price: 50
    }
];

const seedServices = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        for (const item of services) {
            const category = await Category.findOne({
                name: item.category
            });

            if (!category) {
                throw new Error(`Category not found: ${item.category}`);
            }

            await Service.updateOne(
                {
                    name: item.name
                },
                {
                    $set: {
                        category: category._id,
                        name: item.name,
                        description: item.description,
                        duration: item.duration,
                        price: item.price,
                        currency: "USD",
                        is_active: true
                    }
                },
                {
                    upsert: true
                }
            );
        }

        console.log("Eight services seeded successfully");

    } catch (error) {
        console.error("Service seeding failed:", error.message);

    } finally {
        await mongoose.connection.close();
    }
};

seedServices();