const Service = require("../models/serviceModel");
const Category = require("../models/categoryModel");

// Create service
const createService = async (req, res) => {
    try {
        const {
            category,
            name,
            description,
            duration,
            price
        } = req.body;

        const existingCategory = await Category.findById(category);

        if (!existingCategory || !existingCategory.is_active) {
            return res.status(404).json({
                message: "Category not found or inactive"
            });
        }

        const service = await Service.create({
            category,
            name,
            description,
            duration,
            price,
            currency: "USD"
        });

        res.status(201).json({
            message: "Service created successfully",
            service
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get all active services
const getServices = async (req, res) => {
    try {
        const filter = {
            is_active: true
        };

        if (req.query.category) {
            filter.category = req.query.category;
        }

        const services = await Service.find(filter)
            .populate("category", "name description");

        res.status(200).json({
            count: services.length,
            services
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get single service
const getService = async (req, res) => {
    try {
        const service = await Service.findOne({
            _id: req.params.id,
            is_active: true
        }).populate("category", "name description");

        if (!service) {
            return res.status(404).json({
                message: "Service not found"
            });
        }

        res.status(200).json({
            service
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update service
const updateService = async (req, res) => {
    try {
        const allowedFields = [
            "category",
            "name",
            "description",
            "duration",
            "price",
            "is_active"
        ];

        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (updates.category) {
            const category = await Category.findById(updates.category);

            if (!category || !category.is_active) {
                return res.status(404).json({
                    message: "Category not found or inactive"
                });
            }
        }

        const service = await Service.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        ).populate("category", "name description");

        if (!service) {
            return res.status(404).json({
                message: "Service not found"
            });
        }

        res.status(200).json({
            message: "Service updated successfully",
            service
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete service
const deleteService = async (req, res) => {
    try {
        const service = await Service.findByIdAndDelete(req.params.id);

        if (!service) {
            return res.status(404).json({
                message: "Service not found"
            });
        }

        res.status(200).json({
            message: "Service deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createService,
    getServices,
    getService,
    updateService,
    deleteService
};