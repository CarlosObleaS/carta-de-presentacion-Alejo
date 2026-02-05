import "./db.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import profileRoutes from "./routes/profile.routes.js";

dotenv.config();

const app = express();

app.use("/uploads", express.static("uploads"));
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);

app.listen(4000, () => {
  console.log("🚀 Backend corriendo en http://localhost:4000");
});
