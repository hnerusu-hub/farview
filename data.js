// Modeled sample values, not live prices. name|country|region|base fare|peak months|monthly °C|description
const RAW = `Lisbon|Portugal|Europe|520|6 7 8|11 12 14 16 18 22 25 25 23 19 15 12|Tiled hillsides and Atlantic light.
Barcelona|Spain|Europe|560|6 7 8|10 11 13 15 19 23 26 26 23 19 14 11|Modernist design by the harbour.
Rome|Italy|Europe|590|5 6 7 8 9|8 9 12 15 19 24 27 27 23 18 13 9|Layered centuries on foot.
Athens|Greece|Europe|640|6 7 8|10 10 13 17 22 27 30 30 26 20 15 12|Marble ruins and island ferries.
Prague|Czechia|Europe|610|6 7 8 12|0 1 5 10 15 18 20 20 15 10 5 1|Spires at a gentler price.
Copenhagen|Denmark|Europe|620|6 7 8|1 1 4 8 13 16 18 18 14 10 6 3|Harbour swimming and quiet design.
Reykjavik|Iceland|Europe|480|6 7 8|0 0 1 4 7 10 12 11 8 5 2 0|Lava fields and hot springs.
Split|Croatia|Europe|700|7 8|8 9 12 16 21 25 28 28 23 18 13 9|A lived-in Roman palace.
Istanbul|Türkiye|Europe|720|5 6 9 10|6 6 8 12 17 22 25 25 21 16 12 8|Two continents, endless tea.
Edinburgh|Scotland|Europe|600|8|4 4 6 8 11 14 16 16 13 10 7 4|A stone capital under volcanic crags.
Tokyo|Japan|Asia|880|3 4 10 11|6 7 10 15 19 23 27 28 24 19 13 8|Neon and tiny food counters.
Seoul|South Korea|Asia|820|4 5 10|-2 1 6 12 18 23 26 27 22 15 8 1|Palaces and all-night kitchens.
Bangkok|Thailand|Asia|760|12 1 2|27 28 30 31 30 30 29 29 29 28 28 27|Street food and river ferries.
Hanoi|Vietnam|Asia|810|11 12 1|17 18 21 25 28 30 30 29 28 25 22 18|Old lanes and limestone bays.
Bali|Indonesia|Asia|940|7 8 12|27 27 27 27 26 26 25 25 26 27 27 27|Rice terraces and surf.
Singapore|Singapore|Asia|900|6 7 12|27 27 28 28 29 29 28 28 28 28 27 27|A garden city that loves to eat.
Kathmandu|Nepal|Asia|980|4 10 11|10 12 16 20 23 24 24 24 22 19 14 11|Temples beneath the Himalaya.
Mexico City|Mexico|Americas|380|12 1 3|14 16 18 19 20 19 18 18 18 17 15 14|Murals and markets.
Oaxaca|Mexico|Americas|420|7 10 11|19 20 22 23 23 22 21 21 21 20 19 18|Mole and mountain light.
Cartagena|Colombia|Americas|460|12 1|27 27 28 29 29 29 29 29 29 28 28 27|Colonial walls and Caribbean heat.
Medellín|Colombia|Americas|480|12 1|22 22 23 23 23 23 23 23 22 22 22 22|Spring weather and cable cars.
Lima|Peru|Americas|520|6 7|22 22 22 21 19 18 17 17 17 18 19 20|Ceviche and surf.
Buenos Aires|Argentina|Americas|720|1 2 3|24 23 21 18 15 12 11 13 15 18 21 23|Bookshops and late dinners.
Vancouver|Canada|Americas|340|7 8|4 5 7 10 14 17 19 19 16 11 6 4|Rainforest and ski runs.
Marrakesh|Morocco|Africa|700|3 4 10|13 15 17 19 22 26 29 29 26 22 17 14|Courtyard riads and busy squares.
Cape Town|South Africa|Africa|950|12 1 2|22 22 21 19 17 15 15 15 16 18 20 21|A flat-topped mountain over the sea.
Zanzibar|Tanzania|Africa|1050|6 7 8 12|28 28 28 27 26 25 24 24 25 26 27 28|Spice lanes and dhows.
Sydney|Australia|Oceania|1080|12 1 2|23 23 22 19 16 14 13 14 16 18 20 22|Harbour light and long swims.`;

export const DESTINATIONS = RAW.split("\n").map((line) => {
  const [name, country, region, fare, peak, temp, blurb] = line.split("|");
  return { name, country, region, blurb, fare: +fare, peak: peak.split(" ").map(Number), temp: temp.split(" ").map(Number) };
});
