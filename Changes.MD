# FridgePolice — Changes.md

## What This App Does
FridgePolice is a shared fridge tracking prototype. Roommates can add food items, request portions, approve requests, and mark items as eaten. The app handles four real-world failure scenarios that break a basic happy-path implementation.

---

## Scenario 1 — Concurrency Collision (Double Booking)
**Problem:** Two users request the last 25% of pizza simultaneously. Both succeed. The app promises food that doesn't exist.

**Fix:** When a request is submitted, the item's quantity is reduced immediately and atomically inside a single `setItems` state update before the request is created. This means the second request sees the already-reduced quantity and is blocked if there isn't enough remaining. No two requests can consume the same portion.

---

## Scenario 2 — Spoilage Ghost (Stale State)
**Problem:** A portion is approved but never eaten. The food spoils. The app still shows it as pending forever.

**Fix 1 — Expiry Timestamps:** Every request gets an `expiresAt` timestamp (24 hours from creation). The "Run Expiry Check" button simulates a background job that finds expired requests, cancels them, and returns the reserved quantity to the item.

**Fix 2 — Mark as Spoiled:** Any item can be manually marked as spoiled. This sets quantity to 0 and cancels all pending/approved requests for that item.

---

## Scenario 3 — Identical Item Bug (Identity Ambiguity)
**Problem:** Two identical ketchup bottles are logged. The app can't tell them apart.

**Fix:** Every item gets a unique UUID on creation using `generateId()`, regardless of name. The dropdown for requests shows both the name AND the unique ID so the user can select the correct bottle. Even if the names are identical, the system tracks them as separate records.

---

## Scenario 4 — Phantom Eater (Reality Desync)
**Problem:** The app says OJ exists. The OJ is gone. Someone drank it without logging it.

**Fix:** The "Mark as Missing" button on any item allows a roommate to correct the inventory. It sets the item's quantity to 0, marks it as "missing", and cancels any active requests — syncing the app back to physical reality.

---

## Engineering Decisions
- No database needed: all state is managed with React `useState`
- Unique IDs solve identity ambiguity without any extra infrastructure
- Atomic state updates in React prevent race conditions in the single-threaded JS environment
- Expiry logic is deliberately simple — in production this would be a cron job