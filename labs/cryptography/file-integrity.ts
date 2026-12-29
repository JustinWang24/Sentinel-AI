import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";

export async function hashFile(filePath: string): Promise<string> {
  const hash = createHash("sha256");

  for await (const chunk of createReadStream(filePath)) {
    if (!Buffer.isBuffer(chunk)) {
      throw new TypeError("Unexpected file stream chunk type");
    }

    hash.update(chunk);
  }

  return hash.digest("hex");
}

export async function verifyFileIntegrity(
  filePath: string,
  expectedHash: string,
): Promise<boolean> {
  if (expectedHash.length !== 64 || !/^[0-9a-fA-F]+$/.test(expectedHash)) {
    throw new Error("Invalid SHA-256 hash");
  }

  const actualHash = await hashFile(filePath);

  return actualHash === expectedHash.toLowerCase();
}
