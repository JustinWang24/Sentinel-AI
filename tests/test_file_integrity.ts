import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { sha256 } from "../labs/cryptography/sha256.ts";
import { hashFile, verifyFileIntegrity } from "../labs/cryptography/file-integrity.ts";

const HELLO_HASH = "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824";

await test("hashFile calculates the correct SHA-256 hash", async () => {
  const directory = await mkdtemp(join(tmpdir(), "sentinel-test-"));
  const filePath = join(directory, "sample.txt");

  try {
    await writeFile(filePath, "hello");
    assert.equal(await hashFile(filePath), HELLO_HASH);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

await test("verifyFileIntegrity detects file tampering", async () => {
  const directory = await mkdtemp(join(tmpdir(), "sentinel-test-"));
  const filePath = join(directory, "sample.txt");

  try {
    await writeFile(filePath, "hello");
    assert.equal(await verifyFileIntegrity(filePath, HELLO_HASH), true);

    await writeFile(filePath, "Hello");
    assert.equal(await verifyFileIntegrity(filePath, HELLO_HASH), false);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

await test("verifyFileIntegrity rejects invalid hash length", async () => {
  await assert.rejects(() => verifyFileIntegrity("unused.txt", "abc123"), {
    message: "Invalid SHA-256 hash",
  });
});

await test("verifyFileIntegrity rejects invalid hex characters", async () => {
  await assert.rejects(() => verifyFileIntegrity("unused.txt", "g".repeat(64)), {
    message: "Invalid SHA-256 hash",
  });
});

await test("verifyFileIntegrity accepts uppercase hashes", async () => {
  const directory = await mkdtemp(join(tmpdir(), "sentinel-test-"));
  const filePath = join(directory, "sample.txt");

  try {
    await writeFile(filePath, "hello");

    assert.equal(await verifyFileIntegrity(filePath, HELLO_HASH.toUpperCase()), true);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

await test("hashFile calculates the SHA-256 hash of an empty file", async () => {
  const directory = await mkdtemp(join(tmpdir(), "sentinel-test-"));
  const filePath = join(directory, "empty.txt");

  try {
    await writeFile(filePath, "");

    assert.equal(
      await hashFile(filePath),
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

await test("hashFile handles binary files", async () => {
  const directory = await mkdtemp(join(tmpdir(), "sentinel-test-"));
  const filePath = join(directory, "binary.bin");

  try {
    await writeFile(filePath, new Uint8Array([0, 127, 128, 255]));

    assert.equal(await hashFile(filePath), sha256(new Uint8Array([0, 127, 128, 255])));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

await test("hashFile handles large files", async () => {
  const directory = await mkdtemp(join(tmpdir(), "sentinel-test-"));
  const filePath = join(directory, "large.bin");

  try {
    const data = Buffer.alloc(1024 * 1024, 0xab);

    await writeFile(filePath, data);
    assert.equal(await hashFile(filePath), sha256(data));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

await test("hashFile rejects nonexistent files", async () => {
  const directory = await mkdtemp(join(tmpdir(), "sentinel-test-"));
  const filePath = join(directory, "nonexistent.txt");

  try {
    await assert.rejects(() => hashFile(filePath), { code: "ENOENT" });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
