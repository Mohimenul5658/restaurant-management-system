# Gather & Grain — Restaurant Management System

A full-stack restaurant ordering and operations application built with Django REST Framework and React. Customers can browse the menu, add items to a cart, place orders, and track their status. Restaurant managers can maintain menu and table data, review orders, and update their progress.

## Features

- Customer registration, login, and logout using Django authentication and token-based API access
- Public food categories and available menu items
- Manager-only category, menu, table, order-status, and dashboard APIs
- Django Admin for managing categories, foods, tables, carts, and orders
- Customer cart with backend-calculated prices and totals
- Checkout stores each item's price at the time of purchase
- Customers can view their own orders; managers can view all orders
- Order statuses: pending, confirmed, preparing, ready, completed, and cancelled
- Cash, card, and mobile banking payment methods with pending/paid tracking
- Responsive React interface for the menu, cart, checkout, order history, and manager dashboard

## Technology

- **Frontend:** React, Vite, React Router DOM, Axios, CSS
- **Backend:** Python, Django, Django REST Framework
- **Database:** SQLite for local development; PostgreSQL for deployment

## Run locally

Open PowerShell in the project root. The virtual environment is created at the root so both backend commands use the same Python installation.

### Backend

```powershell
python -m venv .venv
cd backend
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
..\.venv\Scripts\python.exe manage.py migrate
..\.venv\Scripts\python.exe manage.py createsuperuser
..\.venv\Scripts\python.exe manage.py runserver
```

The API is available at `http://127.0.0.1:8000/api/`. Django Admin is at `http://127.0.0.1:8000/admin/`. Sign in to Django Admin with the superuser and add food categories and menu items. The superuser can also sign in to the React app as a manager.

### Frontend

Open a second terminal in the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/` in a browser. The menu can show sample items when the API is unavailable; login, cart, and checkout need the backend running.

## API overview

Protected endpoints use the header `Authorization: Token <token>`.

| Method | Endpoint | Access |
|---|---|---|
| `POST` | `/api/register/`, `/api/login/` | Public |
| `POST` | `/api/logout/` | Signed-in user |
| `GET` | `/api/categories/` | Public |
| `POST`, `PUT`, `PATCH`, `DELETE` | `/api/categories/`, `/api/categories/{id}/` | Manager |
| `GET` | `/api/foods/`, `/api/foods/{id}/` | Public; customers see available items |
| `POST`, `PUT`, `PATCH`, `DELETE` | `/api/foods/`, `/api/foods/{id}/` | Manager |
| `GET`, `POST`, `PATCH`, `DELETE` | `/api/tables/`, `/api/tables/{id}/` | Manager |
| `GET` | `/api/cart/` | Signed-in customer |
| `POST`, `PATCH`, `DELETE` | `/api/cart/{food_id}/` | Signed-in customer |
| `GET` | `/api/orders/` | Own orders; managers see all orders |
| `POST` | `/api/orders/checkout/` | Signed-in customer |
| `PATCH` | `/api/orders/{id}/status/` | Manager |
| `GET` | `/api/dashboard/` | Manager |

Checkout sends a payment method. The backend reads current food prices, calculates the total, stores price snapshots in the order items, and clears the customer's cart.

## Deploy on Vercel

The frontend and Django backend can be deployed as two Vercel projects from the same GitHub repository:

1. Set the backend project's Root Directory to `backend` and deploy it with the Django preset.
2. Connect a hosted PostgreSQL database and add these backend environment variables in Vercel: `DATABASE_URL`, `SECRET_KEY`, `DEBUG=false`, `ALLOWED_HOSTS=.vercel.app`, and `CORS_ALLOWED_ORIGINS=https://YOUR-FRONTEND.vercel.app`.
3. Set the frontend project's Root Directory to `frontend`. Add `VITE_API_BASE_URL=https://YOUR-BACKEND.vercel.app/api` and deploy.
4. Once the frontend URL is known, set the exact value of `CORS_ALLOWED_ORIGINS` on the backend and redeploy it.
5. Run database migrations against the hosted PostgreSQL database and create a manager account.

Keep production secrets in Vercel environment variables. Do not commit them to GitHub. The local default database remains SQLite; production requires a PostgreSQL `DATABASE_URL`.

## Screenshots

### Home and menu

![Gather & Grain home page](https://github.com/user-attachments/assets/b4b3632f-dc5b-486f-abbf-96a5afd8b7db)

### Menu browsing

![Gather & Grain menu](https://github.com/user-attachments/assets/8b8e4221-42f8-40fa-8702-f6975ad2d6ec)

### Cart and order summary

![Gather & Grain cart](https://github.com/user-attachments/assets/f568fc1e-68be-463a-9048-c87650db83f0)

### Customer orders

![Gather & Grain order history](https://github.com/user-attachments/assets/230d9128-d0b8-466c-8b16-e35c7b9705ce)

### Django administration

![Django administration](https://github.com/user-attachments/assets/f93bcd66-4d19-41b9-a5d4-f04c2a748f97)

### Restaurant dashboard

![Restaurant manager dashboard](https://github.com/user-attachments/assets/6d54ab07-0b0e-46a3-912d-0d2a8dae0faa)

### Order management

![Restaurant order management](https://github.com/user-attachments/assets/50d4da5d-d1f1-45d3-936f-30c33eb64059)

## Submission checklist

- Push both `backend/` and `frontend/` to the GitHub repository.
- Include this README, project screenshots, and a short demonstration as requested by the instructor.
- Do not commit `.venv/`, `node_modules/`, database files, or environment secrets.
