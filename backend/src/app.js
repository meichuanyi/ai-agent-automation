const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth.routes.js");
const taskRoutes = require("./routes/task.routes.js");
const workflowRoutes = require("./routes/workflow.routes");
const agentRoutes = require("./routes/agent.routes");
const logRoutes = require("./routes/log.routes");
const scheduleRoutes = require("./routes/schedule.routes");
const webhookRoutes = require("./routes/webhook.routes"); // admin
const webhookPublicRoutes = require("./routes/webhook.public.routes"); // public
const documentRoutes = require("./routes/document.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const settingsRoutes = require("./routes/settings.routes");
const systemRoutes = require("./routes/system.routes");
const templateRoutes = require("./routes/template.routes");
const memoryRoutes = require("./routes/memory.routes");
const assistantRoutes = require("./routes/assistant.routes");
require("dotenv").config();

const app = express();

// Enhanced CORS for frontend development
app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// health
app.get("/health", (req, res) => res.json({ ok: true, ts: Date.now() }));

// routes
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/workflows", workflowRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/webhook", webhookPublicRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/system", systemRoutes);
app.use("/api/memory", memoryRoutes);
app.use("/api/assistant", assistantRoutes);

// generic 404
app.use((req, res) => res.status(404).json({ error: "Not found" }));

module.exports = app;
