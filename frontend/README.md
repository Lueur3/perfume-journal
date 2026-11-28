# Perfume Journal web interface

Browse and search fragrances, open a fragrance's source characteristics and
personal impressions, and read its bottles, samples, wearing history, and average
rating. Choose between the light book and the night herbarium. The first visit
uses the light book; the selected appearance is remembered in this browser when
local storage is available.

This version is read-only. Create and edit records through the API's `/docs`
until the editing forms are added to the web interface.

## Run locally

Install Node.js 22.12 or later on the 22.x release line. From the repository root,
configure PostgreSQL and apply migrations as described in the main
[README](../README.md). Start FastAPI in one terminal:

```powershell
uv run uvicorn perfume_journal.api:app --reload
```

In a second terminal, from the repository root:

```powershell
cd frontend
npm ci
npm run dev
```

Open the local address printed by Vite, normally `http://127.0.0.1:5173`.
Frontend requests to `/api` are forwarded to FastAPI at `127.0.0.1:8000`, with
that prefix removed. Database credentials stay in the backend environment.

The collection is at `/perfumes`; each fragrance has an address such as
`/perfumes/11`. Search is submitted with Enter or the Search button. The query is
kept in the address so it can be refreshed or revisited using browser history.
Wearing times use the browser's local timezone and show its abbreviation.
Acquisition dates remain calendar dates.

## Checks and build

Run from `frontend`:

```powershell
npm test
npm run build
```

The build checks TypeScript and writes the web assets to `dist/`. The lock file
records dependency versions; commit it together with `package.json`.

`npm run preview` previews the built interface, but does not configure API
forwarding. The tested local workflow uses `npm run dev`. Serving the built
application together with the API is a separate integration step: the server
must forward `/api/*` to FastAPI and return `index.html` for frontend routes.

## Source layout

- `src/app`: application shell, page routes, and appearance selection.
- `src/api`: API response types, HTTP requests, cancellation, and request state.
- `src/features/perfumes`: collection and fragrance detail components.
- `src/components`: shared loading, error, and missing-value presentation.
- `src/styles` and `src/assets`: both visual worlds and local artwork.

React renders the pages in the browser. React Router manages page addresses;
Vite runs the development server and builds the application. Tailwind utilities
support layout alongside the shared CSS for the two themes.
