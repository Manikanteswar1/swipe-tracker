import jwt from "jsonwebtoken";

export function requireAdmin(req, res, next) {
  const token = req.cookies?.admin_token;

  if (!token) {
    return res.status(401).json({
      message: "Please sign in.",
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (decoded.role !== "admin") {
      throw new Error("Invalid role");
    }

    next();
  } catch {
    return res.status(401).json({
      message: "Session expired. Please sign in again.",
    });
  }
}