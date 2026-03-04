import express from "express";
import authRoutes from "./routes/authRoutes";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
    return res.status(200).json({ ok: true });
});

app.use("/api/v1/auth", authRoutes);

app.use(errorHandler);

export default app;