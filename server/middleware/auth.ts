import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ message: "يلزم تسجيل الدخول" });
  try { req.user = jwt.verify(token, config.JWT_SECRET) as Express.Request["user"]; next(); }
  catch { return res.status(401).json({ message: "جلسة غير صالحة أو منتهية" }); }
}
export function authorize(...roles: Array<"USER" | "ADMIN">) {
  return (req: Request, res: Response, next: NextFunction) => req.user && roles.includes(req.user.role) ? next() : res.status(403).json({ message: "ليس لديك صلاحية لهذا الإجراء" });
}
