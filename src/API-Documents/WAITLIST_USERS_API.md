# Waitlist Users API Documentation

---

## 1. **Get All Waitlist Users**

**Endpoint:** `GET /api/v1/admin/waitlist-users`

**Description:** Get all users with their access status.

**Authentication:** Requires admin JWT token.

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | 1 | Page number |
| `limit` | number | No | 10 | Records per page |
| `search` | string | No | "" | Search by email |
| `access_status` | boolean | No | undefined | Filter by access status |

### Response
```json
{
  "meta": {
    "message": "Users retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "users": [
      {
        "id": "uuid-string",
        "first_name": "John",
        "last_name": "Doe", 
        "email": "john.doe@example.com",
        "access_status": true,
        "created_at": "2023-01-01T10:00:00Z"
      }
    ],
    "pagination": {
      "total": 150,
      "currentPage": 1,
      "limit": 10
    }
  }
}
```

---

## 2. **Update User Access Status**

**Endpoint:** `PATCH /api/v1/admin/waitlist-users/{userId}/access-status`

**Description:** Update the access status of a waitlist user.

**Authentication:** Requires admin JWT token.

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `userId` | string | Yes | User UUID |

### Request Body
```json
{
  "access_status": true
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `access_status` | boolean | Yes | New access status (true/false) |

### Success Response (200 OK)
```json
{
  "meta": {
    "message": "User access status updated successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "user": {
      "id": "uuid-string",
      "first_name": "John",
      "last_name": "Doe",
      "email": "john.doe@example.com",
      "access_status": true,
      "updated_at": "2023-01-15T14:30:00Z"
    }
  }
}
```

### Error Responses
```json
{
  "meta": {
    "message": "User not found",
    "success": false,
    "status": 404
  },
  "data": null
}
```



