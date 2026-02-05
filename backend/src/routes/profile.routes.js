import express from "express";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { uploadAvatar } from "../middleware/uploadAvatar.js";

const router = express.Router();

/* ================= UTIL ================= */
function generateUsername(fullName) {
  return fullName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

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

/* ================= GUARDAR PERFIL ================= */
router.post(
  "/",
  authMiddleware,
  uploadAvatar.single("avatar"),
  async (req, res) => {
    const { full_name, bio, socials } = req.body;

    if (!full_name) {
      return res
        .status(400)
        .json({ message: "El nombre es obligatorio" });
    }

    const username = generateUsername(full_name);

    const avatarUrl = req.file
      ? `/uploads/avatars/${req.file.filename}`
      : null;

    try {
      await pool.query(
        `
        INSERT INTO profiles (user_id, full_name, bio, avatar)
        VALUES ($1,$2,$3,$4)
        ON CONFLICT (user_id)
        DO UPDATE SET
          full_name = $2,
          bio = $3,
          avatar = COALESCE($4, profiles.avatar)
        `,
        [req.userId, full_name, bio, avatarUrl]
      );

      await pool.query(
        "UPDATE users SET username=$1 WHERE id=$2",
        [username, req.userId]
      );

      await pool.query(
        "DELETE FROM social_links WHERE user_id=$1",
        [req.userId]
      );

      if (socials) {
        for (const s of JSON.parse(socials)) {
          if (s.url?.trim()) {
            await pool.query(
              "INSERT INTO social_links (user_id, platform, url) VALUES ($1,$2,$3)",
              [req.userId, s.platform, s.url]
            );
          }
        }
      }

      res.json({ message: "Perfil guardado", username });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al guardar perfil" });
    }
  }
);

/* ================= PERFIL PÚBLICO ================= */
router.get("/public/:username", async (req, res) => {
  const { username } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT p.full_name, p.bio, p.avatar, p.user_id
      FROM users u
      JOIN profiles p ON p.user_id = u.id
      WHERE u.username = $1
      `,
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Perfil no encontrado" });
    }

    const profile = result.rows[0];

    const socials = await pool.query(
      "SELECT platform, url FROM social_links WHERE user_id=$1",
      [profile.user_id]
    );

    res.json({ profile, socials: socials.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

export default router;
