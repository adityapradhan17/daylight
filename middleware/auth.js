import jwt from "jsonwebtoken";
import User from "../models/user.js";

const getToken = (req) => {
  const authorization = req.headers.authorization;
  if (authorization?.startsWith("Bearer ")) {
    return authorization.slice("Bearer ".length);
  }
  return req.cookies?.auth_token;
};

const findAuthenticatedUser = async (req) => {
  const token = getToken(req);
  if (!token) return null;
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const payload = jwt.verify(token, process.env.JWT_SECRET);
  if (typeof payload === "string" || typeof payload.userId !== "string") return null;
  return User.findById(payload.userId);
};

export const authenticate = async (req, res, next) => {
  try {
    const user = await findAuthenticatedUser(req);
    if (!user) return res.status(401).json({ message: "Authentication required" });

    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    console.error("Auth error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const requirePageAuth = async (req, res, next) => {
  try {
    const user = await findAuthenticatedUser(req);
    if (!user) return res.redirect("/login");

    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return res.redirect("/login?error=Please%20sign%20in%20again");
    }

    console.error("Page auth error:", error);
    return next(error);
  }
};
