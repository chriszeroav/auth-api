import { LoginInput, RegisterInput } from "./auth.schema.js";
import { createUser, findUserByEmail } from "../user/user.service.js";
import { comparePasswords, hashPassword } from "../hash/hash.service.js";
import { AppError } from "../../shared/errors/app-error.js";

export const loginUser = async (data: LoginInput) => {
  const foundUser = await findUserByEmail(data.email);
  if (!foundUser) {
    throw new AppError(401, "Invalid credentials", "INVALID_CREDENTIALS");
  }
  const isMatch = await comparePasswords(data.password, foundUser.password);
  if (!isMatch) {
    throw new AppError(401, "Invalid credentials", "INVALID_CREDENTIALS");
  }

  const { password, ...user } = foundUser;
  return user;
};

export const registerUser = async (data: RegisterInput) => {
  const foundUser = await findUserByEmail(data.email);
  if (foundUser) {
    throw new AppError(409, "Email already in use", "EMAIL_ALREADY_EXISTS");
  }
  const hashedPassword = await hashPassword(data.password);
  const user = await createUser({ ...data, password: hashedPassword });
  return user;
};
