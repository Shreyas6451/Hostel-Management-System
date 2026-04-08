const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },
    role: {
        type: String,
        enum: ['admin', 'student'],
        default: 'student'
    },
    rollNumber: {
        type: String,
        sparse: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    department: {
        type: String
    },
    year: {
        type: String
    },
    roomNumber: {
        type: String,
        uppercase: true,
        trim: true,
        default: 'Not Assigned'
    },
    profileImage: {
        type: String,
        default: 'https://via.placeholder.com/150'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);