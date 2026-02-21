import { Request, Response, NextFunction } from "express";
import { JwtUtil } from "./jwtUtil";

export const jwtFilter = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    const decoded = JwtUtil.validateToken(token);

    if (decoded) {
      (req as any).user = decoded;
      return next();
    }
  }

  res.status(401).json({ message: "Unauthorized" });
};

export const roleGuard = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (user && roles.includes(user.role)) {
      return next();
    }
    res.status(403).json({ message: "Forbidden" });
  };
};
