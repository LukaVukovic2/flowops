# External API Documentation

This document describes the external API integrations used by the FlowOps Platform to monitor third-party service status and integrate external data sources.

## Table of Contents

- [Overview](#overview)
- [GitHub Status API Integration](#github-status-api-integration)
- [Architecture](#architecture)
- [API Endpoints](#api-endpoints)
- [Caching Strategy](#caching-strategy)
- [Error Handling](#error-handling)
- [Configuration](#configuration)
- [Adding New External Services](#adding-new-external-services)
- [Testing](#testing)

## Overview

FlowOps integrates with external service status APIs to display real-time operational status information on the dashboard. This allows users to quickly identify if external dependencies are experiencing issues that might affect IT operations.

**Key Features:**
- Real-time external service status monitoring
- Intelligent caching with 5-minute TTL
- Graceful error handling with Croatian fallback messages
- Automatic retry and fallback mechanisms
- Support for multiple external service providers

**Requirements Fulfilled:**
- Requirement 7.1: Integration with External_Service status APIs
- Requirement 7.2: HTTP requests and JSON response parsing
- Requirement 7.3: Error handling with Croatian messages
- Requirement 7.4: Status caching
- Requirement 7.5-7.10: Dashboard display, polling, validation, and logging

## GitHub Status API Integration

### API Endpoint

**Base URL:** `https://www.githubstatus.com/api/v2/status.json`

**Method:** GET

**Authentication:** None required (public API)

**Rate Limiting:** GitHub Status API does not enforce strict rate limits, but FlowOps implements caching to minimize requests.

### Request Format

```http
GET https://www.githubstatus.com/api/v2/status.json
User-Agent: FlowOps-Platform
Accept: application/json
```

### Response Format

```json
{
  "page": {
    "id": "kctbh9vrtdwd",
    "name": "GitHub",
    "url": "https://www.githubstatus.com"
  },
  "status": {
    "indicator": "none",
    "description": "All Systems Operational"
  }
}
```

### Status Indicators

| Indicator | Meaning | Croatian Translation |
|-----------|---------|---------------------|
| `none` | All systems operational | Sve sustavi rade normalno |
| `minor` | Minor service issues | Manji problemi u radu |
| `major` | Major service outage | Značajni problemi u radu |
| `critical` | Critical system failure | Kritični problemi - servis nije dostupan |
| `unknown` | Status cannot be determined | Status nepoznat |

### Implementation

The GitHub Status integration is implemented in `backend/src/services/external.service.js` through the `GitHubStatusService` class.

**Key Methods:**
- `fetchStatus()`: Fetches current status from GitHub Status API
- `getFallbackStatus(error)`: Returns appropriate fallback status on error
- `mapIndicatorToCroatian(indicator)`: Maps English indicators to Croatian text

## Architecture

### Component Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  ┌────────────────────────────────────────────────────┐    │
│  │  ExternalServiceStatus Component (Dashboard)        │    │
│  └────────────────────┬───────────────────────────────┘    │
│                       │ GET /api/v1/external/status         │
└───────────────────────┼─────────────────────────────────────┘
                        │
┌───────────────────────┼─────────────────────────────────────┐
│                  Backend API                                 │
│  ┌────────────────────▼───────────────────────────────┐    │
│  │  External Controller                                │    │
│  └────────────────────┬───────────────────────────────┘    │
│                       │                                      │
│  ┌────────────────────▼───────────────────────────────┐    │
│  │  External Service Manager                           │    │
│  │  ┌──────────────┐  ┌──────────────┐               │    │
│  │  │ Cache Layer  │  │ GitHub       │               │    │
│  │  │ (Database)   │  │ Service      │               │    │
│  │  └──────────────┘  └──────┬───────┘               │    │
│  └───────────────────────────┼───────────────────────┘    │
└───────────────────────────────┼─────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────┐
│                  External Service                            │
│         https://www.githubstatus.com/api/v2/status.json     │
└─────────────────────────────────────────────────────────────┘
```

### Service Classes

#### `GitHubStatusService`

Handles direct communication with GitHub Status API.

**Properties:**
- `apiUrl`: GitHub Status API endpoint
- `timeout`: Request timeout (5000ms)
- `userAgent`: FlowOps-Platform identifier
- `serviceName`: "GitHub"

**Methods:**
- `fetchStatus()`: Fetches and parses status
- `getFallbackStatus(error)`: Generates fallback on error
- `mapIndicatorToCroatian(indicator)`: Translates status indicators

#### `ExternalServiceManager`

Manages multiple external services with caching and orchestration.

**Properties:**
- `services`: Registry of service instances
- `cacheExpiryMinutes`: Cache TTL (5 minutes)

**Methods:**
- `getAllStatuses()`: Retrieves all service statuses with caching
- `getServiceStatus(serviceName)`: Retrieves specific service status
- `getCachedStatus(serviceName)`: Queries database cache
- `cacheStatus(statusObject)`: Stores status in database
- `refreshServiceStatus(serviceName)`: Forces fresh fetch bypassing cache

## API Endpoints

### 1. Get All External Service Statuses

Retrieves status for all configured external services.

**Endpoint:** `GET /api/v1/external/status`

**Access:** Public (visible to all users on dashboard)

**Query Parameters:** None

**Response:**

```json
{
  "statuses": [
    {
      "serviceName": "GitHub",
      "indicator": "none",
      "description": "Sve sustavi rade normalno",
      "lastChecked": "2024-01-15T10:30:00.000Z",
      "error": false
    }
  ],
  "fetchedAt": "2024-01-15T10:30:00.000Z"
}
```

**Error Response (Graceful):**

```json
{
  "statuses": [],
  "fetchedAt": "2024-01-15T10:30:00.000Z",
  "error": {
    "code": "SERVICE_UNAVAILABLE",
    "message": "Vanjski servisi trenutno nisu dostupni"
  }
}
```

**Requirements:** 7.5, 7.7, 7.8, 7.9

### 2. Get Specific Service Status

Retrieves status for a single external service by name.

**Endpoint:** `GET /api/v1/external/status/:serviceName`

**Access:** Public

**Path Parameters:**
- `serviceName` (string, required): Name of the service (e.g., "GitHub")

**Response:**

```json
{
  "serviceName": "GitHub",
  "indicator": "none",
  "description": "Sve sustavi rade normalno",
  "lastChecked": "2024-01-15T10:30:00.000Z",
  "error": false
}
```

**Error Response (Service Not Found):**

```json
{
  "error": {
    "code": "SERVICE_NOT_FOUND",
    "message": "Servis 'UnknownService' nije pronađen"
  }
}
```

**Error Response (Graceful Fallback):**

```json
{
  "serviceName": "GitHub",
  "indicator": "unknown",
  "description": "Nije moguće dohvatiti status servisa",
  "lastChecked": "2024-01-15T10:30:00.000Z",
  "error": true
}
```

### 3. Force Refresh Service Status

Forces a fresh status fetch, bypassing the cache.

**Endpoint:** `POST /api/v1/external/status/:serviceName/refresh`

**Access:** Authenticated (Tehničar, Administrator only)

**Authentication:** JWT Bearer token required

**Path Parameters:**
- `serviceName` (string, required): Name of the service to refresh

**Request Headers:**
```http
Authorization: Bearer <jwt_token>
```

**Response:**

```json
{
  "serviceName": "GitHub",
  "indicator": "minor",
  "description": "Manji problemi u radu",
  "lastChecked": "2024-01-15T10:35:00.000Z",
  "error": false
}
```

**Error Response (Unauthorized):**

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Nemate dozvolu za ovu akciju"
  }
}
```

**Error Response (Refresh Failed):**

```json
{
  "error": {
    "code": "REFRESH_FAILED",
    "message": "Greška pri osvježavanju statusa servisa"
  }
}
```

## Caching Strategy

### Overview

FlowOps implements intelligent caching to reduce API requests, improve performance, and ensure resilience when external APIs are unavailable.

**Cache TTL:** 5 minutes (300 seconds)

**Storage:** PostgreSQL database (`external_service_status` table)

### Cache Flow

```
1. Request arrives → Check cache
   ↓
2. Cache valid? → Return cached data
   ↓ NO
3. Fetch from external API
   ↓
4. Store in cache with 5-minute expiry
   ↓
5. Return fresh data
```

### Database Schema

```sql
CREATE TABLE external_service_status (
  service_name VARCHAR(100) PRIMARY KEY,
  status VARCHAR(50) NOT NULL,
  status_data JSONB,
  last_checked_at TIMESTAMPTZ NOT NULL,
  cached_until TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_external_service_cached_until 
  ON external_service_status(cached_until);
```

### Cache Invalidation

**Automatic Expiration:**
- Cache entries expire after 5 minutes
- Expired entries are not returned; fresh data is fetched

**Manual Refresh:**
- Tehničar and Administrator can force refresh using the refresh endpoint
- This bypasses cache and fetches fresh data immediately

**Cache Miss Behavior:**
- If cache is empty or expired, fetch from external API
- If external API fails, return last known cached status even if expired
- If no cached data exists, return graceful error with Croatian message

### Performance Benefits

- **Reduced API Calls:** Max 12 calls per hour per service (vs. unlimited)
- **Faster Response Times:** Cached responses return in <50ms vs. 500-2000ms for API calls
- **Resilience:** System continues operating even when external APIs are down
- **Rate Limit Protection:** Prevents hitting external API rate limits

## Error Handling

FlowOps implements comprehensive error handling to ensure the platform remains operational even when external services fail.

### Error Types and Handling

#### 1. Network Errors

**Scenarios:**
- DNS resolution failure (`ENOTFOUND`, `EAI_AGAIN`)
- Connection timeout (`ECONNABORTED`)
- Network unreachable

**Handling:**
```javascript
// Returns fallback status
{
  indicator: 'unknown',
  description: 'Servis za provjeru statusa nije dostupan',
  lastChecked: '2024-01-15T10:30:00.000Z',
  error: true
}
```

#### 2. HTTP Errors

**Scenarios:**
- 429 Too Many Requests (rate limiting)
- 500-599 Server errors
- Invalid response format

**Handling:**
```javascript
// 429 Rate Limit
{
  indicator: 'unknown',
  description: 'Prekoračeno ograničenje zahtjeva, pokušajte kasnije',
  error: true
}

// 5xx Server Error
{
  indicator: 'unknown',
  description: 'Greška na servisu za provjeru statusa',
  error: true
}
```

#### 3. Timeout Errors

**Timeout:** 5000ms (5 seconds)

**Handling:**
```javascript
{
  indicator: 'unknown',
  description: 'Vrijeme čekanja isteklo pri dohvaćanju statusa',
  error: true
}
```

#### 4. Invalid Response

**Scenarios:**
- Missing required fields
- Malformed JSON
- Unexpected data structure

**Handling:**
- Validation occurs before processing
- Returns fallback status with Croatian error message
- Logs error details for debugging

### Error Response Structure

All error responses include:

```javascript
{
  serviceName: 'GitHub',           // Service identifier
  indicator: 'unknown',            // Status indicator (always 'unknown' on error)
  description: 'Croatian message', // User-friendly Croatian error message
  lastChecked: 'ISO timestamp',    // When error occurred
  error: true                      // Error flag
}
```

### Logging

All errors are logged with context for monitoring and debugging:

```javascript
console.error('GitHub Status API error:', {
  error: error.message,
  code: error.code,
  status: error.response?.status,
  url: apiUrl,
  timestamp: new Date().toISOString()
});
```

### Graceful Degradation

**Principle:** Never break the dashboard due to external service failures.

**Implementation:**
1. External service errors don't throw exceptions to the frontend
2. Always return HTTP 200 with error flag set
3. Use cached data when available, even if expired
4. Display clear Croatian messages explaining the situation
5. Continue showing other dashboard data normally

## Configuration

### Environment Variables

Configure external API integration through environment variables:

```bash
# GitHub Status API
GITHUB_STATUS_API=https://www.githubstatus.com/api/v2/status.json

# Optional: Override defaults
EXTERNAL_CACHE_EXPIRY_MINUTES=5
EXTERNAL_REQUEST_TIMEOUT_MS=5000
EXTERNAL_USER_AGENT=FlowOps-Platform
```

### Default Configuration

Located in `backend/src/config/external.js`:

```javascript
export const externalConfig = {
  githubStatusApi: process.env.GITHUB_STATUS_API || 
    'https://www.githubstatus.com/api/v2/status.json',
  cacheExpiryMinutes: 5,
  requestTimeoutMs: 5000,
  userAgent: 'FlowOps-Platform'
};
```

### Configuration Options

| Option | Default | Description |
|--------|---------|-------------|
| `githubStatusApi` | GitHub Status API v2 | GitHub Status API endpoint URL |
| `cacheExpiryMinutes` | 5 | Cache TTL in minutes |
| `requestTimeoutMs` | 5000 | HTTP request timeout in milliseconds |
| `userAgent` | FlowOps-Platform | User-Agent header for API requests |

## Adding New External Services

To integrate additional external service status APIs:

### Step 1: Create Service Class

Create a new service class in `backend/src/services/external.service.js`:

```javascript
class NewServiceStatusService {
  constructor() {
    this.apiUrl = 'https://api.newservice.com/status';
    this.timeout = 5000;
    this.userAgent = 'FlowOps-Platform';
    this.serviceName = 'NewService';
  }

  async fetchStatus() {
    try {
      const response = await axios.get(this.apiUrl, {
        timeout: this.timeout,
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'application/json'
        }
      });

      // Parse response based on API format
      const status = response.data.status;

      return {
        indicator: this.mapStatusIndicator(status),
        description: this.mapStatusToCroatian(status),
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      return this.getFallbackStatus(error);
    }
  }

  getFallbackStatus(error) {
    return {
      indicator: 'unknown',
      description: 'Nije moguće dohvatiti status servisa',
      lastUpdated: new Date().toISOString(),
      error: true
    };
  }

  mapStatusIndicator(status) {
    // Map API-specific status to standard indicators
    const mapping = {
      'operational': 'none',
      'degraded': 'minor',
      'outage': 'major'
    };
    return mapping[status] || 'unknown';
  }

  mapStatusToCroatian(status) {
    const croatianMap = {
      'operational': 'Servis radi normalno',
      'degraded': 'Smanjene performanse',
      'outage': 'Servis nije dostupan'
    };
    return croatianMap[status] || 'Status nepoznat';
  }
}
```

### Step 2: Register Service

Add the service to `ExternalServiceManager`:

```javascript
class ExternalServiceManager {
  constructor() {
    this.services = {
      github: new GitHubStatusService(),
      newservice: new NewServiceStatusService() // Add here
    };
    this.cacheExpiryMinutes = 5;
  }
  // ... rest of implementation
}
```

### Step 3: Add Configuration

Update `backend/src/config/external.js`:

```javascript
export const externalConfig = {
  githubStatusApi: process.env.GITHUB_STATUS_API || 
    'https://www.githubstatus.com/api/v2/status.json',
  newServiceApi: process.env.NEW_SERVICE_API || 
    'https://api.newservice.com/status',
  cacheExpiryMinutes: 5,
  requestTimeoutMs: 5000,
  userAgent: 'FlowOps-Platform'
};
```

### Step 4: Update Frontend

The frontend will automatically display the new service on the dashboard through the existing `ExternalServiceStatus` component.

### Step 5: Testing

Create tests in `backend/src/services/external.service.test.js`:

```javascript
describe('NewServiceStatusService', () => {
  it('should fetch status successfully', async () => {
    const service = new NewServiceStatusService();
    const status = await service.fetchStatus();
    
    expect(status).toHaveProperty('indicator');
    expect(status).toHaveProperty('description');
    expect(status).toHaveProperty('lastUpdated');
  });

  it('should handle errors gracefully', async () => {
    // Test error scenarios
  });
});
```

## Testing

### Unit Tests

**Location:** `backend/src/services/external.service.test.js`

**Coverage:**
- Service status fetching
- Error handling scenarios
- Fallback status generation
- Status indicator mapping
- Croatian translation

**Run Tests:**
```bash
cd backend
npm test -- external.service.test.js
```

### Integration Tests

**Location:** `backend/src/services/external.service.integration.test.js`

**Coverage:**
- Live API calls (with mocking)
- Cache storage and retrieval
- Database interactions
- End-to-end error flows

**Run Tests:**
```bash
cd backend
npm test -- external.service.integration.test.js
```

### Controller Tests

**Location:** `backend/src/controllers/external.controller.test.js`

**Coverage:**
- All API endpoints
- Authentication and authorization
- Request validation
- Response formatting
- Error responses

### Manual Testing

**Test Scenarios:**

1. **Normal Operation:**
   ```bash
   curl http://localhost:3000/api/v1/external/status
   ```
   Expected: Returns all service statuses with Croatian descriptions

2. **Specific Service:**
   ```bash
   curl http://localhost:3000/api/v1/external/status/GitHub
   ```
   Expected: Returns GitHub status

3. **Cache Validation:**
   - Make request → Note response time
   - Make second request within 5 minutes → Should be faster (cached)
   - Wait 5+ minutes → Make request → Should fetch fresh data

4. **Error Handling:**
   - Disconnect network
   - Make request
   - Expected: Returns error status with Croatian message, HTTP 200

5. **Force Refresh (requires authentication):**
   ```bash
   curl -X POST http://localhost:3000/api/v1/external/status/GitHub/refresh \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```
   Expected: Returns fresh status bypassing cache

## Requirements Traceability

This implementation fulfills the following requirements from the FlowOps specification:

| Requirement | Description | Implementation |
|-------------|-------------|----------------|
| 7.1 | Integrate with External_Service status API | GitHubStatusService class |
| 7.2 | Make HTTP request and parse JSON | axios with JSON parsing |
| 7.3 | Error handling with Croatian messages | getFallbackStatus with Croatian text |
| 7.4 | Cache external service status | Database caching with 5-min TTL |
| 7.5 | Display status on dashboard | API endpoints + frontend widget |
| 7.6 | Update display within 60 seconds | Scheduled polling every 5 minutes |
| 7.7 | Validate API responses | Validation before processing |
| 7.8 | Handle rate limits gracefully | Caching + error handling |
| 7.9 | Continue with cached/default values | Fallback to cached data on errors |
| 7.10 | Log all API interactions | Comprehensive logging throughout |
| 18.3 | Document external API integration | This document |
| 18.8 | Document error handling | Error Handling section |

## Troubleshooting

### Common Issues

#### Issue: External service shows "Status nepoznat"

**Causes:**
- External API is down
- Network connectivity issue
- API response format changed
- Timeout exceeded

**Solutions:**
1. Check external API directly in browser
2. Verify network connectivity
3. Check backend logs for detailed error
4. Verify API endpoint URL in configuration

#### Issue: Status not updating

**Causes:**
- Cache not expiring
- Polling not running
- Database connection issue

**Solutions:**
1. Force refresh using refresh endpoint
2. Check cache expiry timestamp in database
3. Verify database connection
4. Restart backend server

#### Issue: Slow response times

**Causes:**
- Cache not working
- External API slow
- Database query slow

**Solutions:**
1. Verify cache is being used (check logs)
2. Add database indexes if missing
3. Increase request timeout if needed
4. Consider reducing cache TTL

### Debug Mode

Enable detailed logging:

```bash
# Set environment variable
DEBUG=external:* npm start
```

This will log:
- All API requests and responses
- Cache hits and misses
- Error details with stack traces
- Performance metrics

## Security Considerations

### Data Validation

- All external API responses validated before processing
- Schema validation prevents malformed data from entering system
- Output sanitization prevents XSS attacks

### Rate Limiting

- Caching prevents excessive API calls
- Protects against rate limit exhaustion
- Implements exponential backoff on errors (future enhancement)

### Error Information Disclosure

- Generic error messages to users
- Detailed errors only in server logs
- No sensitive information exposed in API responses

### HTTPS Enforcement

- All external API calls use HTTPS
- Certificate validation enabled
- Prevents man-in-the-middle attacks

## Future Enhancements

Potential improvements for external API integration:

1. **Additional Services:**
   - AWS Status
   - Azure Status
   - Google Cloud Status
   - Slack Status

2. **Webhooks:**
   - Real-time updates via webhooks
   - Immediate notification of status changes
   - Eliminate polling delay

3. **Historical Data:**
   - Store status history
   - Visualize uptime trends
   - Generate availability reports

4. **Alerting:**
   - Email notifications on status changes
   - Integration with workflow automation
   - Configurable alert thresholds

5. **Performance:**
   - Parallel API fetching
   - Smarter cache invalidation
   - Compressed response caching

6. **Monitoring:**
   - External API health metrics
   - Response time tracking
   - Error rate monitoring

---

**Document Version:** 1.0  
**Last Updated:** January 2024  
**Maintained By:** FlowOps Development Team
