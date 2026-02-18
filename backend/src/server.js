import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import socialRoutes from "./routes/social.routes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Servir imágenes
app.use("/uploads", express.static("uploads"));

// Rutas API
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/socials", socialRoutes);

app.get("/", (req, res) => {
  res.json({ message: "API funcionando correctamente 🚀" });
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Backend corriendo en http://localhost:${PORT}`);
});
