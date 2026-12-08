# FlowOps Platform - API Documentation

## Overview

FlowOps provides a RESTful API for IT operations and workflow automation. All endpoints use JSON for request and response bodies, and return appropriate HTTP status codes.

**Base URL:** `http://localhost:3000/api/v1`

**Version:** 1.0.0

## Table of Contents

- [Authentication](#authentication)
- [Authorization](#authorization)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Endpoints](#endpoints)
  - [Authentication Endpoints](#authentication-endpoints)
  - [Ticket Endpoints](#ticket-endpoints)
  - [Announcement Endpoints](#announcement-endpoints)
  - [Asset Endpoints](#asset-endpoints)
  - [Workflow Endpoints](#workflow-endpoints)
  - [User Management Endpoints](#user-management-endpoints)
  - [Dashboard Endpoints](#dashboard-endpoints)
  - [External Service Endpoints](#external-service-endpoints)
  - [Audit Log Endpoints](#audit-log-endpoints)

---

## Authentication

FlowOps uses JWT (JSON Web Token) for authentication. After successful login, you receive a token that must be included in subsequent requests.

### Authentication Flow

1. **Register or Login** - Obtain JWT token
2. **Include Token** - Add `Authorization` header to all protected requests
3. **Token Expiry** - Tokens expire after 24 hours

### Authorization Header

```
Authorization: Bearer <your-jwt-token>
```

**Example:**
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  http://localhost:3000/api/v1/tickets
```

---

## Authorization

FlowOps implements role-based access control (RBAC) with four user roles:

| Role | Description | Access Level |
|------|-------------|--------------|
| **Posjetitelj** | Visitor | Public content only |
| **Registrirani_Korisnik** | Registered User | Own tickets and profile |
| **Tehničar** | Technician/Editor | Assigned tickets, announcement management |
| **Administrator** | Administrator | Full system access |

Each endpoint specifies required roles in its documentation.

---

## Error Handling

All error responses follow a consistent JSON format with Croatian error messages:

### Error Response Format

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Croatian error message",
    "details": []
  }
}
```

### HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| `200 OK` | Request succeeded |
| `201 Created` | Resource created successfully |
| `400 Bad Request` | Invalid request data or validation error |
| `401 Unauthorized` | Authentication required or failed |
| `403 Forbidden` | Insufficient permissions |
| `404 Not Found` | Resource not found |
| `409 Conflict` | Resource conflict (e.g., duplicate email) |
| `429 Too Many Requests` | Rate limit exceeded |
| `500 Internal Server Error` | Server error |

### Common Error Codes

| Error Code | HTTP Status | Description |
|------------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `AUTHENTICATION_ERROR` | 401 | Authentication failed |
| `AUTHORIZATION_ERROR` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

### Example Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Greška validacije",
    "errors": [
      {
        "field": "email",
        "message": "Neispravan format e-mail adrese"
      }
    ]
  }
}
```

---

## Rate Limiting

To prevent abuse, FlowOps implements rate limiting on API endpoints:

| Endpoint Type | Limit | Window |
|---------------|-------|--------|
| Authentication endpoints | 5 requests | 15 minutes |
| General API endpoints | 100 requests | 15 minutes |

When rate limit is exceeded, the API returns:

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Previše pokušaja. Pokušajte ponovo kasnije."
  }
}
```

**HTTP Status:** `429 Too Many Requests`

---

## Endpoints

### Authentication Endpoints

#### POST /api/v1/auth/register

Register a new user account with default role `Registrirani_Korisnik`.

**Access:** Public  
**Rate Limit:** 5 requests per 15 minutes

**Request Body:**
```json
{
  "email": "ivan.horvat@example.com",
  "password": "SecurePass123!",
  "firstName": "Ivan",
  "lastName": "Horvat"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `email` | string | Yes | Valid email format |
| `password` | string | Yes | Min 8 chars, must include uppercase, lowercase, number, special char |
| `firstName` | string | No | Max 100 characters |
| `lastName` | string | No | Max 100 characters |

**Success Response (201 Created):**
```json
{
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "ivan.horvat@example.com",
    "role": "Registrirani_Korisnik",
    "firstName": "Ivan",
    "lastName": "Horvat",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**

- `400 Bad Request` - Validation error or user already exists
- `500 Internal Server Error` - Server error

---

#### POST /api/v1/auth/login

Authenticate user and receive JWT token.

**Access:** Public  
**Rate Limit:** 5 requests per 15 minutes

**Request Body:**
```json
{
  "email": "ivan.horvat@example.com",
  "password": "SecurePass123!"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `email` | string | Yes | Valid email format |
| `password` | string | Yes | Required |

**Success Response (200 OK):**
```json
{
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "ivan.horvat@example.com",
    "role": "Registrirani_Korisnik",
    "firstName": "Ivan",
    "lastName": "Horvat"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid credentials or account deactivated
- `500 Internal Server Error` - Server error

---

#### POST /api/v1/auth/logout

Logout current user (client should remove token).

**Access:** Authenticated

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "message": "Uspješno ste se odjavili"
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/auth/me

Get current authenticated user's profile.

**Access:** Authenticated

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "ivan.horvat@example.com",
  "role": "Registrirani_Korisnik",
  "firstName": "Ivan",
  "lastName": "Horvat",
  "isActive": true,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `404 Not Found` - User not found
- `500 Internal Server Error` - Server error

---

### Ticket Endpoints

#### GET /api/v1/tickets

List tickets with filtering and pagination.

**Access:** 
- `Registrirani_Korisnik` - Own tickets only
- `Tehničar` - Assigned tickets
- `Administrator` - All tickets

**Request Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by status: `Nova`, `U radu`, `Na čekanju`, `Riješena`, `Zatvorena` |
| `assigneeId` | UUID | Filter by assignee user ID |
| `creatorId` | UUID | Filter by creator user ID |
| `fromDate` | ISO 8601 | Filter by creation date (from) |
| `toDate` | ISO 8601 | Filter by creation date (to) |
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Items per page (default: 20, max: 100) |

**Example Request:**
```
GET /api/v1/tickets?status=Nova&page=1&limit=20
```

**Success Response (200 OK):**
```json
{
  "tickets": [
    {
      "id": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
      "title": "Server nije dostupan",
      "description": "Web server ne odgovara na zahtjeve",
      "status": "Nova",
      "priority": "Visoka",
      "creatorId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "creator": {
        "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        "email": "ivan.horvat@example.com",
        "firstName": "Ivan",
        "lastName": "Horvat"
      },
      "assigneeId": null,
      "assignee": null,
      "assetId": null,
      "asset": null,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z",
      "resolvedAt": null,
      "closedAt": null
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `500 Internal Server Error` - Server error

---

#### POST /api/v1/tickets

Create a new ticket.

**Access:** `Registrirani_Korisnik`, `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Server nije dostupan",
  "description": "Web server ne odgovara na zahtjeve od 10:00 sati",
  "priority": "Visoka",
  "assetId": "c2d3e4f5-a6b7-8901-cdef-234567890123"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `title` | string | Yes | Max 255 characters |
| `description` | string | Yes | Required |
| `priority` | string | No | `Niska`, `Srednja`, `Visoka`, `Hitna` |
| `assetId` | UUID | No | Valid asset ID |

**Success Response (201 Created):**
```json
{
  "id": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
  "title": "Server nije dostupan",
  "description": "Web server ne odgovara na zahtjeve od 10:00 sati",
  "status": "Nova",
  "priority": "Visoka",
  "creatorId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "assigneeId": null,
  "assetId": "c2d3e4f5-a6b7-8901-cdef-234567890123",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/tickets/:id

Get a single ticket by ID.

**Access:** Creator, Assignee, `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "id": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
  "title": "Server nije dostupan",
  "description": "Web server ne odgovara na zahtjeve",
  "status": "Nova",
  "priority": "Visoka",
  "creatorId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "creator": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "ivan.horvat@example.com",
    "firstName": "Ivan",
    "lastName": "Horvat"
  },
  "assigneeId": "d3e4f5a6-b7c8-9012-defg-345678901234",
  "assignee": {
    "id": "d3e4f5a6-b7c8-9012-defg-345678901234",
    "email": "marko.novak@example.com",
    "firstName": "Marko",
    "lastName": "Novak"
  },
  "assetId": "c2d3e4f5-a6b7-8901-cdef-234567890123",
  "asset": {
    "id": "c2d3e4f5-a6b7-8901-cdef-234567890123",
    "name": "Dell PowerEdge R740",
    "type": "Hardware"
  },
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T11:00:00Z",
  "resolvedAt": null,
  "closedAt": null
}
```

**Error Responses:**

- `400 Bad Request` - Invalid ticket ID format
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions to view ticket
- `404 Not Found` - Ticket not found
- `500 Internal Server Error` - Server error

---

#### PUT /api/v1/tickets/:id

Update a ticket.

**Access:** Creator (own), Assignee, `Tehničar` (assigned), `Administrator` (all)

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "priority": "Srednja",
  "assigneeId": "d3e4f5a6-b7c8-9012-defg-345678901234"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `title` | string | No | Max 255 characters |
| `description` | string | No | Required if provided |
| `priority` | string | No | `Niska`, `Srednja`, `Visoka`, `Hitna` |
| `assigneeId` | UUID | No | Valid user ID |
| `assetId` | UUID | No | Valid asset ID |

**Success Response (200 OK):**
```json
{
  "id": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
  "title": "Updated title",
  "description": "Updated description",
  "status": "Nova",
  "priority": "Srednja",
  "creatorId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "assigneeId": "d3e4f5a6-b7c8-9012-defg-345678901234",
  "updatedAt": "2024-01-15T11:30:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Ticket not found
- `500 Internal Server Error` - Server error

---

#### PATCH /api/v1/tickets/:id/status

Change ticket status.

**Access:** `Registrirani_Korisnik` (own), `Tehničar` (assigned), `Administrator` (all)

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "U radu"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `status` | string | Yes | `Nova`, `U radu`, `Na čekanju`, `Riješena`, `Zatvorena` |

**Success Response (200 OK):**
```json
{
  "id": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
  "status": "U radu",
  "updatedAt": "2024-01-15T11:45:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Invalid status value
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Ticket not found
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/tickets/:id/history

Get ticket change history.

**Access:** Creator, Assignee, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "history": [
    {
      "id": "e4f5a6b7-c8d9-0123-efgh-456789012345",
      "ticketId": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
      "userId": "d3e4f5a6-b7c8-9012-defg-345678901234",
      "user": {
        "firstName": "Marko",
        "lastName": "Novak"
      },
      "action": "status_changed",
      "oldValue": "Nova",
      "newValue": "U radu",
      "createdAt": "2024-01-15T11:00:00Z"
    }
  ]
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Ticket not found
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/tickets/:id/comments

Get ticket comments with pagination.

**Access:** Creator, Assignee, `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Items per page (default: 20, max: 100) |

**Success Response (200 OK):**
```json
{
  "comments": [
    {
      "id": "f5a6b7c8-d9e0-1234-fghi-567890123456",
      "ticketId": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
      "authorId": "d3e4f5a6-b7c8-9012-defg-345678901234",
      "author": {
        "firstName": "Marko",
        "lastName": "Novak"
      },
      "content": "Provjerit ću server logs",
      "createdAt": "2024-01-15T11:00:00Z",
      "updatedAt": "2024-01-15T11:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 3,
    "totalPages": 1
  }
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Ticket not found
- `500 Internal Server Error` - Server error

---

#### POST /api/v1/tickets/:id/comments

Add a comment to a ticket.

**Access:** Creator, Assignee, `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "content": "Provjerit ću server logs"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `content` | string | Yes | Required, non-empty |

**Success Response (201 Created):**
```json
{
  "id": "f5a6b7c8-d9e0-1234-fghi-567890123456",
  "ticketId": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
  "authorId": "d3e4f5a6-b7c8-9012-defg-345678901234",
  "content": "Provjerit ću server logs",
  "createdAt": "2024-01-15T11:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Ticket not found
- `500 Internal Server Error` - Server error

---

### Announcement Endpoints

#### GET /api/v1/announcements

List announcements with filtering and pagination.

**Access:** 
- Public/`Registrirani_Korisnik` - Published announcements only
- `Tehničar`/`Administrator` - All announcements

**Request Headers (Optional):**
```
Authorization: Bearer <token>
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `categoryId` | UUID | Filter by category ID |
| `authorId` | UUID | Filter by author ID |
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Items per page (default: 20, max: 100) |

**Example Request:**
```
GET /api/v1/announcements?page=1&limit=10
```

**Success Response (200 OK):**
```json
{
  "announcements": [
    {
      "id": "a6b7c8d9-e0f1-2345-ghij-678901234567",
      "title": "Planirano održavanje sustava",
      "content": "U subotu 20.1. između 02:00 i 06:00 izvršit će se održavanje...",
      "authorId": "d3e4f5a6-b7c8-9012-defg-345678901234",
      "author": {
        "firstName": "Marko",
        "lastName": "Novak"
      },
      "categoryId": "b7c8d9e0-f1a2-3456-hijk-789012345678",
      "category": {
        "id": "b7c8d9e0-f1a2-3456-hijk-789012345678",
        "name": "Održavanje",
        "color": "#3B82F6"
      },
      "imageUrl": "https://storage.example.com/image.jpg",
      "isPublished": true,
      "publishedAt": "2024-01-15T09:00:00Z",
      "createdAt": "2024-01-14T16:00:00Z",
      "updatedAt": "2024-01-15T09:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 28,
    "totalPages": 3
  }
}
```

**Error Responses:**

- `500 Internal Server Error` - Server error

---

#### POST /api/v1/announcements

Create a new announcement.

**Access:** `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Planirano održavanje sustava",
  "content": "U subotu 20.1. između 02:00 i 06:00 izvršit će se održavanje...",
  "categoryId": "b7c8d9e0-f1a2-3456-hijk-789012345678",
  "imageUrl": "https://storage.example.com/image.jpg"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `title` | string | Yes | Max 255 characters |
| `content` | string | Yes | Required |
| `categoryId` | UUID | No | Valid category ID |
| `imageUrl` | string | No | Valid URL |

**Success Response (201 Created):**
```json
{
  "id": "a6b7c8d9-e0f1-2345-ghij-678901234567",
  "title": "Planirano održavanje sustava",
  "content": "U subotu 20.1. između 02:00 i 06:00 izvršit će se održavanje...",
  "authorId": "d3e4f5a6-b7c8-9012-defg-345678901234",
  "categoryId": "b7c8d9e0-f1a2-3456-hijk-789012345678",
  "imageUrl": "https://storage.example.com/image.jpg",
  "isPublished": false,
  "createdAt": "2024-01-14T16:00:00Z",
  "updatedAt": "2024-01-14T16:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/announcements/:id

Get a single announcement by ID.

**Access:** 
- Public - Published announcements only
- `Tehničar`/`Administrator` - Any announcement

**Request Headers (Optional):**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "id": "a6b7c8d9-e0f1-2345-ghij-678901234567",
  "title": "Planirano održavanje sustava",
  "content": "U subotu 20.1. između 02:00 i 06:00 izvršit će se održavanje...",
  "authorId": "d3e4f5a6-b7c8-9012-defg-345678901234",
  "author": {
    "firstName": "Marko",
    "lastName": "Novak"
  },
  "categoryId": "b7c8d9e0-f1a2-3456-hijk-789012345678",
  "category": {
    "name": "Održavanje",
    "color": "#3B82F6"
  },
  "imageUrl": "https://storage.example.com/image.jpg",
  "isPublished": true,
  "publishedAt": "2024-01-15T09:00:00Z",
  "createdAt": "2024-01-14T16:00:00Z",
  "updatedAt": "2024-01-15T09:00:00Z"
}
```

**Error Responses:**

- `404 Not Found` - Announcement not found or not published
- `500 Internal Server Error` - Server error

---

#### PUT /api/v1/announcements/:id

Update an announcement.

**Access:** 
- `Tehničar` - Own unpublished announcements only
- `Administrator` - Any announcement

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Updated title",
  "content": "Updated content",
  "categoryId": "b7c8d9e0-f1a2-3456-hijk-789012345678",
  "imageUrl": "https://storage.example.com/new-image.jpg"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `title` | string | No | Max 255 characters |
| `content` | string | No | Required if provided |
| `categoryId` | UUID | No | Valid category ID |
| `imageUrl` | string | No | Valid URL |

**Success Response (200 OK):**
```json
{
  "id": "a6b7c8d9-e0f1-2345-ghij-678901234567",
  "title": "Updated title",
  "content": "Updated content",
  "updatedAt": "2024-01-15T10:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Announcement not found
- `500 Internal Server Error` - Server error

---

#### PATCH /api/v1/announcements/:id/publish

Publish or unpublish an announcement.

**Access:** `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "isPublished": true
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `isPublished` | boolean | Yes | true or false |

**Success Response (200 OK):**
```json
{
  "id": "a6b7c8d9-e0f1-2345-ghij-678901234567",
  "isPublished": true,
  "publishedAt": "2024-01-15T09:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Announcement not found
- `500 Internal Server Error` - Server error

---

#### DELETE /api/v1/announcements/:id

Soft delete an announcement (marks as deleted, preserves in database).

**Access:** 
- `Tehničar` - Own announcements only
- `Administrator` - Any announcement

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "message": "Obavijest je uspješno obrisana"
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Announcement not found
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/announcements/categories

Get all announcement categories.

**Access:** Public

**Success Response (200 OK):**
```json
{
  "categories": [
    {
      "id": "b7c8d9e0-f1a2-3456-hijk-789012345678",
      "name": "Održavanje",
      "description": "Obavijesti o održavanju sustava",
      "color": "#3B82F6",
      "createdAt": "2024-01-10T08:00:00Z"
    }
  ]
}
```

---

#### POST /api/v1/announcements/categories

Create a new announcement category.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Održavanje",
  "description": "Obavijesti o održavanju sustava",
  "color": "#3B82F6"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `name` | string | Yes | Max 100 characters, unique |
| `description` | string | No | Optional text |
| `color` | string | No | Hex color code (e.g., #3B82F6) |

**Success Response (201 Created):**
```json
{
  "id": "b7c8d9e0-f1a2-3456-hijk-789012345678",
  "name": "Održavanje",
  "description": "Obavijesti o održavanju sustava",
  "color": "#3B82F6",
  "createdAt": "2024-01-10T08:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `409 Conflict` - Category name already exists
- `500 Internal Server Error` - Server error

---

### Asset Endpoints

#### GET /api/v1/assets

List IT assets with filtering and pagination.

**Access:** `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `type` | string | Filter by type: `Hardware`, `Software`, `Network`, `Peripheral` |
| `status` | string | Filter by status: `Active`, `Inactive`, `Maintenance`, `Retired` |
| `location` | string | Filter by location |
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Items per page (default: 20, max: 100) |

**Example Request:**
```
GET /api/v1/assets?type=Hardware&status=Active&page=1&limit=20
```

**Success Response (200 OK):**
```json
{
  "assets": [
    {
      "id": "c2d3e4f5-a6b7-8901-cdef-234567890123",
      "name": "Dell PowerEdge R740",
      "type": "Hardware",
      "status": "Active",
      "serialNumber": "SN12345",
      "model": "PowerEdge R740",
      "manufacturer": "Dell",
      "location": "Server soba A",
      "purchaseDate": "2023-06-15",
      "warrantyExpiry": "2026-06-15",
      "notes": "Glavni web server",
      "createdAt": "2023-06-20T08:00:00Z",
      "updatedAt": "2024-01-10T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 89,
    "totalPages": 5
  }
}
```

**Error Responses:**

- `400 Bad Request` - Invalid query parameters
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `500 Internal Server Error` - Server error

---

#### POST /api/v1/assets

Create a new IT asset.

**Access:** `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Dell PowerEdge R740",
  "type": "Hardware",
  "status": "Active",
  "serialNumber": "SN12345",
  "model": "PowerEdge R740",
  "manufacturer": "Dell",
  "location": "Server soba A",
  "purchaseDate": "2023-06-15",
  "warrantyExpiry": "2026-06-15",
  "notes": "Glavni web server"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `name` | string | Yes | Max 255 characters |
| `type` | string | Yes | `Hardware`, `Software`, `Network`, `Peripheral` |
| `status` | string | Yes | `Active`, `Inactive`, `Maintenance`, `Retired` |
| `serialNumber` | string | No | Max 100 characters |
| `model` | string | No | Max 100 characters |
| `manufacturer` | string | No | Max 100 characters |
| `location` | string | No | Max 255 characters |
| `purchaseDate` | ISO 8601 date | No | Valid date |
| `warrantyExpiry` | ISO 8601 date | No | Valid date |
| `notes` | string | No | Optional text |

**Success Response (201 Created):**
```json
{
  "id": "c2d3e4f5-a6b7-8901-cdef-234567890123",
  "name": "Dell PowerEdge R740",
  "type": "Hardware",
  "status": "Active",
  "serialNumber": "SN12345",
  "createdAt": "2024-01-15T14:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/assets/:id

Get a single asset by ID.

**Access:** `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "id": "c2d3e4f5-a6b7-8901-cdef-234567890123",
  "name": "Dell PowerEdge R740",
  "type": "Hardware",
  "status": "Active",
  "serialNumber": "SN12345",
  "model": "PowerEdge R740",
  "manufacturer": "Dell",
  "location": "Server soba A",
  "purchaseDate": "2023-06-15",
  "warrantyExpiry": "2026-06-15",
  "notes": "Glavni web server",
  "createdAt": "2023-06-20T08:00:00Z",
  "updatedAt": "2024-01-10T10:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Invalid asset ID
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Asset not found
- `500 Internal Server Error` - Server error

---

#### PUT /api/v1/assets/:id

Update an asset.

**Access:** `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "Maintenance",
  "location": "Server soba B",
  "notes": "U održavanju do 20.1."
}
```

**Success Response (200 OK):**
```json
{
  "id": "c2d3e4f5-a6b7-8901-cdef-234567890123",
  "status": "Maintenance",
  "location": "Server soba B",
  "notes": "U održavanju do 20.1.",
  "updatedAt": "2024-01-15T14:30:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Asset not found
- `500 Internal Server Error` - Server error

---

#### DELETE /api/v1/assets/:id

Delete an asset.

**Access:** `Administrator` only

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "message": "Imovina je uspješno obrisana"
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions (only Administrator)
- `404 Not Found` - Asset not found
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/assets/:id/tickets

Get all tickets linked to a specific asset.

**Access:** `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Items per page (default: 20, max: 100) |

**Success Response (200 OK):**
```json
{
  "tickets": [
    {
      "id": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
      "title": "Server nije dostupan",
      "status": "Riješena",
      "priority": "Visoka",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "totalPages": 1
  }
}
```

**Error Responses:**

- `400 Bad Request` - Invalid asset ID
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Asset not found
- `500 Internal Server Error` - Server error

---

### Workflow Endpoints

#### GET /api/v1/workflows

Get all workflow automation rules.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "workflows": [
    {
      "id": "d8e9f0a1-b2c3-4567-ijkl-890123456789",
      "name": "Auto-assign high priority tickets",
      "description": "Automatically assign Tehničar to high priority tickets",
      "isEnabled": true,
      "triggerType": "ticket_created",
      "triggerConfig": {
        "priority": "Visoka"
      },
      "actions": [
        {
          "type": "assign_technician",
          "config": {
            "assignmentStrategy": "least_loaded"
          }
        }
      ],
      "createdBy": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "createdAt": "2024-01-10T08:00:00Z",
      "updatedAt": "2024-01-10T08:00:00Z"
    }
  ]
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions (only Administrator)
- `500 Internal Server Error` - Server error

---

#### POST /api/v1/workflows

Create a new workflow automation rule.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Auto-assign high priority tickets",
  "description": "Automatically assign Tehničar to high priority tickets",
  "isEnabled": true,
  "triggerType": "ticket_created",
  "triggerConfig": {
    "priority": "Visoka"
  },
  "actions": [
    {
      "type": "assign_technician",
      "config": {
        "assignmentStrategy": "least_loaded"
      }
    }
  ]
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `name` | string | Yes | Max 255 characters |
| `description` | string | No | Optional text |
| `isEnabled` | boolean | No | Default: true |
| `triggerType` | string | Yes | `ticket_created`, `ticket_status_changed`, `time_scheduled`, `external_status_changed` |
| `triggerConfig` | object | Yes | Trigger-specific configuration |
| `actions` | array | Yes | Array of action objects (min 1) |

**Trigger Types:**

1. **ticket_created** - Fires when a new ticket is created
   ```json
   {
     "triggerConfig": {
       "priority": "Visoka"  // Optional: filter by priority
     }
   }
   ```

2. **ticket_status_changed** - Fires when ticket status changes
   ```json
   {
     "triggerConfig": {
       "fromStatus": "Nova",
       "toStatus": "U radu"
     }
   }
   ```

3. **time_scheduled** - Fires on schedule
   ```json
   {
     "triggerConfig": {
       "cronExpression": "0 9 * * 1"  // Every Monday at 9 AM
     }
   }
   ```

4. **external_status_changed** - Fires when external service status changes
   ```json
   {
     "triggerConfig": {
       "serviceName": "GitHub",
       "statusCondition": "degraded"
     }
   }
   ```

**Action Types:**

1. **assign_technician** - Assign ticket to technician
   ```json
   {
     "type": "assign_technician",
     "config": {
       "assignmentStrategy": "least_loaded",  // or "round_robin", "specific"
       "technicianId": "uuid"  // Required if strategy is "specific"
     }
   }
   ```

2. **update_ticket_status** - Change ticket status
   ```json
   {
     "type": "update_ticket_status",
     "config": {
       "newStatus": "U radu"
     }
   }
   ```

3. **send_notification** - Send notification
   ```json
   {
     "type": "send_notification",
     "config": {
       "recipientRole": "Tehničar",
       "messageTemplate": "Novi ticket: {{ticket.title}}"
     }
   }
   ```

4. **create_announcement** - Create announcement
   ```json
   {
     "type": "create_announcement",
     "config": {
       "announcementTitle": "Sistemski problem",
       "announcementContent": "Ticket {{ticket.id}}: {{ticket.title}}",
       "categoryId": "uuid",
       "autoPublish": false
     }
   }
   ```

**Success Response (201 Created):**
```json
{
  "id": "d8e9f0a1-b2c3-4567-ijkl-890123456789",
  "name": "Auto-assign high priority tickets",
  "isEnabled": true,
  "createdAt": "2024-01-15T15:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error or circular dependency detected
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/workflows/:id

Get a single workflow rule by ID.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "id": "d8e9f0a1-b2c3-4567-ijkl-890123456789",
  "name": "Auto-assign high priority tickets",
  "description": "Automatically assign Tehničar to high priority tickets",
  "isEnabled": true,
  "triggerType": "ticket_created",
  "triggerConfig": {
    "priority": "Visoka"
  },
  "actions": [
    {
      "type": "assign_technician",
      "config": {
        "assignmentStrategy": "least_loaded"
      }
    }
  ],
  "createdBy": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "createdAt": "2024-01-10T08:00:00Z",
  "updatedAt": "2024-01-10T08:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Invalid workflow ID
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Workflow not found
- `500 Internal Server Error` - Server error

---

#### PUT /api/v1/workflows/:id

Update a workflow rule.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Updated workflow name",
  "isEnabled": false,
  "description": "Updated description"
}
```

**Success Response (200 OK):**
```json
{
  "id": "d8e9f0a1-b2c3-4567-ijkl-890123456789",
  "name": "Updated workflow name",
  "isEnabled": false,
  "updatedAt": "2024-01-15T16:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Workflow not found
- `500 Internal Server Error` - Server error

---

#### DELETE /api/v1/workflows/:id

Delete a workflow rule.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "message": "Workflow pravilo je uspješno obrisano"
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Workflow not found
- `500 Internal Server Error` - Server error

---

#### PATCH /api/v1/workflows/:id/toggle

Enable or disable a workflow rule.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "isEnabled": false
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `isEnabled` | boolean | Yes | true or false |

**Success Response (200 OK):**
```json
{
  "id": "d8e9f0a1-b2c3-4567-ijkl-890123456789",
  "isEnabled": false,
  "updatedAt": "2024-01-15T16:30:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Workflow not found
- `500 Internal Server Error` - Server error

---

#### POST /api/v1/workflows/:id/test

Test a workflow rule without activating it (dry-run).

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "testData": {
    "ticketId": "b1c2d3e4-f5a6-7890-bcde-f12345678901"
  }
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `testData` | object | No | Test context data |

**Success Response (200 OK):**
```json
{
  "result": "success",
  "actionsExecuted": 2,
  "logs": [
    "Action 1: Assigned to user X",
    "Action 2: Sent notification"
  ]
}
```

**Error Responses:**

- `400 Bad Request` - Invalid test data
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Workflow not found
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/workflows/:id/executions

Get execution history for a workflow rule.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Items per page (default: 20, max: 100) |

**Success Response (200 OK):**
```json
{
  "executions": [
    {
      "id": "e9f0a1b2-c3d4-5678-jklm-901234567890",
      "workflowRuleId": "d8e9f0a1-b2c3-4567-ijkl-890123456789",
      "triggerData": {
        "ticketId": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
        "priority": "Visoka"
      },
      "status": "success",
      "errorMessage": null,
      "executedAt": "2024-01-15T11:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 156,
    "totalPages": 8
  }
}
```

**Error Responses:**

- `400 Bad Request` - Invalid workflow ID
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Workflow not found
- `500 Internal Server Error` - Server error

---

### User Management Endpoints

#### GET /api/v1/users

Get all users with filtering and pagination.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `role` | string | Filter by role: `Posjetitelj`, `Registrirani_Korisnik`, `Tehničar`, `Administrator` |
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Items per page (default: 20, max: 100) |

**Success Response (200 OK):**
```json
{
  "users": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "email": "ivan.horvat@example.com",
      "role": "Tehničar",
      "firstName": "Ivan",
      "lastName": "Horvat",
      "isActive": true,
      "createdAt": "2024-01-05T10:00:00Z",
      "updatedAt": "2024-01-10T14:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions (only Administrator)
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/users/:id

Get a single user by ID.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "ivan.horvat@example.com",
  "role": "Tehničar",
  "firstName": "Ivan",
  "lastName": "Horvat",
  "isActive": true,
  "createdAt": "2024-01-05T10:00:00Z",
  "updatedAt": "2024-01-10T14:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Invalid user ID
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - User not found
- `500 Internal Server Error` - Server error

---

#### PATCH /api/v1/users/:id/role

Change a user's role.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "role": "Tehničar"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `role` | string | Yes | `Posjetitelj`, `Registrirani_Korisnik`, `Tehničar`, `Administrator` |

**Success Response (200 OK):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "role": "Tehničar",
  "updatedAt": "2024-01-15T17:00:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error or attempt to remove last Administrator
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - User not found
- `500 Internal Server Error` - Server error

---

#### PATCH /api/v1/users/:id/deactivate

Deactivate a user account (terminates active sessions).

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "isActive": false,
  "updatedAt": "2024-01-15T17:15:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Cannot deactivate last Administrator
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - User not found
- `500 Internal Server Error` - Server error

---

#### PATCH /api/v1/users/:id/activate

Activate a previously deactivated user account.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "isActive": true,
  "updatedAt": "2024-01-15T17:30:00Z"
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - User not found
- `500 Internal Server Error` - Server error

---

#### PATCH /api/v1/users/:id/reset-password

Reset a user's password (Administrator action).

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "newPassword": "NewSecurePass123!"
}
```

**Request Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `newPassword` | string | Yes | Min 8 chars, complexity requirements |

**Success Response (200 OK):**
```json
{
  "message": "Lozinka je uspješno resetirana"
}
```

**Error Responses:**

- `400 Bad Request` - Validation error (password too weak)
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - User not found
- `500 Internal Server Error` - Server error

---

### Dashboard Endpoints

#### GET /api/v1/dashboard/stats

Get dashboard statistics with role-based filtering.

**Access:** Authenticated (content varies by role)

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**

For `Administrator` or `Tehničar`:
```json
{
  "tickets": {
    "total": 156,
    "byStatus": {
      "Nova": 23,
      "U radu": 45,
      "Na čekanju": 12,
      "Riješena": 56,
      "Zatvorena": 20
    }
  },
  "announcements": {
    "total": 34,
    "published": 28,
    "draft": 6
  },
  "assets": {
    "total": 89,
    "byStatus": {
      "Active": 67,
      "Inactive": 10,
      "Maintenance": 8,
      "Retired": 4
    }
  },
  "users": {
    "total": 45,
    "byRole": {
      "Administrator": 2,
      "Tehničar": 5,
      "Registrirani_Korisnik": 38
    }
  }
}
```

For `Registrirani_Korisnik`:
```json
{
  "myTickets": {
    "total": 8,
    "byStatus": {
      "Nova": 2,
      "U radu": 3,
      "Na čekanju": 1,
      "Riješena": 2
    }
  },
  "announcements": {
    "published": 28
  }
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `500 Internal Server Error` - Server error

---

#### GET /api/v1/dashboard/recent-activity

Get recent activity (tickets and announcements).

**Access:** Authenticated

**Request Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "recentTickets": [
    {
      "id": "b1c2d3e4-f5a6-7890-bcde-f12345678901",
      "title": "Server nije dostupan",
      "status": "Nova",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "recentAnnouncements": [
    {
      "id": "a6b7c8d9-e0f1-2345-ghij-678901234567",
      "title": "Planirano održavanje sustava",
      "publishedAt": "2024-01-15T09:00:00Z"
    }
  ]
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `500 Internal Server Error` - Server error

---

### External Service Endpoints

#### GET /api/v1/external/status

Get status for all configured external services.

**Access:** Public

**Success Response (200 OK):**
```json
{
  "services": [
    {
      "name": "GitHub",
      "status": "operational",
      "description": "All systems operational",
      "lastChecked": "2024-01-15T12:00:00Z"
    }
  ]
}
```

**Possible Status Values:**
- `operational` - All systems operational
- `degraded` - Degraded performance
- `major` - Major outage
- `critical` - Critical outage
- `unknown` - Status unavailable

**Error Responses:**

- `500 Internal Server Error` - Server error

---

#### GET /api/v1/external/status/:serviceName

Get status for a specific external service.

**Access:** Public

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `serviceName` | string | Service name (e.g., "github") |

**Success Response (200 OK):**
```json
{
  "name": "GitHub",
  "status": "operational",
  "description": "All systems operational",
  "lastChecked": "2024-01-15T12:00:00Z",
  "details": {
    "incidents": [],
    "uptime": "99.99%"
  }
}
```

**Error Responses:**

- `400 Bad Request` - Invalid service name
- `404 Not Found` - Service not configured
- `500 Internal Server Error` - Server error

---

#### POST /api/v1/external/status/:serviceName/refresh

Force refresh status for a specific service (bypass cache).

**Access:** `Tehničar`, `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `serviceName` | string | Service name (e.g., "github") |

**Success Response (200 OK):**
```json
{
  "name": "GitHub",
  "status": "operational",
  "description": "All systems operational",
  "lastChecked": "2024-01-15T12:05:00Z"
}
```

**Error Responses:**

- `400 Bad Request` - Invalid service name
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Service not configured
- `500 Internal Server Error` - Server error or external API unavailable

---

### Audit Log Endpoints

#### GET /api/v1/audit/logs

Get audit log entries with filtering and pagination.

**Access:** `Administrator`

**Request Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `userId` | UUID | Filter by user ID |
| `actionType` | string | Filter by action type |
| `resourceType` | string | Filter by resource type (e.g., "ticket", "user") |
| `fromDate` | ISO 8601 | Filter by date (from) |
| `toDate` | ISO 8601 | Filter by date (to) |
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Items per page (default: 50, max: 100) |

**Success Response (200 OK):**
```json
{
  "logs": [
    {
      "id": "f0a1b2c3-d4e5-6789-klmn-012345678901",
      "userId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "user": {
        "email": "admin@example.com",
        "firstName": "Admin",
        "lastName": "User"
      },
      "actionType": "user_role_changed",
      "resourceType": "user",
      "resourceId": "d3e4f5a6-b7c8-9012-defg-345678901234",
      "details": {
        "oldRole": "Registrirani_Korisnik",
        "newRole": "Tehničar"
      },
      "ipAddress": "192.168.1.100",
      "userAgent": "Mozilla/5.0...",
      "createdAt": "2024-01-15T17:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 1234,
    "totalPages": 25
  }
}
```

**Common Action Types:**
- `auth_login_success` - Successful login
- `auth_login_failed` - Failed login attempt
- `user_registered` - New user registration
- `user_role_changed` - User role changed
- `user_deactivated` - User account deactivated
- `user_activated` - User account activated
- `password_reset` - Password reset by administrator
- `ticket_created` - Ticket created
- `ticket_updated` - Ticket updated
- `ticket_status_changed` - Ticket status changed
- `workflow_created` - Workflow rule created
- `workflow_updated` - Workflow rule updated
- `workflow_toggled` - Workflow rule enabled/disabled
- `workflow_deleted` - Workflow rule deleted

**Error Responses:**

- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions (only Administrator)
- `500 Internal Server Error` - Server error

---

## Security Considerations

### Password Requirements

Passwords must meet the following criteria:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%*?&)

### Token Security

- JWT tokens expire after 24 hours
- Store tokens securely (HTTP-only cookies or secure storage)
- Never expose tokens in URLs or logs
- Include token in `Authorization: Bearer <token>` header

### Data Sanitization

- All input is validated on the server
- SQL injection prevention via parameterized queries
- XSS prevention via output sanitization
- Croatian error messages prevent information leakage

### HTTPS

In production, all API communication must use HTTPS to prevent man-in-the-middle attacks.

---

## Localization

All user-facing text, error messages, validation messages, and notifications are in Croatian (hr-HR locale).

### Date/Time Format

- Date: `dd.mm.yyyy` (e.g., "15.01.2024")
- Time: 24-hour format `HH:mm` (e.g., "14:30")
- DateTime: `dd.mm.yyyy HH:mm` (e.g., "15.01.2024 14:30")

### Number Format

- Decimal separator: `,` (comma)
- Thousands separator: `.` (period)

---

## Pagination

List endpoints support pagination with the following parameters:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Page number (1-indexed) |
| `limit` | integer | 20 | Items per page (max: 100) |

**Pagination Response:**
```json
{
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 156,
    "totalPages": 8
  }
}
```

---

## Support

For API support or questions, contact the development team or refer to the project documentation:

- **Requirements:** `/docs/requirements.md`
- **Design:** `/docs/design.md`
- **Database Schema:** `/docs/database.md`
- **Installation:** `/docs/installation.md`

---

## Changelog

### Version 1.0.0 (January 2024)
- Initial API release
- Authentication endpoints
- Ticket management
- Announcement CMS
- Asset management
- Workflow automation
- User management
- Dashboard statistics
- External service integration
- Audit logging
