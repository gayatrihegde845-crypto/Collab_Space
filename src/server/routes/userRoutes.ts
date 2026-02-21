import { Router } from "express";
import { jwtFilter, roleGuard } from "../security/jwtFilter";
import { UserRepository } from "../repository/userRepository";

const router = Router();

router.get("/profile", jwtFilter, roleGuard(["USER", "ADMIN"]), (req, res) => {
  const userId = (req as any).user.id;
  const user = UserRepository.findById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json({ message: "User Profile Data", user: { ...user, username: user.email } });
});

export default router;
