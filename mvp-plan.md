# MVP Plan: CanvassTrack — Door Hanger Campaign Platform

## Description
A polished SaaS canvassing platform where admins draw map zones for campaigns, track workers via GPS, review photo proof submissions, and automate per-flyer Stripe payouts.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Campaign Map Builder — draw polygon target zones on an interactive Mapbox map with live home count estimate and cost projection
2. Admin Operations Dashboard — real-time worker location pins on map, campaign progress cards, earnings summary, and live activity feed
3. Worker Mobile View — Uber Driver-style mobile interface showing assigned campaign zone, pending/completed houses, and camera upload for proof photos
4. Photo Proof Gallery — submission review panel with GPS-tagged proof photos, timestamps, and approve/reject workflow to trigger payouts
5. Stripe Wallet UI — business wallet with balance, auto-reload toggle, and worker payout cards showing pending/paid balances with transaction history

## Pages
- Landing
- Login
- AdminDashboard
- CampaignCreate
- CampaignDetail
- WorkerMobileView
- ProofReview
- Wallet

## API Endpoints
- GET /api/campaigns
- POST /api/campaigns
- GET /api/campaigns/:id
- PATCH /api/campaigns/:id/status
- GET /api/workers
- POST /api/workers
- GET /api/workers/:id/location
- POST /api/workers/:id/location
- GET /api/submissions
- POST /api/submissions
- PATCH /api/submissions/:id/approve
- GET /api/wallet/balance
- GET /api/wallet/transactions
- POST /api/payouts/trigger

## Data Models
### Campaign
Fields: id, name, polygon, pricePerFlyer, estimatedHomes, status, startDate, endDate, flyerUrl, instructions, createdAt

### Worker
Fields: id, name, email, phone, stripeAccountId, pendingBalance, paidBalance, status, createdAt

### Assignment
Fields: id, campaignId, workerId, status, acceptedAt, completedAt

### Submission
Fields: id, assignmentId, workerId, campaignId, photoUrl, lat, lng, address, status, payoutAmount, submittedAt

### Transaction
Fields: id, type, amount, workerId, campaignId, stripePaymentId, status, createdAt
