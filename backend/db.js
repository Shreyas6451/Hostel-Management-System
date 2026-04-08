const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel_management_db', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        
        console.log('\n=================================');
        console.log('✅ MongoDB Connected Successfully');
        console.log(`📊 Database: hostel_management_db`);
        console.log(`🔗 Host: ${conn.connection.host}`);
        console.log('=================================\n');
        
    } catch (error) {
        console.error('\n❌ MongoDB Connection Failed:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;