import express from "express";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";

const router = express.Router();

/* 🔐 Middleware auth */
const authMiddleware = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "No token" });

  try {
    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: "Token inválido" });
  }
};

/* ================= GET PERFIL ================= */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const profile = await pool.query(
      "SELECT * FROM profiles WHERE user_id=$1",
      [req.userId]
    );

    const socials = await pool.query(
      "SELECT * FROM social_links WHERE user_id=$1",
      [req.userId]
    );

    res.json({
      profile: profile.rows[0] || null,
      socials: socials.rows,
    });
  } catch (err) {
    res.status(500).json({ message: "Error cargando perfil" });
  }
});

/* ================= GUARDAR PERFIL ================= */
router.post("/", authMiddleware, async (req, res) => {
  const { full_name, phone, professional_title, bio, company, socials } = req.body;

  if (!full_name || !phone) {
    return res.status(400).json({ message: "Nombre y teléfono son obligatorios" });
  }

  try {
    // Upsert perfil
    await pool.query(
      `INSERT INTO profiles (user_id, full_name, phone, professional_title, bio, company)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (user_id)
       DO UPDATE SET
         full_name=$2,
         phone=$3,
         professional_title=$4,
         bio=$5,
         company=$6`,
      [req.userId, full_name, phone, professional_title, bio, company]
    );

    // Borrar redes antiguas
    await pool.query("DELETE FROM social_links WHERE user_id=$1", [req.userId]);

    // Insertar nuevas
    if (socials && socials.length > 0) {
      for (const s of socials) {
        await pool.query(
          "INSERT INTO social_links (user_id, platform, url) VALUES ($1,$2,$3)",
          [req.userId, s.platform, s.url]
        );
      }
    }

    res.json({ message: "Perfil guardado" });
  } catch (err) {
    res.status(500).json({ message: "Error guardando perfil" });
  }
});

export default router;
