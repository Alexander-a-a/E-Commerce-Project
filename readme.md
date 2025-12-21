# EP E-Commerce Exam Project

Full-stack e-commerce exam project built with Node.js / Express / Sequelize /
MySQL and Admin front-end in Express + EJS + Bootstrap.

The system exposes a REST API for users and an admin-only interface for managing products, brands, categories, users, orders and memberships.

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
13. [NOTES and CLARIFICATIONS](#notes-and-clarifications)
14. [REFERENCES](#references)

## Project Overview

This project is an exam assignment implementation of a e-commerce
backend API with:

- Products, brands and categories
- Shopping cart and orders
- Membership levels with discounts and automatic upgrades
- Role-based access (Admin/User) with JWT authentication
- A separate Admin front-end for managing the system

the Admin front-end only uses the public API endpoints (no direct DB/Sequelize usage) as required by the brief.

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

* Node.js: v22.17.1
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
- Create default roles and memberships
- Create the initial Admin user(Admin/P@ssword2023)
- Import the Noroff products into the database
- If ran again it wont work since the database is already seeded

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

- `GET /products` - Get all products (non-deleted) for users and guests but includes deleted if user is admin
- `GET /products/:id` - Get a single product by ID including brand and category names

- `POST /products` (Admin) - Create product
- `PUT /products/:id` (Admin) - Update product
- `DELETE /products/:id` (Admin) - Soft delete product

- `GET /products/deleted` (Admin) - Shows only deleted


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
- `DELETE /brands/:id` (Admin) - Delete brand (fails if brand has products)

Cart:

(Authenticated user)

- `GET /cart` - Get current users cart with items
- `POST /cart` - Add product to cart if same product is added again it increases quantity 
    - Body: `productId`, `quantity`
- `POST /cart/checkout/now` - Checkout the current cart: create an order + order items, apply membership discount, update stock and empty the cart
- `DELETE /cart` - Removes item from users cart by product ID in request body
    - Body: `productId`

- `DELETE /cart/:userId/clear` (Admin) - Admin can clear cart for user

Order:

- `GET /order` - Get current users orders
- `GET /order/:id` (User/Admin) - Get order by ID 
    * Normal user: can only see own orders
    * Admin: can view any order

- `GET /order/admin` (Admin) - Get all orders
- `PUT /order/:id` (Admin) - Update order status
    - Body: `status`

Membership:

(Admin only)

- `GET /membership` (Admin) - Get all memberships
- `GET /membership/:id` (Admin) - Get membership by ID
- `PUT /membership/:id` (Admin) - Update discountPercent
    - Body: `discountPercent`

Users:

(Admin only)

- `GET /users` (Admin) - Get all users
- `GET /users/:id` (Admin) - Get user by ID
- `PUT /users/:id` (Admin) - Update user role (roleName)
    - Body: `roleName`

Search: 

- `POST /search` - Search for products by:
    * partial <strong>name</strong> (LIKE)
    * exact <strong>brand name</strong>
    * exact <strong>category name</strong>
    - hides soft-deleted for users and guests but shows for admin

Init/Seeding

- `POST /init` - initializes the database with products, categories and brands form the Noroff API
    - Only run on a fresh DB. Returns 400 if already initialized

Docs:

- `/doc` - Swagger UI
- `/doc.json` - Raw JSON

The Swagger docs include:

* All main resources: Auth, Users, Products, Categories, Brands, Cart, Orders, Membership, Search, Init
* HTTP methods, URLs, request/response bodies and status codes
* Security scheme using `bearerAuth` (JWT) for protected routes

* **Behavior**
    * Guests/normal users: search returns only non-deleted products
    * Admins (with JWT with roleName <strong>Admin</strong>) can search everything including deleted products


## Authentication & Authorization

* JWT is used in the `Authorization` header:

```text
Authorization: Bearer <token>
```
* On login (`POST /auth/login`), the API returns:
    * `token`
    * `tokenType` (Bearer)
    * `expiresIn`
    * basic user data (id, email, username, roleName)

* Middleware:
    * `middleware.js` - `isAuth` for protected routes
    * `isAdmin.js` - checks decoded JWT for `roleName === Admin`
    * `optionalAuth` - checks if the user is registered or not 

## Soft Delete & Membership Logic

* Users have:
    * `membershipId` → related `Membership`
    * `totalItemsPurchased` counter

* On checkout (`createOrderFromCart` in `OrderService`)
    * Stock is validated.
    * `totalBeforeDiscount` = sum of `quantity * priceAtPurchase`
    * `discountPercent` is read from the users current membership.
    * `discountAmount` and `totalAfterDiscount` are calculated and rounded to two decimals.
    * `membershipAtPurchase` is stored on the order.

* After order: 
    * `totalItemsPurchased` is increased.
    * New membership level:
        * `<= 15` items → Bronze
        * `> 15 && < 30` → Silver
        * `>= 30` → Gold
    * User is updated to a new membershipId, so future orders use the new discount.

(Discount percentages are configurable via the database.)

## Testing

Tests are implemented using <strong>Jest</strong> and <strong>Supertest</strong>.

<strong>How to run tests</strong>

```text
cd back-end
npm test
```

This runs `tests/ep-flow.test.js`, which performs a full CRUD flow:

1. Create `TEST_CATEGORY`
2. Create `TEST_BRAND`
3. Create `TEST_PRODUCT` using those brand/category IDs
4. Get `TEST_PRODUCT` by ID with brand & category names included
5. Rename `TEST_CATEGORY → TEST_CATEGORY2`
6. Rename `TEST_BRAND → TEST_BRAND2`
7. Get `TEST_PRODUCT` again and verify category/brand names updated
8. Soft-delete `TEST_PRODUCT`

The test logs into the API as the Admin user to obtain a JWT and uses Supertest to send HTTP requests directly to the Express `app` instance, interacting with the real database.

Note: 
    - The API server does not need to be started separately when running tests.
    - The test is written to be <strong>id-agnostic</strong>. It uses the IDs returned from the create endpoints instead of hard-coding the IDs.
    - The test expects the database to be free of existing `TEST_CATEGORY2` / `TEST_BRAND2` records. Re-running the test without cleaning up previous test data may fail due to unique name constraints. If you manually clean up the test data, note that brands/categories cannot be deleted while products reference them.
    
    - The integration tests are designed to run against a fresh database state; results may differ on a reused database due to existing records and unique constraints.



## Admin Front-end

Base URL (local):

* `http://localhost:3001`


<strong>How to run</strong>

```text
cd front-end
npm start
```

<strong>Behavior</strong>

* Only <strong>Admin</strong> users can log in.
* The front-end uses `API_BASE_URL` to talk to the back-end via Axios.
* Views are rendered using <strong>EJS</strong> and styled with <strong>Bootstrap 5</strong>.

Screens/sections:

* **Login**
    * `GET /auth/login` - Admin login page
    * `POST /auth/login` - Logs in via the API and stores the JWT in a httpOnly cookie

* **Products**
    * List all products
    * Create product
    * Edit product
    * Soft delete product
    * Search by name / brand / category

* **Categories** 
    * List all categories
    * Create category
    * Edit category
    * Delete category (fails if category has products)

* **Brands** 
    * List all brands
    * Create brand
    * Edit brand
    * Delete brand (fails if brand has products)

* **Orders**
    * List all orders
    * View order details
    * Update order status

* **Users** 
    * List all users
    * View user details
    * Update user roles (Admin/User)

* **Memberships** 
    * View all memberships
    * View membership details
    * Update membership `discountPercent`

* **Session handling**
    * If the JWT is missing/invalid/expired, the front-end clears cookies and redirects to `/auth/login`.


## Known limitations & Future Improvements
- No full customer-facing storefront (only Admin front-end is implemented).
- Pagination for large product/order/user list could be added.
- Email confirmation / password reset flow not implemented.
- More tests could be added (negative paths, auth failures)

## NOTES and CLARIFICATIONS

- The project uses the term **Users** instead of **Customers**. This was approved by the course teacher Frederick Johannes Botha (permission granted via Teams on 05.12 at 15:09).

## REFERENCES

This project was completed as my own work. The following external resources/tools were used for support:

- **ChatGPT** - Used for explanations and troubleshooting during development (e.g. debugging Express/Axios issues, improving error handling patterns, Swagger documentation, refining README architecture and minor assistance with EJS/CSS markup). All final code was reviewed, adapted, and implemented by me.

- **MDN Web Docs** - Used as reference for JavaScript, HTML and CSS.

- **Sequelize documentation** - Used as reference for model definitions, associations, and queries.

- **MySQL documentation** - Used as reference for database setup and SQL queries.