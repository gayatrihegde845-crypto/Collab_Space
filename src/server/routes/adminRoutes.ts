import { Router } from "express";
import { jwtFilter, roleGuard } from "../security/jwtFilter";

const router = Router();

router.get("/dashboard", jwtFilter, roleGuard(["ADMIN"]), (req, res) => {
  res.json({ message: "Welcome to Admin Dashboard", user: (req as any).user });
});

export default router;
