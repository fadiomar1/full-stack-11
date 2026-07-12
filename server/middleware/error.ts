import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
export function notFound(_req: Request, res: Response) { res.status(404).json({ message: "المسار غير موجود" }); }
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) return res.status(400).json({ message: "البيانات غير صالحة", errors: error.issues });
  console.error(error); return res.status(500).json({ message: "حدث خطأ غير متوقع" });
}
