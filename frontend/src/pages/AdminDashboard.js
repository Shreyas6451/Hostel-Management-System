import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalRooms: 0,
        availableBeds: 0,
        occupiedRooms: 0,
        unassignedStudents: 0
    });
    const [recentStudents, setRecentStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            
            // Fetch all students
            const studentsRes = await axios.get('http://localhost:5000/api/students/all', {
                headers: { 'x-auth-token': token }
            });
            
            // Fetch rooms availability
            const roomsRes = await axios.get('http://localhost:5000/api/rooms/availability', {
                headers: { 'x-auth-token': token }
            });

            // Fetch unassigned students directly from the dedicated endpoint
            const unassignedRes = await axios.get('http://localhost:5000/api/auth/unassigned-students', {
                headers: { 'x-auth-token': token }
            });

            const students = studentsRes.data.students || [];
            const roomsStats = roomsRes.data.stats || {};
            
            // Get unassigned count from the dedicated endpoint
            const unassignedCount = unassignedRes.data.success ? unassignedRes.data.count : 0;
            
            // Alternative: calculate from students array if endpoint fails
            const calculatedUnassigned = students.filter(s => s.roomNumber === 'Not Assigned').length;

            console.log('📊 Dashboard Stats:', {
                totalStudents: students.length,
                unassignedFromAPI: unassignedCount,
                unassignedCalculated: calculatedUnassigned,
                roomsStats
            });

            setStats({
                totalStudents: students.length,
                totalRooms: roomsStats.totalRooms || 0,
                availableBeds: roomsStats.totalAvailableBeds || 0,
                occupiedRooms: roomsStats.occupiedRooms || 0,
                unassignedStudents: unassignedCount || calculatedUnassigned // Use API count, fallback to calculated
            });

            setRecentStudents(students.slice(0, 5));
            setLoading(false);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            
            // Fallback: try to get data without the unassigned endpoint
            try {
                const token = localStorage.getItem('token');
                const studentsRes = await axios.get('http://localhost:5000/api/students/all', {
                    headers: { 'x-auth-token': token }
                });
                
                const roomsRes = await axios.get('http://localhost:5000/api/rooms/availability', {
                    headers: { 'x-auth-token': token }
                });

                const students = studentsRes.data.students || [];
                const roomsStats = roomsRes.data.stats || {};
                
                // Calculate unassigned from students array
                const unassignedCount = students.filter(s => s.roomNumber === 'Not Assigned').length;

                setStats({
                    totalStudents: students.length,
                    totalRooms: roomsStats.totalRooms || 0,
                    availableBeds: roomsStats.totalAvailableBeds || 0,
                    occupiedRooms: roomsStats.occupiedRooms || 0,
                    unassignedStudents: unassignedCount
                });

                setRecentStudents(students.slice(0, 5));
            } catch (fallbackError) {
                console.error('Fallback also failed:', fallbackError);
            }
            
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.loadingSpinner}></div>
                <p style={styles.loadingText}>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            {/* Welcome Header */}
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>
                        Welcome back, <span style={styles.userName}>Admin</span>!
                    </h1>
                    <p style={styles.subtitle}>
                        Here's what's happening in your hostel today.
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

            {/* Stats Grid */}
            <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                    <div style={styles.statIcon}>👨‍🎓</div>
                    <div style={styles.statInfo}>
                        <h3 style={styles.statValue}>{stats.totalStudents}</h3>
                        <p style={styles.statLabel}>Total Students</p>
                    </div>
                    <Link to="/students" style={styles.statLink}>View →</Link>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statIcon}>🏢</div>
                    <div style={styles.statInfo}>
                        <h3 style={styles.statValue}>{stats.totalRooms}</h3>
                        <p style={styles.statLabel}>Total Rooms</p>
                    </div>
                    <Link to="/rooms" style={styles.statLink}>View →</Link>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statIcon}>🛏️</div>
                    <div style={styles.statInfo}>
                        <h3 style={styles.statValue}>{stats.availableBeds}</h3>
                        <p style={styles.statLabel}>Available Beds</p>
                    </div>
                    <Link to="/rooms" style={styles.statLink}>Check →</Link>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statIcon}>⏳</div>
                    <div style={styles.statInfo}>
                        <h3 style={styles.statValue}>{stats.unassignedStudents}</h3>
                        <p style={styles.statLabel}>Unassigned Students</p>
                    </div>
                    <Link to="/assign-room" style={styles.statLink}>Assign →</Link>
                </div>
            </div>

            {/* Quick Actions */}
            <div style={styles.quickActions}>
                <h2 style={styles.sectionTitle}>⚡ Quick Actions</h2>
                <div style={styles.actionGrid}>
                    <Link to="/add-student" style={styles.actionCard}>
                        <span style={styles.actionIcon}>➕</span>
                        <h3 style={styles.actionTitle}>Add Student</h3>
                        <p style={styles.actionDesc}>Register a new student</p>
                    </Link>

                    <Link to="/add-room" style={styles.actionCard}>
                        <span style={styles.actionIcon}>🏨</span>
                        <h3 style={styles.actionTitle}>Add Room</h3>
                        <p style={styles.actionDesc}>Create a new room</p>
                    </Link>

                    <Link to="/assign-room" style={styles.actionCard}>
                        <span style={styles.actionIcon}>🏢➡️</span>
                        <h3 style={styles.actionTitle}>Assign Rooms</h3>
                        <p style={styles.actionDesc}>Assign rooms to unassigned students</p>
                    </Link>

                    <Link to="/students" style={styles.actionCard}>
                        <span style={styles.actionIcon}>📋</span>
                        <h3 style={styles.actionTitle}>Manage Students</h3>
                        <p style={styles.actionDesc}>View & edit students</p>
                    </Link>

                    <Link to="/rooms" style={styles.actionCard}>
                        <span style={styles.actionIcon}>🛏️</span>
                        <h3 style={styles.actionTitle}>Manage Rooms</h3>
                        <p style={styles.actionDesc}>View room status</p>
                    </Link>
                </div>
            </div>

            {/* Recent Students */}
            <div style={styles.recentSection}>
                <div style={styles.recentHeader}>
                    <h2 style={styles.sectionTitle}>📅 Recent Registrations</h2>
                    <Link to="/students" style={styles.viewAllLink}>View All →</Link>
                </div>
                <div style={styles.recentList}>
                    {recentStudents.length > 0 ? (
                        recentStudents.map((student, index) => (
                            <div key={index} style={styles.recentItem}>
                                <div style={styles.recentAvatar}>
                                    {student.name.charAt(0)}
                                </div>
                                <div style={styles.recentInfo}>
                                    <h4 style={styles.recentName}>{student.name}</h4>
                                    <p style={styles.recentDetails}>
                                        {student.rollNumber} • {student.roomNumber === 'Not Assigned' ? '⏳ Pending' : `Room ${student.roomNumber}`}
                                    </p>
                                </div>
                                <span style={styles.recentDate}>
                                    {new Date(student.joinDate).toLocaleDateString()}
                                </span>
                            </div>
                        ))
                    ) : (
                        <p style={styles.noData}>No students registered yet</p>
                    )}
                </div>
            </div>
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
        padding: '25px',
        background: 'white',
        borderRadius: '20px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        flexWrap: 'wrap',
        gap: '15px'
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
        color: '#718096',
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
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
    },
    statCard: {
        background: 'white',
        padding: '20px',
        borderRadius: '15px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
    },
    statIcon: {
        fontSize: '32px',
        marginBottom: '10px'
    },
    statInfo: {
        marginBottom: '10px'
    },
    statValue: {
        fontSize: '28px',
        color: '#2d3748',
        marginBottom: '5px',
        fontWeight: '700'
    },
    statLabel: {
        color: '#718096',
        fontSize: '13px'
    },
    statLink: {
        color: '#667eea',
        textDecoration: 'none',
        fontSize: '13px',
        fontWeight: '600',
        marginTop: '5px'
    },
    quickActions: {
        marginBottom: '30px'
    },
    sectionTitle: {
        fontSize: '20px',
        color: '#2d3748',
        marginBottom: '20px'
    },
    actionGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px'
    },
    actionCard: {
        background: 'white',
        padding: '25px',
        borderRadius: '15px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        textDecoration: 'none',
        color: '#2d3748',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        transition: 'transform 0.3s ease'
    },
    actionIcon: {
        fontSize: '40px',
        marginBottom: '15px'
    },
    actionTitle: {
        fontSize: '18px',
        marginBottom: '10px',
        color: '#2d3748'
    },
    actionDesc: {
        color: '#718096',
        fontSize: '14px'
    },
    recentSection: {
        background: 'white',
        padding: '25px',
        borderRadius: '15px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    },
    recentHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '10px'
    },
    viewAllLink: {
        color: '#667eea',
        textDecoration: 'none',
        fontWeight: '600'
    },
    recentList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    },
    recentItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        padding: '12px',
        background: '#f7fafc',
        borderRadius: '10px',
        flexWrap: 'wrap'
    },
    recentAvatar: {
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
    recentInfo: {
        flex: 1,
        minWidth: '200px'
    },
    recentName: {
        color: '#2d3748',
        fontSize: '15px',
        marginBottom: '3px'
    },
    recentDetails: {
        color: '#718096',
        fontSize: '12px'
    },
    recentDate: {
        color: '#a0aec0',
        fontSize: '12px'
    },
    noData: {
        color: '#a0aec0',
        textAlign: 'center',
        padding: '20px'
    }
};

export default AdminDashboard;