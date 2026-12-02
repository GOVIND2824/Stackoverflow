import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./connectMongoDb.js";
import userRoutes from "./routes/users.js";
import questionRoutes from "./routes/Questions.js";
import answerRoutes from "./routes/Answers.js";

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: ["https://govindstack-overflow-clone.netlify.app", "http://localhost:3000"] }));
app.use(express.json({ limit: "1mb" }));
app.get("/", (_req, res) => res.json({ service: "Stack Overflow Clone API" }));

async function requireDatabase(_req, res, next) {
  res.set("Cache-Control", "no-store");
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(503).json({ message: "The service is being configured. Please try again later." });
  }
  try {
    await connectDB();
    next();
  } catch {
    res.status(503).json({ message: "The database is unavailable. Please try again later." });
  }
}

app.get("/health", requireDatabase, (_req, res) => res.json({ status: "ready" }));
app.use("/user", requireDatabase, userRoutes);
app.use("/questions", requireDatabase, questionRoutes);
app.use("/answer", requireDatabase, answerRoutes);
export default app;
