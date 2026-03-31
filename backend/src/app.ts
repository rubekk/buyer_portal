import express, { Request, Response } from "express";
import path from "node:path";
import { apiRoutes } from "./routes";
import { errorMiddleware } from "./middleware/error.middleware";

const app = express();

app.use(express.json());
app.use("/public", express.static(path.join(process.cwd(), "public")));
app.use(apiRoutes);

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ message: "OK" });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found` });
});

app.use(errorMiddleware);

export { app };
