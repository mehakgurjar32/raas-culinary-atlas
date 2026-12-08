# RAAS System Architecture

## Overview
RAAS ("Every Flavour Has a Homeland") is structured as a decoupled full-stack application:

1. **Frontend (`frontend/`)**: Next.js App Router + TypeScript + Tailwind CSS + Framer Motion + Leaflet GeoJSON Atlas + Socket.IO Client.
2. **Backend API (`backend/`)**: Express.js + TypeScript + Mongoose ODM + Zod Validation + JWT & Cookie Auth + Socket.IO Real-Time Server.
3. **Background Workers (`workers/`)**: BullMQ/Redis workers for AI corpus audits, order monitoring, and notification digests, with an in-process local fallback when `REDIS_URL` is absent.
4. **Database**: MongoDB (Atlas or local `mongod`) with 23 Mongoose collections, `2dsphere` geospatial indexes, compound indexes, and text indexes.

## Key Engineering Decisions
- **Topology-Aware Transactions**: `withOptionalTransaction` inspects MongoDB `hello` metadata to run true ACID `ClientSession` transactions on MongoDB Atlas / Replica Sets while executing safely on local standalone `mongod` during development.
- **Authentic GeoJSON Atlas**: Uses genuine 36-unit administrative boundaries of India's 28 States and 8 Union Territories (`frontend/public/geo/india-states.geojson`) rendered with Leaflet.
- **Epistemic Historical Transparency**: Dishes and Food Chronicles link to `sources` tagged as `documented_historical_fact`, `academic_research`, `oral_tradition`, `popular_legend`, or `community_contributed`.
- **Honest External Integration Fallbacks**: Every third-party API (Gemini/OpenAI, Razorpay, Cloudinary, Google OAuth, SMTP, Redis) checks environment variables at runtime and exposes clean development fallbacks without fabricating live external confirmations.
