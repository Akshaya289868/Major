# Complaint Management System - Setup Instructions

## Overview
This is a web portal for complaint management that automatically routes complaints to appropriate government departments. The system uses MongoDB database and includes automatic department routing based on complaint keywords.

## Features
- User registration and authentication
- Complaint submission with automatic department routing
- Department management (Municipal, Electricity, Police, Health, Transport)
- Admin panel for complaint management
- Real-time status tracking
- Contact information for each department

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. MongoDB Setup
Make sure you have MongoDB installed and running on your system:
- **Local MongoDB**: Install MongoDB Community Edition and start the service
- **MongoDB Atlas**: Use cloud MongoDB (recommended for production)

### 3. Environment Configuration
Create a `.env` file in the `backend` directory with the following content:
```
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/complaint_system
```

### 4. Start the Server
```bash
cd backend
npm start
```

Or for development with auto-restart:
```bash
cd backend
npm run dev
```

### 5. Access the Application
- Open your browser and go to: `http://localhost:3000`
- Register a new account or login
- Submit complaints and see them automatically routed to appropriate departments

## Government Departments

The system includes the following departments with automatic keyword-based routing:

1. **Municipal Corporation**
   - Keywords: water, sewage, road, street, light, garbage, drainage, pothole, streetlight
   - Handles: Water supply, sewage, roads, street lighting, general civic issues

2. **Electricity Department**
   - Keywords: electricity, power, current, transformer, wire, meter, billing, outage
   - Handles: Power supply, electrical connections, power-related complaints

3. **Police Department**
   - Keywords: police, crime, theft, traffic, violation, security, accident, harassment
   - Handles: Law and order, traffic violations, security-related issues

4. **Health Department**
   - Keywords: health, hospital, medical, sanitation, disease, vaccination, clinic
   - Handles: Public health, sanitation, medical emergency issues

5. **Transport Department**
   - Keywords: transport, bus, vehicle, license, registration, traffic, parking
   - Handles: Public transport, vehicle registration, traffic management

## How It Works

1. **User Registration/Login**: Users create accounts and login to the system
2. **Complaint Submission**: Users submit complaints with descriptions
3. **Automatic Routing**: The system analyzes complaint descriptions and automatically routes them to the most appropriate department based on keywords
4. **Manual Override**: Users can also manually select a department if they prefer
5. **Status Tracking**: Complaints can be tracked through different statuses (Pending, In Progress, Resolved, Closed)
6. **Admin Management**: Administrators can view all complaints and update their status

## Database

The system uses MongoDB database. Make sure MongoDB is installed and running on your system. The database will be automatically created when you first run the application.

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Complaints
- `POST /api/complaints` - Submit complaint
- `GET /api/complaints/my` - Get user's complaints
- `GET /api/complaints/:id` - Get specific complaint
- `GET /api/complaints/departments/list` - Get all departments

### Admin
- `GET /api/admin/complaints` - Get all complaints (admin)
- `PUT /api/admin/complaints/:id/status` - Update complaint status
- `GET /api/admin/departments` - Get all departments (admin)

## File Structure
```
Mini-Frontend-main/
├── backend/
│   ├── database/
│   │   ├── models.js          # MongoDB models and functions
│   │   └── init.js           # Database initialization
│   ├── routes/
│   │   ├── auth.js           # Authentication routes
│   │   ├── complaints.js     # Complaint routes
│   │   └── admin.js          # Admin routes
│   ├── server.js             # Main server file
│   ├── package.json          # Dependencies
│   └── .env                  # Environment variables
├── assets/
│   ├── css/
│   │   └── styles.css        # Custom styles
│   └── js/
│       └── app.js            # Frontend JavaScript
├── index.html                # Home page
├── login.html                # Login page
├── register.html             # Registration page
├── complaint.html            # Complaint submission
├── my-complaints.html        # User's complaints
├── admin.html                # Admin panel
└── start-server.bat          # Windows batch file to start server
```

## Troubleshooting

1. **Port already in use**: Change the PORT in `.env` file
2. **MongoDB connection errors**: Make sure MongoDB is running and the connection string is correct
3. **Database errors**: Check MongoDB logs and ensure the database is accessible
4. **Permission errors**: Make sure you have write permissions in the backend directory

## Security Notes

- Change the JWT_SECRET in production
- Implement proper user roles and permissions
- Add input validation and sanitization
- Use HTTPS in production
- Implement rate limiting for API endpoints

