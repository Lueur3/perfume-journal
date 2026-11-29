# Perfume Journal web interface

An English-language interface for the collection, fragrance characteristics,
bottles, samples, and wearing journal. The first visit uses the light book;
**Night herbarium** selects the dark appearance. The theme is remembered in this
browser when local storage is available. Collection data stays in PostgreSQL.

## Run locally

Use Node.js 22.x (22.12 or later) for the tested local setup. From the repository root,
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
For an isolated local backend on another port, set `PERFUME_API_TARGET` in the
terminal before starting Vite. This setting is read by the development server;
it is not a database URL and does not change the backend's database selection.

The collection is at `/perfumes`; each fragrance has an address such as
`/perfumes/11`. Search is submitted with Enter or the Search button. The query is
kept in the address so it can be refreshed or revisited using browser history.
Wearing times use the browser's local timezone and show its timezone label.
Acquisition dates remain calendar dates.

## Using the journal

- Use **Add a fragrance** in the collection, then **Edit fragrance** inside a card
  to change its brand, name, or concentration. Source characteristics and personal
  impressions are edited independently in their blocks; an impression does not
  require a wearing. Blank optional fields clear their stored values.
- In **Bottles & samples**, add or edit an item, or use **Archive** and **Restore**.
  New items start active. Archived items keep their history. An item with wearings
  cannot be deleted; archive it to preserve that history.
- In **Wearing journal**, record against an active item or correct an existing
  entry. Choose a date; **Adjust time of day** exposes the local time. New entries
  use the current time unless adjusted. Editing a rating or observation keeps the
  timestamp. Blank optional fields clear the rating or comment. Existing entries
  can be edited and deleted even when their item is archived.
- **From date** and **Through date** include the whole last local calendar day.
  **All dates** clears the period. The period filters history within this card;
  the average still includes all rated entries, including archived items.
- **Delete fragrance** asks for confirmation and removes its source characteristics
  and personal impressions too. All bottles and samples, including archived ones,
  must be removed first. Successful deletion returns to the collection.

Save or cancel one block before opening another. Errors preserve input; leaving
with unsaved changes asks for confirmation. Changing the theme keeps the form.
If a connection fails during a write, check the current data before retrying:
the result may be unknown. If a write succeeds but refreshing the card fails,
use **Reload details**; the saved operation is not submitted again.

## Checks and build

Run from `frontend`:

```powershell
npm test
npm run build
```

The build checks TypeScript and writes the web assets to `dist/`. The lock file
records dependency versions; commit it together with `package.json`.

`npm run preview` previews the build through Vite and inherits its API proxy;
FastAPI must still be running.

To serve the build without Vite, configure the host to:

- Serve `dist/` at the site root, including `/assets/*` with the correct MIME types.
- Route `/api/*` to FastAPI, removing `/api` from the backend request path.
- Return `index.html` for frontend routes, including direct visits and refreshes
  of `/perfumes/new` and `/perfumes/:id`. Missing assets and unknown API endpoints
  must keep their `404` responses.

The build has been checked on a local ASGI host with these rules. A permanent
hosting configuration is not included in this repository.

## Source layout

- `src/app`: application shell, page routes, and appearance selection.
- `src/api`: API response types, HTTP requests, cancellation, and request state.
- `src/features/perfumes`: collection and fragrance detail components.
- `src/features/collection-items`: bottle and sample forms and item actions.
- `src/features/wearings`: journal forms, date handling, periods, and history.
- `src/components`: loading, errors, save state, and unsaved-change confirmation.
- `src/styles` and `src/assets`: both visual worlds and local artwork.

React renders the pages in the browser. React Router manages page addresses;
Vite runs the development server and builds the application. Tailwind utilities
support layout alongside the shared CSS for the two themes.
