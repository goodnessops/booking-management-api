const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        enum: [
            "CONSULTATION",
            "THERAPY",
            "COACHING_TRAINING",
            "MEDICAL_CHECKUP"
        ]
    },
    description: {
        type: String,
        required: true
    },
    is_active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Category", categorySchema);