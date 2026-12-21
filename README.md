# Farview

A travel planner that ranks 28 destinations by modeled airfare and climate. Fares and weather are sample values, not live data.

## Run
    ANTHROPIC_API_KEY=your-key node server.js
Open http://localhost:3000. Requires Node 18+.

On a static host such as GitHub Pages, the question box uses basic keyword matching instead of Claude.

## Test
    node --test
