import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";

await test("Node.js major version is 26", () => {
  assert.equal(process.versions.node.split(".")[0], "26");
});

await test("basic arithmetic", () => {
  assert.equal(2 + 3, 5);
});

await test("SHA-256 hash of hello", () => {
  const hash = createHash("sha256").update("hello").digest("hex");

  assert.equal(
    hash,
    "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
  );
});
