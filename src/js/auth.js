// Course Platform - Auth.js
// Handles Supabase authentication and user management

class CoursePlatformAuth {
    constructor() {
        // Supabase configuration - Replace with your actual Supabase URL and API key
        this.supabaseUrl = 'https://sggxicyfimhpxvoncgvj.supabase.co';
        this.supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnZ3hpY3lmaW1ocHh2b25jZ3ZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc2NzQ4MTYsImV4cCI6MjA3MzI1MDgxNn0.Xy01mTGyRBq8CGDwU4hUbueVmAxACSQp2Oz4jdMLxTs'
        
        // Initialize Supabase client
        this.supabase = this.initializeSupabase();
        
        // Current user state
        this.currentUser = null;
        this.isAuthenticated = false;
        
        // Initialize auth state
        this.init();
    }

    initializeSupabase() {
        // This will be replaced with actual Supabase client initialization
        // For now, we'll create a mock implementation for the template
        
        return {
            auth: {
                signUp: this.mockSignUp.bind(this),
                signInWithPassword: this.mockSignIn.bind(this),
                signInWithOAuth: this.mockOAuthSignIn.bind(this),
                signOut: this.mockSignOut.bind(this),
                getSession: this.mockGetSession.bind(this),
                onAuthStateChange: this.mockOnAuthStateChange.bind(this),
                resetPasswordForEmail: this.mockResetPassword.bind(this)
            },
            from: (table) => ({
                select: () => ({
                    eq: () => Promise.resolve({ data: [], error: null })
                }),
                insert: () => Promise.resolve({ data: [], error: null }),
                update: () => ({
                    eq: () => Promise.resolve({ data: [], error: null })
                })
            })
        };
    }

    init() {
        // Check for existing session
        this.checkAuthState();
        
        // Set up auth state change listener
        this.setupAuthStateListener();
    }

    async checkAuthState() {
        try {
            const { data: { session }, error } = await this.supabase.auth.getSession();
            
            if (error) {
                console.error('Error checking auth state:', error);
                return;
            }
            
            if (session) {
                this.currentUser = session.user;
                this.isAuthenticated = true;
                this.onAuthStateChange(true, session.user);
            } else {
                this.currentUser = null;
                this.isAuthenticated = false;
                this.onAuthStateChange(false, null);
            }
        } catch (error) {
            console.error('Error in checkAuthState:', error);
        }
    }

    setupAuthStateListener() {
        this.supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN') {
                this.currentUser = session.user;
                this.isAuthenticated = true;
                this.onAuthStateChange(true, session.user);
            } else if (event === 'SIGNED_OUT') {
                this.currentUser = null;
                this.isAuthenticated = false;
                this.onAuthStateChange(false, null);
            }
        });
    }

    // Authentication Methods

    async signUp(email, password, userData = {}) {
        try {
            const { data, error } = await this.supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        first_name: userData.firstName,
                        last_name: userData.lastName,
                        full_name: `${userData.firstName} ${userData.lastName}`
                    }
                }
            });

            if (error) {
                throw error;
            }

            // If email confirmation is required
            if (data.user && !data.session) {
                return {
                    success: true,
                    message: 'Please check your email to confirm your account',
                    needsConfirmation: true,
                    user: data.user
                };
            }

            // If user is immediately signed in
            if (data.session) {
                this.currentUser = data.user;
                this.isAuthenticated = true;
                return {
                    success: true,
                    message: 'Account created successfully',
                    user: data.user,
                    session: data.session
                };
            }

        } catch (error) {
            console.error('Sign up error:', error);
            return {
                success: false,
                message: this.getErrorMessage(error),
                error: error
            };
        }
    }

    async signIn(email, password) {
        try {
            const { data, error } = await this.supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) {
                throw error;
            }

            this.currentUser = data.user;
            this.isAuthenticated = true;

            return {
                success: true,
                message: 'Signed in successfully',
                user: data.user,
                session: data.session
            };

        } catch (error) {
            console.error('Sign in error:', error);
            return {
                success: false,
                message: this.getErrorMessage(error),
                error: error
            };
        }
    }

    async signInWithOAuth(provider) {
        try {
            const { data, error } = await this.supabase.auth.signInWithOAuth({
                provider: provider,
                options: {
                    redirectTo: `${window.location.origin}/dashboard.html`
                }
            });

            if (error) {
                throw error;
            }

            // OAuth will redirect, so we don't need to handle the response here
            return {
                success: true,
                message: `Redirecting to ${provider}...`
            };

        } catch (error) {
            console.error('OAuth sign in error:', error);
            return {
                success: false,
                message: this.getErrorMessage(error),
                error: error
            };
        }
    }

    async signOut() {
        try {
            const { error } = await this.supabase.auth.signOut();

            if (error) {
                throw error;
            }

            this.currentUser = null;
            this.isAuthenticated = false;

            return {
                success: true,
                message: 'Signed out successfully'
            };

        } catch (error) {
            console.error('Sign out error:', error);
            return {
                success: false,
                message: this.getErrorMessage(error),
                error: error
            };
        }
    }

    async resetPassword(email) {
        try {
            const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password.html`
            });

            if (error) {
                throw error;
            }

            return {
                success: true,
                message: 'Password reset email sent'
            };

        } catch (error) {
            console.error('Reset password error:', error);
            return {
                success: false,
                message: this.getErrorMessage(error),
                error: error
            };
        }
    }

    // User Profile Management

    async updateProfile(userData) {
        try {
            const { data, error } = await this.supabase.auth.updateUser({
                data: userData
            });

            if (error) {
                throw error;
            }

            this.currentUser = data.user;

            return {
                success: true,
                message: 'Profile updated successfully',
                user: data.user
            };

        } catch (error) {
            console.error('Update profile error:', error);
            return {
                success: false,
                message: this.getErrorMessage(error),
                error: error
            };
        }
    }

    async updatePassword(newPassword) {
        try {
            const { data, error } = await this.supabase.auth.updateUser({
                password: newPassword
            });

            if (error) {
                throw error;
            }

            return {
                success: true,
                message: 'Password updated successfully'
            };

        } catch (error) {
            console.error('Update password error:', error);
            return {
                success: false,
                message: this.getErrorMessage(error),
                error: error
            };
        }
    }

    // Utility Methods

    getErrorMessage(error) {
        const errorMessages = {
            'Invalid login credentials': 'Invalid email or password',
            'Email not confirmed': 'Please check your email and confirm your account',
            'User already registered': 'An account with this email already exists',
            'Password should be at least 6 characters': 'Password must be at least 6 characters long',
            'Unable to validate email address: invalid format': 'Please enter a valid email address',
            'Signup is disabled': 'New account registration is currently disabled',
            'Email rate limit exceeded': 'Too many requests. Please try again later'
        };

        return errorMessages[error.message] || error.message || 'An unexpected error occurred';
    }

    onAuthStateChange(isAuthenticated, user) {
        // This method can be overridden to handle auth state changes
        console.log('Auth state changed:', { isAuthenticated, user });
        
        // Dispatch custom event for other parts of the app to listen to
        const event = new CustomEvent('authStateChange', {
            detail: { isAuthenticated, user }
        });
        document.dispatchEvent(event);
    }

    // Mock implementations for template (replace with actual Supabase calls)

    async mockSignUp({ email, password, options }) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Simulate random success/failure
        if (Math.random() > 0.1) {
            return {
                data: {
                    user: {
                        id: 'mock-user-id',
                        email: email,
                        user_metadata: options?.data || {}
                    },
                    session: {
                        access_token: 'mock-token',
                        user: {
                            id: 'mock-user-id',
                            email: email
                        }
                    }
                },
                error: null
            };
        } else {
            return {
                data: null,
                error: { message: 'Mock signup error' }
            };
        }
    }

    async mockSignIn({ email, password }) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Simulate random success/failure
        if (Math.random() > 0.1) {
            return {
                data: {
                    user: {
                        id: 'mock-user-id',
                        email: email
                    },
                    session: {
                        access_token: 'mock-token',
                        user: {
                            id: 'mock-user-id',
                            email: email
                        }
                    }
                },
                error: null
            };
        } else {
            return {
                data: null,
                error: { message: 'Invalid login credentials' }
            };
        }
    }

    async mockOAuthSignIn({ provider }) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        return {
            data: {
                url: `https://${provider}.com/oauth/authorize?mock=true`
            },
            error: null
        };
    }

    async mockSignOut() {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        return {
            data: null,
            error: null
        };
    }

    async mockGetSession() {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 200));
        
        return {
            data: {
                session: null // No active session in mock
            },
            error: null
        };
    }

    mockOnAuthStateChange(callback) {
        // Mock implementation - in real Supabase, this would set up a listener
        console.log('Auth state change listener set up');
    }

    async mockResetPassword(email) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return {
            data: null,
            error: null
        };
    }
}

// Initialize auth instance
const auth = new CoursePlatformAuth();

// Export for use in other files
window.CoursePlatformAuth = CoursePlatformAuth;
window.auth = auth;
