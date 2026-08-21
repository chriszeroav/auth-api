import { Request, Response } from "express";
import { loginSchema, registerSchema } from "./auth.schema.js";
import { loginUser, registerUser } from "./auth.service.js";

export const login = async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);
  const user = await loginUser(data);
  res.json({ data: user, success: true, error: null });
};

export const register = async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);
  const user = await registerUser(data);
  res.json({ data: user, success: true, error: null });
};
