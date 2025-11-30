# Supabase Setup Guide

This guide will help you set up Supabase for the DelTruck application.

## Prerequisites

1. A Supabase account (sign up at [https://supabase.com](https://supabase.com))
2. A GitHub account
3. A Vercel account (for deployment)

## Step 1: Create a Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Click "New Project"
3. Fill in your project details:
   - **Name**: DelTruck (or your preferred name)
   - **Database Password**: Choose a strong password (save it securely)
   - **Region**: Choose the region closest to your users
4. Click "Create new project"
5. Wait for the project to be created (this may take a few minutes)

## Step 2: Set Up the Database Schema

1. In your Supabase project, go to the **SQL Editor** (left sidebar)
2. Click "New query"
3. Copy the contents of `supabase/schema.sql` from this repository
4. Paste it into the SQL Editor
5. Click "Run" to execute the SQL script
6. This will create all the necessary tables and insert default users

## Step 3: Get Your Supabase Credentials

1. In your Supabase project, go to **Settings** → **API** (left sidebar)
2. You'll find two important values:
   - **Project URL**: Copy this value (e.g., `https://xxxxxxxxxxxxx.supabase.co`)
   - **anon/public key**: Copy this value (starts with `eyJhbGci...`)

## Step 4: Set Up Environment Variables

### For Local Development

1. Create a `.env` file in the root of your project (if it doesn't exist)
2. Add the following environment variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace `your_supabase_project_url` and `your_supabase_anon_key` with the values from Step 3.

**Example:**
```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxOTMxODE1MDIyfQ.example
```

### For Vercel Deployment

1. Go to your Vercel project settings
2. Navigate to **Settings** → **Environment Variables**
3. Add the following environment variables:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
4. Make sure to add them for all environments (Production, Preview, Development)
5. Redeploy your application for the changes to take effect

## Step 5: Verify the Setup

1. Start your local development server:
   ```bash
   npm run dev
   ```

2. Open your browser and check the console:
   - You should see: `✅ Supabase data initialized` (if Supabase is configured)
   - Or: `ℹ️ Supabase not configured, using localStorage` (if not configured)

3. Try creating an order or user in the application
4. Check your Supabase database to verify the data is being saved

## Step 6: Deploy to Vercel

1. Push your code to GitHub (make sure `.env` is in `.gitignore`)
2. Connect your GitHub repository to Vercel
3. In Vercel, add the environment variables (Step 4)
4. Deploy your application

## Troubleshooting

### Data not syncing to Supabase

1. Check that your environment variables are set correctly
2. Check the browser console for errors
3. Verify that the database schema was created correctly
4. Check that Row Level Security (RLS) is disabled (it should be disabled in the schema)

### Authentication errors

1. Verify your Supabase URL and anon key are correct
2. Check that your Supabase project is active
3. Make sure you're using the `anon` key, not the `service_role` key

### Database connection issues

1. Check your Supabase project status in the Supabase dashboard
2. Verify your database password is correct
3. Check if there are any IP restrictions on your Supabase project

## Default Users

The schema includes default users with the following credentials:

- **Admin**: username: `admin`, password: `admin123`
- **Staff**: username: `staff`, password: `staff123`
- **Driver**: username: `driver`, password: `driver123`
- **Helper**: username: `helper`, password: `helper123`

**⚠️ Important**: Change these passwords in production!

## Security Notes

1. The `anon` key is safe to use in client-side code (it's public)
2. Never commit your `.env` file to GitHub
3. The current implementation uses plain text passwords - consider using Supabase Auth for production
4. Row Level Security (RLS) is currently disabled for simplicity - enable it for production

## Next Steps

1. Set up Supabase Auth for better security
2. Enable Row Level Security (RLS) policies
3. Set up database backups
4. Configure database indexes for better performance
5. Set up Supabase Storage for file uploads (if needed)

## Support

If you encounter any issues:
1. Check the [Supabase documentation](https://supabase.com/docs)
2. Check the browser console for errors
3. Verify your environment variables are set correctly
4. Check the Supabase dashboard for any errors or warnings

