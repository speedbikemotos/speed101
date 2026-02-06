# Speed Bike Motos - Application Analysis

## Executive Summary

**Speed Bike Motos** is a comprehensive sales and payment management system designed for a motorcycle dealership. The application tracks vehicle sales with detailed invoice management, payment schedules spanning from July 2025 to January 2028, client information, vehicle registration details, and an activity notification system.

**Technology Stack:**
- **Frontend:** React 18 + TypeScript, Vite, Wouter (routing), TanStack React Query, Shadcn/ui components, Tailwind CSS
- **Backend:** Node.js + Express, TypeScript (ESM), Passport.js (authentication)
- **Database:** SQLite (better-sqlite3) with Drizzle ORM
- **Build System:** Vite (dev), esbuild (production)

---

## Application Architecture

### Project Structure

```
SBM-main/
├── client/              # React frontend application
│   ├── src/
│   │   ├── components/  # React components (UI, business logic)
│   │   ├── hooks/       # Custom React hooks
│   │   ├── lib/         # Utilities and configurations
│   │   ├── pages/       # Page components
│   │   └── index.css    # Global styles
│   └── public/          # Static assets
├── server/              # Express backend
│   ├── index.ts         # Server entry point
│   ├── routes.ts        # API route handlers
│   ├── auth.ts          # Authentication setup
│   ├── db.ts            # Database connection
│   ├── storage.ts       # Data access layer
│   ├── csv-import.ts    # CSV import utilities
│   ├── static.ts        # Static file serving
│   └── vite.ts          # Vite dev server integration
├── shared/              # Shared TypeScript code
│   ├── schema.ts        # Database schema & Zod schemas
│   └── routes.ts        # API route definitions
├── script/              # Build and utility scripts
├── data.sqlite          # SQLite database file
└── Configuration files (package.json, tsconfig.json, etc.)
```

---

## Core Features

### 1. **Sales Management**
- **Invoice Tracking:** Each sale has a unique invoice number (format: `YY/NNNNNN`, e.g., `25/000001`)
- **Client Information:** Tracks client name, type (B2B/B2C), and contact details
- **Vehicle Details:** Stores chassis number and registration number
- **Gray Card Status:** Tracks vehicle registration status with color-coded states:
  - `A Déposer` (Red) - To be deposited
  - `Récupérée` (Green) - Retrieved
  - `Impôt` (Orange) - Tax
  - `En cours` (Purple) - In progress

### 2. **Payment Schedule System**
- **Monthly Payment Tracking:** Supports payment schedules from July 2025 to January 2028 (31 months)
- **Payment Data Structure:** Each month stores:
  - `amount`: Payment amount
  - `isPaid`: Boolean payment status
- **Payment Months:** Predefined list of 31 months in French format (e.g., `juillet_2025`, `aout_2025`, etc.)
- **Financial Fields:**
  - `totalToPay`: Total amount due
  - `advance`: Advance payment received

### 3. **User Authentication**
- **Authentication Method:** Username-only login (no password required for development)
- **Default Users:**
  - `Karim` (Role: manager)
  - `Yassin` (Role: staff)
- **Session Management:** Express sessions with memory store
- **Protected Routes:** All API endpoints require authentication

### 4. **Notifications System**
- **Activity Tracking:** Logs all CRUD operations (CREATE, UPDATE, DELETE)
- **CSV Import Notifications:** Tracks bulk import activities
- **Notification Details:** Includes user ID, action type, target (invoice number), and details
- **Display:** Shows last 20 notifications in reverse chronological order

### 5. **CSV Import Functionality**
- **Import Methods:**
  - Web UI: Upload CSV files directly from dashboard
  - Command Line: `npm run import:csv` script
- **Duplicate Detection:** Automatically skips records with existing invoice numbers
- **Import Results:** Returns summary (added, skipped counts)

---

## Database Schema

### Tables

#### `users`
- `id` (integer, primary key, auto-increment)
- `username` (text, unique, not null)
- `role` (text, not null) - 'manager' or 'staff'

#### `sales`
- `id` (integer, primary key, auto-increment)
- `invoice_number` (text, not null)
- `date` (text, not null) - Format: DD/MM/YYYY
- `designation` (text, not null) - Product description
- `client_type` (text, not null) - 'B2B' or 'B2C'
- `client_name` (text, not null)
- `chassis_number` (text, nullable)
- `registration_number` (text, nullable)
- `gray_card_status` (text, default: 'En cours')
- `total_to_pay` (integer, default: 0)
- `advance` (integer, default: 0)
- `payments` (text, JSON mode) - Payment schedule data
- `created_at` (integer, timestamp_ms)

#### `notifications`
- `id` (integer, primary key, auto-increment)
- `user_id` (integer, foreign key to users.id)
- `action` (text, not null) - 'CREATE', 'UPDATE', 'DELETE', 'IMPORT CSV'
- `target` (text, not null) - e.g., "Facture 25/000001"
- `details` (text, nullable)
- `timestamp` (integer, timestamp_ms)

---

## API Endpoints

### Authentication
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/user` - Get current authenticated user

### Sales
- `GET /api/sales` - List all sales (ordered by invoice number)
- `GET /api/sales/:id` - Get single sale by ID
- `POST /api/sales` - Create new sale
- `PUT /api/sales/:id` - Update existing sale
- `DELETE /api/sales/:id` - Delete sale
- `POST /api/sales/bulk` - Bulk create sales
- `POST /api/sales/import-csv` - Import CSV data

### Notifications
- `GET /api/notifications` - Get recent notifications (last 20)

**All endpoints require authentication except login.**

---

## Frontend Components

### Pages
- **LoginPage:** Username-based login form
- **Dashboard:** Main application interface with header, sales table, and footer
- **NotFound:** 404 error page

### Key Components
- **SalesTable:** Main data table displaying all sales with:
  - Sortable columns
  - Inline editing capabilities
  - Payment schedule display
  - Status badges
  - Action buttons (edit, delete)
- **CreateSaleDialog:** Modal form for creating new sales
- **ImportCSVDialog:** CSV file upload interface
- **NotificationsPanel:** Dropdown panel showing recent activity
- **PaymentCell:** Component for displaying and editing payment schedules
- **StatusBadge:** Color-coded status indicators

### UI Library
- Uses **Shadcn/ui** component library (built on Radix UI)
- Comprehensive set of accessible components (dialogs, tables, forms, etc.)
- Tailwind CSS for styling with custom theme variables

---

## Data Flow

### Request Flow
1. User interacts with React frontend
2. React Query hooks make API requests
3. Express server receives request
4. Authentication middleware validates session
5. Route handler processes request
6. Storage layer queries/updates database
7. Response sent back to frontend
8. React Query updates UI state

### State Management
- **Server State:** TanStack React Query (caching, refetching, mutations)
- **Client State:** React hooks (useState, useContext)
- **Form State:** React Hook Form with Zod validation

---

## Build & Development

### Development Mode
```bash
npm run dev
```
- Starts Express server on port 5000 (or PORT from .env)
- Sets up Vite dev server with HMR
- Automatically seeds database with default users and sample sales

### Production Build
```bash
npm run build
npm start
```
- Builds client with Vite (outputs to `dist/public`)
- Bundles server with esbuild (outputs to `dist/index.cjs`)
- Serves static files from Express in production

### Database Migrations
```bash
npm run db:push
```
- Uses Drizzle Kit to push schema changes to database
- Creates/updates tables based on `shared/schema.ts`

---

## Configuration

### Environment Variables (.env)
- `SESSION_SECRET` - Session encryption key
- `PORT` - Server port (default: 5000)
- `SQLITE_DB_PATH` - Optional custom SQLite database path

### TypeScript Configuration
- **Module System:** ESNext (ES modules)
- **Strict Mode:** Enabled
- **Path Aliases:**
  - `@/` → `client/src/`
  - `@shared/` → `shared/`

### Vite Configuration
- React plugin enabled
- Path aliases configured
- Replit-specific plugins for development
- Custom root directory (`client/`)

---

## Security Considerations

### Current Implementation
- ✅ Session-based authentication
- ✅ Protected API routes
- ✅ Input validation with Zod schemas
- ✅ SQL injection protection (via Drizzle ORM)

### Development Mode Notes
- ⚠️ Username-only login (no password)
- ⚠️ Session secret defaults to "speed-bike-secret" (should be changed in production)
- ⚠️ HTTP cookies (not HTTPS-only)

---

## Data Seeding

On first run, the application automatically seeds:
1. **Users:**
   - Karim (manager)
   - Yassin (staff)

2. **Sample Sales:**
   - Invoice 25/000001: PISTA VCX NOIRE NOIRE (B2C client)
   - Invoice 25/000002: GHOST V7 124CC BLEUE JAUNE (B2C client)
   - Includes sample payment schedules

---

## Key Design Decisions

1. **SQLite over PostgreSQL:** Simplified deployment, no external database required
2. **JSON Storage for Payments:** Flexible payment schedule structure stored as JSON
3. **French Language:** UI and data use French terminology (months, statuses)
4. **Username-Only Auth:** Simplified for development, should be enhanced for production
5. **Single Port Architecture:** Both API and frontend served from same port (5000)
6. **Shared Schema:** Type-safe shared types between frontend and backend

---

## Dependencies Summary

### Core Runtime
- `express` - Web server framework
- `better-sqlite3` - SQLite database driver
- `drizzle-orm` - Type-safe ORM
- `passport` + `passport-local` - Authentication
- `express-session` - Session management
- `zod` - Schema validation

### Frontend
- `react` + `react-dom` - UI framework
- `wouter` - Lightweight routing
- `@tanstack/react-query` - Server state management
- `react-hook-form` - Form handling
- `lucide-react` - Icon library
- `tailwindcss` - CSS framework

### Development Tools
- `vite` - Build tool and dev server
- `tsx` - TypeScript execution
- `typescript` - Type checking
- `drizzle-kit` - Database migrations

---

## File Count Summary

- **Client Components:** ~50+ UI components (Shadcn/ui library)
- **Business Components:** 6 main components (SalesTable, CreateSaleDialog, etc.)
- **Server Files:** 7 core files (routes, auth, storage, etc.)
- **Shared Files:** 2 files (schema, routes)
- **Configuration:** Multiple config files (package.json, tsconfig, vite, drizzle, etc.)

---

## Application Status

✅ **Fully Functional:** All core features implemented and working
✅ **Type-Safe:** Full TypeScript coverage with shared types
✅ **Modern Stack:** Uses current best practices and libraries
✅ **Well-Structured:** Clean separation of concerns
✅ **Documented:** Multiple markdown files with setup and deployment guides

---

## Potential Enhancements (Not Implemented)

- Password-based authentication
- Role-based access control (manager vs staff permissions)
- Export functionality (CSV, PDF)
- Advanced filtering and search
- Payment reminders/notifications
- Reporting and analytics
- Multi-language support
- Audit logging
- Backup/restore functionality

---

*Analysis completed without making any code changes.*
