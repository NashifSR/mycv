# Generic Asset & Payment API Module

This directory contains the client-side data access layer, custom hooks, and dynamic UI generators for communicating with the external unified backend (`https://myunifiedserver.onrender.com`).

---

## Structure

- **`useAssets.js`**: Primary React hook for CRUD operations on polymorphic assets (`GET`, `POST`, `PATCH`, `DELETE`). Connects to `/api/assets/data`.
- **`usePayment.js`**: React hook for initializing SSLCommerz payment sessions via `/api/payment/init`.
- **`Hooks/useCreate.js`**: Convenience wrapper for creating assets.
- **`ui/UniversalDataCollectionTemplate.jsx`**: Form generator component that takes a JSON field schema array and dynamically builds validated data entry forms using `AssetForm.jsx`.
- **`ui/AssetManager.jsx`**: Dynamic list and management view providing search, table rendering (`AssetTableAlpha`, `AssetTablePrime`), and editing modals (`AssetEditModalAlpha`, `AssetEditModalPrime`).
- **`ui/AssetViewer.jsx` & `ui/component/SingleAssetManager.jsx`**: Components for displaying and managing single-record configurations (such as tenant/business profiles).
- **`asset.json`**: Reference mock data depicting the asset document structure and legacy data models.

For full architectural details and data models, refer to [ARCHITECTURE.md](../ARCHITECTURE.md).
