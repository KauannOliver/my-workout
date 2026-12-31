# My Workout

An installable workout planner for creating a personal routine or following a 12-week program. The dashboard shows the next workout, weekly frequency, and any active session. During preparation, open **Prévia da ficha** to compare the complete and quick workouts.

[Open the application](https://k1-my-workout.vercel.app).

## Data and moving to a new address

Each browser keeps its own data in IndexedDB for each address. To migrate, open [the previous profile](https://meu-treino-12s.vercel.app/perfil) in the browser used for training and select **Backup JSON**. At the new address, select **Restaurar backup** during registration or use the profile page. Check the date and session count before confirming. Restoring replaces the destination's local records. Store the file carefully because it may contain measurements, notes, and photos.

Previously loaded sessions can be resumed offline after the service worker is installed. Keep a backup before clearing site data. Body weight is recorded in kg and can be displayed in pounds. Training loads remain in kg.

## Weekly assistant

Choose a focus and select **Pedir dica à IA**. The server queries Groq using the weekly goal, recorded session count, remaining days, and focus. Profile information, photos, and notes are excluded from the request. A local suggestion is available when connectivity, configuration, or quota is unavailable. Suggestions help organize the schedule. Consult a qualified professional about health and exercise prescription.

## Development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`, and open http://localhost:3000. The application uses Next.js, React, Dexie, Tailwind, Zustand, and Serwist.

- Optional settings are documented in [.env.example](.env.example). Use a local file ignored by Git.
- Production AI requires `GROQ_API_KEY`, `AI_KV_REST_API_URL`, `AI_KV_REST_API_TOKEN`, and `AI_COOKIE_SECRET` on the server. Redis limits requests to five per minute per network identifier. If the configured Redis is unavailable, the fallback limit is three per network and twenty total per minute on each instance, without coordination between instances. During development without Redis, use only a local environment.
- Push notifications are optional and use separate VAPID and Upstash variables. The application does not require an account.
- Verify with `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. Install Chromium with `npx playwright install chromium`. Run `npm run test:e2e` or set `PLAYWRIGHT_BASE_URL` to a local server with a production build and service worker.
- Git-triggered deployment is disabled in `vercel.json`. Publish through the Vercel CLI in the linked project after verifying the code.

[Specification and evidence](docs/specs/README.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)

Manrope and Anton fonts are provided through Fontsource. Campaign images were generated for the project. Libraries and fonts retain their respective licenses.
