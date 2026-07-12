import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { pool } from "../db/pool.js";
import { config } from "../config.js";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler } from "../utils/async.js";

const router = Router();
const credentials = z.object({ email: z.email().transform(v => v.toLowerCase()), password: z.string().min(8) });
router.post("/register", asyncHandler(async (req, res) => {
  const input = credentials.extend({ name: z.string().min(2).max(100) }).parse(req.body);
  const exists = await pool.query("SELECT 1 FROM users WHERE email=$1", [input.email]);
  if (exists.rowCount) return res.status(409).json({ message: "البريد الإلكتروني مستخدم مسبقًا" });
  const hash = await bcrypt.hash(input.password, 12);
  const { rows } = await pool.query("INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email,role", [input.name, input.email, hash]);
  return res.status(201).json(rows[0]);
}));
router.post("/login", asyncHandler(async (req, res) => {
  const input = credentials.parse(req.body);
  const { rows } = await pool.query("SELECT * FROM users WHERE email=$1", [input.email]);
  if (!rows[0] || !(await bcrypt.compare(input.password, rows[0].password_hash))) return res.status(401).json({ message: "البريد أو كلمة المرور غير صحيحة" });
  const payload = { id: rows[0].id, email: rows[0].email, role: rows[0].role };
  const accessToken = jwt.sign(payload, config.JWT_SECRET, { expiresIn: "1h" });
  return res.json({ accessToken, user: { ...payload, name: rows[0].name } });
}));
router.get("/me", authenticate, asyncHandler(async (req, res) => {
  const { rows } = await pool.query("SELECT id,name,email,role,created_at FROM users WHERE id=$1", [req.user!.id]); return res.json(rows[0]);
}));
export default router;
