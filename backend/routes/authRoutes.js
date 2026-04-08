const express = require('express');
const router = express.Router();
const {
    registerStudent,
    loginUser,
    getProfile,
    changePassword,
    createAdmin,
    assignRoomToStudent,
    getUnassignedStudents
} = require('../controllers/authController');
const { authMiddleware, authorizeRoles } = require('../middleware/auth');

// Public routes
router.post('/register/student', registerStudent);
router.post('/login', loginUser);
router.post('/create-admin', createAdmin);

// Protected routes
router.get('/profile', authMiddleware, getProfile);
router.put('/change-password', authMiddleware, changePassword);

// Admin only routes
router.get('/unassigned-students', authMiddleware, authorizeRoles('admin'), getUnassignedStudents);
router.put('/assign-room/:studentId', authMiddleware, authorizeRoles('admin'), assignRoomToStudent);

module.exports = router;