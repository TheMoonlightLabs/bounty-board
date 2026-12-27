import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

test("bounties.json has valid schema and non-empty entries", () => {
  const raw = fs.readFileSync(path.join(root, "data/bounties.json"), "utf8");
  const data = JSON.parse(raw);
  assert.ok(Array.isArray(data.bounties), "bounties must be an array");
  assert.ok(data.bounties.length >= 4, "expected at least 4 bounties");
  for (const b of data.bounties) {
    for (const key of ["id", "title", "category", "requester", "status", "url"]) {
      assert.equal(typeof b[key], "string", `missing string field ${key}`);
      assert.ok(b[key].length > 0, `empty field ${key}`);
    }
  }
});

test("index.html and rss.xml exist and are non-empty", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const rss = fs.readFileSync(path.join(root, "rss.xml"), "utf8");
  assert.ok(html.includes("Bounty &amp; Wager Board"));
  assert.ok(rss.includes("<rss version=\"2.0\">"));
});
