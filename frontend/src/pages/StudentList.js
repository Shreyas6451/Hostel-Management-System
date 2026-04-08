import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const StudentList = () => {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    
    // Edit Modal State
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [editFormData, setEditFormData] = useState({
        name: '',
        rollNumber: '',
        email: '',
        department: '',
        year: '',
        roomNumber: '',
        phoneNumber: '',
        parentName: '',
        parentPhone: '',
        address: ''
    });
    const [rooms, setRooms] = useState([]);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        fetchStudents();
        fetchRooms();
    }, []);

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/students/all', {
                headers: { 'x-auth-token': token }
            });
            setStudents(response.data.students || []);
            setLoading(false);
        } catch (err) {
            setError('Error fetching students');
            setLoading(false);
        }
    };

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

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to remove ${name} from hostel?`)) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`http://localhost:5000/api/students/delete/${id}`, {
                    headers: { 'x-auth-token': token }
                });
                toast.success(`✅ ${name} removed successfully!`, {
                    position: "top-center",
                    autoClose: 3000,
                });
                fetchStudents();
            } catch (err) {
                toast.error('❌ Error deleting student', {
                    position: "top-center",
                    autoClose: 3000,
                });
            }
        }
    };

    const openEditModal = (student) => {
        setSelectedStudent(student);
        setEditFormData({
            name: student.name || '',
            rollNumber: student.rollNumber || '',
            email: student.email || '',
            department: student.department || '',
            year: student.year || '',
            roomNumber: student.roomNumber || '',
            phoneNumber: student.phoneNumber || '',
            parentName: student.parentName || '',
            parentPhone: student.parentPhone || '',
            address: student.address || ''
        });
        setShowEditModal(true);
    };

    const closeEditModal = () => {
        setShowEditModal(false);
        setSelectedStudent(null);
        setEditFormData({
            name: '',
            rollNumber: '',
            email: '',
            department: '',
            year: '',
            roomNumber: '',
            phoneNumber: '',
            parentName: '',
            parentPhone: '',
            address: ''
        });
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditFormData({
            ...editFormData,
            [name]: value
        });
    };

    const handleUpdateStudent = async (e) => {
        e.preventDefault();
        
        if (!selectedStudent) return;
        
        setUpdating(true);
        
        try {
            const token = localStorage.getItem('token');
            
            // Prepare data for update
            const updateData = {
                name: editFormData.name,
                department: editFormData.department,
                year: editFormData.year,
                roomNumber: editFormData.roomNumber,
                phoneNumber: editFormData.phoneNumber,
                parentName: editFormData.parentName,
                parentPhone: editFormData.parentPhone,
                address: editFormData.address
            };
            
            const response = await axios.put(
                `http://localhost:5000/api/students/update/${selectedStudent._id}`,
                updateData,
                { headers: { 'x-auth-token': token } }
            );
            
            toast.success(`✅ Student updated successfully!`, {
                position: "top-center",
                autoClose: 3000,
            });
            
            closeEditModal();
            fetchStudents();
            fetchRooms(); // Refresh rooms as occupancy might have changed
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Error updating student';
            toast.error(`❌ ${errorMessage}`, {
                position: "top-center",
                autoClose: 4000,
            });
        } finally {
            setUpdating(false);
        }
    };

    const filteredStudents = students.filter(student => {
        const matchesSearch = 
            student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.roomNumber.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesDepartment = filterDepartment ? student.department === filterDepartment : true;
        
        return matchesSearch && matchesDepartment;
    });

    const departments = [...new Set(students.map(s => s.department))];
    
    // Get available rooms for dropdown (excluding current room if it's the same)
    const availableRooms = rooms.filter(room => {
        const availableBeds = room.totalCapacity - room.currentOccupancy;
        // If it's the student's current room, allow it (even if full)
        if (selectedStudent && room.roomNumber === selectedStudent.roomNumber) {
            return true;
        }
        return availableBeds > 0;
    });

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.loadingSpinner}></div>
                <p style={styles.loadingText}>Loading students...</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>📋 Student Directory</h1>
                    <p style={styles.subtitle}>Total Students: {students.length}</p>
                </div>
                <a href="/add-student" style={styles.addButton}>
                    ➕ Add New Student
                </a>
            </div>

            <div style={styles.filters}>
                <div style={styles.searchBox}>
                    <span style={styles.searchIcon}>🔍</span>
                    <input
                        type="text"
                        placeholder="Search by name, roll number, or room..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={styles.searchInput}
                    />
                </div>
                <select
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    style={styles.filterSelect}
                >
                    <option value="">All Departments</option>
                    {departments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                    ))}
                </select>
            </div>

            {error && <div style={styles.alertError}>{error}</div>}

            <div style={styles.card}>
                {filteredStudents.length > 0 ? (
                    <div style={styles.tableContainer}>
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.thLeft}>Name</th>
                                    <th style={styles.thCenter}>Roll Number</th>
                                    <th style={styles.thCenter}>Department</th>
                                    <th style={styles.thCenter}>Year</th>
                                    <th style={styles.thCenter}>Room</th>
                                    <th style={styles.thCenter}>Join Date</th>
                                    <th style={styles.thCenter}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.map((student) => (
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
                                            <span style={student.roomNumber === 'Not Assigned' ? styles.roomBadgePending : styles.roomBadge}>
                                                {student.roomNumber === 'Not Assigned' ? '⏳ Pending' : `${student.roomNumber}`}
                                            </span>
                                        </td>
                                        <td style={styles.tdCenter}>{new Date(student.joinDate).toLocaleDateString()}</td>
                                        <td style={styles.tdCenter}>
                                            <div style={styles.actionButtons}>
                                                <button 
                                                    style={styles.editButton}
                                                    onClick={() => openEditModal(student)}
                                                    title="Edit Student"
                                                >
                                                    ✏️ Edit
                                                </button>
                                                <button 
                                                    style={styles.deleteButton}
                                                    onClick={() => handleDelete(student._id, student.name)}
                                                    title="Remove Student"
                                                >
                                                    🗑️ Remove
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div style={styles.noData}>
                        <span style={styles.noDataIcon}>👥</span>
                        <h3>No students found</h3>
                        <p>Try adjusting your search or add a new student</p>
                    </div>
                )}
            </div>

            {/* Edit Student Modal */}
            {showEditModal && selectedStudent && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modal}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>✏️ Edit Student Details</h3>
                            <button 
                                style={styles.closeButton}
                                onClick={closeEditModal}
                                disabled={updating}
                            >
                                ✕
                            </button>
                        </div>
                        
                        <form onSubmit={handleUpdateStudent} style={styles.modalForm}>
                            <div style={styles.modalContent}>
                                <div style={styles.formGrid}>
                                    <div style={styles.formSection}>
                                        <h4 style={styles.formSectionTitle}>📋 Personal Information</h4>
                                        
                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>Full Name *</label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={editFormData.name}
                                                onChange={handleEditChange}
                                                required
                                                style={styles.input}
                                            />
                                        </div>

                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>Roll Number</label>
                                            <input
                                                type="text"
                                                value={editFormData.rollNumber}
                                                disabled
                                                style={{...styles.input, background: '#f7fafc', cursor: 'not-allowed'}}
                                            />
                                            <p style={styles.disabledHint}>Roll number cannot be changed</p>
                                        </div>

                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>Email</label>
                                            <input
                                                type="email"
                                                value={editFormData.email}
                                                disabled
                                                style={{...styles.input, background: '#f7fafc', cursor: 'not-allowed'}}
                                            />
                                            <p style={styles.disabledHint}>Email cannot be changed</p>
                                        </div>
                                    </div>

                                    <div style={styles.formSection}>
                                        <h4 style={styles.formSectionTitle}>🎓 Academic Information</h4>
                                        
                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>Department *</label>
                                            <select
                                                name="department"
                                                value={editFormData.department}
                                                onChange={handleEditChange}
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
                                                value={editFormData.year}
                                                onChange={handleEditChange}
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
                                                value={editFormData.roomNumber}
                                                onChange={handleEditChange}
                                                required
                                                style={styles.input}
                                            >
                                                <option value="">Select Room</option>
                                                {availableRooms.map(room => {
                                                    const availableBeds = room.totalCapacity - room.currentOccupancy;
                                                    const isCurrentRoom = selectedStudent && room.roomNumber === selectedStudent.roomNumber;
                                                    return (
                                                        <option key={room._id} value={room.roomNumber}>
                                                            {room.roomNumber} - {isCurrentRoom ? 'Current Room' : `${availableBeds} bed(s) available`}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                            <p style={styles.hint}>Changing room will automatically update occupancy</p>
                                        </div>
                                    </div>

                                    <div style={styles.formSection}>
                                        <h4 style={styles.formSectionTitle}>📞 Contact Information</h4>
                                        
                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>Phone Number</label>
                                            <input
                                                type="tel"
                                                name="phoneNumber"
                                                value={editFormData.phoneNumber}
                                                onChange={handleEditChange}
                                                placeholder="Enter phone number"
                                                style={styles.input}
                                            />
                                        </div>

                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>Parent/Guardian Name</label>
                                            <input
                                                type="text"
                                                name="parentName"
                                                value={editFormData.parentName}
                                                onChange={handleEditChange}
                                                placeholder="Enter parent's name"
                                                style={styles.input}
                                            />
                                        </div>

                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>Parent Phone</label>
                                            <input
                                                type="tel"
                                                name="parentPhone"
                                                value={editFormData.parentPhone}
                                                onChange={handleEditChange}
                                                placeholder="Enter parent's phone"
                                                style={styles.input}
                                            />
                                        </div>

                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>Address</label>
                                            <textarea
                                                name="address"
                                                value={editFormData.address}
                                                onChange={handleEditChange}
                                                placeholder="Enter address"
                                                style={{...styles.input, minHeight: '80px', resize: 'vertical'}}
                                                rows="3"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={styles.modalActions}>
                                <button 
                                    type="button" 
                                    style={styles.cancelButton}
                                    onClick={closeEditModal}
                                    disabled={updating}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    style={styles.saveButton}
                                    disabled={updating}
                                >
                                    {updating ? 'Saving...' : '💾 Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '1400px',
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
        background: 'linear-gradient(135deg, #48bb78, #38a169)',
        color: 'white',
        textDecoration: 'none',
        borderRadius: '50px',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        whiteSpace: 'nowrap'
    },
    filters: {
        display: 'flex',
        gap: '15px',
        marginBottom: '30px',
        flexWrap: 'wrap'
    },
    searchBox: {
        flex: 1,
        minWidth: '250px',
        position: 'relative',
        display: 'flex',
        alignItems: 'center'
    },
    searchIcon: {
        position: 'absolute',
        left: '15px',
        color: '#a0aec0',
        fontSize: '16px',
        zIndex: 1
    },
    searchInput: {
        width: '100%',
        padding: '14px 14px 14px 45px',
        border: '2px solid #e2e8f0',
        borderRadius: '12px',
        fontSize: '15px',
        outline: 'none',
        background: 'white'
    },
    filterSelect: {
        padding: '14px 24px',
        border: '2px solid #e2e8f0',
        borderRadius: '12px',
        fontSize: '15px',
        outline: 'none',
        background: 'white',
        minWidth: '200px'
    },
    card: {
        background: 'white',
        borderRadius: '20px',
        padding: '30px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        overflowX: 'auto'
    },
    tableContainer: {
        overflowX: 'auto',
        width: '100%'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        minWidth: '800px'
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
    roomBadge: {
        padding: '4px 12px',
        background: '#fef3c7',
        borderRadius: '50px',
        color: '#92400e',
        fontSize: '13px',
        fontWeight: '600',
        display: 'inline-block'
    },
    roomBadgePending: {
        padding: '4px 12px',
        background: '#e2e8f0',
        borderRadius: '50px',
        color: '#4a5568',
        fontSize: '13px',
        fontWeight: '600',
        display: 'inline-block'
    },
    actionButtons: {
        display: 'flex',
        gap: '8px',
        justifyContent: 'center'
    },
    editButton: {
        padding: '6px 12px',
        background: 'linear-gradient(135deg, #4299e1, #3182ce)',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'all 0.3s ease'
    },
    deleteButton: {
        padding: '6px 12px',
        background: 'linear-gradient(135deg, #f56565, #c53030)',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'all 0.3s ease'
    },
    alertError: {
        background: 'linear-gradient(135deg, #fed7d7, #feb2b2)',
        color: '#742a2a',
        padding: '15px 20px',
        borderRadius: '12px',
        marginBottom: '20px'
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
        maxWidth: '900px',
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
        fontSize: '22px',
        fontWeight: '700',
        color: '#2d3748',
        margin: 0
    },
    closeButton: {
        background: 'none',
        border: 'none',
        fontSize: '24px',
        cursor: 'pointer',
        color: '#a0aec0',
        padding: '5px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'color 0.3s ease'
    },
    modalForm: {
        display: 'flex',
        flexDirection: 'column'
    },
    modalContent: {
        padding: '25px'
    },
    formGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '25px'
    },
    formSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    formSectionTitle: {
        fontSize: '16px',
        fontWeight: '600',
        color: '#2d3748',
        marginBottom: '5px',
        paddingBottom: '8px',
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
        fontSize: '13px'
    },
    input: {
        padding: '10px 12px',
        border: '2px solid #e2e8f0',
        borderRadius: '8px',
        fontSize: '14px',
        outline: 'none',
        fontFamily: 'Poppins, sans-serif',
        width: '100%',
        transition: 'border-color 0.3s ease'
    },
    hint: {
        color: '#718096',
        fontSize: '11px',
        marginTop: '2px',
        fontStyle: 'italic'
    },
    disabledHint: {
        color: '#a0aec0',
        fontSize: '11px',
        marginTop: '2px',
        fontStyle: 'italic'
    },
    modalActions: {
        display: 'flex',
        gap: '15px',
        justifyContent: 'flex-end',
        padding: '20px 25px',
        borderTop: '1px solid #e2e8f0',
        backgroundColor: '#f9fafb',
        borderRadius: '0 0 20px 20px'
    },
    cancelButton: {
        padding: '10px 24px',
        background: '#e2e8f0',
        color: '#4a5568',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease'
    },
    saveButton: {
        padding: '10px 24px',
        background: 'linear-gradient(135deg, #48bb78, #38a169)',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease'
    }
};

export default StudentList;