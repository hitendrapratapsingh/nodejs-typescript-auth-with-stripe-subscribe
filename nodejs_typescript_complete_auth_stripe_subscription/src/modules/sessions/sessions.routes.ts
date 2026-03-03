import { Router } from "express";
import { SessionsService } from "./sessions.service";
import { authMiddleware } from "../../shared/middlewares/auth";

const router = Router();

router.get("/", authMiddleware, async (req: any, res) => {
  const sessions = await SessionsService.getUserSessions(req.user.id);
  res.json(sessions);
});

router.delete("/:id", authMiddleware, async (req: any, res) => {
  await SessionsService.revokeSession(Number(req.params.id), req.user.id);
  res.json({ message: "Session revoked" });
});

router.post("/logout-all", authMiddleware, async (req: any, res) => {
  await SessionsService.revokeAll(req.user.id);
  res.json({ message: "All sessions revoked" });
});

export default router;
