import express from "express";
import { pool } from "../db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

/* =========================
   GET - Obtener redes
========================= */
router.get("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const profileResult = await pool.query(
      "SELECT id FROM profiles WHERE user_id = $1",
      [userId]
    );

    if (profileResult.rows.length === 0) {
      return res.status(404).json({ message: "Profile no encontrado" });
    }

    const profileId = profileResult.rows[0].id;

    const socials = await pool.query(
      "SELECT * FROM social_links WHERE profile_id = $1 ORDER BY id ASC",
      [profileId]
    );

    res.json(socials.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error interno del servidor" });
  }
});

/* =========================
   POST - Crear red
========================= */
router.post("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { platform, url } = req.body;

    if (!platform || !url) {
      return res.status(400).json({ message: "Platform y URL son obligatorios" });
    }

    const profileResult = await pool.query(
      "SELECT id FROM profiles WHERE user_id = $1",
      [userId]
    );

    if (profileResult.rows.length === 0) {
      return res.status(404).json({ message: "Profile no encontrado" });
    }

    const profileId = profileResult.rows[0].id;

    const result = await pool.query(
      `INSERT INTO social_links (profile_id, platform, url, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING *`,
      [profileId, platform, url]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error(err);

    // Error por duplicado si agregas constraint UNIQUE después
    if (err.code === "23505") {
      return res.status(400).json({ message: "Esta red ya fue registrada" });
    }

    res.status(500).json({ message: "Error interno del servidor" });
  }
});

/* =========================
   DELETE - Eliminar red
========================= */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const socialId = req.params.id;
    const userId = req.user.id;

    const result = await pool.query(
      `DELETE FROM social_links
       WHERE id = $1
       AND profile_id = (
         SELECT id FROM profiles WHERE user_id = $2
       )
       RETURNING *`,
      [socialId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Red no encontrada" });
    }

    res.json({ message: "Red eliminada correctamente" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error interno del servidor" });
  }
});

export default router;
