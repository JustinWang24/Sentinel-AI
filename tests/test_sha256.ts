import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256 } from "../labs/cryptography/sha256.ts";

await test("SHA-256 of hello", () => {
  assert.equal(
    sha256("hello"),
    "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
  );
});

await test("SHA-256 of empty string", () => {
  assert.equal(
    sha256(""),
    "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  );
});

await test("SHA-256 of raw bytes", () => {
  const input = new Uint8Array([104, 101, 108, 108, 111]);

  assert.equal(sha256(input), sha256("hello"));
});

await test("SHA-256 output format", () => {
  assert.match(sha256("hello"), /^[0-9a-f]{64}$/);
});

await test("different inputs produce different hashes", () => {
  assert.notEqual(sha256("hello"), sha256("Hello"));
});
