import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { ApiError } from "../errors";
import { config } from "../config";

export function notFound(req: Request, res: Response): void {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      message: "Please check the submitted details.",
      errors: err.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    });
    return;
  }

  if (err instanceof ApiError) {
    res.status(err.status).json({ message: err.message, details: err.details });
    return;
  }

  const anyErr = err as { name?: string; message?: string; code?: number; keyValue?: Record<string, unknown> };

  if (anyErr?.name === "ValidationError") {
    res.status(400).json({ message: anyErr.message || "Validation failed." });
    return;
  }

  if (anyErr?.name === "CastError") {
    res.status(404).json({ message: "The requested record was not found." });
    return;
  }

  if (anyErr?.code === 11000) {
    const field = anyErr.keyValue ? Object.keys(anyErr.keyValue)[0] : "field";
    res.status(409).json({ message: `A record with this ${field} already exists.` });
    return;
  }

  if (!config.isProd) console.error(err);

  res.status(500).json({ message: "Something went wrong on our side. Please try again." });
}
