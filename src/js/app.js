// Course Platform - App.js
// Handles animations, UI interactions, and general app functionality

class CoursePlatformApp {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeAnimations();
        this.setupPasswordStrength();
        this.setupFormValidation();
        this.setupPasswordToggles();
        this.setupSocialButtons();
    }

    setupEventListeners() {
        // Form submission handlers
        const loginForm = document.getElementById('loginForm');
        const signupForm = document.getElementById('signupForm');

        if (loginForm) {
            loginForm.addEventListener('submit', this.handleLogin.bind(this));
        }

        if (signupForm) {
            signupForm.addEventListener('submit', this.handleSignup.bind(this));
        }

        // Input focus animations
        this.setupInputAnimations();
    }

    setupInputAnimations() {
        const inputs = document.querySelectorAll('.input-container input');
        
        inputs.forEach(input => {
            input.addEventListener('focus', (e) => {
                e.target.parentElement.classList.add('focused');
                this.animateInputFocus(e.target);
            });

            input.addEventListener('blur', (e) => {
                e.target.parentElement.classList.remove('focused');
                this.animateInputBlur(e.target);
            });

            input.addEventListener('input', (e) => {
                this.animateInputTyping(e.target);
            });
        });
    }

    animateInputFocus(input) {
        const container = input.parentElement;
        const icon = container.querySelector('.input-icon');
        
        // Animate icon
        if (icon) {
            icon.style.transform = 'scale(1.1) rotate(5deg)';
            icon.style.color = '#667eea';
        }

        // Add ripple effect
        this.createRippleEffect(container);
    }

    animateInputBlur(input) {
        const container = input.parentElement;
        const icon = container.querySelector('.input-icon');
        
        if (icon) {
            icon.style.transform = 'scale(1) rotate(0deg)';
            icon.style.color = '#9ca3af';
        }
    }

    animateInputTyping(input) {
        const container = input.parentElement;
        
        // Add subtle typing animation
        container.style.transform = 'scale(1.01)';
        setTimeout(() => {
            container.style.transform = 'scale(1)';
        }, 100);
    }

    createRippleEffect(element) {
        const ripple = document.createElement('div');
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(102, 126, 234, 0.3)';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s linear';
        ripple.style.left = '50%';
        ripple.style.top = '50%';
        ripple.style.width = '20px';
        ripple.style.height = '20px';
        ripple.style.marginLeft = '-10px';
        ripple.style.marginTop = '-10px';
        ripple.style.pointerEvents = 'none';

        element.style.position = 'relative';
        element.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    setupPasswordStrength() {
        const passwordInput = document.getElementById('password');
        const strengthBar = document.querySelector('.strength-fill');
        const strengthText = document.querySelector('.strength-text');
        const strengthContainer = document.getElementById('passwordStrength');

        if (!passwordInput || !strengthBar) return;

        passwordInput.addEventListener('input', (e) => {
            const password = e.target.value;
            const strength = this.calculatePasswordStrength(password);
            
            strengthContainer.classList.add('show');
            
            // Update strength bar
            strengthBar.style.width = `${strength.score * 20}%`;
            
            // Update colors based on strength
            if (strength.score <= 2) {
                strengthBar.style.background = '#ef4444';
                strengthText.textContent = 'Weak';
            } else if (strength.score <= 3) {
                strengthBar.style.background = '#f59e0b';
                strengthText.textContent = 'Medium';
            } else {
                strengthBar.style.background = '#10b981';
                strengthText.textContent = 'Strong';
            }

            // Add animation
            strengthBar.style.transition = 'all 0.3s ease';
        });
    }

    calculatePasswordStrength(password) {
        let score = 0;
        const checks = {
            length: password.length >= 6,
            lowercase: /[a-z]/.test(password),
            uppercase: /[A-Z]/.test(password),
            numbers: /\d/.test(password),
            symbols: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };

        Object.values(checks).forEach(check => {
            if (check) score++;
        });

        return { score, checks };
    }

    setupFormValidation() {
        const forms = document.querySelectorAll('.auth-form');
        
        forms.forEach(form => {
            const inputs = form.querySelectorAll('input[required]');
            
            inputs.forEach(input => {
                input.addEventListener('blur', () => {
                    this.validateField(input);
                });

                input.addEventListener('input', () => {
                    this.clearFieldError(input);
                });
            });
        });
    }

    validateField(input) {
        const value = input.value.trim();
        const fieldName = input.name;
        let isValid = true;
        let errorMessage = '';

        // Required field validation
        if (!value) {
            isValid = false;
            errorMessage = `${this.getFieldLabel(fieldName)} is required`;
        }

        // Email validation
        if (fieldName === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address';
            }
        }

        // Password validation
        if (fieldName === 'password' && value) {
            if (value.length < 6) {
                isValid = false;
                errorMessage = 'Password must be at least 8 characters long';
            }
        }

        // Confirm password validation
        if (fieldName === 'confirmPassword' && value) {
            const password = document.getElementById('password').value;
            if (value !== password) {
                isValid = false;
                errorMessage = 'Passwords do not match';
            }
        }

        this.showFieldError(input, isValid ? null : errorMessage);
        return isValid;
    }

    getFieldLabel(fieldName) {
        const labels = {
            firstName: 'First name',
            lastName: 'Last name',
            email: 'Email',
            password: 'Password',
            confirmPassword: 'Confirm password'
        };
        return labels[fieldName] || fieldName;
    }

    showFieldError(input, message) {
        const errorElement = document.getElementById(`${input.name}Error`);
        
        if (errorElement) {
            if (message) {
                errorElement.textContent = message;
                errorElement.classList.add('show');
                input.parentElement.classList.add('error');
                this.shakeElement(input.parentElement);
            } else {
                errorElement.classList.remove('show');
                input.parentElement.classList.remove('error');
            }
        }
    }

    clearFieldError(input) {
        const errorElement = document.getElementById(`${input.name}Error`);
        if (errorElement) {
            errorElement.classList.remove('show');
            input.parentElement.classList.remove('error');
        }
    }

    shakeElement(element) {
        element.classList.add('shake');
        setTimeout(() => {
            element.classList.remove('shake');
        }, 500);
    }

    setupPasswordToggles() {
        const passwordToggles = document.querySelectorAll('.password-toggle');
        
        passwordToggles.forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                const input = e.target.closest('.input-container').querySelector('input');
                const icon = e.target.querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
                
                // Add animation
                this.animatePasswordToggle(icon);
            });
        });
    }

    animatePasswordToggle(icon) {
        icon.style.transform = 'scale(1.2)';
        setTimeout(() => {
            icon.style.transform = 'scale(1)';
        }, 200);
    }

    setupSocialButtons() {
        const socialButtons = document.querySelectorAll('.social-btn');
        
        socialButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleSocialLogin(button);
            });

            // Add hover effects
            button.addEventListener('mouseenter', () => {
                this.animateSocialButtonHover(button);
            });
        });
    }

    animateSocialButtonHover(button) {
        button.style.transform = 'translateY(-2px) scale(1.02)';
        button.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.15)';
    }

    handleSocialLogin(button) {
        const provider = button.id.includes('google') ? 'google' : 'github';
        
        // Add loading state
        button.style.opacity = '0.7';
        button.style.pointerEvents = 'none';
        
        // Simulate API call
        setTimeout(() => {
            button.style.opacity = '1';
            button.style.pointerEvents = 'auto';
            this.showNotification(`Redirecting to ${provider}...`, 'success');
        }, 1000);
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const form = e.target;
        const button = form.querySelector('.auth-button');
        const email = form.email.value;
        const password = form.password.value;
        
        // Validate form
        const inputs = form.querySelectorAll('input[required]');
        let isFormValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isFormValid = false;
            }
        });
        
        if (!isFormValid) {
            this.showNotification('Please fix the errors above', 'error');
            return;
        }
        
        // Show loading state
        this.setButtonLoading(button, true);
        
        try {
            // Simulate API call
            await this.simulateApiCall();
            
            this.showNotification('Login successful! Redirecting...', 'success');
            
            // Redirect after success
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
            
        } catch (error) {
            this.showNotification('Login failed. Please try again.', 'error');
        } finally {
            this.setButtonLoading(button, false);
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        
        const form = e.target;
        const button = form.querySelector('.auth-button');
        const password = form.password.value;
        const confirmPassword = form.confirmPassword.value;
        
        // Validate form
        const inputs = form.querySelectorAll('input[required]');
        let isFormValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isFormValid = false;
            }
        });
        
        // Check password match
        if (password !== confirmPassword) {
            this.showFieldError(form.confirmPassword, 'Passwords do not match');
            isFormValid = false;
        }
        
        // Check terms agreement
        if (!form.agreeTerms.checked) {
            this.showFieldError(form.agreeTerms, 'You must agree to the terms');
            isFormValid = false;
        }
        
        if (!isFormValid) {
            this.showNotification('Please fix the errors above', 'error');
            return;
        }
        
        // Show loading state
        this.setButtonLoading(button, true);
        
        try {
            // Simulate API call
            await this.simulateApiCall();
            
            this.showNotification('Account created successfully! Redirecting...', 'success');
            
            // Redirect after success
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
            
        } catch (error) {
            this.showNotification('Signup failed. Please try again.', 'error');
        } finally {
            this.setButtonLoading(button, false);
        }
    }

    setButtonLoading(button, loading) {
        if (loading) {
            button.classList.add('loading');
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }

    async simulateApiCall() {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate random success/failure for demo
                if (Math.random() > 0.1) {
                    resolve();
                } else {
                    reject(new Error('Simulated API error'));
                }
            }, 2000);
        });
    }

    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const icon = notification.querySelector('.notification-icon');
        const text = notification.querySelector('.notification-text');
        
        // Set content
        text.textContent = message;
        notification.className = `notification ${type}`;
        
        // Set icon
        if (type === 'success') {
            icon.className = 'notification-icon fas fa-check-circle';
        } else {
            icon.className = 'notification-icon fas fa-exclamation-circle';
        }
        
        // Show notification
        notification.classList.add('show');
        
        // Auto hide after 4 seconds
        setTimeout(() => {
            notification.classList.remove('show');
        }, 4000);
    }

    initializeAnimations() {
        // Stagger animation for form elements
        const formGroups = document.querySelectorAll('.form-group');
        formGroups.forEach((group, index) => {
            group.style.animationDelay = `${index * 0.1}s`;
            group.classList.add('fade-in');
        });
        
        // Animate social buttons
        const socialButtons = document.querySelectorAll('.social-btn');
        socialButtons.forEach((button, index) => {
            button.style.animationDelay = `${(formGroups.length + index) * 0.1}s`;
            button.classList.add('slide-in-left');
        });
        
        // Animate auth footer
        const authFooter = document.querySelector('.auth-footer');
        if (authFooter) {
            authFooter.style.animationDelay = `${(formGroups.length + socialButtons.length) * 0.1}s`;
            authFooter.classList.add('fade-in');
        }
    }
}

// Add CSS for ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .input-container.focused {
        transform: scale(1.01);
    }
    
    .input-container.error input {
        border-color: #ef4444;
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }
    
    .social-btn {
        transition: all 0.3s ease;
    }
    
    .social-btn:hover {
        transform: translateY(-2px) scale(1.02) !important;
    }
`;
document.head.appendChild(style);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CoursePlatformApp();
});
