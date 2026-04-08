const Student = require('../models/Student');
const Room = require('../models/Room');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// @desc    Add a new student
// @route   POST /api/students/add
// @access  Private/Admin
const addStudent = async (req, res) => {
    try {
        const { 
            name, 
            rollNumber, 
            email, 
            password, 
            department, 
            year, 
            roomNumber,
            phoneNumber,
            parentName,
            parentPhone,
            address 
        } = req.body;
        
        if (!name || !rollNumber || !email || !password || !department || !year || !roomNumber) {
            return res.status(400).json({ 
                success: false,
                message: 'All required fields must be filled' 
            });
        }
        
        const room = await Room.findOne({ roomNumber: roomNumber.toUpperCase() });
        if (!room) {
            return res.status(400).json({ 
                success: false,
                message: 'Room does not exist' 
            });
        }
        
        if (room.availableBeds <= 0) {
            return res.status(400).json({ 
                success: false,
                message: 'Room is full' 
            });
        }
        
        const existingStudent = await Student.findOne({ 
            $or: [{ rollNumber: rollNumber.toUpperCase() }, { email: email.toLowerCase() }] 
        });
        
        if (existingStudent) {
            return res.status(400).json({ 
                success: false,
                message: 'Student with this roll number or email already exists' 
            });
        }
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const student = new Student({
            name,
            rollNumber: rollNumber.toUpperCase(),
            email: email.toLowerCase(),
            password: hashedPassword,
            department,
            year,
            roomNumber: roomNumber.toUpperCase(),
            phoneNumber,
            parentName,
            parentPhone,
            address,
            joinDate: new Date()
        });
        
        await student.save();
        
        const user = new User({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: 'student',
            rollNumber: rollNumber.toUpperCase(),
            department,
            year,
            roomNumber: roomNumber.toUpperCase()
        });
        
        await user.save();
        
        room.currentOccupancy += 1;
        room.availableBeds = room.totalCapacity - room.currentOccupancy;
        await room.save();
        
        res.status(201).json({
            success: true,
            message: 'Student added successfully',
            student
        });
        
    } catch (error) {
        console.error('❌ Error adding student:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to add student' 
        });
    }
};

// @desc    Get all students
// @route   GET /api/students/all
// @access  Private/Admin & Student
const getAllStudents = async (req, res) => {
    try {
        const students = await Student.find().sort({ joinDate: -1 }).select('-password');
        res.status(200).json({
            success: true,
            count: students.length,
            students
        });
    } catch (error) {
        console.error('❌ Error fetching students:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch students' 
        });
    }
};

// @desc    Update student
// @route   PUT /api/students/update/:id
// @access  Private/Admin
const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { roomNumber, ...updateData } = req.body;
        
        const student = await Student.findById(id);
        if (!student) {
            return res.status(404).json({ 
                success: false,
                message: 'Student not found' 
            });
        }
        
        if (roomNumber && roomNumber.toUpperCase() !== student.roomNumber) {
            const oldRoom = await Room.findOne({ roomNumber: student.roomNumber });
            if (oldRoom && oldRoom.roomNumber !== 'Not Assigned') {
                oldRoom.currentOccupancy = Math.max(0, oldRoom.currentOccupancy - 1);
                oldRoom.availableBeds = oldRoom.totalCapacity - oldRoom.currentOccupancy;
                await oldRoom.save();
            }
            
            const newRoom = await Room.findOne({ roomNumber: roomNumber.toUpperCase() });
            if (newRoom) {
                if (newRoom.availableBeds <= 0) {
                    return res.status(400).json({ 
                        success: false,
                        message: 'New room is full' 
                    });
                }
                newRoom.currentOccupancy += 1;
                newRoom.availableBeds = newRoom.totalCapacity - newRoom.currentOccupancy;
                await newRoom.save();
            }
            
            student.roomNumber = roomNumber.toUpperCase();
        }
        
        Object.keys(updateData).forEach(key => {
            if (updateData[key] !== undefined && updateData[key] !== '') {
                student[key] = updateData[key];
            }
        });
        
        await student.save();
        
        const user = await User.findOne({ rollNumber: student.rollNumber });
        if (user) {
            user.name = student.name;
            user.department = student.department;
            user.year = student.year;
            user.roomNumber = student.roomNumber;
            await user.save();
        }
        
        res.status(200).json({
            success: true,
            message: 'Student updated successfully',
            student
        });
        
    } catch (error) {
        console.error('❌ Error updating student:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to update student' 
        });
    }
};

// @desc    Delete student
// @route   DELETE /api/students/delete/:id
// @access  Private/Admin
const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;
        
        const student = await Student.findById(id);
        if (!student) {
            return res.status(404).json({ 
                success: false,
                message: 'Student not found' 
            });
        }
        
        if (student.roomNumber && student.roomNumber !== 'Not Assigned') {
            const room = await Room.findOne({ roomNumber: student.roomNumber });
            if (room) {
                room.currentOccupancy = Math.max(0, room.currentOccupancy - 1);
                room.availableBeds = room.totalCapacity - room.currentOccupancy;
                await room.save();
            }
        }
        
        await User.findOneAndDelete({ rollNumber: student.rollNumber });
        await Student.findByIdAndDelete(id);
        
        res.status(200).json({ 
            success: true,
            message: 'Student deleted successfully',
            studentName: student.name 
        });
        
    } catch (error) {
        console.error('❌ Error deleting student:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to delete student' 
        });
    }
};

module.exports = {
    addStudent,
    getAllStudents,
    updateStudent,
    deleteStudent
};