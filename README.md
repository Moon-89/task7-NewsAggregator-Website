# The Daily Brief

A responsive React news aggregator powered exclusively by NewsAPI. It supports keyword search, date and source filters, category browsing, and locally saved topic preferences.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_NEWS_API_KEY` to a NewsAPI key, or launch the app and enter the key through the settings button.
3. Run `npm run dev` and open the local URL printed by Vite.

The app sends requests only to NewsAPI (`/v2/everything`, `/v2/top-headlines`, and `/v2/sources`). A key supplied through the UI is held in React state for the current page session; an environment variable is bundled into the client by Vite, so use a server-side proxy if the key must remain secret in a deployed production app.
