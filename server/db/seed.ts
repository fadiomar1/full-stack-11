import bcrypt from "bcryptjs";
import { pool } from "./pool.js";

const password = await bcrypt.hash("Demo123!", 12);
const { rows } = await pool.query(
  `INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,'ADMIN')
   ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name RETURNING id`,
  ["أحمد محمد", "demo@careerpilot.dev", password]
);
await pool.query(`DELETE FROM applications WHERE user_id=$1`, [rows[0].id]);
await pool.query(`INSERT INTO applications(user_id,company,position,location,status,match_score,applied_at) VALUES
($1,'TechFlow','Senior Frontend Developer','الرياض · هجين','INTERVIEW',92,NOW()-INTERVAL '2 days'),
($1,'Nexa Labs','Full Stack Engineer','عن بُعد','APPLIED',86,NOW()-INTERVAL '5 days'),
($1,'CloudNine','React Developer','دبي','OFFER',89,NOW()-INTERVAL '9 days'),
($1,'DataPulse','Software Engineer','عمّان','SAVED',78,NOW()-INTERVAL '12 days')`, [rows[0].id]);
console.log("Demo data seeded."); await pool.end();
