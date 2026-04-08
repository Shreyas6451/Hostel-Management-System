const express = require('express');
const router = express.Router();
const {
    addStudent,
    getAllStudents,
    updateStudent,
    deleteStudent
} = require('../controllers/studentController');
const { authMiddleware, authorizeRoles } = require('../middleware/auth');

// Admin only routes
router.post('/add', authMiddleware, authorizeRoles('admin'), addStudent);
router.put('/update/:id', authMiddleware, authorizeRoles('admin'), updateStudent);
router.delete('/delete/:id', authMiddleware, authorizeRoles('admin'), deleteStudent);

// Routes accessible by both admin and students
router.get('/all', authMiddleware, authorizeRoles('admin', 'student'), getAllStudents);

module.exports = router;