# 🔐 Auth API Documentation

Base URL:

```
/api/auth
```

---

## 1. **Register User**

**Endpoint:**

```
POST /auth/register
```

**Description:**  
Registers a new user in the system.

**Request Body (JSON):**

```json
{
  "email": "john@example.com",
  "conset": true
}
```

**Validations:**

- `email` must be unique and valid.
- `conset` must be true

**Responses:**

- `201 Created` → User registered successfully.
- `400 Bad Request` → Validation failed.
- `409 Conflict` → Email already in use.

---

## 2. **Send OTP**

**Endpoint:**

```
POST /auth/otp/send
```

**Description:**  
Sends a One-Time Password (OTP) to the user’s registered Email/phone number via SMS.

**Request Body (JSON):**

```json
{
  "email": "john@example.com"
}
```

```json
{
  "phoneNumber": "+971501234567"
}
```

**Responses:**

- `200 OK` → OTP sent successfully.
- `400 Bad Request` → Invalid phone number.
- `500 Internal Server Error` → SMS sending failed.

---

## 3. **Verify OTP**

**Endpoint:**

```
POST /auth/otp/verify
```

**Description:**  
Verifies the OTP entered by the user. Used for phone verification or login flows.

**Request Body (JSON):**

```json
{
  "phoneNumber": "+971501234567",
  "otp": "123456"
}
```

**Responses:**

- `200 OK` → OTP verified successfully.
- `400 Bad Request` → Invalid or expired OTP.

---

## 4. **Setup MFA (2FA)**

**Endpoint:**

```
POST /auth/2fa/setup
```

**Description:**  
Sets up Multi-Factor Authentication (MFA). Currently supports `sms` or `totp` (Google Authenticator, Authy, etc.).

**Authentication:**  
✅ Requires user to be logged in (JWT).

**Request Header:**

Authorization Bearer <Token>

**Request Body (JSON):**

```json
{
  "method": "totp"
}
```

**Responses:**

- `200 OK` → MFA setup successful. Returns QR code URL for TOTP setup.
- `401 Unauthorized` → User not logged in.

---

## 5. **Verify MFA (2FA)**

**Endpoint:**

```
POST /auth/2fa/verify
```

**Description:**  
Verifies a 2FA code (either TOTP or SMS OTP).

**Authentication:**  
✅ Requires user to be logged in (JWT).

**Request Header:**

Authorization Bearer <Token>

**Request Body (JSON):**

```json
{
  "method": "totp",
  "code": "123456"
}
```

**Responses:**

- `200 OK` → MFA verified successfully.
- `400 Bad Request` → Invalid/expired code.
- `401 Unauthorized` → Not logged in.

---

## 6. **Login**

**Endpoint:**

```
POST /auth/login
```

**Description:**  
Authenticates a user with email & password. If MFA is enabled, an additional verification step is required.

**Request Body (JSON):**

```json
{
  "email": "john@example.com"
}
```

//Verify otp

**Responses:**

- `200 OK` → Returns JWT token (and possibly MFA challenge if enabled).
- `401 Unauthorized` → Invalid credentials.

---

## 7. **Logout**

**Endpoint:**

```
POST /auth/logout
```

**Description:**  
Logs out the user by invalidating their session/JWT.

**Responses:**

- `200 OK` → User logged out successfully.
- `401 Unauthorized` → User not logged in.
