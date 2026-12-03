# ShoeStore Frontend

React storefront and admin panel for the ShoeStore platform. The customer store is served at `/`, the admin panel at `/admin`.

## Tech stack

React, Vite, React Router, Tailwind CSS, Axios, TanStack React Query, React Hook Form, Zod, React Hot Toast, Lucide and React Icons.

## Pages

**Store:** Home (banners, gender cards, categories, new arrivals), product listing with filters, product detail (gallery with zoom, color and size picker), cart, wishlist, addresses, checkout (coupon, COD or Razorpay), orders (details, invoice, cancel), profile, help and policy pages.

**Admin:** login, dashboard, categories, products (images and variants), low stock, users, banners, coupons, orders.

## Getting started

```bash
npm install
npm run dev
```

Create a `.env` file:

```text
VITE_API_URL=http://localhost:8081
```

Open http://localhost:5173 (store) and http://localhost:5173/admin/login (admin).
Restart `npm run dev` after changing `.env`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build in `dist` |
| `npm run preview` | Preview the production build |

## Project structure

```text
src
├── app (router, queryClient)
├── api (axios clients and API functions)
├── components (common, products, store)
├── context (AuthContext for customers)
├── layouts (StoreLayout, AdminLayout)
├── pages (admin, auth, store)
├── utils (auth, razorpay, invoice)
└── styles
```

The admin token is stored as `token` and the customer token as `userToken`, so the two logins do not clash.

## Deployment (Vercel)

1. Push the repo to GitHub (do not commit `.env`).
2. Import in Vercel, framework Vite, build `npm run build`, output `dist`.
3. Set `VITE_API_URL=<your backend URL>` (no trailing slash) and redeploy after any change.
4. Add `vercel.json` so deep links work on refresh:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

5. Put the Vercel URL in the backend's `FRONTEND_URL` for CORS.

## Test payments

Razorpay test mode: card `4111 1111 1111 1111`, any future expiry and CVV, or UPI `success@razorpay`.

## Roadmap

Mobile polish, reviews, avatar upload, tests.
