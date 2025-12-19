const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Job = require('../models/Job');

// @route   GET /jobs (Optional: All jobs, or by company)
// @desc    Get jobs
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { companyId } = req.query;
        let query = {};
        if (companyId) {
            query.company = companyId;
        }
        const jobs = await Job.find(query).sort({ createdAt: -1 });
        res.json(jobs);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /jobs
// @desc    Add a job
// @access  Private
router.post('/', auth, async (req, res) => {
    const { title, description, companyId, location } = req.body;
    try {
        const newJob = new Job({
            title,
            description,
            company: companyId,
            location
        });

        const job = await newJob.save();
        res.json(job);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /jobs/:id
// @desc    Update a job
// @access  Private
router.put('/:id', auth, async (req, res) => {
    const { title, description, location } = req.body;

    // Build contact object
    const jobFields = {};
    if (title) jobFields.title = title;
    if (description) jobFields.description = description;
    if (location) jobFields.location = location;

    try {
        let job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ msg: 'Job not found' });

        job = await Job.findByIdAndUpdate(req.params.id, { $set: jobFields }, { new: true });
        res.json(job);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /jobs/:id
// @desc    Delete job
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ msg: 'Job not found' });

        await Job.deleteOne({ _id: req.params.id });
        res.json({ msg: 'Job removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
