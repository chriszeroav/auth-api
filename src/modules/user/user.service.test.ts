import { describe, it, expect, vi, beforeEach } from "vitest";
import { prisma } from "../../config/prisma.js";
import { createUser, findUserByEmail } from "./user.service.js";

vi.mock("../../config/prisma.js", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

const userWithPassword = {
  id: "uuid-1",
  email: "user@example.com",
  password: "hashed-password",
  name: "User",
  isEmailVerified: false,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

describe("findUserByEmail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the user with its password hash", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(userWithPassword);

    const result = await findUserByEmail("user@example.com");

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: "user@example.com" },
    });
    expect(result).toEqual(userWithPassword);
  });

  it("returns null when the user does not exist", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

    await expect(findUserByEmail("missing@example.com")).resolves.toBeNull();
  });
});

describe("createUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates the user omitting the password from the result", async () => {
    const created = {
      id: "uuid-2",
      email: "new@example.com",
      name: "New User",
      isEmailVerified: false,
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
      updatedAt: new Date("2026-01-02T00:00:00.000Z"),
    };
    vi.mocked(prisma.user.create).mockResolvedValue(created);

    const result = await createUser({
      email: "new@example.com",
      password: "hashed-password",
      name: "New User",
    });

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        email: "new@example.com",
        password: "hashed-password",
        name: "New User",
      },
      omit: { password: true },
    });
    expect(result).toEqual(created);
  });
});
