// Builds the SQLite database from the source data, validates it, and runs the search query.
import { DatabaseSync } from "node:sqlite";
import { readFileSync, rmSync } from "node:fs";
import { DESTINATIONS } from "./data.js";

const SCHEMA = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");

export function buildDatabase(path = ":memory:") {
  if (path !== ":memory:") rmSync(path, { force: true });
  const db = new DatabaseSync(path);
  db.exec(SCHEMA);
  const insert = {
    dest: db.prepare("INSERT INTO destinations VALUES (?,?,?,?,?,?,?,?)"),
    tag: db.prepare("INSERT INTO tags VALUES (?,?)"),
    fare: db.prepare("INSERT INTO fares VALUES (?,?,?,?,?)"),
    climate: db.prepare("INSERT INTO climate VALUES (?,?,?,?)"),
  };
  db.exec("BEGIN");
  for (const d of DESTINATIONS) {
    insert.dest.run(d.code, d.name, d.country, d.region, d.lat, d.lon, d.daily, d.blurb);
    d.tags.forEach((t) => insert.tag.run(d.code, t));
    d.months.forEach((m, i) => {
      insert.fare.run(d.code, i + 1, m.fare, m.airline, m.stops);
      insert.climate.run(d.code, i + 1, d.temp[i], d.rain?.[i] ?? null);
    });
  }
  db.exec("COMMIT");
  return db;
}

// Data-quality checks. Returns a list of problems (empty when the data is clean).
export function validate(db) {
  const one = (sql) => db.prepare(sql).get();
  const problems = [];
  const check = (ok, message) => ok || problems.push(message);
  const dests = one("SELECT COUNT(*) n FROM destinations").n;
  check(one("SELECT COUNT(*) n FROM fares").n === dests * 12, "fares: expected 12 rows per destination");
  check(one("SELECT COUNT(*) n FROM climate").n === dests * 12, "climate: expected 12 rows per destination");
  check(db.prepare("PRAGMA foreign_key_check").all().length === 0, "orphan rows found");
  check(one("SELECT COUNT(*) n FROM destinations d WHERE (SELECT COUNT(DISTINCT month) FROM fares WHERE destination_code = d.code) <> 12").n === 0, "a destination is missing a month of fares");
  check(one("SELECT COUNT(*) n FROM climate WHERE temp_c < -40 OR temp_c > 55").n === 0, "implausible temperature");
  return problems;
}

const SEARCH = `
SELECT d.code, f.fare, f.airline, f.stops, c.temp_c AS temp, c.rain_days AS rain, m.mean_fare
FROM destinations d
JOIN fares f   ON f.destination_code = d.code
JOIN climate c ON c.destination_code = d.code AND c.month = f.month
JOIN (SELECT destination_code, AVG(fare) AS mean_fare FROM fares GROUP BY destination_code) m
     ON m.destination_code = d.code
WHERE f.month = ?
  AND (? = 'any' OR d.region = ?)
  AND (? = 0 OR f.fare <= ?)
  AND c.temp_c >= ?
  AND (? = 'any' OR EXISTS (SELECT 1 FROM tags t WHERE t.destination_code = d.code AND t.tag = ?))
ORDER BY f.fare`;

export function searchDeals(db, { month = 3, region = "any", maxFare = 0, minTemp = -99, tag = "any" } = {}) {
  const m = Math.min(12, Math.max(1, Math.round(+month) || 3));
  const fare = Math.max(0, Math.round(+maxFare) || 0);
  return db.prepare(SEARCH).all(m, String(region), String(region), fare, fare, Math.round(+minTemp) || -99, String(tag), String(tag));
}
