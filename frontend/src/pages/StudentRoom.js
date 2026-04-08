import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AddStudent = () => {
    const [formData, setFormData] = useState({
        name: '',
        rollNumber: '',
        email: '',
        password: 'student123',
        department: '',
        year: '1',
        roomNumber: '',
        phoneNumber: '',
        parentName: '',
        parentPhone: '',
        address: ''
    });
    const [rooms, setRooms] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchRooms();
    }, []);

    const fetchRooms = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/rooms/all', {
                headers: { 'x-auth-token': token }
            });
            const roomsWithAvailability = response.data.rooms.map(room => ({
                ...room,
                availableBeds: Number(room.totalCapacity) - Number(room.currentOccupancy)
            }));
            setRooms(roomsWithAvailability);
        } catch (err) {
            console.error('Error fetching rooms:', err);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);
        
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:5000/api/students/add', formData, {
                headers: { 'x-auth-token': token }
            });
            
            setMessage(`✅ ${response.data.message}`);
            setFormData({
                name: '',
                rollNumber: '',
                email: '',
                password: 'student123',
                department: '',
                year: '1',
                roomNumber: '',
                phoneNumber: '',
                parentName: '',
                parentPhone: '',
                address: ''
            });
            
            setTimeout(() => {
                navigate('/students');
            }, 2000);
        } catch (err) {
            setError('❌ ' + (err.response?.data?.message || 'Error adding student'));
        } finally {
            setLoading(false);
        }
    };

    const availableRooms = rooms.filter(room => room.availableBeds > 0);

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2 style={styles.title}>👨‍🎓 Add New Student</h2>
                <p style={styles.subtitle}>Register a new student in the hostel</p>
            </div>

            <div style={styles.card}>
                {message && <div style={styles.alertSuccess}>{message}</div>}
                {error && <div style={styles.alertError}>{error}</div>}
                
                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.formGrid}>
                        <div style={styles.formSection}>
                            <h3 style={styles.sectionTitle}>📋 Personal Information</h3>
                            
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Full Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter student's full name"
                                    style={styles.input}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Roll Number *</label>
                                <input
                                    type="text"
                                    name="rollNumber"
                                    value={formData.rollNumber}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., CS2024001"
                                    style={styles.input}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Email *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="student@example.com"
                                    style={styles.input}
                                />
                            </div>
                        </div>

                        <div style={styles.formSection}>
                            <h3 style={styles.sectionTitle}>🎓 Academic Information</h3>
                            
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Department *</label>
                                <select
                                    name="department"
                                    value={formData.department}
                                    onChange={handleChange}
                                    required
                                    style={styles.input}
                                >
                                    <option value="">Select Department</option>
                                    <option value="CSE">Computer Science (CSE)</option>
                                    <option value="ECE">Electronics (ECE)</option>
                                    <option value="ME">Mechanical (ME)</option>
                                    <option value="CE">Civil (CE)</option>
                                    <option value="EE">Electrical (EE)</option>
                                </select>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Year *</label>
                                <select
                                    name="year"
                                    value={formData.year}
                                    onChange={handleChange}
                                    required
                                    style={styles.input}
                                >
                                    <option value="1">1st Year</option>
                                    <option value="2">2nd Year</option>
                                    <option value="3">3rd Year</option>
                                    <option value="4">4th Year</option>
                                </select>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Room Number *</label>
                                <select
                                    name="roomNumber"
                                    value={formData.roomNumber}
                                    onChange={handleChange}
                                    required
                                    style={styles.input}
                                >
                                    <option value="">Select Room</option>
                                    {availableRooms.map(room => (
                                        <option key={room._id} value={room.roomNumber}>
                                            {room.roomNumber} - {room.availableBeds} bed(s) available
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div style={styles.formSection}>
                            <h3 style={styles.sectionTitle}>📞 Contact Information</h3>
                            
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Phone Number</label>
                                <input
                                    type="tel"
                                    name="phoneNumber"
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                    style={styles.input}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Parent Name</label>
                                <input
                                    type="text"
                                    name="parentName"
                                    value={formData.parentName}
                                    onChange={handleChange}
                                    placeholder="Enter parent's name"
                                    style={styles.input}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Parent Phone</label>
                                <input
                                    type="tel"
                                    name="parentPhone"
                                    value={formData.parentPhone}
                                    onChange={handleChange}
                                    placeholder="Enter parent's phone"
                                    style={styles.input}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Address</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter address"
                                    style={{ ...styles.input, minHeight: '80px' }}
                                    rows="3"
                                />
                            </div>
                        </div>
                    </div>

                    <div style={styles.buttonGroup}>
                        <button 
                            type="button" 
                            onClick={() => navigate('/students')} 
                            style={styles.cancelButton}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            style={styles.submitButton}
                            disabled={loading || availableRooms.length === 0}
                        >
                            {loading ? '⏳ Adding...' : '✅ Add Student'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '30px 20px'
    },
    header: {
        marginBottom: '30px'
    },
    title: {
        fontSize: '28px',
        color: '#2d3748',
        marginBottom: '10px'
    },
    subtitle: {
        color: '#718096',
        fontSize: '16px'
    },
    card: {
        background: 'white',
        borderRadius: '20px',
        padding: '30px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '30px'
    },
    formGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '30px'
    },
    formSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    sectionTitle: {
        color: '#2d3748',
        fontSize: '18px',
        marginBottom: '15px',
        paddingBottom: '10px',
        borderBottom: '2px solid #e2e8f0'
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '5px'
    },
    label: {
        color: '#4a5568',
        fontWeight: '600',
        fontSize: '14px'
    },
    input: {
        padding: '12px 16px',
        border: '2px solid #e2e8f0',
        borderRadius: '10px',
        fontSize: '14px',
        transition: 'all 0.3s ease',
        fontFamily: 'Poppins, sans-serif',
        outline: 'none',
        width: '100%'
    },
    buttonGroup: {
        display: 'flex',
        gap: '15px',
        justifyContent: 'flex-end',
        marginTop: '20px',
        paddingTop: '20px',
        borderTop: '1px solid #e2e8f0'
    },
    submitButton: {
        padding: '12px 30px',
        background: 'linear-gradient(135deg, #48bb78, #38a169)',
        color: 'white',
        border: 'none',
        borderRadius: '50px',
        fontSize: '15px',
        fontWeight: '600',
        cursor: 'pointer'
    },
    cancelButton: {
        padding: '12px 30px',
        background: '#e2e8f0',
        color: '#4a5568',
        border: 'none',
        borderRadius: '50px',
        fontSize: '15px',
        fontWeight: '600',
        cursor: 'pointer'
    },
    alertSuccess: {
        background: 'linear-gradient(135deg, #c6f6d5, #9ae6b4)',
        color: '#22543d',
        padding: '15px 20px',
        borderRadius: '12px',
        marginBottom: '20px',
        fontSize: '15px'
    },
    alertError: {
        background: 'linear-gradient(135deg, #fed7d7, #feb2b2)',
        color: '#742a2a',
        padding: '15px 20px',
        borderRadius: '12px',
        marginBottom: '20px',
        fontSize: '15px'
    }
};

export default AddStudent;