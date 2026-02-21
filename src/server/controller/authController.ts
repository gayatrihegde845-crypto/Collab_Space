import { Request, Response } from "express";
import { AuthService } from "../service/authService";

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const { name, email, authId, role } = req.body;
      await AuthService.register({ name, email, authId, role });
      res.status(201).json({ message: "User registered successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const { email, authId } = req.body;
      const token = await AuthService.login(email, authId);
      res.json({ token });
    } catch (error: any) {
      res.status(401).json({ message: error.message });
    }
  }
}
