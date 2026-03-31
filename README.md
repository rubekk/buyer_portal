# Buyer Portal 

A modern, full-stack real estate property management and discovery application. Designed for seamless house hunting for buyers and robust property management for administrators.

## Features

- **For Buyers**:
  - Discover properties with a sleek, premium UI.
  - Filter by city, search query, bedrooms, and bathrooms.
  - Responsive search that updates as you type.
  - "Favourite" properties to keep track of your interests.
- **For Admins**:
  - Dedicated Admin Portal with secure login.
  - Full CRUD for properties: Add, Edit, and List.
  - Integrated **Image Uploads** for property photos.
  - User management: List all users and view their favourited properties.

## Tech Stack

### Frontend
- **React 18** with **Vite** for blazing-fast development.
- **TypeScript** for robust typing.
- **Shadcn/UI & Tailwind CSS** for a premium, custom design system.
- **TanStack Query (React Query)** for efficient state and data management.
- **Lucide React** for smooth, modern iconography.

### Backend
- **Node.js** with **Express**.
- **PostgreSQL** for relational data persistence.
- **Multer** for handling multipart image uploads.
- **JWT (JSON Web Tokens)** for secure, stateless authentication.
- **Zod** (Integrated validation) for reliable runtime input checks.

## Project Setup

### Prerequisites
- Node.js (v18+)
- pnpm (Recommended)
- PostgreSQL (Local or Remote)

### Initial Setup

1. **Clone & Install Dependencies**
   ```bash
   pnpm install
   cd backend && pnpm install
   cd ../frontend && pnpm install
   ```

2. **Database Setup**
   - Create a PostgreSQL database named `buyer_portal`.
   - Configure your `backend/.env` with your `DATABASE_URL`.
   - Run the migration script:
     ```bash
     cd backend
     pnpm run db:migrate
     ```
   - Seed the admin user:
     ```bash
     pnpm run db:seed:admin
     ```

3. **Configure Environment Variables**
   - **Frontend**: Create `frontend/.env` with `VITE_API_BASE_URL=http://localhost:4000`.
   - **Backend**: Update `backend/.env` with your JWT_SECRET and ALLOWED_ORIGINS.

4. **Running the Application**
   - **Start Backend**: `cd backend && pnpm run dev` (Runs on port 4000).
   - **Start Frontend**: `cd frontend && pnpm run dev` (Runs on port 8080).

## Project Structure

```text
buyer-portal/
├── backend/             # Node/Express API
│   ├── src/
│   │   ├── controllers/ # Request handlers
│   │   ├── models/      # Data interfaces
│   │   ├── routes/      # API entry points
│   │   ├── repositories/# Database interactions
│   │   └── services/    # Business logic
│   └── public/          # Static assets & uploads
├── frontend/            # React + Vite application
│   └── src/
│       ├── components/  # Atomic UI components
│       ├── context/     # Auth and State management
│       ├── pages/       # Route-level views
│       └── services/    # API abstraction layer
└── .gitignore           # Unified project exclusions
```

## Admin Access
Admin credentials depend on your backend `.env` configuration. If you used the default project setup, they are:
- **Email**: [EMAIL_ADDRESS] (set by `env.ADMIN_EMAIL`)
- **Password**: [PASSWORD] (set by `env.ADMIN_PASSWORD`)
- **URL**: `/admin/login`

---
