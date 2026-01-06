const express = require('express');
const { Complaint, Department } = require('../database/models');
const { authenticateToken, requireAdmin } = require('./auth');

const router = express.Router();

// Get all complaints (admin view)
router.get('/complaints', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .populate('department', 'name contact_email contact_phone')
            .populate('user', 'name username email')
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
            dept_phone: complaint.department?.contact_phone,
            user: complaint.user
        }));

        res.json({ 
            ok: true, 
            complaints: transformedComplaints
        });
    } catch (error) {
        console.error('Get all complaints error:', error);
        res.status(500).json({ 
            ok: false, 
            message: 'Failed to retrieve complaints' 
        });
    }
});

// Update complaint status
router.put('/complaints/:id/status', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { status, notes } = req.body;

        console.log('Updating complaint status:', { id, status, notes });

        if (!['Pending', 'In Progress', 'Resolved', 'Closed'].includes(status)) {
            console.log('Invalid status provided:', status);
            return res.status(400).json({ 
                ok: false, 
                message: 'Invalid status' 
            });
        }

        const complaint = await Complaint.findByIdAndUpdate(
            id,
            { status, notes, updatedAt: new Date() },
            { new: true }
        );
        
        console.log('Updated complaint:', complaint);
        
        if (!complaint) {
            console.log('Complaint not found with id:', id);
            return res.status(404).json({ 
                ok: false, 
                message: 'Complaint not found' 
            });
        }

        console.log('Status update successful');
        res.json({ 
            ok: true, 
            message: 'Complaint status updated successfully' 
        });

    } catch (error) {
        console.error('Update complaint status error:', error);
        res.status(500).json({ 
            ok: false, 
            message: 'Failed to update complaint status' 
        });
    }
});

// Get all departments
router.get('/departments', authenticateToken, requireAdmin, async (req, res) => {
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

