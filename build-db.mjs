// Creates farview.db, validates it, and prints a short report.
import { buildDatabase, validate } from "./db.js";

const db = buildDatabase("farview.db");
const count = (t) => db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n;
console.log(`destinations: ${count("destinations")}, fares: ${count("fares")}, climate: ${count("climate")}, tags: ${count("tags")}`);
const problems = validate(db);
console.log(problems.length ? "Problems:\n- " + problems.join("\n- ") : "All data-quality checks passed.");
process.exit(problems.length ? 1 : 0);
