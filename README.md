# Aan Doot — surplus food rescue prototype

A hackathon MVP that connects food providers, NGO recipients and a simulated campus transport team.

## Run locally

1. Install the **Node.js LTS** version from https://nodejs.org/.
2. Extract this folder.
3. Open Command Pronpmpt in this folder (the folder containing `package.json`).
4. Run:

   ```bash
   npm install
   npm run dev
   ```

5. Open http://localhost:3000

If Windows says `npm` or `node` is not recognized, restart Command Prompt after installing Node.js. If needed, add `C:\Program Files\nodejs` to your Windows PATH.

## Gemini (optional)

The app works in demo mode without an API key. To enable image analysis:

1. Copy `.env.example` to `.env.local`.
2. Add your key from https://aistudio.google.com/apikey.
3. Keep the key private. Do not put it in browser/client code.
4. Restart `npm run dev`.

The default model is configurable through `GEMINI_MODEL`. If that model is unavailable for your API key, set it to a currently supported Flash model in Google AI Studio.

## Demo flow

- Add a surplus-food listing as a provider.
- Use the image analysis button (Gemini if configured; demo fallback otherwise).
- Safety checks require provider-entered handling information. Image analysis never certifies food as safe.
- Match the listing to a demo NGO.
- Assign a simulated campus vehicle and advance the delivery status.
- The impact count includes only listings marked delivered.

All sample NGOs, vehicles and distances are illustrative demo data. No real NGO, bus, driver or LPU system is connected. Real transport requires institutional approval and suitable food-safe handling.

## Stack

Next.js App Router, React, TypeScript, CSS, localStorage, optional Gemini API.
