import jwt from "jsonwebtoken";
import { Role } from "../dto/userDto";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";
const JWT_EXPIRY = "1h";

export class JwtUtil {
  static generateToken(userId: number, username: string, role: Role): string {
    return jwt.sign({ id: userId, username, role }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
  }

  static validateToken(token: string): any {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      return null;
    }
  }
}
