import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
});

const createToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const showLogin = (req, res) => {
  res.render("auth/login", {
    error: req.query.error || "",
    message: req.query.message || "",
  });
};

export const showSignup = (req, res) => {
  res.render("auth/signup", { error: req.query.error || "" });
};

export const signupPage = async (req, res, next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!name || !email || password.length < 8) {
      return res.redirect("/signup?error=Enter%20your%20name%20and%20email%2C%20and%20use%20a%20password%20of%208%2B%20characters");
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.redirect("/signup?error=An%20account%20with%20that%20email%20already%20exists");
    }

    await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
    });

    return res.redirect("/login?message=Account%20created%20successfully.%20Please%20sign%20in.");
  } catch (error) {
    if (error.code === 11000) {
      return res.redirect("/signup?error=An%20account%20with%20that%20email%20already%20exists");
    }
    return next(error);
  }
};

export const loginPage = async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.redirect("/login?error=That%20email%20and%20password%20didn%E2%80%99t%20match");
    }

    res.cookie("auth_token", createToken(user), cookieOptions());
    return res.redirect("/dashboard");
  } catch (error) {
    return next(error);
  }
};

export const logoutPage = (req, res) => {
  res.clearCookie("auth_token", { ...cookieOptions(), maxAge: undefined });
  res.redirect("/login");
};
