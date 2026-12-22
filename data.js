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

// code lat lon daily-cost interests (same order as above)
const EXTRA = "LIS 38.7 -9.1 115 Food,Coast,Design;BCN 41.4 2.2 145 Design,Coast,Nightlife;FCO 41.9 12.5 150 History,Food,Culture;ATH 38 23.7 110 History,Food,Coast;PRG 50.1 14.4 95 History,Nightlife;CPH 55.7 12.6 170 Design,Food,Coast;KEF 64.1 -21.9 205 Nature,Mountains,Wellness;SPU 43.5 16.4 105 Coast,History,Nightlife;IST 41 29 85 Food,History,Culture;EDI 56 -3.2 140 History,Culture,Nature;HND 35.6 139.8 165 Food,Design,Culture;ICN 37.5 126.4 130 Food,Nightlife,Design;BKK 13.7 100.8 65 Food,Nightlife,Culture;HAN 21 105.9 55 Food,History,Nature;DPS -8.8 115.2 70 Coast,Wellness,Nature;SIN 1.4 104 175 Food,Design,Nightlife;KTM 27.7 85.3 50 Mountains,Culture,Nature;MEX 19.4 -99.1 90 Food,Design,Culture;OAX 17.1 -96.7 70 Food,Culture,Nature;CTG 10.4 -75.5 80 Coast,History,Nightlife;MDE 6.2 -75.6 65 Nature,Design,Nightlife;LIM -12 -77 75 Food,Coast,History;EZE -34.6 -58.4 85 Nightlife,Culture,Food;YVR 49.3 -123.1 165 Mountains,Nature,Coast;RAK 31.6 -8 70 Culture,Food,Design;CPT -33.9 18.4 85 Mountains,Coast,Food;ZNZ -6.2 39.2 80 Coast,Wellness,History;SYD -33.9 151.2 180 Coast,Food,Design".split(";");
DESTINATIONS.forEach((d, i) => {
  const [code, lat, lon, daily, tags] = EXTRA[i].split(" ");
  Object.assign(d, { code, lat: +lat, lon: +lon, daily: +daily, tags: tags.split(",") });
});

// Monthly modeled fares, Jan–Dec: fare, airline letter, stops.
const AIRLINES = { T:"Turkish Airlines", E:"Emirates", A:"Avianca", L:"LATAM", Q:"Qatar Airways", I:"Iberia", P:"TAP Air Portugal", D:"Delta", U:"United", F:"Air France", H:"Lufthansa", K:"KLM" };
const FARES = `ATH 580T0 585E0 590A0 595L0 625Q1 710I1 720P0 705D0 630U1 550T0 545E1 565A0
BCN 520T0 465E0 470A0 500D0 595U1 675F1 680H0 655D0 590U0 495H0 500F0 485U1
BKK 855I0 945P0 745D1 660T0 670E0 650A1 655L0 670U0 675F1 650F1 775U0 845K0
CPH 515P1 565L0 575Q0 530F0 630H0 690D1 695U0 710F0 640H0 530U0 535D1 540H1
CPT 1165Q1 1135D0 1020P0 835F1 845U0 820K0 830H1 805F0 810U0 820Q1 960L0 1065P0
CTG 505I0 465P0 390D1 400U0 395F1 410Q0 405L0 405A0 400E1 390I0 455P1 525L0
DPS 970T1 845L0 835A0 860I1 850Q0 1035D0 1155P1 1155F1 1015U0 875A0 920L1 1045T1
EDI 560E1 505T0 500K0 515H0 510F0 530U1 620D0 695P0 610I0 500E0 505T1 560L0
EZE 895L1 790P1 800I0 755U0 645D0 655H0 660F1 635T0 640K0 610D1 615P0 735I0
FCO 495I0 545P1 550D0 600T0 685E1 665A0 670L0 685U1 690F0 575E0 550T1 500L0
HAN 985U1 870F1 725H0 685L1 675Q0 670I0 755P0 690L1 685Q0 860Q0 975I1 950P0
HND 805L1 960P1 1090I0 970T1 870K0 745A0 750E0 760U1 905D0 1070D1 1080P0 970I0
ICN 730L0 720P0 845I1 1015U1 1005D0 885H0 745F0 680T1 905K0 990L0 870Q0 730I0
IST 640I0 670Q0 655L1 735H0 815F0 840U1 740D0 750T0 850E1 875I0 785Q0 645D1
KEF 400D0 395Q0 450I1 420A1 495L0 550T0 545E0 565H1 500K0 445L1 440A0 435E0
KTM 870L1 860P1 1010I0 1125T1 990K0 830A0 820E0 835T0 980K0 1125L1 1135Q0 1020I0
LIM 440D0 445Q0 450I1 475A1 570L0 645T0 570E0 555H1 475K0 470D0 475P1 480I1
LIS 445I0 460Q0 455L1 465A0 545E1 635T0 625K0 625H0 550F1 470I0 465P1 480L0
MDE 590F0 510H1 435K0 400Q0 405I1 450P0 395D0 405T1 410E0 405I0 485P0 530L1
MEX 430L1 380T1 420E0 370P1 355D0 350Q0 350I0 345H1 340K0 345D0 405U0 450F0
OAX 350F1 360H0 360K0 370T0 365E0 445A1 495L0 440Q0 435I0 470F0 465H0 430D1
PRG 660T0 565E0 570A0 505L0 605Q1 685I1 690P0 680D0 610U1 530P0 635I1 690Q0
RAK 600L1 715P1 810I0 820T1 700K0 585A0 580E0 620T0 745K0 845D1 755U0 645F0
SIN 880K0 750U0 760F1 770A0 915L1 1040T1 1055E0 945U0 810D1 790L0 945A0 1075E0
SPU 630K0 620A0 615E1 580Q1 655L0 765P0 850I0 805Q0 705L1 610L0 605Q1 600I0
SYD 1225E0 1190A1 1065L0 1000Q1 1005I0 980P0 990D1 990U1 1000F0 960E0 1125A0 1300K1
YVR 280P1 285I1 285Q0 305K1 310H0 370F0 420U0 390L0 350A0 280U0 315F1 285H0
ZNZ 1135D0 950H0 940F0 885T0 1035K1 1155A1 1300E0 1230P0 1080D0 915L0 1090Q0 1240I0`;
for (const line of FARES.split("\n")) {
  const [code, ...months] = line.split(" ");
  DESTINATIONS.find((d) => d.code === code).months = months.map((m) => ({ fare: parseInt(m, 10), airline: AIRLINES[m.at(-2)], stops: +m.at(-1) }));
}

// Real climate from Open-Meteo replaces the sample values once build-climate.mjs has been run.
import { CLIMATE } from "./climate.js";
for (const d of DESTINATIONS) if (CLIMATE[d.code]) Object.assign(d, { temp: CLIMATE[d.code].temp, rain: CLIMATE[d.code].rain });
