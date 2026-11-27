# LearnDesk LMS / SaaS — Architecture & Codebase Status

**Document Version:** 1.0.0  
**Last Updated:** November 2026  
**Audience:** Developers, AI Coding Agents, System Architects  
**Related Documents:** [PRODUCT_VISION.md](PRODUCT_VISION.md), [Auth/README.MD](Auth/README.MD)

---

## 1. Executive Summary & Project Context

The project in this repository (`universalclient`, located at `f:\1. Website Works\2. learnDesk\invoiceSoftware`) is in the transition phase of becoming **LearnDesk LMS**: a multi-tenant Software-as-a-Service (SaaS) platform for training centres, course delivery, reusable question-bank management, and online assessments with AI-assisted grading.

### Key Finding from Initial Codebase Audit
The codebase originated from or was bootstrapped upon an **ISP Billing & Infrastructure Management platform** (historically named NetFlowOS / ISP Admin). 
- The **public-facing shell** (Landing Page at `/`, Navigation Bar, Login/Registration screens) has been styled and labeled for **LearnDesk / Universal LMS**.
- The **internal architecture, dashboard routes (`/dashboard/*`), data structures (`asset.json`), and backend endpoints (`myunifiedserver.onrender.com`)** are currently configured for ISP operations (PPPoE, MikroTik, OLT/ONUs, Hotspot vouchers, bandwidth allocation, broadband packages, subscriber billing).

This document provides a complete map of the current architecture, how existing systems connect, what is implemented vs. missing, known architectural and security issues, and guidelines for future development sessions.

---

## 2. Tech Stack & Dependencies

| Category | Technology | Details |
|---|---|---|
| **Framework** | Next.js 16.3.0 | App Router architecture, Server & Client components |
| **Language & Runtime** | React 19.2.8 | JavaScript (ES modules, JSX) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/postcss`) | Brand colors configured via CSS variables (`brand-primary`, `brand-dark`, `brand-accent`, etc.) |
| **Icons** | Lucide React v1.30.0 | Iconography across UI |
| **Form Handling** | React Hook Form v7.85.0 + Zod v4.4.3 | Form state & validation |
| **Authentication** | Firebase SDK v12.19.0 | Client-side Email/Password & Google OAuth |
| **HTTP Client** | Axios v1.19.0 | REST communication with external backend |
| **Backend API** | Remote Node/Express API on Render | `https://myunifiedserver.onrender.com` |
| **Payment Gateway** | SSLCommerz | Hosted redirection integration via backend |

---

## 3. System Architecture & Routing Map

### 3.1 Route Hierarchy

```text
app/
├── layout.js                               # Root Layout: wraps AuthProvider + LayoutWrapper
├── globals.css                             # Global styles and Tailwind v4 themes
├── page.js                                 # Public Landing Page (LearnDesk LMS messaging)
│
├── (WebsitePages)/
│   └── items/page.jsx                      # Public/Semi-public Course & Package Catalog
│
├── login/
│   ├── page.jsx                            # Sign In Page (Email/Password + Google OAuth)
│   ├── forgot-password/page.jsx            # Password Reset Flow
│   └── registerPage/page.jsx               # Registration Page
│
└── dashboard/
    ├── layout.js                           # Dashboard Layout: AuthGuard + Sidebar + Main view
    ├── page.jsx                            # Dashboard Overview (Stats, Live Metrics, Quick Checkout)
    ├── error.jsx                           # Dashboard-wide Error Boundary
    │
    ├── (userProfile)/
    │   └── profile/page.jsx                # SaaS Workspace & Tenant Profile configuration
    │
    ├── (main)/                             # Legacy ISP Operational Modules:
    │   ├── accounts/                       # billing, collection, expenses, history, profit-loss
    │   ├── clients/                        # manageclients, signup-requests, left
    │   ├── communications/                 # sms, whatsapp
    │   ├── config/                         # billing-status, client-types, locations, packages, preferences, zones
    │   ├── hotspot/                        # hotspot dashboard, users, vouchers
    │   ├── network/                        # bandwidth, map, olt, onus, server-distribution
    │   ├── operations/                     # employees, itsm, purchase
    │   ├── saasportal/                     # feedback, invoices, profile, requests, subscriptionhistory, subscriptionplans
    │   └── settings/                       # app-users, audit-logs, payment-gateways
    │
    └── (research&development)/             # Testing & Sandbox Modules:
        ├── (dataentry)/createpackage/      # Package creator test form
        ├── (developer)/assetviewer/        # Generic raw Asset viewer
        ├── (finance)/                      # checkoutpage, payments, paymentSuccessPage, etc.
        └── (manageAsset)/                  # managesubscription
```

---

## 4. Authentication & Identity Flow

The authentication architecture is isolated inside the self-contained `Auth/` module:

```text
Auth/
├── lib/firebase.js          # Initializes Firebase App & GoogleAuthProvider
├── services/authService.js  # Wraps signInWithEmailAndPassword, createUserWithEmailAndPassword, etc.
├── context/AuthContext.jsx  # Watches onAuthStateChanged, exposes user, login, logout, getIdToken
├── context/AuthGuard.jsx    # Protects dashboard routes; redirects unauthenticated users to /login
├── hooks/useAuth.js         # React hook convenience consumer for AuthContext
└── components/forms/        # LoginForm.jsx, RegistrationForm.jsx, ForgotPasswordForm.jsx
```

### Authentication Execution Flow:
1. **App Mount**: `app/layout.js` mounts `<AuthProvider>`, setting up Firebase `onAuthStateChanged`.
2. **Accessing Protected Routes**: All routes under `/dashboard/*` pass through `<AuthGuard>`. If `!user` and `!loading`, router redirects to `/login`.
3. **Session Information**: Components consume `const { user, logout } = useAuth()`.
4. **Current Limitation**: Firebase is used strictly for authentication identity (`uid`, `email`). It does **not** yet store tenant IDs, institutional roles (Student, Teacher, Admin), or permission claims.

---

## 5. Data Architecture & External Backend

### 5.1 Remote Unified Backend
There is no local database in this repo. Data persistence relies on a generic "Asset Store" hosted at:
- **Base URL:** `https://myunifiedserver.onrender.com/api/assets/data`
- **Payment API:** `https://myunifiedserver.onrender.com/api/payment`

### 5.2 The "Asset" Document Model
The external backend stores polymorphic documents adhering to the following structure:

```json
{
  "_id": "67...abc",
  "ownerEmail": "user@example.com",
  "ownerId": "firebase_uid",
  "type": "package | client | employees | billing | isp_business_profile | user_profile",
  "businessType": "isp | school | tvet",
  "access": [
    {
      "email": "user@example.com",
      "role": "owner"
    }
  ],
  "data": {
    /* Arbitrary JSON fields determined by form schema */
  },
  "createdAt": "2026-10-06T15:27:00Z",
  "updatedAt": "2026-10-06T15:27:00Z"
}
```

### 5.3 Dynamic UI & Data Generation Engine (`API/ui`)
The application uses a schema-driven UI pattern to render forms, tables, and modals:
- `API/useAssets.js`: Primary data hook. Executes GET (scoped by `email`), POST (FormData), PATCH, and DELETE.
- `UniversalDataCollectionTemplate.jsx`: Accepts a field configuration array (e.g. `[{ name: "title", label: "Title", type: "text" }]`) and auto-generates forms with file upload and metadata injection.
- `AssetManager.jsx`: Standardized table and JSON viewer modal for asset collections.
- `SingleAssetManager.jsx` & `ProfileViewerCard.jsx`: Dedicated single-record viewers.

---

## 6. Implementation Status Matrix

### 6.1 What Has Been Implemented (Working)
- [x] **Firebase Authentication**: Email/Password and Google OAuth sign-in and registration.
- [x] **Route Protection**: `AuthGuard` ensuring unauthenticated users cannot access `/dashboard`.
- [x] **Application Layout**: Responsive global Navbar (with Cart Drawer and User dropdown), Footer, and Dashboard Sidebar.
- [x] **Landing Page**: Modern LearnDesk marketing page (`app/page.js`) detailing LMS capabilities.
- [x] **Dynamic CRUD Engine**: Generic Asset Manager and Universal Form Template for dynamic collections.
- [x] **Shopping Cart & Checkout**: LocalStorage cart, SSLCommerz payment initiation, payment callbacks, and transaction logs.
- [x] **User / Workspace Profile UI**: Multi-tenant workspace profile configuration page (`/dashboard/profile`).

### 6.2 What Is Partially Implemented
- [~] **Tenant Configuration**: Organization profile exists, but does not isolate student/teacher records or enforce tenancy boundaries.
- [~] **Items / Package Catalog**: `/items` displays packages from the backend, but requires a logged-in user and displays broadband/ISP packages rather than LMS courses/subscriptions.
- [~] **Dashboard Overview**: Displays asset counts and metrics, but reads ISP data types (`client`, `employee`, `billing`) instead of educational entities.

### 6.3 What Is Missing (Relative to PRODUCT_VISION.md)
- [ ] **LMS Course System**: Course creation, curriculum structure (modules, chapters, lessons, materials), student enrollment.
- [ ] **Question Bank System**: Question repository with support for MCQ, multiple-answer, matching, written/descriptive, true/false, fill-in-the-blank, difficulty ratings, tags, and ownership permissions.
- [ ] **Assessment & Exam Engine**: Exam builder (question selection, timers, attempt limits, randomization), online exam delivery interface for students, automated MCQ scoring, and manual grading interface for written answers.
- [ ] **User Role System**: Proper RBAC for **Guest**, **Student**, **Teacher**, and **Centre Admin**.
- [ ] **Institutional Multi-Tenancy**: Data isolation between training centres, allowing users to hold different roles across different institutions.
- [ ] **Subscription & Entitlement Enforcement**: Server-side validation of subscription limits (e.g., number of students, active exams, question bank access).

---

## 7. Architectural & Security Findings (Resolved in Phase 1)

1. **Insecure Data Scoping (Resolved)**:
   - Updated `API/config.js` and `API/useAssets.js` to attach `Authorization: Bearer <idToken>` using Firebase JWT verification. All REST requests (`GET`, `POST`, `PATCH`, `DELETE`) now cryptographically prove the sender's identity to prevent client-side email spoofing.
   - User transactions in `payments/page.jsx` and `purchasesPage/page.jsx` are strictly scoped to the authenticated user's email and bearer token.
2. **Hardcoded API Endpoints (Resolved)**:
   - Centralized all endpoints into `API/config.js` (`ASSETS_API_URL`, `PAYMENT_INIT_URL`, `PAYMENT_STATUS_URL`, `MY_PURCHASES_URL`) resolving dynamically from `process.env.NEXT_PUBLIC_API_BASE_URL` or `process.env.NEXT_PUBLIC_API_URL` with safe fallback to `https://myunifiedserver.onrender.com`.
3. **Broken Hook / Type Mismatch (Resolved)**:
   - Enhanced `createAsset` and `updateAsset` in `API/useAssets.js` to accept both `FormData` and plain JavaScript objects, normalizing JSON strings and metadata automatically. `API/Hooks/useCreate.js` now functions properly without throwing runtime exceptions.
4. **Guest Catalog Access (Resolved)**:
   - Updated `useAssets.js` so unauthenticated visitors can query public collections without crashing or prematurely aborting requests.
5. **Credential Sanitization (Resolved)**:
   - Stripped plain-text passwords from `data/users.json`.
6. **Legacy Route Clutter (Pending Phase 2 Migration)**:
   - More than 30 dashboard routes belong to an ISP billing/network architecture (OLT, ONUs, Hotspot vouchers, MikroTik import) that must be progressively replaced or refactored into LMS training centre management modules.

---

## 8. Guidelines for Future Coding Sessions

1. **Do not rewrite existing code prematurely**: Discuss any changes to underlying architecture or libraries before making modifications.
2. **Preserve working authentication and payment flows**: The Firebase auth and SSLCommerz payment flows are functional; build on top of them rather than replacing them.
3. **Migrate domain entities incrementally**: When implementing courses, exams, or question banks, follow the existing `UniversalDataCollectionTemplate` and `useAssets` patterns or discuss creating dedicated API routes.
4. **Fix security and authorization at the API level**: Ensure all backend communication includes Firebase JWT verification before handling multi-tenant production data.
5. **Consult `PRODUCT_VISION.md`**: Always refer to `PRODUCT_VISION.md` for functional requirements, user categories, and product philosophy.
