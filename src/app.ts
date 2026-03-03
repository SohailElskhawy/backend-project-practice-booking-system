import express, { Request, Response, NextFunction } from "express";
import authRoutes from "./routes/authRoutes";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
    return res.status(200).json({ ok: true });
});

app.use("/api/auth", authRoutes);

// basic error handler
app.use((err: Error & { statusCode?: number; code?: string }, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.statusCode ?? 500;
    return res.status(status).json({
        message: err.message || "Internal Server Error",
        code: err.code,
    });
});

export default app;