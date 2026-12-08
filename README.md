<<<<<<< HEAD
# RAAS – The Culinary Atlas of India

**Tagline:** *Every Flavour Has a Homeland.*

RAAS is a full-stack Indian culinary discovery, heritage storytelling, interactive geographic atlas, AI travel/food companion (**Swaad**), restaurant discovery, and real food ordering platform built with **Next.js (App Router)**, **Express + TypeScript**, **MongoDB + Mongoose**, **Socket.IO**, **Framer Motion**, and **Leaflet GeoJSON**.

---

## Project Structure

```
MongoDB_proj/
  frontend/       # Next.js 15 App Router + React 19 + Tailwind v4 + Framer Motion + Leaflet
  backend/        # Express + TypeScript + Mongoose (23 collections) + Socket.IO + Vitest
  workers/        # Background workers (BullMQ/Redis with local in-process fallback)
  docs/           # Architecture, database schema, and API docs
  docker-compose.yml
  package.json
```

---

## Prerequisites
- Node.js 20+ (tested on Node v24.20)
- MongoDB running locally (`mongodb://localhost:27017/raas`) **or** a MongoDB Atlas URI (`MONGODB_URI`)
- Optional for full production integrations: Gemini/OpenAI API key, Razorpay keys, Cloudinary keys, Google OAuth keys, SMTP, Redis (`backend/.env.example`)

---

## Quick Start (Local Development)

1. **Configure Environment Files**
   - Review `backend/.env` (created from `backend/.env.example`)
   - Review `frontend/.env` (created from `frontend/.env.example`)

2. **Install Dependencies**
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   npm --prefix workers install
   ```

3. **Seed the Database (36 States/UTs, 30 Cities, Dishes, Stories, Sample Kitchens, Trails)**
   ```bash
   npm run seed
   ```

4. **Start Backend & Frontend**
   ```bash
   # Terminal 1 — Backend API + Socket.IO (http://localhost:5000)
   npm run dev:backend

   # Terminal 2 — Next.js Frontend (http://localhost:3000)
   npm run dev:frontend

   # Optional Terminal 3 — Background Workers
   npm run dev:workers
   ```

5. **Run Automated Tests & Typechecks**
   ```bash
   npm run test:backend
   npm run typecheck
   npm run build:frontend
   ```

---

## Seeded Demo Accounts
| Role | Email | Password |
| :--- | :--- | :--- |
| **Explorer** | `explorer@raas.in` | `RaasVoyager123!` |
| **Restaurant Owner** | `owner@raas.in` | `RaasKitchen123!` |
| **Local Contributor** | `contributor@raas.in` | `RaasChronicler123!` |
| **Admin** | `admin@raas.in` | `RaasAdmin123!` |

*(You can also click the quick-fill buttons on `/login`.)*

---

## Integration & Fallback Transparency
When optional third-party API keys are not configured in `.env`:
- **Swaad AI**: Uses **MongoDB Local Knowledge & Tool Engine** (real MongoDB queries, RAG citations, cart mutations) rather than fake scripted answers. Add `GEMINI_API_KEY` for Gemini Function Calling synthesis.
- **Payments**: Uses an explicitly-labeled **Development Sandbox Payment Flow** (`dev_sandbox`). Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` for live Razorpay HMAC-verified checkout.
- **Maps**: Uses genuine **36-unit India GeoJSON boundaries** with Leaflet + OpenStreetMap/CARTO Voyager tiles (zero API key required). Add `NEXT_PUBLIC_MAPBOX_TOKEN` for Mapbox tiles.
- **Media Uploads**: Stores validated image uploads locally in `backend/uploads/`. Add `CLOUDINARY_*` keys for Cloudinary CDN storage.
- **Workers & Email**: Falls back to in-process intervals and development console/response preview URLs when `REDIS_URL` or `SMTP_HOST` are unset.
- **Sample Data Notice**: Curated demonstration restaurants are explicitly flagged `isSampleData: true` (`Sample Curated Data`) so sample listings are never misrepresented as verified real-world businesses.
=======
# raas-culinary-atlas
An interactive culinary discovery platform celebrating India's regional cuisines, food heritage, cultural stories, restaurant discovery, and AI-powered food recommendations.
>>>>>>> 463493207bb536c2aa279ae0d95aa35943b83604
