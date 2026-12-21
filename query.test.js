import test from "node:test";
import assert from "node:assert";
import { DESTINATIONS } from "./data.js";
import { search, parseLocally } from "./query.js";

test("respects fare and temperature limits", () => {
  const rows = search(DESTINATIONS, { month: 3, maxFare: 600, minTemp: 18 });
  assert.ok(rows.length && rows.every((d) => d.price <= 600 && d.degrees >= 18));
});
test("reads a plain question", () => {
  const f = parseLocally("warm places under $600 in March");
  assert.deepStrictEqual([f.month, f.maxFare, f.minTemp], [3, 600, 22]);
});
