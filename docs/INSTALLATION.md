# FlowOps Platform - Installation Guide

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [System Requirements](#system-requirements)
4. [Installation Steps](#installation-steps)
5. [Environment Configuration](#environment-configuration)
6. [Database Setup](#database-setup)
7. [Running the Application](#running-the-application)
8. [Loading Seed Data](#loading-seed-data)
9. [Production Deployment](#production-deployment)
10. [Troubleshooting](#troubleshooting)
11. [Verification](#verification)

---

## Overview

FlowOps is a comprehensive IT Operations and Workflow Automation Platform with:
- **Frontend**: React 18+ with Vite, Tailwind CSS
- **Backend**: Node.js with Express.js
- **Database**: Supabase PostgreSQL
- **Language**: Croatian localization throughout

This guide covers complete setup from development to production deployment.

---

## Prerequisites

Before installing FlowOps, ensure you have the following installed on your system:

### Required Software

| Software | Minimum Version | Recommended Version | Purpose |
|----------|----------------|---------------------|---------|
| **Node.js** | 18.0.0 | 20.x LTS | JavaScript runtime |
| **npm** | 9.0.0 | 10.x | Package manager |
| **Git** | 2.30.0 | Latest | Version control |
| **PostgreSQL** | 14.0 | 15.x | Database (via Supabase) |

### Installation Commands

**Windows:**
```powershell
# Install Node.js (includes npm)
# Download from: https://nodejs.org/

# Verify installations
node --version
npm --version
git --version
```

**macOS:**
```bash
# Using Homebrew
brew install node
brew install git

# Verify installations
node --version
npm --version
git --version
```

**Linux (Ubuntu/Debian):**
```bash
# Install Node.js via NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git

# Verify installations
node --version
npm --version
git --version
```

### Supabase Account

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project (note: project creation takes 2-3 minutes)
3. Save your project credentials:
   - Project URL (`SUPABASE_URL`)
   - Anon/Public Key (`SUPABASE_ANON_KEY`)
   - Service Role Key (`SUPABASE_SERVICE_KEY`)
   - Database Password (`SUPABASE_DB_PASSWORD`)

These can be found in: **Project Settings → API**

---

## System Requirements

### Development Environment

- **CPU**: 2+ cores
- **RAM**: 4 GB minimum, 8 GB recommended
- **Disk Space**: 2 GB free space
- **OS**: Windows 10/11, macOS 11+, Linux (Ubuntu 20.04+)

### Production Environment

- **CPU**: 4+ cores
- **RAM**: 8 GB minimum, 16 GB recommended
- **Disk Space**: 10 GB free space
- **Network**: Stable internet connection (for Supabase)
- **SSL Certificate**: Required for HTTPS (via Let's Encrypt or similar)

---

## Installation Steps

### 1. Clone the Repository

```bash
# Clone the repository
git clone https://github.com/yourusername/FlowOps.git
cd FlowOps
```

### 2. Install Frontend Dependencies

```bash
# Install frontend packages
npm install
```

Expected output:
```
added 1500+ packages in 30s
```

### 3. Install Backend Dependencies

```bash
# Navigate to backend directory
cd backend
npm install
cd ..
```

Expected output:
```
added 300+ packages in 15s
```

### 4. Verify Installation

```bash
# Check for node_modules in both directories
ls node_modules     # Frontend dependencies
ls backend/node_modules   # Backend dependencies
```

---

## Environment Configuration

### 1. Frontend Environment Variables

Create `.env` file in the **root directory**:

```bash
# Copy the example file
cp .env.example .env
```

Edit `.env`:

```env
# Frontend Environment Variables

# API Base URL (backend server)
VITE_API_BASE_URL=http://localhost:3000
```

**Production configuration:**
```env
VITE_API_BASE_URL=https://api.yourdomain.com
```

### 2. Backend Environment Variables

Create `.env` file in the **backend directory**:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your Supabase credentials:

```env
# Backend Environment Variables

# Server Configuration
NODE_ENV=development
PORT=3000

# Database Configuration (Direct PostgreSQL connection)
DATABASE_URL=postgresql://postgres.xxxxxxxxxxxx:YOUR_DB_PASSWORD@aws-0-eu-central-1.pooler.supabase.com:6543/postgres

# Supabase Configuration
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_DB_PASSWORD=your-database-password

# JWT Configuration
JWT_SECRET=your-secret-key-change-this-in-production-use-long-random-string
JWT_EXPIRY=24h

# External APIs
GITHUB_STATUS_API=https://www.githubstatus.com/api/v2/status.json

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
```

### Important Notes on Environment Variables

#### JWT_SECRET
Generate a strong random secret:

```bash
# Linux/macOS
openssl rand -base64 32

# Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# Node.js (any platform)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Use the output as your `JWT_SECRET`.

#### DATABASE_URL Format
```
postgresql://[USER]:[PASSWORD]@[HOST]:[PORT]/[DATABASE]
```

From Supabase:
1. Go to **Project Settings → Database**
2. Under **Connection String**, select **Connection Pooling** 
3. Copy the URI format and replace `[YOUR-PASSWORD]` with your database password

#### Production Environment
For production, set:
```env
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com
```

---

## Database Setup

### 1. Access Supabase SQL Editor

1. Go to your Supabase project dashboard
2. Navigate to: **SQL Editor** (left sidebar)
3. Click **New Query**

### 2. Create Migrations Tracking Table

Run this SQL first:

```sql
-- Create migrations tracking table
CREATE TABLE IF NOT EXISTS _migrations (
  id SERIAL PRIMARY KEY,
  filename VARCHAR(255) UNIQUE NOT NULL,
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Apply Database Migrations

Migrations are located in `supabase/migrations/` directory. Apply them **in order**:

#### Method A: Manual Application (Recommended for first-time setup)

For each `.sql` file in `supabase/migrations/`:

1. Open the file (e.g., `20240101000000_create_users_table.sql`)
2. Copy the entire SQL content
3. Paste into Supabase SQL Editor
4. Click **Run**
5. After successful execution, record the migration:

```sql
INSERT INTO _migrations (filename) VALUES ('20240101000000_create_users_table.sql');
```

Repeat for all migration files in order.

#### Method B: Using Migration Script

```bash
cd backend
node apply-migrations-supabase.js
```

This script will:
- List all available migrations
- Show which migrations have been applied
- Provide instructions for pending migrations

**Note**: Due to Supabase API limitations, you'll still need to apply SQL manually in the SQL Editor, but the script helps track what needs to be done.

### 4. Verify Database Schema

Run this verification query in Supabase SQL Editor:

```sql
-- Check all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Expected tables:
- `_migrations`
- `announcement_categories`
- `announcements`
- `assets`
- `audit_logs`
- `external_service_status`
- `ticket_comments`
- `ticket_history`
- `tickets`
- `users`
- `workflow_executions`
- `workflow_rules`

### 5. Verify Table Structure

Check a sample table:

```sql
-- Verify users table structure
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'users'
ORDER BY ordinal_position;
```

---

## Running the Application

### Development Mode

#### Option 1: Run Both Services Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

Expected output:
```
🚀 FlowOps Backend Server starting...
✓ Database connected
✓ Server running on http://localhost:3000
✓ API available at http://localhost:3000/api/v1
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

Expected output:
```
VITE v8.3.8  ready in 1234 ms

➜  Local:   http://localhost:5173/
➜  Network: http://192.168.1.100:5173/
```

#### Option 2: Run Concurrently (Recommended)

Create a script to run both services (add to root `package.json`):

```json
{
  "scripts": {
    "dev": "npm run dev --prefix backend & npm run dev",
    "dev:backend": "npm run dev --prefix backend",
    "dev:frontend": "npm run dev"
  }
}
```

Then run:
```bash
npm run dev
```

### Production Mode

#### Build the Frontend

```bash
# Build frontend for production
npm run build
```

This creates optimized files in `dist/` directory.

#### Run Backend in Production

```bash
cd backend
NODE_ENV=production npm start
```

#### Serve Frontend

Use a web server to serve the `dist/` directory:

**Using Node.js serve:**
```bash
npm install -g serve
serve -s dist -p 5173
```

**Using nginx (see Production Deployment section)**

---

## Loading Seed Data

Seed data provides realistic demo content with 5 users, 10 tickets, 5 announcements, 8 assets, and workflow rules - all in Croatian.

### 1. Access Supabase SQL Editor

Navigate to: **SQL Editor → New Query**

### 2. Load Seed Data

Copy the content of `supabase/seed.sql` and run it in SQL Editor.

**Or use command line:**

```bash
# If you have PostgreSQL client installed
psql "postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres" < supabase/seed.sql
```

### 3. Verify Seed Data

```sql
-- Check user count
SELECT COUNT(*) as user_count FROM users;
-- Expected: 5

-- Check ticket count
SELECT COUNT(*) as ticket_count FROM tickets;
-- Expected: 10

-- Check announcement count
SELECT COUNT(*) as announcement_count FROM announcements;
-- Expected: 5

-- Check asset count
SELECT COUNT(*) as asset_count FROM assets;
-- Expected: 8
```

### 4. Demo User Accounts

All demo users have the password: **`FlowOps2024!`**

| Email | Role | Name |
|-------|------|------|
| admin@flowops.hr | Administrator | Marko Horvat |
| tehnicar@flowops.hr | Tehničar | Ana Kovačić |
| ivan.novak@flowops.hr | Registrirani_Korisnik | Ivan Novak |
| petra.babic@flowops.hr | Registrirani_Korisnik | Petra Babić |
| josip.maric@flowops.hr | Registrirani_Korisnik | Josip Marić |

---

## Production Deployment

### Option 1: Traditional Server Deployment

#### 1. Server Requirements

- Ubuntu 22.04 LTS or similar
- Node.js 20.x installed
- Nginx or Apache for reverse proxy
- SSL certificate (Let's Encrypt recommended)

#### 2. Backend Deployment

```bash
# On your server
cd /var/www/flowops/backend

# Set production environment
export NODE_ENV=production

# Install dependencies (production only)
npm ci --only=production

# Use PM2 for process management
npm install -g pm2
pm2 start src/server.js --name flowops-backend
pm2 save
pm2 startup
```

#### 3. Frontend Deployment

```bash
# Build locally or on server
npm run build

# Copy dist/ to web server
rsync -avz dist/ user@server:/var/www/flowops/frontend/
```

#### 4. Nginx Configuration

Create `/etc/nginx/sites-available/flowops`:

```nginx
# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# Frontend
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/flowops/frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Enable gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/flowops /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 5. SSL Certificate (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com
```

### Option 2: Docker Deployment (Coming Soon)

Docker support with docker-compose will be added in future releases.

### Option 3: Cloud Platform Deployment

#### Vercel (Frontend)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

#### Railway/Render (Backend)

1. Connect your GitHub repository
2. Set environment variables in dashboard
3. Deploy automatically on push

---

## Troubleshooting

### Common Issues

#### 1. "Cannot find module" errors

**Problem**: Missing dependencies

**Solution**:
```bash
# Frontend
npm install

# Backend
cd backend && npm install
```

#### 2. Database connection errors

**Problem**: `connection timeout` or `authentication failed`

**Solution**:
- Verify `DATABASE_URL` in `backend/.env`
- Check Supabase project is not paused (free tier pauses after inactivity)
- Verify database password is correct
- Check connection pooler settings in Supabase

#### 3. CORS errors in browser

**Problem**: `Access-Control-Allow-Origin` error

**Solution**:
- Update `CORS_ORIGIN` in `backend/.env` to match frontend URL
- For development: `http://localhost:5173`
- For production: `https://yourdomain.com`

#### 4. JWT token errors

**Problem**: `invalid signature` or `jwt malformed`

**Solution**:
- Ensure `JWT_SECRET` is set in `backend/.env`
- Clear browser localStorage and login again
- Verify JWT_SECRET hasn't changed (invalidates all tokens)

#### 5. Migrations not applying

**Problem**: Migration errors in Supabase

**Solution**:
- Apply migrations one by one
- Check migration order (they should be run sequentially)
- Verify _migrations table exists
- Check Supabase SQL Editor logs for specific errors

#### 6. Port already in use

**Problem**: `EADDRINUSE: address already in use :::3000`

**Solution**:
```bash
# Find process using port 3000
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/macOS
lsof -i :3000
kill -9 <PID>

# Or change port in backend/.env
PORT=3001
```

#### 7. Frontend shows blank page

**Problem**: Build errors or routing issues

**Solution**:
- Check browser console for errors
- Verify API URL in `.env` is correct
- Rebuild: `npm run build`
- Clear browser cache

### Debug Mode

Enable verbose logging:

```bash
# Backend
DEBUG=* npm run dev

# Check backend logs
cd backend
tail -f logs/error.log
```

### Getting Help

- Check existing issues: [GitHub Issues](https://github.com/yourusername/FlowOps/issues)
- View documentation: `docs/` directory
- Contact support: support@flowops.hr

---

## Verification

### 1. Backend Health Check

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "database": "connected"
}
```

### 2. API Endpoints Check

```bash
curl http://localhost:3000/api/v1
```

Expected response:
```json
{
  "name": "FlowOps API",
  "version": "1.0.0",
  "status": "operational"
}
```

### 3. Frontend Accessibility

Open browser and navigate to: `http://localhost:5173`

You should see:
- FlowOps login page
- Croatian language interface
- Login form with email and password fields

### 4. Test Login

Use a demo account:
- **Email**: `admin@flowops.hr`
- **Password**: `FlowOps2024!`

You should:
- Successfully login
- See dashboard with statistics
- Navigate to different sections (Tiketi, Obavijesti, Imovina)

### 5. Database Verification

Check data exists:

```sql
-- In Supabase SQL Editor
SELECT 
  (SELECT COUNT(*) FROM users) as users,
  (SELECT COUNT(*) FROM tickets) as tickets,
  (SELECT COUNT(*) FROM announcements) as announcements,
  (SELECT COUNT(*) FROM assets) as assets;
```

Expected with seed data:
```
users | tickets | announcements | assets
------+---------+---------------+--------
    5 |      10 |             5 |      8
```

### 6. Workflow Engine Check

After starting backend, check logs for:
```
✓ Workflow engine initialized
✓ Scheduled workflows: 1
✓ Polling external services every 5 minutes
```

---

## Next Steps

After successful installation:

1. **Read the User Guide**: `docs/USER_GUIDE.md`
2. **Review API Documentation**: `docs/API.md`
3. **Understand the Database**: `docs/DATABASE.md`
4. **Learn about External APIs**: `docs/EXTERNAL_API.md`
5. **Try the Demo Workflow**: `DEMO_WORKFLOW.md`

---

## Security Checklist for Production

Before deploying to production:

- [ ] Change all default passwords
- [ ] Generate strong `JWT_SECRET` (32+ characters)
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Set `NODE_ENV=production`
- [ ] Disable debug mode and verbose logging
- [ ] Configure proper CORS origins
- [ ] Set up database backups (Supabase handles this)
- [ ] Enable Supabase Row Level Security (RLS) if needed
- [ ] Review and configure rate limiting
- [ ] Set up monitoring and logging
- [ ] Review audit log retention policy
- [ ] Configure firewall rules
- [ ] Enable Supabase database connection pooling
- [ ] Set up automated health checks

---

## Support

For questions or issues:

- **Documentation**: `docs/` directory
- **GitHub Issues**: [Create an issue](https://github.com/yourusername/FlowOps/issues)
- **Email Support**: support@flowops.hr

---

**Installation guide last updated**: January 2025  
**FlowOps Platform version**: 0.1.0  
**Minimum requirements verified**: Node.js 18+, Supabase PostgreSQL 14+
