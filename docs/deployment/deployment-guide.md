# Classio Restaurant Management System — Production Deployment Guide

**Target Audience**: DevOps Engineers, System Administrators, Project Owner  
**Architecture**: Decoupled Client SPA (Vercel) + Node.js API (Render/Railway/VPS) + Managed MongoDB Atlas  
**Branch**: Single Physical Branch (Mirpur, Dhaka, Bangladesh)  

---

## 1. Pre-Deployment Checklist

Before deploying to production, confirm the following prerequisites:
1. **Domain Names**:
   - Customer Portal & Admin SPA: e.g., `https://classio.restaurant` or `https://classio.vercel.app`
   - Backend API: e.g., `https://api.classio.restaurant` or `https://classio-api.onrender.com`
2. **MongoDB Atlas Production Cluster**:
   - Cluster created in a low-latency region (e.g. AWS `ap-southeast-1` Singapore or `ap-south-1` Mumbai).
   - Dedicated database user created with read/write access to `classio_db` only.
   - Network Access List: Add hosting outbound IP addresses or `0.0.0.0/0` (secured with strong username/password and SCRAM-SHA-256).
3. **SSL/TLS Certificates**:
   - Enforce HTTPS across both client and server domains.

---

## 2. Backend Deployment (Render / Railway / Ubuntu VPS)

### Option A: PaaS (Render / Railway)
1. Link your GitHub repository: `https://github.com/elite1122/classio.git`
2. Configure **Root Directory**: `server`
3. Configure **Build Command**: `npm install`
4. Configure **Start Command**: `npm start` (or `node src/server.js`)
5. Configure Environment Variables in the hosting dashboard (see `docs/deployment/environment-variables.md`).
6. Enable automatic health check ping: `/api/health`

### Option B: Linux VPS (Ubuntu 22.04 LTS / 24.04 LTS with PM2 & NGINX)
```bash
# 1. Clone repository to server
git clone https://github.com/elite1122/classio.git /var/www/classio
cd /var/www/classio/server

# 2. Install production dependencies
npm ci --only=production

# 3. Create .env file with production secrets
cp .env.example .env
nano .env

# 4. Start with PM2 Process Manager
npm install -g pm2
pm2 start src/server.js --name "classio-api" -i max
pm2 save
pm2 startup

# 5. Configure NGINX Reverse Proxy
# Add reverse proxy rule passing to http://127.0.0.1:5000 with Certbot SSL
```

---

## 3. Frontend Deployment (Vercel / Netlify)

1. Connect GitHub repository to Vercel.
2. Configure **Root Directory**: `client`
3. **Framework Preset**: `Vite`
4. **Build Command**: `npm run build`
5. **Output Directory**: `dist`
6. Add Environment Variable:
   - `VITE_API_URL`: Your live backend API URL (e.g., `https://api.classio.restaurant/api`)
7. Click **Deploy**. Vercel will automatically provision edge CDN hosting and HTTPS.

---

## 4. Post-Deployment Smoke Verification

Run these non-destructive checks against the live production environment:
1. **Health Endpoint**:
   - Visit `https://api.classio.restaurant/api/health`
   - Expected response: `status: 200`, `database.status: "CONNECTED"`.
2. **Customer Catalog**:
   - Open customer website `https://classio.restaurant`
   - Verify dishes load with authentic prices and images.
   - Test language switch (Bengali / English).
3. **Staff Login**:
   - Navigate to `/login`
   - Test login with Owner/Cashier credentials.
4. **POS & KDS**:
   - Open `/pos` and `/kitchen` to verify socket/polling queues load without CORS errors.
5. **Rollback Plan**:
   - If an unexpected error occurs, Vercel allows instant 1-click rollback to the previous deployment.
   - On the backend, run `git revert HEAD` or redeploy the previous stable commit tag.
