# AgriSmartX Support AI

This project is now a standalone frontend support assistant for the larger AgriSmartX platform.

It does not include the customer login or marketplace app flow anymore. Instead, it provides:

- a public support chat surface
- issue classification by role and service
- likely cause detection for frontend, Supabase, storage, and schema problems
- guided next-step prompts for support agents
- a knowledge base summarizing the platform's services and support risks

## What The Assistant Understands

- Roles: `farmer`, `labor`, `asset_owner`, `dealer`, `buyer`
- Legacy aliases: `equipment_owner`, `livestock_owner`
- Services: authentication, profile, listings, bookings, notifications, marketplace, crop sales, reviews, and storage

## Run Locally

1. Install dependencies with `npm install`
2. Start the app with `npm run dev`
3. Open the local Vite URL, usually `http://localhost:5173`

## Build

```bash
npm run build
npm run preview
```

## Project Shape

```text
src/
  components/common/
  lib/
    supportAssistant.js
  pages/
    SupportDesk.jsx
    KnowledgeBase.jsx
```

## Important Note

The current assistant is a documentation-driven support AI implemented locally in the frontend. It does not call an external LLM yet. If you want, the next step can be wiring this UI to a real AI API for more flexible responses.
