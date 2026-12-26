# Wedora — Wedding Services Marketplace

Wedora is a web-based wedding services marketplace that helps customers discover wedding professionals, explore services, compare prices, and submit booking requests. Vendors can create a business profile and manage the services they offer.

The project is built with React, TypeScript, Firebase, and Vite, with location-based discovery and an AI-powered wedding planning assistant.

> **Project status:** Academic / portfolio project under active development. Booking requests are stored in Firestore; the current booking flow does **not** process real payments or guarantee vendor availability.

## Contents

- [Overview](#overview)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Application architecture](#application-architecture)
- [Data model](#data-model)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [Running the project](#running-the-project)
- [Application routes](#application-routes)
- [Key workflows](#key-workflows)
- [Security and deployment notes](#security-and-deployment-notes)
- [Current limitations](#current-limitations)
- [Future improvements](#future-improvements)

## Overview

Planning a wedding involves coordinating multiple service providers, comparing offerings, and keeping track of bookings. Wedora brings these activities into one application.

It supports two main roles:

- **Customers:** Browse wedding services, search and filter listings, explore vendors, view nearby services, submit booking requests, and review completed bookings.
- **Vendors:** Register a business, maintain a public business profile, publish service listings, and manage incoming booking requests.

## Application Screenshots

The screenshots below show the main customer-facing experiences in Wedora.

### 1. Landing page
Discover Wedora's wedding marketplace and explore services around Chennai.

![Wedora landing page](docs/screenshots/01-homepage.webp)

### 2. Wedding services marketplace
Browse service cards, explore categories, compare starting prices, and sort listings.

![Wedora marketplace](docs/screenshots/02-marketplace.webp)

### 3. Location-based service discovery
Explore vendor locations on the map and discover services sorted by proximity.

![Wedora customer dashboard with map](docs/screenshots/03-location-discovery.webp)

### 4. AI wedding assistant
Ask wedding-planning questions and get recommendations grounded in marketplace listings.

![Wedora AI assistant](docs/screenshots/04-ai-assistant.webp)

## Features

### Customer experience

- Browse the public wedding-services marketplace.
- Search services by keywords and filter by category.
- Sort listings by price or newest additions.
- View service details, vendor information, and customer reviews.
- Discover services on a map using vendor/service coordinates and browser geolocation.
- Submit booking requests with a preferred date and time.
- View and cancel pending bookings.
- Leave a review for a completed booking.
- Ask the Wedora AI Assistant for wedding-planning guidance and marketplace recommendations.

### Vendor experience

- Register and sign in with a vendor account.
- Create and update a business profile.
- Select business coordinates using an interactive map.
- Add, view, edit, and delete service listings.
- Upload service images to Cloudinary.
- View incoming bookings and update their status.

### AI wedding assistant

The assistant uses an OpenRouter-powered chat endpoint for general wedding-planning questions. It also reads public vendor, service, and review data from Firestore to provide context-aware marketplace suggestions. Category-based marketplace recommendations are grounded in Wedora's stored listings rather than relying only on generated vendor names.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Build tooling | Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| Maps | Leaflet, React Leaflet, OpenStreetMap |
| Image hosting | Cloudinary |
| AI integration | OpenRouter |
| UI animation and icons | Framer Motion, React Icons |
| Deployment target | Vercel |

## Application architecture

Wedora uses a frontend-first architecture with Firebase services and a small serverless API endpoint.

```text
Customer / Vendor
       |
       v
React + TypeScript application
       |
       +--------------------> Firebase Authentication
       |
       +--------------------> Cloud Firestore
       |                        |
       |                        +-- users
       |                        +-- companies
       |                        +-- publicCompanies
       |                        +-- services
       |                        +-- bookings
       |                        +-- reviews
       |
       +--------------------> Cloudinary (service images)
       |
       +--------------------> /api/chat (Vercel serverless function)
                                  |
                                  v
                              OpenRouter API
```

- **React application:** Renders customer and vendor pages and handles client-side navigation.
- **Firebase Authentication:** Manages account registration and sign-in.
- **Cloud Firestore:** Stores profiles, listings, bookings, and reviews.
- **Cloudinary:** Hosts uploaded service images.
- **Leaflet / OpenStreetMap:** Displays vendor and service locations.
- **Serverless AI endpoint:** Keeps the OpenRouter API key on the server rather than exposing it in browser code.

Firestore is accessed through the Firebase client SDK. This means database permissions must be enforced with Firestore Security Rules; hiding a page or button in React is not a security boundary.

## Data model

The current application uses the following Firestore collections:

| Collection | Document ID | Purpose |
|---|---|---|
| `users` | Firebase Auth UID | Customer profile |
| `companies` | Firebase Auth UID | Vendor account/profile data |
| `publicCompanies` | Firebase Auth UID | Public vendor information used for discovery |
| `services` | Firestore-generated ID | Service listings published by vendors |
| `bookings` | Firestore-generated ID | Customer booking requests |
| `reviews` | Booking ID | Review associated with a booking |

### Important relationships

- A service stores `companyId`, linking it to the vendor who published it.
- A booking stores `serviceId`, `companyId`, and `userId`, linking the request to its service, vendor, and customer.
- A review stores `bookingId`, `serviceId`, `companyId`, and `userId` to associate feedback with the relevant booking.

The public vendor profile is intentionally separate from the private vendor account document. Only fields intended for public discovery should be copied into `publicCompanies`.

## Getting started

### Prerequisites

- Node.js (use a current LTS release).
- npm.
- A Firebase project with Authentication and Cloud Firestore enabled.
- A Cloudinary account and an unsigned upload preset for browser image uploads.
- An OpenRouter API key if you want to use the AI assistant.

### 1. Clone the repository

```bash
git clone https://github.com/Rathi1233/Wedora.git
cd Wedora
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Firebase

Create or select a Firebase project, enable the sign-in method used by the application (Email/Password), and create a Cloud Firestore database.

The Firebase client is initialized in:

```text
src/firebase/firebase.ts
```

Update its Firebase configuration with the settings from your Firebase project. Firebase web configuration is intended to be used by client applications; protect the database with appropriate Firestore Security Rules and never treat the web API key as authorization.

### 4. Configure environment variables

Create a local `.env.local` file in the project root:

```env
# Cloudinary unsigned upload preset used by the service image uploader
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset

# Server-side variables — do not prefix these with VITE_
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=openai/gpt-oss-20b:free
APP_URL=http://localhost:5173
```

Notes:

- Replace the Cloudinary value with the name of an **unsigned upload preset** configured in your Cloudinary account.
- Keep `OPENROUTER_API_KEY` server-side. Do not rename it to `VITE_OPENROUTER_API_KEY`; Vite exposes `VITE_*` variables to browser code.
- `OPENROUTER_MODEL` and `APP_URL` are optional; the API endpoint has defaults.
- Do not commit `.env.local` or other files containing secrets.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Running the project

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Run TypeScript project builds and create a production bundle |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

Before submitting changes, run:

```bash
npm run lint
npm run build
```

Resolve any reported errors before deploying.

## Application routes

| Route | Page |
|---|---|
| `/` | Public marketplace landing page |
| `/login` | Login |
| `/register` | Registration role selection |
| `/register/bride` | Customer registration |
| `/register/company` | Vendor registration |
| `/user/dashboard` | Customer dashboard |
| `/user/my-bookings` | Customer bookings |
| `/company/dashboard` | Vendor dashboard |
| `/company/add-service` | Add a service |
| `/company/view-services` | Manage vendor services |
| `/company/edit-profile` | Edit vendor profile |
| `/company/edit-service/:id` | Edit a service |
| `/service/:id` | Service details |
| `/booking/:id` | Create a booking request |
| `/company/bookings` | Manage incoming vendor bookings |
| `/company/:id` | Public vendor details |
| `/review/:id` | Submit a booking review |

## Key workflows

### Customer booking workflow

1. A customer browses the marketplace and opens a service.
2. The application loads the service document from Firestore.
3. The customer selects a preferred date and time.
4. The application creates a booking document with status `Pending`.
5. The vendor reviews the request and can accept or reject it.
6. A completed booking can be reviewed by the customer.

The booking screen currently displays an advance/fee estimate. It does not connect to a payment gateway, collect money, or verify payment.

### Vendor service publishing workflow

1. A vendor registers and creates a business profile.
2. The vendor selects a location on the map.
3. The vendor adds a service with its category, price, duration, description, and image.
4. The image is uploaded to Cloudinary (or an existing image URL can be supplied).
5. The service document is saved in Firestore with the vendor's `companyId` and location coordinates.
6. Customers can discover the listing in the marketplace.

### Location-based discovery

The customer dashboard can use browser geolocation and the coordinates stored with vendor/service records to calculate approximate distances and sort nearby listings. Map rendering is provided by Leaflet with OpenStreetMap tiles.

## Security and deployment notes

- Configure Firestore Security Rules to enforce authentication, customer/vendor roles, document ownership, and allowed booking/review state transitions.
- Keep the OpenRouter key in Vercel server-side environment variables. The `/api/chat` endpoint validates request shape and calls OpenRouter.
- Configure the Cloudinary upload preset with appropriate restrictions, including allowed formats and upload limits.
- Do not store private account information in `publicCompanies`.
- Client-side validation improves usability but does not replace server/database-side validation.
- If an API key was ever committed or exposed in a deployed frontend, rotate it.
- Configure the same required environment variables in Vercel for the appropriate deployment environments.

## Current limitations

This repository is actively evolving. The following should be addressed before treating the application as production-ready:

- Firestore Security Rules must be reviewed and tested against every customer and vendor workflow.
- Booking availability and overlapping booking requests need authoritative validation to prevent double booking.
- The current booking flow is a request workflow, not a completed online payment integration.
- Review ownership and one-review-per-eligible-booking constraints must be enforced in Firestore rules or trusted server logic.
- Cloudinary upload configuration must be supplied for each environment and tested with the target account.
- Add automated tests for critical authentication, listing, booking, and review flows.
- Add monitoring, rate limiting, and abuse protection for the public AI endpoint before broad production use.

## Future improvements

- Integrate a payment provider with verified payment webhooks.
- Add vendor availability calendars and transactional booking conflict checks.
- Add stronger automated tests and CI checks.
- Improve accessibility, form feedback, and loading/error states.
- Add pagination and query/index optimisation as marketplace data grows.
- Add deployment monitoring and AI endpoint rate limiting.

---

## Contributing

1. Create a feature branch.
2. Make focused changes and keep credentials out of commits.
3. Run `npm run lint` and `npm run build`.
4. Open a pull request describing the change and the tests performed.

## License

No license is currently specified in this repository. All rights remain with the repository owner unless a license is added.
