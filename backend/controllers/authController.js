import sql from "../db/db.js";
import bcrypt from "bcrypt";
import tokens from "../utils/issueJWT.js";
import jwt from "jsonwebtoken";

const signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 1. check for missing fields
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2. check if user already exists
    const [existingUser] = await sql`
        SELECT * FROM users WHERE username = ${username} OR email = ${email}
        `;

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with that username or email already exists",
      });
    }

    // 3. hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. create user
    const [newUser] = await sql`
    INSERT INTO users (username, email, password)
    VALUES (${username}, ${email}, ${hashedPassword})
    RETURNING id, username, email
    `;

    const tokenKeys = await tokens(newUser);

    res.cookie("refreshToken", tokenKeys[1], {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      success: true,
      accessToken: tokenKeys[0],
      data: {
        message: "User created successfully",
        user: newUser,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

const login = async (req, res) => {
  // 1. check for missing fields
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    // 2. check if user exists
    const [user] = await sql`
      SELECT * FROM users WHERE username = ${username}
    `;

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    // 3. compare passwords
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res
        .status(400)
        .json({ success: false, message: "Incorrect Password" });
    }

    // 4. issue tokens

    const access_token = await jwt.sign(
      { username: user.username, email: user.email },
      process.env.ACCESS_TOKEN_KEY,
      { expiresIn: "15m" },
    );

    const refresh_token = await jwt.sign(
      { id: user.id, username: user.username },
      process.env.REFRESH_TOKEN_KEY,
      { expiresIn: "7d" },
    );

    res.cookie("refreshToken", refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      accessToken: access_token,
      data: {
        message: "Login successful",
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

const logout = async (req, res) => {
  res.clearCookie("refreshToken");
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export { signup, login, logout };
