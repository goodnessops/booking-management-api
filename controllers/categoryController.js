const Category = require("../models/categoryModel");

// Get all active categories
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find({
            is_active: true
        });

        res.status(200).json({
            count: categories.length,
            categories
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get single category
const getCategory = async (req, res) => {
    try {
        const category = await Category.findOne({
            _id: req.params.id,
            is_active: true
        });

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.status(200).json({
            category
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getCategories,
    getCategory
};