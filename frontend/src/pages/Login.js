import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const { login, error } = useAuth();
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
        
        console.log('Login - Submitting:', { email: formData.email });
        
        const result = await login(formData.email, formData.password);
        
        console.log('Login - Result:', result);
        
        if (result.success) {
            console.log('Login - Success, user role:', result.user.role);
            
            if (result.user.role === 'admin') {
                navigate('/admin/dashboard');
            } else if (result.user.role === 'student') {
                navigate('/student/dashboard');
            } else {
                navigate('/');
            }
        }
        
        setLoading(false);
    };

    // Add CSS styles dynamically
    const styles = `
        /* Login Page Styles */
        .login-container {
            min-height: calc(100vh - 200px);
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            width: 100%;
            box-sizing: border-box;
        }

        .login-card {
            width: 100%;
            max-width: 480px;
            margin: 20px auto;
        }

        .card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            border: 1px solid rgba(255,255,255,0.3);
        }

        .login-header {
            text-align: center;
            margin-bottom: 30px;
        }

        .login-icon {
            font-size: 64px;
            display: block;
            margin-bottom: 10px;
        }

        .login-title {
            font-size: 28px;
            color: #2d3748;
            margin-bottom: 5px;
            font-weight: 700;
        }

        .login-subtitle {
            color: #718096;
            font-size: 14px;
        }

        .login-error {
            background: linear-gradient(135deg, #fed7d7, #feb2b2);
            color: #742a2a;
            padding: 12px 16px;
            border-radius: 10px;
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 14px;
        }

        .login-error-icon {
            font-size: 16px;
        }

        .login-form {
            display: flex;
            flex-direction: column;
            gap: 20px;
        }

        .login-form-group {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .login-label {
            color: #4a5568;
            font-weight: 600;
            font-size: 14px;
        }

        .login-input-wrapper {
            position: relative;
            display: flex;
            align-items: center;
            width: 100%;
        }

        .login-input-icon {
            position: absolute;
            left: 16px;
            color: #a0aec0;
            font-size: 16px;
            z-index: 1;
            pointer-events: none;
        }

        .login-input {
            width: 100%;
            padding: 14px 14px 14px 48px;
            border: 2px solid #e2e8f0;
            border-radius: 12px;
            font-size: 15px;
            transition: all 0.3s ease;
            outline: none;
            font-family: 'Poppins', sans-serif;
            background-color: white;
            height: 52px;
            box-sizing: border-box;
        }

        .login-input:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .login-button {
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            border: none;
            padding: 14px;
            borderRadius: 12px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            margin-top: 10px;
            width: 100%;
            min-height: 52px;
        }

        .login-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 7px 20px rgba(102, 126, 234, 0.5);
        }

        .login-button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
        }

        .login-register-link {
            text-align: center;
            margin-top: 20px;
            color: #4a5568;
            font-size: 14px;
        }

        .login-link {
            color: #667eea;
            text-decoration: none;
            font-weight: 600;
            display: inline-block;
            padding: 4px 8px;
        }

        .login-link:hover {
            text-decoration: underline;
        }

        .demo-credentials {
            margin-top: 30px;
            padding: 20px;
            background: #f7fafc;
            border-radius: 12px;
            border: 1px dashed #cbd5e0;
        }

        .demo-title {
            color: #2d3748;
            margin-bottom: 15px;
            font-size: 15px;
            font-weight: 600;
        }

        .demo-row {
            display: flex;
            align-items: flex-start;
            gap: 12px;
            margin-bottom: 12px;
            font-size: 14px;
            flex-wrap: wrap;
        }

        .demo-role {
            font-weight: 600;
            color: #4a5568;
            min-width: 90px;
        }

        .demo-codes {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            flex: 1;
        }

        .demo-code {
            background: #edf2f7;
            padding: 6px 12px;
            border-radius: 8px;
            color: #4a5568;
            font-family: monospace;
            font-size: 13px;
            word-break: break-all;
        }

        /* Responsive Styles */
        @media (max-width: 768px) {
            .login-card {
                max-width: 450px;
            }
            
            .card {
                padding: 30px;
            }
            
            .login-icon {
                font-size: 56px;
            }
            
            .login-title {
                font-size: 26px;
            }
            
            .login-input {
                height: 50px;
            }
            
            .login-button {
                min-height: 50px;
            }
        }

        @media (max-width: 576px) {
            .login-container {
                padding: 15px;
            }
            
            .card {
                padding: 25px 20px;
                border-radius: 16px;
            }
            
            .login-icon {
                font-size: 48px;
            }
            
            .login-title {
                font-size: 24px;
            }
            
            .login-subtitle {
                font-size: 13px;
            }
            
            .login-input {
                height: 48px;
                font-size: 15px;
                padding-left: 45px;
            }
            
            .login-input-icon {
                left: 14px;
                font-size: 15px;
            }
            
            .login-button {
                min-height: 48px;
                font-size: 15px;
            }
            
            .demo-row {
                flex-direction: column;
                gap: 8px;
            }
            
            .demo-role {
                min-width: auto;
            }
            
            .demo-codes {
                width: 100%;
                flex-direction: column;
                gap: 8px;
            }
            
            .demo-code {
                width: 100%;
                text-align: center;
            }
        }

        @media (max-width: 480px) {
            .card {
                padding: 20px 16px;
            }
            
            .login-icon {
                font-size: 44px;
            }
            
            .login-title {
                font-size: 22px;
            }
            
            .login-input {
                height: 44px;
                font-size: 14px;
            }
            
            .login-button {
                min-height: 44px;
                font-size: 14px;
            }
        }

        @media (max-width: 360px) {
            .card {
                padding: 18px 14px;
            }
            
            .login-title {
                font-size: 20px;
            }
            
            .login-input {
                height: 42px;
                font-size: 13px;
            }
            
            .demo-code {
                font-size: 11px;
                padding: 6px 10px;
            }
        }

        @media (max-width: 250px) {
            .card {
                padding: 12px 10px;
            }
            
            .login-icon {
                font-size: 36px;
            }
            
            .login-title {
                font-size: 16px;
            }
            
            .login-subtitle {
                font-size: 11px;
            }
            
            .login-label {
                font-size: 11px;
            }
            
            .login-input {
                height: 38px;
                font-size: 12px;
                padding-left: 38px;
            }
            
            .login-input-icon {
                left: 10px;
                font-size: 12px;
            }
            
            .login-button {
                min-height: 38px;
                font-size: 12px;
            }
            
            .demo-title {
                font-size: 12px;
            }
            
            .demo-code {
                font-size: 10px;
                padding: 4px 8px;
            }
            
            .login-register-link {
                font-size: 11px;
            }
        }

        /* Animation */
        @keyframes fadeIn {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .card {
            animation: fadeIn 0.5s ease-in-out;
        }
    `;

    // Inject styles
    const styleSheet = document.createElement("style");
    styleSheet.textContent = styles;
    if (!document.querySelector("#login-styles")) {
        styleSheet.id = "login-styles";
        document.head.appendChild(styleSheet);
    }

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="card">
                    <div className="login-header">
                        <span className="login-icon">🏨</span>
                        <h1 className="login-title">Welcome Back!</h1>
                        <p className="login-subtitle">Login to Hostel Management System</p>
                    </div>

                    {error && (
                        <div className="login-error">
                            <span className="login-error-icon">❌</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="login-form-group">
                            <label className="login-label">Email Address</label>
                            <div className="login-input-wrapper">
                                <span className="login-input-icon">📧</span>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter your email"
                                    className="login-input"
                                />
                            </div>
                        </div>

                        <div className="login-form-group">
                            <label className="login-label">Password</label>
                            <div className="login-input-wrapper">
                                <span className="login-input-icon">🔒</span>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter your password"
                                    className="login-input"
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? (
                                <span>⏳ Logging in...</span>
                            ) : (
                                '🔐 Login'
                            )}
                        </button>
                    </form>

                    <div className="login-register-link">
                        Don't have an account?{' '}
                        <Link to="/register" className="login-link">
                            Register as Student
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;