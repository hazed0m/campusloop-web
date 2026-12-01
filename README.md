# CampusLoop Web App (`web/`)

Interactive web companion for the **CampusLoop / CampusMates** project submission. Mirrors the Android app's full feature set and Spring Boot OpenAPI v1 contract, with both a **Live Backend Mode** (`https://campusloop-api.rohovskyi.dev` or `http://localhost:8080`) and a **1-Click Demo Sandbox** for offline lecturer presentations.

## Quick Start

```bash
cd web
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Production Build

```bash
cd web
npm run build
```

## Suggested Lecturer Demo Script (Demo Sandbox)

1. Click **Launch Interactive Demo** on the landing screen (signs in as **Ruslan Rohovskyi** — Organizer).
2. **Campus Map**: Explore TU Dublin Grangegorman markers (Events, Friends, Stories, Places), toggle layers, enable/disable **Ghost Mode**, or click **Drop Pin for Event** and click anywhere on the map to create an event at those coordinates.
3. **Create Event**: Click **Create Event**, choose a category (`IT`, `STUDY`, `SPORT`, etc.), toggle **Open** vs **Closed (Approval)**, set capacity, pick a campus preset or click the mini-map, and publish. Note that you are automatically added as an `APPROVED` organizer participant.
4. **Closed Event Moderation (Persona Switch)**:
   - Open a `CLOSED` event (or create one), then use the **Demo Persona** dropdown in the top header to switch to **Aoife Murphy (Student)**.
   - Click **Request to Join** on the closed event (`PENDING` status).
   - Switch back to **Ruslan Rohovskyi (Organizer)**, open the event, and **Approve** Aoife's request in the moderation panel.
5. **Groups, Messages, Stories, Friends & Notifications**: Create posts (including anonymous posts), reply to comments, send/edit/reply in channels, post geo-tagged stories, accept friend requests, generate/redeem invite tokens, and toggle Light/Dark/System themes.
