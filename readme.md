# EP E-Commerce Exam Project

Full-stack e-commerce exam project built with Node.js / Express / Sequelize /
MySQL and Admin front-end in Express + EJS + Bootstrap.

The system exposes a REST API for customers and an admin-only interface for managing products, brands, categories, users, orders and memberships.

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Architecture](#architecture)
5. [Getting Started](#getting-started)
6. [Database & Seeding](#database--seeding)
7. [API Overview](#api-overview)
8. [Authentication & Authorization](#authentication--authorization)
9. [Soft Delete & Membership Logic](#soft-delete--membership-logic)
10. [Testing](#testing)
11. [Admin Front-end](#admin-front-end)
12. [Known Limitations & Future improvements](#known-limitations--future-improvements)

## Project Overview

This project is an exam assignment implementation of a e-commerce
backend API with:

    * Products, brands and categories
    * Shopping cart and orders
    * Membership levels with discounts and automatic upgrades
    * Role-based access (Admin/User) with JWT authentication
    * A separate Admin front-end for managing the system

the Admin front-end only uses the public API endpoints (no direct DB/Sequelize usage) as required by breif.

## Features

<strong>Back-end API</strong>

    * User registration and login (with hashed passwords)
    * Role-based access control (Admin, User)
    * Product CRUD + soft delete
    * Category and Brand CRUD
    * Cart management (add, update, remove items, clear cart)
    * Order creation from cart with:
        * Stock checks
        * Price snapshotting at purchase time
        * Membership discount applied
    * Membership levels (Bronze, Silver, Gold) with configurable discountPercent
    * Automatic membership upgrade based on total items purchased
    * Search endpoint (name/brand/category) with special behavior for admins
    * Swagger API documentation

<strong>Admin front-end</strong>

    * Admin login
    * Product management (list, create, edit, soft delete, search)
    * Category management (list, create, edit, delete)
    * Brand management (list, create, edit, delete)
    * Order management view (list, edit order status, inspect)
    * User management (list users, view user details, change user roles)
    * Membership management (view memberships, update discountPercent)

## Tech Stack

<strong>Back-end API</strong>

    * Node.js
    * Express
    * Sequelize
    * MySQL
    * JSON Web Tokens (JWT)
    * bcrypt
    * dotenv
    * Jest + Supertest (testing)
    * Swagger-JSdoc + swagger-UI-Express

<strong>Admin front-end</strong>

    * Node.js
    * Express
    * EJS templates
    * Bootstrap 5
    * Axios

## Architecture

```text
jan25ft-ep-ca-1-Alexander-a-a/
├─ back-end/
│  ├─ bin/
│  │  └─ www
│  ├─ middleware/
│  │  ├─ isAdmin.js
│  │  ├─ middleware.js
│  │  └─ optionalAuth.js
│  ├─ models/
│  │  ├─ brand.js
│  │  ├─ cart.js
│  │  ├─ cart_items.js
│  │  ├─ category.js
│  │  ├─ index.js
│  │  ├─ membership.js
│  │  ├─ order.js
│  │  ├─ order_items.js
│  │  ├─ products.js
│  │  ├─ roles.js
│  │  └─ users.js
│  ├─ public/
│  ├─ routes/
│  │  ├─ auth.js
│  │  ├─ brands.js
│  │  ├─ cart.js
│  │  ├─ category.js
│  │  ├─ index.js
│  │  ├─ init.js
│  │  ├─ membership.js
│  │  ├─ order.js
│  │  ├─ products.js
│  │  ├─ search.js
│  │  └─ users.js
│  ├─ services/
│  │  ├─ AuthService.js
│  │  ├─ BrandService.js
│  │  ├─ CartService.js
│  │  ├─ CategoryService.js
│  │  ├─ InitService.js
│  │  ├─ MembershipService.js
│  │  ├─ OrderService.js
│  │  ├─ ProductService.js
│  │  ├─ RoleService.js
│  │  └─ UserService.js
│  ├─ tests/
│  │  └─ ep-flow.test.js
│  ├─ views/
│  │  ├─ error.ejs
│  │  └─ index.ejs
│  ├─ .env
│  ├─ .gitignore
│  ├─ app.js
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ readme.md
│  └─ swagger.js
└─ front-end/
   ├─ bin/
   │  └─ www
   ├─ public/
   │  └─ stylesheets/
   │     ├─ brandTable.css
   │     ├─ categoryTable.css
   │     ├─ error.css
   │     ├─ membershipDetails.css
   │     ├─ membershipTable.css
   │     ├─ membershipUpdate.css
   │     ├─ navbar.css
   │     ├─ newForms.css
   │     ├─ orderDetails.css
   │     ├─ orderTable.css
   │     ├─ orderUpdate.css
   │     ├─ productTable.css
   │     ├─ style.css
   │     ├─ update.css
   │     ├─ userTable.css
   │     └─ userUpdate.css
   ├─ routes/
   │  ├─ auth.js
   │  ├─ brands.js
   │  ├─ categories.js
   │  ├─ index.js
   │  ├─ membership.js
   │  ├─ orders.js
   │  ├─ products.js
   │  └─ users.js
   ├─ views/
   │  ├─ partials/
   │  ├─ brands.ejs
   │  ├─ brands-new.ejs
   │  ├─ brands-edit.ejs
   │  ├─ categories.ejs
   │  ├─ categories-new.ejs
   │  ├─ categories-edit.ejs
   │  ├─ error.ejs
   │  ├─ index.ejs
   │  ├─ login.ejs
   │  ├─ membership.ejs
   │  ├─ membership-details.ejs
   │  ├─ membership-edit.ejs
   │  ├─ orders.ejs
   │  ├─ order-details.ejs
   │  ├─ order-edit.ejs
   │  ├─ products.ejs
   │  ├─ products-new.ejs
   │  ├─ products-edit.ejs
   │  ├─ users.ejs
   │  ├─ user-details.ejs
   │  └─ user-edit.ejs
   ├─ test/
   ├─ .env
   ├─ .gitignore
   ├─ app.js
   ├─ package-lock.json
   ├─ package.json
   └─ readme.md
```

## Getting Started

<strong>Prerequisites</strong>

    * Node.js
    * npm
    * MySQL server

<strong>Clone and install</strong>

```text
git clone https://github.com/noroff-backend-1/jan25ft-ep-ca-1-Alexander-a-a
cd back-end
npm install

cd ../front-end
npm install
```

<strong>Environment Variables</strong>

Create a .env file in back-end/

```text
ADMIN_USERNAME = <your-db-user>
ADMIN_PASSWORD = <your-db-password>
DATABASE_NAME = examdb
DIALECT = mysql
DIALECTMODEL = mysql2
PORT = 3000
HOST = localhost
JWT_SECRET = <random-long-string>
JWT_EXPIRES_IN = 2h
BCRYPT_ROUNDS = 10
```

Create a .env in the front-end/

```text
PORT=3001
API_BASE_URL=http://localhost:3000
```

## Database & Seeding

1. Create the database in MySQL:

```sql
CREATE DATABASE examdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Start the back-end (Sequelize will sync models):

```text
cd back-end
npm start
```

3. Seed the db by doing a POST req in Postman (or similar):

```text
POST http://localhost:3000/init
```

    Only run this once on a fresh database. It will:
        * Create default roles and memberships
        * Create the initial Admin user(Admin/P@ssword2023)
        * Import the Noroff products into the database
        * If ran again it wont work since the database is already seeded

4. Start front-end:
```text
cd front-end
npm install
npm start
```


## API Overview

Base URL:

- `http://localhost:3000`

Auth:

- `POST /auth/register` - Register new user
- `POST /auth/login` - Login using username/email + password, returns JWT and user data

Products:

- `GET /products` - Get all products (non-deleted)
- `GET /products/:id` - Get a single product by ID including brand and category names

- `POST /products` (Admin) - Create product
- `PUT /products/:id` (Admin) - Update product
- `DELETE /products/:id` (Admin) - Soft delete product

Categories:

- `GET /category` - Get all categories
- `GET /category/:id` - Get category by ID 

- `POST /category` (Admin) - Create category
- `PUT /category/:id` (Admin) - Update category
- `DELETE /category/:id` (Admin) - Delete category (fails if category has products)

Brands:

- `GET /brands` - Get all brands
- `GET /brands/:id` - Get brand by ID

- `POST /brands` (Admin) - Create brand
- `PUT /brands/:id` (Admin) - Update brand
- `DELETE /brands/:id` (Admin) - Delete brand

Cart:

(Authenticated user)

- `GET /cart` - Get current users cart with items
- `POST /cart/items` - Add product to cart
- `POST /cart/checkout/now` - Checkout the current cart: create a order + order items, apply membership discount, update stock and empty the cart
- `DELETE /cart/items` - Removes item from users cart by product ID

- `DELETE /cart/:id/clear` (Admin) - Admin can delete cart for user

Order:

- `GET /order` - Get current users orders
- `GET /order/:id` (User/Admin) - Get order by ID 
    * Normal user: can only see own orders
    * Admin: can view any order

- `GET /order/admin` (Admin) - Get all orders
- `POST /order` (User) - Create order from current users cart
- `PUT /order/:id` (Admin) - Update order status

Membership:

(Admin only)

- `GET /membership` (Admin) - Get all memberships
- `GET /membership/:id` (Admin) - Get membership by ID
- `PUT /membership/:id` (Admin) - Update discountPercent