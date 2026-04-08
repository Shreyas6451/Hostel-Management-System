import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const RoomList = () => {
    const { user } = useAuth();
    const [rooms, setRooms] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Modal state
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [deletionReason, setDeletionReason] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        fetchRooms();
        fetchAvailability();
    }, []);

    const fetchRooms = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/rooms/all', {
                headers: { 'x-auth-token': token }
            });
            
            const roomsWithValidBeds = response.data.rooms.map(room => ({
                ...room,
                totalCapacity: Number(room.totalCapacity) || 0,
                currentOccupancy: Number(room.currentOccupancy) || 0,
                availableBeds: Number(room.totalCapacity) - Number(room.currentOccupancy) || 0
            }));
            
            setRooms(roomsWithValidBeds);
            setLoading(false);
        } catch (err) {
            toast.error('❌ Error fetching rooms', {
                position: "top-center",
                autoClose: 3000,
            });
            setLoading(false);
        }
    };

    const fetchAvailability = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/rooms/availability', {
                headers: { 'x-auth-token': token }
            });
            setStats(response.data.stats);
        } catch (err) {
            console.error('Error fetching availability:', err);
        }
    };

    const openDeleteModal = (room) => {
        // Check if room has students before opening modal
        if (room.currentOccupancy > 0) {
            toast.error(`❌ Cannot delete Room ${room.roomNumber}. It has ${room.currentOccupancy} student(s) assigned. Please relocate students first.`, {
                position: "top-center",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            return;
        }
        
        setSelectedRoom(room);
        setDeletionReason('');
        setShowDeleteModal(true);
    };

    const closeDeleteModal = () => {
        setShowDeleteModal(false);
        setSelectedRoom(null);
        setDeletionReason('');
        setIsDeleting(false);
    };

    const handleDeleteRoom = async () => {
        if (!selectedRoom) return;
        
        // Double-check occupancy before deletion
        if (selectedRoom.currentOccupancy > 0) {
            toast.error(`❌ Cannot delete Room ${selectedRoom.roomNumber}. It still has ${selectedRoom.currentOccupancy} student(s) assigned.`, {
                position: "top-center",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            closeDeleteModal();
            return;
        }

        if (!deletionReason.trim()) {
            toast.warning('⚠️ Please provide a reason for deleting this room', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            return;
        }

        try {
            setIsDeleting(true);
            const token = localStorage.getItem('token');
            
            console.log('Deleting room:', {
                roomNumber: selectedRoom.roomNumber,
                reason: deletionReason,
                deletedBy: user?.email,
                timestamp: new Date().toISOString()
            });

            const response = await axios.delete(`http://localhost:5000/api/rooms/delete/${selectedRoom._id}`, {
                headers: { 'x-auth-token': token }
            });
            
            toast.success(`✅ Room ${response.data.roomNumber} deleted successfully!`, {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            
            closeDeleteModal();
            fetchRooms();
            fetchAvailability();
            
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Error deleting room';
            toast.error(`❌ ${errorMessage}`, {
                position: "top-center",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            setIsDeleting(false);
        }
    };

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.loadingSpinner}></div>
                <p style={styles.loadingText}>Loading rooms...</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>🏢 Room Management</h1>
                    <p style={styles.subtitle}>Manage all hostel rooms and availability</p>
                </div>
                <a href="/add-room" style={styles.addButton}>
                    ➕ Add New Room
                </a>
            </div>
            
            {stats && (
                <div style={styles.statsGrid}>
                    <div style={styles.statCard}>
                        <div style={styles.statIcon}>🏨</div>
                        <div style={styles.statInfo}>
                            <h3 style={styles.statValue}>{stats.totalRooms}</h3>
                            <p style={styles.statLabel}>Total Rooms</p>
                        </div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statIcon}>👥</div>
                        <div style={styles.statInfo}>
                            <h3 style={styles.statValue}>{stats.occupiedRooms}</h3>
                            <p style={styles.statLabel}>Occupied Rooms</p>
                        </div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statIcon}>🆓</div>
                        <div style={styles.statInfo}>
                            <h3 style={styles.statValue}>{stats.vacantRooms}</h3>
                            <p style={styles.statLabel}>Vacant Rooms</p>
                        </div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statIcon}>🛏️</div>
                        <div style={styles.statInfo}>
                            <h3 style={styles.statValue}>{stats.totalAvailableBeds}</h3>
                            <p style={styles.statLabel}>Available Beds</p>
                        </div>
                    </div>
                </div>
            )}

            <div style={styles.roomsGrid}>
                {rooms.length > 0 ? (
                    rooms.map((room) => {
                        const availableBeds = Number(room.totalCapacity) - Number(room.currentOccupancy);
                        const occupancyPercentage = room.totalCapacity > 0 ? (room.currentOccupancy / room.totalCapacity * 100).toFixed(0) : 0;
                        const isOccupied = room.currentOccupancy > 0;
                        
                        return (
                            <div key={room._id} style={styles.roomCard}>
                                <div style={styles.roomHeader}>
                                    <div style={styles.roomTitle}>
                                        <span style={styles.roomIcon}>🏢</span>
                                        <h3 style={styles.roomNumber}>{room.roomNumber}</h3>
                                    </div>
                                    <span style={{
                                        ...styles.roomStatus,
                                        backgroundColor: availableBeds > 0 ? '#c6f6d5' : '#fed7d7',
                                        color: availableBeds > 0 ? '#22543d' : '#742a2a'
                                    }}>
                                        {availableBeds > 0 ? 'Available' : 'Full'}
                                    </span>
                                </div>

                                <div style={styles.roomDetails}>
                                    <div style={styles.roomDetail}>
                                        <span>Type</span>
                                        <strong>{room.roomType}</strong>
                                    </div>
                                    <div style={styles.roomDetail}>
                                        <span>Block</span>
                                        <strong>{room.block}</strong>
                                    </div>
                                    <div style={styles.roomDetail}>
                                        <span>Floor</span>
                                        <strong>{room.floor}</strong>
                                    </div>
                                </div>

                                <div style={styles.capacityBar}>
                                    <div style={styles.capacityInfo}>
                                        <span>Capacity</span>
                                        <span style={styles.capacityNumbers}>
                                            {room.currentOccupancy}/{room.totalCapacity} Students
                                        </span>
                                    </div>
                                    <div style={styles.progressBar}>
                                        <div style={{
                                            ...styles.progressFill,
                                            width: `${occupancyPercentage}%`,
                                            backgroundColor: occupancyPercentage > 80 ? '#f56565' : '#667eea'
                                        }} />
                                    </div>
                                    <div style={styles.bedsInfo}>
                                        <span>🛏️ Available Beds: <strong>{availableBeds}</strong></span>
                                    </div>
                                </div>

                                <div style={styles.roomActions}>
                                    <button 
                                        style={{
                                            ...styles.deleteButton,
                                            ...(isOccupied ? styles.disabledButton : {})
                                        }}
                                        onClick={() => openDeleteModal(room)}
                                        disabled={isOccupied}
                                        title={isOccupied ? `Cannot delete - ${room.currentOccupancy} student(s) assigned` : 'Delete room'}
                                    >
                                        🗑️ Delete Room
                                    </button>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div style={styles.noData}>
                        <span style={styles.noDataIcon}>🏢</span>
                        <h3>No rooms found</h3>
                        <p style={styles.noDataText}>Get started by adding your first room</p>
                        <a href="/add-room" style={styles.noDataButton}>
                            ➕ Add Room
                        </a>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedRoom && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modal}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>🗑️ Confirm Room Deletion</h3>
                            <button 
                                style={styles.closeButton}
                                onClick={closeDeleteModal}
                                disabled={isDeleting}
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div style={styles.modalContent}>
                            <div style={styles.warningBox}>
                                <span style={styles.warningIcon}>⚠️</span>
                                <div>
                                    <p style={styles.warningText}>
                                        You are about to delete <strong>Room {selectedRoom.roomNumber}</strong>
                                    </p>
                                    <p style={styles.warningSubtext}>
                                        This action cannot be undone. The room will be permanently removed from the system.
                                    </p>
                                </div>
                            </div>

                            <div style={styles.roomInfoBox}>
                                <h4 style={styles.roomInfoTitle}>Room Details:</h4>
                                <div style={styles.roomInfoGrid}>
                                    <div style={styles.roomInfoItem}>
                                        <span style={styles.roomInfoLabel}>Room Number:</span>
                                        <span style={styles.roomInfoValue}>{selectedRoom.roomNumber}</span>
                                    </div>
                                    <div style={styles.roomInfoItem}>
                                        <span style={styles.roomInfoLabel}>Type:</span>
                                        <span style={styles.roomInfoValue}>{selectedRoom.roomType}</span>
                                    </div>
                                    <div style={styles.roomInfoItem}>
                                        <span style={styles.roomInfoLabel}>Block:</span>
                                        <span style={styles.roomInfoValue}>{selectedRoom.block}</span>
                                    </div>
                                    <div style={styles.roomInfoItem}>
                                        <span style={styles.roomInfoLabel}>Floor:</span>
                                        <span style={styles.roomInfoValue}>{selectedRoom.floor}</span>
                                    </div>
                                    <div style={styles.roomInfoItem}>
                                        <span style={styles.roomInfoLabel}>Capacity:</span>
                                        <span style={styles.roomInfoValue}>{selectedRoom.totalCapacity} beds</span>
                                    </div>
                                    <div style={styles.roomInfoItem}>
                                        <span style={styles.roomInfoLabel}>Current Occupancy:</span>
                                        <span style={styles.roomInfoValue}>{selectedRoom.currentOccupancy} students</span>
                                    </div>
                                </div>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Reason for Deletion <span style={styles.requiredStar}>*</span>
                                </label>
                                <textarea
                                    value={deletionReason}
                                    onChange={(e) => setDeletionReason(e.target.value)}
                                    placeholder="Please provide a reason for deleting this room (e.g., room under maintenance, renovation, etc.)"
                                    style={styles.textarea}
                                    rows="4"
                                    disabled={isDeleting}
                                />
                                {!deletionReason.trim() && deletionReason !== '' && (
                                    <span style={styles.fieldError}>Reason is required</span>
                                )}
                            </div>

                            <div style={styles.modalActions}>
                                <button 
                                    style={styles.cancelButton}
                                    onClick={closeDeleteModal}
                                    disabled={isDeleting}
                                >
                                    Cancel
                                </button>
                                <button 
                                    style={styles.confirmButton}
                                    onClick={handleDeleteRoom}
                                    disabled={!deletionReason.trim() || isDeleting}
                                >
                                    {isDeleting ? 'Deleting...' : 'Confirm Deletion'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '1300px',
        margin: '0 auto',
        padding: '30px 20px'
    },
    loadingContainer: {
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    loadingSpinner: {
        width: '50px',
        height: '50px',
        border: '4px solid rgba(255,255,255,0.3)',
        borderRadius: '50%',
        borderTopColor: 'white',
        animation: 'spin 1s ease-in-out infinite'
    },
    loadingText: {
        color: 'white',
        marginTop: '20px',
        fontSize: '18px'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        flexWrap: 'wrap',
        gap: '15px'
    },
    title: {
        fontSize: '28px',
        color: '#2d3748',
        marginBottom: '10px'
    },
    subtitle: {
        color: '#f0ec12',
        fontSize: '16px'
    },
    addButton: {
        padding: '12px 24px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        textDecoration: 'none',
        borderRadius: '50px',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        whiteSpace: 'nowrap'
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
    },
    statCard: {
        background: 'white',
        padding: '20px',
        borderRadius: '15px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: '15px'
    },
    statIcon: {
        fontSize: '32px'
    },
    statInfo: {
        flex: 1
    },
    statValue: {
        fontSize: '24px',
        color: '#2d3748',
        marginBottom: '5px'
    },
    statLabel: {
        color: '#718096',
        fontSize: '13px'
    },
    roomsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '25px'
    },
    roomCard: {
        background: 'white',
        borderRadius: '20px',
        padding: '25px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    roomHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    roomTitle: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    roomIcon: {
        fontSize: '28px'
    },
    roomNumber: {
        fontSize: '20px',
        color: '#2d3748',
        margin: 0
    },
    roomStatus: {
        padding: '6px 16px',
        borderRadius: '50px',
        fontSize: '13px',
        fontWeight: '600'
    },
    roomDetails: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '10px',
        padding: '15px 0',
        borderTop: '1px solid #e2e8f0',
        borderBottom: '1px solid #e2e8f0'
    },
    roomDetail: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        textAlign: 'center'
    },
    capacityBar: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    capacityInfo: {
        display: 'flex',
        justifyContent: 'space-between',
        color: '#4a5568',
        fontSize: '14px'
    },
    capacityNumbers: {
        fontWeight: '600',
        color: '#2d3748'
    },
    progressBar: {
        width: '100%',
        height: '8px',
        background: '#e2e8f0',
        borderRadius: '4px',
        overflow: 'hidden'
    },
    progressFill: {
        height: '100%',
        borderRadius: '4px',
        transition: 'width 0.3s ease'
    },
    bedsInfo: {
        textAlign: 'right',
        color: '#718096',
        fontSize: '14px'
    },
    roomActions: {
        display: 'flex',
        justifyContent: 'flex-end',
        marginTop: '10px'
    },
    deleteButton: {
        padding: '8px 16px',
        background: 'linear-gradient(135deg, #f56565, #c53030)',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease'
    },
    disabledButton: {
        opacity: 0.5,
        cursor: 'not-allowed',
        pointerEvents: 'none'
    },
    noData: {
        gridColumn: '1 / -1',
        textAlign: 'center',
        padding: '60px 20px',
        background: 'white',
        borderRadius: '20px'
    },
    noDataIcon: {
        fontSize: '64px',
        display: 'block',
        marginBottom: '20px'
    },
    noDataText: {
        color: '#718096',
        marginTop: '10px',
        marginBottom: '20px'
    },
    noDataButton: {
        display: 'inline-block',
        padding: '12px 30px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        textDecoration: 'none',
        borderRadius: '50px',
        fontWeight: '600'
    },
    // Modal Styles
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(5px)'
    },
    modal: {
        background: 'white',
        borderRadius: '20px',
        width: '90%',
        maxWidth: '500px',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
    },
    modalHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 25px',
        borderBottom: '2px solid #e2e8f0'
    },
    modalTitle: {
        fontSize: '20px',
        fontWeight: '700',
        color: '#2d3748',
        margin: 0
    },
    closeButton: {
        background: 'none',
        border: 'none',
        fontSize: '20px',
        cursor: 'pointer',
        color: '#a0aec0',
        padding: '5px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'color 0.3s ease'
    },
    modalContent: {
        padding: '25px'
    },
    warningBox: {
        display: 'flex',
        gap: '15px',
        padding: '15px',
        backgroundColor: '#fef3c7',
        borderRadius: '12px',
        marginBottom: '20px',
        border: '1px solid #fde68a'
    },
    warningIcon: {
        fontSize: '24px'
    },
    warningText: {
        color: '#92400e',
        fontSize: '15px',
        fontWeight: '600',
        marginBottom: '5px'
    },
    warningSubtext: {
        color: '#b45309',
        fontSize: '13px',
        margin: 0
    },
    roomInfoBox: {
        backgroundColor: '#f7fafc',
        borderRadius: '12px',
        padding: '15px',
        marginBottom: '20px'
    },
    roomInfoTitle: {
        fontSize: '15px',
        fontWeight: '600',
        color: '#2d3748',
        marginBottom: '12px'
    },
    roomInfoGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '12px'
    },
    roomInfoItem: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
    },
    roomInfoLabel: {
        fontSize: '12px',
        color: '#718096'
    },
    roomInfoValue: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#2d3748'
    },
    formGroup: {
        marginBottom: '20px'
    },
    label: {
        display: 'block',
        color: '#4a5568',
        fontWeight: '600',
        fontSize: '14px',
        marginBottom: '8px'
    },
    requiredStar: {
        color: '#f56565',
        marginLeft: '2px'
    },
    textarea: {
        width: '100%',
        padding: '12px 16px',
        border: '2px solid #e2e8f0',
        borderRadius: '10px',
        fontSize: '14px',
        outline: 'none',
        fontFamily: 'Poppins, sans-serif',
        resize: 'vertical',
        transition: 'border-color 0.3s ease'
    },
    fieldError: {
        color: '#f56565',
        fontSize: '12px',
        marginTop: '4px',
        display: 'block'
    },
    modalActions: {
        display: 'flex',
        gap: '12px',
        justifyContent: 'flex-end',
        marginTop: '25px'
    },
    cancelButton: {
        padding: '10px 20px',
        backgroundColor: '#e2e8f0',
        color: '#4a5568',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease'
    },
    confirmButton: {
        padding: '10px 20px',
        background: 'linear-gradient(135deg, #f56565, #c53030)',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        opacity: props => props.disabled ? 0.5 : 1,
        cursor: props => props.disabled ? 'not-allowed' : 'pointer'
    }
};

export default RoomList;