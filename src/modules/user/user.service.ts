import { prisma } from "../../config/prisma.js";
import { CreateUserInput } from "./user.schema.js";

export const findUserByEmail = async (email: string) => {
  return prisma.user.findUnique({ where: { email } });
};

export const createUser = async (values: CreateUserInput) => {
  return prisma.user.create({
    data: { ...values },
    omit: { password: true },
  });
};
