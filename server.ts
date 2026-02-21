import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { createServer } from "http";
import { setupSecurity } from "./src/server/security/securityConfig";
import authRoutes from "./src/server/routes/authRoutes";
import adminRoutes from "./src/server/routes/adminRoutes";
import userRoutes from "./src/server/routes/userRoutes";
import chatRoutes from "./src/server/routes/chatRoutes";
import { setupChatSocket } from "./src/server/socket/chatSocket";

dotenv.config();

async function startServer() {
  const app = express();
  const server = createServer(app);
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/user", userRoutes);
  app.use("/api/chat", chatRoutes);

  // Security Configuration
  setupSecurity(app);

  // WebSocket Setup
  setupChatSocket(server);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
