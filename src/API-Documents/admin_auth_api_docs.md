# 🔐 Admin Auth API Documentation

Base URL:

```
/api/auth
```

---

## 1. **Login**

**Endpoint:**

```
POST /admin/auth/login
```

**Description:**  
Authenticates a Admin user with email & password.

**Request Body (JSON):**

```json
{
  "email": "john@example.com",
  "password": "john@123"
}
```

**Responses:**

- `200 OK` → Returns JWT token.
- `401 Unauthorized` → Invalid credentials.

---
