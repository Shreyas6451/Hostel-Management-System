import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { isAuthenticated, user, loading } = useAuth();

    console.log('ProtectedRoute - Check:', {
        path: window.location.pathname,
        isAuthenticated,
        userRole: user?.role,
        allowedRoles,
        user: user
    });

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.loadingSpinner}></div>
                <p style={styles.loadingText}>Loading...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        console.log('ProtectedRoute - Not authenticated, redirecting to login');
        return <Navigate to="/login" replace />;
    }

    // If no specific roles required, allow access
    if (!allowedRoles || allowedRoles.length === 0) {
        return children;
    }

    // Check if user's role is allowed
    if (!allowedRoles.includes(user?.role)) {
        console.log('ProtectedRoute - Role not allowed, redirecting to appropriate dashboard');
        // Redirect to appropriate dashboard based on role
        if (user?.role === 'admin') {
            return <Navigate to="/admin/dashboard" replace />;
        } else if (user?.role === 'student') {
            return <Navigate to="/student/dashboard" replace />;
        } else {
            return <Navigate to="/" replace />;
        }
    }

    return children;
};

const styles = {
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

export default ProtectedRoute;