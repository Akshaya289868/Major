const express = require('express');
const { body, validationResult } = require('express-validator');
const { Complaint, Department, findBestDepartmentMatch } = require('../database/models');
const { authenticateToken } = require('./auth');

const router = express.Router();

// Create complaint endpoint
router.post('/', authenticateToken, [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('description').trim().notEmpty().withMessage('Description is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                ok: false, 
                message: errors.array()[0].msg 
            });
        }

        const { name, email, contact, description, department_id } = req.body;
        const userId = req.user.id;
        const username = req.user.username;

        let finalDepartmentId = department_id;

        // Auto-route to department if not specified
        if (!finalDepartmentId || finalDepartmentId === 'undefined' || finalDepartmentId === '' || finalDepartmentId === 'null') {
            const bestMatch = await findBestDepartmentMatch(description);
            if (bestMatch) {
                finalDepartmentId = bestMatch._id;
            } else {
                finalDepartmentId = null;
            }
        }

        // Ensure we don't pass invalid values to MongoDB
        if (finalDepartmentId === 'undefined' || finalDepartmentId === 'null' || finalDepartmentId === '') {
            finalDepartmentId = null;
        }

        const complaint = new Complaint({
            user: userId,
            username,
            name,
            email,
            contact: contact || null,
            description,
            department: finalDepartmentId
        });

        await complaint.save();

        // Populate department info for response
        await complaint.populate('department', 'name contact_email contact_phone');

        res.status(201).json({ 
            ok: true, 
            message: 'Complaint submitted successfully',
            complaint: {
                id: complaint._id,
                name: complaint.name,
                email: complaint.email,
                contact: complaint.contact,
                description: complaint.description,
                status: complaint.status,
                department_name: complaint.department?.name || 'Not Assigned',
                dept_email: complaint.department?.contact_email,
                dept_phone: complaint.department?.contact_phone,
                created_at: complaint.createdAt
            }
        });

    } catch (error) {
        console.error('Create complaint error:', error);
        res.status(500).json({ 
            ok: false, 
            message: 'Failed to submit complaint. Please try again.' 
        });
    }
});

// Get user's complaints
router.get('/my', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const complaints = await Complaint.find({ user: userId })
            .populate('department', 'name contact_email contact_phone')
            .sort({ createdAt: -1 });

        // Transform complaints to match frontend expectations
        const transformedComplaints = complaints.map(complaint => ({
            id: complaint._id,
            name: complaint.name,
            email: complaint.email,
            contact: complaint.contact,
            description: complaint.description,
            status: complaint.status,
            notes: complaint.notes,
            created_at: complaint.createdAt,
            updated_at: complaint.updatedAt,
            department_name: complaint.department?.name || 'Not Assigned',
            dept_email: complaint.department?.contact_email,
            dept_phone: complaint.department?.contact_phone
        }));

        res.json({ 
            ok: true, 
            complaints: transformedComplaints
        });

    } catch (error) {
        console.error('Get complaints error:', error);
        res.status(500).json({ 
            ok: false, 
            message: 'Failed to retrieve complaints' 
        });
    }
});


// Get specific complaint by ID
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const complaintId = req.params.id;
        const complaint = await Complaint.findById(complaintId)
            .populate('department', 'name contact_email contact_phone');

        if (!complaint) {
            return res.status(404).json({ 
                ok: false, 
                message: 'Complaint not found' 
            });
        }

        // Check if user owns the complaint
        if (complaint.user.toString() !== req.user.id) {
            return res.status(403).json({ 
                ok: false, 
                message: 'Access denied' 
            });
        }

        // Transform complaint to match frontend expectations
        const transformedComplaint = {
            id: complaint._id,
            name: complaint.name,
            email: complaint.email,
            contact: complaint.contact,
            description: complaint.description,
            status: complaint.status,
            notes: complaint.notes,
            created_at: complaint.createdAt,
            updated_at: complaint.updatedAt,
            department_name: complaint.department?.name || 'Not Assigned',
            dept_email: complaint.department?.contact_email,
            dept_phone: complaint.department?.contact_phone
        };

        res.json({ 
            ok: true, 
            complaint: transformedComplaint
        });

    } catch (error) {
        console.error('Get complaint error:', error);
        res.status(500).json({ 
            ok: false, 
            message: 'Failed to retrieve complaint' 
        });
    }
});

// Get all departments
router.get('/departments/list', async (req, res) => {
    try {
        const departments = await Department.find().sort({ name: 1 });
        res.json({ 
            ok: true, 
            departments 
        });
    } catch (error) {
        console.error('Get departments error:', error);
        res.status(500).json({ 
            ok: false, 
            message: 'Failed to retrieve departments' 
        });
    }
});

module.exports = router;
