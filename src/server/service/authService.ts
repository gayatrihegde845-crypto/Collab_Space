import bcrypt from "bcryptjs";
import { UserRepository } from "../repository/userRepository";
import { User, Role } from "../dto/userDto";
import { JwtUtil } from "../security/jwtUtil";

export class AuthService {
  static async register(user: User): Promise<void> {
    const existingUser = UserRepository.findByEmail(user.email);
    if (existingUser) {
      throw new Error("Email already exists");
    }

    const hashedAuthId = await bcrypt.hash(user.authId!, 10);
    UserRepository.save({
      ...user,
      authId: hashedAuthId,
    });
  }

  static async login(email: string, authId: string): Promise<string> {
    const user = UserRepository.findByEmail(email);
    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isAuthIdValid = await bcrypt.compare(authId, (user as any).auth_id);
    if (!isAuthIdValid) {
      throw new Error("Invalid credentials");
    }

    return JwtUtil.generateToken(user.id!, user.email, user.role);
  }
}
