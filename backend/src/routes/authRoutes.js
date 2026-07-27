import express from "express";
import jwt from "jsonwebtoken";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

function cookieOptions() {
  const production = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  };
}

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (
    email !== process.env.ADMIN_EMAIL ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({
      message: "Invalid email or password.",
    });
  }

  const token = jwt.sign(
    {
      role: "admin",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "30d",
    }
  );

  res.cookie(
    "admin_token",
    token,
    cookieOptions()
  );

  res.json({
    success: true,
  });
});

router.get("/me", requireAdmin, (req, res) => {
  res.json({
    authenticated: true,
  });
});

router.post("/logout", (req, res) => {
  const production = process.env.NODE_ENV === "production";

  res.clearCookie("admin_token", {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
  });

  res.json({
    success: true,
  });
});

export default router;