# Sales Tracker - Setup Guide

## Prerequisites

1. **Node.js** (v20 or higher recommended)
2. **npm** (comes with Node.js)

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup (SQLite by default)

- No database installation required for local development. The app now uses **SQLite** (file-based).
- A `data.sqlite` file will be created in the project root automatically.

#### Optional: Use a custom path
- Set `SQLITE_DB_PATH` in `.env` to point to a different file (or shared location).

#### Optional: Use PostgreSQL instead
- If you prefer Postgres, set `DATABASE_URL` and swap `server/db.ts`/`drizzle.config.ts` back to the Postgres versions.

### 3. Environment Variables

Create a `.env` file in the root directory (already generated with defaults):

```
SESSION_SECRET=your-session-secret-key-change-in-production
PORT=5000
# Optional: custom SQLite path
# SQLITE_DB_PATH=./data.sqlite
```

### 4. Initialize Database Schema

Run the database migrations to create tables:

```bash
npm run db:push
```

This will create all necessary tables (users, sales, notifications) based on the schema.

### 5. Run the Application

#### Development Mode

```bash
npm run dev
```

The application will:
- Start the Express server on port 5000 (or PORT from .env)
- Start Vite dev server for the React frontend
- Automatically seed initial users (Karim, Yassin) and sample sales data

#### Production Mode

```bash
npm run build
npm start
```

## Default Users

The application automatically creates two users on first run:

- **Username:** `Karim` (Role: manager)
- **Username:** `Yassin` (Role: staff)

**Note:** The authentication system uses username-only login (no password required for development).

## Access the Application

Once running, open your browser and navigate to:

```
http://localhost:5000
```

## Troubleshooting

### Database Connection Issues

- Ensure the SQLite file path (if customized) is valid and writable

### Port Already in Use

- Change the PORT in `.env` to a different port (e.g., 5001)
- Or stop the process using port 5000

### Windows Compatibility

The npm scripts now use `cross-env` for Windows compatibility. If you encounter issues:

- Make sure `cross-env` is installed: `npm install --save-dev cross-env`
- Use PowerShell or Command Prompt (not Git Bash for npm scripts)

## Project Structure

```
Sales-Tracker/
├── client/          # React frontend (Vite)
├── server/          # Express backend
├── shared/          # Shared TypeScript types and schemas
├── script/          # Build scripts
└── .env             # Environment variables (create this)
```

## Features

- Sales tracking with invoice management
- Payment schedule tracking
- User authentication
- Notifications system
- Dashboard with sales overview
