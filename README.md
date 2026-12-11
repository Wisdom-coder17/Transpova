# TRANSOVA — Nigerian Transport Marketplace Prototype

Vue 3 + Vite + Pinia + Vue Router + Axios frontend with JSON Server mock API.

## Current demo features
- Six transport categories: Ride (including Uber-style cars, sedans and SUVs), Keke, Bike, Bus, Cargo and EV.
- 45 sample vehicle listings and 45 fictional driver profiles, linked by assigned vehicle IDs.
- Driver catalogue, profile pages, service-type and availability filters.
- Short-distance city travel and long-distance/intercity travel service options.
- Nigerian naira (NGN / ₦) display and illustrative base-fare + per-kilometre estimates.
- Customer registration/login, booking flow, customer/admin dashboards, AI assistant catalogue awareness and demo driver messaging.
- Admin operations centre: fleet and driver editing, availability controls, delete actions, booking status management, driver application review and completed-booking revenue chart.
- Public driver registration form with pending applications; admin approval creates a driver profile and vehicle listing (both initially unavailable until verified).
- GTA-inspired Live Map route-preview HUD with pickup/destination A/B markers, highlighted Google driving route, route distance and estimated drive time.
- Deep Obsidian #0B0F19, Electric Cyan #00F0FF, Volt Lime #CCFF00, Slate Surface #1A2230 design palette.

## Recent fixes
- Vehicles and Drivers pages now load (missing `Search`, `Users`, `BriefcaseBusiness` icons added).
- "Book" buttons preselect the chosen vehicle and driver; Services links open the matching Vehicles filter.
- Remaining purple/light pages (dashboard, admin, booking confirmation, driver profile, AI chat) moved to the agreed dark palette.

- New landing hero (line-art scene with moving cars, keke, bikes, buses) and animated loading screen (`components/home/HeroSection.vue`, `components/common/SplashScreen.vue`).

## Run locally
Terminal 1: `cd server && npm install && npm start` (JSON Server on port 3002).
Terminal 2: `cd client && npm install && npm run dev` (Vite on port 5173).

## Demo accounts
Customer: `amara@example.com` / `demo1234`
Admin: `admin@transova.demo` / `demo1234`
New users can register at `/signup`. Driver crew applications are submitted at `/driver-registration`. Admin operations are at `/admin` after signing in with the admin account.

## Important
All vehicle/driver identities, ratings, availability, prices and route estimates are fictional demo data. No driver has been verified and no real payments are taken. JSON Server authentication is not production secure; do not enter real passwords or payment information. The AI assistant reads the current JSON Server catalogue at runtime; it is a rules-based demonstration, not a live OpenAI integration.


## Google Maps demo integration

The client includes a **Live Map** page at `/maps` with Nigeria-restricted Places autocomplete, driving directions, route distance, estimated duration and an illustrative standard-ride fare. The Maps page can pass pickup, destination and route distance into the booking form. After a route is calculated, the map displays a game-style route HUD with the route distance, estimated drive time, and A/B pickup and destination markers.

1. Open `client/.env.local` (create it by copying `client/.env.example` if it does not exist).
2. Set `VITE_GOOGLE_MAPS_API_KEY=YOUR_KEY`.
3. In Google Cloud Console, enable **Maps JavaScript API** and the Places API needed for Places Autocomplete, attach billing, and restrict the browser key to your development and production website referrers.
4. Restart the Vite dev server after changing environment variables.

The Maps key is configured in the local `.env.local` file for this handoff. Keep that file out of public repositories. Browser Maps keys are visible to users by design, so HTTP-referrer restrictions and API restrictions are essential. Rotate the key if it has been exposed beyond the intended demo.

### TRANSOVA AI scope

The enhanced assistant fetches the current JSON Server vehicle, driver and service catalogues for each question. It supports catalogue counts, vehicle-type matching, driver/location matching, short- and long-distance guidance, demo fare arithmetic when a distance is supplied, route/map instructions and booking guidance. It is an intent-based demo assistant, not a connected LLM; a production generative assistant should call a server-side AI endpoint and keep its provider secret on the server.

### Admin and driver onboarding

The admin dashboard reads JSON Server data from `/vehicles`, `/drivers`, `/bookings`, `/messages`, and `/driverApplications`. Revenue chart totals include only bookings marked `completed`, using their recorded fare. Driver applications are saved with `pending` status. Approving an application creates a driver and a linked vehicle, both set unavailable until an administrator verifies the submitted details and activates them. This is a prototype workflow only: it does not perform identity, licence, insurance or vehicle checks.

## AI training data
`ai-training/` holds 10,000 labeled sample inputs (`text`, `intent`) for the TRANSOVA assistant, as JSONL and CSV.
Regenerate from the current `server/db.json` with `cd ai-training && python3 generate.py`.
