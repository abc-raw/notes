import jwt from "jsonwebtoken";
import sql from "../db/db.js";

const hasAccessToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.redirect("/api/auth/login");
    }

    const token = authHeader.split(" ")[1];

    const decode = jwt.verify(token, process.env.ACCESS_TOKEN_KEY);

    const [user] = await sql`
            SELECT username, email FROM users WHERE id = ${decode.id}
        `;

    res.user = {
      username: user.username,
      email: user.email,
    };

    next();
  } catch (error) {
    res.redirect("/api/auth/login");
  }
};

const hasRefreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.redirect("/");
    }

    const decode = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);

    const [user] = await sql`
            SELECT username, email FROM users WHERE id = ${decode.id}
        `;

    res.user = {
      username: user.username,
      email: user.email,
    };
    next();
  } catch (error) {
    res.redirect("/api/auth/login");
  }
};

const hasNoAccessToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decode = jwt.verify(token, process.env.ACCESS_TOKEN_KEY);
      if (decode?.username) {
        return res.redirect("/dashboard");
      } else {
        res.clearCookie("refreshToken");
        return res.redirect("/api/auth/login");
      }
    }

    next();
  } catch (error) {
    res.render("index.ejs");
  }
};

const hasNoRefreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      const decode = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
      if (decode?.username) {
        return res.redirect("/dashboard");
      } else {
        res.clearCookie("refreshToken");
        return res.redirect("/api/auth/login");
      }
    }

    next();
  } catch (error) {
    res.redirect("/");
  }
};

export {
  hasAccessToken as isLoggedIn,
  hasNoAccessToken as notLoggedIn,
  hasRefreshToken as isRefreshTokenValid,
  hasNoRefreshToken as isRefreshTokenNotValid,
};
