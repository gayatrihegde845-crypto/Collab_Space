import { Router } from "express";
import { jwtFilter } from "../security/jwtFilter";
import { ChatRepository } from "../repository/chatRepository";
import { UserRepository } from "../repository/userRepository";

const router = Router();

router.get("/history/private/:otherUserId", jwtFilter, (req, res) => {
  const userId = (req as any).user.id;
  const otherUserId = parseInt(req.params.otherUserId);
  const history = ChatRepository.getPrivateHistory(userId, otherUserId);
  res.json(history);
});

router.get("/history/group/:groupId", jwtFilter, (req, res) => {
  const history = ChatRepository.getGroupHistory(req.params.groupId);
  res.json(history);
});

router.get("/users", jwtFilter, (req, res) => {
  const userId = (req as any).user.id;
  const users = ChatRepository.getAllUsers(userId);
  res.json(users);
});

export default router;
