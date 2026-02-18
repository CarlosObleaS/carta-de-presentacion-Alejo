import express from "express";
import { pool } from "../db.js";
import { uploadAvatar } from "../middleware/uploadAvatar.js";
import { verifyToken } from "../middleware/auth.js";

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

/* ================= GUARDAR PERFIL ================= */
router.post(
  "/",
  verifyToken,
  uploadAvatar.single("avatar"),
  async (req, res) => {
    try {
      const { full_name, bio, socials } = req.body;

      if (!full_name) {
        return res.status(400).json({ message: "El nombre es obligatorio" });
      }

      const username = generateUsername(full_name);

      const avatarUrl = req.file
        ? `/uploads/avatars/${req.file.filename}`
        : null;

      /* 1️⃣ Guardar o actualizar perfil */
      const profileResult = await pool.query(
        `
        INSERT INTO profiles (user_id, full_name, bio, avatar)
        VALUES ($1,$2,$3,$4)
        ON CONFLICT (user_id)
        DO UPDATE SET
          full_name = $2,
          bio = $3,
          avatar = COALESCE($4, profiles.avatar)
        RETURNING id
        `,
        [req.userId, full_name, bio, avatarUrl]
      );

      const profileId = profileResult.rows[0].id;

      /* 2️⃣ Actualizar username en users */
      await pool.query(
        "UPDATE users SET username=$1 WHERE id=$2",
        [username, req.userId]
      );

      /* 3️⃣ Redes sociales */
      await pool.query(
        "DELETE FROM social_links WHERE profile_id=$1",
        [profileId]
      );

      if (socials) {
        const parsed = JSON.parse(socials);

        for (const s of parsed) {
          if (s.url?.trim()) {
            await pool.query(
              "INSERT INTO social_links (profile_id, platform, url) VALUES ($1,$2,$3)",
              [profileId, s.platform, s.url]
            );
          }
        }
      }

      res.json({ message: "Perfil guardado", username });
    } catch (err) {
      console.error("PROFILE SAVE ERROR:", err);
      res.status(500).json({ message: "Error al guardar perfil" });
    }
  }
);

/* ================= PERFIL PRIVADO (DASHBOARD) ================= */
router.get("/me", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT p.id, p.full_name, p.bio, p.avatar, u.username
      FROM users u
      JOIN profiles p ON p.user_id = u.id
      WHERE u.id = $1
      `,
      [req.userId]
    );

    if (!result.rows.length) {
      return res.json({ profile: null, socials: [] });
    }

    const profile = result.rows[0];

    const socials = await pool.query(
      "SELECT platform, url FROM social_links WHERE profile_id=$1",
      [profile.id]
    );

    res.json({
      profile: {
        full_name: profile.full_name,
        bio: profile.bio,
        avatar: profile.avatar,
        username: profile.username,
      },
      socials: socials.rows,
    });
  } catch (err) {
    console.error("PROFILE /me ERROR:", err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

/* ================= PERFIL PUBLICO ================= */
router.get("/public/:username", async (req, res) => {
  try {
    const { username } = req.params;

    const result = await pool.query(
      `
      SELECT p.id, p.full_name, p.bio, p.avatar
      FROM users u
      JOIN profiles p ON p.user_id = u.id
      WHERE u.username = $1
      `,
      [username]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Perfil no encontrado" });
    }

    const profile = result.rows[0];

    const socials = await pool.query(
      "SELECT platform, url FROM social_links WHERE profile_id=$1",
      [profile.id]
    );

    res.json({ profile, socials: socials.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

export default router;
