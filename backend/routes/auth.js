import { Router } from "express";
import { signup, login, logout } from "../controllers/authController.js";

const router = Router();

// @route   POST /api/auth/signup

router.get("/signup", (req, res) => {
  if (req.cookies.refreshToken) {
    return res.redirect("/dashboard");
  }
  res.render("signup");
});

router.get("/login", (req, res) => {
  if (req.cookies.refreshToken) {
    return res.redirect("/dashboard");
  }
  res.render("login");
});

router.get("/logout", (req, res) => {
  res.clearCookie("refreshToken");
  res.redirect("/");
});

router.post("/signup", signup);

router.post("/login", login);

router.post("/logout", logout);

export default router;
