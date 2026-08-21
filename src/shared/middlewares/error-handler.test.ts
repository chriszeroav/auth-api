import { describe, it, expect, vi, type Mock } from "vitest";
import { z, type ZodError } from "zod";
import { AppError } from "../errors/app-error.js";
import { errorHandler } from "./error-handler.js";

const req = {} as never;
const next = vi.fn();

const createRes = () => {
  const res = {} as Record<string, Mock>;
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
};

describe("errorHandler", () => {
  it("returns 400 with VALIDATION_ERROR details for a ZodError", () => {
    const res = createRes();
    const { error } = z
      .object({ email: z.email() })
      .safeParse({ email: "not-an-email" });

    errorHandler(error as ZodError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    const payload = res.json.mock.calls[0][0];
    expect(payload).toEqual({
      success: false,
      data: null,
      error: {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        details: expect.any(Array),
      },
    });
  });

  it("returns the AppError status code, code and message", () => {
    const res = createRes();
    const error = new AppError(409, "Email already in use", "EMAIL_ALREADY_EXISTS");

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      error: {
        code: "EMAIL_ALREADY_EXISTS",
        message: "Email already in use",
      },
    });
  });

  it("returns 401 for AppError credentials errors", () => {
    const res = createRes();
    const error = new AppError(401, "Invalid credentials", "INVALID_CREDENTIALS");

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: { code: "INVALID_CREDENTIALS", message: "Invalid credentials" },
      }),
    );
  });

  it("returns 500 INTERNAL_SERVER_ERROR for unknown errors", () => {
    const res = createRes();

    errorHandler(new Error("boom"), req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      data: null,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "Internal server error",
      },
    });
  });
});
