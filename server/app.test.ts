import { describe,expect,it,vi } from "vitest";
import request from "supertest";
vi.mock("./db/pool.js",()=>({pool:{query:vi.fn(),end:vi.fn()}}));
import { app } from "./app.js";
describe("API",()=>{it("returns health status",async()=>{const r=await request(app).get("/api/health");expect(r.status).toBe(200);expect(r.body.status).toBe("ok")});it("protects private routes",async()=>{const r=await request(app).get("/api/applications");expect(r.status).toBe(401)});it("rejects invalid login input",async()=>{const r=await request(app).post("/api/auth/login").send({email:"bad",password:"1"});expect(r.status).toBe(400)})});
