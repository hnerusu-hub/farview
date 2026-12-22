# Farview

A travel planner that ranks 28 destinations by monthly airfare and climate. Fares and weather are sample values, not live data.

## Data layer (SQLite)
`schema.sql` defines four tables with foreign keys, CHECK constraints and indexes:

| Table | Rows | Purpose |
|---|---|---|
| `destinations` | 28 | City, region, location, daily cost |
| `tags` | 83 | Interests per destination (many-to-many) |
| `fares` | 336 | Fare, airline and stops for each destination and month |
| `climate` | 336 | Temperature and rainy days for each destination and month |

`build-db.mjs` loads the data into `farview.db` and runs data-quality checks: twelve months for every destination, no orphan rows and plausible temperatures. The search is one SQL query that joins the four tables, uses a subquery for each destination's average fare, and filters by month, region, fare ceiling, temperature and interest.

## Run
Requires Node 22.13 or newer.

    npm start
Open http://localhost:3000. The server builds the database on start.

To enable the AI assistant, set `ANTHROPIC_API_KEY` first:

    ANTHROPIC_API_KEY=your-key npm start

Without a key, or on a static host such as GitHub Pages, the assistant uses keyword matching and the search runs in the browser.

## Commands
    npm run build-db    # build farview.db and print data-quality report
    npm test            # unit tests, including SQL vs in-memory search

## Real climate data (optional)
    node build-climate.mjs
Downloads 2020-2024 temperatures and rainy days from Open-Meteo for every destination and writes `climate.js`. Weather data by [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0).
