import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AddStudent from './pages/AddStudent';
import StudentList from './pages/StudentList';
import AddRoom from './pages/AddRoom';
import RoomList from './pages/RoomList';
import UnassignedStudents from './pages/UnassignedStudents';

// Student Pages
import StudentDashboard from './pages/StudentDashboard';

// ScrollToTop component
const ScrollToTop = () => {
    const { pathname } = useLocation();

    React.useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'smooth'
        });
    }, [pathname]);

    return null;
};

const AppContent = () => {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.loadingSpinner}></div>
                <p style={styles.loadingText}>Loading...</p>
            </div>
        );
    }

    return (
        <Router>
            <ScrollToTop />
            <div style={styles.app}>
                <Navbar />
                <div style={styles.mainContent}>
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={
                            !isAuthenticated ? <Login /> : <Navigate to={`/${user?.role}/dashboard`} />
                        } />
                        <Route path="/register" element={
                            !isAuthenticated ? <Register /> : <Navigate to={`/${user?.role}/dashboard`} />
                        } />

                        {/* Admin Routes */}
                        <Route path="/admin/dashboard" element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        } />
                        <Route path="/add-student" element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AddStudent />
                            </ProtectedRoute>
                        } />
                        <Route path="/students" element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <StudentList />
                            </ProtectedRoute>
                        } />
                        <Route path="/assign-room" element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <UnassignedStudents />
                            </ProtectedRoute>
                        } />
                        <Route path="/add-room" element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AddRoom />
                            </ProtectedRoute>
                        } />
                        <Route path="/rooms" element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <RoomList />
                            </ProtectedRoute>
                        } />

                        {/* Student Routes */}
                        <Route path="/student/dashboard" element={
                            <ProtectedRoute allowedRoles={['student']}>
                                <StudentDashboard />
                            </ProtectedRoute>
                        } />

                        {/* Catch all - redirect to home */}
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </div>
                <Footer />
            </div>
            <ToastContainer
                position="top-center"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
                style={{ 
                    width: 'auto', 
                    maxWidth: '500px',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)'
                }}
            />
        </Router>
    );
};

const styles = {
    app: {
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        width: '100%',
        overflowX: 'hidden',
        margin: 0,
        padding: 0
    },
    mainContent: {
        flex: '1',
        width: '100%',
        marginTop: '80px',
        padding: '20px',
        boxSizing: 'border-box'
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
    }
};

function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

export default App;