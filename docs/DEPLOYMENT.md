# 🚀 Roomly Deployment Guide

This guide covers deploying Roomly to production environments.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
3. [Backend Deployment (Render)](#backend-deployment-render)
4. [Database Setup](#database-setup)
5. [Environment Variables](#environment-variables)
6. [Smoke Tests](#smoke-tests)
7. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Prerequisites

Before deploying, ensure you have:

- [ ] GitHub account with the code pushed to a repository
- [ ] Vercel account (for frontend)
- [ ] Render account (for backend)
- [ ] PostgreSQL database (Neon, Railway, or Render)
- [ ] Redis instance (Upstash or Render)
- [ ] SendGrid account (for email notifications)

---

## Frontend Deployment (Vercel)

### Step 1: Prepare Frontend

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create production build locally to test:
```bash
npm run build
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure the project:

**Build Settings:**
- **Framework Preset:** Next.js
- **Build Command:** `npm run build`
- **Output Directory:** (leave blank for Next.js)
- **Install Command:** `npm install`

**Environment Variables:**
Add these in Vercel's environment variables section:
```
NEXT_PUBLIC_API_URL=https://your-backend-api.com
```

5. Click "Deploy"

### Step 3: Configure Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed by Vercel

---

## Backend Deployment (Render)

### Step 1: Prepare Backend

1. Create a `requirements.txt` if not present:
```bash
cd backend
pip freeze > requirements.txt
```

2. Ensure `Procfile` exists in backend root:
```file
web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### Step 2: Deploy to Render

1. Go to [render.com](https://render.com) and sign in
2. Click "New" → "Web Service"
3. Connect your GitHub repository
4. Configure the service:

**Basic Settings:**
- **Name:** roomly-api
- **Region:** Closest to your users
- **Branch:** main
- **Root Directory:** backend
- **Runtime:** Python 3

**Build & Deploy:**
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

**Environment Variables:** (see Environment Variables section below)

5. Click "Create Web Service"

### Step 3: Run Database Migrations

After deployment, you need to run migrations:

1. Go to your Render dashboard
2. Navigate to your service
3. Click "Shell" (if available) or use SSH
4. Run:
```bash
alembic upgrade head
```

---

## Database Setup

### Option 1: Neon (Recommended)

1. Go to [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string
4. Use it in your `DATABASE_URL` environment variable

### Option 2: Render PostgreSQL

1. In Render dashboard, click "New" → "PostgreSQL"
2. Choose the same region as your backend
3. Copy the internal database URL
4. Add to backend environment variables

### Option 3: Railway

1. Go to [railway.app](https://railway.app)
2. Create a new project
3. Add PostgreSQL service
4. Copy the connection URL

---

## Environment Variables

### Backend Environment Variables

Create these in your deployment platform (Render/Railway):

```bash
# Database
DATABASE_URL=postgresql://user:password@host:port/dbname

# Redis (for caching/sessions)
REDIS_URL=redis://user:password@host:port

# Security
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS (add your frontend URL)
CORS_ORIGINS=["https://your-frontend.vercel.app"]

# Email (optional - for notifications)
SENDGRID_API_KEY=your-sendgrid-key
FROM_EMAIL=noreply@yourdomain.com

# Environment
ENVIRONMENT=production
DEBUG=false
```

### Frontend Environment Variables

Add these in Vercel:

```bash
NEXT_PUBLIC_API_URL=https://your-backend-api.onrender.com
```

---

## Smoke Tests

After deployment, run these smoke tests to verify everything is working:

### Backend Health Check

```bash
curl https://your-backend-api.onrender.com/health
```

Expected response:
```json
{
  "status": "healthy",
  "app": "Roomly",
  "version": "1.0.0"
}
```

### Frontend Access

1. Visit your Vercel deployment URL
2. Check that the page loads
3. Try navigating to:
   - `/login` - Login page
   - `/register` - Register page
   - `/dashboard` - Should redirect to login if not authenticated

### API Endpoint Tests

```bash
# Test auth endpoint
curl -X POST https://your-backend-api.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!","name":"Test User"}'
```

### Database Connection Test

If you have SSH access to the backend:

```bash
python -c "
from app.db.session import engine
async def test():
    async with engine.begin() as conn:
        result = await conn.execute('SELECT 1')
        print('Database connection: OK')
import asyncio
asyncio.run(test())
"
```

---

## Monitoring & Maintenance

### Logs

**Render:**
- Go to Dashboard → Your Service → Logs
- View real-time logs

**Vercel:**
- Go to Dashboard → Your Project → Logs
- View deployment logs and runtime logs

### Error Tracking (Optional)

For production error tracking, consider adding Sentry:

1. Sign up at [sentry.io](https://sentry.io)
2. Create a new project
3. Add to frontend `package.json`:
```bash
npm install @sentry/nextjs
```

4. Add to backend `requirements.txt`:
```
sentry-sdk[fastapi]==1.40.0
```

### Database Backups

**Neon:**
- Automatic backups are included
- Check backup settings in Neon dashboard

**Render PostgreSQL:**
- Backups are available in paid plans
- Configure backup retention in database settings

### Scaling Considerations

When scaling up:

1. **Backend:**
   - Add more instances in Render (horizontal scaling)
   - Or upgrade to larger instance size (vertical scaling)

2. **Database:**
   - Monitor connection pool usage
   - Consider read replicas for high traffic

3. **Redis:**
   - Monitor memory usage
   - Upgrade plan if needed

---

## Troubleshooting

### Common Issues

**1. CORS Errors**
- Ensure `CORS_ORIGINS` includes your frontend URL
- Check for typos in the URL

**2. Database Connection Errors**
- Verify `DATABASE_URL` is correct
- Check database is in the same region as backend

**3. Build Failures**
- Check build logs for specific errors
- Ensure `requirements.txt` is up to date
- Verify Python version compatibility

**4. 504 Gateway Timeout**
- This usually means the service is starting up
- Wait a few minutes and try again
- Check if the service is running in Render dashboard

### Getting Help

1. Check logs in Render/Vercel dashboards
2. Review this deployment guide
3. Check GitHub Issues for similar problems
4. Contact support if needed

---

## Post-Deployment Checklist

- [ ] Frontend deployed and accessible
- [ ] Backend deployed and responding
- [ ] Database migrations run successfully
- [ ] Environment variables configured
- [ ] CORS configured correctly
- [ ] Health check endpoint responding
- [ ] User can register/login
- [ ] Email notifications working (if configured)
- [ ] Error tracking set up (optional)
- [ ] Monitoring/dashboard access confirmed
- [ ] Backup strategy confirmed

---

*Last updated: July 2026*
