// Turns filters into ranked trips. Shared by the page and the tests.
export const clean = (f = {}) => ({
  month: Math.min(12, Math.max(1, Math.round(+f.month) || 3)),
  region: ["Europe","Asia","Americas","Africa","Oceania"].includes(f.region) ? f.region : "any",
  maxFare: Math.max(0, +f.maxFare || 0),
  minTemp: f.minTemp == null || f.minTemp === "" ? -99 : +f.minTemp,
});

// Modeled fare: peak months cost 22% more, shoulder months 6% more.
export const fareFor = (d, month) => {
  const near = d.peak.some((p) => [1, 11].includes(Math.abs(p - month)));
  return Math.round(d.fare * (d.peak.includes(month) ? 1.22 : near ? 1.02 : 0.87));
};

export function search(list, filters) {
  const f = clean(filters);
  return list
    .map((d) => {
      const fare = fareFor(d, f.month), temp = d.temp[f.month - 1];
      const mean = d.temp.reduce((s, _, i) => s + fareFor(d, i + 1), 0) / 12;
      const value = Math.min(1, Math.max(0, 0.5 + ((mean - fare) / mean) * 1.6));
      const comfort = Math.max(0, 1 - Math.abs(temp - 23) / 18);
      return { ...d, price: fare, degrees: temp, score: Math.round(100 * (0.55 * value + 0.45 * comfort)) };
    })
    .filter((d) => (f.region === "any" || d.region === f.region) &&
      (!f.maxFare || d.price <= f.maxFare) && d.degrees >= f.minTemp)
    .sort((a, b) => b.score - a.score);
}

// Simple fallback when the Claude server is not running.
export function parseLocally(q) {
  const s = q.toLowerCase();
  const months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  const m = months.findIndex((x) => new RegExp(`\\b${x}`).test(s));
  return clean({
    month: m + 1 || new Date().getMonth() + 1,
    region: ["Europe","Asia","Americas","Africa","Oceania"].find((r) => s.includes(r.toLowerCase())),
    maxFare: s.match(/(?:under|below)\s*\$?(\d+)/)?.[1],
    minTemp: s.includes("hot") ? 28 : s.includes("warm") ? 22 : s.includes("mild") ? 15 : null,
  });
}
