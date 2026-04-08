import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [studentDetails, setStudentDetails] = useState(null);
    const [roomDetails, setRoomDetails] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStudentDetails();
    }, []);

    const fetchStudentDetails = async () => {
        try {
            const token = localStorage.getItem('token');
            
            const studentsRes = await axios.get('http://localhost:5000/api/students/all', {
                headers: { 'x-auth-token': token }
            });
            
            const student = studentsRes.data.students.find(s => s.rollNumber === user?.rollNumber);
            
            if (student) {
                setStudentDetails(student);
                
                if (student.roomNumber && student.roomNumber !== 'Not Assigned') {
                    const roomsRes = await axios.get('http://localhost:5000/api/rooms/all', {
                        headers: { 'x-auth-token': token }
                    });
                    
                    const room = roomsRes.data.rooms.find(r => r.roomNumber === student.roomNumber);
                    setRoomDetails(room);
                }
            }
            
            setLoading(false);
        } catch (error) {
            console.error('Error fetching student details:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.loadingSpinner}></div>
                <p style={styles.loadingText}>Loading dashboard...</p>
            </div>
        );
    }

    // Calculate available beds and check if room is full
    const availableBeds = roomDetails ? roomDetails.totalCapacity - roomDetails.currentOccupancy : 0;
    const isRoomFull = roomDetails ? availableBeds === 0 : false;

    return (
        <div style={styles.container}>
            {/* Welcome Header */}
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>
                        Welcome, <span style={styles.userName}>{user?.name}</span>!
                    </h1>
                    <p style={styles.subtitle}>
                        Here's your hostel information.
                    </p>
                </div>
                <div style={styles.dateBox}>
                    <span style={styles.dateIcon}>📅</span>
                    <span style={styles.date}>
                        {new Date().toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </span>
                </div>
            </div>

            {/* Student Profile Card */}
            <div style={styles.profileCard}>
                <div style={styles.profileHeader}>
                    <div style={styles.profileAvatar}>
                        {studentDetails?.name.charAt(0)}
                    </div>
                    <div style={styles.profileInfo}>
                        <h2 style={styles.profileName}>{studentDetails?.name}</h2>
                        <p style={styles.profileRoll}>{studentDetails?.rollNumber}</p>
                        <div style={styles.profileBadges}>
                            <span style={styles.badge}>{studentDetails?.department}</span>
                            <span style={styles.badge}>Year {studentDetails?.year}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Room Information Preview */}
            <div style={styles.roomPreview}>
                <h2 style={styles.sectionTitle}>🛏️ My Room</h2>
                {studentDetails?.roomNumber && studentDetails.roomNumber !== 'Not Assigned' && roomDetails ? (
                    <div style={styles.roomCard}>
                        <div style={styles.roomHeader}>
                            <span style={styles.roomIcon}>🏢</span>
                            <div>
                                <h3 style={styles.roomNumber}>Room {studentDetails?.roomNumber}</h3>
                                <p style={styles.roomType}>{roomDetails?.roomType || 'Standard'} Room</p>
                            </div>
                            {/* Only show status badge when room is actually full */}
                            {isRoomFull && (
                                <span style={{
                                    ...styles.roomStatus,
                                    backgroundColor: '#fed7d7',
                                    color: '#742a2a'
                                }}>
                                    ✗ Full
                                </span>
                            )}
                        </div>
                        
                        <div style={styles.roomStats}>
                            <div style={styles.roomStat}>
                                <span style={styles.statLabel}>Total Capacity</span>
                                <span style={styles.statValue}>{roomDetails?.totalCapacity || 0} Beds</span>
                            </div>
                            <div style={styles.roomStat}>
                                <span style={styles.statLabel}>Current Occupancy</span>
                                <span style={styles.statValue}>{roomDetails?.currentOccupancy || 0} Students</span>
                            </div>
                            <div style={styles.roomStat}>
                                <span style={styles.statLabel}>Available Beds</span>
                                <span style={{
                                    ...styles.statValue,
                                    color: availableBeds > 0 ? '#48bb78' : '#f56565',
                                    fontWeight: '600'
                                }}>
                                    {availableBeds} Beds
                                </span>
                            </div>
                        </div>
                        
                        {/* Only show full message if room is full */}
                        {isRoomFull && (
                            <div style={styles.fullRoomMessage}>
                                <span style={styles.warningIcon}>⚠️</span>
                                <span>This room is currently full. No additional beds available.</span>
                            </div>
                        )}
                        
                        {!isRoomFull && availableBeds > 0 && (
                            <div style={styles.availableMessage}>
                                <span style={styles.availableIcon}>✅</span>
                                <span>{availableBeds} bed(s) available in this room.</span>
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={styles.noRoomCard}>
                        <span style={styles.noRoomIcon}>🛏️</span>
                        <h3 style={styles.noRoomTitle}>No Room Assigned Yet</h3>
                        <p style={styles.noRoomText}>
                            Your room is currently being processed by the admin. 
                            You will be notified once your room is allocated.
                        </p>
                        <div style={styles.waitingIndicator}>
                            <span style={styles.waitingDot}></span>
                            <span style={styles.waitingDot}></span>
                            <span style={styles.waitingDot}></span>
                        </div>
                        <p style={styles.waitingText}>Waiting for room assignment...</p>
                    </div>
                )}
            </div>

            {/* Contact Information */}
            <div style={styles.contactSection}>
                <h2 style={styles.sectionTitle}>📞 Contact Information</h2>
                <div style={styles.contactGrid}>
                    <div style={styles.contactCard}>
                        <span style={styles.contactIcon}>📧</span>
                        <div style={styles.contactInfo}>
                            <h4 style={styles.contactLabel}>Email</h4>
                            <p style={styles.contactValue}>{studentDetails?.email}</p>
                        </div>
                    </div>
                    <div style={styles.contactCard}>
                        <span style={styles.contactIcon}>📱</span>
                        <div style={styles.contactInfo}>
                            <h4 style={styles.contactLabel}>Phone</h4>
                            <p style={styles.contactValue}>{studentDetails?.phoneNumber || 'Not provided'}</p>
                        </div>
                    </div>
                    {studentDetails?.parentName && (
                        <div style={styles.contactCard}>
                            <span style={styles.contactIcon}>👪</span>
                            <div style={styles.contactInfo}>
                                <h4 style={styles.contactLabel}>Parent</h4>
                                <p style={styles.contactValue}>{studentDetails.parentName}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Join Date */}
            {studentDetails?.joinDate && (
                <div style={styles.joinInfo}>
                    <span style={styles.joinIcon}>📅</span>
                    <span style={styles.joinText}>
                        Joined on {new Date(studentDetails.joinDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </span>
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
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        padding: '25px',
        background: 'white',
        borderRadius: '20px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    },
    title: {
        fontSize: '24px',
        color: '#2d3748',
        marginBottom: '5px'
    },
    userName: {
        color: '#667eea',
        fontWeight: 'bold'
    },
    subtitle: {
        color: '#f0ec12',
        fontSize: '14px'
    },
    dateBox: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '12px 20px',
        background: '#f7fafc',
        borderRadius: '12px'
    },
    dateIcon: {
        fontSize: '20px'
    },
    date: {
        color: '#4a5568',
        fontWeight: '500'
    },
    profileCard: {
        background: 'white',
        borderRadius: '20px',
        padding: '30px',
        marginBottom: '30px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    },
    profileHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '30px'
    },
    profileAvatar: {
        width: '100px',
        height: '100px',
        borderRadius: '20px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '48px',
        fontWeight: '600'
    },
    profileInfo: {
        flex: 1
    },
    profileName: {
        fontSize: '28px',
        color: '#2d3748',
        marginBottom: '5px'
    },
    profileRoll: {
        color: '#718096',
        marginBottom: '10px'
    },
    profileBadges: {
        display: 'flex',
        gap: '10px'
    },
    badge: {
        padding: '6px 16px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        borderRadius: '50px',
        fontSize: '13px',
        fontWeight: '600'
    },
    sectionTitle: {
        fontSize: '20px',
        color: '#2d3748',
        marginBottom: '20px'
    },
    roomPreview: {
        marginBottom: '30px'
    },
    roomCard: {
        background: 'white',
        padding: '25px',
        borderRadius: '20px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    },
    roomHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        marginBottom: '20px',
        paddingBottom: '20px',
        borderBottom: '1px solid #e2e8f0'
    },
    roomIcon: {
        fontSize: '40px'
    },
    roomNumber: {
        fontSize: '20px',
        color: '#2d3748',
        marginBottom: '5px'
    },
    roomType: {
        color: '#718096',
        fontSize: '14px'
    },
    roomStatus: {
        marginLeft: 'auto',
        padding: '6px 16px',
        borderRadius: '50px',
        fontSize: '13px',
        fontWeight: '600'
    },
    roomStats: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '20px'
    },
    roomStat: {
        textAlign: 'center'
    },
    statLabel: {
        display: 'block',
        color: '#718096',
        fontSize: '13px',
        marginBottom: '5px'
    },
    statValue: {
        fontSize: '18px',
        fontWeight: '600',
        color: '#2d3748'
    },
    fullRoomMessage: {
        marginTop: '15px',
        padding: '12px',
        background: '#fed7d7',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        color: '#742a2a',
        fontSize: '14px'
    },
    availableMessage: {
        marginTop: '15px',
        padding: '12px',
        background: '#c6f6d5',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        color: '#22543d',
        fontSize: '14px'
    },
    warningIcon: {
        fontSize: '18px'
    },
    availableIcon: {
        fontSize: '18px'
    },
    noRoomCard: {
        background: 'white',
        padding: '50px',
        borderRadius: '20px',
        textAlign: 'center',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    },
    noRoomIcon: {
        fontSize: '64px',
        display: 'block',
        marginBottom: '20px'
    },
    noRoomTitle: {
        fontSize: '22px',
        color: '#2d3748',
        marginBottom: '10px'
    },
    noRoomText: {
        color: '#718096',
        fontSize: '16px',
        marginBottom: '25px',
        maxWidth: '500px',
        margin: '0 auto 25px'
    },
    waitingIndicator: {
        display: 'flex',
        gap: '8px',
        justifyContent: 'center',
        marginBottom: '15px'
    },
    waitingDot: {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        background: '#667eea',
        animation: 'pulse 1.5s ease-in-out infinite'
    },
    waitingText: {
        color: '#4a5568',
        fontSize: '14px'
    },
    contactSection: {
        marginBottom: '30px'
    },
    contactGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px'
    },
    contactCard: {
        background: 'white',
        padding: '20px',
        borderRadius: '20px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: '15px'
    },
    contactIcon: {
        fontSize: '32px'
    },
    contactInfo: {
        flex: 1
    },
    contactLabel: {
        color: '#718096',
        fontSize: '13px',
        marginBottom: '5px'
    },
    contactValue: {
        color: '#2d3748',
        fontWeight: '600'
    },
    joinInfo: {
        background: 'white',
        padding: '15px 20px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    },
    joinIcon: {
        fontSize: '20px'
    },
    joinText: {
        color: '#4a5568',
        fontSize: '14px'
    }
};

export default StudentDashboard;