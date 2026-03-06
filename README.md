# 💰 MERN Finance Tracker

A full-stack personal finance tracker built with **MongoDB, Express, React, Node.js**, featuring **AI-powered insights** via Claude AI.

## 🚀 Quick Start

### Prerequisites
- Node.js v18+ → https://nodejs.org
- MongoDB (local) → https://www.mongodb.com/try/download/community  
  **OR** MongoDB Atlas (free cloud) → https://www.mongodb.com/atlas

---

### 1. Clone / Extract the Project
```bash
cd finance-tracker
```

### 2. Setup Backend (Server)
```bash
cd server
npm install
```

Edit `.env` if needed:
```
MONGO_URI=mongodb://localhost:27017/financetracker
PORT=5000
```

Start the server:
```bash
npm run dev
```
Server runs on: **http://localhost:5000**

### 3. Setup Frontend (Client)
Open a **new terminal**:
```bash
cd client
npm install
npm start
```
App opens at: **http://localhost:3000**

---

## 📁 Project Structure

```
finance-tracker/
├── server/
│   ├── models/
│   │   └── Transaction.js      # Mongoose schema
│   ├── routes/
│   │   ├── transactions.js     # CRUD API endpoints
│   │   └── categories.js       # Category list endpoint
│   ├── server.js               # Express app entry point
│   ├── .env                    # Environment variables
│   └── package.json
│
└── client/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── StatCard.js         # Reusable stat card
    │   │   ├── TransactionForm.js  # Add/edit form
    │   │   ├── Modal.js            # Modal wrapper
    │   │   └── AIInsights.js       # Claude AI analysis
    │   ├── context/
    │   │   └── TransactionContext.js  # Global state + API calls
    │   ├── pages/
    │   │   ├── Dashboard.js        # Overview + charts
    │   │   ├── Transactions.js     # Full CRUD list
    │   │   └── Analytics.js        # Deep analytics
    │   ├── App.js                  # Router + Navbar
    │   ├── App.css                 # Global styles
    │   ├── index.js                # React entry
    │   └── index.css               # CSS variables
    └── package.json
```

---

## 🛠️ API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/transactions | Get all (supports filters) |
| GET    | /api/transactions/:id | Get single |
| GET    | /api/transactions/stats/summary | Get totals |
| POST   | /api/transactions | Create new |
| PUT    | /api/transactions/:id | Update |
| DELETE | /api/transactions/:id | Delete |
| GET    | /api/categories | Get category list |

### Query Parameters for GET /api/transactions
- `type` - filter by "income" or "expense"
- `category` - filter by category name
- `search` - search description/category
- `startDate` / `endDate` - date range filter

---

## ✨ Features

- **Dashboard** — Balance, income/expense stats, bar chart, pie chart, recent transactions
- **Transactions** — Full CRUD, search, filter by type/category, sort
- **Analytics** — 3 tabs: Overview, Trends (area/line charts), Breakdown (pie tables)
- **AI Insights** — Click "Analyze" on Dashboard for Claude AI financial advice
- **MongoDB** — Persistent data with Mongoose
- **React Context** — Global state management
- **React Router** — Multi-page SPA
- **React Hot Toast** — Elegant notifications

---

## 🗄️ Using MongoDB Atlas (Cloud - Free)

1. Go to https://www.mongodb.com/atlas and create a free account
2. Create a free M0 cluster
3. Click "Connect" → "Connect your application"
4. Copy the connection string
5. Replace in `server/.env`:
```
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/financetracker
```

---

## 🤖 AI Insights

The AI Insights feature calls the Claude API from the frontend. This works in development without an API key due to the proxy setup. For production deployment, move this call to your backend server and add your Anthropic API key.
