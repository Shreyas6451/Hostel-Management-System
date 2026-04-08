const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel_management_db');
        console.log('✅ Connected to MongoDB');

        await User.deleteMany({ role: 'admin' });
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        const admin = new User({
            name: 'System Administrator',
            email: 'admin@hostel.com',
            password: hashedPassword,
            role: 'admin',
            isActive: true
        });

        await admin.save();

        console.log('\n✅ ADMIN CREATED SUCCESSFULLY!');
        console.log('=================================');
        console.log('📧 Email: admin@hostel.com');
        console.log('🔑 Password: admin123');
        console.log('=================================\n');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();