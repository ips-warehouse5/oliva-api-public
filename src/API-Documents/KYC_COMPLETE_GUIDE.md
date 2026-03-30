# KYC Complete Guide

## Table of Contents
1. [Quick Start](#quick-start)
2. [API Documentation](#api-documentation)
3. [Implementation Guide](#implementation-guide)
4. [Repository Architecture](#repository-architecture)
5. [Testing & Troubleshooting](#testing--troubleshooting)

---

# Quick Start

## 🚀 Quick Setup (5 minutes)

### Step 1: Add Idenfy Credentials

Edit your `.env` file and add your Idenfy credentials:

```env
IDENFY_API_KEY='your-api-key-here'
IDENFY_ACCESS_KEY='your-access-key-here'
```

### Step 2: Run Migrations

```bash
npm run migrate
```

### Step 3: Restart Server

```bash
npm run dev
```

### Step 4: Configure Webhook (Production Only)

In your Idenfy dashboard, set webhook URL to:
```
https://your-domain.com/api/kyc/webhook/idenfy
```

For local testing, use ngrok:
```bash
ngrok http 8000
# Then use: https://xxxxx.ngrok.io/api/kyc/webhook/idenfy
```

## ✅ Test the Implementation

### 1. Initiate KYC

```bash
curl -X POST http://localhost:8000/api/kyc/initiate \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  }'
```

Response:
```json
{
  "status": "success",
  "data": {
    "verificationId": "uuid",
    "authToken": "idenfy-token",
    "scanRef": "scan-ref",
    "verificationUrl": "https://ui.idenfy.com/?authToken=..."
  }
}
```

### 2. Check KYC Status

```bash
curl http://localhost:8000/api/kyc/status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. View History

```bash
curl http://localhost:8000/api/kyc/history \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 📋 Available Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/kyc/initiate` | ✅ | Start KYC verification |
| GET | `/api/kyc/status` | ✅ | Get current KYC status |
| GET | `/api/kyc/verification/:id` | ✅ | Get specific verification |
| GET | `/api/kyc/history` | ✅ | Get verification history |
| POST | `/api/kyc/webhook/idenfy` | ❌ | Idenfy webhook callback |

---

# API Documentation

## Overview
This API provides KYC (Know Your Customer) verification functionality using Idenfy as the verification provider. Users can initiate verification, check status, and view their verification history.

## Base URL
```
/api/kyc
```

## Authentication
All endpoints except the webhook endpoint require JWT authentication via the `Authorization` header:
```
Authorization: Bearer <token>
```

---

## Endpoints

### 1. Initiate KYC Verification

**POST** `/initiate`

Initiates a new KYC verification session for the authenticated user.

#### Headers
- `Authorization: Bearer <token>` (required)

#### Request Body
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "+1234567890"
}
```

All fields are optional but recommended for better verification experience.

#### Success Response (201)
```json
{
  "status": "success",
  "message": "KYC verification initiated successfully",
  "data": {
    "verificationId": "uuid-v4",
    "authToken": "idenfy-auth-token",
    "scanRef": "idenfy-scan-reference",
    "verificationUrl": "https://ui.idenfy.com/?authToken=..."
  }
}
```

#### Error Responses

**400 Bad Request** - Active verification in progress
```json
{
  "status": "error",
  "message": "You already have an active KYC verification in progress"
}
```

**429 Too Many Requests** - Renewal limit exceeded
```json
{
  "status": "error",
  "message": "Maximum 3 KYC attempts per year exceeded"
}
```

---

### 2. Get KYC Status

**GET** `/status`

Retrieves the current KYC status for the authenticated user.

#### Headers
- `Authorization: Bearer <token>` (required)

#### Success Response (200)
```json
{
  "status": "success",
  "message": "KYC status retrieved successfully",
  "data": {
    "status": "passed",
    "passed_at": "2025-10-10T10:30:00.000Z",
    "expires_at": "2028-10-10T10:30:00.000Z",
    "renewals_this_year": 1,
    "can_renew": true,
    "last_verification": {
      "id": "uuid-v4",
      "status": "passed",
      "started_at": "2025-10-10T10:00:00.000Z",
      "completed_at": "2025-10-10T10:30:00.000Z",
      "expires_at": "2028-10-10T10:30:00.000Z",
      "failure_reason": null
    }
  }
}
```

#### Status Values
- `never` - User has never attempted KYC
- `in_progress` - Verification is currently in progress
- `passed` - Verification passed successfully
- `failed` - Verification failed
- `expired` - Verification has expired (after 3 years)

---

### 3. Get Verification Status

**GET** `/verification/:verificationId`

Retrieves the status of a specific verification attempt.

#### Headers
- `Authorization: Bearer <token>` (required)

#### URL Parameters
- `verificationId` (string, required) - The UUID of the verification

#### Success Response (200)
```json
{
  "status": "success",
  "message": "Verification status retrieved successfully",
  "data": {
    "id": "uuid-v4",
    "status": "passed",
    "started_at": "2025-10-10T10:00:00.000Z",
    "completed_at": "2025-10-10T10:30:00.000Z",
    "expires_at": "2028-10-10T10:30:00.000Z",
    "failure_reason": null
  }
}
```

#### Error Responses

**404 Not Found** - Verification not found
```json
{
  "status": "error",
  "message": "Verification not found"
}
```

---

### 4. Get KYC History

**GET** `/history`

Retrieves the verification history for the authenticated user (last 10 attempts).

#### Headers
- `Authorization: Bearer <token>` (required)

#### Success Response (200)
```json
{
  "status": "success",
  "message": "KYC history retrieved successfully",
  "data": [
    {
      "id": "uuid-v4",
      "status": "passed",
      "started_at": "2025-10-10T10:00:00.000Z",
      "completed_at": "2025-10-10T10:30:00.000Z",
      "expires_at": "2028-10-10T10:30:00.000Z",
      "failure_reason": null,
      "attempt_year": 2025,
      "attempt_seq": 1
    },
    {
      "id": "uuid-v4",
      "status": "failed",
      "started_at": "2025-09-15T14:00:00.000Z",
      "completed_at": "2025-09-15T14:20:00.000Z",
      "expires_at": null,
      "failure_reason": "Document validation failed, Face does not match document",
      "attempt_year": 2025,
      "attempt_seq": 0
    }
  ]
}
```

---

### 5. Idenfy Webhook

**POST** `/webhook/idenfy`

Webhook endpoint for receiving Idenfy verification callbacks. This endpoint does not require authentication.

#### Headers
- `Content-Type: application/json`

#### Request Body
Idenfy sends the verification result in their standard format. The webhook processes both intermediate and final results.

#### Success Response (200)
```json
{
  "success": true,
  "message": "Webhook processed successfully"
}
```

**Note:** This endpoint always returns 200 OK to prevent Idenfy from retrying failed webhooks.

---

## Workflow

### Complete KYC Verification Flow

1. **User initiates KYC**
   ```
   POST /api/kyc/initiate
   ```
   - Receives `verificationUrl` in response
   - User is redirected to Idenfy's verification UI

2. **User completes verification on Idenfy**
   - User uploads documents and completes liveness check
   - Idenfy processes the verification

3. **Idenfy sends webhook callback**
   ```
   POST /api/kyc/webhook/idenfy
   ```
   - System updates verification status
   - User KYC status is updated

4. **User checks status**
   ```
   GET /api/kyc/status
   ```
   - Returns current KYC status (passed/failed/in_progress)

---

## Business Rules

### Renewal Limits
- Maximum **3 KYC attempts per calendar year**
- Counter resets on January 1st each year
- Applies to all attempts regardless of outcome

### Expiration
- Successful KYC verification expires after **3 years**
- Users must renew before expiration
- Expired status requires new verification

### Verification Components
The system tracks individual verification components:
- **document_auth** - Document authenticity check
- **face_match** - Face matching with document photo
- **liveness** - Liveness detection
- **aml_check** - Anti-Money Laundering check
- **sanctions** - Sanctions screening

---

## Error Codes

| Code | Description |
|------|-------------|
| `KYC_IN_PROGRESS` | User already has an active verification |
| `KYC_LIMIT_EXCEEDED` | Maximum attempts per year exceeded |
| `VERIFICATION_NOT_FOUND` | Verification ID not found |
| `IDENFY_CONFIG_ERROR` | Idenfy credentials not configured |
| `IDENFY_TOKEN_ERROR` | Failed to create verification token |
| `IDENFY_STATUS_ERROR` | Failed to get verification status |

---

# Implementation Guide

## Files Created

### Repositories
- `src/repositories/KycVerificationRepository.ts` - KYC verification CRUD operations
- `src/repositories/UserKycStatusRepository.ts` - User KYC status management
- `src/repositories/KycWebhookEventRepository.ts` - Webhook event logging
- `src/repositories/KycComponentRepository.ts` - Verification component tracking

### Services
- `src/services/idenfyService.ts` - Idenfy API integration
- `src/services/kycService.ts` - Core KYC business logic

### Controllers
- `src/controllers/kycController.ts` - HTTP request handlers

### Routes
- `src/routes/kyc.ts` - KYC API endpoints

### Documentation
- `src/API-Documents/KYC_COMPLETE_GUIDE.md` - This complete guide

## Database Migrations

The KYC tables already exist in your database. Ensure all migrations are run:

```bash
npm run migrate
```

Existing migrations:
- `20251008130547-create-kyc-verifications.js`
- `20251008130548-create-user-kyc-status.js`
- `20251009103020-create-kyc-components.js`
- `20251009103509-create-kyc-webhook-events.js`

## 🔒 Protect Routes with KYC

### Option 1: Require KYC (Block Access)

```typescript
import { kycRequiredMiddleware } from '@/middlewares/kycRequired';

router.post('/sensitive-operation',
  authMiddleware,
  kycRequiredMiddleware,  // ← Add this
  yourController
);
```

### Option 2: Check KYC (Conditional Logic)

```typescript
import { kycStatusMiddleware } from '@/middlewares/kycRequired';

router.get('/profile',
  authMiddleware,
  kycStatusMiddleware,  // ← Add this
  async (req, res) => {
    const kycStatus = (req as any).kycStatus;
    
    if (kycStatus.status !== 'passed') {
      // Show limited profile
    } else {
      // Show full profile
    }
  }
);
```

## 🎨 Frontend Integration

### React Example

```typescript
// Initiate KYC
const initiateKYC = async () => {
  const response = await fetch('/api/kyc/initiate', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email
    })
  });
  
  const { data } = await response.json();
  
  // Redirect to Idenfy
  window.location.href = data.verificationUrl;
};

// Check KYC Status
const checkKYCStatus = async () => {
  const response = await fetch('/api/kyc/status', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  const { data } = await response.json();
  
  if (data.status === 'passed') {
    console.log('KYC verified!');
  } else if (data.status === 'in_progress') {
    console.log('Verification in progress...');
  } else if (data.status === 'failed') {
    console.log('Verification failed:', data.last_verification?.failure_reason);
  }
};
```

### Backend Verification Check

You can check if a user has valid KYC before allowing certain operations:

```typescript
import { getUserKycStatus } from '@/services/kycService';

// In your controller or middleware
const kycStatus = await getUserKycStatus(userId, transaction);

if (kycStatus.status !== 'passed') {
  throw createError('KYC verification required', 'KYC_REQUIRED', 403);
}

// Check if KYC is expired
if (kycStatus.expires_at && new Date(kycStatus.expires_at) < new Date()) {
  throw createError('KYC verification expired', 'KYC_EXPIRED', 403);
}
```

## Example Middleware for KYC Gating

```typescript
// src/middlewares/kycRequired.ts
import { Request, Response, NextFunction } from 'express';
import { getUserKycStatus } from '@/services/kycService';
import { db } from '@/models';
import generalResponse from '@/helpers/generalResponse';

export const kycRequiredMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = req.user?.id;

    if (!userId) {
      await transaction.rollback();
      return generalResponse(res, null, 'Unauthorized', 'error', 401);
    }

    const kycStatus = await getUserKycStatus(userId, transaction);

    if (kycStatus.status !== 'passed') {
      await transaction.rollback();
      return generalResponse(
        res,
        { kycStatus: kycStatus.status },
        'KYC verification required to access this resource',
        'error',
        403
      );
    }

    // Check expiration
    if (kycStatus.expires_at && new Date(kycStatus.expires_at) < new Date()) {
      await transaction.rollback();
      return generalResponse(
        res,
        { kycStatus: 'expired' },
        'KYC verification has expired. Please renew.',
        'error',
        403
      );
    }

    await transaction.commit();
    next();
  } catch (error) {
    await transaction.rollback();
    console.error('Error in KYC middleware:', error);
    return generalResponse(
      res,
      null,
      'Failed to verify KYC status',
      'error',
      500
    );
  }
};
```

Usage:
```typescript
import { kycRequiredMiddleware } from '@/middlewares/kycRequired';

router.post('/sensitive-operation', 
  authMiddleware, 
  kycRequiredMiddleware, 
  sensitiveOperationController
);
```

---

# Repository Architecture

## Summary
All KYC repositories follow the existing codebase structure and patterns for consistency.

## Repository Pattern

### 1. Import Pattern
```typescript
import { db } from "../models";
import { Op } from "sequelize"; // When needed for operators
```

### 2. Function Signatures
```typescript
const createKycVerification = (args: any, otherArgs?: any) => {
  return KycVerification.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};
```

### 3. Export Pattern
```typescript
const createKycVerification = ...
const findOneKycVerification = ...

export {
  createKycVerification,
  findOneKycVerification,
  // ... other exports
};
```

### 4. Update Function Pattern
```typescript
const updateKycVerification = (data: any, args: any) => {
  return KycVerification.update(data, {
    ...(args ? { ...args } : {}),
  });
};

// Usage in service:
await updateKycVerification(
  { status: 'passed' },
  { where: { id: verificationId }, transaction }
);
```

## Updated Files

### KycVerificationRepository.ts
- ✅ Matched existing pattern
- ✅ Added helper functions: `findKycVerificationWithComponents`, `findUserKycVerifications`, `findKycVerificationByProviderRef`, `countVerificationsByStatus`
- ✅ Added `findAndCountAll` support
- ✅ Added soft delete support

### UserKycStatusRepository.ts
- ✅ Matched existing pattern
- ✅ Added `Op` import from sequelize for operators
- ✅ Added helper functions: `findUserKycStatusWithVerification`, `findExpiredKycStatuses`, `findKycStatusesByStatus`
- ✅ Maintained `upsert` functionality

### KycWebhookEventRepository.ts
- ✅ Matched existing pattern
- ✅ Added helper functions: `findWebhookEventsByProvider`, `findUnprocessedWebhookEvents`, `findWebhookEventsByKycId`
- ✅ Added `findAndCountAll` support

### KycComponentRepository.ts
- ✅ Matched existing pattern
- ✅ Added helper functions: `findComponentsByKycId`, `findComponentsByKind`, `findFailedComponents`
- ✅ Maintained `bulkCreate` functionality
- ✅ Added soft delete support

## Service Layer Updates

Updated all repository calls to match new signatures:

**Before:**
```typescript
await updateKycVerification(
  verification.id,
  { status: 'passed' },
  { transaction }
);
```

**After:**
```typescript
await updateKycVerification(
  { status: 'passed' },
  { where: { id: verification.id }, transaction }
);
```

## Benefits

1. **Consistency**: All repositories now follow the same pattern as existing code
2. **Maintainability**: Easier for developers familiar with the codebase
3. **Flexibility**: The spread operator pattern allows for more flexible queries
4. **Type Safety**: Maintains TypeScript support while being flexible
5. **Helper Functions**: Added useful query helpers for common operations

---

# Testing & Troubleshooting

## Testing

### 1. Local Testing Setup

```bash
# Start your API
npm run dev

# In another terminal, start ngrok
ngrok http 8000

# Copy the ngrok URL and configure it in Idenfy dashboard
```

### 2. Test KYC Flow

```bash
# 1. Initiate KYC
curl -X POST http://localhost:8000/api/kyc/initiate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Test","lastName":"User","email":"test@example.com"}'

# 2. Check status
curl http://localhost:8000/api/kyc/status \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Get history
curl http://localhost:8000/api/kyc/history \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Idenfy Test Mode

Idenfy provides test credentials that allow you to:
- Test successful verification
- Test failed verification
- Test various document types
- Test AML/sanctions checks

Refer to Idenfy documentation for test mode details.

## Monitoring & Debugging

### Webhook Logs

All webhook events are stored in `kyc_webhook_events` table:

```sql
SELECT * FROM kyc_webhook_events 
ORDER BY received_at DESC 
LIMIT 10;
```

### Verification Status

Check verification details:

```sql
SELECT 
  kv.id,
  kv.user_id,
  kv.status,
  kv.started_at,
  kv.completed_at,
  kv.failure_reason,
  kv.raw_result_json
FROM kyc_verifications kv
WHERE kv.user_id = 'USER_ID'
ORDER BY kv.created_at DESC;
```

### Component Breakdown

View individual verification checks:

```sql
SELECT 
  kc.kind,
  kc.status,
  kc.score,
  kc.failed_reason_code
FROM kyc_components kc
WHERE kc.kyc_id = 'VERIFICATION_ID'
ORDER BY kc.component_order;
```

## 🐛 Troubleshooting

### Common Issues

**1. "Idenfy credentials not configured"**
- Ensure `IDENFY_API_KEY` and `IDENFY_ACCESS_KEY` are set in `.env`
- Restart your server after adding credentials

**2. Webhook not receiving callbacks**
- Check Idenfy dashboard webhook configuration
- Ensure webhook URL is publicly accessible
- Check firewall/security group settings
- Verify webhook endpoint is not behind authentication

**3. "Maximum 3 KYC attempts per year exceeded"**
- User has reached annual limit
- Wait until next calendar year
- Or manually reset in database (admin only)

**4. Verification stuck in "in_progress"**
- User may not have completed Idenfy flow
- Check if verification token expired (1 hour)
- User needs to initiate new verification

### Debug Mode

Enable detailed logging:

```typescript
// In idenfyService.ts, add console logs
console.log('Idenfy request:', { clientId, firstName, lastName });
console.log('Idenfy response:', response.data);
```

## Testing Checklist

- [ ] Test KYC initiation
- [ ] Test webhook processing
- [ ] Test status checks
- [ ] Test history retrieval
- [ ] Test component tracking
- [ ] Test soft delete functionality
- [ ] Test expired KYC detection

## Security Considerations

1. **Webhook Security**
   - Consider implementing Idenfy signature verification
   - Validate webhook payload structure
   - Log all webhook attempts

2. **Rate Limiting**
   - Implement rate limiting on `/initiate` endpoint
   - Prevent abuse of verification attempts

3. **Data Privacy**
   - KYC data is highly sensitive
   - Ensure GDPR compliance
   - Implement data retention policies
   - Use Idenfy's data deletion API when needed

4. **Token Security**
   - Verification tokens expire after 1 hour
   - Don't expose tokens in logs
   - Use HTTPS in production

## Production Checklist

- [ ] Idenfy production credentials configured
- [ ] Webhook URL configured in Idenfy dashboard
- [ ] HTTPS enabled for all endpoints
- [ ] Rate limiting implemented
- [ ] Error monitoring setup (e.g., Sentry)
- [ ] Database backups configured
- [ ] Data retention policy defined
- [ ] GDPR compliance reviewed
- [ ] Frontend success/error pages created
- [ ] User notification emails configured
- [ ] Admin dashboard for KYC management (optional)

## Environment Variables

Required environment variables for KYC functionality:

```env
# Idenfy Configuration
IDENFY_API_KEY=your-api-key
IDENFY_ACCESS_KEY=your-access-key

# Frontend URL for redirect
FRONTEND_URL=http://localhost:3000
```

## Support Resources

- **Idenfy Documentation**: https://documentation.idenfy.com/
- **Idenfy Support**: support@idenfy.com
- **API Documentation**: See this guide

## 🎯 Next Steps

1. ✅ Test with Idenfy test credentials
2. ✅ Create frontend KYC flow
3. ✅ Add KYC gates to protected routes
4. ✅ Set up production webhook
5. ✅ Monitor verification success rates

---

**Last Updated**: October 13, 2025
