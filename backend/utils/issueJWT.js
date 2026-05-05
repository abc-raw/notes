import jwt from "jsonwebtoken";

const tokens = async (user) => {
  const accessTokenSecret = process.env.ACCESS_TOKEN_KEY;
  const refreshTokenSecret = process.env.REFRESH_TOKEN_KEY;

  const accessToken = jwt.sign({ username: user.username, email: user.email }, accessTokenSecret, {
    expiresIn: "15m",
  });

  const refreshToken = jwt.sign(
    { userId: user.id, username: user.username },
    refreshTokenSecret,
    { expiresIn: "7d" },
  );

  return [accessToken, refreshToken];
};

export default tokens;
