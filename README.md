# Farview

A travel planner that ranks 28 destinations by modeled airfare and climate. Fares and weather are sample values, not live data.

## Run
    ANTHROPIC_API_KEY=your-key node server.js
Open http://localhost:3000. Requires Node 18+.

On a static host such as GitHub Pages, the question box uses basic keyword matching instead of the AI model.

## Test
    node --test

## Real climate data (optional)
    node build-climate.mjs
Downloads 2020-2024 temperatures and rainy days from Open-Meteo for every destination and writes `climate.js`. Weather data by [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0).
