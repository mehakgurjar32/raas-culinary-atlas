# RAAS REST API & Socket.IO Documentation

Base URL: `http://localhost:5000/api`

## Authentication (`/api/auth`)
- `GET /providers` — Reports configured integrations (Google OAuth, SMTP, Cloudinary, Razorpay, LLM, Redis).
- `POST /register` — Create Explorer / Restaurant Owner / Local Contributor account + Food Passport.
- `POST /login` — Authenticate with email/username & password (sets HTTP-only cookie + returns JWT).
- `POST /logout` — Clear auth cookie.
- `GET /me` — Current authenticated user.
- `POST /verify-email`, `POST /forgot-password`, `POST /reset-password`.
- `GET /google`, `GET /google/callback` — Real Google OAuth 2.0 when credentials are configured.

## Users & Passport (`/api/users`)
- `GET /profile`, `PATCH /profile`
- `GET /addresses`, `POST /addresses`, `DELETE /addresses/:id`
- `POST /saved` — Toggle bookmarks.
- `POST /explore-visit` — Records visit & mints Food Passport stamps.
- `GET /notifications`, `PATCH /notifications/read`

## Atlas & Culinary Heritage (`/api/atlas`)
- `GET /search?q=...` — Global autocomplete across states, cities, districts, dishes, kitchens, ingredients.
- `GET /states`, `GET /states/:slug`
- `GET /cities`, `GET /cities/:slug`
- `GET /dishes`, `GET /dishes/:slug`
- `GET /stories`, `GET /ingredients`, `GET /ingredients/:slug`, `GET /seasonal`, `GET /sources`

## Restaurants & Owner Portal (`/api/restaurants`)
- `GET /` — Search, filter, and `$geoNear` nearby geospatial query (`?lat=...&lng=...&radiusKm=...`).
- `GET /:slug` — Restaurant detail, live menu, and reviews.
- `POST /reviews` — Submit review (auto-verifies purchase if customer has a delivered order).
- `GET /owner/dashboard`, `POST /owner/register`, `POST /owner/:restaurantId/menu`, `PATCH /owner/menu/:menuItemId`.

## Cart, Checkout & Orders (`/api/orders`)
- `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:index`, `DELETE /cart`
- `POST /checkout/prepare` — Enforces delivery/pickup availability & initializes Razorpay or Dev Sandbox payment.
- `POST /checkout/confirm` — Verifies payment signature, prevents duplicates via `idempotencyKey`, creates order & notifies kitchen via Socket.IO.
- `GET /`, `GET /:id`, `POST /:id/cancel`, `PATCH /:id/status`

## Swaad AI (`/api/swaad`)
- `POST /chat` — Executes tool calls & RAG retrieval over MongoDB; returns reply, tool traces, citations, and structured cards.
- `GET /conversations`, `GET /conversations/:id`

## Community, Trails & Passport (`/api/community`)
- `GET /trails`, `GET /trails/:slug`, `POST /trails`
- `GET /passport`, `GET /contributors`
- `GET /posts`, `POST /posts`, `POST /posts/:id/like`, `GET /posts/:id/comments`, `POST /posts/:id/comments`, `POST /posts/:id/report`, `POST /users/:targetId/follow`

## Admin (`/api/admin`) — Requires `admin` role
- `GET /stats`, `GET /queues`, `GET /users`, `PATCH /users/:id`
- `POST /cities`, `POST /dishes`, `POST /sources`, `POST /stories`, `PATCH /stories/:id`
- `PATCH /restaurants/:id/verify`, `PATCH /menu/:id/moderate`, `PATCH /posts/:id/moderate`, `PATCH /reviews/:id/moderate`, `PATCH /contributors/:id/verify`

## Socket.IO Events
- Client rooms: `join:user`, `join:order`, `join:restaurant`
- Server events: `order:created`, `order:status_updated`, `notification:new`, `order:change_stream`
