import { WebSocket, WebSocketServer } from "ws";
import { Server } from "http";
import { JwtUtil } from "../security/jwtUtil";
import { ChatRepository, Message } from "../repository/chatRepository";
import { UserRepository } from "../repository/userRepository";

interface ExtendedWebSocket extends WebSocket {
  userId?: number;
  userName?: string;
  isAlive?: boolean;
}

export function setupChatSocket(server: Server) {
  const wss = new WebSocketServer({ noServer: true });

  // Handle upgrade manually to validate JWT
  server.on("upgrade", (request, socket, head) => {
    const url = new URL(request.url!, `http://${request.headers.host}`);
    const token = url.searchParams.get("token");

    if (!token) {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    const decoded = JwtUtil.validateToken(token);
    if (!decoded) {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
      const user = UserRepository.findByEmail(decoded.username);
      if (user) {
        (ws as ExtendedWebSocket).userId = user.id;
        (ws as ExtendedWebSocket).userName = user.name;
        wss.emit("connection", ws, request);
      } else {
        ws.close();
      }
    });
  });

  const clients = new Map<number, ExtendedWebSocket>();

  wss.on("connection", (ws: ExtendedWebSocket) => {
    if (!ws.userId) return;
    
    ws.isAlive = true;
    clients.set(ws.userId, ws);

    console.log(`User connected: ${ws.userName} (${ws.userId})`);

    // Broadcast online users
    broadcastOnlineUsers();

    ws.on("pong", () => {
      ws.isAlive = true;
    });

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case "CHAT":
            await handleChatMessage(ws, message.payload);
            break;
          case "TYPING":
            handleTyping(ws, message.payload);
            break;
          case "READ_RECEIPT":
            handleReadReceipt(ws, message.payload);
            break;
        }
      } catch (err) {
        console.error("Socket message error:", err);
      }
    });

    ws.on("close", () => {
      if (ws.userId) {
        clients.delete(ws.userId);
        broadcastOnlineUsers();
      }
    });
  });

  async function handleChatMessage(sender: ExtendedWebSocket, payload: any) {
    const { receiverId, groupId, content, type } = payload;
    
    const msg: Message = {
      sender_id: sender.userId!,
      receiver_id: receiverId,
      group_id: groupId,
      content,
      type,
      status: "SENT"
    };

    const id = ChatRepository.saveMessage(msg);
    const savedMsg = { ...msg, id, sender_name: sender.userName, timestamp: new Date().toISOString() };

    // Send back to sender
    sender.send(JSON.stringify({ type: "CHAT", payload: savedMsg }));

    if (type === "PRIVATE" && receiverId) {
      const recipient = clients.get(receiverId);
      if (recipient) {
        recipient.send(JSON.stringify({ type: "CHAT", payload: savedMsg }));
        // Mark as DELIVERED immediately since recipient is online
        ChatRepository.updateStatus(id, 'DELIVERED');
        sender.send(JSON.stringify({ type: "STATUS_UPDATE", payload: { id, status: 'DELIVERED' } }));
      }
    } else if (type === "GROUP" && groupId) {
      // Broadcast to all except sender
      wss.clients.forEach((client: any) => {
        if (client.readyState === WebSocket.OPEN && client.userId !== sender.userId) {
          client.send(JSON.stringify({ type: "CHAT", payload: savedMsg }));
        }
      });
    }
  }

  function handleTyping(sender: ExtendedWebSocket, payload: any) {
    const { receiverId, groupId, isTyping } = payload;
    const typingEvent = {
      type: "TYPING",
      payload: {
        userId: sender.userId,
        userName: sender.userName,
        isTyping,
        groupId
      }
    };

    if (receiverId) {
      const recipient = clients.get(receiverId);
      if (recipient) {
        recipient.send(JSON.stringify(typingEvent));
      }
    } else if (groupId) {
      wss.clients.forEach((client: any) => {
        if (client.readyState === WebSocket.OPEN && client.userId !== sender.userId) {
          client.send(JSON.stringify(typingEvent));
        }
      });
    }
  }

  function handleReadReceipt(sender: ExtendedWebSocket, payload: any) {
    const { senderId } = payload;
    ChatRepository.markAsRead(sender.userId!, senderId);
    
    const recipient = clients.get(senderId);
    if (recipient) {
      recipient.send(JSON.stringify({
        type: "READ_RECEIPT",
        payload: { readerId: sender.userId }
      }));
    }
  }

  function broadcastOnlineUsers() {
    const onlineUsers = Array.from(clients.values()).map(c => ({
      id: c.userId,
      name: c.userName
    }));

    const event = JSON.stringify({
      type: "ONLINE_USERS",
      payload: onlineUsers
    });

    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(event);
      }
    });
  }

  // Heartbeat
  const interval = setInterval(() => {
    wss.clients.forEach((ws: any) => {
      if (ws.isAlive === false) return ws.terminate();
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on("close", () => {
    clearInterval(interval);
  });
}
