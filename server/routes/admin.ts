import { Router } from "express";
import { pool } from "../db/pool.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../utils/async.js";
const router=Router(); router.use(authenticate,authorize("ADMIN"));
router.get("/users",asyncHandler(async(_req,res)=>{const {rows}=await pool.query(`SELECT u.id,u.name,u.email,u.role,u.created_at,COUNT(a.id)::int application_count FROM users u LEFT JOIN applications a ON a.user_id=u.id GROUP BY u.id ORDER BY u.created_at DESC`);res.json({data:rows});}));
router.get("/stats",asyncHandler(async(_req,res)=>{const {rows}=await pool.query(`SELECT COUNT(DISTINCT u.id)::int users,COUNT(a.id)::int applications,COUNT(a.id) FILTER(WHERE a.status='OFFER')::int offers FROM users u LEFT JOIN applications a ON true`);res.json(rows[0]);}));
export default router;
