# E-Commerce Backend API

A RESTful backend for a single-vendor e-commerce platform built using Node.js, Express.js, and PostgreSQL. The application focuses on relational database design, transactional consistency, concurrency control, secure authentication, and inventory management.

## Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication using HTTP-only cookies.
- Password hashing using bcrypt.
- Role-based access control (RBAC) for customers and administrators.

### Product and Inventory Management
- Hierarchical product categories.
- Product management with multiple variants.
- Variant-level pricing, SKU, and inventory management.
- Flexible product attributes using PostgreSQL JSONB.
- Product searching, filtering, and pagination.
- Stock validation and database-level integrity constraints.

### Shopping Cart
- Persistent user-specific shopping carts.
- Add, update, and remove cart items.
- Atomic cart item upserts.
- Quantity and stock availability validation.

### Checkout and Order Management
- Transactional checkout and order creation.
- Row-level locking to prevent race conditions and overselling during checkout.
- Atomic inventory updates during order placement.
- Product, variant, price, and delivery address snapshots for historical accuracy.
- Customer order history.
- Admin-controlled order dispatch and delivery.

### Payment Management
- Cash on Delivery (COD) support.
- Online payment record creation.
- Payment status tracking.
- COD payment confirmation upon successful delivery.

### Testing and Validation
- Request validation using Zod.
- Centralized error handling.
- PostgreSQL constraints for data integrity.
- Integration testing using Jest and Supertest.
- Manual API testing using Postman.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| PostgreSQL | Relational database |
| node-postgres (pg) | Database connectivity |
| node-pg-migrate | Database migrations |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| Jest | Testing framework |
| Supertest | HTTP integration testing |
| Neon | PostgreSQL hosting |
| Render | Backend hosting |

## Technical Highlights

### Transactional Checkout

The checkout process uses PostgreSQL transactions to ensure that order creation, payment record creation, inventory updates, and cart clearance are performed as a single atomic operation.

If any operation fails, the transaction is rolled back to maintain database consistency.

### Concurrency Control

PostgreSQL row-level locking using `SELECT FOR UPDATE` is used during checkout to prevent concurrent requests from purchasing the same limited inventory.

Stock availability is validated within the transaction before inventory is updated.

### Order Snapshots

Order items store product names, unit prices, and variant attributes at the time of purchase. Delivery addresses are also stored as snapshots.

This ensures historical order information remains accurate even when product details, prices, or customer addresses change.

### Database Integrity

The database uses primary keys, foreign keys, unique constraints, check constraints, and indexes to enforce data integrity.

Database schema changes are managed through version-controlled migrations.

### Atomic Cart Operations

PostgreSQL `INSERT ... ON CONFLICT` is used to handle existing cart items without creating duplicate records.

## Application Architecture

The application follows a layered architecture with separation of concerns:

- **Routes:** API endpoint definitions.
- **Controllers:** HTTP request and response handling.
- **Services:** Business logic and database operations.
- **Middleware:** Authentication, authorization, and error handling.
- **Validation:** Request schema validation.
- **Configuration:** Database and environment configuration.
- **Migrations:** Database schema management.

## Database Design

The application consists of the following core entities:

| Table | Responsibility |
|---|---|
| users | User accounts and roles |
| addresses | Customer delivery addresses |
| categories | Hierarchical product categories |
| products | Product information |
| product_images | Product image references |
| variants | Product variants, pricing, and inventory |
| carts | User shopping carts |
| cart_items | Products added to carts |
| orders | Order information and address snapshots |
| order_items | Purchased items and product snapshots |
| payments | Payment records and statuses |

## API Overview

All application endpoints are prefixed with `/api/v1`.

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/signup | Register a user |
| POST | /auth/login | Authenticate a user |
| POST | /auth/logout | Logout a user |
| GET | /products | Retrieve products |
| GET | /products/:id | Retrieve product details |
| POST | /admin/products | Create a product |
| PATCH | /admin/products/:id | Update a product |
| DELETE | /admin/products/:id | Delete a product |
| GET | /cart/items | Retrieve cart items |
| POST | /cart/:product_id/:variant_id | Add an item to cart |
| PATCH | /cart/items/:cart_item_id | Update cart quantity |
| DELETE | /cart/items/:cart_item_id | Remove a cart item |
| GET | /users/addresses | Retrieve customer addresses |
| POST | /users/addresses | Create an address |
| DELETE | /users/addresses/:id | Delete an address |
| GET | /orderManagement | Retrieve all orders as admin |
| GET | /orderManagement/:order_id | Retrieve order details |
| POST | /orderManagement/dispatch/:order_id | Dispatch an order |
| POST | /orderManagement/deliver/:order_id | Mark an order as delivered |

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/mohdsameer3/ecommerce-backend.git
cd ecommerce-backend
```

Install dependencies:

```bash
npm ci
```

### Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://username:password@localhost:5432/ecommerce_db
JWT_SECRET=your_jwt_secret
```

Create the PostgreSQL database before running migrations.

Never commit environment files or sensitive credentials to version control.

### Database Migrations

Apply database migrations:

```bash
npm run migrate:up
```

Create a new migration:

```bash
npm run migrate:create -- migration-name
```

### Run the Application

Development mode:

```bash
npm run dev
```

Standard startup:

```bash
npm start
```

The application will be available at:

```text
http://localhost:3000
```

### Health Check

```http
GET /health
```

Expected response:

```json
{
    "message": "Server Running",
    "status": "healthy"
}
```

## Testing

The project uses Jest and Supertest for API integration testing.

Core testing coverage includes:

- Authentication and authorization.
- Product management.
- Shopping cart operations.
- Checkout and stock validation.
- Order management.
- Invalid requests and error responses.

Configure a separate `.env.test` file with test database credentials and the required test environment variables.

Apply the migrations to the test database before running the tests.

```bash
npm test
```

## Deployment

The backend is deployed using Render, with PostgreSQL hosted on Neon.

- **Backend hosting:** Render
- **Database hosting:** Neon PostgreSQL
- **Version control:** GitHub
- **Database migrations:** node-pg-migrate
- **Secure communication:** HTTPS and PostgreSQL TLS

### Live API

```text
https://ecommerce-backend-ixw9.onrender.com/health
```

## Future Improvements

- Product image upload and management using ImageKit.
- Real payment gateway integration.
- Order cancellation and refund management.
- Advanced product and order filtering.
- Rate limiting.
- API documentation using Swagger/OpenAPI.
- Automated CI/CD pipelines.

## Key Learning Outcomes

This project was developed to gain practical experience in:

- Designing relational database schemas for real-world applications.
- Implementing RESTful APIs with structured business logic.
- Managing concurrent database operations.
- Preventing race conditions and inventory inconsistencies.
- Understanding PostgreSQL transactions and row-level locking.
- Implementing authentication and role-based authorization.
- Writing integration tests for critical business workflows.
- Deploying backend applications with managed databases.

## Author

**Mohd Sameer**

GitHub: [mohdsameer3](https://github.com/mohdsameer3)
