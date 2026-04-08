import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        rollNumber: '',
        department: '',
        year: '1',
        phoneNumber: '',
        parentName: '',
        parentPhone: '',
        address: ''
    });
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);
    const [fieldErrors, setFieldErrors] = useState({});
    const [passwordStrength, setPasswordStrength] = useState({
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false,
        minLength: false
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { register, error } = useAuth();
    const navigate = useNavigate();

    // Scroll to top when step changes
    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }, [step]);

    // List of valid domain names (commonly used email providers)
    const validDomains = [
        // Major email providers
        'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com',
        'protonmail.com', 'mail.com', 'icloud.com', 'me.com', 'mac.com',
        'live.com', 'msn.com', 'yandex.com', 'yandex.ru', 'mail.ru',
        
        // Educational institutions
        'edu.in', 'ac.in', 'edu', 'ac.uk', 'edu.au',
        
        // Common business domains
        'company.com', 'business.com', 'enterprise.com',
        
        // Country-specific
        'co.uk', 'org.uk', 'gov.uk', 'co.in', 'gov.in', 'co.au',
        'com.au', 'org.au', 'com.sg', 'com.my', 'com.ph',
        
        // Tech companies
        'google.com', 'microsoft.com', 'apple.com', 'amazon.com',
        'facebook.com', 'twitter.com', 'linkedin.com', 'github.com'
    ];

    // Known valid TLDs
    const validTLDs = [
        'com', 'org', 'net', 'edu', 'gov', 'mil', 'int',
        'co', 'io', 'ai', 'app', 'dev', 'tech', 'online',
        'store', 'blog', 'me', 'tv', 'info', 'biz', 'name',
        'pro', 'aero', 'asia', 'cat', 'coop', 'jobs', 'mobi',
        'museum', 'tel', 'travel', 'xxx',
        // Country codes
        'us', 'uk', 'ca', 'au', 'de', 'fr', 'jp', 'cn', 'in', 'br',
        'ru', 'za', 'mx', 'kr', 'sg', 'hk', 'nz', 'ie', 'il', 'ae',
        'sa', 'qa', 'kw', 'pk', 'bd', 'lk', 'np', 'th', 'vn', 'my',
        'ph', 'id', 'eu', 'asia'
    ];

    // Common domain typos to block
    const domainTypos = [
        'gmai.com', 'gmial.com', 'gmil.com', 'gmal.com', 'gmaii.com',
        'gmaill.com', 'gmaiil.com', 'gmailll.com', 'gmaiil.com',
        'yaho.com', 'yahooo.com', 'yahho.com', 'yhoo.com',
        'hotmai.com', 'hotmal.com', 'hotmil.com', 'hotmaill.com',
        'hotmial.com', 'hotmil.com', 'hotmailll.com',
        'outlok.com', 'outloo.com', 'outlookk.com', 'outllok.com',
        'outlookc.com', 'outlook.co', 'outlook.cm',
        'redif.com', 'reddif.com', 'rediff.co'
    ];

    // Strict email validation
    const validateEmail = (email) => {
        if (!email) return false;
        
        const trimmedEmail = email.trim().toLowerCase();
        
        // Basic format check
        if (!trimmedEmail.includes('@')) return false;
        
        const [localPart, domain] = trimmedEmail.split('@');
        
        // Check if both parts exist
        if (!localPart || !domain) return false;
        
        // Local part validation
        if (localPart.length < 1 || localPart.length > 64) return false;
        if (localPart.startsWith('.') || localPart.endsWith('.')) return false;
        if (localPart.includes('..')) return false;
        if (!/^[a-zA-Z0-9._%+-]+$/.test(localPart)) return false;
        
        // Domain validation
        if (domain.length < 4 || domain.length > 255) return false;
        if (domain.startsWith('.') || domain.endsWith('.')) return false;
        if (domain.includes('..')) return false;
        if (domain.startsWith('-') || domain.endsWith('-')) return false;
        
        // Check if domain has at least one dot
        if (!domain.includes('.')) return false;
        
        const domainParts = domain.split('.');
        if (domainParts.length < 2) return false;
        
        // Check each domain part
        for (const part of domainParts) {
            if (part.length < 1 || part.length > 63) return false;
            if (!/^[a-zA-Z0-9-]+$/.test(part)) return false;
            if (part.startsWith('-') || part.endsWith('-')) return false;
        }
        
        // Check TLD
        const tld = domainParts[domainParts.length - 1];
        if (tld.length < 2 || tld.length > 6) return false;
        if (!validTLDs.includes(tld)) return false;
        
        // Check if domain is in valid domains list or is a common provider
        const fullDomain = domain;
        const isInValidDomains = validDomains.includes(fullDomain);
        
        // Check for common providers with variations (gmail.co.uk, etc.)
        const commonProviders = ['gmail', 'yahoo', 'hotmail', 'outlook', 'aol', 'protonmail', 'icloud'];
        const domainName = domainParts[0];
        
        const isCommonProvider = commonProviders.some(provider => 
            domainName === provider && tld.length >= 2
        );
        
        // Check if it's a known typo
        const isTypo = domainTypos.includes(fullDomain);
        
        return (isInValidDomains || isCommonProvider) && !isTypo;
    };

    // Get specific email error message
    const getEmailErrorMessage = (email) => {
        if (!email) return 'Email is required';
        
        const trimmedEmail = email.trim().toLowerCase();
        
        if (!trimmedEmail.includes('@')) {
            return 'Email must contain @ symbol';
        }
        
        const [localPart, domain] = trimmedEmail.split('@');
        
        if (!localPart) {
            return 'Email must have text before @';
        }
        
        if (!domain) {
            return 'Email must have a domain after @';
        }
        
        if (!domain.includes('.')) {
            return 'Domain must contain a dot (e.g., .com)';
        }
        
        const domainParts = domain.split('.');
        const tld = domainParts[domainParts.length - 1];
        
        // Check for common typos
        if (domain === 'gmai.com' || domain.startsWith('gmai.') && tld === 'com') {
            return 'Did you mean @gmail.com?';
        }
        if (domain === 'gmial.com') {
            return 'Did you mean @gmail.com?';
        }
        if (domain === 'yaho.com') {
            return 'Did you mean @yahoo.com?';
        }
        if (domain === 'hotmai.com') {
            return 'Did you mean @hotmail.com?';
        }
        if (domain === 'outlok.com') {
            return 'Did you mean @outlook.com?';
        }
        
        // Check if it's a common provider with typo
        const commonProviders = ['gmail', 'yahoo', 'hotmail', 'outlook', 'aol'];
        const domainName = domainParts[0];
        
        if (commonProviders.includes(domainName)) {
            if (tld !== 'com' && tld !== 'co.uk' && tld !== 'com.au') {
                return `${domainName} usually uses .com, .co.uk, or .com.au`;
            }
        }
        
        // Check TLD validity
        if (!validTLDs.includes(tld)) {
            return `'.${tld}' is not a valid domain extension`;
        }
        
        // Check if it's a known typo in our list
        if (domainTypos.includes(domain)) {
            const correctMap = {
                'gmai.com': 'gmail.com',
                'gmial.com': 'gmail.com',
                'yaho.com': 'yahoo.com',
                'hotmai.com': 'hotmail.com',
                'outlok.com': 'outlook.com'
            };
            const correct = correctMap[domain] || 'a valid email provider';
            return `Did you mean @${correct}?`;
        }
        
        return 'Please enter a valid email address from a recognized provider';
    };

    // Strict name validation - only letters, spaces, dots, and hyphens allowed
    const validateName = (name) => {
        const nameRegex = /^[A-Za-z\s.-]+$/;
        return nameRegex.test(name);
    };

    // Password validation - check all criteria
    const validatePassword = (password) => {
        const strength = {
            hasUpperCase: /[A-Z]/.test(password),
            hasLowerCase: /[a-z]/.test(password),
            hasNumber: /[0-9]/.test(password),
            hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
            minLength: password.length >= 8
        };
        setPasswordStrength(strength);
        
        return strength.hasUpperCase && strength.hasLowerCase && 
               strength.hasNumber && strength.hasSpecialChar && strength.minLength;
    };

    // Roll number validation - exactly 4 digits
    const validateRollNumber = (rollNumber) => {
        return /^\d{4}$/.test(rollNumber);
    };

    // Remove numbers from name input in real-time
    const handleNameChange = (e) => {
        const value = e.target.value;
        const lettersOnly = value.replace(/[0-9]/g, '');
        
        setFormData({
            ...formData,
            name: lettersOnly
        });

        if (fieldErrors.name) {
            setFieldErrors({
                ...fieldErrors,
                name: null
            });
        }
    };

    // Handle roll number change - only allow digits and limit to 4
    const handleRollNumberChange = (e) => {
        const value = e.target.value;
        // Remove any non-digit characters
        const digitsOnly = value.replace(/[^0-9]/g, '');
        // Limit to 4 digits
        const limitedDigits = digitsOnly.slice(0, 4);
        
        setFormData({
            ...formData,
            rollNumber: limitedDigits
        });

        if (fieldErrors.rollNumber) {
            setFieldErrors({
                ...fieldErrors,
                rollNumber: null
            });
        }
    };

    // Handle email change with strict validation - REAL-TIME ERROR CHECKING
    const handleEmailChange = (e) => {
        const value = e.target.value;
        const lowercaseEmail = value.toLowerCase();
        
        setFormData({
            ...formData,
            email: lowercaseEmail
        });

        // Real-time validation
        const errors = { ...fieldErrors };
        
        if (lowercaseEmail && !validateEmail(lowercaseEmail)) {
            errors.email = getEmailErrorMessage(lowercaseEmail);
        } else {
            delete errors.email;
        }
        
        setFieldErrors(errors);
    };

    const validateStep1 = () => {
        const errors = {};
        
        // Name validation
        if (!formData.name.trim()) {
            errors.name = 'Name is required';
        } else if (/\d/.test(formData.name)) {
            errors.name = 'Name cannot contain numbers';
        } else if (formData.name.length < 2) {
            errors.name = 'Name must be at least 2 characters';
        } else if (!validateName(formData.name)) {
            errors.name = 'Name can only contain letters, spaces, dots and hyphens';
        }
        
        // Strict email validation
        if (!formData.email) {
            errors.email = 'Email is required';
        } else if (!validateEmail(formData.email)) {
            errors.email = getEmailErrorMessage(formData.email);
        }
        
        // Password validation
        if (!formData.password) {
            errors.password = 'Password is required';
        } else {
            const strength = {
                hasUpperCase: /[A-Z]/.test(formData.password),
                hasLowerCase: /[a-z]/.test(formData.password),
                hasNumber: /[0-9]/.test(formData.password),
                hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password),
                minLength: formData.password.length >= 8
            };
            setPasswordStrength(strength);
            
            if (!strength.minLength) {
                errors.password = 'Password must be at least 8 characters long';
            } else if (!strength.hasUpperCase || !strength.hasLowerCase || !strength.hasNumber || !strength.hasSpecialChar) {
                errors.password = 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character';
            }
        }
        
        // Confirm password validation
        if (!formData.confirmPassword) {
            errors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
        }
        
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const validateStep2 = () => {
        const errors = {};
        
        // Roll number validation - exactly 4 digits
        if (!formData.rollNumber) {
            errors.rollNumber = 'Roll number is required';
        } else if (!/^\d{4}$/.test(formData.rollNumber)) {
            errors.rollNumber = 'Roll number must be exactly 4 digits';
        }
        
        if (!formData.department) {
            errors.department = 'Department is required';
        }
        
        if (!formData.year) {
            errors.year = 'Year is required';
        }
        
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        if (name === 'phoneNumber' || name === 'parentPhone') {
            const numbersOnly = value.replace(/[^0-9]/g, '');
            setFormData({
                ...formData,
                [name]: numbersOnly
            });
        } else if (name === 'password') {
            setFormData({
                ...formData,
                [name]: value
            });
            validatePassword(value);
        } else if (name === 'confirmPassword') {
            setFormData({
                ...formData,
                [name]: value
            });
        } else if (name !== 'email' && name !== 'rollNumber' && name !== 'name') {
            setFormData({
                ...formData,
                [name]: value
            });
        }
        
        // Clear field error when user starts typing
        if (fieldErrors[name]) {
            setFieldErrors({
                ...fieldErrors,
                [name]: null
            });
        }
    };

    const nextStep = () => {
        if (step === 1) {
            if (validateStep1()) {
                setStep(2);
                setFieldErrors({});
            } else {
                toast.error('Please fill all required fields correctly', {
                    position: "top-center",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                });
            }
        } else if (step === 2) {
            if (validateStep2()) {
                setStep(3);
                setFieldErrors({});
            } else {
                toast.error('Please fill all required fields correctly', {
                    position: "top-center",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                });
            }
        }
    };

    const prevStep = () => {
        setStep(step - 1);
        setFieldErrors({});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateStep1() || !validateStep2()) {
            toast.error('Please fill all required fields correctly', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            return;
        }

        setLoading(true);
        
        const { confirmPassword, ...registrationData } = formData;
        
        console.log('Submitting registration data:', registrationData);
        
        const result = await register(registrationData);
        
        if (result.success) {
            setFormData({
                name: '',
                email: '',
                password: '',
                confirmPassword: '',
                rollNumber: '',
                department: '',
                year: '1',
                phoneNumber: '',
                parentName: '',
                parentPhone: '',
                address: ''
            });
            setStep(1);
            
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        }
        
        setLoading(false);
    };

    const passwordsMatch = formData.password === formData.confirmPassword && formData.password !== '';

    const getPasswordStrengthColor = () => {
        const { hasUpperCase, hasLowerCase, hasNumber, hasSpecialChar, minLength } = passwordStrength;
        const criteriaCount = [hasUpperCase, hasLowerCase, hasNumber, hasSpecialChar, minLength].filter(Boolean).length;
        
        if (criteriaCount <= 2) return '#f56565';
        if (criteriaCount <= 4) return '#ecc94b';
        return '#48bb78';
    };

    const getPasswordStrengthText = () => {
        const { hasUpperCase, hasLowerCase, hasNumber, hasSpecialChar, minLength } = passwordStrength;
        const criteriaCount = [hasUpperCase, hasLowerCase, hasNumber, hasSpecialChar, minLength].filter(Boolean).length;
        
        if (criteriaCount === 0) return 'Enter password';
        if (criteriaCount <= 2) return 'Weak password';
        if (criteriaCount <= 4) return 'Medium password';
        return 'Strong password';
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.header}>
                    <span style={styles.icon}>👨‍🎓</span>
                    <h1 style={styles.title}>Student Registration</h1>
                    <p style={styles.subtitle}>Join the Hostel Management System</p>
                </div>

                <div style={styles.progressBar}>
                    <div style={styles.progressSteps}>
                        <div style={{ ...styles.progressStep, ...(step >= 1 ? styles.progressStepActive : {}) }}>
                            <span style={styles.stepNumber}>1</span>
                            <span style={styles.stepLabel}>Account</span>
                        </div>
                        <div style={{ ...styles.progressStep, ...(step >= 2 ? styles.progressStepActive : {}) }}>
                            <span style={styles.stepNumber}>2</span>
                            <span style={styles.stepLabel}>Academic</span>
                        </div>
                        <div style={{ ...styles.progressStep, ...(step >= 3 ? styles.progressStepActive : {}) }}>
                            <span style={styles.stepNumber}>3</span>
                            <span style={styles.stepLabel}>Contact</span>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    {step === 1 && (
                        <div style={styles.stepContent}>
                            <h3 style={styles.stepTitle}>📝 Account Information</h3>
                            
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Full Name <span style={styles.requiredStar}>*</span>
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleNameChange}
                                    placeholder="Enter your full name (letters only)"
                                    style={{
                                        ...styles.input,
                                        borderColor: fieldErrors.name ? '#f56565' : '#e2e8f0'
                                    }}
                                    disabled={loading}
                                />
                                {fieldErrors.name && <span style={styles.fieldError}>{fieldErrors.name}</span>}
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Email Address <span style={styles.requiredStar}>*</span>
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleEmailChange}
                                    placeholder="e.g., name@gmail.com"
                                    style={{
                                        ...styles.input,
                                        borderColor: fieldErrors.email ? '#f56565' : '#e2e8f0'
                                    }}
                                    disabled={loading}
                                />
                                {fieldErrors.email && <span style={styles.fieldError}>{fieldErrors.email}</span>}
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Password <span style={styles.requiredStar}>*</span>
                                </label>
                                <div style={styles.passwordWrapper}>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Create a strong password"
                                        style={{
                                            ...styles.input,
                                            paddingRight: '45px',
                                            borderColor: fieldErrors.password ? '#f56565' : '#e2e8f0'
                                        }}
                                        disabled={loading}
                                    />
                                    <button
                                        type="button"
                                        style={styles.eyeButton}
                                        onClick={() => setShowPassword(!showPassword)}
                                        tabIndex="-1"
                                    >
                                        {showPassword ? '👁️' : '👁️‍🗨️'}
                                    </button>
                                </div>
                                
                                {formData.password && (
                                    <div style={styles.strengthIndicator}>
                                        <div style={{
                                            ...styles.strengthBar,
                                            width: `${[passwordStrength.hasUpperCase, passwordStrength.hasLowerCase, passwordStrength.hasNumber, passwordStrength.hasSpecialChar, passwordStrength.minLength].filter(Boolean).length * 20}%`,
                                            backgroundColor: getPasswordStrengthColor()
                                        }} />
                                        <span style={{
                                            ...styles.strengthText,
                                            color: getPasswordStrengthColor()
                                        }}>
                                            {getPasswordStrengthText()}
                                        </span>
                                    </div>
                                )}
                                
                                <div style={styles.passwordRequirements}>
                                    <p style={styles.requirementsTitle}>Password must contain:</p>
                                    <ul style={styles.requirementsList}>
                                        <li style={{
                                            color: passwordStrength.minLength ? '#48bb78' : '#a0aec0'
                                        }}>
                                            {passwordStrength.minLength ? '✓' : '○'} At least 8 characters
                                        </li>
                                        <li style={{
                                            color: passwordStrength.hasUpperCase ? '#48bb78' : '#a0aec0'
                                        }}>
                                            {passwordStrength.hasUpperCase ? '✓' : '○'} One uppercase letter (A-Z)
                                        </li>
                                        <li style={{
                                            color: passwordStrength.hasLowerCase ? '#48bb78' : '#a0aec0'
                                        }}>
                                            {passwordStrength.hasLowerCase ? '✓' : '○'} One lowercase letter (a-z)
                                        </li>
                                        <li style={{
                                            color: passwordStrength.hasNumber ? '#48bb78' : '#a0aec0'
                                        }}>
                                            {passwordStrength.hasNumber ? '✓' : '○'} One number (0-9)
                                        </li>
                                        <li style={{
                                            color: passwordStrength.hasSpecialChar ? '#48bb78' : '#a0aec0'
                                        }}>
                                            {passwordStrength.hasSpecialChar ? '✓' : '○'} One special character (!@#$%^&*)
                                        </li>
                                    </ul>
                                </div>
                                
                                {fieldErrors.password && <span style={styles.fieldError}>{fieldErrors.password}</span>}
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Confirm Password <span style={styles.requiredStar}>*</span>
                                </label>
                                <div style={styles.passwordWrapper}>
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Confirm your password"
                                        style={{
                                            ...styles.input,
                                            paddingRight: '45px',
                                            borderColor: fieldErrors.confirmPassword ? '#f56565' : '#e2e8f0'
                                        }}
                                        disabled={loading}
                                    />
                                    <button
                                        type="button"
                                        style={styles.eyeButton}
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        tabIndex="-1"
                                    >
                                        {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                                    </button>
                                </div>
                                {fieldErrors.confirmPassword && <span style={styles.fieldError}>{fieldErrors.confirmPassword}</span>}
                                {formData.password && formData.confirmPassword && (
                                    <span style={{
                                        ...styles.matchMessage,
                                        color: passwordsMatch ? '#48bb78' : '#f56565'
                                    }}>
                                        {passwordsMatch ? '✓ Passwords match' : '✗ Passwords do not match'}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div style={styles.stepContent}>
                            <h3 style={styles.stepTitle}>🎓 Academic Information</h3>
                            
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Roll Number <span style={styles.requiredStar}>*</span>
                                </label>
                                <input
                                    type="text"
                                    name="rollNumber"
                                    value={formData.rollNumber}
                                    onChange={handleRollNumberChange}
                                    placeholder="Enter 4-digit roll number (e.g., 2401)"
                                    maxLength="4"
                                    style={{
                                        ...styles.input,
                                        borderColor: fieldErrors.rollNumber ? '#f56565' : '#e2e8f0'
                                    }}
                                    disabled={loading}
                                />
                                {fieldErrors.rollNumber && <span style={styles.fieldError}>{fieldErrors.rollNumber}</span>}
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Department <span style={styles.requiredStar}>*</span>
                                </label>
                                <select
                                    name="department"
                                    value={formData.department}
                                    onChange={handleChange}
                                    style={{
                                        ...styles.input,
                                        borderColor: fieldErrors.department ? '#f56565' : '#e2e8f0'
                                    }}
                                    disabled={loading}
                                >
                                    <option value="">Select Department</option>
                                    <option value="CSE">Computer Science (CSE)</option>
                                    <option value="ECE">Electronics (ECE)</option>
                                    <option value="ME">Mechanical (ME)</option>
                                    <option value="CE">Civil (CE)</option>
                                    <option value="EE">Electrical (EE)</option>
                                </select>
                                {fieldErrors.department && <span style={styles.fieldError}>{fieldErrors.department}</span>}
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Year of Study <span style={styles.requiredStar}>*</span>
                                </label>
                                <select
                                    name="year"
                                    value={formData.year}
                                    onChange={handleChange}
                                    style={{
                                        ...styles.input,
                                        borderColor: fieldErrors.year ? '#f56565' : '#e2e8f0'
                                    }}
                                    disabled={loading}
                                >
                                    <option value="1">1st Year</option>
                                    <option value="2">2nd Year</option>
                                    <option value="3">3rd Year</option>
                                    <option value="4">4th Year</option>
                                </select>
                                {fieldErrors.year && <span style={styles.fieldError}>{fieldErrors.year}</span>}
                            </div>

                            <div style={styles.infoBox}>
                                <span style={styles.infoIcon}>ℹ️</span>
                                <p style={styles.infoText}>
                                    Room will be assigned by the admin after registration. You will need to login after registration.
                                </p>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div style={styles.stepContent}>
                            <h3 style={styles.stepTitle}>📞 Contact Information (Optional)</h3>
                            
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Phone Number</label>
                                <input
                                    type="tel"
                                    name="phoneNumber"
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                    placeholder="Enter your phone number"
                                    style={styles.input}
                                    disabled={loading}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Parent/Guardian Name</label>
                                <input
                                    type="text"
                                    name="parentName"
                                    value={formData.parentName}
                                    onChange={handleChange}
                                    placeholder="Enter parent's name"
                                    style={styles.input}
                                    disabled={loading}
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
                                    disabled={loading}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Address</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter your permanent address"
                                    style={{ ...styles.input, minHeight: '100px' }}
                                    rows="4"
                                    disabled={loading}
                                />
                            </div>
                        </div>
                    )}

                    <div style={styles.buttonGroup}>
                        {step > 1 && (
                            <button type="button" onClick={prevStep} style={styles.prevButton} disabled={loading}>
                                ← Previous
                            </button>
                        )}
                        
                        {step < 3 ? (
                            <button type="button" onClick={nextStep} style={styles.nextButton} disabled={loading}>
                                Next →
                            </button>
                        ) : (
                            <button type="submit" style={styles.registerButton} disabled={loading}>
                                {loading ? '⏳ Registering...' : '✅ Complete Registration'}
                            </button>
                        )}
                    </div>
                </form>

                <div style={styles.loginLink}>
                    Already have an account? <Link to="/login" style={styles.link}>Login here</Link>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: {
        minHeight: 'calc(100vh - 200px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '20px',
        width: '100%',
        boxSizing: 'border-box'
    },
    card: {
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderRadius: '20px',
        padding: '40px',
        width: '100%',
        maxWidth: '600px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        border: '1px solid rgba(255,255,255,0.3)',
        margin: '20px auto'
    },
    header: {
        textAlign: 'center',
        marginBottom: '30px'
    },
    icon: {
        fontSize: '64px',
        display: 'block',
        marginBottom: '10px'
    },
    title: {
        fontSize: '28px',
        color: '#2d3748',
        marginBottom: '5px',
        fontWeight: '700'
    },
    subtitle: {
        color: '#718096',
        fontSize: '14px'
    },
    progressBar: {
        marginBottom: '30px'
    },
    progressSteps: {
        display: 'flex',
        justifyContent: 'space-between'
    },
    progressStep: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        flex: 1
    },
    progressStepActive: {
        color: '#667eea'
    },
    stepNumber: {
        width: '35px',
        height: '35px',
        borderRadius: '50%',
        background: '#e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '8px',
        fontWeight: '600'
    },
    stepLabel: {
        fontSize: '13px',
        color: '#4a5568',
        fontWeight: '500'
    },
    stepContent: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        marginBottom: '20px'
    },
    stepTitle: {
        color: '#2d3748',
        fontSize: '20px',
        fontWeight: '600',
        marginBottom: '5px'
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
    requiredStar: {
        color: '#f56565',
        marginLeft: '2px'
    },
    input: {
        padding: '14px',
        border: '2px solid #e2e8f0',
        borderRadius: '12px',
        fontSize: '15px',
        outline: 'none',
        fontFamily: 'Poppins, sans-serif',
        width: '100%',
        transition: 'border-color 0.3s ease'
    },
    passwordWrapper: {
        position: 'relative',
        width: '100%'
    },
    eyeButton: {
        position: 'absolute',
        right: '16px',
        top: '50%',
        transform: 'translateY(-50%)',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontSize: '20px',
        padding: '5px',
        color: '#718096',
        zIndex: 2,
        outline: 'none'
    },
    strengthIndicator: {
        marginTop: '8px',
        height: '6px',
        backgroundColor: '#e2e8f0',
        borderRadius: '3px',
        overflow: 'hidden',
        position: 'relative'
    },
    strengthBar: {
        height: '100%',
        transition: 'width 0.3s ease, background-color 0.3s ease'
    },
    strengthText: {
        fontSize: '12px',
        marginTop: '4px',
        display: 'block'
    },
    passwordRequirements: {
        marginTop: '10px',
        padding: '10px',
        backgroundColor: '#f7fafc',
        borderRadius: '8px'
    },
    requirementsTitle: {
        fontSize: '13px',
        fontWeight: '600',
        color: '#4a5568',
        marginBottom: '5px'
    },
    requirementsList: {
        listStyle: 'none',
        padding: 0,
        margin: 0
    },
    fieldError: {
        color: '#f56565',
        fontSize: '12px',
        marginTop: '2px'
    },
    matchMessage: {
        fontSize: '12px',
        marginTop: '2px'
    },
    infoBox: {
        background: '#ebf8ff',
        border: '1px solid #90cdf4',
        borderRadius: '12px',
        padding: '16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        marginTop: '10px'
    },
    infoIcon: {
        fontSize: '20px'
    },
    infoText: {
        color: '#2c5282',
        fontSize: '14px',
        lineHeight: '1.5',
        margin: 0
    },
    buttonGroup: {
        display: 'flex',
        gap: '15px',
        marginTop: '20px'
    },
    prevButton: {
        flex: 1,
        padding: '14px',
        background: '#e2e8f0',
        border: 'none',
        borderRadius: '12px',
        color: '#4a5568',
        fontWeight: '600',
        fontSize: '15px',
        cursor: 'pointer'
    },
    nextButton: {
        flex: 1,
        padding: '14px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        border: 'none',
        borderRadius: '12px',
        color: 'white',
        fontWeight: '600',
        fontSize: '15px',
        cursor: 'pointer'
    },
    registerButton: {
        flex: 1,
        padding: '14px',
        background: 'linear-gradient(135deg, #48bb78, #38a169)',
        border: 'none',
        borderRadius: '12px',
        color: 'white',
        fontWeight: '600',
        fontSize: '15px',
        cursor: 'pointer'
    },
    loginLink: {
        textAlign: 'center',
        marginTop: '25px',
        color: '#4a5568',
        fontSize: '14px'
    },
    link: {
        color: '#667eea',
        textDecoration: 'none',
        fontWeight: '600'
    }
};

export default Register;