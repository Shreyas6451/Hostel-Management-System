const User = require('../models/User');
const Student = require('../models/Student');
const Room = require('../models/Room');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// @desc    Register a new student
// @route   POST /api/auth/register/student
// @access  Public
const registerStudent = async (req, res) => {
    try {
        const { 
            name, 
            email, 
            password, 
            rollNumber, 
            department, 
            year,
            phoneNumber,
            parentName,
            parentPhone,
            address 
        } = req.body;

        console.log('📝 Backend - Registration attempt:', { email, rollNumber });

        if (!name || !email || !password || !rollNumber || !department || !year) {
            return res.status(400).json({ 
                success: false,
                message: 'All required fields must be filled' 
            });
        }

        const existingUser = await User.findOne({ 
            $or: [{ email }, { rollNumber: rollNumber.toUpperCase() }] 
        });
        
        if (existingUser) {
            return res.status(400).json({ 
                success: false,
                message: 'User with this email or roll number already exists' 
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = new User({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: 'student',
            rollNumber: rollNumber.toUpperCase(),
            department,
            year,
            roomNumber: 'Not Assigned',
            isActive: true
        });

        await user.save();

        const student = new Student({
            name,
            rollNumber: rollNumber.toUpperCase(),
            email: email.toLowerCase(),
            password: hashedPassword,
            department,
            year,
            roomNumber: 'Not Assigned',
            phoneNumber: phoneNumber || '',
            parentName: parentName || '',
            parentPhone: parentPhone || '',
            address: address || '',
            joinDate: new Date()
        });

        await student.save();

        const token = jwt.sign(
            { 
                id: user._id, 
                email: user.email, 
                role: user.role,
                name: user.name 
            },
            process.env.JWT_SECRET || 'hostel_management_system_secret_key_2024',
            { expiresIn: '7d' }
        );

        console.log('✅ Backend - Registration successful:', email);

        res.status(201).json({
            success: true,
            message: 'Student registered successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                rollNumber: user.rollNumber,
                roomNumber: 'Not Assigned'
            }
        });

    } catch (error) {
        console.error('❌ Backend - Registration error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Registration failed. Please try again.' 
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log('🔐 Backend - Login attempt:', { email });

        if (!email || !password) {
            return res.status(400).json({ 
                success: false,
                message: 'Email and password are required' 
            });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        
        if (!user) {
            console.log('❌ Backend - User not found:', email);
            return res.status(401).json({ 
                success: false,
                message: 'Invalid email or password' 
            });
        }

        if (!user.isActive) {
            return res.status(403).json({ 
                success: false,
                message: 'Account is deactivated. Please contact admin.' 
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            console.log('❌ Backend - Invalid password for:', email);
            return res.status(401).json({ 
                success: false,
                message: 'Invalid email or password' 
            });
        }

        user.lastLogin = new Date();
        await user.save();

        const token = jwt.sign(
            { 
                id: user._id, 
                email: user.email, 
                role: user.role,
                name: user.name 
            },
            process.env.JWT_SECRET || 'hostel_management_system_secret_key_2024',
            { expiresIn: '7d' }
        );

        console.log('✅ Backend - Login successful for:', email, 'Role:', user.role);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                rollNumber: user.rollNumber,
                roomNumber: user.roomNumber || 'Not Assigned',
                profileImage: user.profileImage
            }
        });

    } catch (error) {
        console.error('❌ Backend - Login error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Server error. Please try again.' 
        });
    }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        
        if (!user) {
            return res.status(404).json({ 
                success: false,
                message: 'User not found' 
            });
        }

        let profileData = { user };

        if (user.role === 'student') {
            const student = await Student.findOne({ rollNumber: user.rollNumber }).select('-password');
            if (student) {
                profileData.student = student;
            }
        }

        res.status(200).json({
            success: true,
            ...profileData
        });

    } catch (error) {
        console.error('❌ Profile fetch error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch profile' 
        });
    }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({ 
                success: false,
                message: 'User not found' 
            });
        }

        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
        
        if (!isPasswordValid) {
            return res.status(400).json({ 
                success: false,
                message: 'Current password is incorrect' 
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        
        user.password = hashedPassword;
        await user.save();

        res.status(200).json({ 
            success: true,
            message: 'Password changed successfully' 
        });

    } catch (error) {
        console.error('❌ Password change error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to change password' 
        });
    }
};

// @desc    Create admin (setup only)
// @route   POST /api/auth/create-admin
// @access  Public (with secret key)
const createAdmin = async (req, res) => {
    try {
        const { name, email, password, secretKey } = req.body;

        if (secretKey !== process.env.ADMIN_SECRET_KEY && secretKey !== 'admin_create_secret_key_2024') {
            return res.status(403).json({ 
                success: false,
                message: 'Invalid secret key' 
            });
        }

        const existingAdmin = await User.findOne({ 
            email: email.toLowerCase(), 
            role: 'admin' 
        });
        
        if (existingAdmin) {
            return res.status(400).json({ 
                success: false,
                message: 'Admin already exists' 
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const admin = new User({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: 'admin',
            isActive: true
        });

        await admin.save();

        res.status(201).json({
            success: true,
            message: 'Admin created successfully',
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error('❌ Admin creation error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to create admin' 
        });
    }
};

// @desc    Get unassigned students (Admin only)
// @route   GET /api/auth/unassigned-students
// @access  Private/Admin
const getUnassignedStudents = async (req, res) => {
    try {
        const students = await Student.find({ 
            roomNumber: 'Not Assigned' 
        }).select('-password').sort({ joinDate: -1 });

        res.status(200).json({
            success: true,
            count: students.length,
            students
        });
    } catch (error) {
        console.error('❌ Error fetching unassigned students:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch unassigned students'
        });
    }
};

// @desc    Assign room to student (Admin only)
// @route   PUT /api/auth/assign-room/:studentId
// @access  Private/Admin
const assignRoomToStudent = async (req, res) => {
    try {
        const { studentId } = req.params;
        const { roomNumber } = req.body;

        console.log('📝 Assigning room:', { studentId, roomNumber });

        if (!roomNumber) {
            return res.status(400).json({
                success: false,
                message: 'Room number is required'
            });
        }

        // Find student
        const student = await Student.findById(studentId);
        if (!student) {
            console.log('❌ Student not found:', studentId);
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        console.log('✅ Student found:', student.name, student.rollNumber);

        // Check if room exists
        const room = await Room.findOne({ roomNumber: roomNumber.toUpperCase() });
        
        if (!room) {
            console.log('❌ Room not found:', roomNumber);
            return res.status(400).json({
                success: false,
                message: 'Room does not exist'
            });
        }

        console.log('✅ Room found:', room.roomNumber, 'Current occupancy:', room.currentOccupancy);

        // Calculate available beds
        const availableBeds = room.totalCapacity - room.currentOccupancy;
        if (availableBeds <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Room is full'
            });
        }

        // If student already had a room, decrease that room's occupancy
        if (student.roomNumber && student.roomNumber !== 'Not Assigned') {
            const oldRoom = await Room.findOne({ roomNumber: student.roomNumber });
            if (oldRoom) {
                oldRoom.currentOccupancy = Math.max(0, oldRoom.currentOccupancy - 1);
                oldRoom.availableBeds = oldRoom.totalCapacity - oldRoom.currentOccupancy;
                await oldRoom.save();
                console.log('✅ Updated old room:', oldRoom.roomNumber);
            }
        }

        // Update student's room
        student.roomNumber = roomNumber.toUpperCase();
        await student.save();
        console.log('✅ Student room updated');

        // Update user's room
        const user = await User.findOne({ rollNumber: student.rollNumber });
        if (user) {
            user.roomNumber = roomNumber.toUpperCase();
            await user.save();
            console.log('✅ User room updated');
        }

        // Update new room occupancy
        room.currentOccupancy += 1;
        room.availableBeds = room.totalCapacity - room.currentOccupancy;
        await room.save();
        console.log('✅ New room occupancy updated');

        res.status(200).json({
            success: true,
            message: `Room ${roomNumber} assigned to ${student.name} successfully`,
            student: {
                id: student._id,
                name: student.name,
                rollNumber: student.rollNumber,
                roomNumber: student.roomNumber
            }
        });

    } catch (error) {
        console.error('❌ Room assignment error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to assign room: ' + error.message
        });
    }
};

module.exports = {
    registerStudent,
    loginUser,
    getProfile,
    changePassword,
    createAdmin,
    getUnassignedStudents,
    assignRoomToStudent
};