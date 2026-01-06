const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { User } = require('../database/models');

const router = express.Router();

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ ok: false, message: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ ok: false, message: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// Middleware to check admin role
const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ ok: false, message: 'Admin access required' });
    }
    next();
};

// Register endpoint
router.post('/register', [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('confirmPassword').custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error('Passwords do not match');
        }
        return true;
    }),
    body('role').isIn(['user', 'admin']).withMessage('Role must be either user or admin')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                ok: false, 
                message: errors.array()[0].msg 
            });
        }

        const { name, username, email, password, role } = req.body;

        // Check if username already exists
        const existingUser = await User.findOne({ username: username.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ 
                ok: false, 
                message: 'Username already exists' 
            });
        }

        // Check if email already exists
        const existingEmail = await User.findOne({ email: email.toLowerCase() });
        if (existingEmail) {
            return res.status(400).json({ 
                ok: false, 
                message: 'Email already exists' 
            });
        }

        // Create user
        const user = new User({ name, username: username.toLowerCase(), email: email.toLowerCase(), password, role });
        await user.save();
        
        res.status(201).json({ 
            ok: true, 
            message: 'Registration successful. Please login.',
            user: { id: user._id, name: user.name, username: user.username, email: user.email, role: user.role }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            ok: false, 
            message: 'Registration failed. Please try again.' 
        });
    }
});

// Login endpoint
router.post('/login', [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                ok: false, 
                message: errors.array()[0].msg 
            });
        }

        const { username, password } = req.body;

        // Find user
        const user = await User.findOne({ username: username.toLowerCase() });
        if (!user) {
            return res.status(401).json({ 
                ok: false, 
                message: 'Invalid credentials' 
            });
        }

        // Validate password
        const isValidPassword = await user.comparePassword(password);
        if (!isValidPassword) {
            return res.status(401).json({ 
                ok: false, 
                message: 'Invalid credentials' 
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { 
                id: user._id, 
                username: user.username,
                role: user.role
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({ 
            ok: true, 
            message: 'Login successful',
            token,
            user: { 
                id: user._id, 
                name: user.name, 
                username: user.username, 
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            ok: false, 
            message: 'Login failed. Please try again.' 
        });
    }
});

// Get current user endpoint
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ 
                ok: false, 
                message: 'User not found' 
            });
        }

        res.json({ 
            ok: true, 
            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ 
            ok: false, 
            message: 'Failed to get user information' 
        });
    }
});

// Logout endpoint (client-side token removal)
router.post('/logout', (req, res) => {
    res.json({ 
        ok: true, 
        message: 'Logged out successfully' 
    });
});

module.exports = router;
module.exports.authenticateToken = authenticateToken;
module.exports.requireAdmin = requireAdmin;
