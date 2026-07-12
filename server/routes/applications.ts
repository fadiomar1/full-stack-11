import { Router } from "express";
import { z } from "zod";
import { pool } from "../db/pool.js";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler } from "../utils/async.js";

const router = Router(); router.use(authenticate);
const schema = z.object({ company: z.string().min(2).max(120), position: z.string().min(2).max(160), location: z.string().max(120).optional().default(""), status: z.enum(["SAVED","APPLIED","INTERVIEW","OFFER","REJECTED"]).default("APPLIED"), jobUrl: z.url().optional(), notes: z.string().max(3000).optional(), matchScore: z.number().int().min(0).max(100).optional() });
router.get("/", asyncHandler(async (req, res) => { const { rows } = await pool.query("SELECT * FROM applications WHERE user_id=$1 ORDER BY applied_at DESC", [req.user!.id]); res.json({ data: rows }); }));
router.post("/", asyncHandler(async (req, res) => { const x = schema.parse(req.body); const { rows } = await pool.query(`INSERT INTO applications(user_id,company,position,location,status,job_url,notes,match_score) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`, [req.user!.id,x.company,x.position,x.location,x.status,x.jobUrl,x.notes,x.matchScore]); res.status(201).json(rows[0]); }));
router.patch("/:id", asyncHandler(async (req, res) => { const x = schema.partial().parse(req.body); const current = await pool.query("SELECT * FROM applications WHERE id=$1 AND user_id=$2", [req.params.id,req.user!.id]); if (!current.rows[0]) return res.status(404).json({message:"الطلب غير موجود"}); const merged={...current.rows[0],...x}; const {rows}=await pool.query(`UPDATE applications SET company=$1,position=$2,location=$3,status=$4,notes=$5,match_score=$6,updated_at=NOW() WHERE id=$7 RETURNING *`,[merged.company,merged.position,merged.location,merged.status,merged.notes,merged.matchScore ?? merged.match_score,req.params.id]); return res.json(rows[0]); }));
router.delete("/:id", asyncHandler(async (req, res) => { const result=await pool.query("DELETE FROM applications WHERE id=$1 AND user_id=$2",[req.params.id,req.user!.id]); return result.rowCount ? res.status(204).send() : res.status(404).json({message:"الطلب غير موجود"}); }));
export default router;
