import test from "node:test";
import assert from "node:assert";
import { buildDatabase, validate, searchDeals } from "./db.js";
import { DESTINATIONS } from "./data.js";
import { search } from "./query.js";

const db = buildDatabase();

test("loads every destination and twelve months of data", () => {
  assert.strictEqual(db.prepare("SELECT COUNT(*) n FROM fares").get().n, DESTINATIONS.length * 12);
});
test("passes the data-quality checks", () => assert.deepStrictEqual(validate(db), []));
test("rejects bad data", () => {
  assert.throws(() => db.prepare("INSERT INTO fares VALUES ('XXX', 1, 100, 'A', 0)").run());
  assert.throws(() => db.prepare("INSERT INTO fares VALUES ('LIS', 13, 100, 'A', 0)").run());
});
test("SQL search gives the same results as the in-memory search", () => {
  for (const f of [{ month: 3, maxFare: 600, minTemp: 18 }, { month: 7, region: "Europe" }, { month: 11, minTemp: 25 }]) {
    const sql = searchDeals(db, f).map((r) => r.code).sort();
    const js = search(DESTINATIONS, f).map((r) => r.code).sort();
    assert.deepStrictEqual(sql, js);
  }
});
test("filters by interest tag", () => {
  const rows = searchDeals(db, { month: 3, tag: "Mountains" });
  assert.ok(rows.length && rows.every((r) => DESTINATIONS.find((d) => d.code === r.code).tags.includes("Mountains")));
});
