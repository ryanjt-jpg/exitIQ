import express from "express";
import helmet from "helmet";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { env } from "./config.js";
import interviewRoutes from "./routes/interview.js";
import responsesRoutes from "./routes/responses.js";
import digestRoutes from "./routes/digest.js";
import billingRoutes from "./routes/billing.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webDistPath = path.resolve(__dirname, "../../apps/web/dist");
const widgetDistPath = path.resolve(__dirname, "../../apps/widget/dist");

const app = express();

const corsOptionsDelegate = (req, callback) => {
  const origin = req.header("Origin");

  if (!origin) {
    return callback(null, { origin: true, credentials: true });
  }

  if (req.path.startsWith("/api/interview")) {
    return callback(null, { origin: true, credentials: true });
  }

  if (origin === env.FRONTEND_URL) {
    return callback(null, { origin: true, credentials: true });
  }

  return callback(null, { origin: false });
};

app.use(helmet());
app.use(cors(corsOptionsDelegate));
app.options("*", cors(corsOptionsDelegate));

app.use("/api/billing/webhook", express.raw({ type: "application/json" }));
app.use(express.json({ limit: "256kb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, uptime: process.uptime() });
});

app.get("/api/public-config", (_req, res) => {
  res.json({
    supabaseUrl: env.SUPABASE_URL,
    supabaseAnonKey: env.SUPABASE_ANON_KEY
  });
});

app.use("/api/interview", interviewRoutes);
app.use("/api/responses", responsesRoutes);
app.use("/api/digest", digestRoutes);
app.use("/api/billing", billingRoutes);

app.use("/widget", express.static(widgetDistPath));

if (env.NODE_ENV === "production") {
  app.use(express.static(webDistPath));

  app.get(/^\/(?!api|widget).*/, (_req, res) => {
    res.sendFile(path.join(webDistPath, "index.html"));
  });
} else {
  app.get("/", (_req, res) => {
    res.json({
      name: "ExitIQ API",
      status: "running",
      docs: {
        health: "GET /health",
        startInterview: "POST /api/interview/start",
        replyInterview: "POST /api/interview/reply",
        responses: "GET /api/responses (auth required)",
        digest: "POST /api/digest/generate (auth required)",
        billingCheckout: "POST /api/billing/checkout (auth required)",
        billingWebhook: "POST /api/billing/webhook",
        widget: "GET /widget/booked.js"
      }
    });
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const port = Number(process.env.PORT || env.PORT || 3001);
const host = process.env.HOST || "0.0.0.0";
const server = app.listen(port, host, () => {
  console.log(`API listening on http://${host}:${port}`);
});

process.on("SIGTERM", () => {
  server.close(() => process.exit(0));
});
