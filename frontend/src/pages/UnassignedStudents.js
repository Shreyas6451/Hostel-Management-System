import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const UnassignedStudents = () => {
    const [students, setStudents] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [selectedRoom, setSelectedRoom] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            
            const unassignedRes = await axios.get('http://localhost:5000/api/auth/unassigned-students', {
                headers: { 'x-auth-token': token }
            });
            
            if (unassignedRes.data.success) {
                setStudents(unassignedRes.data.students || []);
            } else {
                const studentsRes = await axios.get('http://localhost:5000/api/students/all', {
                    headers: { 'x-auth-token': token }
                });
                
                const unassigned = studentsRes.data.students?.filter(s => 
                    s.roomNumber === 'Not Assigned'
                ) || [];
                setStudents(unassigned);
            }

            const roomsRes = await axios.get('http://localhost:5000/api/rooms/all', {
                headers: { 'x-auth-token': token }
            });
            
            const availableRooms = roomsRes.data.rooms?.filter(room => {
                const availableBeds = (room.totalCapacity || 0) - (room.currentOccupancy || 0);
                return availableBeds > 0;
            }) || [];
            
            setRooms(availableRooms);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching data:', err);
            toast.error('❌ Failed to fetch data', {
                position: "top-center",
                autoClose: 3000,
            });
            setLoading(false);
        }
    };

    const handleAssignClick = (student) => {
        setSelectedStudent(student);
        setSelectedRoom('');
        setShowModal(true);
    };

    const handleAssignRoom = async () => {
        if (!selectedRoom) {
            toast.warning('⚠️ Please select a room', {
                position: "top-center",
                autoClose: 3000,
            });
            return;
        }

        try {
            setAssigning(true);
            const token = localStorage.getItem('token');
            
            const response = await axios.put(
                `http://localhost:5000/api/auth/assign-room/${selectedStudent._id}`,
                { roomNumber: selectedRoom },
                { headers: { 'x-auth-token': token } }
            );

            toast.success(`✅ Room assigned to ${selectedStudent.name} successfully!`, {
                position: "top-center",
                autoClose: 3000,
            });
            
            setShowModal(false);
            setAssigning(false);
            fetchData();
            
        } catch (err) {
            console.error('Error assigning room:', err);
            toast.error(`❌ ${err.response?.data?.message || 'Failed to assign room'}`, {
                position: "top-center",
                autoClose: 5000,
            });
            setAssigning(false);
        }
    };

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.loadingSpinner}></div>
                <p style={styles.loadingText}>Loading...</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>🏢 Room Assignment</h1>
                <p style={styles.subtitle}>Assign rooms to unassigned students</p>
            </div>

            <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                    <span style={styles.statIcon}>👨‍🎓</span>
                    <div>
                        <h3 style={styles.statNumber}>{students.length}</h3>
                        <p style={styles.statLabel}>Unassigned Students</p>
                    </div>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statIcon}>🛏️</span>
                    <div>
                        <h3 style={styles.statNumber}>{rooms.length}</h3>
                        <p style={styles.statLabel}>Available Rooms</p>
                    </div>
                </div>
            </div>

            <div style={styles.card}>
                <h2 style={styles.sectionTitle}>Students Waiting for Room Assignment</h2>
                
                {students.length === 0 ? (
                    <div style={styles.noData}>
                        <span style={styles.noDataIcon}>🎉</span>
                        <h3>All students have rooms assigned!</h3>
                        <p>No students are waiting for room assignment.</p>
                    </div>
                ) : (
                    <div style={styles.tableContainer}>
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.thLeft}>Name</th>
                                    <th style={styles.thCenter}>Roll Number</th>
                                    <th style={styles.thCenter}>Department</th>
                                    <th style={styles.thCenter}>Year</th>
                                    <th style={styles.thCenter}>Join Date</th>
                                    <th style={styles.thCenter}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map(student => (
                                    <tr key={student._id}>
                                        <td style={styles.tdLeft}>
                                            <div style={styles.studentInfo}>
                                                <div style={styles.avatar}>
                                                    {student.name.charAt(0)}
                                                </div>
                                                <strong>{student.name}</strong>
                                            </div>
                                        </td>
                                        <td style={styles.tdCenter}>{student.rollNumber}</td>
                                        <td style={styles.tdCenter}>
                                            <span style={styles.badge}>
                                                {student.department}
                                            </span>
                                        </td>
                                        <td style={styles.tdCenter}>Year {student.year}</td>
                                        <td style={styles.tdCenter}>
                                            {new Date(student.joinDate).toLocaleDateString()}
                                        </td>
                                        <td style={styles.tdCenter}>
                                            <button 
                                                style={styles.assignButton}
                                                onClick={() => handleAssignClick(student)}
                                                disabled={rooms.length === 0}
                                            >
                                                {rooms.length === 0 ? '❌ No Rooms' : '🛏️ Assign Room'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showModal && selectedStudent && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modal}>
                        <h3 style={styles.modalTitle}>Assign Room to {selectedStudent.name}</h3>
                        
                        <div style={styles.modalContent}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Select Room:</label>
                                <select
                                    value={selectedRoom}
                                    onChange={(e) => setSelectedRoom(e.target.value)}
                                    style={styles.select}
                                >
                                    <option value="">Choose a room</option>
                                    {rooms.map(room => {
                                        const availableBeds = (room.totalCapacity || 0) - (room.currentOccupancy || 0);
                                        return (
                                            <option key={room._id} value={room.roomNumber}>
                                                {room.roomNumber} - {availableBeds} bed(s) available ({room.roomType || 'Standard'})
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            {selectedRoom && (
                                <div style={styles.roomPreview}>
                                    <h4 style={styles.previewTitle}>Selected Room Details</h4>
                                    {rooms.find(r => r.roomNumber === selectedRoom) && (
                                        <div style={styles.previewCard}>
                                            <p><strong>Room:</strong> {selectedRoom}</p>
                                            <p><strong>Type:</strong> {rooms.find(r => r.roomNumber === selectedRoom)?.roomType || 'Standard'}</p>
                                            <p><strong>Block:</strong> {rooms.find(r => r.roomNumber === selectedRoom)?.block || 'A'}</p>
                                            <p><strong>Floor:</strong> {rooms.find(r => r.roomNumber === selectedRoom)?.floor || 'Ground'}</p>
                                            <p><strong>Available Beds:</strong> {(rooms.find(r => r.roomNumber === selectedRoom)?.totalCapacity || 0) - (rooms.find(r => r.roomNumber === selectedRoom)?.currentOccupancy || 0)}</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div style={styles.modalActions}>
                            <button 
                                style={styles.cancelButton}
                                onClick={() => setShowModal(false)}
                                disabled={assigning}
                            >
                                Cancel
                            </button>
                            <button 
                                style={styles.confirmButton}
                                onClick={handleAssignRoom}
                                disabled={!selectedRoom || assigning}
                            >
                                {assigning ? 'Assigning...' : 'Confirm Assignment'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '1200px',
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
        marginBottom: '30px'
    },
    title: {
        fontSize: '32px',
        color: '#2d3748',
        marginBottom: '10px'
    },
    subtitle: {
        color: '#f0ec12',
        fontSize: '16px'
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
        fontSize: '40px'
    },
    statNumber: {
        fontSize: '28px',
        color: '#2d3748',
        marginBottom: '5px'
    },
    statLabel: {
        color: '#718096',
        fontSize: '14px'
    },
    card: {
        background: 'white',
        borderRadius: '20px',
        padding: '30px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        overflowX: 'auto'
    },
    sectionTitle: {
        fontSize: '20px',
        color: '#2d3748',
        marginBottom: '20px'
    },
    tableContainer: {
        overflowX: 'auto',
        width: '100%'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        minWidth: '700px'
    },
    thLeft: {
        textAlign: 'left',
        padding: '15px 12px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        fontWeight: '600',
        fontSize: '14px',
        borderTopLeftRadius: '12px'
    },
    thCenter: {
        textAlign: 'center',
        padding: '15px 12px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        fontWeight: '600',
        fontSize: '14px'
    },
    tdLeft: {
        textAlign: 'left',
        padding: '12px',
        borderBottom: '1px solid #e2e8f0',
        verticalAlign: 'middle'
    },
    tdCenter: {
        textAlign: 'center',
        padding: '12px',
        borderBottom: '1px solid #e2e8f0',
        verticalAlign: 'middle'
    },
    studentInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    avatar: {
        width: '40px',
        height: '40px',
        borderRadius: '10px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        fontWeight: '600',
        flexShrink: 0
    },
    badge: {
        padding: '4px 12px',
        background: '#e0e7ff',
        borderRadius: '50px',
        color: '#4c51bf',
        fontSize: '13px',
        fontWeight: '600',
        display: 'inline-block'
    },
    assignButton: {
        padding: '8px 16px',
        background: 'linear-gradient(135deg, #48bb78, #38a169)',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        opacity: props => props.disabled ? 0.5 : 1,
        cursor: props => props.disabled ? 'not-allowed' : 'pointer'
    },
    noData: {
        textAlign: 'center',
        padding: '60px 20px'
    },
    noDataIcon: {
        fontSize: '64px',
        display: 'block',
        marginBottom: '20px'
    },
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
    },
    modal: {
        background: 'white',
        borderRadius: '20px',
        padding: '30px',
        width: '90%',
        maxWidth: '500px',
        maxHeight: '80vh',
        overflowY: 'auto'
    },
    modalTitle: {
        fontSize: '22px',
        color: '#2d3748',
        marginBottom: '20px',
        paddingBottom: '15px',
        borderBottom: '2px solid #e2e8f0'
    },
    modalContent: {
        marginBottom: '25px'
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
    select: {
        width: '100%',
        padding: '12px 16px',
        border: '2px solid #e2e8f0',
        borderRadius: '10px',
        fontSize: '15px',
        outline: 'none',
        background: 'white'
    },
    roomPreview: {
        marginTop: '20px',
        padding: '15px',
        background: '#f7fafc',
        borderRadius: '12px'
    },
    previewTitle: {
        fontSize: '16px',
        color: '#2d3748',
        marginBottom: '10px'
    },
    previewCard: {
        padding: '10px',
        background: 'white',
        borderRadius: '8px'
    },
    modalActions: {
        display: 'flex',
        gap: '15px',
        justifyContent: 'flex-end'
    },
    cancelButton: {
        padding: '10px 20px',
        background: '#e2e8f0',
        color: '#4a5568',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        opacity: props => props.disabled ? 0.5 : 1,
        cursor: props => props.disabled ? 'not-allowed' : 'pointer'
    },
    confirmButton: {
        padding: '10px 20px',
        background: 'linear-gradient(135deg, #48bb78, #38a169)',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        opacity: props => props.disabled ? 0.5 : 1,
        cursor: props => props.disabled ? 'not-allowed' : 'pointer'
    }
};

export default UnassignedStudents;