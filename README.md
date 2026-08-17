# VSN TRADERS - Professional E-commerce Platform

A full-stack, production-ready B2B/B2C e-commerce platform built with React, Vite, TailwindCSS (Frontend) and Node.js, Express, MySQL (Backend).

## Features

### 👤 User Interface
- **Modern Design:** Glassmorphism, animations, clean typography.
- **Shop & Filtering:** Advanced filtering, search, pagination.
- **Cart & Checkout:** Persistent cart, multi-step secure checkout.
- **User Dashboard:** Order tracking, visual timelines, order history, invoice generation.
- **Wishlist & Reviews:** Product reviews, star ratings, saved items.
- **Notifications:** In-app notification center.

### 🛡️ Admin Portal
- **Dashboard:** KPIs, sales trends, low-stock alerts.
- **Product Management:** Full CRUD operations for catalog items.
- **Inventory Control:** Quick stock updates and minimum stock alerts.
- **Order Management:** Status updates from pending to delivered.
- **Marketing:** Coupon creation, usage limits.
- **Moderation:** Review moderation, User access control (Ban/Unban).

## Tech Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS v4, React Router v6, Axios, Zustand/Context, Lucide React, React Hot Toast.
- **Backend:** Node.js, Express.js, MySQL (mysql2/promise pool), JWT Authentication, bcrypt, express-rate-limit.

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- MySQL (v8+)

### 1. Database Setup
1. Create a MySQL database named `vsn_traders`.
2. Run the `database/schema.sql` script to create all tables and indexes.

### 2. Backend Setup
1. Navigate to `backend/`.
2. Run `npm install` to install dependencies.
3. Copy `.env.example` to `.env` and configure your database credentials and JWT secret.
4. Start the server in dev mode: `npm run dev`.

### 3. Frontend Setup
1. Navigate to `frontend/`.
2. Run `npm install` to install dependencies.
3. Start the dev server: `npm run dev`.

### 4. Default Admin Login (Once database is populated)
- The first user with `role = 'admin'` created in the DB will have access to `/admin`.
- Example: Register normally, then manually update the role in DB to 'admin', and login via `/admin/login`.

## API Documentation

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user/admin
- `GET /api/products` - Get all products (with pagination & filters)
- `GET /api/products/:id` - Get product by ID
- `GET /api/categories` - Get all categories
- `POST /api/orders` - Place a new order
- `GET /api/orders` - Get user orders
- *(All protected endpoints require Bearer Token Authentication via `vsn_token` cookie or Header)*

## Testing
- Backend uses Jest + Supertest for API testing.
- Run tests: `npm run test` in the `backend/` directory.

## License
Proprietary software.
