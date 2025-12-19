const mongoose = require('mongoose');

const CompanySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    website: {
        type: String,
    },
    logo: {
        type: String,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Cascade delete jobs when a company is deleted
CompanySchema.pre('remove', async function (next) {
    try {
        await mongoose.model('Job').deleteMany({ company: this._id });
        next();
    } catch (err) {
        next(err);
    }
});

module.exports = mongoose.model('Company', CompanySchema);
