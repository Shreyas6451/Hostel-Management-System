import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768);
            if (window.innerWidth > 768) {
                setIsMenuOpen(false);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setIsMenuOpen(false);
        window.scrollTo(0, 0);
    };

    const isActive = (path) => {
        return location.pathname === path;
    };

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    const handleNavClick = () => {
        setIsMenuOpen(false);
        window.scrollTo(0, 0);
    };

    // Check if current page is home page or login page
    const isHomeOrLoginPage = location.pathname === '/' || location.pathname === '/login';

    // Public Navbar (for home and login pages) - Right aligned
    if (!isAuthenticated || isHomeOrLoginPage) {
        return (
            <nav style={styles.navbar}>
                <div style={styles.container}>
                    <div style={styles.logoContainer}>
                        <span style={styles.logoIcon}>🏨</span>
                        <Link to="/" style={styles.logo} onClick={handleNavClick}>
                            Hostel Management
                        </Link>
                    </div>

                    <button 
                        style={{
                            ...styles.menuButton,
                            display: isMobile ? 'block' : 'none'
                        }} 
                        onClick={toggleMenu}
                    >
                        {isMenuOpen ? '✕' : '☰'}
                    </button>

                    {/* Home and Login pages - Right aligned */}
                    <ul 
                        style={{
                            ...styles.navLinks,
                            justifyContent: 'flex-end',
                            ...(isMobile ? {
                                display: isMenuOpen ? 'flex' : 'none',
                                position: 'absolute',
                                top: '70px',
                                left: 0,
                                right: 0,
                                flexDirection: 'column',
                                background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
                                padding: '20px',
                                gap: '10px',
                                borderTop: '1px solid rgba(255,255,255,0.1)',
                                borderBottom: '1px solid rgba(255,255,255,0.1)',
                                zIndex: 1000
                            } : {
                                display: 'flex',
                                alignItems: 'center'
                            })
                        }}
                    >
                        <li style={isMobile ? { width: '100%' } : {}}>
                            <Link 
                                to="/" 
                                style={{
                                    ...styles.link,
                                    ...(isMobile ? styles.mobileLink : {}),
                                    ...(isActive('/') ? styles.activeLink : {})
                                }}
                                onClick={handleNavClick}
                            >
                                <span style={styles.linkIcon}>🏠</span>
                                Home
                            </Link>
                        </li>
                        <li style={isMobile ? { width: '100%' } : {}}>
                            <Link 
                                to="/login" 
                                style={{
                                    ...styles.link,
                                    ...(isMobile ? styles.mobileLink : {}),
                                    ...(isActive('/login') ? styles.activeLink : {})
                                }}
                                onClick={handleNavClick}
                            >
                                <span style={styles.linkIcon}>🔐</span>
                                Login
                            </Link>
                        </li>
                    </ul>
                </div>
            </nav>
        );
    }

    // Authenticated Navbar (with user role) - Right aligned for dashboard pages
    return (
        <nav style={styles.navbar}>
            <div style={styles.container}>
                <div style={styles.logoContainer}>
                    <span style={styles.logoIcon}>🏨</span>
                    <Link 
                        to={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} 
                        style={styles.logo}
                        onClick={handleNavClick}
                    >
                        Hostel Management
                    </Link>
                </div>

                <button 
                    style={{
                        ...styles.menuButton,
                        display: isMobile ? 'block' : 'none'
                    }} 
                    onClick={toggleMenu}
                >
                    {isMenuOpen ? '✕' : '☰'}
                </button>

                {/* Authenticated pages - Right aligned */}
                <ul 
                    style={{
                        ...styles.navLinks,
                        justifyContent: 'flex-end',
                        ...(isMobile ? {
                            display: isMenuOpen ? 'flex' : 'none',
                            position: 'absolute',
                            top: '70px',
                            left: 0,
                            right: 0,
                            flexDirection: 'column',
                            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
                            padding: '20px',
                            gap: '10px',
                            borderTop: '1px solid rgba(255,255,255,0.1)',
                            borderBottom: '1px solid rgba(255,255,255,0.1)',
                            zIndex: 1000
                        } : {
                            display: 'flex',
                            alignItems: 'center'
                        })
                    }}
                >
                    {user?.role === 'admin' ? (
                        // Admin Navigation Links with Logout at the end
                        <>
                            <li>
                                <Link 
                                    to="/admin/dashboard" 
                                    style={{
                                        ...styles.link,
                                        ...(isMobile ? styles.mobileLink : {}),
                                        ...(isActive('/admin/dashboard') ? styles.activeLink : {})
                                    }}
                                    onClick={handleNavClick}
                                >
                                    <span style={styles.linkIcon}>📊</span>
                                    Dashboard
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/add-student" 
                                    style={{
                                        ...styles.link,
                                        ...(isMobile ? styles.mobileLink : {}),
                                        ...(isActive('/add-student') ? styles.activeLink : {})
                                    }}
                                    onClick={handleNavClick}
                                >
                                    <span style={styles.linkIcon}>➕</span>
                                    Add Student
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/students" 
                                    style={{
                                        ...styles.link,
                                        ...(isMobile ? styles.mobileLink : {}),
                                        ...(isActive('/students') ? styles.activeLink : {})
                                    }}
                                    onClick={handleNavClick}
                                >
                                    <span style={styles.linkIcon}>📋</span>
                                    Students
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/add-room" 
                                    style={{
                                        ...styles.link,
                                        ...(isMobile ? styles.mobileLink : {}),
                                        ...(isActive('/add-room') ? styles.activeLink : {})
                                    }}
                                    onClick={handleNavClick}
                                >
                                    <span style={styles.linkIcon}>🏢</span>
                                    Add Room
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/rooms" 
                                    style={{
                                        ...styles.link,
                                        ...(isMobile ? styles.mobileLink : {}),
                                        ...(isActive('/rooms') ? styles.activeLink : {})
                                    }}
                                    onClick={handleNavClick}
                                >
                                    <span style={styles.linkIcon}>🛏️</span>
                                    Rooms
                                </Link>
                            </li>
                            {/* Logout as a list item at the end */}
                            <li>
                                <button 
                                    onClick={handleLogout} 
                                    style={styles.logoutButton}
                                >
                                    <span style={styles.linkIcon}>🚪</span>
                                    Logout
                                </button>
                            </li>
                        </>
                    ) : (
                        // Student Navigation Links with Logout at the end
                        <>
                            <li>
                                <Link 
                                    to="/student/dashboard" 
                                    style={{
                                        ...styles.link,
                                        ...(isMobile ? styles.mobileLink : {}),
                                        ...(isActive('/student/dashboard') ? styles.activeLink : {})
                                    }}
                                    onClick={handleNavClick}
                                >
                                    <span style={styles.linkIcon}>📊</span>
                                    Dashboard
                                </Link>
                            </li>
                            {/* Logout as a list item at the end */}
                            <li>
                                <button 
                                    onClick={handleLogout} 
                                    style={styles.logoutButton}
                                >
                                    <span style={styles.linkIcon}>🚪</span>
                                    Logout
                                </button>
                            </li>
                        </>
                    )}
                </ul>
            </div>
        </nav>
    );
};

const styles = {
    navbar: {
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        padding: '15px 0',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        borderBottom: '3px solid #667eea',
        width: '100%'
    },
    container: {
        maxWidth: '1300px',
        margin: '0 auto',
        padding: '0 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        position: 'relative'
    },
    logoContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        zIndex: 1001
    },
    logoIcon: {
        fontSize: '28px'
    },
    logo: {
        fontSize: '20px',
        fontWeight: '700',
        color: 'white',
        textDecoration: 'none',
        background: 'linear-gradient(135deg, #fff, #e0e7ff)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent'
    },
    menuButton: {
        background: 'rgba(255,255,255,0.1)',
        border: '1px solid rgba(255,255,255,0.2)',
        borderRadius: '10px',
        padding: '12px 18px',
        fontSize: '24px',
        color: 'white',
        cursor: 'pointer',
        zIndex: 1001,
        display: 'none',
        boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
    },
    navLinks: {
        display: 'flex',
        listStyle: 'none',
        gap: '10px',
        margin: 0,
        padding: 0,
        flex: 1
    },
    link: {
        color: 'white',
        textDecoration: 'none',
        padding: '8px 16px',
        borderRadius: '50px',
        transition: 'all 0.3s ease',
        fontSize: '14px',
        fontWeight: '500',
        background: 'rgba(255,255,255,0.1)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.2)',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        whiteSpace: 'nowrap'
    },
    mobileLink: {
        width: '100%',
        justifyContent: 'center',
        padding: '12px',
        fontSize: '16px',
        whiteSpace: 'normal'
    },
    linkIcon: {
        fontSize: '16px'
    },
    activeLink: {
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        border: '1px solid rgba(255,255,255,0.5)',
        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
    },
    logoutButton: {
        padding: '8px 20px',
        background: 'rgba(229, 62, 62, 0.9)',
        color: 'white',
        border: 'none',
        borderRadius: '50px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.2)',
        transition: 'all 0.3s ease',
        minWidth: '100px',
        justifyContent: 'center',
        whiteSpace: 'nowrap'
    }
};

const styleSheet = document.createElement("style");
styleSheet.textContent = `
    @media (max-width: 1024px) {
        .nav-links {
            gap: 5px !important;
        }
        
        .link {
            padding: 6px 12px !important;
            font-size: 13px !important;
        }
        
        .logout-button {
            min-width: 80px !important;
            padding: 6px 15px !important;
            font-size: 13px !important;
        }
    }
    
    @media (max-width: 768px) {
        .nav-links {
            width: 100%;
            animation: slideDown 0.3s ease;
            flex-direction: column !important;
            align-items: stretch !important;
        }
        
        .link {
            width: 100%;
            justify-content: center;
        }
        
        .logout-button {
            width: 100%;
            justify-content: center;
        }
        
        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translateY(-10px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    }
    
    @media (max-width: 576px) {
        .container {
            padding: 0 15px !important;
        }
        
        .logo-icon {
            font-size: 24px !important;
        }
        
        .logo {
            font-size: 16px !important;
        }
        
        .menu-button {
            padding: 10px 15px !important;
            font-size: 22px !important;
        }
    }

    /* Hover effect for logout button */
    .logout-button:hover {
        background: rgba(229, 62, 62, 1) !important;
        transform: scale(1.05);
    }
`;
document.head.appendChild(styleSheet);

export default Navbar;