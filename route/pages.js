import express from "express";
import { loginPage, logoutPage, showLogin, showSignup, signupPage } from "../controller/pages.js";
import { showDashboard } from "../controller/tasks.js";
import { requirePageAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/login", showLogin);
router.post("/auth/login", loginPage);
router.get("/signup", showSignup);
router.post("/auth/signup", signupPage);
router.post("/logout", logoutPage);
router.get("/dashboard", requirePageAuth, showDashboard);

export default router;
