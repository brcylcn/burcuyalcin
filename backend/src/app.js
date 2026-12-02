import express from "express";
import cors from "cors";
import eventRoutes from "./routes/event-routes.js";
import authRoutes from "./routes/auth-routes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Health-Check endpoint'i
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    student: "C2221031010",
  });
});

// Kullanıcı kayıt ve giriş rotaları
app.use("/auth", authRoutes);

// Etkinlik rotaları
app.use("/events", eventRoutes);

// Eşleşmeyen rotalar için 404
app.use((req, res) => {
  res.status(404).json({
    error: { message: "Route not found" },
  });
});

// Beklenmeyen hatalar için 500
app.use((err, req, res, next) => {
  console.error(err.message);

  res.status(500).json({
    error: { message: "Server error" },
  });
});

export default app;