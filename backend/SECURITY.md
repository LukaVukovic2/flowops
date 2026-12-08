# FlowOps Platform - Security Documentation

## Overview

This document outlines the security measures implemented in the FlowOps platform to protect against common vulnerabilities and ensure secure operations.

## Security Requirements Implemented

### Requirement 11.1: Input Validation

All user input is validated on the server side before processing:

- **Request Body Validation**: Using `express-validator` for schema-based validation
- **Length Validation**: Maximum payload size enforced (10MB limit)
- **Type Validation**: Strict type checking for all input fields
- **Format Validation**: Email, date, UUID, and other format validations
- **Parameter Pollution Prevention**: Query parameters sanitized to prevent array injection

**Implementation**: 
- `src/middleware/security.js` - `validateInputLength()`, `preventParameterPollution()`
- `src/routes/*.routes.js` - Request validation using `express-validator`

### Requirement 11.2: SQL Injection Prevention

All database queries use parameterized queries to prevent SQL injection:

- **Supabase Client**: Uses parameterized queries automatically
- **No String Concatenation**: Database queries never use string concatenation with user input
- **ORM Protection**: Supabase client provides built-in SQL injection protection

**Implementation**:
- `src/models/*.model.js` - All database operations use Supabase client methods
- Example: `supabase.from('users').select('*').eq('id', userId)` (parameterized)

### Requirement 11.3: XSS Attack Prevention

Output is sanitized to prevent Cross-Site Scripting (XSS) attacks:

- **Input Sanitization**: All user input is sanitized on arrival using the `xss` library
- **Output Encoding**: Data is sanitized before being sent to clients
- **Content Security Policy**: Helmet CSP headers prevent inline script execution
- **HTML Tag Stripping**: All HTML tags are removed from user input by default

**Implementation**:
- `src/middleware/security.js` - `sanitizeInput()`, `sanitizeOutput()`
- Uses `xss` library with strict whitelist (no HTML tags allowed)

### Requirement 11.4: HTTPS Enforcement

HTTPS is enforced for all connections in production:

- **HTTPS Redirect**: HTTP requests are redirected to HTTPS in production
- **HSTS Headers**: Strict-Transport-Security header with 1-year max-age
- **Secure Cookies**: Session cookies marked as secure in production
- **X-Forwarded-Proto Support**: Recognizes proxy HTTPS termination

**Implementation**:
- `src/middleware/security.js` - `enforceHTTPS()`
- `src/middleware/security.js` - `configureHelmet()` with HSTS configuration

### Requirement 11.5: Password Security

Passwords are stored securely using industry best practices:

- **Bcrypt Hashing**: Passwords hashed with bcrypt (12 salt rounds)
- **No Plaintext Storage**: Passwords never stored in plaintext
- **Complexity Requirements**:
  - Minimum 8 characters
  - At least one uppercase letter (A-Z)
  - At least one lowercase letter (a-z)
  - At least one digit (0-9)
  - At least one special character (@$!%*?&)

**Implementation**:
- `src/utils/password.js` - `hashPassword()`, `validatePasswordComplexity()`
- `src/config/auth.js` - Salt rounds configuration (SALT_ROUNDS=12, as per Requirement 11.5)

### Requirement 11.6: Rate Limiting

Rate limiting prevents brute force attacks and API abuse:

- **Authentication Endpoints**: 5 requests per 15 minutes
- **General API Endpoints**: 100 requests per 15 minutes
- **IP-Based Tracking**: Limits enforced per IP address
- **Croatian Error Messages**: User-friendly error messages in Croatian

**Implementation**:
- `src/middleware/rateLimiter.js` - `authRateLimiter`, `apiRateLimiter`
- Applied globally to all `/api/v1` routes
- Specific rate limiting on authentication routes

### Requirement 11.7: Token Authentication

JWT tokens are used for secure authentication:

- **Token Generation**: JWT tokens with 24-hour expiry
- **Signature Verification**: All tokens verified on protected endpoints
- **Token Payload**: Contains user ID, email, and role
- **Expiry Enforcement**: Expired tokens automatically rejected
- **Active User Check**: User account status verified on every request

**Implementation**:
- `src/utils/jwt.js` - `generateToken()`, `verifyToken()`
- `src/middleware/auth.js` - `authMiddleware()` verifies tokens
- 24-hour expiry configured in `src/config/auth.js`

### Requirement 11.8: Security Event Logging

Security-relevant events are logged to the audit log:

- **Authentication Attempts**: All login attempts logged (success and failure)
- **Role Changes**: User role modifications logged with administrator identity
- **Account Deactivation**: User deactivation events logged
- **Resource Access**: Unauthorized access attempts logged
- **Workflow Executions**: Automated workflow execution logged

**Implementation**:
- `src/middleware/auditLogger.js` - Audit logging middleware
- `src/services/audit.service.js` - Audit log service
- `src/models/auditLog.model.js` - Audit log data model

### Requirement 11.9: Information Leakage Prevention

Generic error messages prevent information leakage:

- **Client Error Messages**: Generic messages returned to clients
- **Detailed Server Logs**: Full error details logged server-side only
- **No Stack Traces**: Stack traces never sent to clients in production
- **Error Codes**: Structured error codes without sensitive details

**Implementation**:
- `src/middleware/errorHandler.js` - Global error handler
- Logs full errors server-side, returns generic messages to clients

### Requirement 11.10: Parameterized Queries

All database operations use parameterized queries:

- **Supabase Client Methods**: `.eq()`, `.insert()`, `.update()` use parameters
- **No Raw SQL**: Direct SQL execution not used
- **Type Safety**: TypeScript-style type checking for query parameters

**Implementation**:
- All `src/models/*.model.js` files use Supabase client methods
- No string interpolation in database queries

### Requirement 11.11: Session Expiry

Inactive sessions expire automatically:

- **Token Expiry**: JWT tokens expire after 24 hours
- **No Refresh Tokens**: Users must re-authenticate after expiry
- **Active User Validation**: Deactivated users cannot use valid tokens

**Implementation**:
- `src/utils/jwt.js` - 24-hour expiry in token generation
- `src/middleware/auth.js` - Validates user active status on each request

## Security Headers

The following security headers are configured via Helmet:

- **Content-Security-Policy**: Restricts resource loading to prevent XSS
- **Strict-Transport-Security**: Enforces HTTPS for 1 year
- **X-Frame-Options**: Prevents clickjacking (DENY)
- **X-Content-Type-Options**: Prevents MIME type sniffing
- **X-XSS-Protection**: Enables browser XSS protection
- **Referrer-Policy**: Limits referrer information leakage

**Implementation**: `src/middleware/security.js` - `configureHelmet()`

## Environment Variables

Security-related environment variables:

```env
# JWT Configuration
JWT_SECRET=<strong-random-secret>  # REQUIRED in production
JWT_EXPIRY=24h                      # Token expiry time

# HTTPS Configuration
NODE_ENV=production                 # Enables HTTPS enforcement

# CORS Configuration
CORS_ORIGIN=https://yourdomain.com  # Allowed origin

# Database Configuration
SUPABASE_URL=<your-supabase-url>
SUPABASE_KEY=<your-supabase-key>
```

**Important**: 
- `JWT_SECRET` MUST be set to a strong random value in production
- Application will refuse to start in production without `JWT_SECRET`

## Security Best Practices

### For Developers

1. **Never log sensitive data**: Passwords, tokens, API keys should never appear in logs
2. **Validate all input**: Use `express-validator` for all request validation
3. **Use parameterized queries**: Always use Supabase client methods, never raw SQL
4. **Sanitize output**: Use `sanitizeOutput()` before sending data to clients
5. **Handle errors safely**: Use global error handler, return generic messages
6. **Test security features**: Write tests for authentication, authorization, input validation

### For Deployment

1. **Set strong JWT_SECRET**: Use a cryptographically random string (32+ characters)
2. **Enable HTTPS**: Configure SSL/TLS certificates for production
3. **Configure CORS**: Restrict CORS origin to your frontend domain
4. **Review logs regularly**: Monitor audit logs for suspicious activity
5. **Keep dependencies updated**: Regularly update npm packages for security patches
6. **Use environment variables**: Never commit secrets to version control

### For Administrators

1. **Monitor failed login attempts**: Check audit logs for brute force attempts
2. **Review role changes**: Verify all role modifications in audit log
3. **Deactivate unused accounts**: Regularly review and deactivate inactive users
4. **Backup audit logs**: Ensure audit logs are backed up and retained
5. **Review workflow rules**: Verify automated workflows don't have security issues

## Security Testing

### Running Security Tests

```bash
# Run all tests including security middleware tests
npm test

# Run only security-related tests
npm test -- src/middleware/security.test.js
npm test -- src/middleware/auth.test.js
npm test -- src/utils/auth.test.js
```

### Manual Security Testing

1. **XSS Testing**: Try submitting `<script>alert('xss')</script>` in form fields
2. **SQL Injection Testing**: Try SQL injection patterns in input fields
3. **Rate Limiting Testing**: Make rapid repeated requests to auth endpoints
4. **Token Expiry Testing**: Wait 24 hours and verify token is rejected
5. **HTTPS Enforcement**: Access production site via HTTP and verify redirect

## Security Incident Response

If a security vulnerability is discovered:

1. **Report immediately**: Contact the development team
2. **Do not exploit**: Do not attempt to exploit the vulnerability
3. **Provide details**: Include steps to reproduce the issue
4. **Wait for fix**: Allow time for the team to patch the vulnerability

## Security Updates

This document is regularly updated as new security features are implemented. Last updated: January 2024

## Contact

For security concerns or questions, contact the development team.

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)
- [Bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)
- [Helmet.js Documentation](https://helmetjs.github.io/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
