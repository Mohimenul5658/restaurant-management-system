# Gather & Grain — Restaurant Management System

A semester project starter for restaurant ordering and operations. The backend uses Django + Django REST Framework with SQLite. The frontend uses React, Vite, Axios, and React Router.

## Features

- Customer registration, login, and logout with Django password hashing and token authentication
- Public food categories and available menu items
- Manager-only category, menu, table, order-status, and dashboard APIs
- Customer cart with server-side quantity and price calculations
- Checkout creates order-item price snapshots and clears the cart
- Customers see only their own orders; managers can see all orders
- Cash, card, and mobile banking payment method selection with pending/paid tracking
- Responsive React menu, cart, checkout, order history, and manager dashboard
- Django Admin at `/admin/` for full category, food, table, cart, and order CRUD

## Run locally

### 1. Start the backend

Open a terminal in `backend/` and run:

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/api/`; Django Admin is at `http://127.0.0.1:8000/admin/`. Log into Django Admin with the superuser and add categories and foods. The superuser can also log into the React app as a manager.

### 2. Start the frontend

Open a second terminal in `frontend/` and run:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Create a customer account in the app or sign in with the manager superuser. If the API is unavailable, the menu displays sample items for preview; cart, login, and checkout require the backend.

## API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/register/`, `/api/login/`, `/api/logout/` | Public / signed-in |
| GET | `/api/categories/` | Public |
| POST, PUT, PATCH, DELETE | `/api/categories/` and `/api/categories/{id}/` | Manager |
| GET | `/api/foods/`, `/api/foods/{id}/` | Public; available items only |
| POST, PUT, PATCH, DELETE | `/api/foods/` and `/api/foods/{id}/` | Manager |
| GET, POST, PATCH, DELETE | `/api/tables/` and `/api/tables/{id}/` | Manager |
| GET | `/api/cart/` | Signed-in customer |
| POST, PATCH, DELETE | `/api/cart/{food_id}/` | Signed-in customer |
| GET | `/api/orders/` | Own orders; manager sees all |
| POST | `/api/orders/checkout/` | Signed-in customer |
| PATCH | `/api/orders/{id}/status/` | Manager |
| GET | `/api/dashboard/` | Manager |

For protected API requests, send `Authorization: Token <token>`. Checkout takes only a payment method; the backend looks up current menu prices and calculates the total. Order items retain the price from checkout.

## Notes before submission

- This is a development configuration. Change `SECRET_KEY`, set `DEBUG=False`, configure allowed hosts and CORS, and serve the app securely before deployment.
- Real card/mobile payment processing and image uploads are not included; payment status can be managed as a simulation, and menu images use image URLs.
- Add project screenshots and a short demo video to the submission, then create a GitHub repository and commit the project with meaningful messages.




<img width="1920" height="1040" alt="image" src="https://github.com/user-attachments/assets/b4b3632f-dc5b-486f-abbf-96a5afd8b7db" />

<img width="1920" height="1040" alt="image" src="https://github.com/user-attachments/assets/8b8e4221-42f8-40fa-8702-f6975ad2d6ec" />

<img width="1920" height="1040" alt="image" src="https://github.com/user-attachments/assets/f568fc1e-68be-463a-9048-c87650db83f0" />

<img width="1920" height="1040" alt="image" src="https://github.com/user-attachments/assets/230d9128-d0b8-466c-8b16-e35c7b9705ce" />

<img width="1920" height="1040" alt="image" src="https://github.com/user-attachments/assets/f93bcd66-4d19-41b9-a5d4-f04c2a748f97" />

<img width="1920" height="1040" alt="image" src="https://github.com/user-attachments/assets/6d54ab07-0b0e-46a3-912d-0d2a8dae0faa" />

<img width="1920" height="1040" alt="image" src="https://github.com/user-attachments/assets/50d4da5d-d1f1-45d3-936f-30c33eb64059" />

