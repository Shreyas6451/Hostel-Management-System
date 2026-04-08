import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const AddRoom = () => {
    const [formData, setFormData] = useState({
        roomNumber: '',
        totalCapacity: '2'
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:5000/api/rooms/add', {
                ...formData,
                totalCapacity: parseInt(formData.totalCapacity)
            }, {
                headers: { 'x-auth-token': token }
            });
            
            toast.success(`✅ ${response.data.message}`, {
                position: "top-center",
                autoClose: 3000,
            });
            
            setFormData({
                roomNumber: '',
                totalCapacity: '2'
            });
            
            setTimeout(() => {
                navigate('/rooms');
            }, 2000);
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Error adding room';
            toast.error(`❌ ${errorMessage}`, {
                position: "top-center",
                autoClose: 4000,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2 style={styles.title}>🛏️ Add New Room</h2>
                <p style={styles.subtitle}>Create a new room in the hostel</p>
            </div>

            <div style={styles.card}>
                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Room Number *</label>
                        <input
                            type="text"
                            name="roomNumber"
                            value={formData.roomNumber}
                            onChange={handleChange}
                            required
                            placeholder="e.g., A101, B205, C303"
                            style={styles.input}
                        />
                        <p style={styles.hint}>Format: Block + Room Number (e.g., A101)</p>
                    </div>
                    
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Room Capacity *</label>
                        <select
                            name="totalCapacity"
                            value={formData.totalCapacity}
                            onChange={handleChange}
                            required
                            style={styles.input}
                        >
                            <option value="1">1 Person (Single Room) 🛏️</option>
                            <option value="2">2 Persons (Double Room) 🛏️🛏️</option>
                            <option value="3">3 Persons (Triple Room) 🛏️🛏️🛏️</option>
                            <option value="4">4 Persons (Quad Room) 🛏️🛏️🛏️🛏️</option>
                        </select>
                    </div>

                    <div style={styles.preview}>
                        <h4 style={styles.previewTitle}>Room Preview</h4>
                        <div style={styles.previewCard}>
                            <div style={styles.previewHeader}>
                                <span style={styles.previewIcon}>🏢</span>
                                <span style={styles.previewRoom}>
                                    {formData.roomNumber || 'A101'}
                                </span>
                            </div>
                            <div style={styles.previewDetails}>
                                <div style={styles.previewDetail}>
                                    <span>Capacity:</span>
                                    <strong>{formData.totalCapacity} Beds</strong>
                                </div>
                                <div style={styles.previewDetail}>
                                    <span>Type:</span>
                                    <strong>
                                        {formData.totalCapacity === '1' && 'Single'}
                                        {formData.totalCapacity === '2' && 'Double'}
                                        {formData.totalCapacity === '3' && 'Triple'}
                                        {formData.totalCapacity === '4' && 'Quad'}
                                    </strong>
                                </div>
                                <div style={styles.previewDetail}>
                                    <span>Status:</span>
                                    <span style={styles.previewStatus}>Available</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style={styles.buttonGroup}>
                        <button 
                            type="button" 
                            onClick={() => navigate('/rooms')} 
                            style={styles.cancelButton}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            style={styles.submitButton}
                            disabled={loading}
                        >
                            {loading ? '⏳ Adding...' : '➕ Add Room'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '600px',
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
        color: '#f0ec12',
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
        gap: '25px'
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    },
    label: {
        color: '#4a5568',
        fontWeight: '600',
        fontSize: '15px'
    },
    input: {
        padding: '14px 18px',
        border: '2px solid #e2e8f0',
        borderRadius: '12px',
        fontSize: '15px',
        transition: 'all 0.3s ease',
        fontFamily: 'Poppins, sans-serif',
        outline: 'none',
        width: '100%'
    },
    hint: {
        color: '#a0aec0',
        fontSize: '13px',
        marginTop: '4px'
    },
    preview: {
        marginTop: '10px'
    },
    previewTitle: {
        color: '#2d3748',
        fontSize: '16px',
        marginBottom: '15px'
    },
    previewCard: {
        background: '#f7fafc',
        borderRadius: '15px',
        padding: '20px',
        border: '2px dashed #cbd5e0'
    },
    previewHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '15px',
        paddingBottom: '15px',
        borderBottom: '1px solid #e2e8f0'
    },
    previewIcon: {
        fontSize: '24px'
    },
    previewRoom: {
        fontSize: '20px',
        fontWeight: '700',
        color: '#2d3748'
    },
    previewDetails: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    previewDetail: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: '#4a5568'
    },
    previewStatus: {
        padding: '4px 12px',
        background: '#c6f6d5',
        color: '#22543d',
        borderRadius: '50px',
        fontSize: '13px',
        fontWeight: '600'
    },
    buttonGroup: {
        display: 'flex',
        gap: '15px',
        marginTop: '20px'
    },
    submitButton: {
        flex: 1,
        padding: '14px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        fontSize: '16px',
        fontWeight: '600',
        cursor: 'pointer'
    },
    cancelButton: {
        padding: '14px 30px',
        background: '#e2e8f0',
        color: '#4a5568',
        border: 'none',
        borderRadius: '12px',
        fontSize: '16px',
        fontWeight: '600',
        cursor: 'pointer'
    }
};

export default AddRoom;