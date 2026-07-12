import { Router } from "express";
import OpenAI from "openai";
import { z } from "zod";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler } from "../utils/async.js";
import { config } from "../config.js";

const router = Router(); router.use(authenticate);
router.post("/analyze-job", asyncHandler(async (req, res) => {
  const { description } = z.object({ description: z.string().min(50).max(12000) }).parse(req.body);
  if (!config.OPENAI_API_KEY) return res.json({ matchScore: 82, summary: "هذه فرصة قوية لمطور Full Stack. ركّز في سيرتك على React وNode.js وقواعد البيانات، وأضف نتائج قابلة للقياس لمشاريعك.", strengths: ["React وNode.js", "خبرة تطبيقات متكاملة"], gaps: ["إبراز خبرة النشر السحابي"] });
  const openai = new OpenAI({ apiKey: config.OPENAI_API_KEY });
  const response = await openai.responses.create({ model: config.OPENAI_MODEL, input: `حلل الوصف الوظيفي التالي لمطور Full Stack. أرجع JSON عربي فقط بالحقول matchScore (0-100), summary, strengths, gaps:\n${description}` });
  const parsed = JSON.parse(response.output_text.replace(/```json|```/g, "")); return res.json(parsed);
}));
export default router;
