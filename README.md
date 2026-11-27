# LearnDesk LMS & SaaS Platform

> Multi-Tenant Software-as-a-Service (SaaS) platform for Training Centre Management, Course Delivery, Question-Bank Management, and Online Assessment with Automated Evaluation.

---

## 📌 Project Overview

This repository hosts the frontend application for **LearnDesk LMS**, built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, and **Firebase Authentication**.

The platform is designed to unite:
- **Students**: Learning, practicing question banks, taking online exams, and tracking progress.
- **Teachers**: Managing classes, building reusable question banks, deploying exams, and grading assessments.
- **Training Centres (Admins)**: Institutional operations, managing staff/teachers, student batches, private question banks, and subscriptions.
- **Independent Guests**: Exploring public courses, trying sample questions, and selecting subscription plans.

---

## 📚 Essential Documentation

Before contributing or modifying code, please read these documents:

1. **[PRODUCT_VISION.md](PRODUCT_VISION.md)**: The foundational product specification and requirements. Outlines the user categories, question bank formats, exam systems, multi-tenancy, and monetisation model.
2. **[ARCHITECTURE.md](ARCHITECTURE.md)**: In-depth technical architecture report, existing vs. missing feature matrix, security audit findings, and system connection map.
3. **[Auth/README.MD](Auth/README.MD)**: Portable Firebase authentication architecture guide and usage patterns.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) (App Router)
- **UI Library**: React 19
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Icons**: Lucide React
- **Forms & Validation**: React Hook Form, Zod, `@hookform/resolvers`
- **Authentication**: Firebase Authentication v12 (Email/Password & Google OAuth)
- **HTTP Client**: Axios
- **External Backend**: Node/Express unified asset and payment API on Render (`myunifiedserver.onrender.com`)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18.18.0 or higher recommended)
- npm, yarn, or pnpm

### 2. Environment Variables
Create a `.env.local` file in the project root with the following configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

NEXT_PUBLIC_API_URL=https://myunifiedserver.onrender.com
```

### 3. Installation & Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧭 Project Structure

```text
├── API/                        # Generic Asset API hooks, templates & UI components
│   ├── Hooks/                  # useCreate and auxiliary hooks
│   ├── ui/                     # AssetManager, AssetForm, UniversalDataCollectionTemplate
│   ├── useAssets.js            # Primary REST hook communicating with backend
│   └── usePayment.js           # SSLCommerz checkout initiation hook
├── app/                        # Next.js App Router
│   ├── (WebsitePages)/items/   # Package/Course catalog
│   ├── dashboard/              # Protected dashboard & portal modules
│   │   ├── components/         # Dashboard Sidebar & layout components
│   │   ├── (main)/             # Legacy operational modules & configuration
│   │   └── (research&development)/ # Testing, sandbox & finance pages
│   ├── login/                  # Authentication pages (login, registration, password reset)
│   ├── layout.js               # Root layout with AuthProvider & LayoutWrapper
│   └── page.js                 # Public LMS landing page
├── Auth/                       # Isolated, portable Firebase authentication package
│   ├── components/             # Reusable auth forms (Login, Register, Forgot Password)
│   ├── context/                # AuthContext and AuthGuard
│   ├── hooks/useAuth.js        # Auth state consumer hook
│   └── lib/firebase.js         # Firebase client initialization
├── data/                       # Local mock fixtures
├── public/                     # Static media and assets
├── ARCHITECTURE.md             # Technical architecture & audit report
└── PRODUCT_VISION.md           # Product definition & requirements
```

---

## ⚠️ Important Developer Notice

- **Current Transition State**: The application's landing page, navigation, and authentication views reflect the **LearnDesk LMS** vision. However, the internal dashboard and data store (`/dashboard/*`, `asset.json`) currently retain legacy modules from an ISP Billing software prototype.
- **Do not rewrite existing code or introduce new frameworks** without discussing requirements with the team first.
- Always enforce multi-tenancy and subscription entitlement checks on the backend, not solely in the frontend UI.
