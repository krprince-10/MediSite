# Jan Aushadhi Kendra — Jamalpur (MERN Stack)

Full-stack medicine web application (**MongoDB, Express, React, Node.js**) for:

> **Jan Aushadhi Kendra**
> Rampur Basti, Jamalpur
> District: Munger, State: Bihar – **811214**

## Features Included

- **Bilingual Storefront (EN / हिंदी)** with Framer Motion transitions, animated page changes, spring slide-over cart drawer, and toast alerts
- **Medicine Search & Price Comparison**: Search by generic salt, drug code, or branded equivalent (e.g., `Dolo`, `Pan 40`, `Glycomet`), filter by category or `Rx` / `OTC`, sort by highest savings, pagination
- **Monthly Family Savings Estimator**: Live chronic-care toggle calculator powered by the MongoDB catalog
- **Medicine Detail Page**: Active composition, brand equivalent, storage notes, stock badge, quantity picker, and related medicines
- **Prescription Upload (`/prescriptions`)**: Safe multipart image/PDF upload (5 MB max, random filename) with pharmacist status & quote tracking
- **Authentication & Addresses (`/auth`)**: JWT + bcryptjs signup/login by 10-digit Indian mobile number, default Jamalpur/Munger/Bihar address
- **Cart, Checkout & Orders (`/checkout`, `/orders`, `/orders/:id`)**: Store Pickup at Rampur Basti or local home delivery (free above ₹299), server-verified pricing/savings, atomic stock decrement & cancel rollback, animated `StatusTimeline`, printable receipt
- **Store Manager Admin Console (`/admin`)**: Live KPI cards, order status progression, prescription quote updates, and full Medicine Inventory CRUD modal
- **Store Info Page (`/store`)**: Exact address, Google Maps link, copy address button, timings, serviceable Munger/Jamalpur PIN codes (`811214`, `811201`, etc.)

## Project Structure

```text
janaushadhi-kendra/
├── docker-compose.yml     # Optional local MongoDB 7
├── server/                # Node.js + Express + Mongoose REST API
│   └── src/
│       ├── config/        # db.js, storeInfo.js (edit phone/license/Kendra code here)
│       ├── models/        # User, Medicine, Order, Prescription
│       ├── middleware/    # JWT auth, Multer upload, error handler
│       ├── routes/        # store, auth, medicines, orders, prescriptions, admin
│       └── seed/          # seedData.js (18 sample medicines + demo accounts)
└── client/                # React 18 + Vite + Framer Motion + Vanilla CSS
    └── src/
        ├── api/           # Centralized fetch client
        ├── context/       # Auth, Cart, Lang (EN/HI), Toast
        ├── components/    # Navbar, Footer, MedicineCard, CartDrawer, SavingsCalculator, StatusTimeline
        └── pages/         # Home, Medicines, Detail, Checkout, Orders, OrderDetail, Prescriptions, Store, Auth, Admin
```

## Quick Start

### 1. Start MongoDB
Use MongoDB Atlas (`MONGODB_URI` in `server/.env`), a local `mongod` service, or Docker:
```bash
docker compose up -d
```

### 2. Start the Express Backend
```bash
cd server
cp .env.example .env      # Set MONGODB_URI and a strong JWT_SECRET
npm install
npm run seed              # Populates 18 generic medicines + demo users + 1 sample order
npm run dev               # Starts API on http://localhost:5000
```

### 3. Start the React Frontend
```bash
cd client
npm install
npm run dev               # Starts UI on http://localhost:5173
```

### Demo Accounts (Created by `npm run seed` — change before production!)
- **Customer**: Phone `9876543210` / Password `User@1234`
- **Store Admin**: Phone `9999999999` / Password `Admin@1234`

## Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/store` | Store address, timings & delivery PIN codes |
| `POST` | `/api/auth/register` / `/login` | Register or log in (returns JWT) |
| `GET` | `/api/medicines` | Search, filter (`category`, `rx`), sort & paginate |
| `GET` | `/api/medicines/:id` | Single medicine + related items |
| `POST` | `/api/orders` | Create order (server computes totals & decrements stock) |
| `GET` | `/api/orders/my` | Customer's order history |
| `POST` | `/api/orders/:id/cancel` | Cancel pending order & restore stock |
| `POST` | `/api/prescriptions` | Multipart upload of prescription file |
| `GET` | `/api/admin/stats` | Store KPI counts & revenue (Admin only) |
| `PATCH` | `/api/orders/:id/status` | Update order workflow status (Admin only) |

## Before Going Live
1. Update `server/src/config/storeInfo.js` with your real mobile/WhatsApp number, email, Kendra Code, and Drug License No.
2. Replace `JWT_SECRET` in `server/.env` with a strong random string and change seeded demo passwords.
3. Import official PMBI product master data and verified MRPs into MongoDB.
