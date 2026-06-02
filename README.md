# StockFlow — Inventory & Order Management System

A full-stack production-ready system built with **React + FastAPI + PostgreSQL**, fully containerized with Docker.

---

## 📁 Project Structure

```
inventory-system/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── database.py          # DB connection
│   ├── models.py            # SQLAlchemy ORM models
│   ├── schemas.py           # Pydantic request/response schemas
│   ├── routers/
│   │   ├── products.py
│   │   ├── customers.py
│   │   ├── orders.py
│   │   └── dashboard.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── App.js           # Root component + routing
│   │   ├── App.css          # Global styles
│   │   ├── index.js
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Products.js
│   │   │   ├── Customers.js
│   │   │   ├── Orders.js
│   │   │   └── OrderDetail.js
│   │   └── services/
│   │       └── api.js       # Axios API calls
│   ├── public/index.html
│   ├── package.json
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .dockerignore
├── docker-compose.yml
├── .env.example
└── .gitignore
```

---

## 🚀 Running Locally (Step-by-Step for Beginners)

### Step 1 — Install Prerequisites

You need two tools installed on your computer:

**1a. Install Docker Desktop**
- Go to https://www.docker.com/products/docker-desktop/
- Download for your OS (Windows/Mac/Linux)
- Install it and **start Docker Desktop** (you should see the whale icon in your taskbar/menu bar)
- Verify it works: open a terminal and run:
  ```
  docker --version
  ```
  You should see something like `Docker version 27.x.x`

**1b. Install Git**
- Go to https://git-scm.com/downloads
- Download and install for your OS
- Verify: `git --version`

> **What is a terminal?**
> - Windows: Press `Win + R`, type `cmd`, press Enter (or use PowerShell)
> - Mac: Press `Cmd + Space`, type `Terminal`, press Enter
> - Linux: Press `Ctrl + Alt + T`

---

### Step 2 — Get the Project

If you have a GitHub repository, clone it. Otherwise, if you have the files already:

```bash
# If cloning from GitHub:
git clone https://github.com/YOUR_USERNAME/inventory-system.git
cd inventory-system

# If you already have the folder, just navigate to it:
cd path/to/inventory-system
```

---

### Step 3 — Set Up Environment Variables

Environment variables are settings your app needs (like database passwords). We use a `.env` file for this.

```bash
# Copy the example file
cp .env.example .env
```

Open `.env` in any text editor (Notepad, VS Code, etc.) and it will look like:

```
POSTGRES_DB=inventory_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=yourStrongPasswordHere
REACT_APP_API_URL=http://localhost:8000
```

You can change `yourStrongPasswordHere` to any password you like, or leave defaults for local development.

> ⚠️ **Never commit the `.env` file to GitHub** — it contains secrets. It's already listed in `.gitignore`.

---

### Step 4 — Start the Application

Make sure Docker Desktop is running, then in your terminal (inside the `inventory-system` folder):

```bash
docker compose up --build
```

**What this does:**
- `--build` tells Docker to build the images from your code
- It will download base images (Python, Node, PostgreSQL) — this takes 3–10 minutes the first time
- It starts 3 services: database, backend, frontend

You'll see lots of output. Wait until you see lines like:
```
backend-1   | INFO:     Application startup complete.
frontend-1  | /docker-entrypoint.sh: Configuration complete
```

---

### Step 5 — Open the Application

Once running, open your browser and visit:

| Service | URL |
|---------|-----|
| **Frontend (UI)** | http://localhost:3000 |
| **Backend API** | http://localhost:8000 |
| **API Docs (Swagger)** | http://localhost:8000/docs |

---

### Step 6 — Stopping the Application

Press `Ctrl + C` in the terminal to stop. To also remove containers:

```bash
docker compose down
```

To remove containers **and** delete the database data:
```bash
docker compose down -v
```

---

### Step 7 — Restarting (after first run)

The `--build` flag is only needed when you change code. For subsequent starts:

```bash
docker compose up
```

---

## 🧪 Testing the API

The auto-generated Swagger UI at **http://localhost:8000/docs** lets you test every API endpoint directly in the browser.

### Quick API Examples (using curl)

**Create a product:**
```bash
curl -X POST http://localhost:8000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Widget A","sku":"WGT-001","price":19.99,"quantity":100}'
```

**List all products:**
```bash
curl http://localhost:8000/products
```

**Create a customer:**
```bash
curl -X POST http://localhost:8000/customers \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Jane Doe","email":"jane@example.com","phone":"+1 555 000 1234"}'
```

**Create an order:**
```bash
curl -X POST http://localhost:8000/orders \
  -H "Content-Type: application/json" \
  -d '{"customer_id":1,"items":[{"product_id":1,"quantity":2}]}'
```

---

## 📡 API Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/products` | Create product |
| GET | `/products` | List all products |
| GET | `/products/{id}` | Get product by ID |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers` | Create customer |
| GET | `/customers` | List all customers |
| GET | `/customers/{id}` | Get customer by ID |
| DELETE | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/orders` | Create order (auto-deducts stock) |
| GET | `/orders` | List all orders |
| GET | `/orders/{id}` | Get order details |
| DELETE | `/orders/{id}` | Cancel order (restores stock) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Summary stats + low stock |

---

## 🐳 Docker Hub

To push the backend image to Docker Hub:

```bash
# Login
docker login

# Build with your username
docker build -t YOUR_DOCKERHUB_USERNAME/stockflow-backend:latest ./backend

# Push
docker push YOUR_DOCKERHUB_USERNAME/stockflow-backend:latest
```

Update `docker-compose.yml` to use your image:
```yaml
backend:
  image: YOUR_DOCKERHUB_USERNAME/stockflow-backend:latest
```

---

## ☁️ Deployment

### Backend — Deploy to Render

1. Go to https://render.com and sign up (free)
2. Click **New → Web Service**
3. Connect your GitHub repo
4. Set:
   - **Root Directory:** `backend`
   - **Runtime:** Docker
   - **Environment Variables:**
     - `DATABASE_URL` = your PostgreSQL connection string
5. Render provides free PostgreSQL — create one under **New → PostgreSQL**

### Frontend — Deploy to Vercel

1. Go to https://vercel.com and sign up (free)
2. Click **Add New → Project**
3. Import your GitHub repo
4. Set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Create React App
   - **Environment Variables:**
     - `REACT_APP_API_URL` = your Render backend URL (e.g. `https://stockflow-api.onrender.com`)
5. Click Deploy

---

## 🛠 Common Issues & Fixes

**"Docker daemon not running"**
→ Make sure Docker Desktop is open and running.

**Port already in use**
→ Change ports in `docker-compose.yml` (e.g. `"3001:80"` for frontend)

**Database connection refused**
→ The backend waits for PostgreSQL via `healthcheck`. If it still fails, run:
```bash
docker compose down -v
docker compose up --build
```

**Frontend shows "Could not load dashboard"**
→ Backend might still be starting. Wait 10 seconds and refresh.

---

## 📋 Business Rules Implemented

- ✅ Product SKU must be unique
- ✅ Customer email must be unique
- ✅ Product quantity cannot be negative
- ✅ Orders blocked if insufficient inventory
- ✅ Creating an order automatically reduces stock
- ✅ Cancelling an order restores stock
- ✅ Order total calculated automatically by backend
- ✅ All APIs return proper HTTP status codes
- ✅ Full request validation with detailed error messages
