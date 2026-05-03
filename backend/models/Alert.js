const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    issuerId: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    },
    active: {
        type: Boolean,
        default: true
    },
    medicalInfoSnapshot: {
        allergies: [String],
        medications: [String],
        conditions: [String]
    }
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
