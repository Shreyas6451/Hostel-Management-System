const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/hostel_management_db', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', async function() {
    console.log('✅ Connected to MongoDB');
    console.log('📊 Database: hostel_management_db');
    
    try {
        // Clear existing data
        await db.collection('users').deleteMany({});
        await db.collection('students').deleteMany({});
        await db.collection('rooms').deleteMany({});
        console.log('✅ Existing data cleared');

        // Create collections with validation
        await createCollections();
        
        // Insert sample data
        await insertSampleData();
        
        console.log('\n🎉 Database setup complete!');
        console.log('=================================');
        console.log('📧 Admin Login: admin@hostel.com');
        console.log('🔑 Admin Password: admin123');
        console.log('📧 Student Login: student@test.com');
        console.log('🔑 Student Password: student123');
        console.log('=================================');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        mongoose.disconnect();
    }
});

async function createCollections() {
    // Create users collection with validation
    await db.createCollection('users', {
        validator: {
            $jsonSchema: {
                bsonType: 'object',
                required: ['name', 'email', 'password', 'role'],
                properties: {
                    name: {
                        bsonType: 'string',
                        description: 'must be a string and is required'
                    },
                    email: {
                        bsonType: 'string',
                        pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
                        description: 'must be a valid email and is required'
                    },
                    password: {
                        bsonType: 'string',
                        minLength: 6,
                        description: 'must be at least 6 characters'
                    },
                    role: {
                        enum: ['admin', 'student'],
                        description: 'must be either admin or student'
                    },
                    rollNumber: {
                        bsonType: 'string',
                        description: 'student roll number'
                    },
                    department: {
                        bsonType: 'string',
                        description: 'student department'
                    },
                    year: {
                        bsonType: 'string',
                        description: 'student year'
                    },
                    roomNumber: {
                        bsonType: 'string',
                        description: 'assigned room number'
                    },
                    isActive: {
                        bsonType: 'bool',
                        description: 'account active status'
                    },
                    createdAt: {
                        bsonType: 'date',
                        description: 'account creation date'
                    },
                    lastLogin: {
                        bsonType: 'date',
                        description: 'last login timestamp'
                    }
                }
            }
        }
    });
    console.log('✅ Users collection created with validation');

    // Create students collection with validation
    await db.createCollection('students', {
        validator: {
            $jsonSchema: {
                bsonType: 'object',
                required: ['name', 'rollNumber', 'email', 'password', 'department', 'year'],
                properties: {
                    name: {
                        bsonType: 'string',
                        description: 'must be a string and is required'
                    },
                    rollNumber: {
                        bsonType: 'string',
                        description: 'must be a string and is required'
                    },
                    email: {
                        bsonType: 'string',
                        pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
                        description: 'must be a valid email'
                    },
                    password: {
                        bsonType: 'string',
                        minLength: 6,
                        description: 'must be at least 6 characters'
                    },
                    department: {
                        enum: ['CSE', 'ECE', 'ME', 'CE', 'EE', 'IT', 'Other'],
                        description: 'must be a valid department'
                    },
                    year: {
                        enum: ['1', '2', '3', '4'],
                        description: 'must be 1, 2, 3, or 4'
                    },
                    roomNumber: {
                        bsonType: 'string',
                        description: 'assigned room number'
                    },
                    phoneNumber: {
                        bsonType: 'string',
                        description: 'contact number'
                    },
                    parentName: {
                        bsonType: 'string',
                        description: 'parent/guardian name'
                    },
                    parentPhone: {
                        bsonType: 'string',
                        description: 'parent contact'
                    },
                    address: {
                        bsonType: 'string',
                        description: 'permanent address'
                    },
                    joinDate: {
                        bsonType: 'date',
                        description: 'date of joining'
                    }
                }
            }
        }
    });
    console.log('✅ Students collection created with validation');

    // Create rooms collection with validation
    await db.createCollection('rooms', {
        validator: {
            $jsonSchema: {
                bsonType: 'object',
                required: ['roomNumber', 'totalCapacity'],
                properties: {
                    roomNumber: {
                        bsonType: 'string',
                        description: 'must be a string and is required'
                    },
                    totalCapacity: {
                        bsonType: 'int',
                        minimum: 1,
                        maximum: 6,
                        description: 'must be between 1 and 6'
                    },
                    currentOccupancy: {
                        bsonType: 'int',
                        minimum: 0,
                        description: 'current number of students'
                    },
                    availableBeds: {
                        bsonType: 'int',
                        minimum: 0,
                        description: 'number of available beds'
                    },
                    roomType: {
                        enum: ['Single', 'Double', 'Triple', 'Quad', 'Dormitory'],
                        description: 'type of room'
                    },
                    floor: {
                        bsonType: 'string',
                        description: 'floor number'
                    },
                    block: {
                        bsonType: 'string',
                        description: 'block name'
                    },
                    isActive: {
                        bsonType: 'bool',
                        description: 'room active status'
                    }
                }
            }
        }
    });
    console.log('✅ Rooms collection created with validation');

    // Create indexes
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('users').createIndex({ rollNumber: 1 }, { sparse: true });
    await db.collection('students').createIndex({ email: 1 }, { unique: true });
    await db.collection('students').createIndex({ rollNumber: 1 }, { unique: true });
    await db.collection('rooms').createIndex({ roomNumber: 1 }, { unique: true });
    
    console.log('✅ Indexes created');
}

async function insertSampleData() {
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const studentPassword = await bcrypt.hash('student123', salt);

    // Insert admin user
    await db.collection('users').insertOne({
        name: 'System Administrator',
        email: 'admin@hostel.com',
        password: adminPassword,
        role: 'admin',
        isActive: true,
        createdAt: new Date(),
        lastLogin: null
    });
    console.log('✅ Admin user inserted');

    // Insert sample rooms
    const rooms = [
        { roomNumber: 'A101', totalCapacity: 4, currentOccupancy: 1, availableBeds: 3, roomType: 'Quad', floor: '1st', block: 'A', isActive: true },
        { roomNumber: 'A102', totalCapacity: 3, currentOccupancy: 0, availableBeds: 3, roomType: 'Triple', floor: '1st', block: 'A', isActive: true },
        { roomNumber: 'A103', totalCapacity: 2, currentOccupancy: 0, availableBeds: 2, roomType: 'Double', floor: '1st', block: 'A', isActive: true },
        { roomNumber: 'B201', totalCapacity: 4, currentOccupancy: 0, availableBeds: 4, roomType: 'Quad', floor: '2nd', block: 'B', isActive: true },
        { roomNumber: 'B202', totalCapacity: 3, currentOccupancy: 0, availableBeds: 3, roomType: 'Triple', floor: '2nd', block: 'B', isActive: true },
        { roomNumber: 'C301', totalCapacity: 2, currentOccupancy: 0, availableBeds: 2, roomType: 'Double', floor: '3rd', block: 'C', isActive: true }
    ];

    for (const room of rooms) {
        await db.collection('rooms').insertOne(room);
    }
    console.log('✅ Sample rooms inserted');

    // Insert test student
    const testStudent = {
        name: 'John Doe',
        rollNumber: 'CS2024001',
        email: 'student@test.com',
        password: studentPassword,
        department: 'CSE',
        year: '2',
        roomNumber: 'A101',
        phoneNumber: '9876543210',
        parentName: 'Jane Doe',
        parentPhone: '9876543211',
        address: '123 Main Street, City',
        joinDate: new Date()
    };

    await db.collection('students').insertOne(testStudent);
    console.log('✅ Test student inserted');

    // Insert corresponding user for test student
    await db.collection('users').insertOne({
        name: 'John Doe',
        email: 'student@test.com',
        password: studentPassword,
        role: 'student',
        rollNumber: 'CS2024001',
        department: 'CSE',
        year: '2',
        roomNumber: 'A101',
        isActive: true,
        createdAt: new Date(),
        lastLogin: null
    });
    console.log('✅ Test student user inserted');
}