import "./utils/envConfig.js";

import express from "express";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.js";
import notesRoutes from "./routes/notes.js";
import folderRoutes from "./routes/folders.js";
import tagRoutes from "./routes/tags.js";
import refresh from "./utils/refreshToken.js";
import {
  isRefreshTokenValid,
  isRefreshTokenNotValid,
} from "./middlewares/hasAccess.js";

const app = express();

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", isRefreshTokenNotValid, (req, res) => {
  res.render("index.ejs");
});

app.get("/dashboard", isRefreshTokenValid, (req, res) => {
  res.render("dashboard.ejs", {
    username: res.user.username,
    email: res.user.email,
  });
});

app.get("/refresh", refresh);

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api/tags", tagRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  const env_var = process.env.PORT;
  console.log(`Server is running on port ${PORT} ${env_var}`);
});
