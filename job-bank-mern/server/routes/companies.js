const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Company = require('../models/Company');

// @route   GET /companies
// @desc    Get all companies
// @access  Public
router.get('/', async (req, res) => {
    try {
        const companies = await Company.find().sort({ createdAt: -1 });
        res.json(companies);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /companies
// @desc    Add a company
// @access  Private
router.post('/', auth, async (req, res) => {
    const { name, description, website, logo } = req.body;
    try {
        const newCompany = new Company({
            name,
            description,
            website,
            logo
        });

        const company = await newCompany.save();
        res.json(company);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /companies/:id
// @desc    Delete company and its jobs
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);

        if (!company) {
            return res.status(404).json({ msg: 'Company not found' });
        }

        // Manual Cascade Delete (Safer/Clearer)
        const mongoose = require('mongoose');
        await mongoose.model('Job').deleteMany({ company: req.params.id });

        res.json({ msg: 'Company and associated jobs removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
