import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import QRCode from "qrcode";
import { OAuth2Client } from "google-auth-library";

const router = express.Router();
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/* ================= REGISTRO ================= */
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: "Ese correo ya está registrado" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const trialDate = new Date();
    trialDate.setDate(trialDate.getDate() + 30);

    const newUser = await pool.query(
      `INSERT INTO users (name, email, password, trial_ends_at, subscription_status)
       VALUES ($1,$2,$3,$4,'trial') 
       RETURNING id, email`,
      [name, email, hashedPassword, trialDate]
    );

    // ✅ IMPORTANTE — ya no usar localhost hardcodeado
    const profileUrl = `${process.env.FRONTEND_URL}/u/${newUser.rows[0].id}`;

    const qrImage = await QRCode.toDataURL(profileUrl);

    res.json({
      message: "Usuario creado con 1 mes gratis",
      user: newUser.rows[0],
      qr: qrImage,
    });

  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

/* ================= LOGIN NORMAL ================= */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "Correo no encontrado" });
    }

    const user = result.rows[0];

    if (!user.password) {
      return res.status(400).json({
        message: "Este usuario usa Google para iniciar sesión"
      });
    }

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) {
      return res.status(400).json({ message: "Contraseña incorrecta" });
    }

    const now = new Date();
    if (user.subscription_status === "trial" && now > user.trial_ends_at) {
      await pool.query(
        "UPDATE users SET subscription_status='expired' WHERE id=$1",
        [user.id]
      );
      return res.status(403).json({ message: "Tu periodo gratuito terminó" });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        subscription_status: user.subscription_status,
        trial_ends_at: user.trial_ends_at,
      },
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Error en login" });
  }
});

/* ================= GOOGLE LOGIN ================= */
router.post("/google", async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ message: "No credential token" });
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const { email, name, sub } = ticket.getPayload();

    let user = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (user.rows.length === 0) {
      const trialDate = new Date();
      trialDate.setDate(trialDate.getDate() + 30);

      user = await pool.query(
        `INSERT INTO users (name, email, password, trial_ends_at, subscription_status)
         VALUES ($1,$2,$3,$4,'trial')
         RETURNING id,name,email,subscription_status,trial_ends_at`,
        [name, email, sub, trialDate]
      );
    }

    const dbUser = user.rows[0];

    const token = jwt.sign(
      { id: dbUser.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: dbUser,
    });

  } catch (err) {
    console.error("Google auth error:", err);
    res.status(401).json({ message: "Google login failed" });
  }
});

/* ================= GET USER ================= */
router.get("/me", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ message: "No token" });

    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await pool.query(
      "SELECT id,name,email,subscription_status,trial_ends_at FROM users WHERE id=$1",
      [decoded.id]
    );

    res.json(user.rows[0]);

  } catch (err) {
    res.status(401).json({ message: "Token inválido" });
  }
});

export default router;
