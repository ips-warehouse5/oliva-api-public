# Financing Requests & Documents API Documentation

Complete API documentation for managing financing applications and document uploads.

---

## Table of Contents

1. [Overview](#overview)
2. [Financing Request APIs](#financing-request-apis)
3. [Application Documents APIs](#application-documents-apis)
4. [Security & Validation](#security--validation)
5. [Integration Guide](#integration-guide)
6. [Testing Examples](#testing-examples)

---

## Overview

This API suite enables users to:
- Create and manage financing applications (requests)
- Upload and manage required documents for applications
- Submit applications for lender review
- Track application status and history

**Base URL:** `/api/v1/financing`

**Authentication:** All endpoints require Bearer token authentication (except where noted)

---

## Financing Request APIs

### 1. Get Required Documents

**GET** `/api/v1/financing/documents/requirements`

Get the list of required documents for a specific financing type.

**Query Parameters:**
- `financing_type_id` (UUID, optional) - Filter by financing type
- `employment_status_id` (UUID, optional) - Filter by employment status

**Authentication:** Optional (commented out in code)

**Response:**
```json
{
  "status": "success",
  "message": "Required documents retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "document_type_id": "uuid",
      "document_type": {
        "id": "uuid",
        "name": "Income Proof",
        "code": "INCOME_PROOF"
      },
      "is_required": true,
      "description": "Audited Financial Statements + Bank Statements (12 months)"
    }
  ]
}
```

---

### 2. Create Financing Request

**POST** `/api/v1/financing/requests`

Create a new financing application.

**Authentication:** Required

**Request Body:**
```json
{
  "product_id": "uuid",
  "listing_id": "uuid (optional)",
  "inputs": {
    "market": "AE",
    "residency": "res",
    "employment": "employed",
    "purchase_price": 1000000,
    "down_payment": 250000,
    "tenor_years": 20,
    "monthly_limit": 5000,
    "ltv_cap": 75
  },
  "consent": {
    "credit_pull": true
  }
}
```

**Validation:**
- `product_id`: Required UUID
- `market`: 2-letter country code (e.g., "AE", "SA")
- `residency`: "res" or "nonres"
- `employment`: "employed", "self", or "company"
- `purchase_price`: Min 1,000, Max 100,000,000
- `down_payment`: Min 0, Max purchase_price
- `tenor_years`: Min 1, Max 50 years
- `credit_pull`: Must be true

**Response (201 Created):**
```json
{
  "status": "success",
  "message": "Financing request created successfully",
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "lender_product_id": "uuid",
    "buyer_type": "EMPLOYED",
    "financing_type": "RESIDENTIAL",
    "status": "draft",
    "consent_credit_pull": true,
    "consent_at": "2025-10-09T12:00:00Z",
    "created_at": "2025-10-09T12:00:00Z"
  }
}
```

---

### 3. Get All User's Financing Requests

**GET** `/api/v1/financing/requests`

Retrieve all financing applications for the authenticated user.

**Authentication:** Required

**Query Parameters:**
- `status` (optional): Filter by status - "draft", "submitted", "under_review", "approved", "rejected"
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)

**Response (200 OK):**
```json
{
  "status": "success",
  "message": "Financing requests retrieved successfully",
  "data": {
    "applications": [
      {
        "id": "uuid",
        "lender_product_id": "uuid",
        "buyer_type": "EMPLOYED",
        "financing_type": "RESIDENTIAL",
        "status": "draft",
        "consent_credit_pull": true,
        "submitted_at": null,
        "created_at": "2025-10-09T12:00:00Z",
        "lenderProduct": {
          "id": "uuid",
          "product_title": "HSBC Fixed Residential Mortgage",
          "lender": {
            "name": "HSBC Bank",
            "logo_url": "https://..."
          }
        }
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 50,
      "itemsPerPage": 10
    }
  }
}
```

---

### 4. Get Specific Financing Request

**GET** `/api/v1/financing/requests/:id`

Get details of a specific financing application.

**Authentication:** Required

**Path Parameters:**
- `id` (UUID, required) - Application ID

**Response (200 OK):**
```json
{
  "status": "success",
  "message": "Financing request retrieved successfully",
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "lender_product_id": "uuid",
    "buyer_type": "EMPLOYED",
    "financing_type": "RESIDENTIAL",
    "status": "draft",
    "consent_credit_pull": true,
    "consent_at": "2025-10-09T12:00:00Z",
    "submitted_at": null,
    "decision_at": null,
    "notes": null,
    "created_at": "2025-10-09T12:00:00Z",
    "lenderProduct": {
      "id": "uuid",
      "product_title": "HSBC Fixed Residential Mortgage",
      "interest_rate": "2.5%",
      "lender": {
        "id": "uuid",
        "name": "HSBC Bank",
        "logo_url": "https://..."
      }
    },
    "documents": []
  }
}
```

---

### 5. Submit Financing Request

**POST** `/api/v1/financing/requests/:id/submit`

Submit a financing application for lender review (changes status from "draft" to "submitted").

**Authentication:** Required

**Path Parameters:**
- `id` (UUID, required) - Application ID

**Response (200 OK):**
```json
{
  "status": "success",
  "message": "Financing request submitted successfully",
  "data": {
    "id": "uuid",
    "status": "submitted",
    "submitted_at": "2025-10-09T12:00:00Z"
  }
}
```

**Error Response (400):**
```json
{
  "status": "error",
  "message": "Cannot submit application without required documents"
}
```

---

### 6. Update Financing Request

**PATCH** `/api/v1/financing/requests/:id`

Update financing application status or notes (typically used by admins).

**Authentication:** Required

**Path Parameters:**
- `id` (UUID, required) - Application ID

**Request Body:**
```json
{
  "status": "under_review",
  "notes": "Additional information required"
}
```

**Allowed Status Values:**
- `draft`
- `submitted`
- `under_review`
- `approved`
- `rejected`

**Response (200 OK):**
```json
{
  "status": "success",
  "message": "Financing request updated successfully",
  "data": {
    "id": "uuid",
    "status": "under_review",
    "notes": "Additional information required",
    "updated_at": "2025-10-09T12:00:00Z"
  }
}
```

---

### 7. Delete Financing Request

**DELETE** `/api/v1/financing/requests/:id`

Soft-delete a financing application (only allowed for draft applications).

**Authentication:** Required

**Path Parameters:**
- `id` (UUID, required) - Application ID

**Response (200 OK):**
```json
{
  "status": "success",
  "message": "Financing request deleted successfully",
  "data": null
}
```

**Error Response (400):**
```json
{
  "status": "error",
  "message": "Cannot delete submitted application"
}
```

---

## Application Documents APIs

### 8. Upload Standalone Document

**POST** `/api/v1/financing/documents/upload`

Upload a document without associating it to a specific application (for pre-upload scenarios).

**Authentication:** Required

**Content-Type:** `multipart/form-data`

**Form Data:**
- `document` (File, required) - The document file
- `document_type_id` (UUID, required) - Type of document
- `document_requirement_id` (UUID, optional) - Specific requirement

**Allowed File Types:**
- PDF (application/pdf)
- Word Documents (application/msword, .docx)
- Images (image/jpeg, image/jpg, image/png)

**File Size Limit:** 10MB

**Response (201 Created):**
```json
{
  "status": "success",
  "message": "Document uploaded successfully",
  "data": {
    "id": "uuid",
    "file_id": "uuid",
    "document_type_id": "uuid",
    "status": "uploaded",
    "uploaded_at": "2025-10-09T12:45:00.000Z",
    "file": {
      "id": "uuid",
      "storage_uri": "application_documents/.../file.pdf",
      "original_name": "income_proof.pdf",
      "mime_type": "application/pdf",
      "size_bytes": 245678
    }
  }
}
```

---

### 9. Upload Application Document

**POST** `/api/v1/financing/requests/:applicationId/documents`

Upload a document for a specific financing application.

**Authentication:** Optional (commented out in code, but recommended)

**Path Parameters:**
- `applicationId` (UUID, required) - The financing application ID

**Content-Type:** `multipart/form-data`

**Form Data:**
- `document` (File, required) - The document file
- `document_type_id` (UUID, required) - Type of document
- `document_requirement_id` (UUID, optional) - Specific requirement

**Example cURL:**
```bash
curl -X POST \
  'https://api.example.com/api/v1/financing/requests/123e4567.../documents' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -F 'document=@/path/to/slip1.pdf' \
  -F 'document_type_id=456e7890...' \
  -F 'document_requirement_id=789e0123...'
```

**Response (201 Created):**
```json
{
  "status": "success",
  "message": "Document uploaded successfully",
  "data": {
    "id": "abc12345-...",
    "application_id": "123e4567-...",
    "document_requirement_id": "789e0123-...",
    "file_id": "def67890-...",
    "document_type_id": "456e7890-...",
    "status": "uploaded",
    "uploaded_at": "2025-10-09T12:45:00.000Z",
    "file": {
      "id": "def67890-...",
      "storage_uri": "application_documents/123e4567.../slip1.pdf",
      "original_name": "slip1.pdf",
      "mime_type": "application/pdf",
      "size_bytes": 245678
    },
    "documentType": {
      "id": "456e7890-...",
      "name": "Income Proof"
    }
  }
}
```

**Error Responses:**

**400 - No File:**
```json
{
  "status": "error",
  "message": "No file uploaded"
}
```

**400 - Invalid File Type:**
```json
{
  "status": "error",
  "message": "Invalid file type. Only PDF, DOC, DOCX, JPG, and PNG files are allowed."
}
```

**404 - Application Not Found:**
```json
{
  "status": "error",
  "message": "Financing application not found or access denied"
}
```

---

### 10. Get Application Documents

**GET** `/api/v1/financing/requests/:applicationId/documents`

Retrieve all documents uploaded for a specific financing application.

**Authentication:** Required

**Path Parameters:**
- `applicationId` (UUID, required) - The financing application ID

**Example cURL:**
```bash
curl -X GET \
  'https://api.example.com/api/v1/financing/requests/123e4567.../documents' \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

**Response (200 OK):**
```json
{
  "status": "success",
  "message": "Documents retrieved successfully",
  "data": [
    {
      "id": "abc12345-...",
      "application_id": "123e4567-...",
      "document_requirement_id": "789e0123-...",
      "file_id": "def67890-...",
      "document_type_id": "456e7890-...",
      "status": "uploaded",
      "uploaded_at": "2025-10-09T12:45:00.000Z",
      "file": {
        "id": "def67890-...",
        "storage_uri": "application_documents/.../slip1.pdf",
        "original_name": "slip1.pdf",
        "mime_type": "application/pdf",
        "size_bytes": 245678,
        "uploaded_at": "2025-10-09T12:45:00.000Z"
      },
      "documentType": {
        "id": "456e7890-...",
        "name": "Income Proof"
      }
    },
    {
      "id": "xyz98765-...",
      "application_id": "123e4567-...",
      "document_requirement_id": null,
      "file_id": "ghi43210-...",
      "document_type_id": "jkl54321-...",
      "status": "uploaded",
      "uploaded_at": "2025-10-09T12:50:00.000Z",
      "file": {
        "id": "ghi43210-...",
        "storage_uri": "application_documents/.../slip2.pdf",
        "original_name": "slip2.pdf",
        "mime_type": "application/pdf",
        "size_bytes": 312456,
        "uploaded_at": "2025-10-09T12:50:00.000Z"
      },
      "documentType": {
        "id": "jkl54321-...",
        "name": "Bank Statement"
      }
    }
  ]
}
```

---

### 11. Remove Application Document

**DELETE** `/api/v1/financing/requests/:applicationId/documents/:documentId`

Remove/delete a document from a financing application. This soft-deletes the document record and removes the file from S3 storage.

**Authentication:** Required

**Path Parameters:**
- `applicationId` (UUID, required) - The financing application ID
- `documentId` (UUID, required) - The document ID to remove

**Example cURL:**
```bash
curl -X DELETE \
  'https://api.example.com/api/v1/financing/requests/123e4567.../documents/abc12345...' \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

**Response (200 OK):**
```json
{
  "status": "success",
  "message": "Document removed successfully",
  "data": null
}
```

**Error Responses:**

**404 - Application Not Found:**
```json
{
  "status": "error",
  "message": "Financing application not found or access denied"
}
```

**404 - Document Not Found:**
```json
{
  "status": "error",
  "message": "Document not found"
}
```

---

## Security & Validation

### Authentication
- **Required:** All endpoints except `/documents/requirements` require Bearer token
- **Format:** `Authorization: Bearer <jwt_token>`
- **User Context:** Token identifies the authenticated user

### Authorization
- Users can only access their own financing applications
- Users can only upload/remove documents for their own applications
- Admin users may have additional permissions (status updates)

### File Upload Security

**Allowed File Types:**
- PDF: `application/pdf`
- Word: `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- Images: `image/jpeg`, `image/jpg`, `image/png`

**File Size Limit:** 10MB per file

**Storage Security:**
- Files stored in AWS S3 with private ACL
- SHA256 hashing for file integrity
- Virus scan status tracking (unknown → scanning → clean/infected)
- Unique storage paths: `application_documents/{applicationId}/{documentTypeId}/{timestamp}_{filename}`

### Validation Rules

**UUID Validation:**
- All IDs must be valid UUIDs
- Invalid UUIDs return 400 Bad Request

**Status Transitions:**
- `draft` → `submitted` → `under_review` → `approved/rejected`
- Cannot skip status steps
- Cannot revert from submitted to draft

**Document Requirements:**
- Applications must have required documents before submission
- Document types must match financing type requirements

---

## Integration Guide

### Complete User Flow Example

Based on the UI screenshot provided, here's the complete integration flow:

#### Step 1: Create Financing Request
```javascript
// User clicks "Apply Financing" button
const response = await fetch('/api/v1/financing/requests', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    product_id: selectedProductId,
    inputs: {
      market: "AE",
      residency: "res",
      employment: "employed",
      purchase_price: 1000000,
      down_payment: 250000,
      tenor_years: 20
    },
    consent: {
      credit_pull: true
    }
  })
});

const { data } = await response.json();
const applicationId = data.id;
```

#### Step 2: Get Required Documents
```javascript
// Fetch required documents for the financing type
const docsResponse = await fetch(
  `/api/v1/financing/documents/requirements?financing_type_id=${financingTypeId}`,
  {
    headers: { 'Authorization': `Bearer ${token}` }
  }
);

const { data: requiredDocs } = await docsResponse.json();
// Display: "Income Proof", "Bank Statements", "Credit-pull consent", etc.
```

#### Step 3: Upload Multiple Documents
```javascript
// User uploads slip1, slip2, slip3 for Income Proof
const uploadDocument = async (file, documentTypeId) => {
  const formData = new FormData();
  formData.append('document', file);
  formData.append('document_type_id', documentTypeId);
  
  const response = await fetch(
    `/api/v1/financing/requests/${applicationId}/documents`,
    {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    }
  );
  
  return await response.json();
};

// Upload each file
await uploadDocument(slip1File, incomeProofTypeId);
await uploadDocument(slip2File, incomeProofTypeId);
await uploadDocument(slip3File, incomeProofTypeId);
```

#### Step 4: Display Uploaded Documents
```javascript
// Fetch and display all uploaded documents
const docsResponse = await fetch(
  `/api/v1/financing/requests/${applicationId}/documents`,
  {
    headers: { 'Authorization': `Bearer ${token}` }
  }
);

const { data: documents } = await docsResponse.json();

// Display with remove buttons:
// ✓ slip1.pdf [X]
// ✓ slip2.pdf [X]
// ✓ slip3.pdf [X]
```

#### Step 5: Remove a Document (if needed)
```javascript
// User clicks [X] on slip2
const removeDocument = async (documentId) => {
  await fetch(
    `/api/v1/financing/requests/${applicationId}/documents/${documentId}`,
    {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    }
  );
};

await removeDocument(slip2DocumentId);
```

#### Step 6: Submit Application
```javascript
// User clicks "Apply Financing" button after uploading all documents
const submitResponse = await fetch(
  `/api/v1/financing/requests/${applicationId}/submit`,
  {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  }
);

const { data } = await submitResponse.json();
// Application status changed to "submitted"
// Show success message: "Application submitted successfully"
```

### Frontend Component Example

```javascript
// React component example
const FinancingApplicationForm = () => {
  const [applicationId, setApplicationId] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (file, documentTypeId) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('document_type_id', documentTypeId);
      
      const response = await fetch(
        `/api/v1/financing/requests/${applicationId}/documents`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData
        }
      );
      
      const result = await response.json();
      if (result.status === 'success') {
        setDocuments([...documents, result.data]);
        toast.success('Document uploaded successfully');
      }
    } catch (error) {
      toast.error('Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveDocument = async (documentId) => {
    try {
      await fetch(
        `/api/v1/financing/requests/${applicationId}/documents/${documentId}`,
        {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      
      setDocuments(documents.filter(doc => doc.id !== documentId));
      toast.success('Document removed successfully');
    } catch (error) {
      toast.error('Failed to remove document');
    }
  };

  return (
    <div>
      <h2>Upload Documents</h2>
      <FileUploader onUpload={handleFileUpload} disabled={uploading} />
      
      <h3>Uploaded Documents</h3>
      {documents.map(doc => (
        <div key={doc.id}>
          <span>{doc.file.original_name}</span>
          <button onClick={() => handleRemoveDocument(doc.id)}>Remove</button>
        </div>
      ))}
    </div>
  );
};
```

---

## Testing Examples

### Using cURL

**1. Create Financing Request:**
```bash
curl -X POST https://api.oliva.com/api/v1/financing/requests \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "123e4567-e89b-12d3-a456-426614174000",
    "inputs": {
      "market": "AE",
      "residency": "res",
      "employment": "employed",
      "purchase_price": 1000000,
      "down_payment": 250000,
      "tenor_years": 20
    },
    "consent": {
      "credit_pull": true
    }
  }'
```

**2. Upload Document:**
```bash
curl -X POST https://api.oliva.com/api/v1/financing/requests/{applicationId}/documents \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "document=@/path/to/slip1.pdf" \
  -F "document_type_id=456e7890-e89b-12d3-a456-426614174001"
```

**3. Get All Documents:**
```bash
curl -X GET https://api.oliva.com/api/v1/financing/requests/{applicationId}/documents \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**4. Remove Document:**
```bash
curl -X DELETE https://api.oliva.com/api/v1/financing/requests/{applicationId}/documents/{documentId} \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**5. Submit Application:**
```bash
curl -X POST https://api.oliva.com/api/v1/financing/requests/{applicationId}/submit \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**6. Get User's Applications:**
```bash
curl -X GET "https://api.oliva.com/api/v1/financing/requests?status=draft&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Using Postman

1. **Set Environment Variables:**
   - `base_url`: `https://api.oliva.com/api/v1`
   - `token`: Your JWT token
   - `application_id`: Created application ID

2. **Create Collection:**
   - Import all endpoints from this documentation
   - Set Authorization to Bearer Token: `{{token}}`

3. **Test Flow:**
   - Run "Create Financing Request" → Save `application_id`
   - Run "Upload Document" 3 times for different files
   - Run "Get Documents" to verify uploads
   - Run "Remove Document" to test deletion
   - Run "Submit Application" to finalize

---

## Error Codes Reference

| Status Code | Meaning | Common Causes |
|-------------|---------|---------------|
| 200 | OK | Successful GET, PATCH, DELETE |
| 201 | Created | Successful POST (create) |
| 400 | Bad Request | Validation errors, invalid data |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Application/document doesn't exist |
| 413 | Payload Too Large | File exceeds 10MB limit |
| 415 | Unsupported Media Type | Invalid file type |
| 500 | Internal Server Error | Server-side error |

---

## Database Schema

### Tables Involved

```
users
  └── financing_applications (user_id)
       ├── application_documents (application_id)
       │    ├── files (file_id)
       │    ├── document_types (document_type_id)
       │    └── financing_document_requirements (document_requirement_id)
       ├── lender_products (lender_product_id)
       │    ├── lenders (lender_id)
       │    └── financing_types (financing_type_id)
       └── languages (language_code)
```

### Key Fields

**financing_applications:**
- `id`, `user_id`, `lender_product_id`
- `buyer_type`, `financing_type`, `status`
- `consent_credit_pull`, `consent_at`
- `submitted_at`, `decision_at`, `notes`

**application_documents:**
- `id`, `application_id`, `file_id`
- `document_type_id`, `document_requirement_id`
- `status`, `uploaded_at`, `verified_at`
- `rejection_reason`, `verified_by`

**files:**
- `id`, `storage_uri`, `original_name`
- `mime_type`, `size_bytes`, `sha256`
- `uploaded_by_user_id`, `virus_scan_status`

---

## Support & Contact

For questions or issues:
- **Backend Team:** backend@oliva.com
- **API Documentation:** https://api.oliva.com/api-docs
- **Issue Tracker:** GitHub repository

---

**Last Updated:** October 10, 2025  
**API Version:** v1  
**Document Version:** 1.0
