# Classio Restaurant Management System — Environment Variables Specification

> [!CAUTION]
> **Security Notice**: This document specifies variable keys, descriptions, and defaults only. Never paste real production passwords, connection strings, or JWT secrets into documentation, git commits, or chats. Configure secrets directly in your production hosting secret managers.

---

## 1. Backend Server Environment Variables (`server/.env`)

| Variable Name | Required | Default Value | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | Optional | `5000` | Port on which the Express.js server listens. Provided automatically by Render/Railway/Heroku. |
| `NODE_ENV` | Required | `production` | Environment mode (`development`, `test`, `production`). Enables security headers and caching in production. |
| `MONGODB_URI` | **Required** | None | Official MongoDB connection string with credentials and replica set options (e.g. `mongodb+srv://<user>:<password>@cluster.mongodb.net/classio_db?retryWrites=true&w=majority`). |
| `DB_NAME` | Optional | `classio_db` | Name of the active MongoDB database within the cluster. |
| `JWT_SECRET` | **Required** | None | Cryptographically secure random string (at least 32 characters) used to sign and verify staff JWT authentication tokens. |
| `JWT_EXPIRES_IN` | Optional | `7d` | Token expiration duration (e.g., `24h`, `7d`). |
| `DEFAULT_CURRENCY` | Optional | `BDT` | Primary currency code used in receipts and reports. |
| `TIMEZONE` | Optional | `Asia/Dhaka` | Timezone used for daily closing and reporting calendar boundaries. |
| `CASHIER_MAX_DISCOUNT_PERCENT` | Optional | `5` | Maximum percentage discount a Cashier can grant without Owner override. |
| `CASHIER_MAX_REFUND_AMOUNT` | Optional | `300` | Maximum cash refund amount a Cashier can issue without Owner override. |
| `CLIENT_URL` | **Required** | None | Whitelisted frontend domain for Cross-Origin Resource Sharing (CORS) (e.g., `https://classio.restaurant`). In development, `http://localhost:5173`. |

---

## 2. Frontend Client Environment Variables (`client/.env`)

| Variable Name | Required | Example Value | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | **Required** | `https://api.classio.restaurant/api` | Full URL of the backend API service accessed by Axios. Must include `/api` prefix. |

---

## 3. How to Generate a Secure JWT Secret

On your local terminal, generate a cryptographically strong 256-bit string:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Copy the output and paste it into `JWT_SECRET` in your hosting dashboard.
