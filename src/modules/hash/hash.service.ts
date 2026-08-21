import { hash, compare } from "bcrypt";

const SALT_ROUNDS = 10;

export const hashPassword = async (password: string) => {
  return hash(password, SALT_ROUNDS);
};

export const comparePasswords = async (password: string, hash: string) => {
  return compare(password, hash);
};
