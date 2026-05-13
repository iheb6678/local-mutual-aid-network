import dotenv from "dotenv";
import http from "http";
import app from "./app";
import { connectDB } from "./config/db";
import { initializeSocket } from "./socket";

dotenv.config();

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();

  const httpServer = http.createServer(app);

  const io = initializeSocket(httpServer);
  app.set("io", io);

  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("Socket.IO messaging is enabled");
  });
};

start();
