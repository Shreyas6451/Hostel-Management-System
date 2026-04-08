import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div style={styles.container}>
            {/* Hero Section */}
            <div style={styles.hero}>
                <div style={styles.heroContent}>
                    <span style={styles.welcomeText}>Welcome to</span>
                    <h1 style={styles.heroTitle}>
                        <span style={styles.highlight}>Hostel Management</span>
                        <span style={styles.highlight}>System</span>
                    </h1>
                    <p style={styles.heroSubtitle}>
                        A complete digital solution for managing hostel operations efficiently
                    </p>
                    <div style={styles.heroButtons}>
                        <Link to="/login" style={styles.primaryButton}>
                            <span style={styles.buttonIcon}>🔐</span>
                            Login
                        </Link>
                        <Link to="/register" style={styles.secondaryButton}>
                            <span style={styles.buttonIcon}>📝</span>
                            Register
                        </Link>
                    </div>
                </div>
                <div style={styles.heroImage}>
                    <span style={styles.heroEmoji}>🏨</span>
                </div>
            </div>

            {/* Features Section */}
            <div style={styles.features}>
                <h2 style={styles.sectionTitle}>✨ Key Features</h2>
                <div style={styles.featureGrid}>
                    <div style={styles.featureCard}>
                        <div style={styles.featureIcon}>👨‍🎓</div>
                        <h3 style={styles.featureTitle}>Student Management</h3>
                        <p style={styles.featureDescription}>
                            Easily manage student records, track attendance, and maintain profiles
                        </p>
                    </div>
                    <div style={styles.featureCard}>
                        <div style={styles.featureIcon}>🛏️</div>
                        <h3 style={styles.featureTitle}>Room Allocation</h3>
                        <p style={styles.featureDescription}>
                            Smart room assignment with real-time availability tracking
                        </p>
                    </div>
                    <div style={styles.featureCard}>
                        <div style={styles.featureIcon}>📊</div>
                        <h3 style={styles.featureTitle}>Dashboard</h3>
                        <p style={styles.featureDescription}>
                            Interactive dashboards for admins and students
                        </p>
                    </div>
                    <div style={styles.featureCard}>
                        <div style={styles.featureIcon}>🔐</div>
                        <h3 style={styles.featureTitle}>Secure Login</h3>
                        <p style={styles.featureDescription}>
                            Role-based authentication for admin and students
                        </p>
                    </div>
                    <div style={styles.featureCard}>
                        <div style={styles.featureIcon}>📱</div>
                        <h3 style={styles.featureTitle}>Responsive Design</h3>
                        <p style={styles.featureDescription}>
                            Works perfectly on all devices - desktop, tablet, mobile
                        </p>
                    </div>
                    <div style={styles.featureCard}>
                        <div style={styles.featureIcon}>🚀</div>
                        <h3 style={styles.featureTitle}>Real-time Updates</h3>
                        <p style={styles.featureDescription}>
                            Instant updates on room availability and allocations
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats Section */}
            <div style={styles.stats}>
                <div style={styles.statCard}>
                    <span style={styles.statNumber}>500+</span>
                    <span style={styles.statLabel}>Students</span>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statNumber}>100+</span>
                    <span style={styles.statLabel}>Rooms</span>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statNumber}>24/7</span>
                    <span style={styles.statLabel}>Support</span>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statNumber}>99.9%</span>
                    <span style={styles.statLabel}>Uptime</span>
                </div>
            </div>

            {/* CTA Section */}
            <div style={styles.cta}>
                <h2 style={styles.ctaTitle}>Ready to get started?</h2>
                <p style={styles.ctaText}>
                    Join our hostel management system today and streamline your operations
                </p>
                <Link to="/register" style={styles.ctaButton}>
                    Register Now →
                </Link>
            </div>
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '1300px',
        margin: '0 auto',
        padding: '30px 20px',
        width: '100%',
        boxSizing: 'border-box'
    },
    hero: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'white',
        borderRadius: '30px',
        padding: '40px',
        marginBottom: '80px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
        gap: '40px',
        flexWrap: 'wrap'
    },
    heroContent: {
        flex: '1',
        minWidth: '300px'
    },
    welcomeText: {
        fontSize: '20px',
        color: '#4a5568',
        fontWeight: '500',
        display: 'block',
        marginBottom: '5px'
    },
    heroTitle: {
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        margin: '0 0 15px 0'
    },
    highlight: {
        fontSize: '42px',
        fontWeight: '800',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        lineHeight: '1.2'
    },
    heroSubtitle: {
        fontSize: '18px',
        color: '#718096',
        lineHeight: '1.6',
        marginBottom: '24px',
        maxWidth: '500px'
    },
    heroButtons: {
        display: 'flex',
        gap: '16px',
        flexWrap: 'wrap'
    },
    buttonIcon: {
        fontSize: '18px'
    },
    primaryButton: {
        padding: '14px 32px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        textDecoration: 'none',
        borderRadius: '50px',
        fontWeight: '600',
        fontSize: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
    },
    secondaryButton: {
        padding: '14px 32px',
        background: 'white',
        color: '#667eea',
        textDecoration: 'none',
        borderRadius: '50px',
        fontWeight: '600',
        fontSize: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        border: '2px solid #667eea',
        transition: 'all 0.3s ease'
    },
    heroImage: {
        flex: '0 0 auto',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    },
    heroEmoji: {
        fontSize: '180px',
        lineHeight: 1
    },
    features: {
        marginBottom: '80px'
    },
    sectionTitle: {
        fontSize: '36px',
        color: '#2d3748',
        textAlign: 'center',
        marginBottom: '50px',
        fontWeight: '700'
    },
    featureGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '30px'
    },
    featureCard: {
        background: 'white',
        padding: '40px 30px',
        borderRadius: '20px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
        textAlign: 'center',
        transition: 'transform 0.3s ease'
    },
    featureIcon: {
        fontSize: '48px',
        marginBottom: '20px'
    },
    featureTitle: {
        fontSize: '20px',
        color: '#2d3748',
        marginBottom: '15px',
        fontWeight: '600'
    },
    featureDescription: {
        fontSize: '14px',
        color: '#718096',
        lineHeight: '1.6',
        margin: 0
    },
    stats: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '30px',
        marginBottom: '80px',
        padding: '40px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        borderRadius: '30px',
        color: 'white'
    },
    statCard: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px'
    },
    statNumber: {
        fontSize: '48px',
        fontWeight: '700'
    },
    statLabel: {
        fontSize: '16px',
        opacity: 0.9
    },
    cta: {
        textAlign: 'center',
        padding: '60px',
        background: 'white',
        borderRadius: '30px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
    },
    ctaTitle: {
        fontSize: '36px',
        color: '#2d3748',
        marginBottom: '20px',
        fontWeight: '700'
    },
    ctaText: {
        fontSize: '18px',
        color: '#718096',
        marginBottom: '30px'
    },
    ctaButton: {
        display: 'inline-block',
        padding: '16px 40px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        textDecoration: 'none',
        borderRadius: '50px',
        fontWeight: '600',
        fontSize: '18px',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
    }
};

export default Home;