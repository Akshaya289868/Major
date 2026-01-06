const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB connection
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/complaint_system';
        await mongoose.connect(mongoURI);
        console.log('MongoDB connected successfully');
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
};

// User Schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        required: true,
        enum: ['user', 'admin'],
        default: 'user'
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

// Department Schema
const departmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    contact_email: {
        type: String,
        trim: true
    },
    contact_phone: {
        type: String,
        trim: true
    },
    keywords: [{
        type: String,
        trim: true
    }]
}, {
    timestamps: true
});

// Complaint Schema
const complaintSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    username: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true
    },
    contact: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        default: null
    },
    status: {
        type: String,
        default: 'Pending',
        enum: ['Pending', 'In Progress', 'Resolved', 'Closed']
    },
    notes: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

// Create models
const User = mongoose.model('User', userSchema);
const Department = mongoose.model('Department', departmentSchema);
const Complaint = mongoose.model('Complaint', complaintSchema);

// Initialize default departments
const initializeDefaultDepartments = async () => {
    try {
        const departmentCount = await Department.countDocuments();
        
        if (departmentCount === 0) {
            const defaultDepartments = [
                {
                    name: 'Municipal Corporation',
                    description: 'Handles water supply, sewage, roads, street lighting, and general civic issues',
                    contact_email: 'municipal@city.gov',
                    contact_phone: '+91-XXX-XXXXXXX',
                    keywords: ['water', 'sewage', 'road', 'street', 'light', 'garbage', 'drainage', 'pothole', 'streetlight']
                },
                {
                    name: 'Electricity Department',
                    description: 'Handles power supply, electrical connections, and power-related complaints',
                    contact_email: 'electricity@city.gov',
                    contact_phone: '+91-XXX-XXXXXXX',
                    keywords: ['electricity', 'power', 'current', 'transformer', 'wire', 'meter', 'billing', 'outage']
                },
                {
                    name: 'Police Department',
                    description: 'Handles law and order, traffic violations, and security-related issues',
                    contact_email: 'police@city.gov',
                    contact_phone: '+91-XXX-XXXXXXX',
                    keywords: ['police', 'crime', 'theft', 'traffic', 'violation', 'security', 'accident', 'harassment']
                },
                {
                    name: 'Health Department',
                    description: 'Handles public health, sanitation, and medical emergency issues',
                    contact_email: 'health@city.gov',
                    contact_phone: '+91-XXX-XXXXXXX',
                    keywords: ['health', 'hospital', 'medical', 'sanitation', 'disease', 'vaccination', 'clinic']
                },
                {
                    name: 'Transport Department',
                    description: 'Handles public transport, vehicle registration, and traffic management',
                    contact_email: 'transport@city.gov',
                    contact_phone: '+91-XXX-XXXXXXX',
                    keywords: ['transport', 'bus', 'vehicle', 'license', 'registration', 'traffic', 'parking']
                }
            ];

            await Department.insertMany(defaultDepartments);
            console.log('Default departments created successfully');
        }
    } catch (error) {
        console.error('Error initializing default departments:', error);
    }
};

// Auto-route complaint to appropriate department based on keywords
const findBestDepartmentMatch = async (description) => {
    try {
        const departments = await Department.find();
        const desc = description.toLowerCase();
        let bestMatch = null;
        let maxMatches = 0;

        departments.forEach(dept => {
            let matches = 0;
            dept.keywords.forEach(keyword => {
                if (desc.includes(keyword.toLowerCase())) {
                    matches++;
                }
            });

            if (matches > maxMatches) {
                maxMatches = matches;
                bestMatch = dept;
            }
        });

        return bestMatch;
    } catch (error) {
        console.error('Error finding department match:', error);
        return null;
    }
};

module.exports = {
    connectDB,
    User,
    Department,
    Complaint,
    initializeDefaultDepartments,
    findBestDepartmentMatch
};