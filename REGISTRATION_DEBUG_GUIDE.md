# Registration Debug Guide

## Problem
User registration doesn't create a user in the database.

## Investigation Results

### ✅ What's Working
1. **Database Connection**: Successfully tested - can insert users directly
2. **Backend API Endpoint**: `/api/v1/auth/register` works correctly when called with curl/axios
3. **Frontend Code**: React components and forms are properly configured

### 🔍 What to Check

## Step 1: Verify Backend Server is Running

Open a terminal and run:
```bash
cd backend
npm start
```

You should see:
```
Server running on http://localhost:3000
✓ Database connection successful
```

If the server is not running, **registration will not work**.

## Step 2: Check Frontend Environment Variables

Open: `FlowOps/.env` (in the root directory, not backend)

Make sure it contains:
```env
VITE_API_BASE_URL=http://localhost:3000
```

If this file doesn't exist or the variable is wrong, the frontend won't know where to send requests.

## Step 3: Test Registration Directly

I've created test files for you:

### A. Test Backend API (Node.js)
```bash
cd backend
node test-api-registration.js
```

Expected output: ✅ Registration successful!

### B. Test Frontend (Browser)
1. Make sure backend server is running
2. Open `test-frontend-registration.html` in your browser
3. Click "Register New User"
4. Check if it succeeds

## Step 4: Check Browser Console for Errors

When you try to register in the actual app:

1. Open Developer Tools (F12)
2. Go to Console tab
3. Try to register
4. Look for errors like:
   - `ERR_CONNECTION_REFUSED` → Backend not running
   - `CORS error` → CORS misconfiguration
   - `401 Unauthorized` → Token issue
   - `400 Bad Request` → Validation error

## Step 5: Check Network Tab

In Developer Tools:
1. Go to Network tab
2. Try to register
3. Look for the `/auth/register` request
4. Check:
   - **Status**: Should be 201 (Created)
   - **Request Payload**: Should have email, password, firstName, lastName
   - **Response**: Should have user object and token

## Common Issues and Solutions

### Issue 1: Backend Not Running
**Symptoms**: 
- "Network error" in console
- ERR_CONNECTION_REFUSED
- No requests showing in Network tab

**Solution**:
```bash
cd backend
npm start
```

### Issue 2: Wrong API URL
**Symptoms**:
- Requests go to wrong URL
- 404 Not Found errors

**Solution**:
Create/update `.env` in project root:
```env
VITE_API_BASE_URL=http://localhost:3000
```

Then restart the frontend:
```bash
npm run dev
```

### Issue 3: Password Validation Failing
**Symptoms**:
- "Invalid password" error
- Form validation errors

**Solution**:
Password must have:
- At least 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

Example valid password: `TestPassword123!`

### Issue 4: Email Already Exists
**Symptoms**:
- "Korisnik već postoji" error
- "User already exists" error

**Solution**:
Try a different email address that hasn't been registered yet.

### Issue 5: Database Connection Issues
**Symptoms**:
- "Greška pri stvaranju korisnika" error
- Backend shows database errors

**Solution**:
Check `backend/.env` has correct Supabase credentials:
```env
SUPABASE_URL=https://kknwkvtdxdgblpyjbmud.supabase.co
SUPABASE_SERVICE_KEY=your_service_key_here
```

## Quick Test Commands

Run these in order to isolate the problem:

```bash
# 1. Test database directly
cd backend
node test-registration.js

# 2. Test API endpoint
node test-api-registration.js

# 3. Check if backend is running
curl http://localhost:3000/api/v1/auth/me
# Should return 401 Unauthorized (this is good - means server is up)
```

## Still Not Working?

If after all these steps it still doesn't work, collect this information:

1. **Backend console output** when you try to register
2. **Browser console errors** (F12 → Console)
3. **Network request details** (F12 → Network → /auth/register)
4. **Form data** you're trying to submit

## Files Created for Testing

- `backend/test-registration.js` - Tests database insert directly
- `backend/test-api-registration.js` - Tests API endpoint
- `test-frontend-registration.html` - Browser-based test (open in browser)

## Next Steps

1. Start the backend server: `cd backend && npm start`
2. Run test: `node backend/test-api-registration.js`
3. If test passes but app doesn't work, check browser console
4. Share any error messages you see
