import express, { Request as ExpressRequest, Response as ExpressResponse } from "express";
import path from "node:path";
import cors from "cors";
import { env } from "./config/env";
import { apiRoutes } from "./routes";
import { errorMiddleware } from "./middleware/error.middleware";

const app = express();

const origin = env.allowedOrigins.includes("*") ? "*" : env.allowedOrigins;

app.use(cors({ origin, credentials: true }));
app.use(express.json());
app.use("/public", express.static(path.join(process.cwd(), "public")));
app.use(apiRoutes);

app.get("/health", (_req: ExpressRequest, res: ExpressResponse) => {
  res.status(200).json({ message: "OK" });
});

app.use((req: ExpressRequest, res: ExpressResponse) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found` });
});

app.use(errorMiddleware);

export { app };
