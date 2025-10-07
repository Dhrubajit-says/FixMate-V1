# FixMate - Home Repair & Maintenance Platform

A production-grade platform connecting homeowners with trusted repair and maintenance professionals.

## 🏗️ Project Structure

```
Fixmate-main/
├── backend/                 # Node.js backend API
│   ├── config/             # Configuration files
│   ├── middleware/         # Security & auth middleware
│   ├── routes/            # API endpoints
│   ├── services/          # Business logic services
│   ├── utils/             # Utility functions
│   ├── uploads/           # Local file storage
│   └── data/              # Application data
├── frontend/              # React frontend application
│   ├── public/            # Static assets
│   ├── src/               # Source code
│   │   ├── components/    # React components
│   │   ├── services/      # API services
│   │   ├── hooks/         # Custom React hooks
│   │   ├── utils/         # Utility functions
│   │   └── config/        # Frontend configuration
│   └── package.json       # Frontend dependencies
├── database/              # Database schemas and migrations
│   ├── schemas/           # Database schemas
│   └── migrations/        # Database migrations
├── docs/                  # Documentation
├── scripts/               # Deployment and utility scripts
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (>=18.0.0)
- npm
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Fixmate-main
   ```

2. **Install dependencies**
   ```bash
   # Backend dependencies
   cd backend && npm install
   
   # Frontend dependencies
   cd ../frontend && npm install
   ```

3. **Environment Setup**
   ```bash
   # Copy environment template
   cp frontend/.env.example frontend/.env
   cp backend/.env.example backend/.env
   
   # Configure your Supabase credentials
   # Edit frontend/.env and backend/.env
   ```

4. **Database Setup**
   ```bash
   # Run database migrations
   # See docs/database-setup.md for detailed instructions
   ```

### Development

```bash
# Start backend server (Terminal 1)
cd backend && npm start

# Start frontend development server (Terminal 2)
cd frontend && npm start
```

### Production Build

```bash
# Build frontend for production
cd frontend && npm run build

# Start production server
cd backend && npm start
```

## 🌐 URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001
- **Admin Dashboard**: http://localhost:3000/admin

## 📚 Documentation

- [Database Setup](docs/database-setup.md)
- [API Documentation](docs/api-documentation.md)
- [Deployment Guide](docs/deployment-guide.md)
- [Security Guide](docs/security-guide.md)

## 🔧 Features

- **Vendor Registration** - Complete application process
- **Admin Dashboard** - Application management
- **File Upload** - Secure document handling
- **Real-time Updates** - Live application status
- **Security** - Enterprise-grade security measures

## 🛡️ Security

This application implements production-grade security measures:
- Input validation and sanitization
- File type validation
- Path traversal protection
- Environment-based configuration
- Rate limiting
- Security headers

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support and questions, please contact the development team.
# FixMate-V1
# FixMate-V1
