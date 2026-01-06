// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Storage keys for session management
const TOKEN_KEY = 'complaint_system_token';
const USER_KEY = 'complaint_system_user';

// Helper functions for API calls
async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem(TOKEN_KEY);
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        }
    };

    const config = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    };

    try {
        console.log('Making API call to:', url);
        console.log('Request config:', config);
        
        const response = await fetch(url, config);
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);
        
        const data = await response.json();
        console.log('Response data:', data);
        
        if (!response.ok) {
            throw new Error(data.message || 'API call failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        console.error('Error details:', {
            message: error.message,
            stack: error.stack,
            url: url,
            config: config
        });
        throw error;
    }
}

// Session management
function setSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

function getCurrentUser() {
    try {
        const userData = localStorage.getItem(USER_KEY);
        return userData ? JSON.parse(userData) : null;
    } catch (e) {
        return null;
    }
}

function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

// User management functions
async function register(payload) {
    try {
        const response = await apiCall('/auth/register', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        return response;
    } catch (error) {
        return { ok: false, message: error.message };
    }
}

async function login({ username, password }) {
    try {
        const response = await apiCall('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        
        if (response.ok) {
            setSession(response.token, response.user);
        }
        
        return response;
    } catch (error) {
        return { ok: false, message: error.message };
    }
}

async function logout() {
    try {
        await apiCall('/auth/logout', { method: 'POST' });
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        clearSession();
        window.location.href = 'index.html';
    }
}

// Navbar update function
function updateNavbar() {
    const links = document.getElementById('authLinks');
    if (!links) return;
    
    const user = getCurrentUser();
    if (user) {
        const roleText = user.role === 'admin' ? ' (Admin)' : '';
        links.innerHTML = `<span class="navbar-text text-white me-2">Hi, ${user.name}${roleText}</span>
            <a class="btn btn-outline-light" href="#" id="logoutBtnNav">Logout</a>`;
        document.getElementById('logoutBtnNav').addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
}

// Complaint management functions
async function saveComplaint(complaint) {
    try {
        const response = await apiCall('/complaints', {
            method: 'POST',
            body: JSON.stringify(complaint)
        });
        return response;
    } catch (error) {
        return { ok: false, message: error.message };
    }
}

async function getComplaintsByUser(username) {
    try {
        const response = await apiCall('/complaints/my');
        return response.complaints || [];
    } catch (error) {
        console.error('Get complaints error:', error);
        return [];
    }
}

// Expose functions for inline scripts
window.register = register;
window.login = login;
window.logout = logout;
window.updateNavbar = updateNavbar;
window.getCurrentUser = getCurrentUser;
window.saveComplaint = saveComplaint;
window.getComplaintsByUser = getComplaintsByUser;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in and update navbar
    updateNavbar();
    
    // Add global error handler for API calls
    window.addEventListener('unhandledrejection', (event) => {
        console.error('Unhandled promise rejection:', event.reason);
    });
});