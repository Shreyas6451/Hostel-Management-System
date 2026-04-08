import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        
        if (token && savedUser) {
            try {
                const parsedUser = JSON.parse(savedUser);
                setUser(parsedUser);
                axios.defaults.headers.common['x-auth-token'] = token;
                toast.info('👋 Welcome back!', {
                    position: "top-center",
                    autoClose: 2000,
                });
            } catch (err) {
                console.error('Error parsing saved user:', err);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
        
        setLoading(false);
    }, []);

    const register = async (studentData) => {
        try {
            setError(null);
            console.log('📝 Sending registration data:', studentData);
            
            const response = await axios.post('http://localhost:5000/api/auth/register/student', studentData);

            console.log('✅ Registration response:', response.data);
            
            toast.success('🎉 Registration Successful! Please login to continue.', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            
            return { success: true, message: response.data.message };
        } catch (error) {
            console.error('❌ Registration error details:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status
            });
            
            const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
            setError(errorMessage);
            toast.error(`❌ ${errorMessage}`, {
                position: "top-center",
                autoClose: 4000,
            });
            return { success: false, error: errorMessage };
        }
    };

    const login = async (email, password) => {
        try {
            setError(null);
            console.log('🔐 Login attempt:', { email });
            
            const response = await axios.post('http://localhost:5000/api/auth/login', {
                email,
                password
            });

            console.log('✅ Login response:', response.data);

            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            
            axios.defaults.headers.common['x-auth-token'] = token;
            
            setUser(user);
            
            toast.success(`✅ Welcome back, ${user.name}!`, {
                position: "top-center",
                autoClose: 3000,
            });
            
            return { success: true, user };
        } catch (error) {
            console.error('❌ Login error:', error.response?.data || error.message);
            const errorMessage = error.response?.data?.message || 'Login failed';
            setError(errorMessage);
            toast.error(`❌ ${errorMessage}`, {
                position: "top-center",
                autoClose: 4000,
            });
            return { success: false, error: errorMessage };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['x-auth-token'];
        setUser(null);
        toast.info('👋 Logged out successfully!', {
            position: "top-center",
            autoClose: 2000,
        });
    };

    const value = {
        user,
        loading,
        error,
        register,
        login,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isStudent: user?.role === 'student'
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};