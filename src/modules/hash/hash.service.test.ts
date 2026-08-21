import { describe, it, expect } from "vitest";
import { comparePasswords, hashPassword } from "./hash.service.js";

describe("hashPassword", () => {
  it("returns a bcrypt hash different from the plaintext", async () => {
    const plain = "secret123";
    const hashed = await hashPassword(plain);

    expect(hashed).not.toBe(plain);
    expect(hashed).toMatch(/^\$2[aby]\$/);
  });

  it("produces different hashes for different passwords", async () => {
    const [hashA, hashB] = await Promise.all([
      hashPassword("password-a"),
      hashPassword("password-b"),
    ]);

    expect(hashA).not.toBe(hashB);
  });
});

describe("comparePasswords", () => {
  it("returns true when the password matches the hash", async () => {
    const plain = "secret123";
    const hashed = await hashPassword(plain);

    await expect(comparePasswords(plain, hashed)).resolves.toBe(true);
  });

  it("returns false when the password does not match the hash", async () => {
    const hashed = await hashPassword("secret123");

    await expect(comparePasswords("wrong-password", hashed)).resolves.toBe(false);
  });
});
