# ShoeStore Backend

REST API for the ShoeStore e-commerce platform: admin panel, product catalog with Cloudinary images, variant-wise stock, cart, orders, coupons, banners and Razorpay payments.

## Tech stack

- Java 17, Spring Boot 4.1.1 (Spring MVC)
- Spring Data MongoDB (MongoDB Atlas)
- Spring Security + JWT (BCrypt passwords, roles: ADMIN / USER)
- Bean Validation, Lombok, Maven
- Cloudinary (image storage), Razorpay (test mode payments)
- Springdoc OpenAPI (Swagger), Spring Boot Actuator

## Features

**Admin**
- JWT login, protected `/api/v1/admin/**` routes
- Categories, products (max 5 images, primary image, reorder), variants (color, size, SKU, stock), low-stock list
- Banners with start/end dates, coupons (percent/flat, first-order only, usage limits)
- Orders list and status updates, dashboard stats, users list

**Customer**
- Register / login, profile update
- Public product listing (search, filters, sort, pagination), product detail by slug
- Cart, wishlist, addresses
- Checkout with coupon, COD or Razorpay, order history, cancel with stock and coupon restore, refund for paid orders

## Project structure

```text
src/main/java/com/shoestore_backend
├── address, auth, banner, cart, category, cloudinary
├── common (config, exception, response)
├── coupon, dashboard, order, payment
├── product, user, wishlist
└── ShoestoreBackendApplication.java
```

## Prerequisites

- JDK 17, Maven 3.9+
- MongoDB Atlas cluster (Network Access must allow your IP)
- Cloudinary account (API key needs a role with upload permission)
- Razorpay account in Test Mode

## Configuration

Secrets are never committed. Create `src/main/resources/application-local.properties` (gitignored):

```properties
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/shoestore?retryWrites=true&w=majority
MONGODB_DB=shoestore

JWT_SECRET=<random string, at least 32 characters>
ADMIN_EMAIL=admin@shoestore.com
ADMIN_PASSWORD=<strong password>

CLOUDINARY_CLOUD_NAME=<cloud name>
CLOUDINARY_API_KEY=<key>
CLOUDINARY_API_SECRET=<secret>

RAZORPAY_KEY_ID=<rzp_test_...>
RAZORPAY_KEY_SECRET=<secret>
```

Optional: `FRONTEND_URL` (default `http://localhost:5173`), `PORT` (default `8081`), `RAZORPAY_WEBHOOK_SECRET`, `SWAGGER_ENABLED`.

## Run locally

```bash
mvn spring-boot:run
```

- Health: http://localhost:8081/actuator/health
- Swagger: http://localhost:8081/swagger-ui.html

The default admin (from `ADMIN_EMAIL` / `ADMIN_PASSWORD`) is created automatically on first start if it does not exist.

## Build and Docker

```bash
mvn clean package -DskipTests
docker build -t shoestore-backend .
docker run -p 8080:8080 --env-file .env shoestore-backend
```

## Main API endpoints

| Area | Endpoint |
|---|---|
| Auth | `POST /api/v1/auth/admin/login`, `/auth/login`, `/auth/register` |
| Public catalog | `GET /api/v1/products`, `/products/{slug}`, `/categories`, `/banners`, `/coupons/available` |
| Customer | `/api/v1/user/cart`, `/wishlist`, `/addresses`, `/checkout/preview`, `/orders`, `/payments/create`, `/payments/verify`, `/profile` |
| Admin | `/api/v1/admin/categories`, `/products` (+ `/images`, `/variants`), `/banners`, `/coupons`, `/orders`, `/users`, `/dashboard/stats` |

Response format:

```json
{ "success": true, "message": "...", "data": {}, "timestamp": "..." }
```

Errors return `success: false` with `message` and `errorCode`. Stack traces are never exposed.

## Deployment (Render, Docker)

1. Push the repo to GitHub (make sure `application-local.properties` is not tracked).
2. Render, New Web Service, runtime Docker, health check path `/actuator/health`.
3. Add the environment variables above, plus `SPRING_PROFILES_ACTIVE=prod`, `SWAGGER_ENABLED=false`, `FRONTEND_URL=<your Vercel URL>`.
4. In Atlas Network Access allow `0.0.0.0/0` (Render IPs change).

The free Render plan sleeps after inactivity, so the first request can take 30-60 seconds.

## Security notes

- Passwords are hashed with BCrypt; the JWT secret comes from the environment.
- CORS allows only `FRONTEND_URL`.
- Never commit `.env` or `application-local.properties`. Rotate any key that was shared publicly.
- Razorpay payments are marked PAID only after server-side signature verification.

## Roadmap

- Email verification / OTP, password reset
- Reviews and ratings, returns workflow
- Seasonal campaigns, avatar upload
- Unit and integration tests, CI pipeline
