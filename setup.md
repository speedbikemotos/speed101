# Sales & Payment Management System - Setup Guide

## Prerequisites
- Node.js 18+
- PostgreSQL database

## Installation
1. Clone the project files to your server.
2. Install dependencies:
   ```bash
   npm install
   ```

## Database Setup
1. Create a new PostgreSQL database.
2. Set the `DATABASE_URL` environment variable:
   ```bash
   export DATABASE_URL=postgres://username:password@localhost:5432/database_name
   ```
3. Push the schema to the database:
   ```bash
   npm run db:push --force
   ```

## Environment Variables
- `DATABASE_URL`: Connection string for PostgreSQL.
- `SESSION_SECRET`: A secure random string for session encryption.
- `NODE_ENV`: Set to `production` for deployment.

## Running the App
1. Build the project:
   ```bash
   npm run build
   ```
2. Start the production server:
   ```bash
   npm run start
   ```

## Key Files
- `shared/schema.ts`: Database schema definition.
- `server/routes.ts`: API endpoints.
- `client/src/`: Frontend React application.
