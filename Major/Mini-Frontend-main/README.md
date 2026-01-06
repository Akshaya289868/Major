# Complaint System - Full Stack Application

A complete complaint management system with Node.js backend, MongoDB database, and HTML/CSS/JavaScript frontend.

## Features

- **User Registration & Authentication**: Secure user registration and login with JWT tokens
- **Complaint Management**: Users can submit and view their complaints
- **Admin Dashboard**: View and manage all complaints from all users
- **Database Storage**: MongoDB database for persistent data storage
- **RESTful API**: Clean API endpoints for all operations
- **Responsive Design**: Bootstrap-based responsive UI

## Project Structure

```
Mini-Frontend/
├── backend/                 # Node.js backend
│   ├── database/           # Database models and initialization
│   ├── routes/            # API route handlers
│   ├── server.js          # Main server file
│   └── package.json       # Backend dependencies
├── assets/                # Frontend assets
│   ├── css/              # Stylesheets
│   └── js/               # JavaScript files
├── *.html                # Frontend pages
└── README.md             # This file
```

## Backend Setup

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)
- MongoDB (local installation or MongoDB Atlas account)

### Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp env.example .env
   ```

4. **Setup MongoDB:**
   
   **Option A: Local MongoDB**
   - Install MongoDB locally
   - Start MongoDB service
   - Default connection: `mongodb://localhost:27017/complaint_system`
   
   **Option B: MongoDB Atlas (Cloud)**
   - Create free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Create a cluster
   - Get connection string and update `MONGODB_URI` in `.env`

5. Start the server:
   ```bash
   # Development mode (with auto-restart)
   npm run dev
   
   # Production mode
   npm start
   ```

The server will start on `http://localhost:3000`

## Frontend Setup

The frontend is served by the backend server. Simply start the backend server and navigate to `http://localhost:3000` in your browser.

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/logout` - User logout

### Complaints
- `POST /api/complaints` - Create new complaint
- `GET /api/complaints/my` - Get user's complaints
- `GET /api/complaints/:id` - Get specific complaint
- `GET /api/complaints/all` - Get all complaints (admin only)

## Database Schema

### Users Table
- `id` - Primary key
- `name` - User's full name
- `username` - Unique username
- `email` - Unique email address
- `password` - Hashed password
- `role` - User role (default: 'User')
- `created_at` - Registration timestamp

### Complaints Table
- `id` - Primary key
- `user_id` - Foreign key to users table
- `username` - Username for quick reference
- `name` - Complainant's name
- `email` - Complainant's email
- `contact` - Contact number (optional)
- `description` - Complaint description
- `status` - Complaint status (default: 'Pending')
- `created_at` - Submission timestamp

## Usage

1. **Register**: Create a new account
2. **Login**: Sign in with your credentials
3. **Submit Complaint**: Fill out the complaint form
4. **View Complaints**: See all your submitted complaints

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Input validation and sanitization
- CORS protection
- SQL injection prevention

## Development

### Adding New Features

1. **Backend**: Add new routes in the `routes/` directory
2. **Frontend**: Update JavaScript functions in `assets/js/app.js`
3. **Database**: Modify models in `database/models.js`

### Environment Variables

- `PORT` - Server port (default: 3000)
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Environment mode (development/production)

## Troubleshooting

### Common Issues

1. **Port already in use**: Change the PORT in `.env` file
2. **Database errors**: Delete `complaints.db` to reset the database
3. **CORS errors**: Check the CORS configuration in `server.js`

### Logs

Check the console output for detailed error messages and API logs.

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET`
3. Consider using a production database (PostgreSQL, MySQL)
4. Set up proper logging and monitoring
5. Use a reverse proxy (nginx) for serving static files

## License

MIT License - feel free to use and modify as needed.
