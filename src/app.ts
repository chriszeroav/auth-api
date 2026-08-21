import express from "express";
import { authRouter } from "./modules/auth/auth.routes.js";
import { errorHandler } from "./shared/middlewares/error-handler.js";

export const app = express();

app.use(express.json());
app.use("/auth", authRouter);

app.use(errorHandler);
