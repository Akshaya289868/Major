# Role-Based Authentication System

This document explains the role-based authentication system implemented in the Complaint Management System.

## Overview

The system now supports two user roles:
- **User**: Can register complaints and view their own complaints
- **Admin**: Can view all complaints, update complaint status, and access admin panel

## Features Implemented

### 1. Backend Changes

#### User Model Updates
- Added `role` field to User schema with enum values: `['user', 'admin']`
- Default role is `'user'`
- Role is included in JWT tokens

#### Authentication Routes
- **Registration**: Now requires role selection
- **Login**: Validates role during login
- **Role Validation**: Users can only login with their assigned role

#### Admin Middleware
- `requireAdmin` middleware protects admin routes
- All admin endpoints now require admin role

### 2. Frontend Changes

#### Login Page
- **Automatic role detection** - No manual role selection needed
- Role-based redirection after login
- Admin users → `admin.html`
- Regular users → `index.html`

#### Registration Page
- Added role selection during registration
- Both user and admin roles can be selected

#### Navigation
- Role-based navigation elements
- Admin panel only visible to admin users
- Role indicator in navbar

#### Access Control
- Admin panel checks user role
- Non-admin users redirected with error message

## How to Use

### 1. Start the Server
```bash
cd backend
npm install
npm start
```

### 2. Register Users
1. Go to `register.html`
2. Fill in user details
3. Select role (User or Admin)
4. Submit registration

### 3. Login
1. Go to `login.html`
2. Enter username and password
3. Submit login (role is automatically detected)

### 4. Role-Based Access
- **User Role**: Can access complaint submission and personal complaint viewing
- **Admin Role**: Can access admin panel to view and manage all complaints

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register with role
- `POST /api/auth/login` - Login with automatic role detection
- `GET /api/auth/me` - Get current user info

### Admin (Protected)
- `GET /api/admin/complaints` - Get all complaints
- `PUT /api/admin/complaints/:id/status` - Update complaint status
- `GET /api/admin/departments` - Get all departments

## Security Features

1. **Automatic Role Detection**: System automatically detects user role from database
2. **JWT Tokens**: Include role information for authorization
3. **Middleware Protection**: Admin routes protected with `requireAdmin` middleware
4. **Frontend Validation**: Client-side role checking and redirection
5. **Access Control**: Admin panel blocks non-admin users

## Testing

Use the `test-role-system.html` file to test the complete role-based authentication flow:

1. Register test users with different roles
2. Test login with correct and incorrect roles
3. Verify role-based access control
4. Test admin panel access restrictions

## Database Schema

```javascript
// User Schema
{
  name: String,
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['user', 'admin']),
  createdAt: Date,
  updatedAt: Date
}
```

## JWT Token Structure

```javascript
{
  id: user._id,
  username: user.username,
  role: user.role,
  exp: expiration_timestamp
}
```

## Error Handling

- Invalid credentials during login
- Access denied for non-admin users
- Automatic role detection from database
- Proper error messages for all scenarios

## Future Enhancements

- Role-based permissions for different admin levels
- Department-specific admin roles
- User role management interface
- Audit logging for role changes
