import express, { Application } from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import missionRoutes from "./routes/missionRoutes";
import applicationRoutes from "./routes/applicationRoutes";
import messageRoutes from "./routes/messageRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import adminRoutes from "./routes/adminRoutes";

const app: Application = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) =>
  res.json({ success: true, message: "Local Mutual Aid Network API is running" })
);

app.use("/api/auth", authRoutes);
app.use("/api/missions", missionRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);

export default app;
