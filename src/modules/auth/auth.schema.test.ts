import { describe, it, expect } from "vitest";
import { ZodError } from "zod";
import { loginSchema, registerSchema } from "./auth.schema.js";

describe("loginSchema", () => {
  it("parses a valid login input", () => {
    const result = loginSchema.parse({
      email: "user@example.com",
      password: "secret123",
    });

    expect(result).toEqual({
      email: "user@example.com",
      password: "secret123",
    });
  });

  it("rejects an invalid email", () => {
    expect(() =>
      loginSchema.parse({ email: "not-an-email", password: "secret123" }),
    ).toThrow(ZodError);
  });

  it("rejects a password shorter than 6 characters", () => {
    expect(() =>
      loginSchema.parse({ email: "user@example.com", password: "12345" }),
    ).toThrow(ZodError);
  });

  it("rejects missing fields", () => {
    expect(() => loginSchema.parse({})).toThrow(ZodError);
    expect(() => loginSchema.parse({ email: "user@example.com" })).toThrow(ZodError);
  });
});

describe("registerSchema", () => {
  it("parses a valid registration with name", () => {
    const result = registerSchema.parse({
      name: "John Doe",
      email: "john@example.com",
      password: "secret123",
    });

    expect(result.name).toBe("John Doe");
  });

  it("parses a valid registration without name", () => {
    const result = registerSchema.parse({
      email: "john@example.com",
      password: "secret123",
    });

    expect(result.name).toBeUndefined();
  });

  it("rejects an invalid email", () => {
    expect(() =>
      registerSchema.parse({
        email: "invalid",
        password: "secret123",
      }),
    ).toThrow(ZodError);
  });

  it("rejects a password shorter than 6 characters", () => {
    expect(() =>
      registerSchema.parse({
        email: "john@example.com",
        password: "123",
      }),
    ).toThrow(ZodError);
  });
});
