import db from "../config/db";
import { User, Role } from "../dto/userDto";

export class UserRepository {
  static findByEmail(email: string): User | undefined {
    const stmt = db.prepare("SELECT * FROM users WHERE email = ?");
    return stmt.get(email) as User | undefined;
  }

  static save(user: User): number {
    const stmt = db.prepare(
      "INSERT INTO users (name, email, auth_id, role) VALUES (?, ?, ?, ?)"
    );
    const result = stmt.run(user.name, user.email, user.authId, user.role);
    return result.lastInsertRowid as number;
  }

  static findById(id: number): User | undefined {
    const stmt = db.prepare("SELECT id, name, email, role FROM users WHERE id = ?");
    return stmt.get(id) as User | undefined;
  }
}
