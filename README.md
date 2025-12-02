# TaskEarn - Task Earning Platform

A comprehensive task-earning web application where users can earn real money by completing simple tasks like app installs, signups, and surveys. Built with Next.js, React, Node.js, Express, and MongoDB.

## Features

### User Features
- ✅ User registration and authentication (JWT-based)
- ✅ Browse and complete tasks
- ✅ Upload proof (images/text) for task completion
- ✅ Real-time wallet with earnings tracking
- ✅ Withdraw money to UPI or bank account
- ✅ Referral system (10% lifetime earnings from referrals)
- ✅ Profile management with payment details
- ✅ Task submission tracking and history

### Admin Features
- ✅ Admin dashboard with platform analytics
- ✅ Task management (CRUD operations)
- ✅ Review and approve/reject user submissions
- ✅ Process withdrawal requests
- ✅ User management (view, activate/deactivate, change roles)
- ✅ Platform statistics and insights

## Technology Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **React Hook Form** - Form handling
- **React Dropzone** - File upload
- **React Hot Toast** - Toast notifications
- **Heroicons** - SVG icons

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **BcryptJS** - Password hashing
- **Multer** - File upload handling
- **Express Validator** - Input validation

## Project Structure

```
task-earning-platform/
├── client/                 # Next.js frontend
│   ├── src/
│   │   ├── app/           # App Router pages
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   └── lib/           # Utility functions
│   └── package.json
├── server/                # Express backend
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   └── uploads/           # File uploads directory
└── package.json           # Root package.json
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

### 1. Clone the Repository
```bash
git clone <repository-url>
cd task-earning-platform
```

### 2. Install Dependencies
```bash
# Install all dependencies (root, client, and server)
npm run install-all

# Or install manually:
# Root dependencies
npm install

# Client dependencies
cd client && npm install

# Server dependencies  
cd ../server && npm install
```

### 3. Environment Configuration

#### Server Environment Variables
Create a `.env` file in the `server/` directory:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/task-earning
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=30d
FRONTEND_URL=http://localhost:3000
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5MB
ADMIN_EMAIL=admin@taskearning.com
ADMIN_PASSWORD=admin123
```

#### Client Environment Variables
Create a `.env.local` file in the `client/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Database Setup

#### Option 1: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. The app will create the database automatically

#### Option 2: MongoDB Atlas (Cloud)
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Get your connection string
3. Update `MONGODB_URI` in server `.env` file

### 5. Start the Application

#### Development Mode
```bash
# Start both client and server in development mode
npm run dev

# Or start separately:
# Server only
npm run server:dev

# Client only  
npm run client:dev
```

#### Production Mode
```bash
# Build the client
npm run build

# Start the server
npm start
```

## Default Accounts

The application comes with demo accounts for testing:

### User Account
- **Email:** user@demo.com
- **Password:** user123
- **Role:** user

### Admin Account
- **Email:** admin@demo.com  
- **Password:** admin123
- **Role:** admin

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/change-password` - Change password

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create task (Admin only)
- `PUT /api/tasks/:id` - Update task (Admin only)
- `DELETE /api/tasks/:id` - Delete task (Admin only)

### Submissions
- `GET /api/submissions` - Get user submissions
- `POST /api/submissions` - Submit task completion
- `PUT /api/submissions/:id/review` - Review submission (Admin only)
- `GET /api/submissions/stats` - Get submission statistics

### Wallet
- `GET /api/wallet/balance` - Get wallet balance
- `GET /api/wallet/transactions` - Get transaction history
- `POST /api/wallet/withdraw` - Request withdrawal
- `GET /api/wallet/withdrawals` - Get withdrawal history

### Admin
- `GET /api/admin/dashboard` - Get admin dashboard data
- `GET /api/admin/users` - Get all users (Admin only)
- `PUT /api/admin/users/:id` - Update user (Admin only)
- `GET /api/admin/withdrawals` - Get all withdrawals (Admin only)
- `PUT /api/admin/withdrawals/:id` - Process withdrawal (Admin only)

### Referrals
- `GET /api/referrals` - Get user referrals
- `GET /api/referrals/stats` - Get referral statistics
- `GET /api/referrals/leaderboard` - Get top referrers

## Features in Detail

### Task System
- Multiple task categories (App Install, Signup, Survey, etc.)
- Difficulty levels (Easy, Medium, Hard)
- Proof requirements (Image, Text, or Both)
- Automatic submission tracking
- Admin review and approval system

### Wallet System
- Real-time balance tracking
- Transaction history with categories
- Withdrawal system with multiple payment methods
- Automatic earnings calculation
- Referral bonus tracking

### Admin Panel
- Comprehensive dashboard with statistics
- Task management interface
- Submission review system
- User management tools
- Withdrawal processing workflow
- Platform analytics and insights

### Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Role-based access control
- File upload restrictions and validation

## Deployment

### Local Development
1. Follow the installation steps above
2. Run `npm run dev` to start both frontend and backend
3. Access the application at `http://localhost:3000`

### Production Deployment
1. Build the client: `npm run build`
2. Set environment variables for production
3. Start the server: `npm start`
4. Configure reverse proxy (nginx recommended)
5. Set up SSL certificate (Let's Encrypt recommended)

### Docker Deployment
A Docker configuration can be added for containerized deployment.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@taskearning.com or create an issue in the repository.

## Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Automated task approval system
- [ ] Multi-language support
- [ ] API for third-party integrations
- [ ] Advanced referral features
- [ ] Task categories expansion
- [ ] Payment gateway integrations

---

Built with ❤️ by the TaskEarn Team