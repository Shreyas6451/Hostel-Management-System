const express = require('express');
const router = express.Router();
const {
    addRoom,
    getAllRooms,
    getRoomAvailability,
    deleteRoom
} = require('../controllers/roomController');
const { authMiddleware, authorizeRoles } = require('../middleware/auth');

// Admin only routes
router.post('/add', authMiddleware, authorizeRoles('admin'), addRoom);
router.delete('/delete/:id', authMiddleware, authorizeRoles('admin'), deleteRoom);

// Routes accessible by both admin and students
router.get('/all', authMiddleware, authorizeRoles('admin', 'student'), getAllRooms);
router.get('/availability', authMiddleware, authorizeRoles('admin', 'student'), getRoomAvailability);

module.exports = router;