require("dotenv").config();

const mongoose = require("mongoose");
const Category = require("./models/categoryModel");

const categories = [
    {
        name: "CONSULTATION",
        description: "Discovery calls, initial assessments, professional advice and strategy sessions."
    },
    {
        name: "THERAPY",
        description: "Counseling, physiotherapy, rehabilitation and therapy sessions."
    },
    {
        name: "COACHING_TRAINING",
        description: "Personal training, career coaching, tutoring and professional development."
    },
    {
        name: "MEDICAL_CHECKUP",
        description: "General medical visits, dental checkups and follow-up examinations."
    }
];

const seedCategories = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        for (const category of categories) {
            await Category.updateOne(
                { name: category.name },
                { $set: category },
                { upsert: true }
            );
        }

        console.log("Four booking categories seeded successfully");

    } catch (error) {
        console.error("Category seeding failed:", error.message);

    } finally {
        await mongoose.connection.close();
    }
};

seedCategories();
