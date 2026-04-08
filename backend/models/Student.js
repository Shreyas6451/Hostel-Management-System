const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Student name is required'],
        trim: true
    },
    rollNumber: {
        type: String,
        required: [true, 'Roll number is required'],
        unique: true,
        uppercase: true,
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
        required: [true, 'Password is required']
    },
    department: {
        type: String,
        required: [true, 'Department is required'],
        enum: ['CSE', 'ECE', 'ME', 'CE', 'EE', 'IT', 'Other']
    },
    year: {
        type: String,
        required: [true, 'Year is required'],
        enum: ['1', '2', '3', '4']
    },
    roomNumber: {
        type: String,
        uppercase: true,
        trim: true,
        default: 'Not Assigned'
    },
    phoneNumber: {
        type: String,
        default: ''
    },
    parentName: {
        type: String,
        default: ''
    },
    parentPhone: {
        type: String,
        default: ''
    },
    address: {
        type: String,
        default: ''
    },
    profileImage: {
        type: String,
        default: 'https://via.placeholder.com/150'
    },
    joinDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Student', studentSchema);