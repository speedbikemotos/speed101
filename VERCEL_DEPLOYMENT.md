# Vercel Deployment Guide

This guide explains how to deploy the Speed Bike Motos Sales Management application to Vercel.

## ⚠️ Important Considerations

**SQLite Limitations on Vercel:**
- Vercel's serverless functions are stateless and have an ephemeral filesystem
- SQLite files are not persistent on Vercel's serverless platform
- Each function invocation gets a fresh filesystem that is wiped after execution

## Deployment Options

### Option 1: Use Vercel with External Database (Recommended)

Since SQLite doesn't work well on Vercel, you'll need to migrate to a cloud database:

#### 1.1 Migrate to PostgreSQL (Recommended)

1. **Set up a PostgreSQL database:**
   - Use [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres) (easiest)
   - Or use [Supabase](https://supabase.com), [Neon](https://neon.tech), or [Railway](https://railway.app)

2. **Update database configuration:**
   ```bash
   # Install PostgreSQL dependencies
   npm install pg @vercel/postgres
   npm install -D @types/pg
   ```

3. **Update `server/db.ts`:**
   ```typescript
   import { drizzle } from "drizzle-orm/postgres-js";
   import postgres from "postgres";
   
   const connectionString = process.env.DATABASE_URL!;
   const client = postgres(connectionString);
   export const db = drizzle(client);
   ```

4. **Update `drizzle.config.ts`:**
   ```typescript
   import { defineConfig } from "drizzle-kit";
   
   export default defineConfig({
     schema: "./shared/schema.ts",
     out: "./drizzle",
     dialect: "postgresql",
     dbCredentials: {
       url: process.env.DATABASE_URL!,
     },
   });
   ```

5. **Update schema for PostgreSQL:**
   - Change `sqliteTable` to `pgTable` in `shared/schema.ts`
   - Update column types (e.g., `integer` → `serial` for auto-increment)
   - Update `text` with JSON mode to `jsonb` type

#### 1.2 Environment Variables

Add these to your Vercel project settings:

```
DATABASE_URL=postgresql://user:password@host:port/database
SESSION_SECRET=your-secret-key-here
NODE_ENV=production
```

### Option 2: Use Vercel with Turso (SQLite-compatible)

[Turso](https://turso.tech) provides a distributed SQLite database that works well with serverless:

1. **Sign up for Turso** and create a database
2. **Install Turso client:**
   ```bash
   npm install @libsql/client
   ```

3. **Update `server/db.ts`:**
   ```typescript
   import { drizzle } from "drizzle-orm/libsql";
   import { createClient } from "@libsql/client";
   
   const client = createClient({
     url: process.env.TURSO_DATABASE_URL!,
     authToken: process.env.TURSO_AUTH_TOKEN!,
   });
   
   export const db = drizzle(client);
   ```

4. **Environment variables:**
   ```
   TURSO_DATABASE_URL=libsql://your-db.turso.io
   TURSO_AUTH_TOKEN=your-auth-token
   SESSION_SECRET=your-secret-key
   ```

### Option 3: Hybrid Approach (Vercel Frontend + Separate Backend)

Deploy the frontend to Vercel and the backend to a platform that supports SQLite:

- **Frontend (Vercel):** React app
- **Backend (Railway/Render/Fly.io):** Express API with SQLite

Update API calls to point to your backend URL.

## Step-by-Step Vercel Deployment

### Prerequisites

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

### Deployment Steps

1. **Create `vercel.json` configuration:**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "package.json",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/api/(.*)",
         "dest": "/server/index.ts"
       },
       {
         "src": "/(.*)",
         "dest": "/client/index.html"
       }
     ],
     "env": {
       "NODE_ENV": "production"
     }
   }
   ```

2. **Update `package.json` build script:**
   ```json
   {
     "scripts": {
       "build": "tsx script/build.ts",
       "vercel-build": "npm run build"
     }
   }
   ```

3. **Create `.vercelignore`:**
   ```
   node_modules
   .git
   .env.local
   data.sqlite
   attached_assets
   ```

4. **Deploy:**
   ```bash
   vercel
   ```

   Or connect your GitHub repository to Vercel for automatic deployments.

### Environment Variables Setup

In Vercel Dashboard → Your Project → Settings → Environment Variables:

1. `DATABASE_URL` - Your database connection string
2. `SESSION_SECRET` - A secure random string for sessions
3. `NODE_ENV=production`

### Database Migration

After deploying, run migrations:

```bash
# Set DATABASE_URL in Vercel environment variables first
vercel env pull .env.local
npm run db:push
```

Or use Vercel's database migration feature if using Vercel Postgres.

## Alternative: Deploy to Railway (SQLite-friendly)

Railway supports SQLite and is easier for this stack:

1. **Sign up at [railway.app](https://railway.app)**
2. **Create a new project** from GitHub
3. **Add environment variables:**
   - `SESSION_SECRET`
   - `PORT=5000`
4. **Deploy** - Railway auto-detects Node.js apps

Railway provides persistent storage, so SQLite works perfectly.

## Recommended Architecture

For production, I recommend:

```
Frontend (Vercel) → API (Railway/Render) → Database (PostgreSQL/Turso)
```

This gives you:
- ✅ Fast global CDN for frontend (Vercel)
- ✅ Persistent database storage
- ✅ Better scalability
- ✅ SQLite compatibility if using Turso

## Troubleshooting

### "Module not found" errors
- Ensure all dependencies are in `dependencies`, not `devDependencies`
- Check that `package.json` has correct build scripts

### Database connection errors
- Verify `DATABASE_URL` is set correctly
- Check database is accessible from Vercel's IP ranges
- For Turso, ensure auth token is set

### Session issues
- Use a strong `SESSION_SECRET`
- Consider using Redis for sessions in production (Upstash Redis on Vercel)

### Build failures
- Check Node.js version (Vercel uses Node 18+ by default)
- Review build logs in Vercel dashboard

## Next Steps

1. Choose your database option (PostgreSQL recommended)
2. Update database configuration files
3. Test locally with production database
4. Deploy to Vercel
5. Set up environment variables
6. Run database migrations
7. Test the deployed application

For questions or issues, refer to:
- [Vercel Documentation](https://vercel.com/docs)
- [Drizzle ORM Documentation](https://orm.drizzle.team)
