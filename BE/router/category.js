const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth');
const Category = require('../models/Category');

// @route GET api/categories
// @desc Get categories
// @access Private
router.get('/', verifyToken, async (req, res) => {
    try {
        const categories = await Category.find({ user: req.userId });
        res.json({ success: true, categories });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// @route POST api/categories
// @desc Create category
// @access Private
router.post('/', verifyToken, async (req, res) => {
    const { name, description } = req.body;

    // Simple validation
    if (!name) {
        return res.status(400).json({ success: false, message: 'Name is required' });
    }

    try {
        const newCategory = new Category({
            name,
            description,
            user: req.userId
        });

        await newCategory.save();

        res.json({ success: true, message: 'Category created successfully', category: newCategory });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// @route PUT api/categories/:id
// @desc Update category
// @access Private
router.put('/:id', verifyToken, async (req, res) => {
    const { name, description } = req.body;

    // Simple validation
    if (!name) {
        return res.status(400).json({ success: false, message: 'Name is required' });
    }

    try {
        let updatedCategory = {
            name,
            description: description || ''
        };

        const categoryUpdateCondition = { _id: req.params.id, user: req.userId };

        updatedCategory = await Category.findOneAndUpdate(
            categoryUpdateCondition,
            updatedCategory,
            { new: true }
        );

        // User not authorised to update category or category not found
        if (!updatedCategory) {
            return res.status(401).json({
                success: false,
                message: 'Category not found or user not authorised'
            });
        }

        res.json({
            success: true,
            message: 'Excellent progress!',
            category: updatedCategory
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// @route DELETE api/categories/:id
// @desc Delete category
// @access Private
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const categoryDeleteCondition = { _id: req.params.id, user: req.userId };
        const deletedCategory = await Category.findOneAndDelete(categoryDeleteCondition);

        // User not authorised or category not found
        if (!deletedCategory) {
            return res.status(401).json({
                success: false,
                message: 'Category not found or user not authorised'
            });
        }

        res.json({ success: true, category: deletedCategory });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

module.exports = router;
