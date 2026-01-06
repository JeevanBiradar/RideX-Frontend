# 🌍 Environment Configuration Guide

## 📋 Overview

This app uses **environment-specific configuration** to automatically switch between local development and production deployment.

---

## 🔧 Files Structure

```
ridex-frontend/
├── .env.development       # Local development (npm start)
├── .env.production        # Production build (npm run build)
├── .env.local             # Personal overrides (gitignored)
└── src/services/api.js    # Uses REACT_APP_API_URL
```

---

## 🖥️ Development Setup (Local Testing)

**File:** `.env.development`

```env
REACT_APP_API_URL=http://localhost:8080
```

**What it does:**
- Used when running `npm start`
- Points to your **local backend** (Docker Desktop or Spring Boot)
- Perfect for development and testing

**Testing:**
1. Start backend: `docker run -p 8080:8080 ridex` or `mvn spring-boot:run`
2. Start frontend: `npm start`
3. Open browser console → Should see: `📡 API URL: http://localhost:8080`

---

## 🚀 Production Build (Deployment)

**File:** `.env.production`

```env
REACT_APP_API_URL=https://ridex.up.railway.app
```

**What it does:**
- Used when running `npm run build`
- Points to **Railway backend** (public URL)
- Used in Vercel/Netlify deployment

**Deploying:**
1. Push code to GitHub
2. Vercel automatically runs `npm run build`
3. Uses production environment variables
4. Deployed app calls Railway backend

---

## 🔐 Local Overrides (Optional)

**File:** `.env.local` (create if needed, **gitignored**)

```env
# Override any setting for your local machine only
REACT_APP_API_URL=http://192.168.1.100:8080
```

**Priority:** `.env.local` > `.env.production`/`.env.development`

---

## 🧪 Testing Different Environments

### Test Local Backend:
```bash
npm start
# Should connect to localhost:8080
```

### Test Production Backend (from local):
```bash
# Temporarily change .env.development
REACT_APP_API_URL=https://ridex.up.railway.app

npm start
# Now connects to Railway even in dev mode
```

### Build for Production:
```bash
npm run build
# Creates optimized build with production env
# Uses ridex.up.railway.app
```

---

## 🐛 Debugging

**Check which URL is being used:**

Open browser console when app loads:
```
🔧 Development Mode
📡 API URL: http://localhost:8080
```

**Common Issues:**

| Issue | Cause | Fix |
|-------|-------|-----|
| **CORS Error** | Backend not running | Start backend first |
| **Network Error** | Wrong URL | Check .env file |
| **401 Unauthorized** | Token expired | Login again |
| **Using wrong env** | Wrong npm command | Use `npm start` (dev) or `npm run build` (prod) |

---

## 📦 Vercel Deployment

Vercel **automatically** uses `.env.production` when building.

**No extra configuration needed!**

But you can also set environment variables in Vercel dashboard:
1. Go to Vercel project settings
2. Environment Variables
3. Add: `REACT_APP_API_URL = https://ridex.up.railway.app`

---

## ✅ Verification Checklist

- [ ] `.env.development` exists with `localhost:8080`
- [ ] `.env.production` exists with `ridex.up.railway.app`
- [ ] `api.js` uses `process.env.REACT_APP_API_URL`
- [ ] Console shows correct API URL when app starts
- [ ] Local testing works with backend running
- [ ] Production build connects to Railway

---

## 🔄 Switching Environments Quickly

**Quick Commands:**

```bash
# Development (local backend)
npm start

# Production build (Railway backend)
npm run build
npm install -g serve
serve -s build

# Test production build locally
serve -s build
# Open http://localhost:3000 (uses Railway backend)
```

---

## 🎯 How It Works

```javascript
// src/services/api.js
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

// React automatically injects the right value based on:
// - npm start → uses .env.development
// - npm run build → uses .env.production
```

---

## 📝 Best Practices

1. ✅ **Never commit** `.env.local` (personal secrets)
2. ✅ **Do commit** `.env.development` and `.env.production` (team shared)
3. ✅ **Always prefix** React env vars with `REACT_APP_`
4. ✅ **Restart dev server** after changing .env files
5. ✅ **Check console logs** to verify which URL is active

---

## 🚨 Security Notes

- `.env.development` and `.env.production` are **public** (in Git)
- Never put API keys/passwords in these files!
- For secrets, use `.env.local` (gitignored) or Vercel environment variables

---

**Need Help?**
- Environment not working? Restart dev server (`npm start`)
- Still issues? Check browser console for API URL logs
- Backend down? Verify Railway deployment is running
