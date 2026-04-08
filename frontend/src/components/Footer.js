import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn } from "react-icons/fa";

const Footer = () => {
    const currentYear = new Date().getFullYear();
    
    return (
        <footer style={styles.footer}>
            <div style={styles.container}>
                <div style={styles.content}>
                    <div style={styles.section}>
                        <h3 style={styles.logo}>🏨 Hostel Management System</h3>
                        <p style={styles.description}>
                            A complete solution for managing hostel operations, 
                            student records, and room allocations.
                        </p>
                    </div>
                    
                    <div style={styles.section}>
                        <h4 style={styles.title}>Quick Links</h4>
                        <ul style={styles.links}>
                            <li><Link to="/" style={styles.link}>Home</Link></li>
                            <li><Link to="/login" style={styles.link}>Login</Link></li>
                            <li><Link to="/register" style={styles.link}>Register</Link></li>
                        </ul>
                    </div>
                    
                    <div style={styles.section}>
                        <h4 style={styles.title}>Contact</h4>
                        <ul style={styles.contactList}>
                            <li style={styles.contactItem}>
                                <span style={styles.contactIcon}>📍</span>
                                <span>123 Hostel Street, Campus Area</span>
                            </li>
                            <li style={styles.contactItem}>
                                <span style={styles.contactIcon}>📞</span>
                                <span>+91 9834163476</span>
                            </li>
                            <li style={styles.contactItem}>
                                <span style={styles.contactIcon}>✉️</span>
                                <span>support@hostel.com</span>
                            </li>
                        </ul>
                    </div>
                    
                    <div style={styles.section}>
                        <h4 style={styles.title}>Follow Us</h4>
                        <div style={styles.socialLinks}>
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={styles.socialLink}>
                            <FaFacebookF />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" style={styles.socialLink}>
                            <FaTwitter />
                            </a>
                            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={styles.socialLink}>
                            <FaInstagram />
                            </a>
                            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" style={styles.socialLink}>
                            <FaLinkedinIn />
                            </a>
                        </div>
                        <p style={styles.copyright}>
                            © {currentYear} Hostel Management System.<br />
                            All rights reserved.
                        </p>
                    </div>
                </div>
                
                <div style={styles.bottomBar}>
                    <p style={styles.bottomText}>
                        Made By Shreyas Patil
                    </p>
                </div>
            </div>
        </footer>
    );
};

const styles = {
    footer: {
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        color: 'white',
        marginTop: '50px',
        padding: '50px 0 0 0',
        borderTop: '3px solid #667eea'
    },
    container: {
        maxWidth: '1300px',
        margin: '0 auto',
        padding: '0 20px',
        '@media (max-width: 768px)': {
            padding: '0 15px'
        }
    },
    content: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '40px',
        marginBottom: '40px',
        '@media (max-width: 992px)': {
            gap: '30px'
        },
        '@media (max-width: 768px)': {
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '25px'
        },
        '@media (max-width: 576px)': {
            gridTemplateColumns: '1fr',
            gap: '30px',
            textAlign: 'center'
        }
    },
    section: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
        '@media (max-width: 576px)': {
            alignItems: 'center'
        }
    },
    logo: {
        fontSize: '22px',
        fontWeight: '700',
        marginBottom: '10px',
        background: 'linear-gradient(135deg, #fff, #e0e7ff)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        '@media (max-width: 768px)': {
            fontSize: '20px'
        },
        '@media (max-width: 576px)': {
            fontSize: '18px'
        }
    },
    description: {
        color: '#a0aec0',
        fontSize: '14px',
        lineHeight: '1.6',
        margin: 0,
        '@media (max-width: 576px)': {
            fontSize: '13px',
            maxWidth: '300px'
        }
    },
    title: {
        fontSize: '18px',
        fontWeight: '600',
        marginBottom: '15px',
        color: 'white',
        '@media (max-width: 768px)': {
            fontSize: '16px'
        }
    },
    links: {
        listStyle: 'none',
        padding: 0,
        margin: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        '@media (max-width: 576px)': {
            alignItems: 'center'
        }
    },
    link: {
        color: '#a0aec0',
        textDecoration: 'none',
        fontSize: '14px',
        transition: 'color 0.3s ease',
        display: 'inline-block',
        '@media (max-width: 576px)': {
            fontSize: '13px'
        }
    },
    contactList: {
        listStyle: 'none',
        padding: 0,
        margin: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        '@media (max-width: 576px)': {
            alignItems: 'center'
        }
    },
    contactItem: {
        color: '#a0aec0',
        fontSize: '14px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        '@media (max-width: 576px)': {
            fontSize: '13px',
            justifyContent: 'center'
        }
    },
    contactIcon: {
        fontSize: '16px'
    },
    socialLinks: {
        display: 'flex',
        gap: '15px',
        marginBottom: '20px',
        '@media (max-width: 576px)': {
            justifyContent: 'center'
        }
    },
    socialLink: {
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.1)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textDecoration: 'none',
        fontSize: '20px',
        transition: 'all 0.3s ease',
        '@media (max-width: 576px)': {
            width: '35px',
            height: '35px',
            fontSize: '18px'
        }
    },
    copyright: {
        color: '#718096',
        fontSize: '13px',
        lineHeight: '1.6',
        margin: 0,
        '@media (max-width: 576px)': {
            fontSize: '12px'
        }
    },
    bottomBar: {
        borderTop: '1px solid rgba(255,255,255,0.1)',
        padding: '20px 0',
        textAlign: 'center'
    },
    bottomText: {
        color: '#a0aec0',
        fontSize: '13px',
        margin: 0,
        '@media (max-width: 576px)': {
            fontSize: '12px'
        }
    }
};

export default Footer;