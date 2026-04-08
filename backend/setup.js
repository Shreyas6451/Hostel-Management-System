const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Room = require('./models/Room');
const Student = require('./models/Student');
require('dotenv').config();

const setupDatabase = async () => {
    console.log('\n=================================');
    console.log('🚀 HOSTEL MANAGEMENT SYSTEM SETUP');
    console.log('=================================\n');

    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel_management_db');
        console.log('✅ Connected to MongoDB');
        console.log('📊 Database: hostel_management_db\n');

        console.log('📦 Clearing existing data...');
        await User.deleteMany({});
        await Room.deleteMany({});
        await Student.deleteMany({});
        console.log('✅ Database cleared\n');

        console.log('👤 Creating Admin Account...');
        const adminSalt = await bcrypt.genSalt(10);
        const adminHash = await bcrypt.hash('admin123', adminSalt);
        
        const admin = new User({
            name: 'System Administrator',
            email: 'admin@hostel.com',
            password: adminHash,
            role: 'admin',
            isActive: true,
            createdAt: new Date()
        });
        
        await admin.save();
        console.log('✅ Admin created successfully');
        console.log('   📧 Email: admin@hostel.com');
        console.log('   🔑 Password: admin123\n');

        console.log('🏢 Creating Sample Rooms...');
        const sampleRooms = [
            { roomNumber: 'A101', totalCapacity: 4 },
            { roomNumber: 'A102', totalCapacity: 3 },
            { roomNumber: 'A103', totalCapacity: 2 },
            { roomNumber: 'B201', totalCapacity: 4 },
            { roomNumber: 'B202', totalCapacity: 3 },
            { roomNumber: 'C301', totalCapacity: 2 }
        ];

        for (const roomData of sampleRooms) {
            const room = new Room({
                roomNumber: roomData.roomNumber,
                totalCapacity: roomData.totalCapacity,
                currentOccupancy: 0,
                availableBeds: roomData.totalCapacity
            });
            await room.save();
        }
        console.log(`✅ ${sampleRooms.length} sample rooms created\n`);

        console.log('👨‍🎓 Creating Test Student...');
        const studentSalt = await bcrypt.genSalt(10);
        const studentHash = await bcrypt.hash('student123', studentSalt);
        
        const testStudent = new Student({
            name: 'John Doe',
            rollNumber: 'CS2024001',
            email: 'student@test.com',
            password: studentHash,
            department: 'CSE',
            year: '2',
            roomNumber: 'A101',
            phoneNumber: '9876543210',
            parentName: 'Jane Doe',
            parentPhone: '9876543211',
            address: '123 Main Street, City',
            joinDate: new Date()
        });
        
        await testStudent.save();
        
        const testUser = new User({
            name: 'John Doe',
            email: 'student@test.com',
            password: studentHash,
            role: 'student',
            rollNumber: 'CS2024001',
            department: 'CSE',
            year: '2',
            roomNumber: 'A101',
            isActive: true
        });
        
        await testUser.save();
        
        await Room.findOneAndUpdate(
            { roomNumber: 'A101' },
            { 
                currentOccupancy: 1,
                availableBeds: 3
            }
        );
        
        console.log('✅ Test student created successfully');
        console.log('   📧 Email: student@test.com');
        console.log('   🔑 Password: student123');
        console.log('   🆔 Roll: CS2024001');
        console.log('   🏢 Room: A101\n');

        console.log('=================================');
        console.log('🎉 SETUP COMPLETED SUCCESSFULLY!');
        console.log('=================================\n');
        console.log('📋 LOGIN CREDENTIALS:');
        console.log('---------------------------------');
        console.log('👤 ADMIN:');
        console.log('   📧 Email: admin@hostel.com');
        console.log('   🔑 Password: admin123');
        console.log('---------------------------------');
        console.log('👨‍🎓 STUDENT:');
        console.log('   📧 Email: student@test.com');
        console.log('   🔑 Password: student123');
        console.log('---------------------------------\n');

    } catch (error) {
        console.error('❌ Setup failed:', error);
    } finally {
        await mongoose.disconnect();
        console.log('👋 Disconnected from database\n');
    }
};

setupDatabase();