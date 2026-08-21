import { describe, it, expect, vi, beforeEach } from "vitest";
import { loginUser, registerUser } from "./auth.service.js";
import { createUser, findUserByEmail } from "../user/user.service.js";
import { comparePasswords, hashPassword } from "../hash/hash.service.js";

vi.mock("../user/user.service.js", () => ({
  findUserByEmail: vi.fn(),
  createUser: vi.fn(),
}));

vi.mock("../hash/hash.service.js", () => ({
  hashPassword: vi.fn(),
  comparePasswords: vi.fn(),
}));

const foundUser = {
  id: "uuid-1",
  email: "user@example.com",
  password: "hashed-password",
  name: "User",
  isEmailVerified: false,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

describe("loginUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws INVALID_CREDENTIALS when the email does not exist", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(null);

    await expect(
      loginUser({ email: "missing@example.com", password: "secret123" }),
    ).rejects.toMatchObject({
      statusCode: 401,
      code: "INVALID_CREDENTIALS",
    });
  });

  it("throws INVALID_CREDENTIALS when the password is wrong", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(foundUser);
    vi.mocked(comparePasswords).mockResolvedValue(false);

    await expect(
      loginUser({ email: "user@example.com", password: "wrong-password" }),
    ).rejects.toMatchObject({
      statusCode: 401,
      code: "INVALID_CREDENTIALS",
    });
  });

  it("returns the user without the password hash on success", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(foundUser);
    vi.mocked(comparePasswords).mockResolvedValue(true);

    const result = await loginUser({
      email: "user@example.com",
      password: "secret123",
    });

    expect(comparePasswords).toHaveBeenCalledWith("secret123", "hashed-password");
    expect(result).toEqual({
      id: "uuid-1",
      email: "user@example.com",
      name: "User",
      isEmailVerified: false,
      createdAt: foundUser.createdAt,
      updatedAt: foundUser.updatedAt,
    });
    expect(result).not.toHaveProperty("password");
  });
});

describe("registerUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws EMAIL_ALREADY_EXISTS when the email is already in use", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(foundUser);

    await expect(
      registerUser({ email: "user@example.com", password: "secret123" }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "EMAIL_ALREADY_EXISTS",
    });
    expect(createUser).not.toHaveBeenCalled();
  });

  it("hashes the password and creates the user on success", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(null);
    vi.mocked(hashPassword).mockResolvedValue("new-hashed-password");
    const created = {
      id: "uuid-2",
      email: "new@example.com",
      name: "New User",
      isEmailVerified: false,
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
      updatedAt: new Date("2026-01-02T00:00:00.000Z"),
    };
    vi.mocked(createUser).mockResolvedValue(created);

    const result = await registerUser({
      email: "new@example.com",
      password: "secret123",
      name: "New User",
    });

    expect(hashPassword).toHaveBeenCalledWith("secret123");
    expect(createUser).toHaveBeenCalledWith({
      email: "new@example.com",
      password: "new-hashed-password",
      name: "New User",
    });
    expect(result).toEqual(created);
  });
});
