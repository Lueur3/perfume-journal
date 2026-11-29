# Perfume Journal web interface

Browse and search fragrances, open a fragrance's source characteristics and
personal impressions, and read its bottles, samples, wearing history, and average
rating. Create fragrances and edit their basic fields, source characteristics,
and personal impressions. Add, edit, archive, restore, and delete bottles and samples.
Record wearings, correct or delete journal entries, and view a period of history.
Choose between the light book and the night herbarium. The first visit
uses the light book; the selected appearance is remembered in this browser when
local storage is available.

Delete fragrance cards through the API's `/docs`.

Use **Add a fragrance** in the collection. In a fragrance, use **Edit fragrance**
for its brand, name, and concentration, or **Edit** within the source and personal
blocks. Save or cancel one block before opening another. Source and personal
changes are saved independently; a personal impression does not require a wearing.
Blank optional fields clear their stored values. Unchanged characteristic fields
are omitted from PATCH requests.

Errors keep the form input in place. Leaving the page with unsaved changes asks
for confirmation. If a connection fails while saving, the result may be unknown:
check the fragrance before retrying. A theme change keeps the open form and input.

In **Bottles & samples**, add an item or use its **Edit**, **Archive**, or
**Restore** action. New items start active. Optional volume and acquisition date
can be cleared during editing. Archived items and their wearing history remain
visible. Deletion asks for confirmation; the API prevents deleting items with
wearings. Archive those items to preserve their history.

In **Wearing journal**, record a wearing against an active item, or edit or delete
an existing entry. Entries belonging to archived items can still be corrected or
deleted. Choose a date first; **Adjust time of day** exposes the local time. New
entries use the current time unless adjusted. Editing a rating or observation
keeps the recorded timestamp. Blank optional fields clear the rating or comment.

**From date** and **Through date** select local calendar days, including the whole
last day. **All dates** clears the period. This filters the complete history
already loaded in the fragrance; the average rating still uses all rated entries.
After a journal change, history and average rating are read again from the API.
If that refresh fails, the saved change is not submitted again: use **Reload
details** before continuing to edit.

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
For an isolated local backend on another port, set `PERFUME_API_TARGET` in the
terminal before starting Vite. This setting is read by the development server;
it is not a database URL and does not change the backend's database selection.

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

`npm run preview` previews the built interface and inherits the API proxy from
the Vite configuration; FastAPI must still be running. The tested local workflow
uses `npm run dev`. Serving the built application outside Vite is a separate
integration step: the server must forward `/api/*` to FastAPI and return
`index.html` for frontend routes.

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
