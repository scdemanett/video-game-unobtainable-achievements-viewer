## Unobtainable Achievements/Trophies Viewer

A lightweight **searchable, sortable, filterable** table view for the dataset in `extract-data-2026-01-14.json`.
Dataset built from a Firecrawl Agent.

### Features

- **Global search** across title, reason, platforms, shutdown date, and details
- **Sorting** by clicking column headers
- **Filters**
  - **Platforms** (multi-select)
  - **Reasons** (multi-select)
  - **Only with shutdown date** (checkbox)
- **Citations** are surfaced as links in the table (“Sources” column + linked cells)

### Getting started

Install dependencies:

```bash
npm install
```

Run the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

### Hosting in a subfolder (no personal URL committed)

This project reads the Vite base path from an environment variable:

- **`VITE_BASE_PATH`** (example: `/unobtainable-achievements-viewer/`)

To configure locally:

- Copy `env.example` to `.env.local`
- Set `VITE_BASE_PATH` to your folder path (must start and end with `/`)

To deploy:

- Run `npm run build`
- Upload the **contents of `dist/`** into your web root folder (e.g. `unobtainable-achievements-viewer/`)

### Dataset location

The app loads the dataset from:

- **Source (dev + build input)**: `public/data/extract-data-2026-01-14.json`
- **Build output (what you upload)**: `dist/data/extract-data-2026-01-14.json`

If you add a new dataset, either replace the file in `public/data/` or update the path in `src/data/load.ts`.

