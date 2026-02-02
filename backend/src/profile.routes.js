import express from "express";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";

const router = express.Router();

/* ================= GUARDAR PERFIL ================= */
router.put("/", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ message: "No token" });

    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const { name, email, phone, socials } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ message: "Campos obligatorios faltantes" });
    }

    // Actualizar datos básicos
    await pool.query(
      `UPDATE users 
       SET name=$1, email=$2, phone=$3
       WHERE id=$4`,
      [name, email, phone, decoded.id]
    );

    // Borrar redes anteriores
    await pool.query("DELETE FROM socials WHERE user_id=$1", [decoded.id]);

    // Insertar nuevas redes
    for (const social of socials) {
      if (social.url.trim() !== "") {
        await pool.query(
          "INSERT INTO socials (user_id, type, url) VALUES ($1,$2,$3)",
          [decoded.id, social.type, social.url]
        );
      }
    }

    res.json({ message: "Perfil actualizado correctamente" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al guardar perfil" });
  }
});

export default router;
