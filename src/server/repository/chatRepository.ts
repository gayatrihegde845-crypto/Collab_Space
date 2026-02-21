import db from "../config/db";

export interface Message {
  id?: number;
  sender_id: number;
  receiver_id?: number;
  group_id?: string;
  content: string;
  type: 'PRIVATE' | 'GROUP';
  status: 'SENT' | 'DELIVERED' | 'READ';
  timestamp?: string;
  sender_name?: string;
}

export class ChatRepository {
  static saveMessage(msg: Message): number {
    const stmt = db.prepare(
      "INSERT INTO messages (sender_id, receiver_id, group_id, content, type, status) VALUES (?, ?, ?, ?, ?, ?)"
    );
    const result = stmt.run(msg.sender_id, msg.receiver_id || null, msg.group_id || null, msg.content, msg.type, msg.status);
    return result.lastInsertRowid as number;
  }

  static getPrivateHistory(user1: number, user2: number, limit = 50, offset = 0): Message[] {
    const stmt = db.prepare(`
      SELECT m.*, u.name as sender_name 
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE (sender_id = ? AND receiver_id = ?) 
         OR (sender_id = ? AND receiver_id = ?)
      ORDER BY timestamp DESC
      LIMIT ? OFFSET ?
    `);
    return (stmt.all(user1, user2, user2, user1, limit, offset) as Message[]).reverse();
  }

  static getGroupHistory(groupId: string, limit = 50, offset = 0): Message[] {
    const stmt = db.prepare(`
      SELECT m.*, u.name as sender_name 
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE group_id = ?
      ORDER BY timestamp DESC
      LIMIT ? OFFSET ?
    `);
    return (stmt.all(groupId, limit, offset) as Message[]).reverse();
  }

  static updateStatus(messageId: number, status: 'DELIVERED' | 'READ') {
    const stmt = db.prepare("UPDATE messages SET status = ? WHERE id = ? AND status != 'READ'");
    stmt.run(status, messageId);
  }

  static markAsRead(receiverId: number, senderId: number) {
    const stmt = db.prepare("UPDATE messages SET status = 'READ' WHERE receiver_id = ? AND sender_id = ? AND status != 'READ'");
    stmt.run(receiverId, senderId);
  }

  static getAllUsers(excludeId: number) {
    const stmt = db.prepare("SELECT id, name, email, role FROM users WHERE id != ?");
    return stmt.all(excludeId);
  }
}
