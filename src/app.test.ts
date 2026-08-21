import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "./app.js";
import { prisma } from "./config/prisma.js";
import { comparePasswords, hashPassword } from "./modules/hash/hash.service.js";

vi.mock("./config/prisma.js", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock("./modules/hash/hash.service.js", () => ({
  hashPassword: vi.fn(async (password: string) => `hashed:${password}`),
  comparePasswords: vi.fn(async () => true),
}));

const userWithPassword = {
  id: "uuid-1",
  email: "user@example.com",
  password: "hashed:secret123",
  name: "User",
  isEmailVerified: false,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

const createdUser = {
  id: "uuid-2",
  email: "new@example.com",
  name: "New User",
  isEmailVerified: false,
  createdAt: new Date("2026-01-02T00:00:00.000Z"),
  updatedAt: new Date("2026-01-02T00:00:00.000Z"),
};

describe("POST /auth/register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers a user and returns it without the password", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.user.create).mockResolvedValue(createdUser);

    const res = await request(app).post("/auth/register").send({
      email: "new@example.com",
      password: "secret123",
      name: "New User",
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: {
        id: "uuid-2",
        email: "new@example.com",
        name: "New User",
        isEmailVerified: false,
        createdAt: "2026-01-02T00:00:00.000Z",
        updatedAt: "2026-01-02T00:00:00.000Z",
      },
      error: null,
    });
    expect(res.body.data).not.toHaveProperty("password");
    expect(hashPassword).toHaveBeenCalledWith("secret123");
  });

  it("returns 409 when the email is already in use", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(userWithPassword);

    const res = await request(app).post("/auth/register").send({
      email: "user@example.com",
      password: "secret123",
    });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      success: false,
      data: null,
      error: {
        code: "EMAIL_ALREADY_EXISTS",
        message: "Email already in use",
      },
    });
  });

  it("returns 400 for an invalid email", async () => {
    const res = await request(app).post("/auth/register").send({
      email: "not-an-email",
      password: "secret123",
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 400 for a password shorter than 6 characters", async () => {
    const res = await request(app).post("/auth/register").send({
      email: "new@example.com",
      password: "123",
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("POST /auth/login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("logs in and returns the user without the password", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(userWithPassword);

    const res = await request(app).post("/auth/login").send({
      email: "user@example.com",
      password: "secret123",
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe("user@example.com");
    expect(res.body.data).not.toHaveProperty("password");
  });

  it("returns 401 for a wrong password", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(userWithPassword);
    vi.mocked(comparePasswords).mockResolvedValue(false);

    const res = await request(app).post("/auth/login").send({
      email: "user@example.com",
      password: "wrong-password",
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: "INVALID_CREDENTIALS",
      message: "Invalid credentials",
    });
  });

  it("returns 401 for an unknown email", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

    const res = await request(app).post("/auth/login").send({
      email: "missing@example.com",
      password: "secret123",
    });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("INVALID_CREDENTIALS");
  });

  it("returns 400 for an invalid body", async () => {
    const res = await request(app).post("/auth/login").send({
      email: "not-an-email",
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("unknown routes", () => {
  it("returns Express's default 404", async () => {
    const res = await request(app).get("/unknown-route");

    expect(res.status).toBe(404);
  });
});
