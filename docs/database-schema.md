# RAAS MongoDB Database Schema

All 23 collections in MongoDB (`raas` database):

1. `users` — Accounts, roles (`explorer`, `restaurant_owner`, `local_contributor`, `admin`), preferences, exploration history, followers.
2. `states` — All 28 Indian States & 8 Union Territories with coordinates, culinary identity, pantry, seasons, and festivals.
3. `cities` — Indian heritage cities and international Beyond Borders hubs (`2dsphere` index on `location`).
4. `districts` — District-level produce and regional dishes referencing `states` and `cities`.
5. `dishes` — Detailed regional dishes across 11 categories, dietary/allergen tags, `sources` refs, and `historicalVerificationStatus`.
6. `foodStories` — Verified editorial food chronicles tagged by `epistemicClassification` and `verificationStatus`.
7. `ingredients` — Regional pantry ingredients, botanical names, seasonality, and state usages.
8. `restaurants` — Kitchen profiles (`2dsphere` index on `location`, explicit `isSampleData`, `verificationStatus`, `deliveryAvailable`, `pickupAvailable`).
9. `menuItems` — Restaurant-linked dishes with variations, add-ons, availability, and moderation state.
10. `carts` — Persistent MongoDB shopping carts per user enforcing single-restaurant consistency.
11. `orders` — Order records with itemized totals, status timeline, cancellation policy, and unique `idempotencyKey`.
12. `payments` — Razorpay or `dev_sandbox` payment intents, HMAC signature verification flags, and `order` references.
13. `addresses` — User delivery addresses (`2dsphere` coordinates).
14. `reviews` — Verified-purchase-aware dish & restaurant reviews.
15. `foodTrails` — Curated and user-authored walking/driving multi-stop culinary routes.
16. `foodPassports` — User digital passports with unlocked stamps, visited cities/states, tried dishes, and culinary rank.
17. `communityPosts` — Food Diaries, Dadi Nani's Kitchen heirlooms, and Forgotten Flavours posts with likes & moderation flags.
18. `comments` — Threaded comments on community posts.
19. `aiConversations` — Persistent Swaad AI threads, tool calls, citations, and consented dietary preferences.
20. `notifications` — Persisted user & owner alerts synced with Socket.IO.
21. `sources` — Historical citations and reliability notes.
22. `contributors` — Verified regional chroniclers and culinary historians.
23. `savedItems` — Compound-unique user bookmarks across dishes, cities, restaurants, trails, posts, and ingredients.
