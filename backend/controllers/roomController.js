const Room = require('../models/Room');

// @desc    Add a new room
// @route   POST /api/rooms/add
// @access  Private/Admin
const addRoom = async (req, res) => {
    try {
        const { roomNumber, totalCapacity } = req.body;
        
        if (!roomNumber || !totalCapacity) {
            return res.status(400).json({ 
                success: false,
                message: 'Room number and capacity are required' 
            });
        }

        const existingRoom = await Room.findOne({ roomNumber: roomNumber.toUpperCase() });
        if (existingRoom) {
            return res.status(400).json({ 
                success: false,
                message: 'Room already exists' 
            });
        }
        
        const room = new Room({
            roomNumber: roomNumber.toUpperCase(),
            totalCapacity: parseInt(totalCapacity),
            currentOccupancy: 0,
            availableBeds: parseInt(totalCapacity)
        });
        
        await room.save();
        
        res.status(201).json({
            success: true,
            message: 'Room added successfully',
            room
        });
    } catch (error) {
        console.error('❌ Error adding room:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to add room' 
        });
    }
};

// @desc    Get all rooms
// @route   GET /api/rooms/all
// @access  Private/Admin & Student
const getAllRooms = async (req, res) => {
    try {
        const rooms = await Room.find().sort({ roomNumber: 1 });
        
        const updatedRooms = rooms.map(room => {
            const roomObj = room.toObject();
            roomObj.availableBeds = room.totalCapacity - room.currentOccupancy;
            if (roomObj.availableBeds < 0) roomObj.availableBeds = 0;
            return roomObj;
        });
        
        res.status(200).json({
            success: true,
            count: rooms.length,
            rooms: updatedRooms
        });
    } catch (error) {
        console.error('❌ Error fetching rooms:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch rooms' 
        });
    }
};

// @desc    Get room availability stats
// @route   GET /api/rooms/availability
// @access  Private/Admin & Student
const getRoomAvailability = async (req, res) => {
    try {
        const rooms = await Room.find();
        
        let occupiedRooms = 0;
        let vacantRooms = 0;
        let totalAvailableBeds = 0;
        
        rooms.forEach(room => {
            const availableBeds = room.totalCapacity - room.currentOccupancy;
            totalAvailableBeds += availableBeds;
            
            if (room.currentOccupancy > 0) occupiedRooms++;
            if (room.currentOccupancy === 0) vacantRooms++;
        });
        
        res.status(200).json({
            success: true,
            stats: {
                totalRooms: rooms.length,
                occupiedRooms,
                vacantRooms,
                totalAvailableBeds
            }
        });
    } catch (error) {
        console.error('❌ Error fetching availability:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch availability' 
        });
    }
};

// @desc    Delete room
// @route   DELETE /api/rooms/delete/:id
// @access  Private/Admin
const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;
        
        const room = await Room.findById(id);
        if (!room) {
            return res.status(404).json({ 
                success: false,
                message: 'Room not found' 
            });
        }
        
        if (room.currentOccupancy > 0) {
            return res.status(400).json({ 
                success: false,
                message: 'Cannot delete room with students. Please relocate students first.' 
            });
        }
        
        await Room.findByIdAndDelete(id);
        
        res.status(200).json({ 
            success: true,
            message: 'Room deleted successfully',
            roomNumber: room.roomNumber 
        });
    } catch (error) {
        console.error('❌ Error deleting room:', error);
        res.status(500).json({ 
            success: false,
            message: 'Failed to delete room' 
        });
    }
};

module.exports = {
    addRoom,
    getAllRooms,
    getRoomAvailability,
    deleteRoom
};