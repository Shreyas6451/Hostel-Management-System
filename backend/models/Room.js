const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    roomNumber: {
        type: String,
        required: [true, 'Room number is required'],
        unique: true,
        uppercase: true,
        trim: true
    },
    totalCapacity: {
        type: Number,
        required: [true, 'Total capacity is required'],
        min: [1, 'Capacity must be at least 1'],
        max: [6, 'Capacity cannot exceed 6']
    },
    currentOccupancy: {
        type: Number,
        default: 0,
        min: 0
    },
    availableBeds: {
        type: Number,
        default: function() {
            return this.totalCapacity;
        }
    },
    roomType: {
        type: String,
        enum: ['Single', 'Double', 'Triple', 'Quad', 'Dormitory'],
        default: 'Double'
    },
    floor: {
        type: String,
        default: 'Ground'
    },
    block: {
        type: String,
        default: 'A'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Pre-save middleware to calculate available beds
roomSchema.pre('save', function(next) {
    this.availableBeds = this.totalCapacity - this.currentOccupancy;
    if (this.availableBeds < 0) this.availableBeds = 0;
    
    // Set room type based on capacity
    if (this.totalCapacity === 1) this.roomType = 'Single';
    else if (this.totalCapacity === 2) this.roomType = 'Double';
    else if (this.totalCapacity === 3) this.roomType = 'Triple';
    else if (this.totalCapacity === 4) this.roomType = 'Quad';
    else this.roomType = 'Dormitory';
    
    // Extract block from room number
    if (this.roomNumber) {
        this.block = this.roomNumber.charAt(0);
    }
    
    next();
});

module.exports = mongoose.model('Room', roomSchema);